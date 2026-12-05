import { render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, it, expect } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from '../components/admin-layout/AdminLayout'
import { Navbar, NavbarContent, NavbarItem, NavbarLink } from '../components/navbar/Navbar'
import { cn } from '../utils/cn'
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
import { readBar, type Bar } from './__fixtures__/pseudo-bar'
import { PRESET_CASES, resetTheme, setTheme, type ThemeCase } from './__fixtures__/theme-matrix'

// The "you are here" bar of Sidebar, the AdminLayout rail and Navbar
// (`utils/current-marker.ts`), and the focus frame of the same three.
//
// The bar is read with `readBar()` — see `__fixtures__/pseudo-bar.ts` for what
// that reading can and cannot see.

const DEFAULT_LIGHT = PRESET_CASES.find((themed) => themed.id === 'default light')!
const VIOLET_DARK = PRESET_CASES.find((themed) => themed.id === 'violet dark')!

afterEach(() => {
  resetTheme()
})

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

/**
 * 2px high, as wide as the item, its lower edge on the Navbar's lower edge
 * (the outside of the border box) — tab style, whatever the Navbar's height.
 * In a bordered Navbar it covers the 1px bottom border.
 */
function expectNavbarBar(item: Element, navbar: Element, color: Rgb) {
  const bar = readBar(item)
  expectSolid(bar, color)
  const host = box(item)
  expect(bar.height).toBe(2)
  expect(bar.left).toBe(0)
  expect(bar.width).toBeCloseTo(host.width, 1)
  // The AC allows 1px; the bar is drawn exactly on the edge.
  expect(host.top + bar.top + bar.height).toBeCloseTo(navbar.getBoundingClientRect().bottom, 1)
  return bar
}

/** The box of an element's first line of text — where the text is painted. */
function textBox(element: Element) {
  const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT).nextNode()!
  const range = document.createRange()
  range.selectNodeContents(text)
  const { left, top, bottom } = range.getBoundingClientRect()
  return { left, top, bottom }
}

const navbar = () => screen.getByRole('banner')

const NavbarFixture = ({
  children,
  height,
  bordered,
}: {
  children: ReactNode
  height?: string
  bordered?: boolean
}) => (
  <Navbar height={height} bordered={bordered}>
    <NavbarContent>{children}</NavbarContent>
  </Navbar>
)

/**
 * The soot baseline's Navbar, written out: before the bar moved to the
 * Navbar's edge, NavbarContent and the links in it were only as tall as their
 * text, centered in the bar. Text must still be painted where it was here.
 */
const SootNavbarReference = ({ height, bordered }: { height: string; bordered: boolean }) => (
  <div
    data-testid="reference"
    className={cn('bg-background flex items-center px-4', bordered && 'border-b')}
    style={{ height }}
  >
    <div className="flex items-center gap-4">
      <a href="#a" className="text-muted-foreground text-sm font-medium">
        Dashboard
      </a>
      <a href="#b" className="text-foreground text-sm font-medium">
        Projects
      </a>
    </div>
  </div>
)

const GEOMETRY = ['64px', '48px', '80px'].flatMap((height) =>
  [true, false].flatMap((bordered) =>
    (['link', 'item around link'] as const).map((shape) => ({ height, bordered, shape }))
  )
)

