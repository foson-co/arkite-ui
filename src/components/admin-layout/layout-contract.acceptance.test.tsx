import { act, cleanup, fireEvent, render, renderHook, screen, within } from '@testing-library/react'
import fc from 'fast-check'
import { Fragment, createRef, useEffect, useRef, useState, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AdminLayout,
  useAdminLayout,
  type AdminLayoutProps,
  type AdminNavGroup,
} from './AdminLayout'
import { useSidebar } from '../sidebar/Sidebar'
import { PageHeader } from '../page-header/PageHeader'
import { BulkActionBar } from '../bulk-action-bar/BulkActionBar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table/Table'
import { DataTable } from '../data-table/DataTable'
import { __resetWarnings } from '../../utils/deprecate'
import adminLayoutSource from './AdminLayout.tsx?raw'
import base from './__fixtures__/layout-contract-base-f7eee5f.json'

// layout-sticky-sidebar (#23, #24) acceptance tests, written by the verifier
// (Gate B round 01) from the Proposal ACs, not from the implementation.
// Geometry ACs live in layout-contract.acceptance.style.test.tsx (real
// AdminLayout, real stylesheet); real-keyboard ACs in
// layout-contract.acceptance.keyboard.test.tsx; SSR in
// layout-contract.ssr.acceptance.test.tsx.
//
// `base` is captured at f7eee5f (feat/0.26 before this change) by rendering
// the same cases as `snapshotCases()` below in jsdom; ids from `useId` are
// normalised to `:id:`.

// Allow all generated cases to finish on the shared CI runner.
const PROPERTY_TIMEOUT = 180_000
const PROPERTY_BUDGET = { interruptAfterTimeLimit: 150_000, markInterruptAsFailure: true }

// useId formats: React 18 `:r5:`, React 19.0–19.1 `«r5»`, React 19.2+ `_r_5_`.
const norm = (s: string) =>
  s
    .replace(/:r[0-9a-z]+:/g, ':id:')
    .replace(/«r[0-9a-z]+»/g, ':id:')
    .replace(/_r_[0-9a-z]+_/g, ':id:')

const navigation: AdminNavGroup[] = [
  {
    label: 'Main',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: <svg data-i="1" /> },
      { path: '/users', label: 'Users', badge: 3 },
    ],
  },
]

const props: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation,
  onNavigate: vi.fn(),
  hideToast: true,
  children: <div>Page</div>,
}

const toggle = () => screen.queryByRole('button', { name: 'Toggle sidebar' })
const expand = () => screen.queryByRole('button', { name: 'Expand menu' })
const aside = () => document.querySelector('aside') as HTMLElement
const isCollapsed = () => aside().style.width === '64px'

/** Records what `useAdminLayout()` returns at every render. */
let lastState: ReturnType<typeof useAdminLayout> = null
function StateProbe() {
  lastState = useAdminLayout()
  return null
}

beforeEach(() => {
  __resetWarnings()
  lastState = null
})
afterEach(() => {
  vi.restoreAllMocks()
})

// --- S1 ---------------------------------------------------------------------

describe('S1 useAdminLayout', () => {
  it('AC-01: inside children, after mount, mainRef.current is the main element', () => {
    let seen: HTMLElement | null | undefined
    function Probe() {
      const state = useAdminLayout()
      useEffect(() => {
        seen = state?.mainRef.current
      })
      return null
    }
    render(
      <AdminLayout {...props}>
        <Probe />
      </AdminLayout>
    )
    expect(seen).toBeInstanceOf(HTMLElement)
    expect(seen).toBe(screen.getByRole('main'))
  })

  const slots = [
    'navbarLeft',
    'navbarRight',
    'subNav',
    'sidebarHeader',
    'sidebarFooter',
    'bottomNav',
  ] as const
  const variants = ['classic', 'rail'] as const
  for (const slot of slots) {
    for (const variant of variants) {
      it(`AC-02: slot ${slot} × ${variant} sees the same main element`, () => {
        const seen: (HTMLElement | null | undefined)[] = []
        function Probe() {
          const state = useAdminLayout()
          useEffect(() => {
            seen.push(state?.mainRef.current)
          })
          return <span>probe</span>
        }
        render(
          <AdminLayout {...props} sidebarVariant={variant} {...{ [slot]: <Probe /> }}>
            <Probe />
          </AdminLayout>
        )
        const main = screen.getByRole('main')
        expect(seen.length).toBe(2)
        expect(seen.every((m) => m === main)).toBe(true)
      })
    }
  }

  it('AC-03: outside AdminLayout returns null without throwing or logging', () => {
    const warn = vi.spyOn(console, 'warn')
    const error = vi.spyOn(console, 'error')
    const { result } = renderHook(() => useAdminLayout())
    expect(result.current).toBeNull()
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
  })
})

