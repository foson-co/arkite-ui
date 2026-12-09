import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DatePicker } from './DatePicker'
import { DateRangePicker } from './DateRangePicker'
import { FormControl, FormField } from '../form'

// a11y-remaining AC-33 (layout half), verifier-written: the name elements the
// pickers add are hidden and take no space in a real layout engine.

const DEC_9 = new Date(2026, 11, 9)

/** Ids an element's aria-labelledby points at, minus the visible month heading */
function addedNameElements(el: Element, month: string): HTMLElement[] {
  return (el.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => document.getElementById(id)!)
    .filter((n) => n.textContent?.trim() !== month)
}

describe('hidden name elements take no space (AC-33)', () => {
  it('DatePicker: the hidden span in the open popup has hidden and offsetHeight 0', () => {
    render(
      <FormField label="Due date" required>
        <FormControl>
          <DatePicker value={DEC_9} onChange={() => {}} />
        </FormControl>
      </FormField>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    const added = addedNameElements(screen.getByRole('dialog'), 'December 2026')
    expect(added).toHaveLength(1)
    for (const el of added) {
      expect(el).toHaveAttribute('hidden')
      expect(el.offsetHeight).toBe(0)
      expect(el.offsetWidth).toBe(0)
      expect(getComputedStyle(el).display).toBe('none')
    }
  })

  it('DateRangePicker: both field-name spans are hidden and take no space', () => {
    render(<DateRangePicker value={{ start: DEC_9, end: null }} onChange={() => {}} />)
    const [startBtn] = screen.getAllByRole('button', { name: /^Open calendar/ })
    fireEvent.click(startBtn)
    const ids = new Set(
      [
        ...(startBtn.getAttribute('aria-labelledby') ?? '').split(/\s+/),
        ...(screen.getByRole('dialog').getAttribute('aria-labelledby') ?? '').split(/\s+/),
      ].filter((id) => id && id !== startBtn.id)
    )
    const spans = [...ids]
      .map((id) => document.getElementById(id)!)
      .filter((n) => n.textContent?.trim() !== 'December 2026')
    expect(spans.length).toBeGreaterThan(0)
    for (const el of spans) {
      expect(el).toHaveAttribute('hidden')
      expect(el.offsetHeight).toBe(0)
    }
  })
})
