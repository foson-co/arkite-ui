// Verify round 01 (independent): a11y-semantics #12 — AdminLayout renderLink.
// Written from 00-proposal.md AC-01..AC-11 and 01-design.md I-1..I-3, not from
// the implementation. Runs in the `unit` project (copied to src/__verify_r01__/
// by r01-run.sh).
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import fc from 'fast-check'
import { Fragment, type ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AdminLayout,
  type AdminLayoutProps,
  type AdminNavGroup,
} from '../components/admin-layout/AdminLayout'
import { Sidebar, SidebarContent, SidebarItem } from '../components/sidebar/Sidebar'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

type RenderLink = NonNullable<AdminLayoutProps['renderLink']>

const anchor: RenderLink = ({ href, className, children }) => (
  <a href={href} className={className}>
    {children}
  </a>
)

/** Proposal 4, "互動元素". */
const INTERACTIVE = [
  'a[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  '[tabindex]:not([tabindex="-1"])',
  ...['button', 'link', 'combobox', 'switch', 'checkbox', 'radio', 'textbox', 'spinbutton'].map(
    (role) => `[role="${role}"]`
  ),
].join(',')

const BRAND = { name: 'Acme', shortName: 'A' }

function layout(props: Partial<AdminLayoutProps>) {
  return render(
    <AdminLayout
      currentPath="/dashboard"
      brand={BRAND}
      onNavigate={() => {}}
      navigation={[
        {
          label: 'Main',
          items: [
            { path: '/dashboard', label: 'Dashboard', icon: <svg data-testid="icon-d" /> },
            { path: '/users', label: 'Users', badge: <span>7</span> },
          ],
        },
      ]}
      hideToast
      {...props}
    >
      <p>body</p>
    </AdminLayout>
  )
}

const sidebar = () => document.querySelector('aside') as HTMLElement

async function collapse() {
  await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
}

const tokens = (className: string | null) => new Set((className ?? '').split(/\s+/).filter(Boolean))

// ---------------------------------------------------------------- AC-01

describe('AC-01 [property] no interactive element inside another, any navigation', () => {
  const itemArb = fc.record({
    label: fc.constantFrom('Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'),
    icon: fc.boolean(),
    badge: fc.option(fc.constantFrom('3', 'New'), { nil: undefined }),
    disabled: fc.boolean(),
    external: fc.boolean(),
    permissions: fc.option(fc.subarray(['read', 'write', 'admin'], { minLength: 1 }), {
      nil: undefined,
    }),
    activeMatch: fc.option(fc.constantFrom(['/stores/:id/x'], ['/g0i0/extra']), {
      nil: undefined,
    }),
  })
  const navArb = fc.array(fc.array(itemArb, { minLength: 0, maxLength: 6 }), {
    minLength: 1,
    maxLength: 4,
  })

  it('holds for 120 random configurations (classic + anchor renderLink)', async () => {
    await fc.assert(
      fc.asyncProperty(
        navArb,
        fc.constantFrom('', '/app'),
        fc.constantFrom('/g0i0', '/g1i2/sub', '/stores/9/x', '/g0i0/extra', '/none'),
        fc.subarray(['read', 'write', 'admin']),
        fc.boolean(),
        fc.constantFrom<'classic' | undefined>('classic', undefined),
        async (groups, basePath, path, granted, collapsed, sidebarVariant) => {
          const navigation: AdminNavGroup[] = groups.map((items, gi) => ({
            label: `Group ${gi}`,
            items: items.map((item, ii) => ({
              path: `/g${gi}i${ii}`,
              label: `${item.label} ${gi}.${ii}`,
              icon: item.icon ? <svg /> : undefined,
              badge: item.badge,
              disabled: item.disabled,
              external: item.external,
              permissions: item.permissions,
              activeMatch: item.activeMatch,
            })),
          }))
          const { unmount } = layout({
            navigation,
            basePath,
            currentPath: `${basePath}${path}`,
            renderLink: anchor,
            sidebarVariant,
            hasPermission: (needed) => needed.some((p) => granted.includes(p)),
          })
          try {
            if (collapsed) await collapse()
            const aside = sidebar()
            for (const element of aside.querySelectorAll(INTERACTIVE)) {
              const outer = element.parentElement?.closest(INTERACTIVE)
              expect(
                outer && aside.contains(outer) ? outer.outerHTML.slice(0, 160) : null,
                `nested in: ${element.outerHTML.slice(0, 120)}`
              ).toBeNull()
            }
          } finally {
            unmount()
          }
        }
      ),
      { numRuns: 120 }
    )
  })
})

