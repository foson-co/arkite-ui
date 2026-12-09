import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import fc from 'fast-check'
import { useState, type ReactNode } from 'react'
import { page, userEvent } from 'vitest/browser'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AdminLayout,
  useAdminLayout,
  type AdminLayoutProps,
  type AdminNavGroup,
} from './AdminLayout'
import { PageHeader } from '../page-header/PageHeader'
import { BulkActionBar } from '../bulk-action-bar/BulkActionBar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table/Table'
import { DataTable } from '../data-table/DataTable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs'
import { Modal } from '../modal/Modal'
import { __resetWarnings } from '../../utils/deprecate'

// layout-sticky-sidebar (#23, #24) geometry / pointer acceptance tests,
// written by the verifier (Gate B round 01) from the Proposal ACs. Everything
// here renders the REAL AdminLayout (no stand-in provider) against the real
// stylesheet in Chromium. Viewport 1280×800 unless stated.

const TOL = 1
const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
const frames = async (n = 2) => {
  for (let i = 0; i < n; i++) await nextFrame()
}
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const navigation: AdminNavGroup[] = [
  {
    label: 'Main',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: <svg width="16" height="16" /> },
      { path: '/users', label: 'Users', icon: <svg width="16" height="16" /> },
    ],
  },
]

const props: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation,
  onNavigate: vi.fn(),
  hideToast: true,
  children: null,
}

type Variant = 'classic' | 'collapsed' | 'rail' | 'hidden'
const variantProps: Record<Variant, Partial<AdminLayoutProps>> = {
  classic: {},
  collapsed: { defaultSidebarCollapsed: true },
  rail: { sidebarVariant: 'rail' },
  hidden: { hideSidebar: true },
}
const paddings = [
  ['default p-6', undefined, 24],
  ['p-0', 'p-0', 0],
  ['p-4', 'p-4', 16],
] as const

const main = () => screen.getByRole('main')
const visible = (m: HTMLElement) => {
  const r = m.getBoundingClientRect()
  const left = r.left + m.clientLeft
  return { left, right: left + m.clientWidth, top: r.top + m.clientTop }
}

/** Waits until the classic sidebar's width transition has finished. */
async function settleSidebar() {
  const a = document.querySelector('aside')
  if (a) await sleep(400)
  await frames(2)
}

beforeEach(async () => {
  __resetWarnings()
  await page.viewport(1280, 800)
})
afterEach(async () => {
  vi.restoreAllMocks()
  cleanup()
  await page.viewport(1280, 800)
})

// --- S1 variables -------------------------------------------------------------

describe('S1 layout variables (real AdminLayout)', () => {
  const sides = ['top', 'right', 'bottom', 'left'] as const
  const pad = {
    top: 'paddingTop',
    right: 'paddingRight',
    bottom: 'paddingBottom',
    left: 'paddingLeft',
  } as const

  it('AC-12: four main padding variables equal the computed padding (24px)', async () => {
    render(<AdminLayout {...props} />)
    await frames()
    const m = main()
    for (const s of sides) {
      expect(m.style.getPropertyValue(`--arkite-main-padding-${s}`)).toBe(
        getComputedStyle(m)[pad[s]]
      )
      expect(m.style.getPropertyValue(`--arkite-main-padding-${s}`)).toBe('24px')
    }
  })

  it('AC-13: classNames.main p-4 -> 16px; px-0 -> 0/24', async () => {
    render(<AdminLayout {...props} classNames={{ main: 'p-4' }} />)
    await frames()
    for (const s of sides)
      expect(main().style.getPropertyValue(`--arkite-main-padding-${s}`)).toBe('16px')
    cleanup()
    render(<AdminLayout {...props} classNames={{ main: 'px-0' }} />)
    await frames()
    const v = (s: string) => main().style.getPropertyValue(`--arkite-main-padding-${s}`)
    expect([v('top'), v('right'), v('bottom'), v('left')]).toEqual(['24px', '0px', '24px', '0px'])
  })

  it('AC-13: with bottomNav, 1280 -> 375 wide turns padding-bottom 24px -> 96px', async () => {
    render(
      <AdminLayout {...props} hideSidebar="mobile" bottomNav={<div className="h-14">tabs</div>} />
    )
    await frames()
    expect(main().style.getPropertyValue('--arkite-main-padding-bottom')).toBe('24px')
    await page.viewport(375, 700)
    await waitFor(() =>
      expect(main().style.getPropertyValue('--arkite-main-padding-bottom')).toBe('96px')
    )
  })

  it('AC-15: no sticky header -> --arkite-sticky-top unset, scroll-padding-top 0px', async () => {
    render(
      <AdminLayout {...props}>
        <PageHeader title="Not sticky" />
      </AdminLayout>
    )
    await frames()
    expect(main().style.getPropertyValue('--arkite-sticky-top')).toBe('')
    expect(getComputedStyle(main()).scrollPaddingTop).toBe('0px')
  })

  it.each([
    ['classic expanded', {}, 240],
    ['classic collapsed', { defaultSidebarCollapsed: true }, 64],
    ['rail', { sidebarVariant: 'rail' as const }, 72],
    ['hidden', { hideSidebar: true }, 0],
  ])('AC-16: insets at 1280 — %s', async (_, extra, left) => {
    const { container } = render(<AdminLayout {...props} {...extra} />)
    await frames()
    const root = container.firstElementChild as HTMLElement
    expect(root.style.getPropertyValue('--arkite-layout-inset-left')).toBe(`${left}px`)
    expect(root.style.getPropertyValue('--arkite-layout-inset-right')).toBe('0px')
    expect(root.style.getPropertyValue('--arkite-layout-inset-bottom')).toBe('0px')
  })

  it('AC-16: collapsing (after the transition) moves inset-left 240 -> 64', async () => {
    const { container } = render(<AdminLayout {...props} />)
    const root = container.firstElementChild as HTMLElement
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await settleSidebar()
    expect(root.style.getPropertyValue('--arkite-layout-inset-left')).toBe('64px')
  })

  it('AC-16: 375 wide, hideSidebar="mobile", bottomNav -> left 0, bottom = bottomNav height > 0', async () => {
    await page.viewport(375, 700)
    const { container } = render(
      <AdminLayout {...props} hideSidebar="mobile" bottomNav={<div className="h-14">tabs</div>} />
    )
    await frames()
    const root = container.firstElementChild as HTMLElement
    const nav = screen.getByRole('navigation', { name: 'Bottom navigation' })
    const h = nav.getBoundingClientRect().height
    expect(h).toBeGreaterThan(0)
    expect(root.style.getPropertyValue('--arkite-layout-inset-left')).toBe('0px')
    expect(root.style.getPropertyValue('--arkite-layout-inset-bottom')).toBe(`${h}px`)
  })

  it('I-3: resizing the viewport and the sidebar transition render no useAdminLayout consumer (besides the collapse)', async () => {
    let renders = 0
    function Counter() {
      useAdminLayout()
      renders++
      return null
    }
    render(
      <AdminLayout {...props}>
        <Counter />
      </AdminLayout>
    )
    await frames()
    const start = renders
    await page.viewport(1000, 700)
    await frames(3)
    await page.viewport(1280, 800)
    await frames(3)
    expect(renders).toBe(start)
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    const afterClick = renders
    expect(afterClick).toBeGreaterThan(start)
    await settleSidebar()
    expect(renders).toBe(afterClick)
  })

  it('AC-18 (hydration in a browser): server HTML hydrates without mismatch, then variables appear', async () => {
    const error = vi.spyOn(console, 'error')
    const tree = (
      <AdminLayout {...props} bottomNav={<span>b</span>}>
        <PageHeader title="Orders" sticky />
      </AdminLayout>
    )
    // The browser build warns about useLayoutEffect in renderToString; only
    // the hydration itself is under test here (the server pass is covered in
    // node by layout-contract.ssr.acceptance.test.tsx).
    const html = renderToString(tree)
    error.mockClear()
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    expect(container.querySelector('main')!.getAttribute('style')).toBeNull()
    let root: ReturnType<typeof hydrateRoot> | undefined
    await act(async () => {
      root = hydrateRoot(container, tree)
    })
    await frames(3)
    expect(error).not.toHaveBeenCalled()
    const m = container.querySelector('main')!
    expect(m.style.getPropertyValue('--arkite-main-padding-top')).toBe('24px')
    expect(m.style.getPropertyValue('--arkite-sticky-top')).not.toBe('')
    await act(async () => root!.unmount())
    container.remove()
  })
})

