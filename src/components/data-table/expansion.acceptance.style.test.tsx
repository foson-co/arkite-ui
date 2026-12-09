import { render, screen } from '@testing-library/react'
import { userEvent as browserUser } from 'vitest/browser'
import { describe, expect, it } from 'vitest'
import { DataTable, type Column } from './DataTable'
import { CollapsibleSection } from '../collapsible-section'
import { Modal } from '../modal'
import { Drawer } from '../drawer'

// api-extensions AC-16 and R5 / I-4 in a real layout engine with the real
// stylesheet, written by the verifier: the wide table's scroll region scrolls
// with the keyboard, and `keepMounted` content hidden with the `hidden`
// attribute computes to display: none even on elements with display classes.

interface Row {
  id: string
}
const data: Row[] = [{ id: 'a' }, { id: 'b' }]

describe('AC-16 keyboard scroll of the wide-table region', () => {
  it('AC-16: Tab focuses the region (minWidth, ScrollFade) and ArrowRight increases scrollLeft', async () => {
    const wide: Column<Row>[] = Array.from({ length: 12 }, (_, i) => ({
      key: `c${i}`,
      header: `Column ${i}`,
      cell: () => `value ${i}`,
    }))
    render(
      <div style={{ width: 400 }}>
        <button type="button">before</button>
        <DataTable
          columns={wide}
          data={data}
          minWidth={2400}
          pagination={false}
          wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': '法人榜' }}
        />
      </div>
    )
    screen.getByText('before').focus()
    await browserUser.keyboard('{Tab}')
    const region = screen.getByRole('region', { name: '法人榜' })
    expect(region).toHaveFocus()
    expect(region.scrollWidth).toBeGreaterThan(region.clientWidth)
    const before = region.scrollLeft
    await browserUser.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
    await new Promise((r) => setTimeout(r, 300))
    expect(region.scrollLeft).toBeGreaterThan(before)
  })
})

describe('R5 / I-4: hidden kept content computes to display none', () => {
  it('DataTable keepMounted collapsed row (table-row) is display: none', () => {
    render(
      <DataTable
        columns={[{ key: 'id', header: 'Id', cell: (r: Row) => r.id }]}
        data={data}
        getRowKey={(r) => r.id}
        renderExpandedRow={(r) => <span data-testid={`exp-${r.id}`}>x</span>}
        keepMounted
        pagination={false}
      />
    )
    const tr = screen.getByTestId('exp-a').closest('tr')!
    expect(tr).toHaveAttribute('hidden')
    expect(getComputedStyle(tr).display).toBe('none')
  })

  it('CollapsibleSection keepMounted collapsed content is display: none', () => {
    render(
      <CollapsibleSection title="t" keepMounted defaultOpen={false}>
        <span data-testid="c">c</span>
      </CollapsibleSection>
    )
    const content = screen.getByTestId('c').parentElement!
    expect(getComputedStyle(content).display).toBe('none')
  })

  it.each([
    ['Modal', Modal],
    ['Drawer', Drawer],
  ] as const)(
    '%s keepMounted closed: the flex/fixed dialog wrapper is display: none',
    async (_, D) => {
      render(
        <D open={false} onClose={() => {}} title="Kept" keepMounted>
          <span>x</span>
        </D>
      )
      await new Promise((r) => setTimeout(r, 0))
      const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement
      expect(dialog).not.toBeNull()
      expect(getComputedStyle(dialog).display).toBe('none')
    }
  )
})
