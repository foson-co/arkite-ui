// a11y-remaining round-01, orchestrator check 2a (Build deviation 5): the
// hidden name span is `<span hidden title={name} />`. Does Chromium's own AX
// tree compute "<field label> <month>" for the DatePicker popup and
// "Open calendar Start/End" for the DateRangePicker calendar buttons?
import { fireEvent, render, screen } from '@testing-library/react'
import { commands } from 'vitest/browser'
import { describe, expect, it } from 'vitest'
import { DatePicker } from '../../../../src/components/date-picker/DatePicker'
import { DateRangePicker } from '../../../../src/components/date-picker/DateRangePicker'
import { FormControl, FormField } from '../../../../src/components/form'
import { LocaleProvider, zhTW } from '../../../../src/locale'

interface AxNode {
  role: string
  name: string
  tag: string | null
  ignored: boolean
}

declare module 'vitest/browser' {
  interface BrowserCommands {
    axTagged: () => Promise<AxNode[]>
  }
}

const DEC_9 = new Date(2026, 11, 9)

async function ax(tag: string): Promise<AxNode> {
  // Let Chrome's AX tree catch up with the DOM
  await new Promise((r) => setTimeout(r, 100))
  const nodes = (await commands.axTagged()).filter((n) => n.tag === tag)
  expect(nodes, `AX node data-ax=${tag}`).toHaveLength(1)
  return nodes[0]
}

/** Tag the element so the CDP side can find its AX node. */
function tag(el: Element, name: string) {
  el.setAttribute('data-ax', name)
}

describe('Chromium AX tree: DatePicker popup name (AC-31, AC-32)', () => {
  it('FormField label (required) -> "Due date December 2026"', async () => {
    render(
      <FormField label="Due date" required>
        <FormControl>
          <DatePicker value={DEC_9} onChange={() => {}} />
        </FormControl>
      </FormField>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    tag(screen.getByRole('dialog'), 'dp-formfield')
    const node = await ax('dp-formfield')
    expect(node.role).toBe('dialog')
    expect(node.name).toBe('Due date December 2026')
  })

  it('consumer aria-label -> "生日 December 2026"', async () => {
    render(<DatePicker value={DEC_9} onChange={() => {}} aria-label="生日" />)
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    tag(screen.getByRole('dialog'), 'dp-arialabel')
    expect((await ax('dp-arialabel')).name).toBe('生日 December 2026')
  })

  it('consumer aria-labelledby -> "外部標籤 December 2026"', async () => {
    render(
      <>
        <span id="ext-ax">外部標籤</span>
        <DatePicker value={DEC_9} onChange={() => {}} aria-labelledby="ext-ax" />
      </>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    tag(screen.getByRole('dialog'), 'dp-labelledby')
    expect((await ax('dp-labelledby')).name).toBe('外部標籤 December 2026')
  })

  it('no name source -> "December 2026"', async () => {
    render(<DatePicker value={DEC_9} onChange={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    tag(screen.getByRole('dialog'), 'dp-none')
    expect((await ax('dp-none')).name).toBe('December 2026')
  })
})

describe('Chromium AX tree: DateRangePicker (AC-35, AC-36)', () => {
  it.each(['top', 'inside', 'none'] as const)(
    'labelPlacement=%s: calendar buttons "Open calendar Start/End", popup "Start December 2026"',
    async (labelPlacement) => {
      render(
        <DateRangePicker
          labelPlacement={labelPlacement}
          value={{ start: DEC_9, end: null }}
          onChange={() => {}}
        />
      )
      const [startBtn, endBtn] = screen.getAllByRole('button', { name: /^Open calendar/ })
      tag(startBtn, `drp-start-${labelPlacement}`)
      tag(endBtn, `drp-end-${labelPlacement}`)
      expect((await ax(`drp-start-${labelPlacement}`)).name).toBe('Open calendar Start')
      expect((await ax(`drp-end-${labelPlacement}`)).name).toBe('Open calendar End')
      fireEvent.click(startBtn)
      tag(screen.getByRole('dialog'), `drp-pop-${labelPlacement}`)
      const pop = await ax(`drp-pop-${labelPlacement}`)
      expect(pop.role).toBe('dialog')
      expect(pop.name).toBe('Start December 2026')
    }
  )

  it('zh-TW: "開啟日曆 開始" / "開啟日曆 結束"', async () => {
    render(
      <LocaleProvider locale={zhTW}>
        <DateRangePicker />
      </LocaleProvider>
    )
    const [startBtn, endBtn] = screen.getAllByRole('button', { name: /^開啟日曆/ })
    tag(startBtn, 'drp-zh-start')
    tag(endBtn, 'drp-zh-end')
    expect((await ax('drp-zh-start')).name).toBe('開啟日曆 開始')
    expect((await ax('drp-zh-end')).name).toBe('開啟日曆 結束')
  })

  it('calendar variant: popup "Select date range"', async () => {
    render(<DateRangePicker variant="calendar" />)
    fireEvent.click(screen.getByTestId('calendar-trigger'))
    tag(screen.getByTestId('calendar-popover'), 'drp-cal')
    const pop = await ax('drp-cal')
    expect(pop.role).toBe('dialog')
    expect(pop.name).toBe('Select date range')
  })
})