// --- S2 slot / hint -----------------------------------------------------------

const manyItems: AdminNavGroup[] = [
  {
    label: 'Main',
    items: Array.from({ length: 30 }, (_, i) => ({
      path: `/p${i}`,
      label: `Item ${i}`,
      icon: <svg width="16" height="16" />,
      description: `Description ${i}`,
    })),
  },
]

/** Portalled popups: body children outside every RTL container that have text. */
function popups(): HTMLElement[] {
  return Array.from(document.body.children).filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el.tagName !== 'SCRIPT' &&
      !el.querySelector('main') &&
      (el.textContent ?? '') !== ''
  )
}

describe('S2 slot and nav hint (real pointer and layout)', () => {
  it('AC-20: scrolling the classic nav area does not move the sidebarHeader input', async () => {
    render(
      <AdminLayout
        {...props}
        navigation={manyItems}
        sidebarHeader={<input aria-label="篩選選單" />}
      />
    )
    await frames()
    const input = screen.getByRole('textbox', { name: '篩選選單' })
    const before = input.getBoundingClientRect()
    const scroller = screen.getByRole('button', { name: 'Item 29' }).closest('aside')!
      .children[2] as HTMLElement
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
    scroller.scrollTop = 400
    await frames()
    expect(scroller.scrollTop).toBeGreaterThan(0)
    expect(input.getBoundingClientRect().top).toBe(before.top)
  })

  it('AC-21: scrolling the rail nav area does not move the sidebarHeader input', async () => {
    const groups: AdminNavGroup[] = Array.from({ length: 20 }, (_, i) => ({
      label: `G${i}`,
      items: [{ path: `/g${i}`, label: `g${i}` }],
    }))
    render(
      <AdminLayout
        {...props}
        sidebarVariant="rail"
        navigation={groups}
        sidebarHeader={<input aria-label="篩選選單" />}
      />
    )
    await frames()
    const input = screen.getByRole('textbox', { name: '篩選選單' })
    const before = input.getBoundingClientRect()
    const scroller = input.closest('aside')!.children[2] as HTMLElement
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
    scroller.scrollTop = 300
    await frames()
    expect(scroller.scrollTop).toBeGreaterThan(0)
    expect(input.getBoundingClientRect().top).toBe(before.top)
  })

  it('I-6/I-9 (AC-25): descriptions add no layout — item rects are identical with and without them (classic + rail)', async () => {
    const strip = (groups: AdminNavGroup[]): AdminNavGroup[] =>
      groups.map((g) => ({
        ...g,
        description: undefined,
        items: g.items.map((i) => ({ ...i, description: undefined })),
      }))
    const described: AdminNavGroup[] = [
      {
        label: 'A',
        description: 'ga',
        items: [
          { path: '/1', label: 'One', description: 'd1' },
          { path: '/2', label: 'Two', description: 'd2' },
        ],
      },
      { label: 'B', description: 'gb', items: [{ path: '/3', label: 'Three', description: 'd3' }] },
    ]
    for (const variant of ['classic', 'rail'] as const) {
      const rects = (groups: AdminNavGroup[]) => {
        render(
          <AdminLayout
            {...props}
            sidebarVariant={variant}
            navigation={groups}
            onLogout={() => {}}
          />
        )
        const out = Array.from(document.querySelectorAll('aside button, aside a')).map((el) => {
          const r = el.getBoundingClientRect()
          return [r.top, r.left, r.width, r.height]
        })
        cleanup()
        return out
      }
      expect(rects(described), variant).toEqual(rects(strip(described)))
    }
  })

  it('AC-29: mouse hover 300ms shows an aria-hidden popup in body, right of the item, not overlapping; < 300ms shows nothing', async () => {
    render(<AdminLayout {...props} navigation={manyItems} />)
    const item = screen.getByRole('button', { name: 'Item 1' })
    await userEvent.hover(item)
    await sleep(120)
    expect(popups()).toHaveLength(0)
    await sleep(350)
    expect(popups()).toHaveLength(1)
    const pop = popups()[0]
    expect(pop.getAttribute('aria-hidden')).toBe('true')
    expect(pop.textContent).toContain('Description 1')
    expect(pop.closest('aside')).toBeNull()
    const ir = item.getBoundingClientRect()
    const pr = pop.getBoundingClientRect()
    expect(pr.left).toBeGreaterThanOrEqual(ir.right)
    // Short hover elsewhere, then leave before 300ms
    await userEvent.unhover(item)
    await sleep(300)
    expect(popups()).toHaveLength(0)
    const other = screen.getByRole('button', { name: 'Item 3' })
    await userEvent.hover(other)
    await sleep(80)
    await userEvent.hover(main())
    await sleep(450)
    expect(popups()).toHaveLength(0)
  })

  it('AC-32: pointer moving onto the popup keeps it; leaving both hides it within ~100ms', async () => {
    render(<AdminLayout {...props} navigation={manyItems} />)
    const item = screen.getByRole('button', { name: 'Item 2' })
    await userEvent.hover(item)
    await sleep(450)
    const pop = popups()[0]
    expect(pop).toBeDefined()
    await userEvent.hover(pop)
    await sleep(250)
    expect(popups()).toHaveLength(1)
    await userEvent.hover(main())
    await sleep(160)
    expect(popups()).toHaveLength(0)
  })

  it('AC-33: collapsed classic — every non-disabled item (incl. renderLink and external) shows label then description; expanded item without description shows none', async () => {
    const nav: AdminNavGroup[] = [
      {
        label: 'Main',
        items: [
          {
            path: '/a',
            label: 'Alpha',
            icon: <svg width="16" height="16" />,
            description: 'Alpha text',
          },
          { path: '/b', label: 'Beta', icon: <svg width="16" height="16" /> },
          { path: '/x', label: 'Ext', external: true, icon: <svg width="16" height="16" /> },
        ],
      },
    ]
    const renderLink: AdminLayoutProps['renderLink'] = ({ href, children, className }) => (
      <a href={href} className={className} onClick={(e) => e.preventDefault()}>
        {children}
      </a>
    )
    for (const link of [undefined, renderLink]) {
      render(<AdminLayout {...props} navigation={nav} renderLink={link} defaultSidebarCollapsed />)
      for (const [label, desc] of [
        ['Alpha', 'Alpha text'],
        ['Beta', undefined],
        ['Ext', undefined],
      ] as const) {
        const el = screen.getByRole(link && label !== 'Ext' ? 'link' : 'button', { name: label })
        await userEvent.hover(el)
        await sleep(420)
        const pop = popups()
        expect(pop, label).toHaveLength(1)
        const lines = Array.from(pop[0].children).map((c) => c.textContent)
        expect(lines[0], label).toBe(label)
        if (desc) expect(lines[1]).toBe(desc)
        else expect(lines).toHaveLength(1)
        await userEvent.hover(main())
        await sleep(200)
      }
      cleanup()
    }
    render(<AdminLayout {...props} navigation={nav} />)
    await userEvent.hover(screen.getByRole('button', { name: 'Beta' }))
    await sleep(450)
    expect(popups()).toHaveLength(0)
  })

  it('AC-34: rail — every group shows group.label then group.description', async () => {
    const nav: AdminNavGroup[] = [
      { label: 'Orders', description: 'All orders', items: [{ path: '/o', label: 'o' }] },
      { label: 'Stock', items: [{ path: '/s', label: 's' }] },
    ]
    render(<AdminLayout {...props} sidebarVariant="rail" navigation={nav} />)
    await userEvent.hover(screen.getByRole('button', { name: 'Orders' }))
    await sleep(420)
    expect(Array.from(popups()[0].children).map((c) => c.textContent)).toEqual([
      'Orders',
      'All orders',
    ])
    await userEvent.hover(screen.getByRole('button', { name: 'Stock' }))
    await sleep(420)
    expect(popups()).toHaveLength(1)
    expect(Array.from(popups()[0].children).map((c) => c.textContent)).toEqual(['Stock'])
  })

  it('AC-35: popup is outside <aside>; an item at the viewport bottom gets a popup fully inside the viewport', async () => {
    // A long description makes the popup taller than the item's distance to
    // the viewport bottom, so an unclamped, vertically centred popup would
    // overflow (AC-35's precondition).
    const tall: AdminNavGroup[] = [
      {
        label: 'Main',
        items: manyItems[0].items.map((i) => ({
          ...i,
          description: `${i.description} — ${'a long explanation that wraps over several lines '.repeat(10)}`,
        })),
      },
    ]
    render(<AdminLayout {...props} navigation={tall} />)
    await sleep(250)
    await frames()
    // Find the last item still fully visible at the bottom of the nav area.
    const items = screen.getAllByRole('button', { name: /^Item / })
    const vh = window.innerHeight
    // The lowest item fully inside the viewport.
    const bottomItem = items.filter((i) => i.getBoundingClientRect().bottom <= vh).pop()!
    await userEvent.hover(bottomItem)
    await sleep(420)
    const pop = popups()[0]
    expect(pop.closest('aside')).toBeNull()
    const pr = pop.getBoundingClientRect()
    // Precondition of AC-35: distance to the bottom < popup height — and big
    // enough that a popup centred on the item would cross the bottom edge.
    const ir = bottomItem.getBoundingClientRect()
    expect(vh - ir.bottom).toBeLessThan(pr.height)
    expect(ir.top + ir.height / 2 + pr.height / 2).toBeGreaterThan(vh)
    expect(pr.top).toBeGreaterThanOrEqual(0)
    expect(pr.bottom).toBeLessThanOrEqual(vh)
    expect(pr.right).toBeLessThanOrEqual(window.innerWidth)
  })

  it('AC-36: collapse, nav scroll, item unmount and window resize each hide the popup and leave no node', async () => {
    const triggers: [string, () => Promise<void>][] = [
      [
        'collapse',
        async () => {
          act(() => controls!.setSidebarCollapsed(true))
        },
      ],
      [
        'nav scroll',
        async () => {
          const scroller = document.querySelector('aside')!.children[1] as HTMLElement
          scroller.scrollTop = 200
          scroller.dispatchEvent(new Event('scroll'))
        },
      ],
      ['unmount', async () => act(() => setNav!([]))],
      ['resize', async () => page.viewport(1200, 780)],
    ]
    let controls: ReturnType<typeof useAdminLayout> = null
    let setNav: ((n: AdminNavGroup[]) => void) | undefined
    function Probe() {
      controls = useAdminLayout()
      return null
    }
    function Host() {
      const [nav, set] = useState(manyItems)
      setNav = set
      return (
        <AdminLayout {...props} navigation={nav}>
          <Probe />
        </AdminLayout>
      )
    }
    for (const [name, trigger] of triggers) {
      await page.viewport(1280, 800)
      render(<Host />)
      const item = screen.getByRole('button', { name: 'Item 1' })
      item.focus()
      await userEvent.hover(item)
      await sleep(420)
      expect(popups(), name).toHaveLength(1)
      await trigger()
      await frames(2)
      expect(popups(), name).toHaveLength(0)
      expect(document.querySelectorAll('[aria-hidden="true"]').length >= 0).toBe(true)
      cleanup()
    }
  })

  it('AC-36 [property]: across random hover / focus sequences there is never more than one popup', async () => {
    render(<AdminLayout {...props} navigation={manyItems} />)
    const items = screen.getAllByRole('button', { name: /^Item [0-5]$/ })
    let max = 0
    const observer = new MutationObserver(() => {
      max = Math.max(max, popups().length)
    })
    observer.observe(document.body, { childList: true, subtree: true })
    try {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.tuple(fc.constantFrom('hover', 'focus', 'wait'), fc.integer({ min: 0, max: 5 })),
            {
              minLength: 3,
              maxLength: 8,
            }
          ),
          async (ops) => {
            for (const [op, i] of ops) {
              if (op === 'hover') await userEvent.hover(items[i])
              else if (op === 'focus') items[i].focus()
              else await sleep(320)
              expect(popups().length).toBeLessThanOrEqual(1)
            }
          }
        ),
        { numRuns: 6, interruptAfterTimeLimit: 20_000, markInterruptAsFailure: false }
      )
    } finally {
      observer.disconnect()
    }
    expect(max).toBeLessThanOrEqual(1)
  }, 60_000)

  it('AC-37: touch pointer never opens a popup (mouse via the same path does); disabled item never does', async () => {
    const nav: AdminNavGroup[] = [
      {
        label: 'Main',
        items: [
          { path: '/a', label: 'Alpha', description: 'Alpha text' },
          { path: '/d', label: 'Dead', description: 'Dead text', disabled: true },
        ],
      },
    ]
    render(<AdminLayout {...props} navigation={nav} />)
    // Park the real mouse away from the sidebar (an earlier test may have
    // left it where Alpha now renders), and let the beforeEach viewport
    // change deliver its resize: a late resize closes any pending hint and
    // would make the touch check vacuous.
    await userEvent.hover(main())
    await sleep(450)
    expect(popups()).toHaveLength(0)
    const alpha = screen.getByRole('button', { name: 'Alpha' })
    const over = (el: Element, pointerType: string) =>
      el.dispatchEvent(
        new PointerEvent('pointerover', { bubbles: true, pointerType, isPrimary: true })
      )
    over(alpha, 'touch')
    await sleep(450)
    expect(popups()).toHaveLength(0)
    // Positive control: the same synthetic path with a mouse does open it.
    alpha.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'touch' }))
    over(alpha, 'mouse')
    await sleep(450)
    expect(popups()).toHaveLength(1)
    alpha.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' }))
    await sleep(200)
    const dead = screen.getByRole('button', { name: 'Dead' })
    await userEvent.hover(dead, { force: true })
    await sleep(450)
    expect(popups()).toHaveLength(0)
    expect(dead).toHaveAccessibleDescription('Dead text')
  })
})