describe('Navbar: the active link or item', () => {
  it.each(PRESET_CASES)('$id: a 2px bar in the primary color on the Navbar edge', (themed) => {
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
    expectNavbarBar(active, navbar(), primary)
    // Against the Navbar's own surface, which is what the bar lies on.
    expect(contrast(primary, paintedBackground(navbar()))).toBeGreaterThanOrEqual(3)
    expect(readBar(screen.getByRole('link', { name: 'Projects' }))).toBeNull()
  })

  it.each(GEOMETRY)(
    'height $height, bordered $bordered, $shape: on the edge, text where it was',
    ({ height, bordered, shape }) => {
      const link = (
        <NavbarLink href="#b" active>
          Projects
        </NavbarLink>
      )
      render(
        <>
          <NavbarFixture height={height} bordered={bordered}>
            <NavbarLink href="#a">Dashboard</NavbarLink>
            {shape === 'link' ? (
              link
            ) : (
              <NavbarItem active data-testid="item">
                {link}
              </NavbarItem>
            )}
          </NavbarFixture>
          <SootNavbarReference height={height} bordered={bordered} />
        </>
      )
      const nav = navbar()
      const reference = screen.getByTestId('reference')
      const active = within(nav).getByRole('link', { name: 'Projects' })
      const marked = shape === 'link' ? active : screen.getByTestId('item')
      expectNavbarBar(marked, nav, primaryOf(DEFAULT_LIGHT))

      // The Navbar keeps its height.
      expect(box(nav).height).toBe(parseFloat(height))
      // Text is painted where the soot baseline painted it, relative to the bar.
      const offset = box(reference).top - box(nav).top
      for (const name of ['Dashboard', 'Projects']) {
        const now = textBox(within(nav).getByRole('link', { name }))
        const then = textBox(within(reference).getByText(name))
        expect(Math.abs(now.top - (then.top - offset)), `${name} top`).toBeLessThanOrEqual(1)
        expect(Math.abs(now.left - then.left), `${name} left`).toBeLessThanOrEqual(1)
      }
      if (height === '64px') {
        const barTop = box(marked).top + readBar(marked)!.top
        expect(barTop - textBox(active).bottom).toBeGreaterThanOrEqual(8)
      }
    }
  )

  it('NavbarItem has the same bar', () => {
    render(
      <NavbarFixture>
        <NavbarItem active data-testid="item">
          Reports
        </NavbarItem>
        <NavbarItem data-testid="other">Billing</NavbarItem>
      </NavbarFixture>
    )
    expectNavbarBar(screen.getByTestId('item'), navbar(), primaryOf(DEFAULT_LIGHT))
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
    expectNavbarBar(screen.getByTestId('item'), navbar(), primaryOf(DEFAULT_LIGHT))
    expect(readBar(screen.getByRole('link', { name: 'Dashboard' }))).toBeNull()
    const bars = [...navbar().querySelectorAll('*')].filter((el) => readBar(el) !== null)
    expect(bars).toHaveLength(1)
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
    expectNavbarBar(
      screen.getByRole('link', { name: 'Dashboard' }),
      navbar(),
      primaryOf(DEFAULT_LIGHT)
    )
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
      navbar: box(navbar()),
      link: box(link),
      text: textBox(link),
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

  it('outside a NavbarContent the items do not reach the edge (documented limit)', () => {
    render(
      <Navbar>
        <div className="flex items-center">
          <NavbarLink href="#a" active>
            Dashboard
          </NavbarLink>
        </div>
      </Navbar>
    )
    const active = screen.getByRole('link', { name: 'Dashboard' })
    const bar = readBar(active)!
    // Still a bar, on the link's own bottom edge — above the Navbar's edge.
    expect(bar.top + bar.height).toBeCloseTo(box(active).height + 1, 1)
    expect(box(active).top + bar.top + bar.height).toBeLessThan(
      navbar().getBoundingClientRect().bottom - 1
    )
  })
})

// --- Navbar link content ----------------------------------------------------

/** Pre-S4b layout of a link's content: an inline `<a>` as a flex item. */
const InlineLinkReference = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-4">
    <a href="#ref" data-testid="reference-link" className="text-sm font-medium">
      {children}
    </a>
  </div>
)

const InlineIcon = () => (
  <span data-icon style={{ display: 'inline-block', width: 16, height: 16 }} />
)

const MIXED = (
  <>
    <InlineIcon /> Docs <b>3</b>
  </>
)

const renderedThrough = ({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) => (
  <a href={href} className={className} data-testid="custom-link">
    {children}
  </a>
)

describe('Navbar link: content keeps inline layout', () => {
  it.each(['native', 'renderLink'] as const)(
    '%s: icon, text and element keep the spaces between them',
    (path) => {
      render(
        <>
          <NavbarFixture>
            <NavbarLink href="#a" renderLink={path === 'renderLink' ? renderedThrough : undefined}>
              {MIXED}
            </NavbarLink>
          </NavbarFixture>
          <InlineLinkReference>{MIXED}</InlineLinkReference>
        </>
      )
      const link = within(navbar()).getByRole('link')
      const reference = screen.getByTestId('reference-link')
      expect(box(link).width).toBeCloseTo(box(reference).width, 1)
      // Icon to text: the same gap as an inline link, and not zero.
      const gap = (anchor: Element) => {
        const text = document.createTreeWalker(anchor, NodeFilter.SHOW_TEXT).nextNode()!
        const range = document.createRange()
        const start = text.textContent!.indexOf('Docs')
        range.setStart(text, start)
        range.setEnd(text, start + 4)
        return (
          range.getBoundingClientRect().left -
          anchor.querySelector('[data-icon]')!.getBoundingClientRect().right
        )
      }
      expect(gap(link)).toBeGreaterThan(2)
      expect(gap(link)).toBeCloseTo(gap(reference), 1)
    }
  )

  it('a text-only link measures as before: same width, same text position', () => {
    render(
      <>
        <NavbarFixture>
          <NavbarLink href="#a">Dashboard</NavbarLink>
        </NavbarFixture>
        <InlineLinkReference>Dashboard</InlineLinkReference>
      </>
    )
    const link = within(navbar()).getByRole('link')
    const reference = screen.getByTestId('reference-link')
    expect(box(link).width).toBeCloseTo(box(reference).width, 1)
    expect(textBox(link).left - box(link).left).toBeCloseTo(
      textBox(reference).left - box(reference).left,
      1
    )
  })
})

// --- Navbar link focus frame ------------------------------------------------

describe('Navbar link: the focus frame', () => {
  // The link spans the Navbar's height, so the frame is drawn by the span
  // around its content, on that span's edge (Proposal revision 3, Q14).
  const content = (link: Element) => link.firstElementChild!

  /** The frame, 2px around the box, lies inside the viewport on all four sides. */
  function expectInViewport(indicator: Element, width: number) {
    const { left, top, right, bottom } = indicator.getBoundingClientRect()
    expect(top - width, 'top').toBeGreaterThanOrEqual(0)
    expect(left - width, 'left').toBeGreaterThanOrEqual(0)
    expect(right + width, 'right').toBeLessThanOrEqual(window.innerWidth)
    expect(bottom + width, 'bottom').toBeLessThanOrEqual(window.innerHeight)
  }

  it.each(PRESET_CASES)(
    '$id: 2px solid ring-color frame, on the content, inside the viewport',
    async (themed) => {
      setTheme(themed)
      render(
        <NavbarFixture>
          <NavbarLink href="#a">Dashboard</NavbarLink>
          <NavbarLink href="#b" active>
            Projects
          </NavbarLink>
        </NavbarFixture>
      )
      // The Navbar is at the very top of the page.
      expect(box(navbar()).top).toBe(0)
      for (const name of ['Dashboard', 'Projects']) {
        const link = screen.getByRole('link', { name })
        const indicator = content(link)
        expect(getComputedStyle(indicator).outlineStyle).toBe('none')
        await tabTo(link)
        const outline = readOutline(indicator)
        expect(outline.style).toBe('solid')
        expect(outline.width).toBe(2)
        expect(outline.offset).toBe(0)
        expect(outline.alpha).toBe(1)
        expect(channelDistance(outline.color, tokenColor(themed.tokens.ring))).toBeLessThanOrEqual(
          1
        )
        expect(outline.contrast).toBeGreaterThanOrEqual(3)
        // The link itself draws nothing — not the browser default either.
        expect(getComputedStyle(link).outlineStyle).toBe('none')
        expect(getComputedStyle(link).boxShadow).toBe('none')
        expectInViewport(indicator, outline.width)
      }
    }
  )

  it('the frame clears the text by at least 2px on every side', async () => {
    // Verify round-01, O-3: on the span's bare edge the frame touched the
    // first and last glyphs ("Orders": the O and the s).
    render(
      <NavbarFixture>
        <NavbarLink href="#a">Orders</NavbarLink>
        <NavbarLink href="#b" active>
          Settings
        </NavbarLink>
      </NavbarFixture>
    )
    for (const name of ['Orders', 'Settings']) {
      const link = screen.getByRole('link', { name })
      await tabTo(link)
      const indicator = content(link)
      const outline = readOutline(indicator)
      expect(outline.style).toBe('solid')
      // The frame's inner edge is the span's border box pushed out by the offset.
      const frame = indicator.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(indicator)
      const text = range.getBoundingClientRect()
      const inner = {
        left: frame.left - outline.offset,
        top: frame.top - outline.offset,
        right: frame.right + outline.offset,
        bottom: frame.bottom + outline.offset,
      }
      expect(text.left - inner.left, `${name} left`).toBeGreaterThanOrEqual(2)
      expect(inner.right - text.right, `${name} right`).toBeGreaterThanOrEqual(2)
      expect(text.top - inner.top, `${name} top`).toBeGreaterThanOrEqual(2)
      expect(inner.bottom - text.bottom, `${name} bottom`).toBeGreaterThanOrEqual(2)
    }
  })

  it('renderLink: the same frame', async () => {
    render(
      <NavbarFixture>
        <NavbarLink href="#a" active renderLink={renderedThrough}>
          Dashboard
        </NavbarLink>
      </NavbarFixture>
    )
    const link = screen.getByTestId('custom-link')
    await tabTo(link)
    const outline = readOutline(content(link))
    expect(outline.style).toBe('solid')
    expect(outline.width).toBe(2)
    expect(outline.offset).toBe(0)
    expect(getComputedStyle(link).outlineStyle).toBe('none')
    expectInViewport(content(link), 2)
  })

  it('no frame after a mouse click', async () => {
    render(
      <NavbarFixture>
        <NavbarLink href="#a" onClick={(event) => event.preventDefault()}>
          Dashboard
        </NavbarLink>
      </NavbarFixture>
    )
    const link = screen.getByRole('link')
    await clickAndPark(link)
    expect(document.activeElement).toBe(link)
    expect(getComputedStyle(content(link)).outlineStyle).toBe('none')
    expect(getComputedStyle(link).outlineStyle).toBe('none')
  })

  it('the frame survives forced colors', async () => {
    render(
      <NavbarFixture>
        <NavbarLink href="#a">Dashboard</NavbarLink>
      </NavbarFixture>
    )
    const link = screen.getByRole('link')
    await withForcedColors(async () => {
      await tabTo(link)
      const computed = getComputedStyle(content(link))
      expect(computed.outlineStyle).toBe('solid')
      expect(parseFloat(computed.outlineWidth)).toBeGreaterThanOrEqual(2)
    })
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