// ---------------------------------------------------------------- AC-02

describe('AC-02 one renderLink call per enabled, non-external item', () => {
  it('passes href = basePath + path, active, className, children; one link, no button', () => {
    const renderLink = vi.fn(anchor)
    layout({ renderLink, basePath: '/app', currentPath: '/app/users/3' })
    expect(renderLink).toHaveBeenCalledTimes(2)
    const byHref = Object.fromEntries(renderLink.mock.calls.map(([arg]) => [arg.href, arg]))
    expect(Object.keys(byHref).sort()).toEqual(['/app/dashboard', '/app/users'])
    expect(byHref['/app/users'].active).toBe(true)
    expect(byHref['/app/dashboard'].active).toBe(false)
    for (const arg of Object.values(byHref)) {
      expect(typeof arg.className).toBe('string')
      expect(arg.children).toBeTruthy()
    }
    const users = screen.getByRole('link', { name: /Users/ })
    // The item's rendered output (its wrapper) holds exactly one interactive element.
    const wrapper = users.parentElement!
    expect(wrapper.querySelectorAll(INTERACTIVE)).toHaveLength(1)
    expect(wrapper.querySelector('button')).toBeNull()
    expect(within(sidebar()).getAllByRole('link')).toHaveLength(2)
  })
})

// ---------------------------------------------------------------- AC-03

describe('AC-03 link classes contain every SidebarItem root class, same state', () => {
  const cases = [
    { active: false, collapsed: false },
    { active: true, collapsed: false },
    { active: false, collapsed: true },
    { active: true, collapsed: true },
  ]
  it.each(cases)('active=$active collapsed=$collapsed', async ({ active, collapsed }) => {
    const ref = render(
      <Sidebar collapsed={collapsed}>
        <SidebarContent>
          <SidebarItem active={active} data-testid="ref-item">
            X
          </SidebarItem>
        </SidebarContent>
      </Sidebar>
    )
    const expected = tokens(screen.getByTestId('ref-item').getAttribute('class'))
    ref.unmount()

    layout({ renderLink: anchor, currentPath: active ? '/dashboard' : '/elsewhere' })
    if (collapsed) await collapse()
    const link = within(sidebar()).getAllByRole('link')[0]
    const got = tokens(link.getAttribute('class'))
    const missing = [...expected].filter((t) => !got.has(t))
    expect(missing).toEqual([])
    if (active) {
      expect(got.has('bg-primary/5')).toBe(true)
      expect(got.has('text-primary')).toBe(true)
    }
    // the tight focus recipe, always
    expect([...got].some((t) => t.startsWith('focus-visible:outline'))).toBe(true)
  })
})

// ---------------------------------------------------------------- AC-05