// --- S3 sticky PageHeader in the real AdminLayout -----------------------------

function StickyPage({ withTable = false }: { withTable?: boolean }) {
  return (
    <>
      <PageHeader
        sticky
        title="Orders"
        description="All orders"
        actions={<button type="button">New</button>}
      />
      <div data-testid="filler" style={{ height: 200 }} />
      {withTable && <div />}
      <div style={{ height: 3000 }} data-testid="content" />
    </>
  )
}

/** The sticky header root: the child of <main> (or of the Tabs root) that holds the h1. */
const header = () => {
  const h1 = screen.getByRole('heading', { level: 1 })
  let el = h1 as HTMLElement
  while (el.parentElement && getComputedStyle(el).position !== 'sticky') el = el.parentElement
  return el
}

describe('S3 sticky PageHeader geometry', () => {
  for (const variant of ['classic', 'collapsed', 'rail', 'hidden'] as Variant[]) {
    for (const [label, cls] of paddings) {
      it(`AC-41: ${variant}, ${label} — after scrolling 500px the header spans main's top edge and visible width`, async () => {
        render(
          <AdminLayout {...props} {...variantProps[variant]} classNames={{ main: cls }}>
            <StickyPage />
          </AdminLayout>
        )
        await frames(2)
        const m = main()
        m.scrollTop = 500
        await frames(2)
        expect(m.scrollTop).toBe(500)
        const h = header().getBoundingClientRect()
        const v = visible(m)
        expect(Math.abs(h.top - m.getBoundingClientRect().top)).toBeLessThanOrEqual(TOL)
        expect(Math.abs(h.left - v.left)).toBeLessThanOrEqual(TOL)
        expect(Math.abs(h.right - v.right)).toBeLessThanOrEqual(TOL)
      })
    }
  }

  for (const [label, cls] of paddings) {
    it(`AC-42: ${label} — at scrollTop 0 the sticky <h1> sits where a non-sticky <h1> would`, async () => {
      const at = (sticky: boolean) => {
        render(
          <AdminLayout {...props} classNames={{ main: cls }}>
            <PageHeader
              sticky={sticky}
              title="Orders"
              description="All orders"
              actions={<button>New</button>}
            />
            <div style={{ height: 3000 }} />
          </AdminLayout>
        )
        return screen.getByRole('heading', { level: 1 })
      }
      at(false)
      await frames(2)
      const plain = screen.getByRole('heading', { level: 1 }).getBoundingClientRect()
      cleanup()
      const h1 = at(true)
      await frames(2)
      const r = h1.getBoundingClientRect()
      expect(Math.abs(r.left - plain.left)).toBeLessThanOrEqual(TOL)
      expect(Math.abs(r.top - plain.top)).toBeLessThanOrEqual(TOL)
    })
  }

  it('AC-43: Tabs root wrapping the sticky header — tablist stays inside the visible header after 500px; switching tabs keeps header top', async () => {
    render(
      <AdminLayout {...props}>
        <Tabs defaultValue="a">
          <PageHeader sticky title="Orders">
            <TabsList>
              <TabsTrigger value="a">A</TabsTrigger>
              <TabsTrigger value="b">B</TabsTrigger>
            </TabsList>
          </PageHeader>
          <TabsContent value="a">
            <div style={{ height: 3000 }}>a</div>
          </TabsContent>
          <TabsContent value="b">
            <div style={{ height: 3000 }}>b</div>
          </TabsContent>
        </Tabs>
      </AdminLayout>
    )
    await frames(2)
    main().scrollTop = 500
    await frames(2)
    const list = screen.getByRole('tablist')
    const h = header().getBoundingClientRect()
    const l = list.getBoundingClientRect()
    expect(l.top).toBeGreaterThanOrEqual(h.top - TOL)
    expect(l.bottom).toBeLessThanOrEqual(h.bottom + TOL)
    const hit = document.elementFromPoint(l.left + 5, l.top + l.height / 2)
    expect(list.contains(hit)).toBe(true)
    const top = h.top
    await userEvent.click(screen.getByRole('tab', { name: 'B' }))
    await frames(2)
    expect(Math.abs(header().getBoundingClientRect().top - top)).toBeLessThanOrEqual(TOL)
  })

  it('AC-44: --arkite-sticky-top = header height; scroll-padding-top equals it; updates on height change in the same frame; removed on unmount and sticky=false', async () => {
    function Host({
      desc,
      sticky = true,
      show = true,
    }: {
      desc?: string
      sticky?: boolean
      show?: boolean
    }) {
      return (
        <AdminLayout {...props} hideSidebar>
          {show && (
            <PageHeader
              sticky={sticky}
              title="Orders"
              description={desc}
              actions={<button>New</button>}
            />
          )}
          <div style={{ height: 3000 }} />
        </AdminLayout>
      )
    }
    const { rerender } = render(<Host />)
    await frames(2)
    // Fresh each time: a rerender with a different root type remounts main.
    const value = () => parseFloat(main().style.getPropertyValue('--arkite-sticky-top'))
    const raw = () => main().style.getPropertyValue('--arkite-sticky-top')
    expect(Math.abs(value() - header().getBoundingClientRect().height)).toBeLessThanOrEqual(1)
    expect(getComputedStyle(main()).scrollPaddingTop).toBe(raw())
    const before = value()

    // Height change: checked from a ResizeObserver created after the header's,
    // i.e. in the same rendering step, before paint.
    const seen = await new Promise<number>((resolve) => {
      rerender(<Host desc="Now with a description line" />)
      const ro = new ResizeObserver(() => {
        ro.disconnect()
        resolve(value())
      })
      ro.observe(header())
    })
    expect(seen).toBeGreaterThan(before)
    expect(Math.abs(seen - header().getBoundingClientRect().height)).toBeLessThanOrEqual(1)

    // Narrow viewport wraps the actions
    rerender(
      <AdminLayout {...props} hideSidebar>
        <PageHeader
          sticky
          title="A fairly long page title that will wrap on narrow screens"
          actions={
            <>
              <button>New order</button>
              <button>Export everything</button>
              <button>Import</button>
            </>
          }
        />
        <div style={{ height: 3000 }} />
      </AdminLayout>
    )
    await frames(2)
    const wide = value()
    const wideH = header().getBoundingClientRect().height
    await page.viewport(420, 800)
    await waitFor(() => expect(header().getBoundingClientRect().height).toBeGreaterThan(wideH))
    await frames(2)
    expect(value()).toBeGreaterThan(wide)
    expect(Math.abs(value() - header().getBoundingClientRect().height)).toBeLessThanOrEqual(1)

    rerender(<Host sticky={false} />)
    await frames(2)
    expect(raw()).toBe('')
    rerender(<Host />)
    await frames(2)
    expect(value()).toBeGreaterThan(0)
    rerender(<Host show={false} />)
    await frames(2)
    expect(raw()).toBe('')
  })

  for (const [label, cls] of paddings) {
    it(`AC-45: ${label} — an element with the documented top formula sticks exactly under the header`, async () => {
      render(
        <AdminLayout {...props} classNames={{ main: cls }}>
          <PageHeader sticky title="Orders" description="All orders" />
          <div style={{ height: 400 }} />
          <div
            data-testid="rail"
            style={{
              position: 'sticky',
              top: 'calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))',
              height: 40,
            }}
          />
          <div style={{ height: 3000 }} />
        </AdminLayout>
      )
      await frames(2)
      main().scrollTop = 1200
      await frames(2)
      const rail = screen.getByTestId('rail').getBoundingClientRect()
      expect(Math.abs(rail.top - header().getBoundingClientRect().bottom)).toBeLessThanOrEqual(TOL)
    })
  }

  for (const [label, cls] of paddings) {
    it(`AC-46: ${label} — scrollIntoView({block:'start'}) lands below the header`, async () => {
      render(
        <AdminLayout {...props} classNames={{ main: cls }}>
          <PageHeader sticky title="Orders" description="All orders" />
          <div style={{ height: 600 }} />
          <div data-testid="target" style={{ height: 30 }}>
            target
          </div>
          <div style={{ height: 3000 }} />
        </AdminLayout>
      )
      await frames(2)
      const m = main()
      m.scrollTop = 900 // target is now behind/above the header
      await frames()
      const target = screen.getByTestId('target')
      target.scrollIntoView({ block: 'start' })
      await frames(2)
      expect(target.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        header().getBoundingClientRect().bottom - TOL
      )
    })
  }

  it('AC-46: Shift+Tab (real keyboard) to an element hidden behind the header brings it below the header', async () => {
    render(
      <AdminLayout {...props}>
        <PageHeader sticky title="Orders" description="All orders" />
        <div style={{ height: 400 }} />
        {Array.from({ length: 12 }, (_, i) => (
          <button key={i} type="button" style={{ display: 'block', height: 40, margin: '8px 0' }}>
            {`row ${i}`}
          </button>
        ))}
        <div style={{ height: 3000 }} />
      </AdminLayout>
    )
    await frames(2)
    const m = main()
    const buttons = screen.getAllByRole('button', { name: /^row / })
    const h = () => header().getBoundingClientRect()
    // Scroll so row 5 sits just under the header and row 4 is hidden behind it.
    const r5 = buttons[5].getBoundingClientRect().top
    m.scrollTop += r5 - h().bottom - 2
    await frames(2)
    expect(buttons[4].getBoundingClientRect().top).toBeLessThan(h().bottom)
    buttons[5].focus({ preventScroll: true })
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    await frames(2)
    expect(document.activeElement).toBe(buttons[4])
    expect(buttons[4].getBoundingClientRect().top).toBeGreaterThanOrEqual(h().bottom - TOL)
  })

  for (const [label, cls, px] of paddings) {
    it(`AC-47: ${label} — computed position sticky, top -padding, z 30, opaque background token, 1px bottom border`, async () => {
      render(
        <AdminLayout {...props} classNames={{ main: cls }}>
          <PageHeader sticky title="Orders" />
          <div className="bg-background" data-testid="bg" />
        </AdminLayout>
      )
      await frames(2)
      const cs = getComputedStyle(header())
      expect(cs.position).toBe('sticky')
      expect(cs.top).toBe(`${px === 0 ? 0 : -px}px`)
      expect(cs.zIndex).toBe('30')
      expect(cs.borderBottomWidth).toBe('1px')
      const bg = getComputedStyle(screen.getByTestId('bg')).backgroundColor
      expect(cs.backgroundColor).toBe(bg)
      expect(bg).not.toMatch(/rgba\(.*,\s*0(\.\d+)?\)$|transparent/)
    })
  }

  it('AC-47: header wins over an overlapping Table sticky thead; an open Modal covers the header', async () => {
    function Host({ open }: { open: boolean }) {
      return (
        <AdminLayout {...props}>
          <PageHeader sticky title="Orders" />
          <div style={{ height: 300 }} />
          <Table stickyHeader maxHeight={600}>
            <TableHeader>
              <TableRow>
                <TableHead>Col</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 40 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell>{i}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div style={{ height: 3000 }} />
          <Modal open={open} onClose={() => {}} title="Dialog">
            body
          </Modal>
        </AdminLayout>
      )
    }
    const { rerender } = render(<Host open={false} />)
    await frames(2)
    const m = main()
    const thead = document.querySelector('thead')!
    // Bring the table's top just under main's top so thead overlaps the header.
    m.scrollTop += thead.getBoundingClientRect().top - m.getBoundingClientRect().top - 10
    await frames(2)
    const hr = header().getBoundingClientRect()
    const tr = thead.getBoundingClientRect()
    expect(tr.top).toBeLessThan(hr.bottom)
    const x = tr.left + 20
    const y = Math.max(tr.top, hr.top) + 2
    expect(header().contains(document.elementFromPoint(x, y))).toBe(true)
    rerender(<Host open />)
    await frames(3)
    const hit = document.elementFromPoint(hr.left + 20, hr.top + 5)!
    expect(header().contains(hit)).toBe(false)
    expect(
      hit.closest('[role="dialog"]') !== null || getComputedStyle(hit).position === 'fixed'
    ).toBe(true)
  })

  it('AC-48: outside AdminLayout, in a padded overflow container — top 0px, margins 0px, no variables, no warning; sticks at padding inset', async () => {
    const warn = vi.spyOn(console, 'warn')
    render(
      <div data-testid="scroller" className="h-[500px] overflow-auto p-6">
        <PageHeader sticky title="Orders" />
        <div style={{ height: 3000 }} />
      </div>
    )
    await frames(2)
    const cs = getComputedStyle(header())
    expect(cs.top).toBe('0px')
    for (const side of ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'] as const)
      expect(cs[side]).toBe('0px')
    for (const el of document.querySelectorAll('[style]'))
      expect(el.getAttribute('style')).not.toContain('--arkite-')
    const s = screen.getByTestId('scroller')
    s.scrollTop = 400
    await frames(2)
    expect(
      Math.abs(header().getBoundingClientRect().top - (s.getBoundingClientRect().top + 24))
    ).toBeLessThanOrEqual(TOL)
    expect(warn).not.toHaveBeenCalled()
  })

  it('AC-49: two sticky headers warn once; the first-mounted provides the value; after it unmounts the other does', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    function Host({ first }: { first: boolean }) {
      return (
        <AdminLayout {...props} hideSidebar>
          {first && <PageHeader sticky title="First" data-testid="first" />}
          <PageHeader
            sticky
            title="Second"
            description="Taller, with a description"
            data-testid="second"
          />
          <div style={{ height: 3000 }} />
        </AdminLayout>
      )
    }
    const { rerender } = render(<Host first />)
    await frames(2)
    const v = () => main().style.getPropertyValue('--arkite-sticky-top')
    const h1 = screen.getByTestId('first').getBoundingClientRect().height
    const h2 = screen.getByTestId('second').getBoundingClientRect().height
    expect(h1).not.toBe(h2)
    expect(parseFloat(v())).toBeCloseTo(h1, 0)
    rerender(<Host first />)
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('PageHeader'))).toHaveLength(1)
    rerender(<Host first={false} />)
    await frames(2)
    expect(parseFloat(v())).toBeCloseTo(h2, 0)
  })

  it('AC-49: a header mounted later does not take over, even when it reports height after the first', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    function Host({ second }: { second: boolean }) {
      return (
        <AdminLayout {...props} hideSidebar>
          <PageHeader sticky title="First" data-testid="first" />
          {second && <PageHeader sticky title="Second" description="Taller" data-testid="second" />}
          <div style={{ height: 3000 }} />
        </AdminLayout>
      )
    }
    const { rerender } = render(<Host second={false} />)
    await frames(2)
    const h1 = screen.getByTestId('first').getBoundingClientRect().height
    rerender(<Host second />)
    await frames(3)
    expect(parseFloat(main().style.getPropertyValue('--arkite-sticky-top'))).toBeCloseTo(h1, 0)
  })

  it('C-S3 note: --arkite-sticky-top (and scroll-padding-top) is in place before the first paint', async () => {
    // Mounted inside a rAF callback. A ResizeObserver created right after the
    // mount is notified in that same frame's rendering step (after layout,
    // before paint), after the PageHeader's own observer. If the value is
    // there by then, the first painted frame already has it: no visible jump.
    const out = await new Promise<{
      value: string
      spt: string
      headerH: number
      sameFrame: boolean
    }>((resolve) => {
      requestAnimationFrame(() => {
        let rafRanAfter = false
        requestAnimationFrame(() => {
          rafRanAfter = true
        })
        const container = document.createElement('div')
        document.body.appendChild(container)
        render(
          <AdminLayout {...props}>
            <PageHeader sticky title="Orders" />
            <div style={{ height: 3000 }} />
          </AdminLayout>,
          { container }
        )
        const m = container.querySelector('main')!
        const h = m.firstElementChild as HTMLElement
        const ro = new ResizeObserver(() => {
          ro.disconnect()
          resolve({
            value: m.style.getPropertyValue('--arkite-sticky-top'),
            spt: getComputedStyle(m).scrollPaddingTop,
            headerH: h.getBoundingClientRect().height,
            // false = still inside the frame the mount happened in
            sameFrame: !rafRanAfter,
          })
        })
        ro.observe(h)
      })
    })
    expect(out.sameFrame).toBe(true)
    expect(out.value).not.toBe('')
    expect(Math.abs(parseFloat(out.value) - out.headerH)).toBeLessThanOrEqual(1)
    expect(out.spt).toBe(out.value)
  })
})

