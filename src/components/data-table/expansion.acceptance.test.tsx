import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DataTable, type Column } from './DataTable'
import { Modal } from '../modal'
import { __resetWarnings } from '../../utils/deprecate'
import { focusRingInset } from '../../utils/focus'

// Acceptance suite for api-extensions S1 (AC-01 to AC-19, AC-96), written by
// the verifier from the Proposal ACs and Design I-1 to I-4 — not from the
// implementation. Property tests use fireEvent and an explicit time budget.

const PROPERTY_TIMEOUT = 40_000
const BUDGET = { interruptAfterTimeLimit: 8_000, markInterruptAsFailure: false }

interface Row {
  id: string
  name: string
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
const rows = (keys: string[]): Row[] => keys.map((id) => ({ id, name: id }))
const details = (r: Row) => <span data-testid={`exp-${r.id}`}>{`details-${r.id}`}</span>
const ABC = rows(['a', 'b', 'c'])

function bodyRow(key: string): HTMLTableRowElement {
  return screen.getByText(`cell-${key}`).closest('tr') as HTMLTableRowElement
}
function expandBtn(key: string): HTMLButtonElement {
  return within(bodyRow(key)).getByRole('button', { name: /^(Expand|Collapse) row$/ })
}
/** Keys whose expanded content is in the DOM and not inside a hidden ancestor. */
function visibleExpanded(root: ParentNode = document): string[] {
  return [...root.querySelectorAll('[data-testid^="exp-"]')]
    .filter((el) => !el.closest('[hidden]'))
    .map((el) => el.getAttribute('data-testid')!.slice(4))
    .sort()
}
function expectControlsResolve(root: ParentNode = document) {
  for (const el of root.querySelectorAll('[aria-controls]')) {
    for (const id of el.getAttribute('aria-controls')!.split(/\s+/).filter(Boolean)) {
      expect(document.getElementById(id), `aria-controls token ${id}`).not.toBeNull()
    }
  }
}

beforeEach(() => __resetWarnings())
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe('controlled / uncontrolled expansion (AC-01 to AC-04)', () => {
  it('AC-01: expandedRows={a} expands a only', () => {
    render(
      <DataTable
        columns={columns}
        data={ABC}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandedRows={new Set(['a'])}
      />
    )
    expect(expandBtn('a')).toHaveAttribute('aria-expanded', 'true')
    expect(expandBtn('b')).toHaveAttribute('aria-expanded', 'false')
    expect(expandBtn('c')).toHaveAttribute('aria-expanded', 'false')
    const region = document.getElementById(expandBtn('a').getAttribute('aria-controls')!)
    expect(region).not.toBeNull()
    expect(within(region!).getByTestId('exp-a')).toBeInTheDocument()
    expect(visibleExpanded()).toEqual(['a'])
  })

  it('AC-02: controlled click -> one call with a new Set {a,b}; screen and prop Set untouched', () => {
    const prop = new Set<string | number>(['a'])
    const snapshot = [...prop]
    const onExpandChange = vi.fn()
    render(
      <DataTable
        columns={columns}
        data={ABC}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandedRows={prop}
        onExpandChange={onExpandChange}
      />
    )
    fireEvent.click(expandBtn('b'))
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    const next = onExpandChange.mock.calls[0][0] as Set<string | number>
    expect(next).toBeInstanceOf(Set)
    expect(next).not.toBe(prop)
    expect([...next].sort()).toEqual(['a', 'b'])
    expect([...prop]).toEqual(snapshot)
    expect(visibleExpanded()).toEqual(['a'])
    expect(expandBtn('b')).toHaveAttribute('aria-expanded', 'false')
  })

  it('AC-02: a second click before the prop changes still reports from the prop (not a hidden internal copy)', () => {
    const prop = new Set<string | number>(['a'])
    const onExpandChange = vi.fn()
    render(
      <DataTable
        columns={columns}
        data={ABC}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandedRows={prop}
        onExpandChange={onExpandChange}
      />
    )
    fireEvent.click(expandBtn('b'))
    fireEvent.click(expandBtn('c'))
    expect([...(onExpandChange.mock.calls[1][0] as Set<string>)].sort()).toEqual(['a', 'c'])
    expect([...prop]).toEqual(['a'])
  })

  it('AC-02: the screen follows the prop once the consumer updates it', () => {
    function Host() {
      const [s, setS] = useState<Set<string | number>>(new Set(['a']))
      return (
        <DataTable
          columns={columns}
          data={ABC}
          getRowKey={(r) => r.id}
          renderExpandedRow={details}
          expandedRows={s}
          onExpandChange={setS}
        />
      )
    }
    render(<Host />)
    fireEvent.click(expandBtn('b'))
    expect(visibleExpanded()).toEqual(['a', 'b'])
    fireEvent.click(expandBtn('a'))
    expect(visibleExpanded()).toEqual(['b'])
  })

  it('AC-03: expandedRows without onExpandChange -> nothing changes, no throw', () => {
    render(
      <DataTable
        columns={columns}
        data={ABC}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandedRows={new Set(['a'])}
      />
    )
    expect(() => fireEvent.click(expandBtn('b'))).not.toThrow()
    expect(() => fireEvent.click(expandBtn('a'))).not.toThrow()
    expect(visibleExpanded()).toEqual(['a'])
  })

  it('AC-04: defaultExpandedRows seeds, toggles, reports full set; later prop changes ignored', () => {
    const onExpandChange = vi.fn()
    const props = {
      columns,
      data: ABC,
      getRowKey: (r: Row) => r.id,
      renderExpandedRow: details,
      onExpandChange,
    }
    const { rerender } = render(<DataTable {...props} defaultExpandedRows={new Set(['a'])} />)
    expect(visibleExpanded()).toEqual(['a'])
    fireEvent.click(expandBtn('c'))
    expect(visibleExpanded()).toEqual(['a', 'c'])
    expect([...(onExpandChange.mock.calls[0][0] as Set<string>)].sort()).toEqual(['a', 'c'])
    rerender(<DataTable {...props} defaultExpandedRows={new Set(['b'])} />)
    expect(visibleExpanded()).toEqual(['a', 'c'])
  })
})

describe('AC-05 [property] expansion state', () => {
  it(
    'AC-05: uncontrolled — symmetric difference per click; each callback equals the cumulative set across pages',
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 30 }),
          fc.integer({ min: 0, max: 1000 }),
          fc.constantFrom(5, 10),
          fc.array(fc.nat(), { maxLength: 6 }),
          fc.array(fc.tuple(fc.nat(), fc.nat()), { minLength: 1, maxLength: 8 }),
          (n, salt, pageSize, initIdx, clicks) => {
            cleanup()
            const keys = Array.from({ length: n }, (_, i) => `k${(i * 7 + salt) % 1000}-${i}`)
            const data = rows(keys)
            const initial = new Set(initIdx.map((i) => keys[i % n]))
            const onExpandChange = vi.fn()
            const pages = Math.ceil(n / pageSize)
            const props = {
              columns,
              data,
              getRowKey: (r: Row) => r.id,
              renderExpandedRow: details,
              defaultExpandedRows: initial,
              onExpandChange,
              defaultPageSize: pageSize,
            }
            const { rerender } = render(<DataTable {...props} page={1} />)
            const model = new Set(initial)
            for (const [p, r] of clicks) {
              const page = (p % pages) + 1
              rerender(<DataTable {...props} page={page} />)
              const onPage = keys.slice((page - 1) * pageSize, page * pageSize)
              const key = onPage[r % onPage.length]
              fireEvent.click(expandBtn(key))
              if (model.has(key)) model.delete(key)
              else model.add(key)
              const arg = onExpandChange.mock.lastCall![0] as Set<string>
              expect([...arg].sort()).toEqual([...model].sort())
              expect(visibleExpanded()).toEqual(onPage.filter((k) => model.has(k)).sort())
            }
            expect(onExpandChange).toHaveBeenCalledTimes(clicks.length)
          }
        ),
        { numRuns: 60, ...BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it(
    'AC-05: controlled — rows expanded on the page are exactly S ∩ page keys (S may hold unknown keys)',
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 30 }),
          fc.constantFrom(5, 10),
          fc.array(
            fc.oneof(
              fc.nat({ max: 40 }).map((i) => `k${i}`),
              fc.constant('ghost')
            ),
            {
              maxLength: 12,
            }
          ),
          fc.nat(),
          (n, pageSize, sKeys, p) => {
            cleanup()
            const keys = Array.from({ length: n }, (_, i) => `k${i}`)
            const pages = Math.ceil(n / pageSize)
            const page = (p % pages) + 1
            const S = new Set<string | number>(sKeys)
            render(
              <DataTable
                columns={columns}
                data={rows(keys)}
                getRowKey={(r) => r.id}
                renderExpandedRow={details}
                expandedRows={S}
                defaultPageSize={pageSize}
                page={page}
              />
            )
            const onPage = keys.slice((page - 1) * pageSize, page * pageSize)
            expect(visibleExpanded()).toEqual(onPage.filter((k) => S.has(k)).sort())
            for (const k of onPage) {
              expect(expandBtn(k)).toHaveAttribute('aria-expanded', String(S.has(k)))
            }
          }
        ),
        { numRuns: 100, ...BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

describe('AC-06 (must not change): no new props', () => {
  it('AC-06: initially collapsed, chevron toggles, state survives paging', () => {
    const data = rows(Array.from({ length: 12 }, (_, i) => `r${i}`))
    const props = { columns, data, getRowKey: (r: Row) => r.id, renderExpandedRow: details }
    const { rerender } = render(<DataTable {...props} page={1} />)
    expect(visibleExpanded()).toEqual([])
    fireEvent.click(expandBtn('r1'))
    expect(visibleExpanded()).toEqual(['r1'])
    rerender(<DataTable {...props} page={2} />)
    expect(visibleExpanded()).toEqual([])
    rerender(<DataTable {...props} page={1} />)
    expect(visibleExpanded()).toEqual(['r1'])
    // rows are not activatable without onRowClick/expandOnRowClick
    expect(bodyRow('r0')).not.toHaveAttribute('tabindex')
    expect(bodyRow('r0').className).not.toContain('cursor-pointer')
    fireEvent.click(screen.getByText('cell-r0'))
    expect(visibleExpanded()).toEqual(['r1'])
  })
})

describe('expandOnRowClick (AC-07 to AC-11)', () => {
  function setup(extra: Record<string, unknown> = {}) {
    const onExpandChange = vi.fn()
    const utils = render(
      <DataTable
        columns={columns}
        data={ABC}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandOnRowClick
        onExpandChange={onExpandChange}
        selectable
        {...extra}
      />
    )
    return { onExpandChange, ...utils }
  }

  it('AC-07: clicking cell text and the row blank toggles; one callback per click', () => {
    const { onExpandChange } = setup()
    fireEvent.click(screen.getByText('cell-b'))
    expect(expandBtn('b')).toHaveAttribute('aria-expanded', 'true')
    expect(visibleExpanded()).toEqual(['b'])
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    expect([...(onExpandChange.mock.calls[0][0] as Set<string>)]).toEqual(['b'])
    // the <td> itself (blank area)
    fireEvent.click(screen.getByText('cell-b').closest('td')!)
    expect(visibleExpanded()).toEqual([])
    expect(onExpandChange).toHaveBeenCalledTimes(2)
    fireEvent.click(bodyRow('b'))
    expect(visibleExpanded()).toEqual(['b'])
  })

  it('AC-08: inner button, chevron (exactly once), selection checkbox', () => {
    const { onExpandChange } = setup()
    fireEvent.click(screen.getByTestId('inner-a'))
    expect(visibleExpanded()).toEqual([])
    fireEvent.click(expandBtn('a'))
    expect(visibleExpanded()).toEqual(['a'])
    expect(onExpandChange).toHaveBeenCalledTimes(1)
    fireEvent.click(expandBtn('a'))
    expect(visibleExpanded()).toEqual([])
    expect(onExpandChange).toHaveBeenCalledTimes(2)
    const cb = within(bodyRow('c')).getByRole('checkbox')
    expect(cb).not.toBeChecked()
    fireEvent.click(cb)
    expect(within(bodyRow('c')).getByRole('checkbox')).toBeChecked()
    expect(visibleExpanded()).toEqual([])
    expect(onExpandChange).toHaveBeenCalledTimes(2)
  })

  it('AC-08: a click from a portal opened from the row does not toggle', async () => {
    const user = userEvent.setup()
    function Opener() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            open-modal
          </button>
          <Modal open={open} onClose={() => setOpen(false)} title="M">
            <button type="button">inside-portal</button>
            <span>portal-text</span>
          </Modal>
        </>
      )
    }
    const portalCols: Column<Row>[] = [
      columns[0],
      { key: 'm', header: 'M', cell: (r) => (r.id === 'a' ? <Opener /> : null) },
    ]
    render(
      <DataTable
        columns={portalCols}
        data={ABC}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandOnRowClick
      />
    )
    await user.click(screen.getByText('open-modal'))
    await user.click(screen.getByText('portal-text'))
    await user.click(screen.getByText('inside-portal'))
    expect(visibleExpanded()).toEqual([])
  })

  it('AC-09: rows are tabindex=0, cursor-pointer + inset ring, no role; Enter/Space on the row toggle once', () => {
    setup({ selectable: false })
    const tr = bodyRow('a')
    expect(tr).toHaveAttribute('tabindex', '0')
    expect(tr).not.toHaveAttribute('role')
    expect(tr.className).toContain('cursor-pointer')
    for (const c of focusRingInset.split(/\s+/)) expect(tr.className).toContain(c)
    tr.focus()
    const enter = fireEvent.keyDown(tr, { key: 'Enter' })
    expect(enter).toBe(false) // preventDefault
    expect(visibleExpanded()).toEqual(['a'])
    const space = fireEvent.keyDown(tr, { key: ' ' })
    expect(space).toBe(false)
    expect(visibleExpanded()).toEqual([])
    // key from an inner button does not toggle
    fireEvent.keyDown(screen.getByTestId('inner-a'), { key: 'Enter' })
    expect(visibleExpanded()).toEqual([])
    fireEvent.keyDown(screen.getByTestId('inner-a'), { key: ' ' })
    expect(visibleExpanded()).toEqual([])
  })

  it('AC-10: with onRowClick, one qualifying click/key toggles once and calls onRowClick(row, globalIndex) once', () => {
    const order: string[] = []
    const onRowClick = vi.fn(() => order.push('row'))
    const data = rows(Array.from({ length: 12 }, (_, i) => `r${i}`))
    render(
      <DataTable
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        renderExpandedRow={details}
        expandOnRowClick
        onRowClick={onRowClick}
        onExpandChange={() => order.push('expand')}
        page={2}
      />
    )
    fireEvent.click(screen.getByText('cell-r11'))
    expect(order).toEqual(['expand', 'row'])
    expect(onRowClick).toHaveBeenCalledWith(data[11], 11)
    expect(visibleExpanded()).toEqual(['r11'])
    fireEvent.keyDown(bodyRow('r10'), { key: 'Enter' })
    expect(onRowClick).toHaveBeenCalledTimes(2)
    expect(onRowClick).toHaveBeenLastCalledWith(data[10], 10)
    expect(visibleExpanded()).toEqual(['r10', 'r11'])
    fireEvent.click(screen.getByTestId('inner-r10'))
    expect(onRowClick).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['no renderExpandedRow', {}],
    ['expandable={false}', { renderExpandedRow: details, expandable: false }],
  ])('AC-11: %s -> inert, no tabindex, one dev warning', (_, extra) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(
      <DataTable columns={columns} data={ABC} getRowKey={(r) => r.id} expandOnRowClick {...extra} />
    )
    rerender(
      <DataTable columns={columns} data={ABC} getRowKey={(r) => r.id} expandOnRowClick {...extra} />
    )
    fireEvent.click(screen.getByText('cell-a'))
    expect(document.querySelector('[data-testid^="exp-"]')).toBeNull()
    expect(bodyRow('a')).not.toHaveAttribute('tabindex')
    const ours = warn.mock.calls.filter((c) => String(c[0]).includes('expandOnRowClick'))
    expect(ours).toHaveLength(1)
  })

  it('AC-11: production -> no warning', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<DataTable columns={columns} data={ABC} expandOnRowClick />)
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('expandOnRowClick'))).toHaveLength(0)
  })
})