describe('S1 controlled / uncontrolled collapse', () => {
  it('AC-04: defaultSidebarCollapsed renders collapsed on first render', () => {
    let firstWidth: string | undefined
    function FirstRender() {
      const ref = useRef(false)
      useEffect(() => {
        if (!ref.current) firstWidth = (document.querySelector('aside') as HTMLElement).style.width
        ref.current = true
      }, [])
      return null
    }
    render(
      <AdminLayout {...props} defaultSidebarCollapsed>
        <FirstRender />
      </AdminLayout>
    )
    expect(firstWidth).toBe('64px')
    expect(expand()).toBeInTheDocument()
    expect(toggle()).toBeNull()
  })

  it('AC-04: no collapse props -> expanded (240px), same as base', () => {
    render(<AdminLayout {...props} />)
    expect(aside().style.width).toBe('240px')
    expect(toggle()).toBeInTheDocument()
    expect(expand()).toBeNull()
  })

  it('AC-05: controlled false + toggle press -> callback(true) once; stays expanded until the prop changes', () => {
    const onChange = vi.fn()
    render(<AdminLayout {...props} sidebarCollapsed={false} onSidebarCollapsedChange={onChange} />)
    fireEvent.click(toggle()!)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(true)
    expect(aside().style.width).toBe('240px')
    expect(toggle()).toBeInTheDocument()
  })

  it('AC-06: controlled prop false -> true renders collapsed without calling the callback', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <AdminLayout {...props} sidebarCollapsed={false} onSidebarCollapsedChange={onChange} />
    )
    rerender(<AdminLayout {...props} sidebarCollapsed onSidebarCollapsedChange={onChange} />)
    expect(aside().style.width).toBe('64px')
    expect(expand()).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('AC-07: uncontrolled toggle and brand expand button switch state and call back once each', () => {
    const onChange = vi.fn()
    render(<AdminLayout {...props} onSidebarCollapsedChange={onChange} />)
    fireEvent.click(toggle()!)
    expect(isCollapsed()).toBe(true)
    expect(onChange).toHaveBeenLastCalledWith(true)
    expect(onChange).toHaveBeenCalledTimes(1)
    fireEvent.click(expand()!)
    expect(isCollapsed()).toBe(false)
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('AC-08: uncontrolled setSidebarCollapsed updates state, calls back, and main reads it next render', () => {
    const onChange = vi.fn()
    render(
      <AdminLayout {...props} onSidebarCollapsedChange={onChange}>
        <StateProbe />
      </AdminLayout>
    )
    expect(lastState!.sidebarCollapsed).toBe(false)
    act(() => lastState!.setSidebarCollapsed(true))
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(isCollapsed()).toBe(true)
    expect(lastState!.sidebarCollapsed).toBe(true)
  })

  it('AC-08: controlled setSidebarCollapsed only calls back', () => {
    const onChange = vi.fn()
    render(
      <AdminLayout {...props} sidebarCollapsed={false} onSidebarCollapsedChange={onChange}>
        <StateProbe />
      </AdminLayout>
    )
    act(() => lastState!.setSidebarCollapsed(true))
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(isCollapsed()).toBe(false)
    expect(lastState!.sidebarCollapsed).toBe(false)
  })

  it(
    'AC-09 [property]: any uncontrolled op sequence keeps hook == sidebar, callback iff the value changes',
    async () => {
      type Op = 'toggle' | 'expand' | 'setTrue' | 'setFalse'
      await fc.assert(
        fc.asyncProperty(
          fc.boolean(),
          fc.array(fc.constantFrom<Op>('toggle', 'expand', 'setTrue', 'setFalse'), {
            minLength: 1,
            maxLength: 12,
          }),
          async (initial, ops) => {
            const onChange = vi.fn()
            const { unmount } = render(
              <AdminLayout
                {...props}
                defaultSidebarCollapsed={initial}
                onSidebarCollapsedChange={onChange}
              >
                <StateProbe />
              </AdminLayout>
            )
            try {
              let model = initial
              for (const op of ops) {
                onChange.mockClear()
                let requested: boolean | null = null
                if (op === 'toggle') {
                  // Only exists while expanded; pressing it requests `true`.
                  const button = toggle()
                  if (!button) continue
                  requested = true
                  act(() => fireEvent.click(button))
                } else if (op === 'expand') {
                  const button = expand()
                  if (!button) continue
                  requested = false
                  act(() => fireEvent.click(button))
                } else {
                  requested = op === 'setTrue'
                  act(() => lastState!.setSidebarCollapsed(requested!))
                }
                const changed = requested !== model
                model = requested
                // (a)
                expect(lastState!.sidebarCollapsed).toBe(model)
                expect(isCollapsed()).toBe(model)
                // (b)
                if (changed) expect(onChange).toHaveBeenCalledExactlyOnceWith(requested)
                else expect(onChange).not.toHaveBeenCalled()
              }
            } finally {
              unmount()
            }
          }
        ),
        { numRuns: 60, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it('AC-10: turned-down request keeps focus on the toggle; a later prop change does not move focus', () => {
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      return (
        <AdminLayout {...props} sidebarCollapsed={collapsed} onSidebarCollapsedChange={() => {}}>
          <button type="button" onClick={() => setCollapsed((c) => !c)}>
            flip
          </button>
        </AdminLayout>
      )
    }
    render(<Host />)
    const t = toggle()!
    t.focus()
    fireEvent.click(t)
    expect(document.activeElement).toBe(t)
    // Unrelated re-render, then the consumer collapses by prop.
    fireEvent.click(screen.getByRole('button', { name: 'flip' }))
    expect(expand()).toBeInTheDocument()
    expect(document.activeElement).not.toBe(expand())
  })

  it('AC-10: accepted controlled request moves focus to the brand expand button and back', () => {
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      return (
        <AdminLayout
          {...props}
          sidebarCollapsed={collapsed}
          onSidebarCollapsedChange={setCollapsed}
        />
      )
    }
    render(<Host />)
    toggle()!.focus()
    fireEvent.click(toggle()!)
    expect(document.activeElement).toBe(expand())
    fireEvent.click(expand()!)
    expect(document.activeElement).toBe(toggle())
  })

  it('AC-10: turned down, then a later accepted request by setSidebarCollapsed (not a press) does not move focus', () => {
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      const [accept, setAccept] = useState(false)
      return (
        <AdminLayout
          {...props}
          sidebarCollapsed={collapsed}
          onSidebarCollapsedChange={(next) => accept && setCollapsed(next)}
        >
          <StateProbe />
          <button type="button" onClick={() => setAccept(true)}>
            accept
          </button>
        </AdminLayout>
      )
    }
    render(<Host />)
    const t = toggle()!
    t.focus()
    fireEvent.click(t) // turned down
    fireEvent.click(screen.getByRole('button', { name: 'accept' }))
    t.focus()
    act(() => lastState!.setSidebarCollapsed(true))
    expect(expand()).toBeInTheDocument()
    expect(document.activeElement).not.toBe(expand())
  })

  it('AC-11: rail ignores collapsed props for width and content; hook still reports and sets', () => {
    const onChange = vi.fn()
    const { container, rerender } = render(
      <AdminLayout {...props} sidebarVariant="rail" onSidebarCollapsedChange={onChange}>
        <StateProbe />
      </AdminLayout>
    )
    const before = norm(aside().outerHTML)
    rerender(
      <AdminLayout
        {...props}
        sidebarVariant="rail"
        defaultSidebarCollapsed
        onSidebarCollapsedChange={onChange}
      >
        <StateProbe />
      </AdminLayout>
    )
    expect(norm(aside().outerHTML)).toBe(before)
    act(() => lastState!.setSidebarCollapsed(true))
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(lastState!.sidebarCollapsed).toBe(true)
    expect(norm(aside().outerHTML)).toBe(before)
    cleanup()
    render(
      <AdminLayout {...props} sidebarVariant="rail" sidebarCollapsed>
        <StateProbe />
      </AdminLayout>
    )
    expect(norm(aside().outerHTML)).toBe(before)
    expect(lastState!.sidebarCollapsed).toBe(true)
    expect(container).toBeTruthy()
  })

  it('AC-17: without ResizeObserver nothing throws and no --arkite-* variable is set', () => {
    const original = globalThis.ResizeObserver
    // @ts-expect-error -- removing on purpose
    delete globalThis.ResizeObserver
    try {
      const { container } = render(
        <AdminLayout {...props} bottomNav={<span>b</span>}>
          <PageHeader title="T" sticky />
        </AdminLayout>
      )
      const all = [
        container.firstElementChild as HTMLElement,
        ...container.querySelectorAll<HTMLElement>('*'),
      ]
      for (const el of all) expect(el.getAttribute('style') ?? '').not.toContain('--arkite-')
    } finally {
      globalThis.ResizeObserver = original
    }
  })

  it('AC-19: AdminLayoutContext alias carries @deprecated JSDoc', () => {
    expect(adminLayoutSource).toMatch(
      /\/\*\*[^*]*@deprecated[^*]*\*\/\s*export type AdminLayoutContext = AdminNavVisibilityContext/
    )
  })
})

// --- unchanged-against-base (AC-14, AC-23, AC-40, AC-67) ---------------------

const snapNav = [
  {
    label: 'Main',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: <svg data-i="1" /> },
      { path: '/users', label: 'Users', badge: 3 },
      { path: '/ext', label: 'Docs', external: true },
      { path: '/off', label: 'Off', disabled: true },
    ],
  },
  { label: 'Settings', icon: <svg data-i="2" />, items: [{ path: '/settings', label: 'General' }] },
]
const snapBase = {
  currentPath: '/dashboard',
  brand: { name: 'Acme' },
  navigation: snapNav,
  onNavigate: vi.fn(),
  onLogout: vi.fn(),
  hideToast: true,
  children: <p>x</p>,
}
const snapLink: AdminLayoutProps['renderLink'] = ({ href, children, className }) => (
  <a href={href} className={className}>
    {children}
  </a>
)
const SCROLL_CLASS = 'scroll-pt-[var(--arkite-sticky-top,0px)]'
const PAGE_THEAD_CLASS =
  '[table[data-sticky-header][data-sticky-header=page]_&amp;]:top-[calc(var(--arkite-sticky-top,0px)-var(--arkite-main-padding-top,0px))]'
const baseSnap = base as Record<string, string>

describe('unchanged against base f7eee5f', () => {
  const cases: Record<string, Partial<AdminLayoutProps>> = {
    classic: {},
    classicLink: { renderLink: snapLink },
    rail: { sidebarVariant: 'rail' },
    railLink: { sidebarVariant: 'rail', renderLink: snapLink },
    mobile: { hideSidebar: 'mobile', bottomNav: <span>b</span> },
    hidden: { hideSidebar: true },
    sub: { subNav: <span>s</span>, classNames: { main: 'p-0' } },
    footer: { sidebarFooter: <span>f</span> },
  }
  for (const [name, extra] of Object.entries(cases)) {
    it(`AC-14 / AC-23: ${name} — aside innerHTML, navbar, subNav, bottomNav as base; main = base + scroll-padding class`, () => {
      const { container } = render(<AdminLayout {...snapBase} {...extra} />)
      const a = container.querySelector('aside')
      expect(a ? norm(a.innerHTML) : '').toBe(baseSnap[`${name}.aside`])
      expect(a ? a.className : '').toBe(baseSnap[`${name}.asideOuterClass`])
      expect(norm(container.querySelector('header')?.outerHTML ?? '')).toBe(
        baseSnap[`${name}.header`]
      )
      expect(norm(container.querySelector('nav[class*="fixed"]')?.outerHTML ?? '')).toBe(
        baseSnap[`${name}.bottomNav`]
      )
      expect((container.firstElementChild as HTMLElement).className).toBe(
        baseSnap[`${name}.rootClass`]
      )
      expect(
        norm(
          (container.querySelector('main')!.previousElementSibling as HTMLElement)?.outerHTML ?? ''
        )
      ).toBe(baseSnap[`${name}.mainPrev`])
      const mainClass = container.querySelector('main')!.className.split(' ')
      expect(mainClass.filter((c) => c !== SCROLL_CLASS).join(' ')).toBe(baseSnap[`${name}.main`])
      expect(mainClass.filter((c) => c === SCROLL_CLASS)).toHaveLength(1)
      if (name === 'classic' || name === 'classicLink') {
        fireEvent.click(container.querySelector('aside button[aria-expanded="true"]')!)
        expect(norm(container.querySelector('aside')!.innerHTML)).toBe(
          baseSnap[`${name}Collapsed.aside`]
        )
      }
    })
  }

  it('AC-40: non-sticky PageHeader DOM, className and inline style equal base', () => {
    const ph = (p: object) => {
      const { container } = render(
        <PageHeader
          title="T"
          description="D"
          actions={<button>a</button>}
          breadcrumb={<span>bc</span>}
          badge={<b>B</b>}
          onBack={() => {}}
          className="c"
          style={{ color: 'red' }}
          {...p}
        >
          <div>tabs</div>
        </PageHeader>
      )
      const html = norm(container.innerHTML)
      cleanup()
      return html
    }
    expect(ph({})).toBe(baseSnap['pageHeader.default'])
    expect(ph({ sticky: false })).toBe(baseSnap['pageHeader.false'])
    expect(ph({ size: 'sm' })).toBe(baseSnap['pageHeader.sm'])
  })

  it('AC-40: non-sticky PageHeader inside AdminLayout does not register (no warning with two of them)', () => {
    const warn = vi.spyOn(console, 'warn')
    render(
      <AdminLayout {...props}>
        <PageHeader title="A" />
        <PageHeader title="B" sticky={false} />
      </AdminLayout>
    )
    expect(warn).not.toHaveBeenCalled()
  })

  it('AC-67: boolean/absent stickyHeader Table and DataTable DOM equal base except the inert page-mode thead class', () => {
    const tbl = (p: object) => {
      const { container } = render(
        <Table {...p}>
          <TableHeader>
            <TableRow>
              <TableHead>h</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>c</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      )
      const html = norm(container.innerHTML)
      cleanup()
      return html
    }
    const tcases: Record<string, object> = {
      none: {},
      t: { stickyHeader: true, maxHeight: 300 },
      tnoh: { stickyHeader: true },
      f: { stickyHeader: false },
      tfade: { stickyHeader: true, maxHeight: 300, scrollFade: true },
      tmin: { stickyHeader: true, minWidth: 900, maxHeight: 200 },
      tfill: { stickyHeader: true, fillHeight: true },
      twrap: {
        stickyHeader: true,
        maxHeight: 100,
        wrapperProps: { tabIndex: 0, role: 'region', 'aria-label': 'r', id: 'w', 'data-x': '1' },
      },
    }
    for (const [k, p] of Object.entries(tcases)) {
      const html = tbl(p)
      // Observation (not a FIX): the only delta is one class on <thead>.
      expect(html.replace(` ${PAGE_THEAD_CLASS}`, ''), k).toBe(baseSnap[`table.${k}`])
    }
    const cols = [
      { key: 'name', header: 'Name', sortable: true },
      { key: 'age', header: 'Age' },
    ]
    const rows = [
      { id: 1, name: 'A', age: 1 },
      { id: 2, name: 'B', age: 2 },
    ]
    const dt = (p: object) => {
      const { container } = render(
        <DataTable columns={cols} data={rows} getRowKey={(r) => r.id} {...p} />
      )
      const html = norm(container.innerHTML)
      cleanup()
      return html
    }
    const dcases: Record<string, object> = {
      none: {},
      t: { stickyHeader: true, maxHeight: 300 },
      f: { stickyHeader: false },
      tsel: {
        stickyHeader: true,
        maxHeight: 300,
        selectable: true,
        renderExpandedRow: () => <p>e</p>,
      },
    }
    for (const [k, p] of Object.entries(dcases)) {
      expect(dt(p).replace(` ${PAGE_THEAD_CLASS}`, ''), k).toBe(baseSnap[`dt.${k}`])
    }
  })

  it('AC-67: sticky-without-height warning unchanged for boolean true, absent for false/undefined', () => {
    const warn = vi.spyOn(console, 'warn')
    render(<Table stickyHeader={false} />)
    render(<Table />)
    expect(warn).not.toHaveBeenCalled()
    render(<Table stickyHeader />)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0][0])).toContain('Table')
  })
})