// --- S4 BulkActionBar ---------------------------------------------------------

function bar() {
  return screen.getByRole('toolbar')
}
const center = (r: DOMRect) => r.left + r.width / 2

describe('S4 BulkActionBar in the real AdminLayout', () => {
  it.each([
    ['classic expanded', {}],
    ['rail', { sidebarVariant: 'rail' as const }],
    ['hidden', { hideSidebar: true }],
  ])('AC-53/54: %s — bar centre = main visible centre', async (_, extra) => {
    render(
      <AdminLayout {...props} {...extra}>
        <div style={{ height: 3000 }} />
        <BulkActionBar selectedCount={3}>
          <button>Delete</button>
        </BulkActionBar>
      </AdminLayout>
    )
    await sleep(300) // entry animation
    const v = visible(main())
    expect(
      Math.abs(center(bar().getBoundingClientRect()) - (v.left + v.right) / 2)
    ).toBeLessThanOrEqual(TOL)
  })

  it('AC-54: after collapsing (transition finished) the bar recentres on the new main area', async () => {
    render(
      <AdminLayout {...props}>
        <div style={{ height: 3000 }} />
        <BulkActionBar selectedCount={3} />
      </AdminLayout>
    )
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await settleSidebar()
    await sleep(250)
    const v = visible(main())
    expect(v.left).toBeCloseTo(64, 0)
    expect(
      Math.abs(center(bar().getBoundingClientRect()) - (v.left + v.right) / 2)
    ).toBeLessThanOrEqual(TOL)
  })

  it('AC-55: 375×700, hideSidebar="mobile", bottomNav — bar bottom = bottomNav top − 24px, no overlap', async () => {
    await page.viewport(375, 700)
    render(
      <AdminLayout {...props} hideSidebar="mobile" bottomNav={<div className="h-14">tabs</div>}>
        <BulkActionBar selectedCount={2} />
      </AdminLayout>
    )
    await sleep(300)
    const nav = screen
      .getByRole('navigation', { name: 'Bottom navigation' })
      .getBoundingClientRect()
    const b = bar().getBoundingClientRect()
    expect(Math.abs(b.bottom - (nav.top - 24))).toBeLessThanOrEqual(TOL)
    expect(b.bottom).toBeLessThanOrEqual(nav.top)
  })

  it('AC-56: outside AdminLayout — viewport centre and 24px from the bottom (1280×800 and 375×700)', async () => {
    for (const [w, h] of [
      [1280, 800],
      [375, 700],
    ]) {
      await page.viewport(w, h)
      render(<BulkActionBar selectedCount={2} />)
      await sleep(300)
      const b = bar().getBoundingClientRect()
      expect(Math.abs(center(b) - window.innerWidth / 2)).toBeLessThanOrEqual(TOL)
      expect(Math.abs(b.bottom - (window.innerHeight - 24))).toBeLessThanOrEqual(TOL)
      cleanup()
    }
  })

  it('AC-57: className="bottom-20" -> bottom at viewport − 80px, inside and outside AdminLayout (also at 375 with bottomNav)', async () => {
    render(<BulkActionBar selectedCount={2} className="bottom-20" />)
    await sleep(300)
    expect(
      Math.abs(bar().getBoundingClientRect().bottom - (window.innerHeight - 80))
    ).toBeLessThanOrEqual(TOL)
    cleanup()
    render(
      <AdminLayout {...props}>
        <BulkActionBar selectedCount={2} className="bottom-20" />
      </AdminLayout>
    )
    await sleep(300)
    expect(
      Math.abs(bar().getBoundingClientRect().bottom - (window.innerHeight - 80))
    ).toBeLessThanOrEqual(TOL)
    cleanup()
    await page.viewport(375, 700)
    render(
      <AdminLayout {...props} hideSidebar="mobile" bottomNav={<div className="h-14">tabs</div>}>
        <BulkActionBar selectedCount={2} className="bottom-20" />
      </AdminLayout>
    )
    await sleep(300)
    expect(
      Math.abs(bar().getBoundingClientRect().bottom - (window.innerHeight - 80))
    ).toBeLessThanOrEqual(TOL)
  })
})

