import { cleanup, render, screen } from '@testing-library/react'
import { commands, page, userEvent } from 'vitest/browser'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import {
  AdminLayout,
  type AdminLayoutProps,
  type AdminNavGroup,
} from '../../../../src/components/admin-layout/AdminLayout'
import { BulkActionBar } from '../../../../src/components/bulk-action-bar/BulkActionBar'

// layout-sticky-sidebar Gate B round 01 (verifier). Real-browser semantics
// through CDP: Chromium's own accessible name / description / ignored state,
// not Testing Library's accname approximation. See vitest.cdp.config.ts.

interface AXInfo {
  found: boolean
  role?: string
  name?: string
  description?: string
  ignored?: boolean
}
declare module 'vitest/browser' {
  interface BrowserCommands {
    axNode: (selector: string) => Promise<AXInfo>
    setScrollbarsHidden: (hidden: boolean) => Promise<void>
  }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const frames = () =>
  new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

let tag = 0
async function ax(el: Element) {
  const id = `cdp-${++tag}`
  el.setAttribute('data-cdp', id)
  return commands.axNode(`[data-cdp="${id}"]`)
}

const nav: AdminNavGroup[] = [
  {
    label: 'Main',
    description: 'Group text',
    items: [
      {
        path: '/stores',
        label: '門市',
        description: '管理門市與營業時間',
        icon: <svg width="16" height="16" />,
      },
      { path: '/users', label: 'Users', icon: <svg width="16" height="16" /> },
    ],
  },
]
const props: AdminLayoutProps = {
  currentPath: '/users',
  brand: { name: 'Acme Admin' },
  navigation: nav,
  onNavigate: vi.fn(),
  hideToast: true,
  children: <div style={{ height: 3000 }}>page</div>,
}

beforeEach(async () => {
  await page.viewport(1280, 800)
})
afterEach(async () => {
  cleanup()
  await commands.setScrollbarsHidden(true)
})

describe('Chromium accessibility tree (CDP)', () => {
  it('AC-25: classic item — Chromium name is the label, description is the description', async () => {
    render(<AdminLayout {...props} />)
    const info = await ax(screen.getByRole('button', { name: '門市' }))
    expect(info).toMatchObject({
      found: true,
      role: 'button',
      name: '門市',
      description: '管理門市與營業時間',
    })
    const plain = await ax(screen.getByRole('button', { name: 'Users' }))
    expect(plain.description ?? '').toBe('')
  })

  it('AC-26: renderLink + consumer aria-describedby — consumer text first, then the description', async () => {
    render(
      <>
        <span id="mine">Consumer note</span>
        <AdminLayout
          {...props}
          renderLink={({ href, children, className }) => (
            <a href={href} className={className} aria-describedby="mine">
              {children}
            </a>
          )}
        />
      </>
    )
    const info = await ax(screen.getByRole('link', { name: '門市' }))
    expect(info.name).toBe('門市')
    expect(info.description).toBe('Consumer note 管理門市與營業時間')
  })

  it('AC-33/AC-38: collapsed classic — icon-only item keeps the label as its Chromium name and the description', async () => {
    render(<AdminLayout {...props} defaultSidebarCollapsed />)
    const item = document.querySelector('aside button[aria-describedby]')!
    const info = await ax(item)
    expect(info).toMatchObject({ role: 'button', name: '門市', description: '管理門市與營業時間' })
  })

  it('AC-34: rail group — Chromium name is the group label, description is group.description', async () => {
    render(<AdminLayout {...props} sidebarVariant="rail" />)
    const info = await ax(screen.getByRole('button', { name: 'Main' }))
    expect(info).toMatchObject({ role: 'button', name: 'Main', description: 'Group text' })
  })

  it('AC-29/I-7: the visible popup is ignored by the accessibility tree (aria-hidden), opened by real Tab', async () => {
    render(
      <>
        <button type="button">before</button>
        <AdminLayout {...props} />
      </>
    )
    const item = screen.getByRole('button', { name: '門市' })
    screen.getByRole('button', { name: 'before' }).focus()
    for (let i = 0; i < 15 && document.activeElement !== item; i++)
      await userEvent.keyboard('{Tab}')
    expect(document.activeElement).toBe(item)
    const popup = Array.from(document.body.children).find(
      (el) =>
        !el.querySelector('main') &&
        el.textContent?.includes('管理門市與營業時間') &&
        el.tagName !== 'SCRIPT'
    )!
    expect(popup).toBeDefined()
    const info = await ax(popup)
    expect(info.found).toBe(true)
    expect(info.ignored).toBe(true)
  })

  it('AC-20: sidebarHeader input has its Chromium name inside the sidebar landmark', async () => {
    render(<AdminLayout {...props} sidebarHeader={<input aria-label="篩選選單" />} />)
    const info = await ax(screen.getByRole('textbox'))
    expect(info).toMatchObject({ role: 'textbox', name: '篩選選單' })
  })
})

describe('classic desktop scrollbars (Emulation.setScrollbarsHidden false)', () => {
  it('AC-53: bar centre = main visible-area centre when main shows a classic scrollbar', async () => {
    await commands.setScrollbarsHidden(false)
    // macOS draws overlay scrollbars (no width); a styled scrollbar always
    // takes space, like the classic scrollbars on Windows and Linux desktops.
    const style = document.createElement('style')
    style.textContent =
      'main::-webkit-scrollbar{width:15px;background:#ddd}main::-webkit-scrollbar-thumb{background:#888}'
    document.head.appendChild(style)
    onTestFinished(() => style.remove())
    render(
      <AdminLayout {...props}>
        <div style={{ height: 3000 }} />
        <BulkActionBar selectedCount={3} />
      </AdminLayout>
    )
    await sleep(300)
    await frames()
    const m = screen.getByRole('main')
    const scrollbar = m.offsetWidth - m.clientWidth - m.clientLeft * 2
    const r = m.getBoundingClientRect()
    const visibleCentre = r.left + m.clientLeft + m.clientWidth / 2
    const b = screen.getByRole('toolbar').getBoundingClientRect()
    const barCentre = b.left + b.width / 2
    // Precondition: there is a real scrollbar on main.
    expect(scrollbar).toBeGreaterThan(0)
    expect(
      Math.abs(barCentre - visibleCentre),
      `scrollbar=${scrollbar}px barCentre=${barCentre} visibleCentre=${visibleCentre}`
    ).toBeLessThanOrEqual(1)
  })
})
