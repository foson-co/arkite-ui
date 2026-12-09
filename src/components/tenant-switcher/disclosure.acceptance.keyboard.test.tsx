import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TenantSwitcher, type TenantItem } from './TenantSwitcher'
import { Modal } from '../modal/Modal'
import { LocaleProvider, zhTW } from '../../locale'

// Acceptance suite for a11y-remaining S2 / TenantSwitcher (AC-24 to AC-27),
// written by the verifier from the Proposal ACs and Design I-4, I-6, I-8.
// Runs in `unit` and `keyboard-browser`; real-key cases only in Chromium.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function realKeys(keys: string) {
  const { userEvent: browserUser } = await import('vitest/browser')
  await browserUser.keyboard(keys)
}

const PROPERTY_TIMEOUT = 60_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 40_000, markInterruptAsFailure: true }

const tenants: TenantItem[] = [
  { id: 'a', name: 'Acme Corp', slug: 'acme' },
  { id: 'b', name: 'Beta Inc', slug: 'beta' },
  { id: 'c', name: 'Gamma LLC', slug: 'gamma' },
]

/** The trigger is the only button with aria-expanded */
function triggerIn(root: HTMLElement): HTMLButtonElement {
  const t = root.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')
  expect(t).toHaveLength(1)
  return t[0]
}

function Controlled(props: Partial<Parameters<typeof TenantSwitcher>[0]>) {
  const [value, setValue] = useState<TenantItem | null>(props.value ?? null)
  return (
    <TenantSwitcher
      tenants={tenants}
      {...props}
      value={value}
      onChange={(t) => {
        props.onChange?.(t)
        setValue(t)
      }}
    />
  )
}

describe('TenantSwitcher disclosure attributes (AC-24, AC-25)', () => {
  it('AC-24: no aria-haspopup; aria-expanded false/true; aria-controls only while open and resolves to the panel', async () => {
    const user = userEvent.setup()
    const { container } = render(<TenantSwitcher tenants={tenants} />)
    const trigger = triggerIn(container)
    expect(trigger).not.toHaveAttribute('aria-haspopup')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')
    await user.click(trigger)
    expect(trigger).not.toHaveAttribute('aria-haspopup')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const panel = document.getElementById(trigger.getAttribute('aria-controls') ?? '')
    expect(panel).not.toBeNull()
    // The panel is the element holding the search box and the options
    expect(panel!.contains(screen.getByRole('textbox'))).toBe(true)
    expect(panel!.contains(screen.getByRole('button', { name: /Beta Inc/ }))).toBe(true)
    expect(panel!.contains(trigger)).toBe(false)
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')
  })

  it('AC-24 / I-8: two open switchers control different, resolvable panels', () => {
    render(
      <>
        <div data-testid="one">
          <TenantSwitcher tenants={tenants} />
        </div>
        <div data-testid="two">
          <TenantSwitcher tenants={tenants} />
        </div>
      </>
    )
    const t1 = triggerIn(screen.getByTestId('one'))
    const t2 = triggerIn(screen.getByTestId('two'))
    fireEvent.click(t1)
    fireEvent.click(t2)
    const id1 = t1.getAttribute('aria-controls')
    const id2 = t2.getAttribute('aria-controls')
    expect(id1).toBeTruthy()
    expect(id2).toBeTruthy()
    expect(id1).not.toBe(id2)
    expect(screen.getByTestId('one').contains(document.getElementById(id1!))).toBe(true)
    expect(screen.getByTestId('two').contains(document.getElementById(id2!))).toBe(true)
  })

  it.each([
    ['default en', undefined, undefined, 'Search tenants...'],
    ['searchPlaceholder', undefined, 'Find org', 'Find org'],
    ['zh-TW', zhTW, undefined, zhTW.tenantSwitcher.searchPlaceholder],
  ] as const)(
    'AC-25 (%s): no listbox/option; search box named by its placeholder',
    (_, locale, placeholder, name) => {
      const { container } = render(
        <LocaleProvider locale={locale}>
          <TenantSwitcher tenants={tenants} searchPlaceholder={placeholder} />
        </LocaleProvider>
      )
      fireEvent.click(triggerIn(container))
      expect(screen.queryByRole('listbox')).toBeNull()
      expect(screen.queryByRole('option')).toBeNull()
      const box = screen.getByRole('textbox')
      expect(box).toHaveAccessibleName(name)
      expect(box).toHaveAttribute('placeholder', name)
    }
  )
})

