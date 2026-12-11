import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { DatePicker } from './DatePicker'
import { DateRangePicker } from './DateRangePicker'
import { FormControl, FormField } from '../form'
import { LocaleProvider, zhTW } from '../../locale'

// Acceptance suite for a11y-remaining S3 (AC-30 to AC-38), written by the
// verifier from the Proposal ACs and Design I-4 / I-7 / I-8. Accessible names
// here come from dom-accessibility-api (jsdom); the real-Chromium AX tree check
// lives in 04-verify/ax (see round-01).

const PROPERTY_TIMEOUT = 180_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 150_000, markInterruptAsFailure: true }

const DEC_9 = new Date(2026, 11, 9)
const thisMonth = () => new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

function tokens(el: Element, attr: string): string[] {
  return (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)
}

function expectIdrefsResolve(root: ParentNode = document) {
  for (const el of root.querySelectorAll('[aria-labelledby], [aria-controls]')) {
    for (const attr of ['aria-labelledby', 'aria-controls']) {
      for (const id of tokens(el, attr)) {
        expect(document.getElementById(id), `${attr} token "${id}"`).not.toBeNull()
      }
    }
  }
}

function calendarButton(root: HTMLElement = document.body) {
  return within(root).getByRole('button', { name: /^Open calendar/ })
}

describe('DatePicker trigger state (AC-30)', () => {
  it.each(['button', 'input focus'] as const)(
    'AC-30: opened by %s -> aria-expanded/aria-controls track the dialog; input gets no popup attributes',
    (how) => {
      render(<DatePicker value={DEC_9} onChange={() => {}} aria-label="Due" />)
      const btn = calendarButton()
      const input = screen.getByRole('textbox')
      expect(btn).toHaveAttribute('aria-haspopup', 'dialog')
      expect(btn).toHaveAttribute('aria-expanded', 'false')
      expect(btn).not.toHaveAttribute('aria-controls')
      expect(btn).toHaveAttribute('aria-label', 'Open calendar')
      if (how === 'button') fireEvent.click(btn)
      else fireEvent.focus(input)
      const dialog = screen.getByRole('dialog')
      expect(btn).toHaveAttribute('aria-expanded', 'true')
      expect(document.getElementById(btn.getAttribute('aria-controls')!)).toBe(dialog)
      for (const a of ['aria-expanded', 'aria-haspopup', 'aria-controls'])
        expect(input).not.toHaveAttribute(a)
    }
  )

  it('AC-30: zh-TW keeps the calendar button aria-label from the locale', () => {
    render(
      <LocaleProvider locale={zhTW}>
        <DatePicker value={DEC_9} onChange={() => {}} />
      </LocaleProvider>
    )
    expect(screen.getByRole('button', { name: zhTW.datePicker.openCalendar })).toHaveAttribute(
      'aria-haspopup',
      'dialog'
    )
  })
})

describe('DatePicker popup name (AC-31, AC-32)', () => {
  it.each([false, true])(
    'AC-31: FormField label (required=%s) -> "到期日 December 2026"',
    (req) => {
      render(
        <FormField label="到期日" required={req}>
          <FormControl>
            <DatePicker value={DEC_9} onChange={() => {}} />
          </FormControl>
        </FormField>
      )
      fireEvent.click(calendarButton())
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAccessibleName('到期日 December 2026')
      expect(dialog).not.toHaveAccessibleName(/\*/)
      expectIdrefsResolve()
    }
  )

  it('AC-32 (1): consumer aria-labelledby wins and is referenced first', () => {
    render(
      <>
        <span id="ext">外部標籤</span>
        <label htmlFor="dp">Ignored label</label>
        <DatePicker
          id="dp"
          value={DEC_9}
          onChange={() => {}}
          aria-labelledby="ext"
          aria-label="nope"
        />
      </>
    )
    fireEvent.click(calendarButton())
    const dialog = screen.getByRole('dialog')
    expect(tokens(dialog, 'aria-labelledby')[0]).toBe('ext')
    expect(dialog).toHaveAccessibleName('外部標籤 December 2026')
    // Still on the input, untouched
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-labelledby', 'ext')
  })

  it('AC-32 (2): consumer aria-label beats a <label for>', () => {
    render(
      <>
        <label htmlFor="dp">Ignored label</label>
        <DatePicker id="dp" value={DEC_9} onChange={() => {}} aria-label="生日" />
      </>
    )
    fireEvent.click(calendarButton())
    expect(screen.getByRole('dialog')).toHaveAccessibleName('生日 December 2026')
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-label', '生日')
  })

  it('AC-32 (3): <label for> text, aria-hidden parts dropped', () => {
    render(
      <>
        <label htmlFor="dp">
          Start <span aria-hidden="true">*</span> date
        </label>
        <DatePicker id="dp" value={DEC_9} onChange={() => {}} />
      </>
    )
    fireEvent.click(calendarButton())
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Start date December 2026')
  })

  it('AC-32 (4): no source -> just the month (baseline)', () => {
    render(<DatePicker value={DEC_9} onChange={() => {}} />)
    fireEvent.click(calendarButton())
    expect(screen.getByRole('dialog')).toHaveAccessibleName('December 2026')
    expectIdrefsResolve()
  })

  it('AC-32: a label wrapping the field is a <label> association too', () => {
    render(
      // The wrapped DatePicker input is the control; the rule cannot see inside it
      // eslint-disable-next-line jsx-a11y/label-has-associated-control
      <label>
        Wrapped
        <DatePicker value={DEC_9} onChange={() => {}} />
      </label>
    )
    fireEvent.click(calendarButton())
    // Wrapping label includes the input's own subtree text; the name must still end with the month
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/^Wrapped.*December 2026$/)
  })
})

