import { cleanup, render, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { DateRangePicker, type DateRangeValue } from './DateRangePicker'
import { FormControl, FormField } from '../form'
import { LocaleProvider, zhTW } from '../../locale'

// popup-name-portal-ssr S1 acceptance, Chromium half (AC-01 to AC-04, AC-05
// sample, AC-08 trigger names), written by the verifier. Names are Chromium's
// own, read over CDP with commands.getAXName (src/test-commands.ax.ts) — never
// toHaveAccessibleName. The popup is opened with real input (vitest/browser
// userEvent, Playwright). Skipped under jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function browser() {
  return import('vitest/browser')
}
async function ax(selector: string) {
  const { commands } = await browser()
  return commands.getAXName(selector)
}
async function open(root: ParentNode = document.body) {
  const { userEvent } = await browser()
  await userEvent.click(within(root as HTMLElement).getByTestId('calendar-trigger'))
  return within(root as HTMLElement).getByTestId('calendar-popover')
}

const RANGE: DateRangeValue = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const RANGE_TEXT = '2026-12-01 ~ 2026-12-09'
const EN = 'Select date range'
const POPUP = '[data-testid="calendar-popover"]'
const TRIGGER = '[data-testid="calendar-trigger"]'

describe.skipIf(!realBrowser)('AC-01 to AC-04: calendar popup name in Chromium (CDP)', () => {
  it('AC-01: <label for> 統計期間 -> popup "統計期間 Select date range" without the value; trigger unchanged', async () => {
    render(
      <>
        <label htmlFor="period">統計期間</label>
        <DateRangePicker id="period" variant="calendar" value={RANGE} />
      </>
    )
    await open()
    const popup = await ax(POPUP)
    expect(popup).toMatchObject({ role: 'dialog', name: `統計期間 ${EN}` })
    expect(popup!.name).not.toContain('2026-12-01')
    expect((await ax(TRIGGER))!.name).toBe(`統計期間 ${RANGE_TEXT}`)
  })

  it('AC-02: FormField label="統計期間" required -> "統計期間 Select date range", no "*"', async () => {
    render(
      <FormField label="統計期間" required>
        <FormControl>
          <DateRangePicker variant="calendar" value={RANGE} />
        </FormControl>
      </FormField>
    )
    await open()
    const name = (await ax(POPUP))!.name
    expect(name).toBe(`統計期間 ${EN}`)
    expect(name).not.toContain('*')
  })

  it('AC-03 (1): consumer aria-labelledby -> "外部標籤 Select date range", first token ext', async () => {
    render(
      <>
        <span id="ext">外部標籤</span>
        <DateRangePicker
          variant="calendar"
          aria-labelledby="ext"
          aria-label="不該用"
          value={RANGE}
        />
      </>
    )
    const el = await open()
    expect(el.getAttribute('aria-labelledby')!.split(/\s+/)[0]).toBe('ext')
    expect((await ax(POPUP))!.name).toBe(`外部標籤 ${EN}`)
  })

  it('AC-03 (2): aria-label="住宿" -> "住宿 Select date range"', async () => {
    render(
      <>
        <label htmlFor="p">不該用的標籤</label>
        <DateRangePicker variant="calendar" id="p" aria-label="住宿" value={RANGE} />
      </>
    )
    await open()
    expect((await ax(POPUP))!.name).toBe(`住宿 ${EN}`)
  })

  it('AC-03 (3): <label for> -> "<label text> Select date range"', async () => {
    render(
      <>
        <label htmlFor="p">比較期間</label>
        <DateRangePicker variant="calendar" id="p" value={RANGE} />
      </>
    )
    await open()
    expect((await ax(POPUP))!.name).toBe(`比較期間 ${EN}`)
  })

  it.each([
    ['nothing', <DateRangePicker key="n" variant="calendar" value={RANGE} />],
    ['id only', <DateRangePicker key="i" variant="calendar" id="p" value={RANGE} />],
    [
      'FormField without label',
      <FormField key="f">
        <FormControl>
          <DateRangePicker variant="calendar" value={RANGE} />
        </FormControl>
      </FormField>,
    ],
  ] as [string, ReactElement][])('AC-03 (4): %s -> "Select date range"', async (_, el) => {
    render(el)
    await open()
    expect((await ax(POPUP))!.name).toBe(EN)
    // AC-08: trigger name as before (value only)
    expect((await ax(TRIGGER))!.name).toBe(RANGE_TEXT)
  })

  it('AC-04: zh-TW + <label for> -> "統計期間 選擇日期範圍"', async () => {
    render(
      <LocaleProvider locale={zhTW}>
        <label htmlFor="p">統計期間</label>
        <DateRangePicker variant="calendar" id="p" value={RANGE} />
      </LocaleProvider>
    )
    await open()
    expect((await ax(POPUP))!.name).toBe('統計期間 選擇日期範圍')
  })

  it('AC-04: selectRange override "挑選期間" -> "統計期間 挑選期間"; without a source "挑選期間"', async () => {
    const override = { dateRangePicker: { selectRange: '挑選期間' } }
    const { unmount } = render(
      <LocaleProvider locale={override}>
        <label htmlFor="p">統計期間</label>
        <DateRangePicker variant="calendar" id="p" value={RANGE} />
      </LocaleProvider>
    )
    await open()
    expect((await ax(POPUP))!.name).toBe('統計期間 挑選期間')
    unmount()
    render(
      <LocaleProvider locale={override}>
        <DateRangePicker variant="calendar" value={RANGE} />
      </LocaleProvider>
    )
    await open()
    expect((await ax(POPUP))!.name).toBe('挑選期間')
  })
})