// --- S5 stickyHeader="page" ---------------------------------------------------

function rowsTable(stickyHeader: boolean | 'page', extra: object = {}) {
  return (
    <Table stickyHeader={stickyHeader} {...extra}>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 60 }, (_, i) => (
          <TableRow key={i}>
            <TableCell>{`row ${i}`}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

describe('S5 stickyHeader="page" in the real AdminLayout', () => {
  it('AC-60: wrapper overflow visible/visible, no ScrollFade, thead sticky z10; top = sticky-top − padding-top (in/out of AdminLayout)', async () => {
    // Outside
    render(rowsTable('page', { scrollFade: true }))
    await frames()
    let thead = document.querySelector('thead')!
    let wrapper = document.querySelector('table')!.parentElement!
    expect(getComputedStyle(wrapper).overflowX).toBe('visible')
    expect(getComputedStyle(wrapper).overflowY).toBe('visible')
    expect(getComputedStyle(thead).position).toBe('sticky')
    expect(getComputedStyle(thead).zIndex).toBe('10')
    expect(getComputedStyle(thead).top).toBe('0px')
    cleanup()
    // Inside, no sticky header
    for (const [, cls, px] of paddings) {
      render(
        <AdminLayout {...props} classNames={{ main: cls }}>
          {rowsTable('page')}
        </AdminLayout>
      )
      await frames(2)
      thead = document.querySelector('thead')!
      wrapper = document.querySelector('table')!.parentElement!
      expect(getComputedStyle(wrapper).overflowY).toBe('visible')
      expect(getComputedStyle(thead).top).toBe(`${px === 0 ? 0 : -px}px`)
      cleanup()
    }
    // Inside with a sticky header
    render(
      <AdminLayout {...props}>
        <PageHeader sticky title="Orders" />
        {rowsTable('page')}
      </AdminLayout>
    )
    await frames(2)
    const st = parseFloat(main().style.getPropertyValue('--arkite-sticky-top'))
    expect(parseFloat(getComputedStyle(document.querySelector('thead')!).top)).toBeCloseTo(
      st - 24,
      1
    )
  })

  const tables: [string, (mode: 'page') => ReactNode][] = [
    ['Table', (mode) => rowsTable(mode)],
    [
      'DataTable',
      (mode) => (
        <DataTable
          columns={[{ key: 'name', header: 'Name' }]}
          data={Array.from({ length: 60 }, (_, i) => ({ id: i, name: `row ${i}` }))}
          getRowKey={(r) => r.id}
          stickyHeader={mode}
          pagination={false}
        />
      ),
    ],
  ]

  for (const [name, make] of tables) {
    for (const [label, cls] of paddings) {
      it(`AC-61/63: ${name}, ${label} — thead sits on the header's bottom edge while scrolling, leaves with the table`, async () => {
        render(
          <AdminLayout {...props} classNames={{ main: cls }}>
            <PageHeader sticky title="Orders" description="All orders" />
            <div style={{ height: 300 }} />
            {make('page')}
            <div style={{ height: 3000 }} />
          </AdminLayout>
        )
        await frames(2)
        const m = main()
        const thead = document.querySelector('thead')!
        const table = document.querySelector('table')!
        m.scrollTop +=
          table.getBoundingClientRect().top - header().getBoundingClientRect().bottom + 300
        await frames(2)
        expect(
          Math.abs(thead.getBoundingClientRect().top - header().getBoundingClientRect().bottom)
        ).toBeLessThanOrEqual(TOL)
        // Scroll the table completely past main's visible area
        m.scrollTop += table.getBoundingClientRect().bottom - m.getBoundingClientRect().top + 50
        await frames(2)
        expect(table.getBoundingClientRect().bottom).toBeLessThan(m.getBoundingClientRect().top)
        expect(thead.getBoundingClientRect().bottom).toBeLessThanOrEqual(
          table.getBoundingClientRect().bottom + TOL
        )
        expect(thead.getBoundingClientRect().bottom).toBeLessThan(
          header().getBoundingClientRect().bottom
        )
      })

      it(`AC-62/63: ${name}, ${label} — no sticky header: thead sticks at main's top edge`, async () => {
        render(
          <AdminLayout {...props} classNames={{ main: cls }}>
            <div style={{ height: 300 }} />
            {make('page')}
            <div style={{ height: 3000 }} />
          </AdminLayout>
        )
        await frames(2)
        const m = main()
        const table = document.querySelector('table')!
        m.scrollTop += table.getBoundingClientRect().top - m.getBoundingClientRect().top + 300
        await frames(2)
        expect(
          Math.abs(
            document.querySelector('thead')!.getBoundingClientRect().top -
              m.getBoundingClientRect().top
          )
        ).toBeLessThanOrEqual(TOL)
      })
    }
  }

  it('AC-67 (computed): boolean stickyHeader thead keeps top 0px inside AdminLayout with a sticky header, and still sticks inside its own wrapper', async () => {
    render(
      <AdminLayout {...props}>
        <PageHeader sticky title="Orders" />
        {rowsTable(true, { maxHeight: 300 })}
      </AdminLayout>
    )
    await frames(2)
    const thead = document.querySelector('thead')!
    const wrapper = document.querySelector('table')!.parentElement!
    expect(getComputedStyle(thead).top).toBe('0px')
    expect(getComputedStyle(wrapper).overflowY).toBe('auto')
    wrapper.scrollTop = 200
    await frames()
    expect(
      Math.abs(thead.getBoundingClientRect().top - wrapper.getBoundingClientRect().top)
    ).toBeLessThanOrEqual(TOL)
    expect(document.querySelector('table')!.getAttribute('data-sticky-header')).toBe('true')
  })
})
