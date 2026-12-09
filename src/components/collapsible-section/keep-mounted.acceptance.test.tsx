import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { CollapsibleSection, type CollapsibleSectionProps } from './CollapsibleSection'
import { Modal, type ModalProps } from '../modal'
import { Drawer, type DrawerProps } from '../drawer'
import { AnimatedDrawer, AnimatedModal, type AnimatedModalProps } from '../motion'
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsContentProps } from '../tabs'
import { __resetWarnings } from '../../utils/deprecate'

// Acceptance suite for api-extensions S3 (AC-40 to AC-49, AC-63 for
// CollapsibleSection), written by the verifier from the Proposal ACs and
// Design I-3 / I-4. Animated* run with prefers-reduced-motion (duration 0).

const PROPERTY_TIMEOUT = 60_000
const BUDGET = { interruptAfterTimeLimit: 10_000, markInterruptAsFailure: false }

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  })
})
beforeEach(() => __resetWarnings())
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  document.body.style.overflow = ''
})

const isHidden = (el: Element) => el.closest('[hidden]') !== null

describe('CollapsibleSection keepMounted (AC-40, AC-41)', () => {
  it('AC-40: content rendered from the first render (defaultOpen=false), hidden; aria-controls always resolves; input survives', async () => {
    const user = userEvent.setup()
    render(
      <CollapsibleSection title="Advanced" keepMounted defaultOpen={false}>
        <input aria-label="Note" />
      </CollapsibleSection>
    )
    const btn = screen.getByRole('button', { name: 'Advanced' })
    const input = document.querySelector('input')!
    expect(input).toBeInTheDocument()
    expect(isHidden(input)).toBe(true)
    expect(screen.queryByRole('textbox')).toBeNull() // not in the a11y tree
    const content = document.getElementById(btn.getAttribute('aria-controls')!)
    expect(content).not.toBeNull()
    expect(content!.contains(input)).toBe(true)
    await user.click(btn)
    expect(isHidden(input)).toBe(false)
    expect(document.getElementById(btn.getAttribute('aria-controls')!)).toBe(content)
    await user.type(input, 'kept')
    await user.click(btn)
    expect(isHidden(input)).toBe(true)
    expect(btn).toHaveAttribute('aria-controls', content!.id)
    await user.click(btn)
    expect(screen.getByLabelText('Note')).toBe(input)
    expect(input).toHaveValue('kept')
  })

  it('AC-41 (must not change): without keepMounted, collapsed unmounts and aria-controls only while open', async () => {
    const user = userEvent.setup()
    render(
      <CollapsibleSection title="Advanced" defaultOpen={false}>
        <input aria-label="Note" />
      </CollapsibleSection>
    )
    const btn = screen.getByRole('button', { name: 'Advanced' })
    expect(document.querySelector('input')).toBeNull()
    expect(btn).not.toHaveAttribute('aria-controls')
    await user.click(btn)
    expect(document.getElementById(btn.getAttribute('aria-controls')!)).not.toBeNull()
    await user.click(btn)
    expect(document.querySelector('input')).toBeNull()
    expect(btn).not.toHaveAttribute('aria-controls')
  })
})