describe.skipIf(!realBrowser)(
  'AC-08: trigger Chromium names unchanged while the popup is open',
  () => {
    it.each([
      [
        '<label for>',
        <>
          <label htmlFor="period">統計期間</label>
          <DateRangePicker variant="calendar" id="period" value={RANGE} />
        </>,
        `統計期間 ${RANGE_TEXT}`,
      ],
      [
        'aria-labelledby',
        <>
          <span id="lbl">期間</span>
          <DateRangePicker variant="calendar" aria-labelledby="lbl" value={RANGE} />
        </>,
        `期間 ${RANGE_TEXT}`,
      ],
      [
        'aria-label',
        <DateRangePicker key="a" variant="calendar" aria-label="統計期間" value={RANGE} />,
        `統計期間 ${RANGE_TEXT}`,
      ],
    ] as [string, ReactElement, string][])(
      'AC-08: %s trigger name, closed and open (api-extensions AC-90/91 baseline)',
      async (_, el, expected) => {
        render(el)
        expect((await ax(TRIGGER))!.name).toBe(expected)
        await open()
        expect((await ax(TRIGGER))!.name).toBe(expected)
      }
    )
  }
)

// AC-05, Chromium sample: 8 combinations drawn by fast-check from the same
// dimensions as the jsdom property, opened with real clicks.
describe.skipIf(!realBrowser)('AC-05 [property] Chromium sample', () => {
  it('AC-05: 8 sampled combinations end with selectRange and never contain the value', async () => {
    const arb = fc.record({
      labelledBy: fc.boolean(),
      ariaLabel: fc.boolean(),
      labelFor: fc.constantFrom('none', 'plain', 'asterisk'),
      value: fc.constantFrom('start', 'both'),
      zh: fc.boolean(),
    })
    await fc.assert(
      fc.asyncProperty(arb, async (c) => {
        try {
          const sel = c.zh ? zhTW.dateRangePicker.selectRange : EN
          const value = c.value === 'start' ? { start: RANGE.start, end: null } : RANGE
          const page = (
            <div data-testid="w">
              {c.labelledBy && <span id="ext">外部標籤</span>}
              {c.labelFor !== 'none' && (
                <label htmlFor="fld">
                  統計期間{c.labelFor === 'asterisk' && <span aria-hidden="true">*</span>}
                </label>
              )}
              <DateRangePicker
                variant="calendar"
                id={c.labelFor !== 'none' ? 'fld' : undefined}
                aria-labelledby={c.labelledBy ? 'ext' : undefined}
                aria-label={c.ariaLabel ? '住宿' : undefined}
                value={value}
              />
            </div>
          )
          render(c.zh ? <LocaleProvider locale={zhTW}>{page}</LocaleProvider> : page)
          await open(screen.getByTestId('w'))
          const field = c.labelledBy
            ? '外部標籤'
            : c.ariaLabel
              ? '住宿'
              : c.labelFor !== 'none'
                ? '統計期間'
                : ''
          const name = (await ax(POPUP))!.name
          expect(name).toBe(field ? `${field} ${sel}` : sel)
          expect(name).not.toContain('2026-12-01')
        } finally {
          cleanup()
        }
      }),
      { numRuns: 8, seed: 20261209 }
    )
  })
})
