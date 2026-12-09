import { render, screen, waitFor } from '@testing-library/react'
import { page } from 'vitest/browser'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from './AdminLayout'
import { BulkActionBar } from '../bulk-action-bar/BulkActionBar'

// layout-sticky-sidebar Design 3.4 revision 4, R14: the insets follow main's
// visible area, which leaves out a space-taking vertical scrollbar.
//
// Playwright launches headless Chromium with `--hide-scrollbars`, so the
// regular `style-browser` instance has no such scrollbar and cannot see the
// difference (Verify round-01 FIX-2). `*.scrollbar.style.test.tsx` files run
// in a second `style-browser` instance launched without that flag
// (vitest.config.ts). A styled `::-webkit-scrollbar` then takes 15px on every
// platform — macOS included, whose own scrollbars overlay — like the classic
// scrollbars of Windows and Linux desktops. CSS alone does not do it under
// `--hide-scrollbars`, and neither does CDP `Emulation.setScrollbarsHidden`.

const props: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation: [{ label: 'Main', items: [{ path: '/dashboard', label: 'Dashboard' }] }],
  onNavigate: vi.fn(),
  hideToast: true,
  children: <div>Page</div>,
}

const SCROLLBAR = 15

beforeEach(async () => {
  await page.viewport(1280, 800)
  const style = document.createElement('style')
  style.textContent = `main::-webkit-scrollbar{width:${SCROLLBAR}px;background:#ddd}main::-webkit-scrollbar-thumb{background:#888}`
  document.head.appendChild(style)
  onTestFinished(() => style.remove())
})

afterEach(async () => {
  await page.viewport(1280, 800)
})

const insetRight = (root: HTMLElement) => root.style.getPropertyValue('--arkite-layout-inset-right')

describe('AdminLayout insets with a space-taking scrollbar on main', () => {
  it.each([
    ['classic', {}],
    ['rail', { sidebarVariant: 'rail' as const }],
    ['hidden sidebar', { hideSidebar: true }],
  ])(
    '%s: right inset = scrollbar width; BulkActionBar centred on the visible area (AC-16, AC-53)',
    async (_, extra) => {
      const { container } = render(
        <AdminLayout {...props} {...extra}>
          <div style={{ height: 3000 }} />
          <BulkActionBar selectedCount={3} />
        </AdminLayout>
      )
      const root = container.firstElementChild as HTMLElement
      const main = screen.getByRole('main')
      // Precondition: the scrollbar really takes space, or this proves nothing.
      expect(main.offsetWidth - main.clientWidth - main.clientLeft * 2).toBe(SCROLLBAR)
      const visibleLeft = main.getBoundingClientRect().left + main.clientLeft
      await waitFor(() => {
        expect(root.style.getPropertyValue('--arkite-layout-inset-left')).toBe(`${visibleLeft}px`)
        expect(insetRight(root)).toBe(`${SCROLLBAR}px`)
      })
      // The bar slides in; measure once it has settled.
      const visibleCentre = visibleLeft + main.clientWidth / 2
      await waitFor(() => {
        const bar = screen.getByRole('toolbar').getBoundingClientRect()
        expect(
          Math.abs(bar.left + bar.width / 2 - visibleCentre),
          `bar ${bar.left + bar.width / 2}, visible area ${visibleCentre}`
        ).toBeLessThanOrEqual(1)
      })
    }
  )

  it('the right inset follows the scrollbar appearing and going', async () => {
    const { container, rerender } = render(<AdminLayout {...props} />)
    const root = container.firstElementChild as HTMLElement
    expect(insetRight(root)).toBe('0px')
    rerender(
      <AdminLayout {...props}>
        <div style={{ height: 3000 }} />
      </AdminLayout>
    )
    await waitFor(() => expect(insetRight(root)).toBe(`${SCROLLBAR}px`))
    rerender(<AdminLayout {...props} />)
    await waitFor(() => expect(insetRight(root)).toBe('0px'))
  })
})
