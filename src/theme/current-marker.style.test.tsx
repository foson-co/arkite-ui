import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, it, expect } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from '../components/admin-layout/AdminLayout'
import { Navbar, NavbarContent, NavbarItem, NavbarLink } from '../components/navbar/Navbar'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarItem,
  SidebarToggle,
} from '../components/sidebar/Sidebar'
import {
  channelDistance,
  contrast,
  paintedBackground,
  resolveColor,
  tokenColor,
  type Rgb,
} from './__fixtures__/browser-color'
import {
  clickAndPark,
  readOutline,
  tabTo,
  whileHovered,
  withForcedColors,
} from './__fixtures__/interaction'
import { PRESET_CASES, resetTheme, setTheme, type ThemeCase } from './__fixtures__/theme-matrix'

// The "you are here" bar of Sidebar, the AdminLayout rail and Navbar
// (`utils/current-marker.ts`), and the focus frame of the same three.
//
// The bar is a `::before`, so no computed style of the item itself shows it.
// It is read here from the pseudo-element's used geometry — the box the
// browser laid out, in px, relative to the item — and its border color.
//
// What this cannot see is whether that box is actually painted (an ancestor
// could clip it). Screenshots would, but the test iframe is scaled inside the
// runner's page, so a screenshot taken here is resampled and its pixels cannot
// be counted. Painted pixels are checked by the Playwright evidence scripts
// under `changes/`, at one image pixel per CSS pixel.

const DEFAULT_LIGHT = PRESET_CASES.find((themed) => themed.id === 'default light')!
const VIOLET_DARK = PRESET_CASES.find((themed) => themed.id === 'violet dark')!

afterEach(() => {
  resetTheme()
})

// --- Reading the bar --------------------------------------------------------

interface Bar {
  /** The bar's box relative to the item's own box, in px. */
  left: number
  top: number
  width: number
  height: number
  /** `solid` when the bar is a filled strip. */
  style: string
  color: Rgb
  alpha: number
}

/** The bar an item draws, or `null` when it draws none. */
function readBar(item: Element): Bar | null {
  const pseudo = getComputedStyle(item, '::before')
  if (pseudo.content === 'none' || pseudo.display === 'none') return null
  // The offsets below are relative to the item only if the item is positioned.
  expect(getComputedStyle(item).position, 'item position').not.toBe('static')
  expect(pseudo.position).toBe('absolute')
  expect(pseudo.boxSizing).toBe('border-box')

  const px = (value: string) => parseFloat(value)
  const width = px(pseudo.width)
  const height = px(pseudo.height)
  const host = item.getBoundingClientRect()
  // Left and right, top and bottom must agree with the size: the box is where
  // the offsets say it is.
  expect(px(pseudo.left) + width + px(pseudo.right)).toBeCloseTo(host.width, 1)
  expect(px(pseudo.top) + height + px(pseudo.bottom)).toBeCloseTo(host.height, 1)

  // The strip is one border: the bar is exactly as thick as that border.
  const vertical = px(pseudo.borderInlineStartWidth) > 0
  const [thickness, style, color] = vertical
    ? [pseudo.borderInlineStartWidth, pseudo.borderInlineStartStyle, pseudo.borderInlineStartColor]
    : [pseudo.borderBottomWidth, pseudo.borderBottomStyle, pseudo.borderBottomColor]
  expect(px(thickness)).toBe(vertical ? width : height)

  return {
    left: px(pseudo.left),
    top: px(pseudo.top),
    width,
    height,
    style,
    color: resolveColor(color).rgb,
    alpha: resolveColor(color).alpha,
  }
}

const primaryOf = (themed: ThemeCase) => tokenColor(themed.tokens.primary)
const box = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { left, top, width, height }
}

/** A solid, opaque strip in `color`. */
function expectSolid(bar: Bar | null, color: Rgb): asserts bar is Bar {
  expect(bar, 'bar').not.toBeNull()
  expect(bar!.style).toBe('solid')
  expect(bar!.alpha).toBe(1)
  expect(channelDistance(bar!.color, color)).toBeLessThanOrEqual(1)
}

