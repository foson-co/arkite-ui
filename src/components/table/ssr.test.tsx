// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Table, TableBody, TableEmpty, TableHead, TableHeader, TableRow } from './Table'

// React 18 prints "useLayoutEffect does nothing on the server" through
// console.error for every component that calls it directly. `TableEmpty`
// measures its colSpan in a layout effect; it must use the isomorphic helper
// (layout-sticky-sidebar Verify round-01).

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Table server rendering', () => {
  it('runs without a DOM', () => {
    expect(typeof window).toBe('undefined')
  })

  it.each([
    ['measured colSpan', undefined],
    ['explicit colSpan', 2],
  ])('TableEmpty (%s) renders to a string with no console.error', (_, colSpan) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const html = renderToString(
      <Table stickyHeader="page">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableEmpty colSpan={colSpan} />
        </TableBody>
      </Table>
    )
    expect(html).toContain('<table')
    expect(error).not.toHaveBeenCalled()
  })
})