describe('DatePicker naming sources [property] (AC-33)', () => {
  it(
    'AC-33 [property]: every aria-labelledby token resolves, the name ends with the month, the hidden name element is hidden',
    () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          fc.boolean(),
          (byId, byLabel, byFor, starInLabel, withValue, openViaInput) => {
            const { container } = render(
              <div>
                <span id="ext-name">External</span>
                {byFor && (
                  <label htmlFor="dp-prop">
                    Field{starInLabel && <span aria-hidden="true"> *</span>}
                  </label>
                )}
                <DatePicker
                  id="dp-prop"
                  value={withValue ? DEC_9 : null}
                  onChange={() => {}}
                  aria-labelledby={byId ? 'ext-name' : undefined}
                  aria-label={byLabel ? 'Birthday' : undefined}
                />
              </div>
            )
            try {
              const scope = within(container)
              if (openViaInput) fireEvent.focus(scope.getByRole('textbox'))
              else fireEvent.click(scope.getByRole('button', { name: /^Open calendar/ }))
              const dialog = scope.getByRole('dialog')
              const ids = tokens(dialog, 'aria-labelledby')
              expect(ids.length).toBeGreaterThan(0)
              for (const id of ids) expect(document.getElementById(id)).not.toBeNull()
              const month = withValue ? 'December 2026' : thisMonth()
              const expectedField = byId ? 'External' : byLabel ? 'Birthday' : byFor ? 'Field' : ''
              expect(dialog).toHaveAccessibleName(
                expectedField ? `${expectedField} ${month}` : month
              )
              // Component-added name elements: referenced ids that are not the
              // consumer's nor the visible month heading
              for (const id of ids) {
                const el = document.getElementById(id)!
                if (id === 'ext-name') continue
                if (el.textContent?.trim() === month) continue
                expect(el.hasAttribute('hidden'), `#${id} is hidden`).toBe(true)
              }
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 64, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

describe('DateRangePicker input variant (AC-35, AC-36)', () => {
  const placements = ['top', 'inside', 'none'] as const

  it.each(placements)(
    'AC-35/36 (labelPlacement=%s): popup and calendar buttons named after the field',
    (labelPlacement) => {
      render(
        <DateRangePicker
          labelPlacement={labelPlacement}
          value={{ start: DEC_9, end: null }}
          onChange={() => {}}
        />
      )
      const startBtn = screen.getByRole('button', { name: 'Open calendar Start' })
      const endBtn = screen.getByRole('button', { name: 'Open calendar End' })
      for (const b of [startBtn, endBtn]) {
        expect(b).toHaveAttribute('aria-haspopup', 'dialog')
        expect(b).toHaveAttribute('aria-label', 'Open calendar')
        expect(b).toHaveAttribute('aria-expanded', 'false')
        expect(b).not.toHaveAttribute('aria-controls')
      }
      expect(screen.queryByRole('dialog')).toBeNull()

      fireEvent.click(startBtn)
      let dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAccessibleName('Start December 2026')
      expect(startBtn).toHaveAttribute('aria-expanded', 'true')
      expect(document.getElementById(startBtn.getAttribute('aria-controls')!)).toBe(dialog)
      expect(endBtn).toHaveAttribute('aria-expanded', 'false')
      expect(endBtn).not.toHaveAttribute('aria-controls')
      expectIdrefsResolve()

      fireEvent.click(endBtn)
      dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAccessibleName('End December 2026')
      expect(endBtn).toHaveAttribute('aria-expanded', 'true')
      expect(document.getElementById(endBtn.getAttribute('aria-controls')!)).toBe(dialog)
      expect(startBtn).toHaveAttribute('aria-expanded', 'false')
      expect(startBtn).not.toHaveAttribute('aria-controls')

      fireEvent.click(endBtn)
      expect(screen.queryByRole('dialog')).toBeNull()
      for (const b of [startBtn, endBtn]) {
        expect(b).toHaveAttribute('aria-expanded', 'false')
        expect(b).not.toHaveAttribute('aria-controls')
      }
    }
  )

  it.each(placements)('AC-35 (labelPlacement=%s): custom startLabel/endLabel', (labelPlacement) => {
    render(
      <DateRangePicker
        labelPlacement={labelPlacement}
        startLabel="入住"
        endLabel="退房"
        value={{ start: DEC_9, end: null }}
        onChange={() => {}}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar 入住' }))
    expect(screen.getByRole('dialog')).toHaveAccessibleName('入住 December 2026')
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar 退房' }))
    expect(screen.getByRole('dialog')).toHaveAccessibleName('退房 December 2026')
  })

  it('AC-36: zh-TW names "開啟日曆 開始" / "開啟日曆 結束"', () => {
    render(
      <LocaleProvider locale={zhTW}>
        <DateRangePicker />
      </LocaleProvider>
    )
    const a = screen.getByRole('button', { name: '開啟日曆 開始' })
    const b = screen.getByRole('button', { name: '開啟日曆 結束' })
    expect(a).not.toBe(b)
  })

  it('AC-35: focusing the start input opens the start popup with the start name', () => {
    render(<DateRangePicker value={{ start: DEC_9, end: null }} onChange={() => {}} />)
    fireEvent.focus(screen.getByRole('textbox', { name: 'Start' }))
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Start December 2026')
  })
})

describe('DateRangePicker calendar variant (AC-37)', () => {
  it('AC-37: trigger state and dialog name (en)', () => {
    render(<DateRangePicker variant="calendar" />)
    const trigger = screen.getByTestId('calendar-trigger')
    expect(trigger).toHaveAccessibleName('Select date range')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-controls')
    fireEvent.click(trigger)
    const pop = screen.getByTestId('calendar-popover')
    expect(pop).toHaveAttribute('role', 'dialog')
    expect(pop).toHaveAccessibleName('Select date range')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(trigger.getAttribute('aria-controls')!)).toBe(pop)
    expect(pop).not.toHaveAttribute('aria-modal')
  })

  it('AC-37: zh-TW dialog name follows the locale', () => {
    render(
      <LocaleProvider locale={zhTW}>
        <DateRangePicker variant="calendar" />
      </LocaleProvider>
    )
    fireEvent.click(screen.getByTestId('calendar-trigger'))
    expect(screen.getByRole('dialog')).toHaveAccessibleName(zhTW.dateRangePicker.selectRange)
  })
})

describe('DateRangePicker IDREFs [property] (AC-38)', () => {
  it(
    'AC-38 [property]: every IDREF resolves, one named dialog when open, no duplicate ids across two pickers',
    () => {
      fc.assert(
        fc.property(
          fc.constantFrom('input', 'calendar') as fc.Arbitrary<'input' | 'calendar'>,
          fc.constantFrom('top', 'inside', 'none') as fc.Arbitrary<'top' | 'inside' | 'none'>,
          fc.constantFrom('none', 'start', 'end'),
          fc.boolean(),
          (variant, labelPlacement, field, controlled) => {
            const openProp = controlled ? field !== 'none' : undefined
            const { container } = render(
              <div>
                <div data-testid="p1">
                  <DateRangePicker
                    variant={variant}
                    labelPlacement={labelPlacement}
                    open={openProp}
                    onOpenChange={() => {}}
                  />
                </div>
                <div data-testid="p2">
                  <DateRangePicker variant={variant} labelPlacement={labelPlacement} />
                </div>
              </div>
            )
            try {
              const p1 = within(container).getByTestId('p1')
              if (field !== 'none') {
                if (variant === 'calendar') {
                  if (!controlled) fireEvent.click(within(p1).getByTestId('calendar-trigger'))
                } else if (!controlled || field === 'end') {
                  const name = field === 'start' ? 'Open calendar Start' : 'Open calendar End'
                  fireEvent.click(within(p1).getByRole('button', { name }))
                }
              }
              // Open the second picker too so both sets of ids are in the DOM
              const p2 = within(container).getByTestId('p2')
              if (variant === 'calendar')
                fireEvent.click(within(p2).getByTestId('calendar-trigger'))
              else fireEvent.click(within(p2).getByRole('button', { name: 'Open calendar End' }))

              expectIdrefsResolve(container)
              const dialogs1 = within(p1).queryAllByRole('dialog')
              if (field === 'none') expect(dialogs1).toHaveLength(0)
              else {
                expect(dialogs1).toHaveLength(1)
                expect(dialogs1[0].textContent).not.toBe(null)
                expect(dialogs1[0]).toHaveAccessibleName(/\S/)
              }
              expect(within(p2).getAllByRole('dialog')).toHaveLength(1)
              const ids = Array.from(container.querySelectorAll('[id]')).map((e) => e.id)
              expect(new Set(ids).size).toBe(ids.length)
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 60, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})
