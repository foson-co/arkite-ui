import { act, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  AdminLayout,
  useAdminLayout,
  type AdminLayoutProps,
  type AdminNavGroup,
} from './AdminLayout'

// layout-sticky-sidebar Gate B round 01 (verifier): real keyboard and focus
// in Chromium (`keyboard-browser`). Keys go through Playwright (vitest/browser
// userEvent), so `:focus-visible` is decided by the browser, not by a stub.
// In the jsdom `unit` run these are skipped: jsdom has no real focus-visible.

const realBrowser = !navigator.userAgent.includes('jsdom')
const browser = async () => (await import('vitest/browser')).userEvent
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const nav: AdminNavGroup[] = [
  {
    label: 'Main',
    items: [
      { path: '/a', label: 'Alpha', description: 'Alpha text' },
      { path: '/b', label: 'Beta', description: 'Beta text' },
      { path: '/c', label: 'Gamma' },
    ],
  },
]
const props: AdminLayoutProps = {
  currentPath: '/c',
  brand: { name: 'Acme Admin' },
  navigation: nav,
  onNavigate: vi.fn(),
  hideToast: true,
  children: null,
}

function popups(): HTMLElement[] {
  return Array.from(document.body.children).filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el.tagName !== 'SCRIPT' &&
      !el.querySelector('main') &&
      (el.textContent ?? '') !== ''
  )
}

async function tabTo(el: Element, limit = 25) {
  const user = await browser()
  for (let i = 0; i < limit && document.activeElement !== el; i++) await user.keyboard('{Tab}')
  expect(document.activeElement).toBe(el)
}

let controls: ReturnType<typeof useAdminLayout> = null
function Probe() {
  controls = useAdminLayout()
  return null
}

describe.skipIf(!realBrowser)('AC-10 / AC-38 collapse focus handoff (real keyboard)', () => {
  // AC-38 keeps the first batch's handoff (a11y-naming-click AC-54/D16)
  // unchanged. Real keys matter: a browser-dispatched click runs React's
  // capture and bubble root listeners as separate callbacks with a microtask
  // checkpoint between them, which a script-dispatched click does not.
  for (const [name, key] of [
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ] as const) {
    it(`AC-38: uncontrolled — ${name} on SidebarToggle moves focus to the brand expand button and back`, async () => {
      render(<AdminLayout {...props} />)
      const user = await browser()
      await tabTo(screen.getByRole('button', { name: 'Toggle sidebar' }))
      await user.keyboard(key)
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
      await user.keyboard(key)
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
    })
  }

  it('AC-38: uncontrolled — a real mouse click on the focused toggle hands focus to the expand button', async () => {
    render(<AdminLayout {...props} />)
    const user = await browser()
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    await tabTo(toggle)
    await user.click(toggle)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })

  it('AC-10: accepted — Enter on SidebarToggle moves focus to the brand expand button; Enter there back to the toggle', async () => {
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
    const user = await browser()
    await tabTo(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
  })

  it('AC-10: turned down — focus stays on the toggle; a later prop-driven collapse does not move focus', async () => {
    let flip: (() => void) | undefined
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      flip = () => setCollapsed((c) => !c)
      return (
        <AdminLayout {...props} sidebarCollapsed={collapsed} onSidebarCollapsedChange={() => {}}>
          <input aria-label="elsewhere" />
        </AdminLayout>
      )
    }
    render(<Host />)
    const user = await browser()
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    await tabTo(toggle)
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(document.activeElement).toBe(toggle)
    expect(screen.queryByRole('button', { name: 'Expand menu' })).toBeNull()
    // Prop-driven collapse while focus is still on the (now unmounting) toggle:
    // no handoff to the expand button.
    act(() => flip!())
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument()
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })

  it('AC-10: turned down, then expanded by prop and collapsed again by prop, with focus on the toggle — focus not moved', async () => {
    let set: ((c: boolean) => void) | undefined
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      set = setCollapsed
      return (
        <AdminLayout {...props} sidebarCollapsed={collapsed} onSidebarCollapsedChange={() => {}} />
      )
    }
    render(<Host />)
    const user = await browser()
    await tabTo(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await user.keyboard('{Enter}') // turned down
    act(() => set!(true))
    act(() => set!(false))
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    toggle.focus()
    act(() => set!(true))
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })
})

