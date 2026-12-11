import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import { useState, type ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DateRangePicker, type DateRangeValue } from './DateRangePicker'
import { FormControl, FormField } from '../form'
import { LocaleProvider, zhTW } from '../../locale'
import baseline from '../../__fixtures__/popup-name-portal-ssr-e58f2fc.json'
import {
  NOW,
  RANGE,
  calendarBehaviourTrace,
  rangeDomScenarios,
  renderSnapshot,
  triggerScenarios,
  triggerSnapshot,
} from '../../__fixtures__/popup-name-portal-ssr.scenarios'

// popup-name-portal-ssr S1 acceptance (jsdom half), written by the verifier
// from Proposal AC-03 to AC-06, AC-08 and Design I-1 to I-4. Names here are
// structural (the referenced elements' title/text) plus dom-accessibility-api
// as an auxiliary; Chromium's own names are in
// range-popup-naming.acceptance.keyboard.test.tsx (getAXName over CDP).

// Allow all generated cases to finish on the shared CI runner.
const PROPERTY_TIMEOUT = 120_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 90_000, markInterruptAsFailure: true }

const EN = 'Select date range'
const ZH = zhTW.dateRangePicker.selectRange

const tokens = (el: Element, attr = 'aria-labelledby') =>
  (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)

/**
 * Name from aria-labelledby (each referenced element's text, or its title when
 * it has no text — accname 2I), else aria-label. Structural, not accname: the
 * Chromium file checks the real thing.
 */
function structuralName(el: Element): string {
  const ids = tokens(el)
  if (ids.length) {
    return ids
      .map((id) => {
        const ref = document.getElementById(id)!
        const text = (ref.textContent ?? '').trim()
        return text || ref.getAttribute('title') || ''
      })
      .filter(Boolean)
      .join(' ')
  }
  return el.getAttribute('aria-label') ?? ''
}

const popupIn = (root: HTMLElement) => within(root).getByTestId('calendar-popover')
const triggerIn = (root: HTMLElement) => within(root).getByTestId('calendar-trigger')

afterEach(() => {
  vi.useRealTimers()
})

describe('AC-03 (jsdom counterpart): name source precedence', () => {
  it('AC-03 (1): consumer aria-labelledby -> "外部標籤 Select date range", first token is ext', () => {
    const { container } = render(
      <>
        <span id="ext">外部標籤</span>
        <label htmlFor="p">不該用的標籤</label>
        <DateRangePicker
          variant="calendar"
          id="p"
          aria-labelledby="ext"
          aria-label="不該用"
          value={RANGE}
          defaultOpen
        />
      </>
    )
    const popup = popupIn(container)
    expect(tokens(popup)[0]).toBe('ext')
    expect(popup).not.toHaveAttribute('aria-label')
    expect(structuralName(popup)).toBe(`外部標籤 ${EN}`)
    expect(popup).toHaveAccessibleName(`外部標籤 ${EN}`)
    // consumer ids are reused: the component adds no field-name span of its own
    expect(popup.querySelectorAll(':scope > span[hidden]')).toHaveLength(1)
  })

  it('AC-03 (2): aria-label wins over <label for> -> "住宿 Select date range"', () => {
    const { container } = render(
      <>
        <label htmlFor="p">不該用的標籤</label>
        <DateRangePicker variant="calendar" id="p" aria-label="住宿" value={RANGE} defaultOpen />
      </>
    )
    const popup = popupIn(container)
    expect(structuralName(popup)).toBe(`住宿 ${EN}`)
    expect(popup).toHaveAccessibleName(`住宿 ${EN}`)
  })

  it('AC-03 (3): <label for> -> "<label text> Select date range"', () => {
    const { container } = render(
      <>
        <label htmlFor="p">統計期間</label>
        <DateRangePicker variant="calendar" id="p" value={RANGE} defaultOpen />
      </>
    )
    const popup = popupIn(container)
    expect(structuralName(popup)).toBe(`統計期間 ${EN}`)
    expect(popup).toHaveAccessibleName(`統計期間 ${EN}`)
  })

  it.each([
    ['nothing', <DateRangePicker key="n" variant="calendar" value={RANGE} defaultOpen />],
    ['id only', <DateRangePicker key="i" variant="calendar" id="p" value={RANGE} defaultOpen />],
    [
      'FormField without label',
      <FormField key="f">
        <FormControl>
          <DateRangePicker variant="calendar" value={RANGE} defaultOpen />
        </FormControl>
      </FormField>,
    ],
  ])('AC-03 (4): %s -> "Select date range" via aria-label, no aria-labelledby', (_, el) => {
    const { container } = render(el)
    const popup = popupIn(container)
    expect(popup).toHaveAttribute('aria-label', EN)
    expect(popup).not.toHaveAttribute('aria-labelledby')
    expect(popup).toHaveAccessibleName(EN)
  })
})

