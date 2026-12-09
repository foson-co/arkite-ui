import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from './AdminLayout'
import { useSidebar } from '../sidebar/Sidebar'

/**
 * a11y-naming-click AC-54 (D16 focus handoff), written by the verifier.
 * Runs in `unit` and in a real browser (`keyboard-browser`), where focus
 * really falls to `body` when a focused button unmounts.
 */

let setCollapsedFromOutside: ((c: boolean) => void) | undefined

/** Rendered inside the Sidebar (as a nav icon) to reach the sidebar state. */
function Probe() {
  setCollapsedFromOutside = useSidebar().setCollapsed
  return null
}

const props: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation: [
    {
      label: 'Main',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: <Probe /> },
        { path: '/users', label: 'Users' },
      ],
    },
  ],
  onNavigate: vi.fn(),
  children: (
    <button type="button" data-testid="elsewhere">
      Elsewhere
    </button>
  ),
}

describe('AdminLayout collapse focus handoff (AC-54)', () => {
  it('AC-54: Tab to the toggle, Enter -> focus on the brand expand button; Enter -> back on the toggle', async () => {
    const user = userEvent.setup()
    render(<AdminLayout {...props} />)
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    // Reach it by keyboard
    for (let i = 0; i < 20 && document.activeElement !== toggle; i++) await user.tab()
    expect(toggle).toHaveFocus()

    await user.keyboard('{Enter}')
    const expand = screen.getByRole('button', { name: 'Expand menu' })
    expect(document.activeElement).toBe(expand)

    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
  })

  it('AC-54: Space works the same way', async () => {
    const user = userEvent.setup()
    render(<AdminLayout {...props} />)
    screen.getByRole('button', { name: 'Toggle sidebar' }).focus()
    await user.keyboard(' ')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    await user.keyboard(' ')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
  })

  it('AC-54: programmatic setCollapsed does not move focus', () => {
    render(<AdminLayout {...props} />)
    const elsewhere = screen.getByTestId('elsewhere')
    elsewhere.focus()
    act(() => setCollapsedFromOutside!(true))
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument()
    expect(document.activeElement).toBe(elsewhere)
    act(() => setCollapsedFromOutside!(false))
    expect(screen.getByRole('button', { name: 'Toggle sidebar' })).toBeInTheDocument()
    expect(document.activeElement).toBe(elsewhere)
  })

  it('AC-54: a click on the toggle while focus is elsewhere does not move focus', () => {
    render(<AdminLayout {...props} />)
    const elsewhere = screen.getByTestId('elsewhere')
    elsewhere.focus()
    // fireEvent.click does not move focus, i.e. focus is not on the pressed button
    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    expect(document.activeElement).toBe(elsewhere)
    fireEvent.click(screen.getByRole('button', { name: 'Expand menu' }))
    expect(document.activeElement).toBe(elsewhere)
  })

  it('AC-54: a stale pending handoff does not fire on a later programmatic toggle', () => {
    render(<AdminLayout {...props} />)
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    toggle.focus()
    fireEvent.click(toggle)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    const elsewhere = screen.getByTestId('elsewhere')
    elsewhere.focus()
    act(() => setCollapsedFromOutside!(false))
    act(() => setCollapsedFromOutside!(true))
    expect(document.activeElement).toBe(elsewhere)
  })
})

// layout-sticky-sidebar S1 (AC-10): the handoff under controlled collapse,
// with real focus. Implementer's basic coverage; acceptance tests are the
// verifier's.
describe('AdminLayout controlled collapse focus handoff', () => {
  function Host({ accept }: { accept: boolean }) {
    const [collapsed, setCollapsed] = useState(false)
    return (
      <AdminLayout
        {...props}
        sidebarCollapsed={collapsed}
        onSidebarCollapsedChange={(next) => {
          if (accept) setCollapsed(next)
        }}
      >
        <button type="button" onClick={() => setCollapsed((c) => !c)}>
          Flip from outside
        </button>
      </AdminLayout>
    )
  }

  it('accepted: Enter on the toggle lands on the brand expand button and back', async () => {
    const user = userEvent.setup()
    render(<Host accept />)
    screen.getByRole('button', { name: 'Toggle sidebar' }).focus()
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
  })

  it('turned down: focus stays on the toggle, and a later prop change does not move it', async () => {
    const user = userEvent.setup()
    render(<Host accept={false} />)
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    toggle.focus()
    await user.keyboard('{Enter}')
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(toggle)

    const flip = screen.getByRole('button', { name: 'Flip from outside' })
    act(() => flip.click())
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument()
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })
})

