import { fireEvent, render, screen, within, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { DataTable, type Column } from './DataTable'
import { Modal } from '../modal/Modal'
import { ConfirmDialog } from '../confirm-dialog/ConfirmDialog'
import { ActionButtons } from '../action-buttons/ActionButtons'
import { LocaleProvider, enUS, zhTW } from '../../locale'

// a11y-naming-click S2 acceptance (AC-20..AC-26), written by the verifier
// from the Proposal ACs.

interface Row {
  id: number
  name: string
}

const rows: Row[] = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Carol' },
]

// Property runs are slow under CI load; keep the run count modest, and stop
// fast-check well before the test timeout so an interrupted run can never
// leave DOM behind for the next test (each run also cleans up in `finally`).
const PROPERTY_TIMEOUT = 60_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 40_000, markInterruptAsFailure: true }

/** Container of the table rendered by the last `table()` call. */
let tableContainer: HTMLElement

function table(cell: (row: Row) => ReactNode, onRowClick = vi.fn(), extra = {}) {
  const columns: Column<Row>[] = [
    { key: 'name', header: 'Name' },
    { key: 'x', header: 'X', cell },
  ]
  ;({ container: tableContainer } = render(
    <DataTable
      columns={columns}
      data={rows}
      getRowKey={(r) => r.id}
      onRowClick={onRowClick}
      pagination={false}
      {...extra}
    />
  ))
  return onRowClick
}

type Kind = (onClick: () => void, inner: ReactNode) => ReactNode

// AC-20's element set E, each wired to its own click handler
const kinds: Record<string, Kind> = {
  button: (h, c) => (
    <button type="button" onClick={h} data-e>
      {c}
    </button>
  ),
  'a[href]': (h, c) => (
    <a
      href="#x"
      onClick={(e) => {
        e.preventDefault()
        h()
      }}
      data-e
    >
      {c}
    </a>
  ),
  'input[type=checkbox]': (h) => <input type="checkbox" onClick={h} data-e aria-label="c" />,
  'input[type=text]': (h) => <input type="text" onClick={h} data-e aria-label="t" />,
  select: (h) => (
    <select onClick={h} data-e aria-label="s">
      <option>1</option>
    </select>
  ),
  textarea: (h) => <textarea onClick={h} data-e aria-label="ta" />,
  label: (h, c) => (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <label onClick={h} data-e>
      {c}
    </label>
  ),
  '[role=button]': (h, c) => (
    <div role="button" tabIndex={0} onClick={h} onKeyDown={() => {}} data-e>
      {c}
    </div>
  ),
  '[role=checkbox]': (h, c) => (
    <div role="checkbox" aria-checked="false" tabIndex={0} onClick={h} onKeyDown={() => {}} data-e>
      {c}
    </div>
  ),
  '[role=link]': (h, c) => (
    <span role="link" tabIndex={0} onClick={h} onKeyDown={() => {}} data-e>
      {c}
    </span>
  ),
  '[role=switch]': (h, c) => (
    <div role="switch" aria-checked="false" tabIndex={0} onClick={h} onKeyDown={() => {}} data-e>
      {c}
    </div>
  ),
  '[role=menuitem]': (h, c) => (
    <div role="menuitem" tabIndex={-1} onClick={h} onKeyDown={() => {}} data-e>
      {c}
    </div>
  ),
  'div[tabindex=0]': (h, c) => (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/no-noninteractive-tabindex
    <div tabIndex={0} onClick={h} onKeyDown={() => {}} data-e>
      {c}
    </div>
  ),
  '[contenteditable]': (h, c) => (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <div contentEditable suppressContentEditableWarning onClick={h} data-e>
      {c}
    </div>
  ),
  summary: (h, c) => (
    <details>
      {}
      <summary onClick={h} data-e>
        {c}
      </summary>
    </details>
  ),
}

const voidKinds = new Set(['input[type=checkbox]', 'input[type=text]', 'select', 'textarea'])

