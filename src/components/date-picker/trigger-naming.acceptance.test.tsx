import { cleanup, render, screen } from '@testing-library/react'
import fc from 'fast-check'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from './DateRangePicker'
import { TenantSwitcher } from '../tenant-switcher'
import { FormControl, FormField, FormMessage } from '../form'

// Acceptance suite for api-extensions S7 (AC-90 to AC-95), written by the
// verifier from the Proposal ACs and Design I-9 / 3.6. jsdom names are
// dom-accessibility-api; the Chromium half is in
// trigger-naming.acceptance.keyboard.test.tsx (getAXName, CDP).

const PROPERTY_TIMEOUT = 60_000
const BUDGET = { interruptAfterTimeLimit: 15_000, markInterruptAsFailure: false }

const RANGE = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const RANGE_TEXT = '2026-12-01 ~ 2026-12-09'
const TENANTS = [
  { id: 'a', name: 'Acme' },
  { id: 'b', name: 'Beta' },
]
const NAMING = ['id', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid'] as const
const tokens = (el: Element, attr: string) =>
  (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)
const calTrigger = () => screen.getByTestId('calendar-trigger')
const tsTrigger = (root: HTMLElement) => root.querySelector('button') as HTMLButtonElement

afterEach(() => vi.restoreAllMocks())

describe('DateRangePicker calendar (AC-90, AC-91, AC-94)', () => {
  it('AC-90: id + <label for> -> trigger id, root has none, name "統計期間 <range>"', () => {
    render(
      <>
        <label htmlFor="period">統計期間</label>
        <DateRangePicker variant="calendar" id="period" value={RANGE} data-testid="root" />
      </>
    )
    expect(calTrigger()).toHaveAttribute('id', 'period')
    expect(screen.getByTestId('root')).not.toHaveAttribute('id')
    expect(calTrigger()).toHaveTextContent(RANGE_TEXT)
    expect(calTrigger()).toHaveAccessibleName(`統計期間 ${RANGE_TEXT}`)
  })

  it('AC-91: aria-label / aria-labelledby on the trigger, not the root', () => {
    const { rerender } = render(
      <DateRangePicker variant="calendar" aria-label="統計期間" value={RANGE} data-testid="root" />
    )
    expect(calTrigger()).toHaveAttribute('aria-label', '統計期間')
    expect(calTrigger()).toHaveAccessibleName(`統計期間 ${RANGE_TEXT}`)
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-label')
    rerender(
      <>
        <span id="lbl">期間</span>
        <DateRangePicker
          variant="calendar"
          aria-labelledby="lbl"
          aria-label="ignored"
          value={RANGE}
          data-testid="root"
        />
      </>
    )
    expect(tokens(calTrigger(), 'aria-labelledby')[0]).toBe('lbl')
    expect(calTrigger()).toHaveAccessibleName(`期間 ${RANGE_TEXT}`)
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-labelledby')
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-label')
  })

  it('AC-91: aria-describedby="hint" + errorMessage -> [hint, errorId]; aria-invalid consumer wins', () => {
    render(
      <>
        <span id="hint">Hint</span>
        <DateRangePicker
          variant="calendar"
          aria-describedby="hint"
          errorMessage="Required"
          error
          aria-invalid={false}
          data-testid="root"
        />
      </>
    )
    const t = tokens(calTrigger(), 'aria-describedby')
    expect(t[0]).toBe('hint')
    expect(t).toHaveLength(2)
    expect(document.getElementById(t[1])).toHaveTextContent('Required')
    expect(calTrigger()).toHaveAttribute('aria-invalid', 'false')
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-describedby')
    expect(screen.getByTestId('root')).not.toHaveAttribute('aria-invalid')
  })

  it('AC-94: FormField + FormControl + errorMessage -> name starts with label, aria-invalid, description has the error', () => {
    render(
      <FormField label="統計期間" errorMessage="請選擇期間">
        <FormControl>
          <DateRangePicker variant="calendar" value={RANGE} />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    expect(calTrigger()).toHaveAccessibleName(`統計期間 ${RANGE_TEXT}`)
    expect(calTrigger()).toHaveAttribute('aria-invalid', 'true')
    expect(calTrigger()).toHaveAccessibleDescription(/請選擇期間/)
  })
})

describe('TenantSwitcher (AC-92)', () => {
  it('AC-92: aria-label -> trigger name "切換租戶 Acme", root without aria-label', () => {
    render(
      <TenantSwitcher
        tenants={TENANTS}
        value={TENANTS[0]}
        aria-label="切換租戶"
        data-testid="root"
      />
    )
    const root = screen.getByTestId('root')
    expect(tsTrigger(root)).toHaveAccessibleName('切換租戶 Acme')
    expect(root).not.toHaveAttribute('aria-label')
  })

  it('AC-92: id + <label for> and aria-labelledby follow the same rules', () => {
    const { rerender } = render(
      <>
        <label htmlFor="ts">租戶</label>
        <TenantSwitcher tenants={TENANTS} value={TENANTS[0]} id="ts" data-testid="root" />
      </>
    )
    let root = screen.getByTestId('root')
    expect(tsTrigger(root)).toHaveAttribute('id', 'ts')
    expect(root).not.toHaveAttribute('id')
    expect(tsTrigger(root)).toHaveAccessibleName('租戶 Acme')
    rerender(
      <>
        <span id="lbl">租戶</span>
        <TenantSwitcher tenants={TENANTS} value={null} aria-labelledby="lbl" data-testid="root" />
      </>
    )
    root = screen.getByTestId('root')
    expect(tokens(tsTrigger(root), 'aria-labelledby')[0]).toBe('lbl')
    expect(tsTrigger(root).getAttribute('aria-labelledby')).toMatch(/^lbl \S+$/)
    expect(root).not.toHaveAttribute('aria-labelledby')
  })
})

describe('AC-93 (must not change)', () => {
  it('AC-93: no naming props -> names as before; className/style/data-*/handlers/ref stay on the root', () => {
    const ref = createRef<HTMLDivElement>()
    const onMouseEnter = vi.fn()
    render(
      <DateRangePicker
        variant="calendar"
        value={RANGE}
        ref={ref}
        className="c1"
        style={{ width: 300 }}
        data-testid="root"
        onMouseEnter={onMouseEnter}
      />
    )
    const root = screen.getByTestId('root')
    expect(ref.current).toBe(root)
    expect(root).toHaveClass('c1')
    expect(root.style.width).toBe('300px')
    expect(calTrigger()).toHaveAccessibleName(RANGE_TEXT)
    expect(calTrigger()).not.toHaveAttribute('aria-labelledby')
    expect(calTrigger()).not.toHaveAttribute('id')
    root.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    cleanup()
    const tsRef = createRef<HTMLDivElement>()
    render(
      <TenantSwitcher
        tenants={TENANTS}
        value={TENANTS[1]}
        ref={tsRef}
        className="c2"
        data-testid="root"
      />
    )
    const r2 = screen.getByTestId('root')
    expect(tsRef.current).toBe(r2)
    expect(r2).toHaveClass('c2')
    expect(tsTrigger(r2)).toHaveAccessibleName('Beta')
    expect(tsTrigger(r2)).not.toHaveAttribute('aria-labelledby')
    expect(tsTrigger(r2)).not.toHaveAttribute('id')
  })

  it('AC-93: input variant keeps id / aria-label on the root', () => {
    render(<DateRangePicker id="dr" aria-label="Range" data-testid="root" />)
    const root = screen.getByTestId('root')
    expect(root).toHaveAttribute('id', 'dr')
    expect(root).toHaveAttribute('aria-label', 'Range')
  })
})

describe('AC-95 [property] trigger naming for both components', () => {
  it(
    'AC-95: every IDREF resolves, name non-empty, root carries none of the five attributes',
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom('drp', 'ts'),
          fc.record({
            id: fc.boolean(),
            label: fc.boolean(),
            labelledby: fc.boolean(),
            describedby: fc.boolean(),
            invalid: fc.option(fc.constantFrom(true, false, 'grammar' as const), {
              nil: undefined,
            }),
            withValue: fc.boolean(),
            errorMessage: fc.boolean(),
          }),
          (which, c) => {
            cleanup()
            const naming: Record<string, unknown> = {}
            if (c.id) naming.id = 'fld'
            if (c.label) naming['aria-label'] = 'AL'
            if (c.labelledby) naming['aria-labelledby'] = 'ext'
            if (c.describedby) naming['aria-describedby'] = 'hint'
            if (c.invalid !== undefined) naming['aria-invalid'] = c.invalid
            render(
              <>
                <span id="ext">EXT</span>
                <span id="hint">HINT</span>
                {c.id && <label htmlFor="fld">LBL</label>}
                {which === 'drp' ? (
                  <DateRangePicker
                    variant="calendar"
                    data-testid="root"
                    value={c.withValue ? RANGE : undefined}
                    errorMessage={c.errorMessage ? 'ERR' : undefined}
                    {...naming}
                  />
                ) : (
                  <TenantSwitcher
                    tenants={TENANTS}
                    value={c.withValue ? TENANTS[0] : null}
                    data-testid="root"
                    {...naming}
                  />
                )}
              </>
            )
            const root = screen.getByTestId('root')
            const trig = which === 'drp' ? calTrigger() : tsTrigger(root)
            for (const attr of ['aria-labelledby', 'aria-describedby']) {
              for (const id of tokens(trig, attr))
                expect(document.getElementById(id), `${attr} ${id}`).not.toBeNull()
            }
            expect(trig).not.toHaveAccessibleName('')
            for (const a of NAMING) expect(root, a).not.toHaveAttribute(a)
            if (c.id) expect(trig).toHaveAttribute('id', 'fld')
            if (c.invalid !== undefined)
              expect(trig).toHaveAttribute('aria-invalid', String(c.invalid))
            const labelSource = c.labelledby ? 'EXT' : c.label ? 'AL' : c.id ? 'LBL' : null
            if (labelSource) expect(trig).toHaveAccessibleName(new RegExp(`^${labelSource} `))
          }
        ),
        { numRuns: 150, ...BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})