/** 2px wide, on the item's left (or right) edge, centered, at least half its height. */
function expectStartBar(item: Element, color: Rgb, edge: 'left' | 'right' = 'left') {
  const bar = readBar(item)
  expectSolid(bar, color)
  const host = box(item)
  expect(bar.width).toBe(2)
  expect(bar.left).toBe(edge === 'left' ? 0 : host.width - 2)
  expect(bar.height).toBeGreaterThanOrEqual(host.height / 2)
  expect(bar.height).toBeLessThanOrEqual(host.height)
  expect(bar.top).toBeCloseTo((host.height - bar.height) / 2, 1)
  return bar
}

/** 2px high, along the item's bottom edge, as wide as the item. */
function expectBottomBar(item: Element, color: Rgb) {
  const bar = readBar(item)
  expectSolid(bar, color)
  const host = box(item)
  expect(bar.height).toBe(2)
  expect(bar.top).toBeCloseTo(host.height - 2, 1)
  expect(bar.left).toBe(0)
  expect(bar.width).toBeCloseTo(host.width, 1)
  return bar
}

// --- Sidebar ----------------------------------------------------------------

const Icon = () => <span data-icon style={{ display: 'block', width: 16, height: 16 }} />

function SidebarFixture({
  active = 'Projects',
  collapsed = false,
  dir,
}: {
  active?: string | null
  collapsed?: boolean
  dir?: 'rtl'
}) {
  return (
    <div dir={dir} style={{ display: 'flex', height: 320 }}>
      <Sidebar defaultCollapsed={collapsed}>
        <SidebarContent>
          <SidebarGroup label="Main">
            {['Dashboard', 'Projects', 'Analytics'].map((label) => (
              <SidebarItem key={label} icon={<Icon />} active={label === active} aria-label={label}>
                {label}
              </SidebarItem>
            ))}
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarToggle />
        </SidebarFooter>
      </Sidebar>
    </div>
  )
}

const item = (name: string) => screen.getByRole('button', { name })

describe('Sidebar: the active item', () => {
  it.each(PRESET_CASES)('$id: a 2px bar in the primary color on the start edge', (themed) => {
    setTheme(themed)
    render(<SidebarFixture />)
    const active = item('Projects')
    const primary = primaryOf(themed)
    expectStartBar(active, primary)
    // Against the item's own tint, which is what the bar lies on.
    expect(contrast(primary, paintedBackground(active))).toBeGreaterThanOrEqual(3)
  })

  it('keeps the bar while collapsed', () => {
    render(<SidebarFixture collapsed />)
    expectStartBar(item('Projects'), primaryOf(DEFAULT_LIGHT))
  })

  it('puts the bar on the right edge under dir="rtl", expanded and collapsed', () => {
    for (const collapsed of [false, true]) {
      const { unmount } = render(<SidebarFixture dir="rtl" collapsed={collapsed} />)
      expectStartBar(item('Projects'), primaryOf(DEFAULT_LIGHT), 'right')
      unmount()
    }
  })

  it('takes no room: the item and its content measure the same active or not', () => {
    const { rerender } = render(<SidebarFixture active={null} />)
    const measure = () => {
      const element = item('Projects')
      return {
        item: box(element),
        icon: box(element.querySelector('[data-icon]')!),
        label: box(element.querySelector('.truncate')!),
      }
    }
    const inactive = measure()
    rerender(<SidebarFixture active="Projects" />)
    expect(readBar(item('Projects'))).not.toBeNull()
    expect(measure()).toEqual(inactive)

    // And next to its inactive neighbours: content starts at the same x.
    const startOf = (name: string, selector: string) =>
      item(name).querySelector(selector)!.getBoundingClientRect().left
    for (const selector of ['[data-icon]', '.truncate']) {
      expect(startOf('Projects', selector)).toBe(startOf('Dashboard', selector))
    }
    expect(box(item('Projects')).width).toBe(box(item('Dashboard')).width)
    expect(box(item('Projects')).height).toBe(box(item('Dashboard')).height)
  })

  it('stays under hover and keyboard focus', async () => {
    render(<SidebarFixture />)
    const active = item('Projects')
    const primary = primaryOf(DEFAULT_LIGHT)
    await whileHovered(active, () => {
      expectStartBar(active, primary)
      // Hover repaints the item in `muted`; the bar still has to stand out.
      expect(contrast(primary, paintedBackground(active))).toBeGreaterThanOrEqual(3)
    })
    await tabTo(active)
    expectStartBar(active, primary)
  })

  it('is a border, so forced colors keeps it', async () => {
    render(<SidebarFixture />)
    const active = item('Projects')
    await withForcedColors(() => {
      const pseudo = getComputedStyle(active, '::before')
      expect(pseudo.borderInlineStartStyle).toBe('solid')
      expect(pseudo.borderInlineStartWidth).toBe('2px')
      // Repainted in a system color that stands out from the system canvas.
      const color = resolveColor(pseudo.borderInlineStartColor).rgb
      expect(contrast(color, paintedBackground(active))).toBeGreaterThanOrEqual(3)
    })
  })
})