describe('DataTable onRowClick filtering (AC-20..AC-22)', () => {
  it(
    'AC-20 [property]: clicks on E (or a descendant of E) skip onRowClick and reach E once',
    async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(...Object.keys(kinds)),
          fc.constantFrom('self', 'span', 'svg'),
          fc.integer({ min: 0, max: rows.length - 1 }),
          async (kind, depth, rowIndex) => {
            const user = userEvent.setup()
            const own = vi.fn()
            const inner =
              depth === 'span' ? (
                <span data-inner>in</span>
              ) : depth === 'svg' ? (
                <svg data-inner>
                  <path d="M0 0" />
                </svg>
              ) : (
                'E'
              )
            try {
              const onRowClick = table(() => kinds[kind](own, inner))
              const tr = within(tableContainer).getAllByRole('row')[rowIndex + 1]
              const e = tr.querySelector('[data-e]')!
              const target =
                depth === 'self' || voidKinds.has(kind)
                  ? e
                  : (e.querySelector('[data-inner]') as Element)
              await user.click(target)
              expect(onRowClick).not.toHaveBeenCalled()
              expect(own).toHaveBeenCalledTimes(1)
            } finally {
              cleanup()
            }
          }
        ),
        { numRuns: 25, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it('AC-20: label wrapping a checkbox (second synthetic click) does not trigger onRowClick', async () => {
    const onRowClick = table(() => (
      <label>
        <input type="checkbox" /> pick
      </label>
    ))
    const tr = within(tableContainer).getAllByRole('row')[2]
    await userEvent.click(within(tr).getByText('pick'))
    expect(onRowClick).not.toHaveBeenCalled()
    expect(within(tr).getByRole('checkbox')).toBeChecked()
  })

  it.each([
    ['cell text', (tr: HTMLElement) => within(tr).getByText('Bob')],
    ['span', (tr: HTMLElement) => tr.querySelector('[data-plain]')!],
    ['img', (tr: HTMLElement) => tr.querySelector('img')!],
    ['cell padding (td)', (tr: HTMLElement) => tr.querySelectorAll('td')[1]],
  ])(
    'AC-21: click on non-interactive %s calls onRowClick once with (row, index)',
    async (_, pick) => {
      const onRowClick = table(() => (
        <span data-plain>
          plain <img alt="" src="data:," />
        </span>
      ))
      const tr = screen.getAllByRole('row')[2]
      await userEvent.click(pick(tr) as HTMLElement)
      expect(onRowClick).toHaveBeenCalledTimes(1)
      expect(onRowClick).toHaveBeenCalledWith(rows[1], 1)
    }
  )

  it('AC-21: on page 2, onRowClick gets the global index', async () => {
    const onRowClick = vi.fn()
    const data = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: `N${i + 1}` }))
    render(
      <DataTable
        columns={[{ key: 'name', header: 'Name' }]}
        data={data}
        getRowKey={(r) => r.id}
        onRowClick={onRowClick}
        defaultPageSize={10}
      />
    )
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await userEvent.click(screen.getByText('N12'))
    expect(onRowClick).toHaveBeenCalledTimes(1)
    expect(onRowClick).toHaveBeenCalledWith(data[11], 11)
  })

  it('AC-21: a disabled button in the row (fireEvent.click) does not trigger onRowClick', () => {
    const onRowClick = table(() => (
      <button type="button" disabled>
        <span data-in>off</span>
      </button>
    ))
    const tr = screen.getAllByRole('row')[1]
    fireEvent.click(tr.querySelector('button')!)
    fireEvent.click(tr.querySelector('[data-in]')!)
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('AC-22: clicks inside a Modal opened from a row button do not trigger onRowClick', async () => {
    const inModal = vi.fn()
    function Cell() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            open
          </button>
          <Modal open={open} onClose={() => setOpen(false)} title="Row modal">
            <p>modal text</p>
            <button type="button" onClick={inModal}>
              inside
            </button>
          </Modal>
        </>
      )
    }
    const onRowClick = table((r) => (r.id === 2 ? <Cell /> : null))
    await userEvent.click(screen.getByRole('button', { name: 'open' }))
    await userEvent.click(screen.getByText('modal text'))
    await userEvent.click(screen.getByRole('button', { name: 'inside' }))
    // backdrop
    fireEvent.click(document.querySelector('[role="dialog"] > [aria-hidden="true"]')!)
    expect(inModal).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it("AC-22: ConfirmDialog's confirm button opened from a row does not trigger onRowClick", async () => {
    const onConfirm = vi.fn()
    function Cell() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            delete
          </button>
          <ConfirmDialog
            open={open}
            onClose={() => setOpen(false)}
            onConfirm={() => {
              onConfirm()
              setOpen(false)
            }}
            title="Delete?"
          />
        </>
      )
    }
    const onRowClick = table((r) => (r.id === 1 ? <Cell /> : null))
    await userEvent.click(screen.getByRole('button', { name: 'delete' }))
    await userEvent.click(
      within(screen.getByRole('alertdialog', { name: 'Delete?' })).getByRole('button', {
        name: 'Confirm',
      })
    )
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('AC-22: ActionButtons dropdown items (and their confirm dialog) do not trigger onRowClick', async () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    const onRowClick = table((r) =>
      r.id === 3 ? (
        <ActionButtons
          actions={[
            { label: 'Edit', onClick: onEdit },
            { label: 'Delete', onClick: onDelete, confirm: { title: 'Really delete?' } },
          ]}
        />
      ) : null
    )
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    expect(onEdit).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Really delete?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirm' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
  })
})