// --- S2 slot ----------------------------------------------------------------

describe('S2 sidebarHeader slot', () => {
  const input = <input aria-label="篩選選單" />

  it('AC-20: classic order — brand header, slot (with the input), nav content, footer; not inside the nav scroll area', () => {
    render(<AdminLayout {...props} onLogout={vi.fn()} sidebarHeader={input} />)
    const a = aside()
    const children = Array.from(a.children)
    const field = within(a).getByRole('textbox', { name: '篩選選單' })
    const slot = children.find((c) => c.contains(field))!
    const slotIndex = children.indexOf(slot)
    expect(slotIndex).toBe(1)
    expect(children[0].contains(toggle()!)).toBe(true)
    expect(children[2].contains(screen.getByRole('button', { name: 'Dashboard' }))).toBe(true)
    expect(children[3].contains(screen.getByRole('button', { name: 'Logout' }))).toBe(true)
    expect(children[2].contains(field)).toBe(false)
  })

  it('AC-21: rail — slot between brand block and nav scroll area, not inside it', () => {
    render(<AdminLayout {...props} sidebarVariant="rail" sidebarHeader={input} />)
    const a = aside()
    const children = Array.from(a.children)
    const field = within(a).getByRole('textbox', { name: '篩選選單' })
    const slotIndex = children.findIndex((c) => c.contains(field))
    expect(slotIndex).toBe(1)
    const scrollArea = children[2]
    expect(scrollArea.contains(screen.getByRole('button', { name: 'Main' }))).toBe(true)
    expect(scrollArea.contains(field)).toBe(false)
  })

  it('AC-22: function called with {collapsed, variant}; re-called with the new value after collapsing', () => {
    const fn = vi.fn((s: { collapsed: boolean; variant: string }) => (
      <span data-testid="slot">{`${s.variant}:${s.collapsed}`}</span>
    ))
    render(<AdminLayout {...props} sidebarHeader={fn} />)
    expect(fn).toHaveBeenLastCalledWith({ collapsed: false, variant: 'classic' })
    expect(screen.getByTestId('slot')).toHaveTextContent('classic:false')
    fireEvent.click(toggle()!)
    expect(fn).toHaveBeenLastCalledWith({ collapsed: true, variant: 'classic' })
    expect(screen.getByTestId('slot')).toHaveTextContent('classic:true')
    cleanup()
    fn.mockClear()
    render(
      <AdminLayout {...props} sidebarVariant="rail" defaultSidebarCollapsed sidebarHeader={fn} />
    )
    expect(fn).toHaveBeenLastCalledWith({ collapsed: false, variant: 'rail' })
    for (const call of fn.mock.calls) expect(call[0]).toEqual({ collapsed: false, variant: 'rail' })
  })

  for (const value of [null, undefined, false] as const) {
    it(`AC-23: function returning ${String(value)} renders no slot container (classic + rail)`, () => {
      for (const variant of ['classic', 'rail'] as const) {
        const { container } = render(
          <AdminLayout {...snapBase} sidebarVariant={variant} sidebarHeader={() => value} />
        )
        expect(norm(container.querySelector('aside')!.innerHTML)).toBe(baseSnap[`${variant}.aside`])
        cleanup()
      }
    })
  }

  it('AC-24: classNames.sidebarHeader merges into the slot container; hideSidebar true neither renders nor calls it', () => {
    render(
      <AdminLayout {...props} sidebarHeader={input} classNames={{ sidebarHeader: 'x-test' }} />
    )
    const field = screen.getByRole('textbox', { name: '篩選選單' })
    expect(field.parentElement).toHaveClass('x-test')
    expect(field.parentElement!.parentElement).toBe(aside())
    cleanup()
    const fn = vi.fn(() => input)
    render(<AdminLayout {...props} hideSidebar sidebarHeader={fn} />)
    expect(fn).not.toHaveBeenCalled()
    expect(screen.queryByRole('textbox')).toBeNull()
  })
})