describe('TenantSwitcher aria-current (AC-26)', () => {
  const tenantArb = fc.uniqueArray(
    fc.record({
      id: fc.stringMatching(/^[a-z0-9]{1,6}$/),
      name: fc.constantFrom('Acme', 'Beta', 'Gamma', 'Delta', 'Omega', 'Zeta Org', 'acme two'),
      slug: fc.option(fc.constantFrom('acme', 'beta', 'x'), { nil: undefined }),
    }),
    { minLength: 0, maxLength: 6, selector: (t) => t.id }
  )

  it(
    'AC-26 [property]: exactly the option matching value is aria-current="true", none when it is not shown',
    () => {
      fc.assert(
        fc.property(
          tenantArb,
          fc.nat(),
          fc.constantFrom('null', 'inList', 'notInList'),
          fc.boolean(),
          fc.boolean(),
          fc.constantFrom('', 'a', 'acme', 'zz', 'ta'),
          (list, pick, valueKind, showAllOption, withRender, query) => {
            const value =
              valueKind === 'null'
                ? null
                : valueKind === 'inList' && list.length > 0
                  ? list[pick % list.length]
                  : { id: 'not-in-list-id', name: 'Outsider' }
            const { container } = render(
              <TenantSwitcher
                tenants={list}
                value={value}
                showAllOption={showAllOption}
                renderTenant={
                  withRender
                    ? (t, selected) => (
                        <span data-tenant={t.id} data-selected={String(selected)}>
                          {t.name}
                        </span>
                      )
                    : undefined
                }
              />
            )
            try {
              fireEvent.click(triggerIn(container))
              if (query)
                fireEvent.change(within(container).getByRole('textbox'), {
                  target: { value: query },
                })
              const trigger = triggerIn(container)
              const panel = document.getElementById(trigger.getAttribute('aria-controls')!)!
              const optionButtons = Array.from(panel.querySelectorAll('button'))
              const current = optionButtons.filter((b) => b.hasAttribute('aria-current'))
              for (const b of current) expect(b.getAttribute('aria-current')).toBe('true')

              const q = query.toLowerCase()
              const shown = list.filter(
                (t) =>
                  t.name.toLowerCase().includes(q) || (t.slug?.toLowerCase().includes(q) ?? false)
              )
              let expected: HTMLButtonElement | null = null
              if (value === null) {
                if (showAllOption) {
                  expected =
                    optionButtons.find((b) => b.textContent?.includes('All Tenants')) ?? null
                  expect(expected).not.toBeNull()
                }
              } else if (shown.some((t) => t.id === value.id)) {
                const idx = shown.findIndex((t) => t.id === value.id)
                // Tenant option buttons come after the "All" button when present
                expected = optionButtons[(showAllOption ? 1 : 0) + idx]
                expect(expected).toHaveTextContent(value.name)
              }
              if (expected) {
                expect(current).toEqual([expected])
              } else {
                expect(current).toEqual([])
              }
              if (withRender) {
                // renderTenant's selected flag agrees with aria-current
                for (const span of panel.querySelectorAll<HTMLElement>('[data-tenant]')) {
                  const btn = span.closest('button')!
                  expect(btn.hasAttribute('aria-current')).toBe(span.dataset.selected === 'true')
                }
              }
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 80, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

describe('TenantSwitcher Escape and focus (AC-27)', () => {
  it('AC-27: Escape in the search box closes, clears and focuses the trigger', async () => {
    const user = userEvent.setup()
    const { container } = render(<TenantSwitcher tenants={tenants} />)
    const trigger = triggerIn(container)
    await user.click(trigger)
    await user.type(screen.getByRole('textbox'), 'gam')
    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(trigger).toHaveFocus()
    await user.click(trigger)
    expect(screen.getByRole('textbox')).toHaveValue('')
    expect(screen.getByRole('button', { name: /Acme Corp/ })).toBeInTheDocument()
  })

  it('AC-27: Escape on an option closes, clears and focuses the trigger', async () => {
    const user = userEvent.setup()
    const { container } = render(<TenantSwitcher tenants={tenants} />)
    const trigger = triggerIn(container)
    await user.click(trigger)
    await user.type(screen.getByRole('textbox'), 'b')
    screen.getByRole('button', { name: /Beta Inc/ }).focus()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
    await user.click(trigger)
    expect(screen.getByRole('textbox')).toHaveValue('')
  })

  it('AC-27: click and Enter selection call onChange once, close, focus the trigger', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(<Controlled onChange={onChange} />)
    const trigger = triggerIn(container)
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: /Gamma LLC/ }))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith(tenants[2])
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    screen.getByRole('button', { name: /All Tenants/ }).focus()
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
  })

  it('AC-27: an outside click closes without moving focus to the trigger', async () => {
    const user = userEvent.setup()
    render(
      <>
        <TenantSwitcher tenants={tenants} data-testid="ts" />
        <button type="button">Outside</button>
      </>
    )
    const trigger = triggerIn(screen.getByTestId('ts'))
    await user.click(trigger)
    const outside = screen.getByRole('button', { name: 'Outside' })
    await user.click(outside)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(outside).toHaveFocus()
    expect(trigger).not.toHaveFocus()
  })

  it('AC-27 / Design 3.5: inside a Modal, Escape closes only the switcher', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Pick">
        <TenantSwitcher tenants={tenants} data-testid="ts" />
      </Modal>
    )
    const trigger = triggerIn(screen.getByTestId('ts'))
    await user.click(trigger)
    expect(screen.getByRole('textbox', { name: 'Search tenants...' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onClose).not.toHaveBeenCalled()
    expect(trigger).toHaveFocus()
    // With the switcher closed, Escape reaches the Modal as before
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it.skipIf(!realBrowser)(
    'AC-27 (real keys): Escape and Enter return focus to the trigger; inside a Modal only the switcher closes',
    async () => {
      const onClose = vi.fn()
      const onChange = vi.fn()
      render(
        <Modal open onClose={onClose} title="Pick">
          <TenantSwitcher tenants={tenants} onChange={onChange} data-testid="ts" />
        </Modal>
      )
      const trigger = triggerIn(screen.getByTestId('ts'))
      trigger.focus()
      await realKeys('{Enter}')
      expect(trigger).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('textbox')).toHaveFocus()
      await realKeys('be')
      await realKeys('{Escape}')
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
      expect(trigger).toHaveFocus()
      expect(onClose).not.toHaveBeenCalled()

      await realKeys('{Enter}')
      expect(screen.getByRole('textbox')).toHaveValue('')
      await realKeys('{Tab}')
      await realKeys('{Tab}')
      // Search box -> "All Tenants" -> Acme Corp
      expect(document.activeElement).toHaveTextContent('Acme Corp')
      await realKeys('{Enter}')
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledWith(tenants[0])
      expect(trigger).toHaveFocus()
      expect(onClose).not.toHaveBeenCalled()
    }
  )
})
