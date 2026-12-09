import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { DateRangePicker } from './DateRangePicker'

// Chromium's name for the calendar variant trigger (api-extensions AC-90).
// JavaScript accname (toHaveAccessibleName) is not evidence of what Chromium
// computes, so this asks the accessibility tree over CDP (getAXName,
// src/test-commands.ax.ts). Under jsdom (the `unit` project also picks up
// *.keyboard.test.tsx) there is no Chromium to ask.
const realBrowser = !navigator.userAgent.includes('jsdom')

async function getAXName(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
}

const range = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const rangeText = '2026-12-01 ~ 2026-12-09'

describe.skipIf(!realBrowser)('DateRangePicker calendar trigger name in Chromium (CDP)', () => {
  it('<label for> + id: "<label> <range>"', async () => {
    render(
      <>
        <label htmlFor="period">統計期間</label>
        <DateRangePicker variant="calendar" id="period" value={range} />
      </>
    )

    expect(await getAXName('#period')).toMatchObject({
      role: 'button',
      name: `統計期間 ${rangeText}`,
    })
  })

  it('aria-label: "<aria-label> <range>"', async () => {
    render(<DateRangePicker variant="calendar" aria-label="統計期間" value={range} />)

    expect(await getAXName('[data-testid="calendar-trigger"]')).toMatchObject({
      role: 'button',
      name: `統計期間 ${rangeText}`,
    })
  })

  it('aria-labelledby: "<referenced text> <range>"', async () => {
    render(
      <>
        <span id="lbl">期間</span>
        <DateRangePicker variant="calendar" aria-labelledby="lbl" value={range} />
      </>
    )

    expect(await getAXName('[data-testid="calendar-trigger"]')).toMatchObject({
      name: `期間 ${rangeText}`,
    })
  })

  it('no naming attributes: the range text, as before', async () => {
    render(<DateRangePicker variant="calendar" value={range} />)

    expect(await getAXName('[data-testid="calendar-trigger"]')).toMatchObject({
      name: rangeText,
    })
  })
})