// --- S2 descriptions --------------------------------------------------------

const describedNav: AdminNavGroup[] = [
  {
    label: 'Main',
    description: 'Group text',
    items: [
      { path: '/stores', label: 'Stores', description: '管理門市與營業時間', icon: <svg /> },
      { path: '/users', label: 'Users' },
    ],
  },
]

describe('S2 nav descriptions', () => {
  it('AC-25: item without renderLink: name as base, description = text; items without description have no aria-describedby and no extra element', () => {
    const { container } = render(<AdminLayout {...props} navigation={describedNav} />)
    const stores = screen.getByRole('button', { name: 'Stores' })
    expect(stores).toHaveAccessibleName('Stores')
    expect(stores).toHaveAccessibleDescription('管理門市與營業時間')
    const users = screen.getByRole('button', { name: 'Users' })
    expect(users).not.toHaveAttribute('aria-describedby')
    expect(users.querySelectorAll('[hidden]')).toHaveLength(0)
    // Only one description element in the whole document (classic ignores group.description: AC-34).
    expect(container.querySelectorAll('[hidden]')).toHaveLength(1)
    expect(document.body.textContent).not.toContain('Group text')
  })

  it('AC-26: renderLink single element gets aria-describedby; consumer value first, merged, deduped', () => {
    const renderLink: AdminLayoutProps['renderLink'] = ({ href, children, className }) => (
      <a href={href} className={className} aria-describedby="x">
        {children}
      </a>
    )
    render(
      <>
        <span id="x">consumer</span>
        <AdminLayout {...props} navigation={describedNav} renderLink={renderLink} />
      </>
    )
    const link = screen.getByRole('link', { name: 'Stores' })
    const tokens = link.getAttribute('aria-describedby')!.split(' ')
    expect(tokens[0]).toBe('x')
    expect(tokens).toHaveLength(2)
    expect(document.getElementById(tokens[1])).toHaveTextContent('管理門市與營業時間')
    // Users has no description: the consumer's own value is left alone.
    expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('aria-describedby', 'x')
  })

  it('AC-26: plain renderLink element gets exactly the internal id', () => {
    const renderLink: AdminLayoutProps['renderLink'] = ({ href, children, className }) => (
      <a href={href} className={className}>
        {children}
      </a>
    )
    render(<AdminLayout {...props} navigation={describedNav} renderLink={renderLink} />)
    const link = screen.getByRole('link', { name: 'Stores' })
    expect(link).toHaveAccessibleDescription('管理門市與營業時間')
    expect(link.getAttribute('aria-describedby')!.split(' ')).toHaveLength(1)
  })

  const nonElements: [
    string,
    (p: { href: string; children: ReactNode; className?: string }) => ReactNode,
  ][] = [
    ['Fragment', ({ children }) => <Fragment>{children}</Fragment>],
    ['string', () => 'plain'],
    [
      'array',
      ({ children, href }) => [
        <a key="a" href={href}>
          {children}
        </a>,
      ],
    ],
    ['null', () => null],
  ]
  for (const [name, renderLink] of nonElements) {
    it(`AC-27: renderLink returning ${name} renders as is and warns once (description-not-attached)`, () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const { container, rerender } = render(
        <AdminLayout {...props} navigation={describedNav} renderLink={renderLink} />
      )
      rerender(
        <AdminLayout
          {...props}
          navigation={describedNav}
          renderLink={renderLink}
          currentPath="/users"
        />
      )
      const calls = warn.mock.calls.filter((c) => String(c[0]).includes('AdminLayout'))
      expect(calls).toHaveLength(1)
      expect(container.querySelectorAll('aside [aria-describedby]')).toHaveLength(0)
    })
  }

  it(
    'AC-28 [property]: every aria-describedby token resolves, description elements are hidden, ids unique',
    async () => {
      const itemArb = fc.record({
        label: fc.constantFrom('A', 'B', 'C', 'D'),
        description: fc.option(fc.constantFrom('d1', 'd2 x', '說明'), { nil: undefined }),
        external: fc.boolean(),
        disabled: fc.boolean(),
      })
      const groupArb = fc.record({
        description: fc.option(fc.constantFrom('g1', 'g2'), { nil: undefined }),
        items: fc.array(itemArb, { minLength: 0, maxLength: 4 }),
      })
      await fc.assert(
        fc.asyncProperty(
          fc.array(groupArb, { minLength: 0, maxLength: 3 }),
          fc.boolean(),
          fc.constantFrom<'classic' | 'rail'>('classic', 'rail'),
          fc.boolean(),
          fc.boolean(),
          async (groups, withLink, variant, collapsed, two) => {
            let counter = 0
            const nav: AdminNavGroup[] = groups.map((g, gi) => ({
              label: `G${gi}`,
              description: g.description,
              items: g.items.map((it) => ({ ...it, path: `/p${counter++}` })),
            }))
            const renderLink: AdminLayoutProps['renderLink'] | undefined = withLink
              ? ({ href, children, className }) => (
                  <a href={href} className={className}>
                    {children}
                  </a>
                )
              : undefined
            const layout = (k: string) => (
              <AdminLayout
                key={k}
                {...props}
                navigation={nav}
                renderLink={renderLink}
                sidebarVariant={variant}
                defaultSidebarCollapsed={collapsed}
              />
            )
            const { container, unmount } = render(
              <>
                {layout('a')}
                {two && layout('b')}
              </>
            )
            try {
              for (const el of container.querySelectorAll('[aria-describedby]')) {
                for (const token of el.getAttribute('aria-describedby')!.split(/\s+/)) {
                  const target = document.getElementById(token)
                  expect(target, token).not.toBeNull()
                  expect(target!.hasAttribute('hidden')).toBe(true)
                }
              }
              const ids = Array.from(document.querySelectorAll('[id]')).map((e) => e.id)
              expect(new Set(ids).size).toBe(ids.length)
            } finally {
              unmount()
            }
          }
        ),
        { numRuns: 80, ...PROPERTY_BUDGET }
      )
    },
    PROPERTY_TIMEOUT
  )

  it('AC-34: rail group description is its accessible description; name as base; classic ignores group.description', () => {
    render(<AdminLayout {...props} navigation={describedNav} sidebarVariant="rail" />)
    const main = screen.getByRole('button', { name: 'Main' })
    expect(main).toHaveAccessibleName('Main')
    expect(main).toHaveAccessibleDescription('Group text')
  })

  it('AC-37: disabled item keeps its description element and aria-describedby', () => {
    const nav: AdminNavGroup[] = [
      {
        label: 'Main',
        items: [{ path: '/x', label: 'Off', description: 'Disabled text', disabled: true }],
      },
    ]
    render(<AdminLayout {...props} navigation={nav} />)
    expect(screen.getByRole('button', { name: 'Off' })).toHaveAccessibleDescription('Disabled text')
  })
})