describe('AC-05 link content expanded vs collapsed', () => {
  it('expanded: icon, label and badge are visible (not sr-only)', () => {
    layout({ renderLink: anchor })
    const dash = screen.getByRole('link', { name: 'Dashboard' })
    expect(within(dash).getByTestId('icon-d')).toBeInTheDocument()
    expect(within(dash).getByText('Dashboard')).not.toHaveClass('sr-only')
    const users = screen.getByRole('link', { name: /Users/ })
    const badge = within(users).getByText('7')
    expect(badge.closest('.sr-only')).toBeNull()
  })

  it('collapsed: only the icon shows; the name is exactly the label (badge too)', async () => {
    layout({ renderLink: anchor })
    await collapse()
    const links = within(sidebar()).getAllByRole('link')
    expect(links[0]).toHaveAccessibleName('Dashboard')
    expect(links[1]).toHaveAccessibleName('Users')
    expect(within(links[0]).getByTestId('icon-d').closest('.sr-only')).toBeNull()
    for (const link of links) {
      // every text node of the link sits inside an sr-only element
      const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT)
      let node: Node | null
      while ((node = walker.nextNode())) {
        if (!node.textContent?.trim()) continue
        expect(
          (node.parentElement as Element).closest('.sr-only'),
          node.textContent!
        ).not.toBeNull()
      }
    }
  })
})

// ---------------------------------------------------------------- AC-06

describe('AC-06 collapsed SidebarItem button keeps its name', () => {
  it('standalone SidebarItem: name = text content, text is sr-only', () => {
    render(
      <Sidebar collapsed>
        <SidebarContent>
          <SidebarItem icon={<svg />}>Reports</SidebarItem>
        </SidebarContent>
      </Sidebar>
    )
    const button = screen.getByRole('button', { name: 'Reports' })
    expect(within(button).getByText('Reports')).toHaveClass('sr-only')
  })

  it('AdminLayout without renderLink: collapsed buttons named, text sr-only', async () => {
    layout({})
    await collapse()
    const btn = within(sidebar()).getByRole('button', { name: 'Dashboard' })
    expect(within(btn).getByText('Dashboard').closest('.sr-only')).not.toBeNull()
  })

  it('expanded: unchanged (truncate span, visible)', () => {
    render(
      <Sidebar>
        <SidebarContent>
          <SidebarItem>Reports</SidebarItem>
        </SidebarContent>
      </Sidebar>
    )
    const text = within(screen.getByRole('button', { name: 'Reports' })).getByText('Reports')
    expect(text).toHaveClass('truncate')
    expect(text).not.toHaveClass('sr-only')
  })
})

// ---------------------------------------------------------------- AC-08 / AC-09