describe.skipIf(!realBrowser)('round-02: focus handoff edge cases (real input)', () => {
  it('AC-10: controlled accepted — Space and a real mouse click both hand focus over, both directions', async () => {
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
    const user = await browser()
    await tabTo(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await user.keyboard(' ')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    await user.click(screen.getByRole('button', { name: 'Expand menu' }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await user.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })

  it('AC-10: controlled turned down by real click — focus stays, later prop change does not move it', async () => {
    let set: ((c: boolean) => void) | undefined
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      set = setCollapsed
      return (
        <AdminLayout {...props} sidebarCollapsed={collapsed} onSidebarCollapsedChange={() => {}} />
      )
    }
    render(<Host />)
    const user = await browser()
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    await tabTo(toggle)
    await user.click(toggle)
    expect(document.activeElement).toBe(toggle)
    act(() => set!(true))
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })

  it('AC-38: rapid repeated presses (Enter×2, Space×2, Enter×3) — focus follows every committed change', async () => {
    render(<AdminLayout {...props} />)
    const user = await browser()
    await tabTo(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await user.keyboard('{Enter}{Enter}')
    expect(screen.getByRole('button', { name: 'Toggle sidebar' })).toBeInTheDocument()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
    // Space presses back to back (Space clicks on keyup). A mouse double
    // click is not meaningful here: the second click lands where the toggle
    // was, not on the expand button that replaced it.
    await user.keyboard('  ')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await user.keyboard('{Enter}{Enter}{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })

  it('AC-08/AC-38: programmatic setSidebarCollapsed never moves focus, even right after a real press', async () => {
    render(
      <AdminLayout {...props}>
        <Probe />
        <input aria-label="field" />
      </AdminLayout>
    )
    const user = await browser()
    await tabTo(screen.getByRole('button', { name: 'Toggle sidebar' }))
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    const field = screen.getByRole('textbox', { name: 'field' })
    field.focus()
    act(() => controls!.setSidebarCollapsed(false))
    expect(document.activeElement).toBe(field)
    act(() => controls!.setSidebarCollapsed(true))
    expect(document.activeElement).toBe(field)
    // Focus on the toggle itself, programmatic collapse: no handoff to expand.
    act(() => controls!.setSidebarCollapsed(false))
    screen.getByRole('button', { name: 'Toggle sidebar' }).focus()
    act(() => controls!.setSidebarCollapsed(true))
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })

  it('AC-33 (rev 4): collapsed classic default logout item shows its label hint on keyboard focus', async () => {
    render(<AdminLayout {...props} onLogout={vi.fn()} defaultSidebarCollapsed />)
    await tabTo(screen.getByRole('button', { name: 'Logout' }), 30)
    expect(popups()).toHaveLength(1)
    expect(popups()[0].textContent).toBe('Logout')
  })

  it('AC-33 (rev 4): consumer sidebarFooter content gets no hint', async () => {
    render(
      <AdminLayout
        {...props}
        defaultSidebarCollapsed
        sidebarFooter={<button type="button">Mine</button>}
      />
    )
    await tabTo(screen.getByRole('button', { name: 'Mine' }), 30)
    expect(popups()).toHaveLength(0)
  })
})

describe.skipIf(!realBrowser)('AC-30 / AC-31 nav hint and the keyboard', () => {
  it('AC-30: Tab focus shows the popup immediately; leaving hides it', async () => {
    render(<AdminLayout {...props} />)
    const alpha = screen.getByRole('button', { name: 'Alpha' })
    await tabTo(alpha)
    expect(popups()).toHaveLength(1)
    expect(popups()[0].textContent).toContain('Alpha text')
    const user = await browser()
    await user.keyboard('{Tab}')
    // Beta has a description too: exactly one popup, Beta's.
    expect(popups()).toHaveLength(1)
    expect(popups()[0].textContent).toContain('Beta text')
    await user.keyboard('{Tab}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Gamma' }))
    expect(popups()).toHaveLength(0)
  })

  it('AC-30: a mouse click that focuses the item does not show the popup through focus', async () => {
    render(<AdminLayout {...props} />)
    const alpha = screen.getByRole('button', { name: 'Alpha' })
    const user = await browser()
    await user.click(alpha)
    expect(document.activeElement).toBe(alpha)
    expect(alpha.matches(':focus-visible')).toBe(false)
    // Before the 300ms hover delay: anything showing now came from focus.
    expect(popups()).toHaveLength(0)
  })

  it('AC-31: Escape hides it, keeps focus, is not prevented or stopped; it stays hidden until focus leaves and returns', async () => {
    const seen: { defaultPrevented: boolean }[] = []
    const onDocKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') seen.push({ defaultPrevented: e.defaultPrevented })
    }
    document.addEventListener('keydown', onDocKey)
    try {
      render(<AdminLayout {...props} />)
      const alpha = screen.getByRole('button', { name: 'Alpha' })
      await tabTo(alpha)
      expect(popups()).toHaveLength(1)
      const user = await browser()
      await user.keyboard('{Escape}')
      expect(popups()).toHaveLength(0)
      expect(document.activeElement).toBe(alpha)
      expect(seen).toEqual([{ defaultPrevented: false }])
      // Hover over it while dismissed: still nothing.
      await user.hover(alpha)
      await sleep(450)
      expect(popups()).toHaveLength(0)
      // Leave and come back by keyboard: shown again.
      await user.keyboard('{Tab}')
      await user.keyboard('{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).toBe(alpha)
      expect(popups()).toHaveLength(1)
    } finally {
      document.removeEventListener('keydown', onDocKey)
    }
  })

  it('AC-31: after Escape, moving the mouse out and back in shows it again', async () => {
    render(
      <AdminLayout {...props}>
        <button type="button">away</button>
      </AdminLayout>
    )
    const beta = screen.getByRole('button', { name: 'Beta' })
    const user = await browser()
    await user.hover(beta)
    await sleep(420)
    expect(popups()).toHaveLength(1)
    // Escape goes to the focused element; focus the item without focus-visible.
    beta.focus()
    await user.keyboard('{Escape}')
    expect(popups()).toHaveLength(0)
    await user.hover(screen.getByRole('button', { name: 'away' }))
    await sleep(150)
    await user.hover(beta)
    await sleep(420)
    expect(popups()).toHaveLength(1)
  })

  it('AC-36: collapsing via the hook while the popup shows from keyboard focus removes it', async () => {
    render(
      <AdminLayout {...props}>
        <Probe />
      </AdminLayout>
    )
    await tabTo(screen.getByRole('button', { name: 'Alpha' }))
    expect(popups()).toHaveLength(1)
    act(() => controls!.setSidebarCollapsed(true))
    expect(popups()).toHaveLength(0)
  })
})
