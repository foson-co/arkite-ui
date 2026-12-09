import { render, screen, waitFor } from '@testing-library/react'
import { page, userEvent } from 'vitest/browser'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from './AdminLayout'
import { BulkActionBar } from '../bulk-action-bar/BulkActionBar'
import { PageHeader } from '../page-header/PageHeader'

// layout-sticky-sidebar Gate B round 02 (verifier). Runs in the
// `style-browser (chromium, scrollbars)` instance (no --hide-scrollbars), with
// a styled 15px scrollbar on <main> so it takes space on every platform.
// Covers AC-16 / AC-53 / AC-54 / AC-41 with a space-taking scrollbar, in LTR
// and RTL.

const SB = 15
const TOL = 1
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const props: AdminLayoutProps = {
  currentPath: '/a',
  brand: { name: 'Acme Admin' },
  navigation: [
    {
      label: 'Main',
      items: [
        {
          path: '/a',
          label: 'Alpha',
          description: 'Alpha text',
          icon: <svg width="16" height="16" />,
        },
      ],
    },
  ],
  onNavigate: vi.fn(),
  hideToast: true,
  children: null,
}

beforeEach(async () => {
  await page.viewport(1280, 800)
  const style = document.createElement('style')
  style.textContent = `main::-webkit-scrollbar{width:${SB}px;background:#ddd}main::-webkit-scrollbar-thumb{background:#888}`
  document.head.appendChild(style)
  onTestFinished(() => style.remove())
})

function visible(m: HTMLElement) {
  const left = m.getBoundingClientRect().left + m.clientLeft
  return { left, right: left + m.clientWidth, centre: left + m.clientWidth / 2 }
}

for (const dir of ['ltr', 'rtl'] as const) {
  describe(`${dir}: main with a space-taking scrollbar`, () => {
    const wrap = (ui: React.ReactNode) => <div dir={dir}>{ui}</div>

    it.each([
      ['classic', {}],
      ['collapsed', { defaultSidebarCollapsed: true }],
      ['rail', { sidebarVariant: 'rail' as const }],
      ['hidden', { hideSidebar: true }],
    ])(
      'AC-16/AC-53/AC-54: %s — insets bound the visible area; bar centred on it',
      async (_, extra) => {
        const { container } = render(
          wrap(
            <AdminLayout {...props} {...extra}>
              <div style={{ height: 3000 }} />
              <BulkActionBar selectedCount={3} />
            </AdminLayout>
          )
        )
        await sleep(400)
        const m = screen.getByRole('main')
        // Precondition: the scrollbar really takes space in this instance.
        const cs = getComputedStyle(m)
        const borders = parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth)
        expect(m.offsetWidth - m.clientWidth - borders).toBe(SB)
        // RTL puts the scrollbar on the left, inside clientLeft.
        if (dir === 'rtl') expect(m.clientLeft).toBe(SB + parseFloat(cs.borderLeftWidth))
        const root = container.firstElementChild!.firstElementChild as HTMLElement
        const v = visible(m)
        const vw = document.documentElement.clientWidth
        await waitFor(() => {
          expect(root.style.getPropertyValue('--arkite-layout-inset-left')).toBe(`${v.left}px`)
          expect(root.style.getPropertyValue('--arkite-layout-inset-right')).toBe(
            `${vw - v.right}px`
          )
        })
        await waitFor(() => {
          const b = screen.getByRole('toolbar').getBoundingClientRect()
          expect(Math.abs(b.left + b.width / 2 - v.centre)).toBeLessThanOrEqual(TOL)
        })
      }
    )

    it('AC-41: sticky header spans exactly the visible area after scrolling', async () => {
      render(
        wrap(
          <AdminLayout {...props}>
            <PageHeader sticky title="Orders" />
            <div style={{ height: 3000 }} />
          </AdminLayout>
        )
      )
      await sleep(100)
      const m = screen.getByRole('main')
      m.scrollTop = 500
      await sleep(50)
      const h = screen.getByRole('heading', { level: 1 }).closest('main > div') as HTMLElement
      const r = h.getBoundingClientRect()
      const v = visible(m)
      expect(Math.abs(r.top - m.getBoundingClientRect().top)).toBeLessThanOrEqual(TOL)
      expect(Math.abs(r.left - v.left)).toBeLessThanOrEqual(TOL)
      expect(Math.abs(r.right - v.right)).toBeLessThanOrEqual(TOL)
    })

    it(`AC-29 (${dir}): hint sits on the inline-end side of the item, inside the viewport`, async () => {
      render(wrap(<AdminLayout {...props} />))
      const item = screen.getByRole('button', { name: 'Alpha' })
      await userEvent.hover(item)
      await sleep(450)
      const pop = document.querySelector('[aria-hidden="true"][class*="fixed"]') as HTMLElement
      expect(pop).not.toBeNull()
      const ir = item.getBoundingClientRect()
      const pr = pop.getBoundingClientRect()
      if (dir === 'ltr') expect(pr.left).toBeGreaterThanOrEqual(ir.right)
      else expect(pr.right).toBeLessThanOrEqual(ir.left)
      expect(pr.left).toBeGreaterThanOrEqual(0)
      expect(pr.right).toBeLessThanOrEqual(window.innerWidth)
    })
  })
}