describe('AC-38 unchanged item behaviour', () => {
  it('AC-38: click calls onNavigate; external uses window.open; renderLink gets exactly href/children/className/active', () => {
    const onNavigate = vi.fn()
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const nav: AdminNavGroup[] = [
      {
        label: 'Main',
        items: [
          { path: '/a', label: 'A', description: 'desc a' },
          { path: '/ext', label: 'Ext', external: true, description: 'desc ext' },
        ],
      },
    ]
    render(<AdminLayout {...props} basePath="/b" navigation={nav} onNavigate={onNavigate} />)
    fireEvent.click(screen.getByRole('button', { name: 'A' }))
    expect(onNavigate).toHaveBeenCalledWith('/b/a')
    fireEvent.click(screen.getByRole('button', { name: /Ext/ }))
    expect(open).toHaveBeenCalledWith('/b/ext', '_blank', 'noopener,noreferrer')
    cleanup()
    const keys: string[][] = []
    render(
      <AdminLayout
        {...props}
        navigation={nav}
        currentPath="/a"
        renderLink={(p) => {
          keys.push(Object.keys(p).sort())
          return (
            <a href={p.href} className={p.className}>
              {p.children}
            </a>
          )
        }}
      />
    )
    expect(keys.length).toBeGreaterThan(0)
    for (const k of keys) expect(k).toEqual(['active', 'children', 'className', 'href'])
    expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute('aria-current', 'page')
  })

  it('AC-38: Object.keys(useSidebar()) as base', () => {
    let keys: string[] = []
    function Probe() {
      keys = Object.keys(useSidebar())
      return null
    }
    render(<AdminLayout {...props} sidebarFooter={<Probe />} />)
    expect(keys).toEqual(['collapsed', 'setCollapsed', 'collapsible'])
  })
})