describe('AC-04: locale', () => {
  it('AC-04: zh-TW + <label for> -> "統計期間 選擇日期範圍"', () => {
    const { container } = render(
      <LocaleProvider locale={zhTW}>
        <label htmlFor="p">統計期間</label>
        <DateRangePicker variant="calendar" id="p" value={RANGE} defaultOpen />
      </LocaleProvider>
    )
    expect(ZH).toBe('選擇日期範圍')
    expect(structuralName(popupIn(container))).toBe(`統計期間 ${ZH}`)
  })

  it('AC-04: PartialArkiteLocale override -> "統計期間 挑選期間", no source -> "挑選期間"', () => {
    const override = { dateRangePicker: { selectRange: '挑選期間' } }
    const { container } = render(
      <LocaleProvider locale={override}>
        <div data-testid="a">
          <label htmlFor="p">統計期間</label>
          <DateRangePicker variant="calendar" id="p" value={RANGE} defaultOpen />
        </div>
        <div data-testid="b">
          <DateRangePicker variant="calendar" value={RANGE} defaultOpen />
        </div>
      </LocaleProvider>
    )
    expect(structuralName(popupIn(within(container).getByTestId('a')))).toBe('統計期間 挑選期間')
    const bare = popupIn(within(container).getByTestId('b'))
    expect(bare).toHaveAttribute('aria-label', '挑選期間')
    expect(bare).not.toHaveAttribute('aria-labelledby')
  })
})

// ---------------------------------------------------------------------------
// AC-05 [property]

type LabelFor = 'none' | 'plain' | 'asterisk'
interface Combo {
  labelledBy: boolean
  ariaLabel: boolean
  labelFor: LabelFor
  value: 'none' | 'start' | 'both'
  locale: 'en' | 'zh'
  open: 'click' | 'defaultOpen' | 'controlled'
}

const comboArb: fc.Arbitrary<Combo> = fc.record({
  labelledBy: fc.boolean(),
  ariaLabel: fc.boolean(),
  labelFor: fc.constantFrom<LabelFor>('none', 'plain', 'asterisk'),
  value: fc.constantFrom<Combo['value']>('none', 'start', 'both'),
  locale: fc.constantFrom<Combo['locale']>('en', 'zh'),
  open: fc.constantFrom<Combo['open']>('click', 'defaultOpen', 'controlled'),
})

/** Per-instance texts, distinct so getByText can tell the two instances apart. */
const TEXTS = [
  { id: 'fa', label: '統計期間', ext: '外部標籤', aria: '住宿' },
  { id: 'fb', label: '比較期間', ext: '外部對照', aria: '行程' },
]

function instance(c: Combo, i: number): ReactElement {
  const t = TEXTS[i]
  const value: DateRangeValue | undefined =
    c.value === 'none' ? undefined : c.value === 'start' ? { start: RANGE.start, end: null } : RANGE
  return (
    <div data-testid={`inst-${i}`} key={i}>
      {c.labelledBy && <span id={`ext-${i}`}>{t.ext}</span>}
      {c.labelFor !== 'none' && (
        <label htmlFor={t.id}>
          {t.label}
          {c.labelFor === 'asterisk' && <span aria-hidden="true">*</span>}
        </label>
      )}
      <DateRangePicker
        variant="calendar"
        id={c.labelFor !== 'none' ? t.id : undefined}
        aria-labelledby={c.labelledBy ? `ext-${i}` : undefined}
        aria-label={c.ariaLabel ? t.aria : undefined}
        value={value}
        defaultOpen={c.open === 'defaultOpen' ? true : undefined}
        open={c.open === 'controlled' ? true : undefined}
      />
    </div>
  )
}

function expectedField(c: Combo, i: number): string {
  const t = TEXTS[i]
  if (c.labelledBy) return t.ext
  if (c.ariaLabel) return t.aria
  if (c.labelFor !== 'none') return t.label
  return ''
}

function checkCombo(c: Combo) {
  const sel = c.locale === 'zh' ? ZH : EN
  const page = (
    <>
      {instance(c, 0)}
      {instance(c, 1)}
    </>
  )
  render(c.locale === 'zh' ? <LocaleProvider locale={zhTW}>{page}</LocaleProvider> : page)
  if (c.open === 'click') {
    for (const i of [0, 1]) fireEvent.click(triggerIn(screen.getByTestId(`inst-${i}`)))
  }
  for (const i of [0, 1]) {
    const root = screen.getByTestId(`inst-${i}`)
    const popup = popupIn(root)
    const trigger = triggerIn(root)
    const valueSpan = trigger.querySelector('span[id]')!
    const valueText = valueSpan.textContent ?? ''
    const field = expectedField(c, i)
    const ids = tokens(popup)

    // every token resolves
    for (const id of ids) expect(document.getElementById(id), `token ${id}`).not.toBeNull()
    // never the trigger or its value span (I-2)
    if (trigger.id) expect(ids).not.toContain(trigger.id)
    expect(ids).not.toContain(valueSpan.id)

    const name = structuralName(popup)
    expect(name).toBe(field ? `${field} ${sel}` : sel)
    expect(name.endsWith(sel)).toBe(true)
    if (c.value !== 'none' && !field.includes(valueText)) {
      expect(name).not.toContain(valueText)
      expect(name).not.toContain('2026-12-01')
    }

    // spans the component adds: hidden, no text, named by title (I-4)
    const added = [...popup.querySelectorAll(':scope > span[hidden]')]
    for (const s of added) {
      expect(s.childNodes).toHaveLength(0)
      expect(s.getAttribute('title')).toBeTruthy()
    }
    if (!field) {
      // I-3: no field name -> 0.26.0 shape
      expect(popup).toHaveAttribute('aria-label', sel)
      expect(popup).not.toHaveAttribute('aria-labelledby')
      expect(added).toHaveLength(0)
    } else {
      expect(popup).not.toHaveAttribute('aria-label')
    }

    // the field's visible text is found exactly once (title, not text)
    const t = TEXTS[i]
    if (c.labelFor !== 'none') expect(screen.getAllByText(t.label)).toHaveLength(1)
    if (c.labelledBy) expect(screen.getAllByText(t.ext)).toHaveLength(1)
    if (c.ariaLabel) expect(screen.queryAllByText(t.aria)).toHaveLength(0)
  }
  // two instances on one page: no duplicate id
  const allIds = [...document.querySelectorAll('[id]')].map((e) => e.id)
  expect(new Set(allIds).size).toBe(allIds.length)
}