describe('Sidebar: items that are not active', () => {
  it('have no bar — at rest, hovered, or focused', async () => {
    render(<SidebarFixture />)
    const inactive = item('Dashboard')
    expect(readBar(inactive)).toBeNull()
    await whileHovered(inactive, () => expect(readBar(inactive)).toBeNull())
    await tabTo(inactive)
    expect(readBar(inactive)).toBeNull()
    // Nor anything else that could pass for one.
    const computed = getComputedStyle(inactive)
    expect(computed.boxShadow).toBe('none')
    expect(parseFloat(computed.borderInlineStartWidth)).toBe(0)
    expect(getComputedStyle(inactive, '::after').content).toBe('none')
  })

  it('have no bar while collapsed or under dir="rtl"', () => {
    for (const props of [{ collapsed: true }, { dir: 'rtl' as const }]) {
      const { unmount } = render(<SidebarFixture {...props} />)
      for (const name of ['Dashboard', 'Analytics']) {
        expect(readBar(item(name)), `${name} ${JSON.stringify(props)}`).toBeNull()
      }
      unmount()
    }
  })
})

// --- AdminLayout rail -------------------------------------------------------

const railProps: AdminLayoutProps = {
  sidebarVariant: 'rail',
  currentPath: '/market/tw',
  brand: { name: 'Acme', shortName: 'A' },
  navigation: [
    {
      label: 'Market',
      path: '/market',
      icon: <Icon />,
      items: [{ path: '/market/tw', label: 'TW' }],
    },
    {
      label: 'Research',
      icon: <Icon />,
      items: [{ path: '/research/reports', label: 'Reports' }],
    },
  ],
  onNavigate: () => {},
  onLogout: () => {},
  hideToast: true,
  children: <p>Page</p>,
}

