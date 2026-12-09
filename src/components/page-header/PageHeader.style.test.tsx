import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useMemo, useRef, type ReactNode } from 'react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import {
  AdminLayoutStateContext,
  type AdminLayoutContextValue,
} from '../admin-layout/admin-layout-context'
import { __resetWarnings } from '../../utils/deprecate'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs'
import { PageHeader } from './PageHeader'

// Sticky geometry needs a real layout engine and the compiled stylesheet. The
// layout here is a stand-in for `AdminLayout`'s `<main>`: a padded scroll
// container that provides the layout context and writes the same variables
// AdminLayout does (layout-sticky-sidebar Design 3.3). The real AdminLayout
// is exercised once its provider lands (S1).

const PADDING = 24

/** A padded scroll container that implements the sticky-header registry. */
function TestMain({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement | null>(null)
  const value = useMemo<AdminLayoutContextValue>(() => {
    const active: Array<{ height: number | null }> = []
    const write = () => {
      const main = mainRef.current
      const height = active[0]?.height
      if (!main) return
      if (height == null) main.style.removeProperty('--arkite-sticky-top')
      else main.style.setProperty('--arkite-sticky-top', `${height}px`)
    }
    return {
      mainRef,
      sidebarCollapsed: false,
      setSidebarCollapsed: () => {},
      registerStickyHeader: () => {
        const entry: { height: number | null } = { height: null }
        active.push(entry)
        return {
          setHeight(px) {
            entry.height = px
            write()
          },
          unregister() {
            active.splice(active.indexOf(entry), 1)
            write()
          },
        }
      },
    }
  }, [])
  return (
    <AdminLayoutStateContext.Provider value={value}>
      <main
        ref={(node) => {
          mainRef.current = node
          if (!node) return
          for (const side of ['top', 'right', 'bottom', 'left'])
            node.style.setProperty(`--arkite-main-padding-${side}`, `${PADDING}px`)
        }}
        data-testid="main"
        className="h-[600px] w-[800px] scroll-pt-[var(--arkite-sticky-top,0px)] overflow-auto p-6"
      >
        {children}
      </main>
    </AdminLayoutStateContext.Provider>
  )
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))

/**
 * `ResizeObserver` delivers after the frame's `requestAnimationFrame`
 * callbacks, so a height reported by it is visible one frame later.
 */
async function afterResizeObservers() {
  await nextFrame()
  await nextFrame()
}

function arkiteVariablesIn(root: Element): string[] {
  const found: string[] = []
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const style = (el as HTMLElement).style
    for (let i = 0; i < style.length; i++)
      if (style[i].startsWith('--arkite-')) found.push(style[i])
  }
  return found
}

afterEach(() => {
  window.scrollTo(0, 0)
  __resetWarnings()
})