// The cases above again, with input Playwright sends to the browser
// (`vitest/browser`'s `userEvent`). `@testing-library/user-event` dispatches
// by script: no microtask checkpoint between React's capture and bubble root
// listeners, so updates made in the two phases merge into one commit. A real
// key or click does not merge them, which hid a handoff that never happened
// (layout-sticky-sidebar Gate B round 01, FIX-1). keyboard-browser only.
describe.skipIf(navigator.userAgent.includes('jsdom'))(
  'AdminLayout collapse focus handoff with real input',
  () => {
    function Host({ accept }: { accept: boolean }) {
      const [collapsed, setCollapsed] = useState(false)
      return (
        <AdminLayout
          {...props}
          sidebarCollapsed={collapsed}
          onSidebarCollapsedChange={(next) => {
            if (accept) setCollapsed(next)
          }}
        >
          <button type="button" onClick={() => setCollapsed((c) => !c)}>
            Flip from outside
          </button>
        </AdminLayout>
      )
    }
    const toggle = () => screen.getByRole('button', { name: 'Toggle sidebar' })
    const expand = () => screen.getByRole('button', { name: 'Expand menu' })

    for (const [name, key] of [
      ['Enter', '{Enter}'],
      ['Space', ' '],
    ] as const) {
      it(`AC-54: ${name} on the toggle -> expand button; ${name} there -> back on the toggle`, async () => {
        const { userEvent: browserUser } = await import('vitest/browser')
        render(<AdminLayout {...props} />)
        toggle().focus()
        await browserUser.keyboard(key)
        expect(document.activeElement).toBe(expand())
        await browserUser.keyboard(key)
        expect(document.activeElement).toBe(toggle())
      })
    }

    it('AC-54: a real mouse click on the toggle and then on the expand button', async () => {
      const { userEvent: browserUser } = await import('vitest/browser')
      render(<AdminLayout {...props} />)
      await browserUser.click(toggle())
      expect(document.activeElement).toBe(expand())
      await browserUser.click(expand())
      expect(document.activeElement).toBe(toggle())
    })

    it('controlled, accepted: Enter hands focus over both ways', async () => {
      const { userEvent: browserUser } = await import('vitest/browser')
      render(<Host accept />)
      toggle().focus()
      await browserUser.keyboard('{Enter}')
      expect(document.activeElement).toBe(expand())
      await browserUser.keyboard('{Enter}')
      expect(document.activeElement).toBe(toggle())
    })

    it('controlled, turned down: focus stays, and a later prop change does not move it', async () => {
      const { userEvent: browserUser } = await import('vitest/browser')
      render(<Host accept={false} />)
      const pressed = toggle()
      pressed.focus()
      await browserUser.keyboard('{Enter}')
      await browserUser.click(pressed)
      expect(document.activeElement).toBe(pressed)

      act(() => screen.getByRole('button', { name: 'Flip from outside' }).click())
      expect(document.activeElement).not.toBe(expand())
    })
  }
)

describe('AdminLayout nav hint on keyboard focus', () => {
  // Only a real browser decides `:focus-visible` the way users see it, so the
  // click case runs in `keyboard-browser` only.
  const realBrowser = !navigator.userAgent.includes('jsdom')

  const described: AdminLayoutProps = {
    ...props,
    navigation: [
      {
        label: 'Main',
        items: [
          { path: '/dashboard', label: 'Dashboard', description: 'Overview of today' },
          { path: '/users', label: 'Users' },
        ],
      },
    ],
  }
  const popup = () => document.body.querySelector('[data-nav-hint]')

  it('shows the hint when Tab reaches the item and hides it when focus leaves', async () => {
    // jsdom's own `:focus-visible` guess fails on a second Tab in a row.
    if (!realBrowser) {
      const matches = Element.prototype.matches
      vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
        this: Element,
        selector: string
      ) {
        return selector === ':focus-visible'
          ? this === document.activeElement
          : matches.call(this, selector)
      })
    }
    const user = userEvent.setup()
    render(<AdminLayout {...described} />)
    const item = screen.getByRole('button', { name: 'Dashboard' })
    for (let i = 0; i < 20 && document.activeElement !== item; i++) await user.tab()
    expect(item).toHaveFocus()
    expect(popup()).toHaveTextContent('Overview of today')

    await user.tab()
    expect(popup()).toBeNull()
    vi.restoreAllMocks()
  })

  it.skipIf(!realBrowser)('does not show the hint when a click focuses the item', async () => {
    // A real pointer click through Playwright: user-event's synthetic click
    // focuses by script, which Chromium may count as keyboard focus.
    const { userEvent: browserUser } = await import('vitest/browser')
    render(<AdminLayout {...described} />)
    const item = screen.getByRole('button', { name: 'Dashboard' })
    await browserUser.click(item)
    expect(item).toHaveFocus()
    expect(popup()).toBeNull()
  })
})
