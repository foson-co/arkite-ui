import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DateRangePicker } from './DateRangePicker'
import { TenantSwitcher } from '../tenant-switcher'
import { Combobox } from '../combobox'
import { FormControl, FormField, FormMessage } from '../form'

// api-extensions AC-90, AC-92 (Chromium half) and review probes, written by the
// verifier. Names are Chromium's own, read over CDP through getAXName — never
// toHaveAccessibleName / ariaSnapshot. Skipped under jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function ax(selector: string) {
  const { commands } = await import('vitest/browser')
  return commands.getAXName(selector)
}

const RANGE = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 9) }
const RANGE_TEXT = '2026-12-01 ~ 2026-12-09'
const TENANTS = [{ id: 'a', name: 'Acme' }]

describe.skipIf(!realBrowser)('AC-90 / AC-92 trigger names in Chromium (CDP)', () => {
  it('AC-90: DateRangePicker calendar, id + <label for> -> "統計期間 <range>"', async () => {
    render(
      <>
        <label htmlFor="period">統計期間</label>
        <DateRangePicker variant="calendar" id="period" value={RANGE} />
      </>
    )
    expect(await ax('[data-testid="calendar-trigger"]')).toMatchObject({
      name: `統計期間 ${RANGE_TEXT}`,
    })
  })

  it('AC-91 (Chromium): aria-label and aria-labelledby', async () => {
    const { unmount } = render(
      <DateRangePicker variant="calendar" aria-label="統計期間" value={RANGE} />
    )
    expect((await ax('[data-testid="calendar-trigger"]'))!.name).toBe(`統計期間 ${RANGE_TEXT}`)
    unmount()
    render(
      <>
        <span id="lbl">期間</span>
        <DateRangePicker variant="calendar" aria-labelledby="lbl" value={RANGE} />
      </>
    )
    expect((await ax('[data-testid="calendar-trigger"]'))!.name).toBe(`期間 ${RANGE_TEXT}`)
  })

  it('AC-94 (Chromium): FormField + error -> label first, error in the description', async () => {
    render(
      <FormField label="統計期間" errorMessage="請選擇期間">
        <FormControl>
          <DateRangePicker variant="calendar" value={RANGE} />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const r = await ax('[data-testid="calendar-trigger"]')
    expect(r!.name).toBe(`統計期間 ${RANGE_TEXT}`)
    expect(r!.description).toContain('請選擇期間')
  })

  it('AC-92: TenantSwitcher aria-label -> "切換租戶 Acme"; id + label and labelledby alike', async () => {
    const { unmount } = render(
      <div data-testid="w1">
        <TenantSwitcher tenants={TENANTS} value={TENANTS[0]} aria-label="切換租戶" />
      </div>
    )
    expect((await ax('[data-testid="w1"] button'))!.name).toBe('切換租戶 Acme')
    unmount()
    const { unmount: u2 } = render(
      <>
        <label htmlFor="ts">租戶</label>
        <TenantSwitcher tenants={TENANTS} value={TENANTS[0]} id="ts" />
      </>
    )
    expect((await ax('#ts'))!.name).toBe('租戶 Acme')
    u2()
    render(
      <div data-testid="w3">
        <span id="tl">租戶</span>
        <TenantSwitcher tenants={TENANTS} value={TENANTS[0]} aria-labelledby="tl" />
      </div>
    )
    expect((await ax('[data-testid="w3"] button'))!.name).toBe('租戶 Acme')
  })

  it('AC-93 (Chromium): no naming props -> the shown value, as before', async () => {
    render(
      <>
        <div data-testid="w1">
          <TenantSwitcher tenants={TENANTS} value={TENANTS[0]} />
        </div>
        <DateRangePicker variant="calendar" value={RANGE} />
      </>
    )
    expect((await ax('[data-testid="w1"] button'))!.name).toBe('Acme')
    expect((await ax('[data-testid="calendar-trigger"]'))!.name).toBe(RANGE_TEXT)
  })
})

// Review finding (beyond the AC wording, I-5 / I-9): `FormControl` has always
// injected an `id` into its child, and `FormField`'s `label` is optional. With
// no <label> at all, the id-only branch self-references the trigger, and
// Chromium reads the trigger's own value twice. Before this change the
// Combobox dropped the injected id and was named by its value alone.
describe.skipIf(!realBrowser)('review: id with no <label> (FormField without label)', () => {
  it.fails('Combobox inside a label-less FormField keeps the baseline name "台灣"', async () => {
    render(
      <FormField>
        <FormControl>
          <Combobox options={[{ value: 'tw', label: '台灣' }]} value="tw" />
        </FormControl>
      </FormField>
    )
    expect((await ax('button[role="combobox"]'))!.name).toBe('台灣')
  })

  it.fails(
    'DateRangePicker calendar inside a label-less FormField keeps the baseline name',
    async () => {
      render(
        <FormField>
          <FormControl>
            <DateRangePicker variant="calendar" value={RANGE} />
          </FormControl>
        </FormField>
      )
      expect((await ax('[data-testid="calendar-trigger"]'))!.name).toBe(RANGE_TEXT)
    }
  )

  it.fails('TenantSwitcher with an id and no <label> keeps the baseline name', async () => {
    render(<TenantSwitcher tenants={TENANTS} value={TENANTS[0]} id="ts-alone" />)
    expect((await ax('#ts-alone'))!.name).toBe('Acme')
  })
})