describe('PageHeader sticky inside a layout', () => {
  it('sticks to the top edge of the padded scroll container, spanning its width', async () => {
    render(
      <TestMain>
        <PageHeader sticky title="Users" data-testid="header" />
        <div style={{ height: 3000 }} />
      </TestMain>
    )
    const main = screen.getByTestId('main')
    const header = screen.getByTestId('header')
    main.scrollTop = 500
    await nextFrame()

    const mainRect = main.getBoundingClientRect()
    const rect = header.getBoundingClientRect()
    expect(Math.abs(rect.top - mainRect.top)).toBeLessThanOrEqual(1)
    expect(Math.abs(rect.left - mainRect.left)).toBeLessThanOrEqual(1)
    expect(Math.abs(rect.right - (mainRect.left + main.clientWidth))).toBeLessThanOrEqual(1)
  })

  it('keeps a tabs row passed as children inside the stuck header', async () => {
    const user = userEvent.setup()
    render(
      <TestMain>
        <Tabs defaultValue="a">
          <PageHeader sticky title="Users" data-testid="header">
            <TabsList>
              <TabsTrigger value="a">A</TabsTrigger>
              <TabsTrigger value="b">B</TabsTrigger>
            </TabsList>
          </PageHeader>
          <TabsContent value="a">
            <div style={{ height: 3000 }} />
          </TabsContent>
          <TabsContent value="b">
            <div style={{ height: 3000 }} />
          </TabsContent>
        </Tabs>
      </TestMain>
    )
    const main = screen.getByTestId('main')
    main.scrollTop = 500
    await nextFrame()
    const header = screen.getByTestId('header').getBoundingClientRect()
    const tablist = screen.getByRole('tablist').getBoundingClientRect()
    expect(tablist.top).toBeGreaterThanOrEqual(header.top - 1)
    expect(tablist.bottom).toBeLessThanOrEqual(header.bottom + 1)

    await user.click(screen.getByRole('tab', { name: 'B' }))
    expect(
      Math.abs(screen.getByTestId('header').getBoundingClientRect().top - header.top)
    ).toBeLessThanOrEqual(1)
  })

  it('places the title where a non-sticky header would, at scroll 0', () => {
    const { unmount } = render(
      <TestMain>
        <PageHeader title="Users" />
      </TestMain>
    )
    const plain = screen.getByRole('heading').getBoundingClientRect()
    unmount()
    render(
      <TestMain>
        <PageHeader sticky title="Users" />
      </TestMain>
    )
    const stuck = screen.getByRole('heading').getBoundingClientRect()
    expect(Math.abs(stuck.left - plain.left)).toBeLessThanOrEqual(1)
    expect(Math.abs(stuck.top - plain.top)).toBeLessThanOrEqual(1)
  })

  it('writes its border-box height to --arkite-sticky-top and follows height changes', async () => {
    const { rerender, unmount } = render(
      <TestMain>
        <PageHeader sticky title="Users" data-testid="header" />
      </TestMain>
    )
    const main = screen.getByTestId('main')
    const header = screen.getByTestId('header')
    const read = () => parseFloat(main.style.getPropertyValue('--arkite-sticky-top'))
    await afterResizeObservers()

    expect(Math.abs(read() - header.getBoundingClientRect().height)).toBeLessThanOrEqual(1)
    expect(getComputedStyle(main).scrollPaddingTop).toBe(
      main.style.getPropertyValue('--arkite-sticky-top')
    )

    rerender(
      <TestMain>
        <PageHeader sticky title="Users" description="Manage users." data-testid="header" />
      </TestMain>
    )
    await afterResizeObservers()
    expect(Math.abs(read() - header.getBoundingClientRect().height)).toBeLessThanOrEqual(1)

    rerender(
      <TestMain>
        <PageHeader title="Users" data-testid="header" />
      </TestMain>
    )
    expect(main.style.getPropertyValue('--arkite-sticky-top')).toBe('')
    unmount()
  })

  it('lets a sibling stick right below it via --arkite-sticky-top', async () => {
    render(
      <TestMain>
        <PageHeader sticky title="Users" data-testid="header" />
        <div style={{ height: 300 }} />
        <div
          data-testid="rail"
          style={{
            position: 'sticky',
            top: 'calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))',
          }}
        >
          rail
        </div>
        <div style={{ height: 3000 }} />
      </TestMain>
    )
    await afterResizeObservers()
    screen.getByTestId('main').scrollTop = 1000
    await nextFrame()
    const header = screen.getByTestId('header').getBoundingClientRect()
    const rail = screen.getByTestId('rail').getBoundingClientRect()
    expect(Math.abs(rail.top - header.bottom)).toBeLessThanOrEqual(1)
  })

  it('keeps scrollIntoView targets below the header', async () => {
    render(
      <TestMain>
        <PageHeader sticky title="Users" data-testid="header" />
        <div style={{ height: 800 }} />
        <button data-testid="target">target</button>
        <div style={{ height: 3000 }} />
      </TestMain>
    )
    await afterResizeObservers()
    screen.getByTestId('main').scrollTop = 1500
    await nextFrame()
    screen.getByTestId('target').scrollIntoView({ block: 'start' })
    await nextFrame()
    const header = screen.getByTestId('header').getBoundingClientRect()
    expect(screen.getByTestId('target').getBoundingClientRect().top).toBeGreaterThanOrEqual(
      header.bottom - 1
    )
  })

  it('computes as an opaque sticky layer with a 1px bottom border', () => {
    render(
      <TestMain>
        <PageHeader sticky title="Users" data-testid="header" />
      </TestMain>
    )
    const style = getComputedStyle(screen.getByTestId('header'))
    expect(style.position).toBe('sticky')
    expect(style.top).toBe(`-${PADDING}px`)
    expect(style.zIndex).toBe('30')
    expect(style.borderBottomWidth).toBe('1px')
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--color-background)'
    document.body.appendChild(probe)
    expect(style.backgroundColor).toBe(getComputedStyle(probe).backgroundColor)
    probe.remove()
    expect(style.backgroundColor).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
  })

  it('stays on top of a sticky table header it overlaps', async () => {
    render(
      <TestMain>
        <PageHeader sticky title="Users" data-testid="header" />
        <div data-testid="thead" className="bg-background sticky top-0 z-10 h-10">
          thead
        </div>
        <div style={{ height: 3000 }} />
      </TestMain>
    )
    screen.getByTestId('main').scrollTop = 500
    await nextFrame()
    const header = screen.getByTestId('header')
    const rect = header.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + 5, rect.bottom - 2)
    expect(header.contains(hit)).toBe(true)
  })
})

describe('PageHeader sticky outside a layout', () => {
  it('sticks at top 0 of its own scroll container with no margins and no variables', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <div data-testid="scroller" className="h-[400px] overflow-auto p-6">
        <PageHeader sticky title="Users" data-testid="header" />
        <div style={{ height: 3000 }} />
      </div>
    )
    const scroller = screen.getByTestId('scroller')
    const header = screen.getByTestId('header')
    const style = getComputedStyle(header)
    expect(style.top).toBe('0px')
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const)
      expect(style[`margin${side}`], side).toBe('0px')

    scroller.scrollTop = 500
    await nextFrame()
    // Plain CSS: `top: 0` sticks at the container's content edge, inside its padding.
    expect(
      Math.abs(header.getBoundingClientRect().top - (scroller.getBoundingClientRect().top + 24))
    ).toBeLessThanOrEqual(1)
    expect(arkiteVariablesIn(document.documentElement)).toEqual([])
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('sticks to the top of the window when the page scrolls', async () => {
    render(
      <div>
        <PageHeader sticky title="Users" data-testid="header" />
        <div style={{ height: 3000 }} />
      </div>
    )
    window.scrollTo(0, 500)
    await nextFrame()
    expect(Math.abs(screen.getByTestId('header').getBoundingClientRect().top)).toBeLessThanOrEqual(
      1
    )
    expect(arkiteVariablesIn(document.documentElement)).toEqual([])
  })
})