describe('AdminLayout rail: the active group', () => {
  it.each([DEFAULT_LIGHT, VIOLET_DARK])('$id: the same bar, and aria-current', (themed) => {
    setTheme(themed)
    render(<AdminLayout {...railProps} />)
    const active = screen.getByRole('button', { name: 'Market' })
    const primary = primaryOf(themed)
    expectStartBar(active, primary)
    expect(contrast(primary, paintedBackground(active))).toBeGreaterThanOrEqual(3)
    expect(active.getAttribute('aria-current')).toBe('page')
  })

  it('takes no room, and the other group has no bar', async () => {
    render(<AdminLayout {...railProps} />)
    const active = screen.getByRole('button', { name: 'Market' })
    const inactive = screen.getByRole('button', { name: 'Research' })
    expect(box(active).width).toBe(box(inactive).width)
    expect(box(active).height).toBe(box(inactive).height)
    expect(box(active.querySelector('[data-icon]')!).left).toBe(
      box(inactive.querySelector('[data-icon]')!).left
    )
    expect(inactive.hasAttribute('aria-current')).toBe(false)
    expect(readBar(inactive)).toBeNull()
    await whileHovered(inactive, () => expect(readBar(inactive)).toBeNull())
    await tabTo(inactive)
    expect(readBar(inactive)).toBeNull()
  })

  it('draws the bar on a link rendered through renderLink', () => {
    render(
      <AdminLayout
        {...railProps}
        renderLink={({ href, className, children }) => (
          <a href={href} className={className} data-testid={href}>
            {children}
          </a>
        )}
      />
    )
    expectStartBar(screen.getByTestId('/market'), primaryOf(DEFAULT_LIGHT))
  })

  it('puts the bar on the right edge under dir="rtl"', () => {
    render(
      <div dir="rtl">
        <AdminLayout {...railProps} />
      </div>
    )
    expectStartBar(
      screen.getByRole('button', { name: 'Market' }),
      primaryOf(DEFAULT_LIGHT),
      'right'
    )
  })
})

// --- Navbar -----------------------------------------------------------------

const NavbarFixture = ({ children }: { children: ReactNode }) => (
  <Navbar>
    <NavbarContent>{children}</NavbarContent>
  </Navbar>
)

describe('Navbar: the active link or item', () => {
  it.each(PRESET_CASES)('$id: NavbarLink has a 2px bar along its bottom', (themed) => {
    setTheme(themed)
    render(
      <NavbarFixture>
        <NavbarLink href="#a" active>
          Dashboard
        </NavbarLink>
        <NavbarLink href="#b">Projects</NavbarLink>
      </NavbarFixture>
    )
    const active = screen.getByRole('link', { name: 'Dashboard' })
    const primary = primaryOf(themed)
    expectBottomBar(active, primary)
    expect(contrast(primary, paintedBackground(active))).toBeGreaterThanOrEqual(3)
    expect(readBar(screen.getByRole('link', { name: 'Projects' }))).toBeNull()
  })

  it('NavbarItem has the same bar', () => {
    render(
      <NavbarFixture>
        <NavbarItem active data-testid="item">
          Reports
        </NavbarItem>
        <NavbarItem data-testid="other">Billing</NavbarItem>
      </NavbarFixture>
    )
    expectBottomBar(screen.getByTestId('item'), primaryOf(DEFAULT_LIGHT))
    expect(readBar(screen.getByTestId('other'))).toBeNull()
  })

  it('an active link inside an active item: one bar, drawn by the item', () => {
    render(
      <NavbarFixture>
        <NavbarItem active data-testid="item">
          <NavbarLink href="#a" active>
            Dashboard
          </NavbarLink>
        </NavbarItem>
      </NavbarFixture>
    )
    expectBottomBar(screen.getByTestId('item'), primaryOf(DEFAULT_LIGHT))
    expect(readBar(screen.getByRole('link', { name: 'Dashboard' }))).toBeNull()
  })

  it('an active link inside an item that is not active draws its own bar', () => {
    render(
      <NavbarFixture>
        <NavbarItem data-testid="item">
          <NavbarLink href="#a" active>
            Dashboard
          </NavbarLink>
        </NavbarItem>
      </NavbarFixture>
    )
    expect(readBar(screen.getByTestId('item'))).toBeNull()
    expectBottomBar(screen.getByRole('link', { name: 'Dashboard' }), primaryOf(DEFAULT_LIGHT))
  })

  it('takes no room, and inactive links have no bar — also hovered or focused', async () => {
    const { rerender } = render(
      <NavbarFixture>
        <NavbarLink href="#a">Dashboard</NavbarLink>
        <NavbarLink href="#b">Projects</NavbarLink>
        <NavbarItem data-testid="item">Reports</NavbarItem>
      </NavbarFixture>
    )
    const link = screen.getByRole('link', { name: 'Dashboard' })
    const measure = () => ({
      link: box(link),
      next: box(screen.getByRole('link', { name: 'Projects' })),
      item: box(screen.getByTestId('item')),
    })
    const inactive = measure()

    expect(readBar(link)).toBeNull()
    await whileHovered(link, () => expect(readBar(link)).toBeNull())
    await tabTo(link)
    expect(readBar(link)).toBeNull()

    rerender(
      <NavbarFixture>
        <NavbarLink href="#a" active>
          Dashboard
        </NavbarLink>
        <NavbarLink href="#b">Projects</NavbarLink>
        <NavbarItem active data-testid="item">
          Reports
        </NavbarItem>
      </NavbarFixture>
    )
    expect(readBar(link)).not.toBeNull()
    expect(measure()).toEqual(inactive)
  })
})

