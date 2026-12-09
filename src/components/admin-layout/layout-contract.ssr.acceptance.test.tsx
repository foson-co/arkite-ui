// @vitest-environment node
import { act } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from './AdminLayout'
import { PageHeader } from '../page-header/PageHeader'
import { Table, TableBody, TableEmpty, TableHead, TableHeader, TableRow } from '../table/Table'
import { DataTable } from '../data-table/DataTable'

// layout-sticky-sidebar AC-18 / AC-51, written by the verifier. Real Node SSR
// (no `window`), so the isomorphic layout effect takes the server branch.
// Hydration: the server HTML is loaded into a fresh jsdom installed as the
// global DOM, then hydrated with `hydrateRoot`; any mismatch shows up as a
// console.error from React.

const props: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation: [
    {
      label: 'Main',
      description: 'g',
      items: [{ path: '/dashboard', label: 'Dashboard', description: 'Overview' }],
    },
  ],
  onNavigate: () => {},
  bottomNav: <span>b</span>,
  sidebarHeader: ({ collapsed }) => <span>{collapsed ? 'c' : 'e'}</span>,
  children: <div>Page</div>,
}

async function hydrate(html: string, element: React.ReactElement) {
  // jsdom ships no type declarations; it is the unit project's own DOM.
  const jsdomModule = 'jsdom'
  const { JSDOM } = (await import(/* @vite-ignore */ jsdomModule)) as {
    JSDOM: new (html: string) => { window: Window & typeof globalThis }
  }
  const dom = new JSDOM(`<!doctype html><html><body><div id="root">${html}</div></body></html>`)
  const g = globalThis as Record<string, unknown>
  const keys = [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'Node',
    'Element',
    'IS_REACT_ACT_ENVIRONMENT',
  ]
  const saved = Object.fromEntries(keys.map((k) => [k, g[k]]))
  g.window = dom.window
  g.document = dom.window.document
  Object.defineProperty(g, 'navigator', { value: dom.window.navigator, configurable: true })
  g.HTMLElement = dom.window.HTMLElement
  g.Node = dom.window.Node
  g.Element = dom.window.Element
  g.IS_REACT_ACT_ENVIRONMENT = true
  try {
    const { hydrateRoot } = await import('react-dom/client')
    const container = dom.window.document.getElementById('root')!
    let root: ReturnType<typeof hydrateRoot> | undefined
    await act(async () => {
      root = hydrateRoot(container, element)
    })
    const out = container.innerHTML
    await act(async () => root!.unmount())
    return out
  } finally {
    for (const k of keys) {
      if (k === 'navigator') Object.defineProperty(g, k, { value: saved[k], configurable: true })
      else g[k] = saved[k]
    }
  }
}

describe('SSR (node)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('AC-18: renderToString + hydrateRoot do not throw or log; main and root carry no --arkite-* inline style', async () => {
    const error = vi.spyOn(console, 'error')
    const warn = vi.spyOn(console, 'warn')
    const html = renderToString(<AdminLayout {...props} />)
    // Class names mention the variables (`scroll-pt-[var(--arkite-…)]`); only
    // inline style values count.
    expect(html).not.toMatch(/style="[^"]*--arkite-/)
    expect(html).toMatch(/<main[^>]*>/)
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    const after = await hydrate(html, <AdminLayout {...props} />)
    expect(after).toContain('Page')
    expect(error).not.toHaveBeenCalled()
  })

  it('AC-51: a sticky PageHeader inside AdminLayout server-renders and hydrates without errors', async () => {
    const error = vi.spyOn(console, 'error')
    const html = renderToString(
      <AdminLayout {...props}>
        <PageHeader title="Orders" sticky />
      </AdminLayout>
    )
    expect(html).toContain('Orders')
    expect(html).not.toMatch(/style="[^"]*--arkite-/)
    expect(error).not.toHaveBeenCalled()
    await hydrate(
      html,
      <AdminLayout {...props}>
        <PageHeader title="Orders" sticky />
      </AdminLayout>
    )
    expect(error).not.toHaveBeenCalled()
  })

  it('AC-51 (round-02): a page with sticky header, stickyHeader="page" Table/DataTable and an empty row server-renders with no console.error', () => {
    const error = vi.spyOn(console, 'error')
    const html = renderToString(
      <AdminLayout {...props}>
        <PageHeader title="Orders" sticky />
        <Table stickyHeader="page">
          <TableHeader>
            <TableRow>
              <TableHead>A</TableHead>
              <TableHead>B</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableEmpty />
          </TableBody>
        </Table>
        <DataTable
          columns={[{ key: 'name', header: 'Name' }]}
          data={[]}
          getRowKey={(r: { id: number }) => r.id}
          stickyHeader="page"
        />
      </AdminLayout>
    )
    expect(html).toContain('<table')
    expect(error).not.toHaveBeenCalled()
  })
})
