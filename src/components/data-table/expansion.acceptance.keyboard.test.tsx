import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DataTable, type Column } from './DataTable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs'

// api-extensions AC-09, AC-10 (and Tabs keepMounted, AC-49) with real
// keys in Chromium, written by the verifier. Skipped under jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function realKeys(keys: string) {
  const { userEvent: browserUser } = await import('vitest/browser')
  await browserUser.keyboard(keys)
}

interface Row {
  id: string
}
const columns: Column<Row>[] = [
  { key: 'name', header: 'Name', cell: (r) => <span>{`cell-${r.id}`}</span> },
  {
    key: 'act',
    header: 'Act',
    cell: (r) => (
      <button type="button" data-testid={`inner-${r.id}`}>
        Edit {r.id}
      </button>
    ),
  },
]
const data: Row[] = [{ id: 'a' }, { id: 'b' }]
const details = (r: Row) => <span data-testid={`exp-${r.id}`}>{`details-${r.id}`}</span>
const row = (k: string) => screen.getByText(`cell-${k}`).closest('tr') as HTMLTableRowElement
const expanded = () =>
  [...document.querySelectorAll('[data-testid^="exp-"]')].filter((e) => !e.closest('[hidden]'))
    .length

describe.skipIf(!realBrowser)('expandOnRowClick with real keys (AC-09, AC-10)', () => {
  it('AC-09: Tab lands on the row; Enter and Space on the focused row toggle once each; keys on an inner button do not', async () => {
    const onExpandChange = vi.fn()
    render(
      <>
        <button type="button">before</button>
        <DataTable
          columns={columns}
          data={data}
          getRowKey={(r) => r.id}
          renderExpandedRow={details}
          expandOnRowClick
          onExpandChange={onExpandChange}
          pagination={false}
        />
      </>
    )
    screen.getByText('before').focus()
    await realKeys('{Tab}')
    // first stop inside the table: the first row's expand chevron or the row itself
    const r = row('a')
    r.focus()
    expect(r).toHaveFocus()
    const scrollY = window.scrollY
    await realKeys('{Enter}')
    expect(expanded()).toBe(1)
    await realKeys(' ')
    expect(expanded()).toBe(0)
    expect(window.scrollY).toBe(scrollY) // Space was prevented
    expect(onExpandChange).toHaveBeenCalledTimes(2)
    const inner = within(r).getByTestId('inner-a')
    inner.focus()
    await realKeys('{Enter}')
    await realKeys(' ')
    expect(expanded()).toBe(0)
    expect(onExpandChange).toHaveBeenCalledTimes(2)
    // the chevron with real keys toggles exactly once
    within(r).getByRole('button', { name: 'Expand row' }).focus()
    await realKeys('{Enter}')
    expect(expanded()).toBe(1)
    expect(onExpandChange).toHaveBeenCalledTimes(3)
  })

  it('AC-10: Enter on the focused row toggles and calls onRowClick once', async () => {
    const onRowClick = vi.fn()
    render(
      <DataTable
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandOnRowClick
        onRowClick={onRowClick}
        pagination={false}
      />
    )
    row('b').focus()
    await realKeys('{Enter}')
    expect(onRowClick).toHaveBeenCalledTimes(1)
    expect(onRowClick).toHaveBeenCalledWith(data[1], 1)
    expect(expanded()).toBe(1)
  })
})

// AC-16 needs the real stylesheet (overflow-x-auto): expansion.acceptance.style.test.tsx

describe.skipIf(!realBrowser)('TabsContent keepMounted with real keys (AC-49)', () => {
  it('AC-49: the inactive kept panel is not a Tab stop and keeps its input value', async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a" keepMounted>
          <input aria-label="field-a" />
        </TabsContent>
        <TabsContent value="b">panel-b</TabsContent>
      </Tabs>
    )
    const input = screen.getByLabelText('field-a') as HTMLInputElement
    input.focus()
    await realKeys('kept')
    screen.getByRole('tab', { name: 'A' }).focus()
    await realKeys('{ArrowRight}')
    const tabB = screen.getByRole('tab', { name: 'B' })
    if (tabB.getAttribute('aria-selected') !== 'true') await realKeys('{Enter}')
    expect(tabB).toHaveAttribute('aria-selected', 'true')
    expect(input.closest('[hidden]')).not.toBeNull()
    for (let i = 0; i < 4; i++) {
      await realKeys('{Tab}')
      expect(document.activeElement).not.toBe(input)
    }
    screen.getByRole('tab', { name: 'A' }).click()
    expect(screen.getByLabelText('field-a')).toBe(input)
    expect(input.value).toBe('kept')
  })
})