describe('AC-05 [property] popup name structure', () => {
  it(
    'AC-05: for any source x value x locale x open mode, tokens resolve, never the trigger/value, name ends with selectRange, hidden title spans, unique ids',
    () => {
      fc.assert(
        fc.property(comboArb, (c) => {
          try {
            checkCombo(c)
          } finally {
            cleanup()
          }
        }),
        { numRuns: 120, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

describe('AC-06: label read on open', () => {
  it('AC-06: label text changed while closed -> next open is named after the new text', () => {
    function Page() {
      const [label, setLabel] = useState('統計期間')
      return (
        <>
          <button type="button" onClick={() => setLabel('比較期間')}>
            rename
          </button>
          <label htmlFor="p">{label}</label>
          <DateRangePicker variant="calendar" id="p" value={RANGE} />
        </>
      )
    }
    render(<Page />)
    const trigger = screen.getByTestId('calendar-trigger')
    fireEvent.click(trigger)
    expect(structuralName(screen.getByTestId('calendar-popover'))).toBe(`統計期間 ${EN}`)
    fireEvent.click(trigger)
    expect(screen.queryByTestId('calendar-popover')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'rename' }))
    fireEvent.click(trigger)
    const popup = screen.getByTestId('calendar-popover')
    expect(structuralName(popup)).toBe(`比較期間 ${EN}`)
    expect(popup).toHaveAccessibleName(`比較期間 ${EN}`)
  })
})

// ---------------------------------------------------------------------------
// AC-08: against constants captured on e58f2fc (src/__fixtures__)

describe('AC-08 (not to change): DOM and behaviour equal the e58f2fc baseline', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: NOW })
  })

  it.each(Object.keys(rangeDomScenarios))('AC-08: %s', (key) => {
    expect(renderSnapshot(rangeDomScenarios[key]())).toBe(
      (baseline.range as Record<string, string>)[key]
    )
  })

  it.each(
    Object.keys(triggerScenarios).flatMap((k) => [
      [k, false],
      [k, true],
    ]) as [string, boolean][]
  )('AC-08: trigger attributes, %s, open=%s', (key, open) => {
    expect(triggerSnapshot(triggerScenarios[key](open))).toBe(
      (baseline.trigger as Record<string, string>)[`${key}, ${open ? 'open' : 'closed'}`]
    )
  })

  it.each([
    ['none', false],
    ['label', true],
  ] as const)(
    'AC-08: calendar behaviour trace (%s): selection, callbacks, clear, today, months, outside click',
    async (key, withLabel) => {
      const trace = await calendarBehaviourTrace(withLabel)
      const expected = (baseline.behaviour as Record<string, string[]>)[key]
      expect(trace).toHaveLength(expected.length)
      trace.forEach((line, i) => expect(line, `step ${i}`).toBe(expected[i]))
    },
    90_000
  )

  it('AC-08: with a field name source, only the popup naming differs from the baseline', () => {
    render(
      <>
        <label htmlFor="period">統計期間</label>
        <DateRangePicker variant="calendar" id="period" value={RANGE} defaultOpen />
      </>
    )
    const popup = screen.getByTestId('calendar-popover')
    const names = [...popup.attributes].map((a) => a.name).sort()
    expect(names).toEqual(['aria-labelledby', 'class', 'data-testid', 'id', 'role'])
    expect(popup).toHaveAttribute('role', 'dialog')
    expect(popup).not.toHaveAttribute('aria-modal')
    expect(popup.className).toBe(
      'bg-card absolute top-full left-0 z-50 mt-1 min-w-[540px] rounded-lg border shadow-lg'
    )
    const trigger = screen.getByTestId('calendar-trigger')
    expect(trigger.getAttribute('aria-controls')).toBe(popup.id)
  })
})