describe('DataTable unchanged row behaviour (AC-23)', () => {
  it('AC-23: tabindex=0, no role, Enter/Space on the row; not from an inner button', async () => {
    const user = userEvent.setup()
    const onRowClick = table(() => <button type="button">inner</button>)
    const tr = screen.getAllByRole('row')[1]
    expect(tr).toHaveAttribute('tabindex', '0')
    expect(tr).not.toHaveAttribute('role')
    tr.focus()
    await user.keyboard('{Enter}')
    expect(onRowClick).toHaveBeenCalledTimes(1)
    await user.keyboard(' ')
    expect(onRowClick).toHaveBeenCalledTimes(2)
    within(tr).getByRole('button', { name: 'inner' }).focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onRowClick).toHaveBeenCalledTimes(2)
  })

  it('AC-23: selection checkbox and expand button do not call onRowClick', async () => {
    const onRowClick = table(() => null, vi.fn(), {
      selectable: true,
      renderExpandedRow: (r: Row) => `details ${r.name}`,
    })
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }))
    expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeChecked()
    await userEvent.click(screen.getAllByRole('button', { name: 'Expand row' })[0])
    expect(screen.getByText('details Alice')).toBeInTheDocument()
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('AC-23: no onRowClick -> rows have no tabindex', () => {
    render(<DataTable columns={[{ key: 'name', header: 'Name' }]} data={rows} />)
    for (const tr of screen.getAllByRole('row').slice(1)) expect(tr).not.toHaveAttribute('tabindex')
  })
})

describe('DataTable expand button ARIA (AC-24..AC-26)', () => {
  const expandable = (label = 'T') => (
    <DataTable
      aria-label={label}
      columns={[{ key: 'name', header: 'Name' }]}
      data={rows}
      getRowKey={(r) => r.id}
      renderExpandedRow={(r) => <span>{`${label} details ${r.name}`}</span>}
    />
  )

  it('AC-24: collapsed -> aria-expanded=false, no aria-controls; expanded -> controls its <tr>', async () => {
    render(expandable())
    const btn = screen.getAllByRole('button', { name: 'Expand row' })[1]
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    expect(btn).not.toHaveAttribute('aria-controls')
    await userEvent.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    const target = document.getElementById(btn.getAttribute('aria-controls')!)
    expect(target).not.toBeNull()
    expect(target!.tagName).toBe('TR')
    expect(target).toHaveTextContent('T details Bob')
    await userEvent.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    expect(btn).not.toHaveAttribute('aria-controls')
  })

  it('AC-25: two tables, two expanded rows each -> four distinct ids, each button points at its own row', async () => {
    render(
      <>
        <div data-t="A">{expandable('A')}</div>
        <div data-t="B">{expandable('B')}</div>
      </>
    )
    for (const t of ['A', 'B']) {
      const scope = within(document.querySelector<HTMLElement>(`[data-t="${t}"]`)!)
      await userEvent.click(scope.getAllByRole('button', { name: 'Expand row' })[0])
      // after the first expands, the remaining collapsed buttons shift
      await userEvent.click(scope.getAllByRole('button', { name: 'Expand row' })[1])
    }
    const buttons = screen.getAllByRole('button', { name: 'Collapse row' })
    expect(buttons).toHaveLength(4)
    const ids = buttons.map((b) => b.getAttribute('aria-controls')!)
    expect(new Set(ids).size).toBe(4)
    for (const b of buttons) {
      const t = b.closest<HTMLElement>('[data-t]')!.dataset.t
      const name = within(b.closest('tr')!).getAllByRole('cell')[1].textContent
      const target = document.getElementById(b.getAttribute('aria-controls')!)!
      expect(target).toHaveTextContent(`${t} details ${name}`)
      expect(document.querySelectorAll(`[id="${CSS.escape(target.id)}"]`)).toHaveLength(1)
    }
  })

  it.each([
    ['en', enUS],
    ['zh-TW', zhTW],
  ] as const)(
    'AC-26 (unchanged): %s label toggles; click and keyboard toggle; no onRowClick',
    async (_, locale) => {
      const user = userEvent.setup()
      const onRowClick = vi.fn()
      render(
        <LocaleProvider locale={locale}>
          <DataTable
            columns={[{ key: 'name', header: 'Name' }]}
            data={rows}
            getRowKey={(r) => r.id}
            onRowClick={onRowClick}
            renderExpandedRow={(r) => `details ${r.name}`}
          />
        </LocaleProvider>
      )
      const btn = screen.getAllByRole('button', { name: locale.dataTable.expandRow })[0]
      await user.click(btn)
      expect(btn).toHaveAccessibleName(locale.dataTable.collapseRow)
      btn.focus()
      await user.keyboard('{Enter}')
      expect(btn).toHaveAccessibleName(locale.dataTable.expandRow)
      await user.keyboard(' ')
      expect(btn).toHaveAccessibleName(locale.dataTable.collapseRow)
      expect(onRowClick).not.toHaveBeenCalled()
    }
  )
})