describe('CollapsibleSection heading and description (AC-42, AC-43)', () => {
  it.each([2, 3, 4, 5, 6] as const)('AC-42: headingLevel=%i wraps only the toggle button', (n) => {
    render(
      <CollapsibleSection
        title="Advanced"
        headingLevel={n}
        rightSlot={<span data-testid="rs">3</span>}
      >
        x
      </CollapsibleSection>
    )
    const headings = document.querySelectorAll('h1,h2,h3,h4,h5,h6')
    expect(headings).toHaveLength(1)
    const h = headings[0]
    expect(h.tagName).toBe(`H${n}`)
    expect(h.children).toHaveLength(1)
    expect(h.children[0]).toBe(screen.getByRole('button', { name: 'Advanced' }))
    expect(screen.getByRole('heading', { level: n, name: 'Advanced' })).toBe(h)
    expect(h.contains(screen.getByTestId('rs'))).toBe(false)
  })

  it('AC-42: no headingLevel -> no heading element', () => {
    render(<CollapsibleSection title="Advanced">x</CollapsibleSection>)
    expect(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).toHaveLength(0)
  })

  it('AC-43: description is the description, not the name; visible inside the button; no div/p in the button', () => {
    render(
      <CollapsibleSection title="Advanced" description="說明">
        x
      </CollapsibleSection>
    )
    const btn = screen.getByRole('button')
    expect(btn).toHaveAccessibleName('Advanced')
    expect(btn).toHaveAccessibleDescription('說明')
    const desc = within(btn).getByText('說明')
    expect(desc).toBeVisible()
    expect(btn.querySelectorAll('div, p')).toHaveLength(0)
    expect(desc.className.split(/\s+/).sort()).toEqual(
      ['text-muted-foreground', 'mt-0.5', 'text-xs', 'block'].sort()
    )
    expect(within(btn).getByText('Advanced').className).toBe('text-sm font-medium')
    // clicking the description still toggles
    const before = btn.getAttribute('aria-expanded')
    fireEvent.click(desc)
    expect(btn.getAttribute('aria-expanded')).not.toBe(before)
  })

  it('AC-63 (CollapsibleSection): headingLevel accepts 2..6 only', () => {
    expectTypeOf<NonNullable<CollapsibleSectionProps['headingLevel']>>().toEqualTypeOf<
      2 | 3 | 4 | 5 | 6
    >()
    // @ts-expect-error — 1 is not allowed
    const a = <CollapsibleSection title="t" headingLevel={1} />
    // @ts-expect-error — 7 is not allowed
    const b = <CollapsibleSection title="t" headingLevel={7} />
    void a
    void b
  })
})

// ─── Dialog family ───

type DialogLike = ComponentType<
  Pick<ModalProps, 'open' | 'onClose' | 'title' | 'keepMounted' | 'children'> & {
    ref?: React.Ref<HTMLDivElement>
  }
>
const DIALOGS: [string, DialogLike][] = [
  ['Modal', Modal as DialogLike],
  ['Drawer', Drawer as unknown as DialogLike],
  ['AnimatedModal', AnimatedModal as unknown as DialogLike],
  ['AnimatedDrawer', AnimatedDrawer as unknown as DialogLike],
]

/** Finish whatever exit the component runs, so a closed kept dialog reaches `hidden`. */
async function settleClose(name: string) {
  const dialogEl = document.body.querySelector('[role="dialog"]')
  if (!dialogEl) return
  if (name === 'Drawer') {
    const panel = dialogEl.querySelector('.bg-card') ?? dialogEl.lastElementChild!
    fireEvent.transitionEnd(panel)
  }
  await waitFor(() => expect(dialogEl).toHaveAttribute('hidden'))
}

