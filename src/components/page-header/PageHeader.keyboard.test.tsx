import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useMemo, useRef, type ReactNode } from 'react'
import { describe, it, expect } from 'vitest'
import {
  AdminLayoutStateContext,
  type AdminLayoutContextValue,
} from '../admin-layout/admin-layout-context'
import { PageHeader } from './PageHeader'

// Shift+Tab back up a scrolled page must not hide the focused control behind
// the sticky header. The scroll container reserves the header's height with
// `scroll-padding-top: var(--arkite-sticky-top)`. Without a stylesheet here,
// the stand-in main and the header set the few properties that matter inline.
// In jsdom (unit) there is no layout, so the geometry check only binds in
// `keyboard-browser`.

const HEADER_HEIGHT = 80

function TestMain({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement | null>(null)
  const value = useMemo<AdminLayoutContextValue>(
    () => ({
      mainRef,
      sidebarCollapsed: false,
      setSidebarCollapsed: () => {},
      registerStickyHeader: () => ({
        setHeight(px) {
          mainRef.current?.style.setProperty('--arkite-sticky-top', `${px}px`)
        },
        unregister() {
          mainRef.current?.style.removeProperty('--arkite-sticky-top')
        },
      }),
    }),
    []
  )
  return (
    <AdminLayoutStateContext.Provider value={value}>
      <main
        ref={mainRef}
        data-testid="main"
        style={{
          height: 400,
          overflow: 'auto',
          scrollPaddingTop: 'var(--arkite-sticky-top, 0px)',
        }}
      >
        {children}
      </main>
    </AdminLayoutStateContext.Provider>
  )
}

describe('PageHeader sticky — focus is not hidden', () => {
  it('Shift+Tab to a control scrolled under the header lands it below the header', async () => {
    const user = userEvent.setup()
    render(
      <TestMain>
        <PageHeader
          sticky
          title="Users"
          data-testid="header"
          style={{
            position: 'sticky',
            top: 0,
            height: HEADER_HEIGHT,
            background: 'white',
            zIndex: 30,
          }}
        />
        <button>first</button>
        <div style={{ height: 600 }} />
        <button>second</button>
        <div style={{ height: 3000 }} />
      </TestMain>
    )
    // The header's height reaches main through `ResizeObserver`, one frame on.
    for (let i = 0; i < 2; i++) await new Promise((resolve) => requestAnimationFrame(resolve))
    screen.getByRole('button', { name: 'second' }).focus()
    const main = screen.getByTestId('main')
    // Scroll so `first` sits under the header but is still within the scrollport.
    const firstTop = screen.getByRole('button', { name: 'first' }).getBoundingClientRect().top
    main.scrollTop += firstTop - main.getBoundingClientRect().top - 20
    await user.tab({ shift: true })

    const first = screen.getByRole('button', { name: 'first' })
    expect(first).toHaveFocus()
    if (navigator.userAgent.includes('jsdom')) return
    const header = screen.getByTestId('header').getBoundingClientRect()
    expect(first.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.bottom - 1)
  })
})