describe('keepMounted (AC-12, AC-13)', () => {
  it('AC-12: every row on the page renders a hidden expanded row; renderer called per row; aria-controls always resolves; input survives', () => {
    const data = rows(Array.from({ length: 12 }, (_, i) => `r${i}`))
    const renderer = vi.fn((r: Row) => (
      <label>
        note-{r.id}
        <input data-testid={`exp-${r.id}`} />
      </label>
    ))
    render(
      <DataTable
        columns={columns}
        data={data}
        getRowKey={(r) => r.id}
        renderExpandedRow={renderer}
        keepMounted
      />
    )
    const calledFor = new Set(renderer.mock.calls.map((c) => c[0].id))
    expect([...calledFor].sort()).toEqual(
      data
        .slice(0, 10)
        .map((r) => r.id)
        .sort()
    )
    expect(document.querySelectorAll('[data-testid^="exp-"]')).toHaveLength(10)
    expect(visibleExpanded()).toEqual([])
    for (let i = 0; i < 10; i++) {
      const btn = expandBtn(`r${i}`)
      const target = document.getElementById(btn.getAttribute('aria-controls') ?? '')
      expect(target).not.toBeNull()
      expect(target).toHaveAttribute('hidden')
      expect(target!.contains(screen.getByTestId(`exp-r${i}`))).toBe(true)
    }
    expect(screen.queryByTestId('exp-r10')).toBeNull()
    fireEvent.click(expandBtn('r3'))
    const input = screen.getByTestId('exp-r3') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'kept' } })
    fireEvent.click(expandBtn('r3'))
    expect(input.closest('[hidden]')).not.toBeNull()
    fireEvent.click(expandBtn('r3'))
    expect((screen.getByTestId('exp-r3') as HTMLInputElement).value).toBe('kept')
    expect(screen.getByTestId('exp-r3')).toBe(input)
    expect(screen.getByTestId('exp-r3').closest('[hidden]')).toBeNull()
  })

  it('AC-12: without keepMounted, collapsed rows have no expanded row and no aria-controls', () => {
    render(
      <DataTable columns={columns} data={ABC} getRowKey={(r) => r.id} renderExpandedRow={details} />
    )
    expect(expandBtn('a')).not.toHaveAttribute('aria-controls')
    expect(document.querySelector('[data-testid^="exp-"]')).toBeNull()
  })

  it(
    'AC-13 [property]: visible expanded rows == set ∩ page; aria-controls resolve; ids unique across two tables',
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 25 }),
          fc.boolean(),
          fc.array(fc.tuple(fc.boolean(), fc.nat()), { maxLength: 10 }),
          (n, keepMounted, toggles) => {
            cleanup()
            const keysA = Array.from({ length: n }, (_, i) => `a${i}`)
            const keysB = Array.from({ length: n }, (_, i) => `b${i}`)
            const view = render(
              <>
                <div data-testid="ta">
                  <DataTable
                    columns={columns}
                    data={rows(keysA)}
                    getRowKey={(r) => r.id}
                    renderExpandedRow={details}
                    keepMounted={keepMounted}
                  />
                </div>
                <div data-testid="tb">
                  <DataTable
                    columns={columns}
                    data={rows(keysB)}
                    getRowKey={(r) => r.id}
                    renderExpandedRow={details}
                    keepMounted={keepMounted}
                  />
                </div>
              </>
            )
            const models = { a: new Set<string>(), b: new Set<string>() }
            const onPage = (k: string[]) => k.slice(0, 10)
            for (const [first, idx] of toggles) {
              const keys = first ? keysA : keysB
              const key = onPage(keys)[idx % Math.min(10, n)]
              fireEvent.click(expandBtn(key))
              const m = first ? models.a : models.b
              if (m.has(key)) m.delete(key)
              else m.add(key)
            }
            expect(visibleExpanded(view.getByTestId('ta'))).toEqual(
              onPage(keysA)
                .filter((k) => models.a.has(k))
                .sort()
            )
            expect(visibleExpanded(view.getByTestId('tb'))).toEqual(
              onPage(keysB)
                .filter((k) => models.b.has(k))
                .sort()
            )
            expectControlsResolve()
            const ids = [...document.querySelectorAll('tr[id]')].map((t) => t.id)
            expect(new Set(ids).size).toBe(ids.length)
          }
        ),
        { numRuns: 80, ...BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )
})

