import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import {
  AdminLayout,
  useAdminLayout,
  type AdminLayoutProps,
  type AdminLayoutSidebarHeaderState,
  type AdminLayoutState,
} from './AdminLayout'
import { NAV_HINT_OPEN_DELAY } from './nav-hint'
import { __resetWarnings } from '../../utils/deprecate'

const defaultProps: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation: [
    {
      label: 'Main',
      items: [
        { path: '/dashboard', label: 'Dashboard' },
        { path: '/users', label: 'Users' },
      ],
    },
  ],
  onNavigate: vi.fn(),
  children: <div>Page Content</div>,
}

function renderLayout(overrides: Partial<AdminLayoutProps> = {}) {
  return render(<AdminLayout {...defaultProps} {...overrides} />)
}

describe('AdminLayout', () => {
  it('renders brand name', () => {
    renderLayout()
    expect(screen.getByText('Acme Admin')).toBeInTheDocument()
  })

  it('renders navigation items', () => {
    renderLayout()
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Users')).toBeInTheDocument()
  })

  it('calls onNavigate when a nav item is clicked', async () => {
    const onNavigate = vi.fn()
    renderLayout({ onNavigate })
    await userEvent.click(screen.getByText('Users'))
    expect(onNavigate).toHaveBeenCalledWith('/users')
  })

  it('prepends basePath to onNavigate path', async () => {
    const onNavigate = vi.fn()
    renderLayout({ onNavigate, basePath: '/admin' })
    await userEvent.click(screen.getByText('Users'))
    expect(onNavigate).toHaveBeenCalledWith('/admin/users')
  })

  it('renders children as main content', () => {
    renderLayout({ children: <div>My Page</div> })
    expect(screen.getByText('My Page')).toBeInTheDocument()
  })

  it('renders user name when user config is provided', () => {
    renderLayout({ user: { name: 'Alice', email: 'alice@example.com' } })
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('alice@example.com')).toBeInTheDocument()
  })

  it('renders user email as primary text when name is absent', () => {
    renderLayout({ user: { email: 'bob@example.com' } })
    expect(screen.getByText('bob@example.com')).toBeInTheDocument()
  })

  it('renders user role badge', () => {
    renderLayout({ user: { name: 'Alice', roleLabel: 'Admin' } })
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })

  it('filters nav items based on hasPermission callback', () => {
    const hasPermission = vi.fn((perms: string[]) => perms.includes('read'))
    renderLayout({
      hasPermission,
      navigation: [
        {
          label: 'Main',
          items: [
            { path: '/public', label: 'Public Page' },
            { path: '/admin', label: 'Admin Page', permissions: ['admin'] },
            { path: '/read', label: 'Read Page', permissions: ['read'] },
          ],
        },
      ],
    })
    expect(screen.getByText('Public Page')).toBeInTheDocument()
    expect(screen.getByText('Read Page')).toBeInTheDocument()
    expect(screen.queryByText('Admin Page')).not.toBeInTheDocument()
  })

  it('hides entire group when visibleWhen returns false', () => {
    renderLayout({
      navigation: [
        {
          label: 'Hidden Group',
          visibleWhen: () => false,
          items: [{ path: '/secret', label: 'Secret Item' }],
        },
        {
          label: 'Visible Group',
          items: [{ path: '/open', label: 'Open Item' }],
        },
      ],
    })
    expect(screen.queryByText('Secret Item')).not.toBeInTheDocument()
    expect(screen.getByText('Open Item')).toBeInTheDocument()
  })

  it('calls onLogout when logout item is clicked', async () => {
    const onLogout = vi.fn()
    renderLayout({ onLogout })
    await userEvent.click(screen.getByText('Logout'))
    expect(onLogout).toHaveBeenCalledOnce()
  })

  it('does not render logout when onLogout is not provided', () => {
    renderLayout({ onLogout: undefined })
    expect(screen.queryByText('Logout')).not.toBeInTheDocument()
  })

  it('renders navbarLeft content', () => {
    renderLayout({ navbarLeft: <span data-testid="nav-left">Left Content</span> })
    expect(screen.getByTestId('nav-left')).toBeInTheDocument()
  })

  it('renders navbarRight content', () => {
    renderLayout({ navbarRight: <span data-testid="nav-right">Right Content</span> })
    expect(screen.getByTestId('nav-right')).toBeInTheDocument()
  })

  it('renders custom sidebarFooter instead of default logout', () => {
    const onLogout = vi.fn()
    renderLayout({
      onLogout,
      sidebarFooter: <button>Custom Footer</button>,
    })
    expect(screen.getByText('Custom Footer')).toBeInTheDocument()
    expect(screen.queryByText('Logout')).not.toBeInTheDocument()
  })

  it('renders navigation group labels', () => {
    renderLayout({
      navigation: [
        { label: 'Section A', items: [{ path: '/a', label: 'Item A' }] },
        { label: 'Section B', items: [{ path: '/b', label: 'Item B' }] },
      ],
    })
    expect(screen.getByText('Section A')).toBeInTheDocument()
    expect(screen.getByText('Section B')).toBeInTheDocument()
  })

  it('renders badge content on nav items', () => {
    renderLayout({
      navigation: [
        {
          label: 'Main',
          items: [
            { path: '/inbox', label: 'Inbox', badge: <span data-testid="badge-count">5</span> },
          ],
        },
      ],
    })
    expect(screen.getByTestId('badge-count')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('renders subNav slot below navbar when provided', () => {
    renderLayout({ subNav: <div data-testid="sub-nav">Sub Nav Content</div> })
    expect(screen.getByTestId('sub-nav')).toBeInTheDocument()
  })

  it('does not render subNav container when slot is empty', () => {
    const { container } = renderLayout()
    expect(container.querySelector('[data-testid="sub-nav"]')).toBeNull()
  })

  describe('sidebarVariant="rail"', () => {
    const railNavigation = [
      {
        label: 'Market',
        path: '/market',
        icon: <span data-testid="market-icon">M</span>,
        items: [
          { path: '/market/tw', label: 'TW Stocks' },
          { path: '/market/us', label: 'US Stocks' },
        ],
      },
      {
        label: 'Research',
        items: [{ path: '/research/reports', label: 'Reports' }],
      },
    ]

    it('renders one rail button per visible group', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
      })
      expect(screen.getByRole('button', { name: 'Market' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Research' })).toBeInTheDocument()
    })

    it('hides individual nav item labels from the rail', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
      })
      expect(screen.queryByText('TW Stocks')).not.toBeInTheDocument()
      expect(screen.queryByText('Reports')).not.toBeInTheDocument()
    })

    it('renders group icon when provided', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
      })
      expect(screen.getByTestId('market-icon')).toBeInTheDocument()
    })

    it('marks group as active via aria-current when current path is within group.path', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
      })
      expect(screen.getByRole('button', { name: 'Market' })).toHaveAttribute('aria-current', 'page')
      expect(screen.getByRole('button', { name: 'Research' })).not.toHaveAttribute('aria-current')
    })

    it('marks group as active when a nested item path matches (no group.path)', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/research/reports',
      })
      expect(screen.getByRole('button', { name: 'Research' })).toHaveAttribute(
        'aria-current',
        'page'
      )
    })

    it('navigates to group.path on rail click when provided', async () => {
      const onNavigate = vi.fn()
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/research/reports',
        onNavigate,
      })
      await userEvent.click(screen.getByRole('button', { name: 'Market' }))
      expect(onNavigate).toHaveBeenCalledWith('/market')
    })

    it('falls back to first item path when group.path is absent', async () => {
      const onNavigate = vi.fn()
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
        onNavigate,
      })
      await userEvent.click(screen.getByRole('button', { name: 'Research' }))
      expect(onNavigate).toHaveBeenCalledWith('/research/reports')
    })

    it('prepends basePath when navigating from rail', async () => {
      const onNavigate = vi.fn()
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/app/market',
        basePath: '/app',
        onNavigate,
      })
      await userEvent.click(screen.getByRole('button', { name: 'Research' }))
      expect(onNavigate).toHaveBeenCalledWith('/app/research/reports')
    })

    it('renders subNav alongside rail', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
        subNav: <div data-testid="rail-sub-nav">Pills</div>,
      })
      expect(screen.getByTestId('rail-sub-nav')).toBeInTheDocument()
    })

    it('uses renderLink for groups with a path', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
        renderLink: ({ href, children, className, active }) => (
          <a
            href={href}
            className={className}
            data-testid={`rail-link-${href}`}
            data-active={active ? 'true' : 'false'}
          >
            {children}
          </a>
        ),
      })
      // Group with path renders through renderLink
      const marketLink = screen.getByTestId('rail-link-/market')
      expect(marketLink).toHaveAttribute('href', '/market')
      expect(marketLink).toHaveAttribute('data-active', 'true')
      expect(marketLink).toHaveTextContent('Market')
      // Group without path falls back to the onNavigate button
      expect(screen.getByRole('button', { name: 'Research' })).toBeInTheDocument()
      expect(screen.queryByTestId('rail-link-/research/reports')).not.toBeInTheDocument()
    })

    it('prepends basePath to renderLink href in rail', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/app/market',
        basePath: '/app',
        renderLink: ({ href, children }) => (
          <a href={href} data-testid={`rail-link-${href}`}>
            {children}
          </a>
        ),
      })
      expect(screen.getByTestId('rail-link-/app/market')).toHaveAttribute('href', '/app/market')
    })

    it('keeps rail buttons when renderLink is not provided', () => {
      renderLayout({
        sidebarVariant: 'rail',
        navigation: railNavigation,
        currentPath: '/market/tw',
      })
      expect(screen.getByRole('button', { name: 'Market' })).toBeInTheDocument()
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
    })
  })

  describe('classNames / hide props (customization injection points)', () => {
    it('applies classNames to internal regions', () => {
      const { container } = renderLayout({
        subNav: <div>Sub</div>,
        classNames: {
          root: 'test-root',
          sidebar: 'test-sidebar',
          navbar: 'test-navbar',
          subNav: 'test-subnav',
          main: 'test-main',
        },
      })
      expect(container.querySelector('.test-root')).toBeInTheDocument()
      expect(container.querySelector('aside.test-sidebar')).toBeInTheDocument()
      expect(container.querySelector('header.test-navbar')).toBeInTheDocument()
      expect(container.querySelector('.test-subnav')).toBeInTheDocument()
      expect(container.querySelector('main.test-main')).toBeInTheDocument()
    })

    it('applies classNames.sidebar to the rail variant aside', () => {
      const { container } = renderLayout({
        sidebarVariant: 'rail',
        classNames: { sidebar: 'test-rail' },
      })
      expect(container.querySelector('aside.test-rail')).toBeInTheDocument()
    })

    it('hideSidebar removes the sidebar entirely', () => {
      const { container } = renderLayout({ hideSidebar: true })
      expect(container.querySelector('aside')).not.toBeInTheDocument()
    })

    it("hideSidebar='mobile' keeps the sidebar but hides it below md", () => {
      const { container } = renderLayout({ hideSidebar: 'mobile' })
      const aside = container.querySelector('aside')
      expect(aside).toHaveClass('hidden', 'md:flex')
    })

    it('hideNavbar removes the navbar entirely', () => {
      const { container } = renderLayout({ hideNavbar: true })
      expect(container.querySelector('header')).not.toBeInTheDocument()
    })

    it("hideNavbar='mobile' keeps the navbar but hides it below md", () => {
      const { container } = renderLayout({ hideNavbar: 'mobile' })
      expect(container.querySelector('header')).toHaveClass('hidden', 'md:flex')
    })

    it('bottomNav renders a labeled fixed bar with safe-area padding and pads main', () => {
      const { container } = renderLayout({
        bottomNav: <div>Tabs</div>,
        classNames: { bottomNav: 'test-bottomnav' },
      })
      const nav = screen.getByRole('navigation', { name: 'Bottom navigation' })
      expect(nav).toHaveClass('fixed', 'md:hidden', 'test-bottomnav')
      // Landscape phones put the notch beside the bar, not only under it
      expect(nav.className).toContain('safe-area-inset-bottom')
      expect(nav.className).toContain('safe-area-inset-left')
      expect(nav.className).toContain('safe-area-inset-right')
      expect(container.querySelector('main')).toHaveClass('max-md:pb-24')
    })

    it('without bottomNav no navigation landmark or extra padding is added', () => {
      const { container } = renderLayout()
      expect(
        screen.queryByRole('navigation', { name: 'Bottom navigation' })
      ).not.toBeInTheDocument()
      expect(container.querySelector('main')).not.toHaveClass('max-md:pb-24')
    })
  })
})