// --- S3 ---------------------------------------------------------------------

describe('S3 PageHeader sticky (DOM)', () => {
  it('AC-50: sticky — forwarded ref is the root div, className merged, consumer style wins; inner DOM as non-sticky', () => {
    const ref = createRef<HTMLDivElement>()
    const slots = {
      title: 'T',
      description: 'D',
      actions: <button>a</button>,
      breadcrumb: <span>bc</span>,
      badge: <b>B</b>,
      onBack: () => {},
    }
    const { container } = render(
      <PageHeader {...slots} sticky ref={ref} className="my-class" style={{ top: 5, zIndex: 7 }}>
        <div>tabs</div>
      </PageHeader>
    )
    const root = container.firstElementChild as HTMLDivElement
    expect(ref.current).toBe(root)
    expect(root).toHaveClass('my-class')
    expect(root.style.top).toBe('5px')
    expect(root.style.zIndex).toBe('7')
    const stickyInner = norm(root.innerHTML)
    cleanup()
    const { container: c2 } = render(
      <PageHeader {...slots}>
        <div>tabs</div>
      </PageHeader>
    )
    expect(norm((c2.firstElementChild as HTMLElement).innerHTML)).toBe(stickyInner)
  })

  it('AC-50: consumer className overrides a sticky utility (tailwind-merge, e.g. z-10 / mt-0)', () => {
    const { container } = render(<PageHeader title="T" sticky className="z-10 mt-0" />)
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toContain('z-10')
    expect(root.className).not.toContain('z-30')
    expect(root.className).not.toMatch(/-mt-\[var/)
  })
})

// --- S4 ---------------------------------------------------------------------

describe('S4 BulkActionBar (unchanged parts)', () => {
  it('AC-58: role, aria-label, slots, close, null at 0, z-50 + animation classes, ref', () => {
    const ref = createRef<HTMLDivElement>()
    const onClose = vi.fn()
    const { container, rerender } = render(
      <BulkActionBar
        ref={ref}
        selectedCount={3}
        onClose={onClose}
        left={<span>L</span>}
        right={undefined}
      >
        <button>Act</button>
      </BulkActionBar>
    )
    const bar = screen.getByRole('toolbar', { name: '3 items selected' })
    expect(ref.current).toBe(bar)
    expect(bar).toHaveClass(
      'z-50',
      'animate-in',
      'fade-in',
      'slide-in-from-bottom-4',
      'duration-200'
    )
    expect(within(bar).getByText('L')).toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: 'Act' })).toBeInTheDocument()
    fireEvent.click(within(bar).getByRole('button', { name: 'Deselect all' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    rerender(<BulkActionBar selectedCount={0} />)
    expect(container.innerHTML).toBe('')
    rerender(<BulkActionBar selectedCount={-1} />)
    expect(container.innerHTML).toBe('')
  })

  it('AC-57 (class level): consumer bottom-20 replaces the layout bottom class', () => {
    render(<BulkActionBar selectedCount={1} className="bottom-20" />)
    const bar = screen.getByRole('toolbar')
    expect(bar.className).toContain('bottom-20')
    expect(bar.className).not.toContain('bottom-[calc(')
  })
})

// --- S5 ---------------------------------------------------------------------

function pageTable(p: object = {}) {
  return (
    <Table stickyHeader="page" {...p}>
      <TableHeader>
        <TableRow>
          <TableHead>h</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>c</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

describe('S5 stickyHeader="page" (DOM, warnings)', () => {
  it('AC-60 (DOM): data-sticky-header="page"; wrapper has no overflow class; no ScrollFade even with scrollFade', () => {
    const { container } = render(pageTable({ scrollFade: true }))
    const table = container.querySelector('table')!
    expect(table).toHaveAttribute('data-sticky-header', 'page')
    const wrapper = table.parentElement!
    expect(wrapper.className).not.toMatch(/overflow/)
    expect(wrapper.parentElement).toBe(container)
  })

  it('AC-63: DataTable passes "page" through; sticky-scroll-container test id when truthy, as base', () => {
    const cols = [{ key: 'name', header: 'Name' }]
    const rows = [{ id: 1, name: 'A' }]
    const { container } = render(
      <DataTable columns={cols} data={rows} getRowKey={(r) => r.id} stickyHeader="page" />
    )
    expect(container.querySelector('table')).toHaveAttribute('data-sticky-header', 'page')
    expect(screen.getByTestId('sticky-scroll-container')).toBe(
      container.querySelector('table')!.parentElement
    )
    cleanup()
    render(<DataTable columns={cols} data={rows} getRowKey={(r) => r.id} stickyHeader={false} />)
    expect(screen.queryByTestId('sticky-scroll-container')).toBeNull()
  })

  it.each([
    ['maxHeight', { maxHeight: 300 }],
    ['fillHeight', { fillHeight: true }],
  ])(
    'AC-64: "page" + %s warns once (page-sticky-with-height); no max-height, no h-full',
    (_, extra) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const { container, rerender } = render(pageTable(extra))
      rerender(pageTable(extra))
      const msgs = warn.mock.calls.map((c) => String(c[0]))
      expect(msgs.filter((m) => m.includes('ignores `maxHeight` and `fillHeight`'))).toHaveLength(1)
      const wrapper = container.querySelector('table')!.parentElement!
      expect(wrapper.style.maxHeight).toBe('')
      expect(wrapper).not.toHaveClass('h-full')
    }
  )

  it('AC-65: "page" + minWidth warns once; table keeps minWidth; no ScrollFade even with scrollFade', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(pageTable({ minWidth: 900, scrollFade: true }))
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('`minWidth`'))).toHaveLength(1)
    const table = container.querySelector('table')!
    expect(table.style.minWidth).toBe('900px')
    expect(table.parentElement!.parentElement).toBe(container)
    expect(table.parentElement!.className).not.toMatch(/overflow/)
  })

  it('AC-65: DataTable with pinned + minWidth + "page" also warns page-sticky-with-min-width', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const cols = [
      { key: 'name', header: 'Name', pinned: 'left' as const },
      { key: 'x', header: 'X' },
    ]
    render(
      <DataTable
        columns={cols}
        data={[{ id: 1, name: 'A', x: 1 }]}
        getRowKey={(r) => r.id}
        stickyHeader="page"
        minWidth={900}
      />
    )
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('`minWidth`'))).toHaveLength(1)
  })

  it('AC-66: "page" without heights does not warn sticky-without-height', () => {
    const warn = vi.spyOn(console, 'warn')
    render(pageTable())
    expect(warn).not.toHaveBeenCalled()
  })

  it('AC-69: "page" drops tabIndex/role/aria-label/aria-labelledby from wrapperProps, warns once, keeps the rest', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const onClick = vi.fn()
    const { container } = render(
      pageTable({
        wrapperProps: {
          tabIndex: 0,
          role: 'region',
          'aria-label': 'Rows',
          'aria-labelledby': 'lbl',
          id: 'w1',
          'data-x': 'y',
          style: { color: 'red' },
          onClick,
        },
      })
    )
    const wrapper = container.querySelector('table')!.parentElement!
    for (const attr of ['tabindex', 'role', 'aria-label', 'aria-labelledby'])
      expect(wrapper.hasAttribute(attr), attr).toBe(false)
    expect(wrapper.id).toBe('w1')
    expect(wrapper).toHaveAttribute('data-x', 'y')
    expect(wrapper.style.color).toBe('red')
    fireEvent.click(wrapper)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('drops `tabIndex`'))).toHaveLength(1)
  })

  it.each([
    ['tabIndex', { tabIndex: 0 }],
    ['role', { role: 'region' }],
    ['aria-label', { 'aria-label': 'x' }],
    ['aria-labelledby', { 'aria-labelledby': 'x' }],
  ])('AC-69: any one of them (%s) alone triggers the warning', (_, wp) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(pageTable({ wrapperProps: wp }))
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('drops `tabIndex`'))).toHaveLength(1)
  })

  it('AC-69: boolean stickyHeader applies the four attributes and does not warn', () => {
    const warn = vi.spyOn(console, 'warn')
    const { container } = render(
      <Table
        stickyHeader
        maxHeight={200}
        wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': 'Rows', 'aria-labelledby': 'l' }}
      />
    )
    const wrapper = container.querySelector('table')!.parentElement!
    expect(wrapper).toHaveAttribute('tabindex', '0')
    expect(wrapper).toHaveAttribute('role', 'region')
    expect(wrapper).toHaveAttribute('aria-label', 'Rows')
    expect(wrapper).toHaveAttribute('aria-labelledby', 'l')
    expect(warn).not.toHaveBeenCalled()
  })
})