describe('wrapperProps (AC-14, AC-15, AC-96)', () => {
  const wp = { tabIndex: 0, role: 'region', 'aria-label': '法人榜', 'data-x': '1' } as const

  it.each([
    ['no minWidth', {}],
    ['minWidth (ScrollFade)', { minWidth: 1200 }],
  ])(
    'AC-14: %s — four attributes on the scroll container, region named, Tab-focusable, maxHeight kept',
    async (_, extra) => {
      const user = userEvent.setup()
      render(
        <DataTable
          columns={columns}
          data={ABC}
          maxHeight={300}
          wrapperProps={{ ...wp, style: { outline: '1px solid red' } }}
          {...extra}
        />
      )
      const region = screen.getByRole('region', { name: '法人榜' })
      expect(region).toHaveAttribute('data-scroll-container')
      expect(region).toHaveAttribute('tabindex', '0')
      expect(region).toHaveAttribute('data-x', '1')
      expect(region.style.maxHeight).toBe('300px')
      expect(region.style.outline).toContain('solid')
      await user.tab()
      expect(region).toHaveFocus()
    }
  )

  it.each([true, 'page'] as const)(
    'AC-15: stickyHeader=%s merges data-testid with consumer keys; consumer data-testid wins',
    (sticky) => {
      const { unmount } = render(
        <DataTable
          columns={columns}
          data={ABC}
          stickyHeader={sticky}
          wrapperProps={{ 'data-y': '2' }}
        />
      )
      const c = screen.getByTestId('sticky-scroll-container')
      expect(c).toHaveAttribute('data-y', '2')
      unmount()
      render(
        <DataTable
          columns={columns}
          data={ABC}
          stickyHeader={sticky}
          wrapperProps={{ 'data-testid': 'mine', 'data-y': '2' }}
        />
      )
      expect(screen.getByTestId('mine')).toHaveAttribute('data-y', '2')
      expect(screen.queryByTestId('sticky-scroll-container')).toBeNull()
    }
  )

  it('AC-96: page mode drops tabindex/role/aria-label, keeps data-x and testid, warns once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(
      <DataTable columns={columns} data={ABC} stickyHeader="page" wrapperProps={wp} />
    )
    rerender(
      <DataTable columns={columns} data={ABC} stickyHeader="page" wrapperProps={{ ...wp }} />
    )
    const c = screen.getByTestId('sticky-scroll-container')
    expect(c.querySelector('table')).not.toBeNull()
    expect(c).toHaveAttribute('data-x', '1')
    for (const a of ['tabindex', 'role', 'aria-label']) expect(c).not.toHaveAttribute(a)
    expect(screen.queryByRole('region')).toBeNull()
    expect(warn.mock.calls.filter((x) => String(x[0]).includes('DataTable'))).toHaveLength(1)
    // exactly one warning about the dropped keys in total (not DataTable's and Table's)
    expect(warn.mock.calls.filter((x) => String(x[0]).includes('drops `tabIndex`'))).toHaveLength(1)
  })

  it('AC-96: page mode drops aria-labelledby too', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <DataTable
        columns={columns}
        data={ABC}
        stickyHeader="page"
        wrapperProps={{ 'aria-labelledby': 'x', 'data-x': '1' }}
      />
    )
    expect(screen.getByTestId('sticky-scroll-container')).not.toHaveAttribute('aria-labelledby')
  })

  it('AC-96: production -> no warning; stickyHeader true/unset forwards the four keys (AC-14)', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<DataTable columns={columns} data={ABC} stickyHeader="page" wrapperProps={wp} />)
    expect(warn).not.toHaveBeenCalled()
    cleanup()
    render(<DataTable columns={columns} data={ABC} stickyHeader wrapperProps={wp} />)
    expect(screen.getByRole('region', { name: '法人榜' })).toHaveAttribute('tabindex', '0')
  })
})

describe('AC-19 JSDoc', () => {
  it('AC-19: DataTableProps JSDoc states the #22 name, keepMounted cost, wrapperProps semantics', () => {
    const src = readFileSync(
      resolve(process.cwd(), 'src/components/data-table/DataTable.tsx'),
      'utf8'
    )
    expect(src).toMatch(/onExpandedChange/)
    expect(src).toMatch(/renderExpandedRow[^*]*runs for \*\*every row on the current\s+\*\s+page/)
    expect(src).toMatch(/className[^*]*replaces the wrapper/)
    expect(src).toMatch(/tabIndex: 0/)
    expect(src).toMatch(/role: 'region'/)
  })
})