describe('AC-08 aria-current on the active renderLink element', () => {
  it('classic: active link has aria-current=page, others none, exactly one in sidebar', () => {
    layout({ renderLink: anchor, currentPath: '/users' })
    expect(screen.getByRole('link', { name: /Users/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current')
    expect(sidebar().querySelectorAll('[aria-current="page"]')).toHaveLength(1)
  })

  it('rail: active renderLink element has aria-current=page, exactly one', () => {
    layout({
      sidebarVariant: 'rail',
      currentPath: '/sales/q',
      renderLink: anchor,
      navigation: [
        { label: 'Sales', path: '/sales', items: [{ path: '/sales/q', label: 'Q' }] },
        { label: 'Ops', path: '/ops', items: [{ path: '/ops/a', label: 'A' }] },
      ],
    })
    expect(screen.getByRole('link', { name: /Sales/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Ops/ })).not.toHaveAttribute('aria-current')
    expect(sidebar().querySelectorAll('[aria-current="page"]')).toHaveLength(1)
  })

  it('a consumer component that forwards props gets it on its <a>', () => {
    function MyLink({ to, ...rest }: { to: string; className?: string; children?: ReactNode }) {
      return <a href={to} {...rest} />
    }
    layout({
      renderLink: ({ href, className, children }) => (
        <MyLink to={href} className={className}>
          {children}
        </MyLink>
      ),
    })
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
  })

  it('explicit aria-current={undefined} counts as unset (gets page)', () => {
    layout({
      renderLink: ({ href, children }) => (
        <a href={href} aria-current={undefined}>
          {children}
        </a>
      ),
    })
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('AC-09 consumer aria-current wins; non-elements untouched, no warnings', () => {
  it.each([
    ['step', 'step'],
    [false, 'false'],
    ['location', 'location'],
  ] as const)('consumer aria-current=%s is kept (classic and rail)', (value, attr) => {
    const rl: RenderLink = ({ href, children }) => (
      <a href={href} aria-current={value}>
        {children}
      </a>
    )
    const { unmount } = layout({ renderLink: rl })
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', attr)
    unmount()
    layout({
      sidebarVariant: 'rail',
      currentPath: '/sales',
      renderLink: rl,
      navigation: [{ label: 'Sales', path: '/sales', items: [{ path: '/sales/q', label: 'Q' }] }],
    })
    expect(screen.getByRole('link', { name: /Sales/ })).toHaveAttribute('aria-current', attr)
  })

  const nonElements: [string, RenderLink][] = [
    [
      'Fragment',
      ({ href, children }) => (
        <Fragment>
          <a href={href}>{children}</a>
        </Fragment>
      ),
    ],
    ['string', ({ href }) => `text:${href}`],
    [
      'array',
      ({ href, children }) => [
        <a key="a" href={href}>
          {children}
        </a>,
      ],
    ],
    ['null', () => null],
  ]

  it.each(nonElements)('%s: rendered as returned, no attribute, no React warning', (_, rl) => {
    const error = vi.spyOn(console, 'error')
    const warn = vi.spyOn(console, 'warn')
    // classic and rail, active item
    const { unmount } = layout({ renderLink: rl, currentPath: '/dashboard' })
    unmount()
    layout({
      sidebarVariant: 'rail',
      currentPath: '/sales',
      renderLink: rl,
      navigation: [{ label: 'Sales', path: '/sales', items: [{ path: '/sales/q', label: 'Q' }] }],
    })
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    expect(sidebar().querySelectorAll('[aria-current]')).toHaveLength(0)
  })

  it('Fragment in classic: no aria-current anywhere in the sidebar', () => {
    layout({
      currentPath: '/dashboard',
      renderLink: ({ href, children }) => (
        <>
          <a href={href}>{children}</a>
        </>
      ),
    })
    expect(sidebar().querySelectorAll('[aria-current]')).toHaveLength(0)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------- AC-10 / AC-11

describe('AC-10 disabled item under renderLink', () => {
  it('not passed to renderLink; a disabled button named by label; no tab stop; no navigate', async () => {
    const renderLink = vi.fn(anchor)
    const onNavigate = vi.fn()
    layout({
      renderLink,
      onNavigate,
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
    expect(renderLink.mock.calls.map(([a]) => a.href)).toEqual(['/dashboard'])
    const off = screen.getByRole('button', { name: 'Off' })
    expect(off).toBeDisabled()
    expect(screen.queryByRole('link', { name: 'Off' })).toBeNull()
    await userEvent.click(off)
    expect(onNavigate).not.toHaveBeenCalled()
    // Tab never lands on it
    const seen: Element[] = []
    for (let i = 0; i < 12; i++) {
      await userEvent.tab()
      seen.push(document.activeElement!)
    }
    expect(seen).not.toContain(off)
  })
})

describe('AC-11 external items unchanged under renderLink', () => {
  it('SidebarItem button + window.open, renderLink not called for it', async () => {
    const renderLink = vi.fn(anchor)
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    layout({
      renderLink,
      basePath: '/app',
      navigation: [
        {
          label: 'Main',
          items: [
            { path: '/dashboard', label: 'Dashboard' },
            { path: '/docs', label: 'Docs', external: true },
          ],
        },
      ],
    })
    expect(renderLink.mock.calls.map(([a]) => a.href)).toEqual(['/app/dashboard'])
    await userEvent.click(screen.getByRole('button', { name: 'Docs' }))
    expect(open).toHaveBeenCalledWith('/app/docs', '_blank', 'noopener,noreferrer')
  })
})