// --- Focus frame ------------------------------------------------------------

describe('focus frame of Sidebar and the AdminLayout rail', () => {
  const cases = [
    { name: 'SidebarItem', ui: <SidebarFixture />, target: () => item('Dashboard') },
    { name: 'SidebarItem, active', ui: <SidebarFixture />, target: () => item('Projects') },
    {
      name: 'SidebarItem, collapsed',
      ui: <SidebarFixture collapsed />,
      target: () => item('Dashboard'),
    },
    {
      name: 'SidebarToggle',
      ui: <SidebarFixture />,
      target: () => screen.getByRole('button', { name: /toggle/i }),
    },
    {
      name: 'rail group',
      ui: <AdminLayout {...railProps} />,
      target: () => screen.getByRole('button', { name: 'Research' }),
    },
    {
      name: 'rail group, active',
      ui: <AdminLayout {...railProps} />,
      target: () => screen.getByRole('button', { name: 'Market' }),
    },
    {
      name: 'rail logout',
      ui: <AdminLayout {...railProps} />,
      target: () => screen.getByRole('button', { name: 'Logout' }),
    },
  ]

  describe.each([DEFAULT_LIGHT, VIOLET_DARK])('$id', (themed) => {
    it.each(cases)(
      '$name: 2px solid outline in the ring color, on its edge, at once',
      async (c) => {
        setTheme(themed)
        render(c.ui)
        const target = c.target()
        expect(getComputedStyle(target).outlineStyle).toBe('none')
        await tabTo(target)
        // Read straight away: the frame must not fade in.
        const outline = readOutline(target)
        expect(outline.style).toBe('solid')
        expect(outline.width).toBe(2)
        expect(outline.offset).toBe(0)
        expect(outline.alpha).toBe(1)
        expect(channelDistance(outline.color, tokenColor(themed.tokens.ring))).toBeLessThanOrEqual(
          1
        )
        expect(outline.contrast).toBeGreaterThanOrEqual(3)
        expect(getComputedStyle(target).boxShadow).toBe('none')
      }
    )
  })

  it('no frame after a mouse click', async () => {
    render(<SidebarFixture />)
    for (const target of [item('Dashboard'), screen.getByRole('button', { name: /toggle/i })]) {
      await clickAndPark(target)
      expect(document.activeElement).toBe(target)
      expect(getComputedStyle(target).outlineStyle).toBe('none')
      expect(getComputedStyle(target).boxShadow).toBe('none')
    }
  })

  it('the frame survives forced colors', async () => {
    render(<SidebarFixture />)
    const target = item('Dashboard')
    await withForcedColors(async () => {
      await tabTo(target)
      const computed = getComputedStyle(target)
      expect(computed.outlineStyle).toBe('solid')
      expect(parseFloat(computed.outlineWidth)).toBeGreaterThanOrEqual(2)
    })
  })

  it('on the active item the frame is the ring color and the bar stays primary', async () => {
    render(<SidebarFixture />)
    const target = item('Projects')
    await tabTo(target)
    const ring = tokenColor(DEFAULT_LIGHT.tokens.ring)
    expect(channelDistance(readOutline(target).color, ring)).toBeLessThanOrEqual(1)
    expect(channelDistance(readBar(target)!.color, ring)).toBeGreaterThan(40)
  })
})