describe('AdminLayout classic collapse controls', () => {
  it('names the collapsed brand button by its action', async () => {
    const user = userEvent.setup()
    renderLayout()
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    const sidebarId = toggle.getAttribute('aria-controls')
    expect(sidebarId).toBeTruthy()

    await user.click(toggle)
    const expand = screen.getByRole('button', { name: 'Expand menu' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    expect(expand).toHaveAttribute('aria-controls', sidebarId)
    expect(expand).toHaveAttribute('title', 'Expand menu')
  })

  it('moves focus to the button that replaces the one pressed', async () => {
    const user = userEvent.setup()
    renderLayout()
    screen.getByRole('button', { name: 'Toggle sidebar' }).focus()

    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Expand menu' })).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Toggle sidebar' })).toHaveFocus()
  })
})

describe('AdminLayout current location', () => {
  const railNavigation = [
    { label: 'Market', path: '/market', items: [{ path: '/market/tw', label: 'TW Stocks' }] },
    { label: 'Admin', path: '/admin', items: [{ path: '/admin/users', label: 'Users' }] },
    { label: 'Research', items: [{ path: '/research/reports', label: 'Reports' }] },
  ]

  it('marks the active rail group and keeps its aria-current', () => {
    renderLayout({ sidebarVariant: 'rail', navigation: railNavigation, currentPath: '/market/tw' })
    const active = screen.getByRole('button', { name: 'Market' })
    const inactive = screen.getByRole('button', { name: 'Research' })
    expect(active.className).toContain('before:border-primary')
    expect(active).toHaveAttribute('aria-current', 'page')
    expect(inactive.className).not.toContain('before:')
    expect(inactive).not.toHaveAttribute('aria-current')
  })

  it('hands the rail mark to renderLink through className', () => {
    renderLayout({
      sidebarVariant: 'rail',
      navigation: railNavigation,
      currentPath: '/market/tw',
      renderLink: ({ href, children, className }) => (
        <a href={href} className={className} data-testid={`rail-link-${href}`}>
          {children}
        </a>
      ),
    })
    expect(screen.getByTestId('rail-link-/market').className).toContain('before:border-primary')
    expect(screen.getByTestId('rail-link-/admin').className).not.toContain('before:')
  })

  it('marks the active item of the classic sidebar with aria-current', () => {
    renderLayout()
    expect(screen.getByRole('button', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(screen.getByRole('button', { name: 'Users' })).not.toHaveAttribute('aria-current')
  })
})

describe('AdminLayout classic renderLink', () => {
  const linkTo: NonNullable<AdminLayoutProps['renderLink']> = ({ href, children, className }) => (
    <a href={href} className={className}>
      {children}
    </a>
  )

  it('renders each item as one link with no button inside', () => {
    renderLayout({ renderLink: linkTo })
    const links = screen.getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/dashboard', '/users'])
    for (const link of links) expect(link.querySelector('button')).toBeNull()
  })

  it('gives the link the classes a SidebarItem has in the same state', () => {
    renderLayout({ renderLink: linkTo })
    const link = screen.getByRole('link', { name: 'Dashboard' })
    expect(link.className).toContain('bg-primary/5')
    expect(link.className).toContain('before:border-primary')
    expect(link.className).toContain('focus-visible:outline-2')
  })

  it('puts aria-current on the active link only, and keeps a consumer value', () => {
    const { unmount } = renderLayout({ renderLink: linkTo })
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Users' })).not.toHaveAttribute('aria-current')
    unmount()
    renderLayout({
      renderLink: ({ href, children }) => (
        <a href={href} aria-current="step">
          {children}
        </a>
      ),
    })
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'step')
  })

  it('renders a disabled item as a disabled button, without renderLink', () => {
    const renderLink = vi.fn(linkTo)
    renderLayout({
      renderLink,
      navigation: [
        {
          label: 'Main',
          items: [
            { path: '/dashboard', label: 'Dashboard' },
            { path: '/off', label: 'Off', disabled: true },
          ],
        },
      ],
    })
    expect(screen.getByRole('button', { name: 'Off' })).toBeDisabled()
    expect(renderLink).toHaveBeenCalledTimes(1)
  })

  it('keeps the label as the link name when collapsed', async () => {
    renderLayout({ renderLink: linkTo })
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument()
  })

  it('adds aria-current to the rail renderLink element', () => {
    renderLayout({
      sidebarVariant: 'rail',
      currentPath: '/market',
      navigation: [{ label: 'Market', path: '/market', items: [{ path: '/m', label: 'M' }] }],
      renderLink: linkTo,
    })
    expect(screen.getByRole('link', { name: /Market/ })).toHaveAttribute('aria-current', 'page')
  })
})

// layout-sticky-sidebar S1: implementer's basic tests. The AC acceptance
// tests are written by the verifier.
describe('AdminLayout layout state (useAdminLayout)', () => {
  let seen: AdminLayoutState | null = null
  function Reader() {
    seen = useAdminLayout()
    return <span data-testid="reader">{seen?.sidebarCollapsed ? 'collapsed' : 'expanded'}</span>
  }

  it('returns null outside an AdminLayout without warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { result } = renderHook(() => useAdminLayout())
    expect(result.current).toBeNull()
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    warn.mockRestore()
    error.mockRestore()
  })

  it('gives page content the main element and the collapsed state', () => {
    renderLayout({ children: <Reader /> })
    expect(seen).not.toBeNull()
    expect(seen!.mainRef.current).toBe(screen.getByRole('main'))
    expect(Object.keys(seen!).sort()).toEqual([
      'mainRef',
      'setSidebarCollapsed',
      'sidebarCollapsed',
    ])
    expect(screen.getByTestId('reader')).toHaveTextContent('expanded')
  })

  it.each(['classic', 'rail'] as const)('reaches the same main from a slot (%s)', (variant) => {
    renderLayout({ sidebarVariant: variant, navbarRight: <Reader />, children: <div /> })
    expect(seen!.mainRef.current).toBe(screen.getByRole('main'))
  })

  it('defaultSidebarCollapsed renders collapsed first', () => {
    const { container } = renderLayout({ defaultSidebarCollapsed: true })
    expect(container.querySelector('aside')).toHaveStyle({ width: '64px' })
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Toggle sidebar' })).not.toBeInTheDocument()
  })

  it('uncontrolled: the toggle collapses and reports the new state once', async () => {
    const onChange = vi.fn()
    renderLayout({ onSidebarCollapsedChange: onChange, children: <Reader /> })
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(true)
    expect(screen.getByTestId('reader')).toHaveTextContent('collapsed')
  })

  it('controlled: a press only requests; the prop decides', async () => {
    const onChange = vi.fn()
    const { rerender, container } = renderLayout({
      sidebarCollapsed: false,
      onSidebarCollapsedChange: onChange,
    })
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(true)
    expect(container.querySelector('aside')).toHaveStyle({ width: '240px' })

    rerender(
      <AdminLayout {...defaultProps} sidebarCollapsed={true} onSidebarCollapsedChange={onChange} />
    )
    expect(container.querySelector('aside')).toHaveStyle({ width: '64px' })
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('setSidebarCollapsed takes the same path and skips same-value requests', () => {
    const onChange = vi.fn()
    renderLayout({ onSidebarCollapsedChange: onChange, children: <Reader /> })
    act(() => seen!.setSidebarCollapsed(false))
    expect(onChange).not.toHaveBeenCalled()
    act(() => seen!.setSidebarCollapsed(true))
    expect(onChange).toHaveBeenCalledWith(true)
    expect(screen.getByTestId('reader')).toHaveTextContent('collapsed')
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument()
    act(() => seen!.setSidebarCollapsed(true))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('rail keeps its width; the state is still stored', () => {
    const onChange = vi.fn()
    const { container } = renderLayout({
      sidebarVariant: 'rail',
      defaultSidebarCollapsed: true,
      onSidebarCollapsedChange: onChange,
      children: <Reader />,
    })
    const rail = container.querySelector('aside')!
    expect(rail).toHaveClass('w-[72px]')
    expect(screen.getByTestId('reader')).toHaveTextContent('collapsed')
    act(() => seen!.setSidebarCollapsed(false))
    expect(onChange).toHaveBeenCalledWith(false)
    expect(container.querySelector('aside')).toHaveClass('w-[72px]')
    expect(screen.getByTestId('reader')).toHaveTextContent('expanded')
  })

  it('controlled + rejected press: focus stays on the toggle; a later prop change does not move it', async () => {
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      return (
        <AdminLayout
          {...defaultProps}
          sidebarCollapsed={collapsed}
          onSidebarCollapsedChange={() => {}}
        >
          <button type="button" onClick={() => setCollapsed((c) => !c)}>
            Flip from outside
          </button>
        </AdminLayout>
      )
    }
    render(<Host />)
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    toggle.focus()
    await userEvent.keyboard('{Enter}')
    expect(document.activeElement).toBe(toggle)

    // A prop-driven change (not the toggle) must not run the stale handoff.
    act(() => screen.getByRole('button', { name: 'Flip from outside' }).click())
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument()
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Expand menu' }))
  })

  it('controlled + accepted press hands focus to the brand expand button', async () => {
    function Host() {
      const [collapsed, setCollapsed] = useState(false)
      return (
        <AdminLayout
          {...defaultProps}
          sidebarCollapsed={collapsed}
          onSidebarCollapsedChange={setCollapsed}
        />
      )
    }
    render(<Host />)
    screen.getByRole('button', { name: 'Toggle sidebar' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Expand menu' }))
    await userEvent.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle sidebar' }))
  })

  it('without ResizeObserver writes no --arkite-* variable', () => {
    expect(typeof ResizeObserver).toBe('undefined')
    const { container } = renderLayout({ bottomNav: <div>tabs</div> })
    const root = container.firstElementChild as HTMLElement
    const main = screen.getByRole('main')
    expect(root.getAttribute('style')).toBeNull()
    expect(main.getAttribute('style')).toBeNull()
  })

  it('main gets the scroll-padding class and keeps the base classes', () => {
    renderLayout({ bottomNav: <div>tabs</div>, classNames: { main: 'p-4' } })
    const main = screen.getByRole('main')
    expect(main.className.split(' ').sort()).toEqual(
      [
        'flex-1',
        'overflow-auto',
        'max-md:pb-24',
        'p-4',
        'scroll-pt-[var(--arkite-sticky-top,0px)]',
      ].sort()
    )
  })
})

/**
 * jsdom guesses `:focus-visible` from the events before a focus, and guesses
 * differently from a browser (a second Tab in a row does not match). Here a
 * focused element is keyboard-focused; the keyboard/pointer distinction itself
 * is checked in a real browser (`AdminLayout.keyboard.test.tsx`).
 */
function focusIsVisible() {
  const matches = Element.prototype.matches
  return vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
    this: Element,
    selector: string
  ) {
    return selector === ':focus-visible'
      ? this === document.activeElement
      : matches.call(this, selector)
  })
}

describe('AdminLayout sidebarHeader slot', () => {
  it('renders between the brand and the navigation in classic, outside the scroll area', () => {
    const { container } = renderLayout({
      sidebarHeader: <input aria-label="Filter menu" />,
      classNames: { sidebarHeader: 'x-test' },
    })
    const input = screen.getByRole('textbox', { name: 'Filter menu' })
    const slot = input.parentElement!
    expect(slot).toHaveClass('border-b', 'px-2', 'py-2', 'x-test')
    const aside = container.querySelector('aside')!
    const children = Array.from(aside.children)
    expect(children.indexOf(slot)).toBe(1)
    expect(children[2]).toContainElement(screen.getByText('Dashboard'))
  })

  it('renders between the brand and the scroll area in rail', () => {
    const { container } = renderLayout({
      sidebarVariant: 'rail',
      sidebarHeader: <input aria-label="Filter menu" />,
    })
    const slot = screen.getByRole('textbox', { name: 'Filter menu' }).parentElement!
    const children = Array.from(container.querySelector('aside')!.children)
    expect(children.indexOf(slot)).toBe(1)
    expect(children[2]).toHaveClass('overflow-y-auto')
  })

  it('calls a function with the collapsed state and variant, again after collapsing', async () => {
    const sidebarHeader = vi.fn(({ collapsed }: AdminLayoutSidebarHeaderState) =>
      collapsed ? <span>icon</span> : <span>full</span>
    )
    renderLayout({ sidebarHeader })
    expect(sidebarHeader).toHaveBeenLastCalledWith({ collapsed: false, variant: 'classic' })
    expect(screen.getByText('full')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    expect(sidebarHeader).toHaveBeenLastCalledWith({ collapsed: true, variant: 'classic' })
    expect(screen.getByText('icon')).toBeInTheDocument()
  })

  it('calls it with collapsed false for the rail', () => {
    const sidebarHeader = vi.fn(() => null)
    renderLayout({ sidebarVariant: 'rail', sidebarHeader })
    expect(sidebarHeader).toHaveBeenLastCalledWith({ collapsed: false, variant: 'rail' })
  })

  it.each([null, undefined, false])(
    'renders no container when the function returns %s',
    (value) => {
      const plain = renderLayout().container.querySelector('aside')!.innerHTML
      cleanup()
      const html = renderLayout({ sidebarHeader: () => value }).container.querySelector(
        'aside'
      )!.innerHTML
      // useId: React 18 `:r5:`, React 19.0–19.1 `«r5»`, React 19.2+ `_r_5_`
      const stripIds = (s: string) =>
        s
          .replace(/:r[0-9a-z]+:/g, '')
          .replace(/«r[0-9a-z]+»/g, '')
          .replace(/_r_[0-9a-z]+_/g, '')
      expect(stripIds(html)).toBe(stripIds(plain))
    }
  )

  it('neither renders nor calls it when the sidebar is hidden', () => {
    const sidebarHeader = vi.fn(() => <span>slot</span>)
    renderLayout({ hideSidebar: true, sidebarHeader })
    expect(sidebarHeader).not.toHaveBeenCalled()
    expect(screen.queryByText('slot')).not.toBeInTheDocument()
  })
})

describe('AdminLayout nav item description', () => {
  const describedNav: AdminLayoutProps['navigation'] = [
    {
      label: 'Main',
      description: 'Group description',
      items: [
        { path: '/stores', label: 'Stores', description: '管理門市與營業時間' },
        { path: '/users', label: 'Users' },
      ],
    },
  ]

  beforeEach(() => {
    __resetWarnings()
    focusIsVisible()
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('describes a classic item without changing its name; items without one get nothing', () => {
    renderLayout({ navigation: describedNav })
    const stores = screen.getByRole('button', { name: 'Stores' })
    expect(stores).toHaveAccessibleDescription('管理門市與營業時間')
    const target = document.getElementById(stores.getAttribute('aria-describedby')!)!
    expect(target).toHaveAttribute('hidden')
    expect(stores).toContainElement(target)
    expect(screen.getByRole('button', { name: 'Users' })).not.toHaveAttribute('aria-describedby')
    // The classic sidebar ignores the group description.
    expect(screen.queryByText('Group description')).not.toBeInTheDocument()
  })

  it('merges into the aria-describedby of a renderLink element, consumer first', () => {
    renderLayout({
      navigation: describedNav,
      renderLink: ({ href, children, className }) => (
        <a href={href} className={className} aria-describedby="x x">
          {children}
        </a>
      ),
    })
    const link = screen.getByRole('link', { name: 'Stores' })
    const [first, second, ...rest] = link.getAttribute('aria-describedby')!.split(' ')
    expect(first).toBe('x')
    expect(document.getElementById(second)).toHaveTextContent('管理門市與營業時間')
    expect(rest).toEqual([])
    expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('aria-describedby', 'x x')
  })

  it('renders a Fragment from renderLink as returned, with one dev warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    renderLayout({
      navigation: describedNav,
      renderLink: ({ href, children }) => (
        <>
          <a href={href}>{children}</a>
        </>
      ),
    })
    expect(screen.getByRole('link', { name: 'Stores' })).not.toHaveAttribute('aria-describedby')
    const calls = warn.mock.calls.filter(([m]) => String(m).includes('AdminLayout'))
    expect(calls).toHaveLength(1)
    warn.mockRestore()
  })

  it('describes a rail group with its description, name unchanged', () => {
    renderLayout({ sidebarVariant: 'rail', navigation: describedNav })
    expect(screen.getByRole('button', { name: 'Main' })).toHaveAccessibleDescription(
      'Group description'
    )
  })

  it('shows the label in a hint for a collapsed item on keyboard focus', async () => {
    renderLayout()
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    act(() => screen.getByRole('button', { name: 'Users' }).focus())
    const popup = document.body.querySelector('[data-nav-hint]')!
    expect(popup).toHaveTextContent('Users')
    expect(popup.closest('aside')).toBeNull()
  })

  // AC-33 revision 4: the default logout (no `sidebarFooter`) is one of the
  // collapsed sidebar's items; consumer `sidebarFooter` content is not.
  it('shows the logout label in a hint when collapsed, on focus and on hover', async () => {
    renderLayout({ onLogout: vi.fn() })
    const hint = () => document.body.querySelector('[data-nav-hint]')
    const logout = () => screen.getByRole('button', { name: 'Logout' })

    act(() => logout().focus())
    expect(hint()).toBeNull()
    act(() => logout().blur())

    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    act(() => logout().focus())
    expect(hint()).toHaveTextContent('Logout')
    act(() => logout().blur())
    expect(hint()).toBeNull()

    vi.useFakeTimers()
    try {
      fireEvent.pointerEnter(logout(), { pointerType: 'mouse' })
      act(() => vi.advanceTimersByTime(NAV_HINT_OPEN_DELAY))
      expect(hint()).toHaveTextContent('Logout')
    } finally {
      vi.useRealTimers()
    }
  })

  it('gives consumer sidebarFooter content no hint when collapsed', async () => {
    renderLayout({
      onLogout: vi.fn(),
      sidebarFooter: <button type="button">Sign out</button>,
    })
    await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    act(() => screen.getByRole('button', { name: 'Sign out' }).focus())
    expect(document.body.querySelector('[data-nav-hint]')).toBeNull()
  })

  it('shows no hint for an expanded item without a description', () => {
    renderLayout({ navigation: describedNav })
    act(() => screen.getByRole('button', { name: 'Users' }).focus())
    expect(document.body.querySelector('[data-nav-hint]')).toBeNull()
    act(() => screen.getByRole('button', { name: 'Stores' }).focus())
    expect(document.body.querySelector('[data-nav-hint]')).toHaveTextContent('管理門市與營業時間')
  })
})