describe.each(DIALOGS)('%s keepMounted (AC-44, AC-45, AC-48)', (name, Dialog) => {
  it('AC-44: closed at mount -> hidden dialog in body, no scroll lock, Escape ignored, ref on the panel', () => {
    const onClose = vi.fn()
    const ref = { current: null as HTMLDivElement | null }
    render(
      <Dialog ref={ref} open={false} onClose={onClose} title="Edit" keepMounted>
        <input aria-label="Name" />
      </Dialog>
    )
    const el = document.body.querySelector('[role="dialog"]')
    expect(el).not.toBeNull()
    expect(el!.parentElement).toBe(document.body)
    expect(el).toHaveAttribute('hidden')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
    expect(ref.current).not.toBeNull()
    expect(el!.contains(ref.current)).toBe(true)
    expect(ref.current).not.toBe(el)
  })

  it('AC-45: open -> as without keepMounted; close -> hidden after exit, focus restored, input kept', async () => {
    const user = userEvent.setup()
    function Host({ keep }: { keep: boolean }) {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            opener
          </button>
          <Dialog open={open} onClose={() => setOpen(false)} title="Edit" keepMounted={keep}>
            <input aria-label="Name" />
            <button type="button">Save</button>
          </Dialog>
        </>
      )
    }
    render(<Host keep />)
    const opener = screen.getByText('opener')
    await user.click(opener)
    const dialog = await screen.findByRole('dialog', { name: 'Edit' })
    expect(dialog).not.toHaveAttribute('hidden')
    expect(document.body.style.overflow).toBe('hidden')
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    await user.type(screen.getByLabelText('Name'), 'Ada')
    // focus trap: Tab cycles inside
    for (let i = 0; i < 4; i++) {
      await user.tab()
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
    await user.keyboard('{Escape}')
    await settleClose(name)
    expect(document.body.querySelector('[role="dialog"]')).toBe(dialog)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(opener).toHaveFocus()
    await user.click(opener)
    expect(await screen.findByRole('dialog', { name: 'Edit' })).toBe(dialog)
    expect(screen.getByLabelText('Name')).toHaveValue('Ada')
    // backdrop click closes as well
    const backdrop = dialog.querySelector('[aria-hidden="true"]') as HTMLElement
    fireEvent.click(backdrop)
    await settleClose(name)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('AC-48 (must not change): without keepMounted, closed means unmounted', async () => {
    const ref = { current: null as HTMLDivElement | null }
    const { rerender } = render(
      <Dialog ref={ref} open={false} onClose={() => {}} title="Edit">
        <input aria-label="Name" />
      </Dialog>
    )
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    expect(ref.current).toBeNull()
    rerender(
      <Dialog ref={ref} open onClose={() => {}} title="Edit">
        <input aria-label="Name" />
      </Dialog>
    )
    expect(await screen.findByRole('dialog', { name: 'Edit' })).toBeInTheDocument()
    rerender(
      <Dialog ref={ref} open={false} onClose={() => {}} title="Edit">
        <input aria-label="Name" />
      </Dialog>
    )
    if (name === 'Drawer') {
      fireEvent.transitionEnd(document.body.querySelector('[role="dialog"] .bg-card')!)
    }
    await waitFor(() => expect(document.body.querySelector('[role="dialog"]')).toBeNull())
  })
})

// ─── AC-46 property: mount once, never unmount, hidden + unreachable when closed ───

const counts = { mount: 0, unmount: 0 }
function Probe() {
  useEffect(() => {
    counts.mount++
    return () => {
      counts.unmount++
    }
  }, [])
  return (
    <>
      <input data-testid="probe-input" aria-label="probe" />
      <button type="button" data-testid="probe-btn">
        probe
      </button>
    </>
  )
}

type Harness = {
  name: string
  render: (open: boolean) => ReactNode
  settle: (open: boolean) => Promise<void>
  content: () => Element | null
}
const dialogHarness = (name: string, Dialog: DialogLike): Harness => ({
  name,
  render: (open) => (
    <Dialog open={open} onClose={() => {}} title="Kept" keepMounted>
      <Probe />
    </Dialog>
  ),
  settle: async (open) => {
    if (!open) await settleClose(name)
    else
      await waitFor(() =>
        expect(document.body.querySelector('[role="dialog"]')).not.toHaveAttribute('hidden')
      )
  },
  content: () => document.querySelector('[data-testid="probe-input"]'),
})
const HARNESSES: Harness[] = [
  ...DIALOGS.map(([n, D]) => dialogHarness(n, D)),
  {
    name: 'CollapsibleSection',
    render: (open) => (
      <CollapsibleSection title="Kept" open={open} keepMounted>
        <Probe />
      </CollapsibleSection>
    ),
    settle: async () => {},
    content: () => document.querySelector('[data-testid="probe-input"]'),
  },
  {
    name: 'TabsContent',
    render: (open) => (
      <Tabs value={open ? 'a' : 'b'}>
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a" keepMounted>
          <Probe />
        </TabsContent>
        <TabsContent value="b">other</TabsContent>
      </Tabs>
    ),
    settle: async () => {},
    content: () => document.querySelector('[data-testid="probe-input"]'),
  },
]

describe.each(HARNESSES.map((h) => [h.name, h] as const))('AC-46 [property] %s', (_, h) => {
  it(
    'AC-46: random open/close -> probe mounts once, never unmounts; closed = hidden & not Tab-reachable',
    async () => {
      await fc.assert(
        fc.asyncProperty(fc.array(fc.boolean(), { minLength: 1, maxLength: 6 }), async (seq) => {
          cleanup()
          counts.mount = 0
          counts.unmount = 0
          const user = userEvent.setup()
          const { rerender } = render(<>{h.render(false)}</>)
          await act(async () => {})
          for (const open of seq) {
            rerender(<>{h.render(open)}</>)
            await h.settle(open)
            const probe = h.content()
            expect(probe).not.toBeNull()
            expect(isHidden(probe!)).toBe(!open)
            if (!open) {
              ;(document.activeElement as HTMLElement | null)?.blur?.()
              for (let i = 0; i < 6; i++) {
                await user.tab()
                expect(document.activeElement?.closest('[data-testid^="probe"]')).toBeNull()
              }
            }
          }
          expect(counts.mount).toBe(1)
          expect(counts.unmount).toBe(0)
        }),
        { numRuns: 12, ...BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

// ─── TabsContent alias (AC-49) ───

describe('TabsContent keepMounted / forceMount (AC-49)', () => {
  const ui = (props: Partial<TabsContentProps>, value = 'b') => (
    <Tabs value={value}>
      <TabsList>
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
      <TabsContent value="a" data-testid="pa" {...props}>
        panel-a
      </TabsContent>
      <TabsContent value="b">panel-b</TabsContent>
    </Tabs>
  )

  it('AC-49: keepMounted renders the inactive panel hidden; active not hidden; no deprecation warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(ui({ keepMounted: true }))
    expect(screen.getByTestId('pa')).toHaveAttribute('hidden')
    rerender(ui({ keepMounted: true }, 'a'))
    expect(screen.getByTestId('pa')).not.toHaveAttribute('hidden')
    expect(warn).not.toHaveBeenCalled()
  })

  it('AC-49: forceMount alone behaves the same and warns once via warnDeprecated; not spread to the DOM', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(ui({ forceMount: true }))
    rerender(ui({ forceMount: true }, 'a'))
    rerender(ui({ forceMount: true }))
    expect(screen.getByTestId('pa')).toHaveAttribute('hidden')
    expect(screen.getByTestId('pa')).not.toHaveAttribute('forcemount')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0][0])).toMatch(
      /TabsContent.*forceMount.*deprecated.*keepMounted/
    )
  })

  it('AC-49: both given -> keepMounted wins (either direction)', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(ui({ keepMounted: false, forceMount: true }))
    expect(screen.queryByTestId('pa')).toBeNull()
    rerender(ui({ keepMounted: true, forceMount: false }))
    expect(screen.getByTestId('pa')).toHaveAttribute('hidden')
  })

  it('AC-49: production -> no deprecation warning', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(ui({ forceMount: true }))
    expect(warn).not.toHaveBeenCalled()
  })
})

// types
describe('AC-63 / AC-80 type surface for keepMounted', () => {
  it('keepMounted is boolean on the four dialog props', () => {
    expectTypeOf<ModalProps['keepMounted']>().toEqualTypeOf<boolean | undefined>()
    expectTypeOf<DrawerProps['keepMounted']>().toEqualTypeOf<boolean | undefined>()
    expectTypeOf<AnimatedModalProps['keepMounted']>().toEqualTypeOf<boolean | undefined>()
    expectTypeOf<TabsContentProps['keepMounted']>().toEqualTypeOf<boolean | undefined>()
  })
})
