import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import { Button } from '../components/button/Button'
import { Calendar } from '../components/calendar/Calendar'
import { CopyButton } from '../components/copy-button/CopyButton'
import { DatePicker } from '../components/date-picker/DatePicker'
import { DateRangePicker } from '../components/date-picker/DateRangePicker'
import { Tree } from '../components/tree/Tree'
import {
  channelDistance,
  contrast,
  paintedBackground,
  resolveColor,
  tokenColor,
  type Rgb,
} from './__fixtures__/browser-color'
import { parkPointer, tabTo, whileHovered, withForcedColors } from './__fixtures__/interaction'
import { readBar } from './__fixtures__/pseudo-bar'
import {
  PRESET_CASES,
  SurfaceBlock,
  resetTheme,
  setTheme,
  type ThemeCase,
} from './__fixtures__/theme-matrix'

// The small signals that say "link", "selected" and "today" without leaning on
// color (interaction-signals Design 3.3 to 3.5):
//
//   - text links (`utils/link-text.ts`) are underlined at rest, 2px on hover
//   - the selected row of a Tree carries a bar on its start edge
//   - today's cell in DatePicker and DateRangePicker is outlined, as it is in
//     Calendar, and all three name it with `aria-current="date"`
//
// Hover is a real pointer, focus a real Tab key. The month shown is the real
// current one — "today" is whatever day the suite runs on.

const DEFAULT_LIGHT = PRESET_CASES.find((themed) => themed.id === 'default light')!
const DEFAULT_DARK = PRESET_CASES.find((themed) => themed.id === 'default dark')!

afterEach(() => {
  resetTheme()
})

const primaryOf = (themed: ThemeCase) => tokenColor(themed.tokens.primary)
const accentInkOf = (themed: ThemeCase) => tokenColor(themed.tokens['accent-foreground'])
const colorOf = (value: string): Rgb => resolveColor(value).rgb
const box = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { left, top, width, height }
}

// --- Text links -------------------------------------------------------------

const todayButton = () => screen.getByRole('button', { name: 'Today' })

const LINKS: { name: string; ui: ReactElement; target: () => HTMLElement }[] = [
  {
    name: 'Button variant="link"',
    ui: <Button variant="link">View details</Button>,
    target: () => screen.getByRole('button', { name: 'View details' }),
  },
  {
    name: 'CopyButton variant="link"',
    ui: <CopyButton value="token" variant="link" />,
    target: () => screen.getByRole('button'),
  },
  { name: 'DatePicker "Today"', ui: <DatePicker defaultOpen />, target: todayButton },
  {
    name: 'DateRangePicker "Today" (input variant)',
    ui: <DateRangePicker defaultOpen />,
    target: todayButton,
  },
  {
    name: 'DateRangePicker "Today" (calendar variant)',
    ui: <DateRangePicker variant="calendar" defaultOpen />,
    target: todayButton,
  },
]

/** Underlined, 4px below the baseline, in the element's own `primary` text color. */
function expectUnderlined(link: Element, primary: Rgb) {
  const computed = getComputedStyle(link)
  expect(computed.textDecorationLine).toContain('underline')
  expect(computed.textDecorationStyle).toBe('solid')
  expect(computed.textUnderlineOffset).toBe('4px')
  expect(channelDistance(colorOf(computed.color), primary)).toBeLessThanOrEqual(1)
  // The line is the text color, not a color of its own.
  expect(channelDistance(colorOf(computed.textDecorationColor), primary)).toBeLessThanOrEqual(1)
}

describe('text links', () => {
  describe.each([DEFAULT_LIGHT, DEFAULT_DARK])('$id', (themed) => {
    it.each(LINKS)('$name: underlined at rest, 2px thick under the pointer', async (c) => {
      setTheme(themed)
      render(c.ui)
      const link = c.target()
      const primary = primaryOf(themed)

      expectUnderlined(link, primary)
      // At rest the thickness is the font's own.
      expect(getComputedStyle(link).textDecorationThickness).toBe('auto')

      await whileHovered(link, () => {
        expectUnderlined(link, primary)
        expect(getComputedStyle(link).textDecorationThickness).toBe('2px')
      })
      expect(getComputedStyle(link).textDecorationThickness).toBe('auto')
    })
  })

  it('the hover thickness arrives at once', async () => {
    // Button carries `transition`; a thickness that eased in would read
    // between `auto` and 2px here, because nothing waits for it.
    render(<Button variant="link">View details</Button>)
    const link = screen.getByRole('button', { name: 'View details' })
    await userEvent.hover(link)
    try {
      expect(getComputedStyle(link).textDecorationThickness).toBe('2px')
    } finally {
      await parkPointer()
    }
  })

  it.each([
    {
      name: 'Button',
      ui: (
        <Button variant="link" disabled>
          View details
        </Button>
      ),
    },
    { name: 'CopyButton', ui: <CopyButton value="token" variant="link" disabled /> },
  ])('$name: a disabled link keeps its underline, at half opacity', ({ ui }) => {
    render(ui)
    const link = screen.getByRole('button')
    expectUnderlined(link, primaryOf(DEFAULT_LIGHT))
    expect(getComputedStyle(link).opacity).toBe('0.5')
  })

  // A link has no button box. CopyButton's `link` used to keep its size's
  // height, padding and radius (they outranked the link's overrides); it now
  // measures as Button's does (Proposal revision 3, Q9, AC-47). The icon size
  // has no text, so it is compared with a Button holding the same icon.
  const BOX = ['height', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] as const
  const RADII = [
    'borderTopLeftRadius',
    'borderTopRightRadius',
    'borderBottomRightRadius',
    'borderBottomLeftRadius',
  ] as const
  const boxOf = (element: Element) => {
    const computed = getComputedStyle(element)
    return Object.fromEntries([...BOX, ...RADII].map((key) => [key, computed[key]]))
  }

  it.each(['sm', 'md', 'lg', 'icon'] as const)(
    'CopyButton variant="link" size="%s": the same box as Button variant="link"',
    (size) => {
      render(
        <>
          <Button variant="link" size={size} data-testid="button">
            {size === 'icon' ? <svg width={16} height={16} aria-hidden /> : 'Copy'}
          </Button>
          <CopyButton value="token" variant="link" size={size} data-testid="copy" />
        </>
      )
      const button = boxOf(screen.getByTestId('button'))
      const copy = boxOf(screen.getByTestId('copy'))
      expect(copy).toEqual(button)
      for (const key of [...BOX.slice(1), ...RADII]) expect(copy[key], key).toBe('0px')
      if (size === 'md') expect(copy.height).toBe('20px')
    }
  )

  it('the other variants are not underlined, at rest or hovered', async () => {
    render(
      <>
        <Button variant="ghost">Ghost</Button>
        <Button variant="outline">Outline</Button>
        <CopyButton value="token" variant="ghost" aria-label="Copy ghost" />
      </>
    )
    for (const button of screen.getAllByRole('button')) {
      expect(getComputedStyle(button).textDecorationLine).toBe('none')
      await whileHovered(button, () =>
        expect(getComputedStyle(button).textDecorationLine).toBe('none')
      )
    }
  })

  it('the "Clear" shortcut of DateRangePicker is not a link', () => {
    render(<DateRangePicker variant="calendar" defaultOpen />)
    const clear = screen.getByRole('button', { name: 'Clear dates' })
    expect(getComputedStyle(clear).textDecorationLine).toBe('none')
  })

  // The link's color is `primary`, used as text. That is each preset's own
  // token and nothing here changes it; what it gives as text contrast is
  // measured below, as painted (8-bit). The presets listed do not reach 4.5:1
  // on that surface — a property of their `primary`, older than the underline,
  // and the reason the underline matters. The list is pinned both ways: a
  // preset leaving it, or joining it, fails here.
  const BELOW_AA: Record<'background' | 'card', string[]> = {
    background: ['violet dark', 'ocean light', 'forest light'],
    card: ['violet dark', 'forest light'],
  }

  describe.each(['background', 'card'] as const)('link text contrast on %s', (surface) => {
    it.each(PRESET_CASES)('$id', (themed) => {
      setTheme(themed)
      render(
        <SurfaceBlock surface={surface}>
          <Button variant="link">View details</Button>
        </SurfaceBlock>
      )
      const link = screen.getByRole('button', { name: 'View details' })
      const text = colorOf(getComputedStyle(link).color)
      expect(channelDistance(text, primaryOf(themed))).toBeLessThanOrEqual(1)
      const ratio = contrast(text, paintedBackground(link))
      if (BELOW_AA[surface].includes(themed.id)) {
        expect(ratio).toBeLessThan(4.5)
        // Still enough to tell a link from its surface as a shape.
        expect(ratio).toBeGreaterThanOrEqual(3)
      } else {
        expect(ratio).toBeGreaterThanOrEqual(4.5)
      }
    })
  })
})

// --- Tree -------------------------------------------------------------------

const NODES = [
  {
    key: 'docs',
    label: 'Docs',
    children: [
      { key: 'guide', label: 'Guide' },
      { key: 'api', label: 'API' },
    ],
  },
  { key: 'src', label: 'Source' },
]

function TreeFixture({
  selected = 'guide',
  showLines,
  dir,
}: {
  selected?: string | null
  showLines?: boolean
  dir?: 'rtl'
}) {
  return (
    <div dir={dir} className="bg-card" style={{ width: 320 }}>
      <Tree
        data={NODES}
        defaultExpandedKeys={['docs']}
        selectedKey={selected ?? ''}
        showLines={showLines}
      />
    </div>
  )
}

const row = (label: string) => screen.getByText(label).closest('[role="treeitem"]')!

/** 2px wide, on the row's left (or right) edge, exactly as tall as the row. */
function expectRowBar(element: Element, color: Rgb, edge: 'left' | 'right' = 'left') {
  const bar = readBar(element)
  expect(bar, 'bar').not.toBeNull()
  const host = box(element)
  expect(bar!.style).toBe('solid')
  expect(bar!.alpha).toBe(1)
  expect(channelDistance(bar!.color, color)).toBeLessThanOrEqual(1)
  expect(bar!.width).toBe(2)
  expect(bar!.left).toBe(edge === 'left' ? 0 : host.width - 2)
  expect(bar!.top).toBe(0)
  expect(bar!.height).toBe(host.height)
}

describe('Tree: the selected row', () => {
  // The bar lies on the row's `accent` fill, so it takes the color each theme
  // pairs with that fill, `accent-foreground` (Proposal revision 3, Q6). In
  // the default theme that is the same ink as `primary`; in the other presets
  // `accent` is saturated and a `primary` bar on it fell to 1.02–2.89:1.
  it.each(PRESET_CASES)(
    '$id: a 2px bar in the accent-foreground color, as tall as the row',
    (themed) => {
      setTheme(themed)
      render(<TreeFixture />)
      const selected = row('Guide')
      const ink = accentInkOf(themed)

      expectRowBar(selected, ink)
      expect(selected.getAttribute('aria-selected')).toBe('true')
      // The fill it already had is untouched.
      expect(
        channelDistance(paintedBackground(selected), tokenColor(themed.tokens.accent))
      ).toBeLessThanOrEqual(1)
      expect(contrast(ink, paintedBackground(selected))).toBeGreaterThanOrEqual(3)
    }
  )

  // Hovering the selected row repaints it at half the `accent` (an existing
  // `hover:bg-accent/50`, outside this change). The bar is measured on that
  // too. Half a light `accent` over a dark `card` is a mid tone, and in
  // neutral dark the bar on it stays just under 3:1 (2.95) — while hovered
  // only; at rest it is 7.07. Pinned both ways, like the lists above.
  const HOVERED_BELOW_3 = ['neutral dark']

  it.each(PRESET_CASES)('$id: the bar on the hovered selected row', async (themed) => {
    setTheme(themed)
    render(<TreeFixture />)
    const selected = row('Guide')
    const ink = accentInkOf(themed)
    await whileHovered(selected, () => {
      expectRowBar(selected, ink)
      const ratio = contrast(ink, paintedBackground(selected))
      if (HOVERED_BELOW_3.includes(themed.id)) {
        expect(ratio).toBeLessThan(3)
        expect(ratio).toBeGreaterThanOrEqual(2.9)
      } else {
        expect(ratio).toBeGreaterThanOrEqual(3)
      }
    })
  })

  it('sits on the row edge, not at the indented content', () => {
    render(<TreeFixture />)
    const selected = row('Guide')
    // A second-level row: its content starts 24px further in than the root's.
    expect(parseFloat(getComputedStyle(selected).paddingLeft)).toBe(32)
    expectRowBar(selected, accentInkOf(DEFAULT_LIGHT))
    expect(box(selected).left).toBe(box(row('Docs')).left)
  })

  it('takes no room: the row and its label measure the same selected or not', () => {
    const { rerender } = render(<TreeFixture selected={null} />)
    const measure = () => ({
      row: box(row('Guide')),
      label: box(screen.getByText('Guide')),
      next: box(row('API')),
    })
    const unselected = measure()
    expect(readBar(row('Guide'))).toBeNull()
    rerender(<TreeFixture selected="guide" />)
    expect(readBar(row('Guide'))).not.toBeNull()
    expect(measure()).toEqual(unselected)
  })

  it('stays under hover and keyboard focus', async () => {
    render(<TreeFixture />)
    const selected = row('Guide')
    const ink = accentInkOf(DEFAULT_LIGHT)
    await whileHovered(selected, () => {
      expectRowBar(selected, ink)
      // Hover repaints the row at half the `accent`.
      expect(contrast(ink, paintedBackground(selected))).toBeGreaterThanOrEqual(3)
    })
    await tabTo(selected)
    expectRowBar(selected, ink)
    // The row keeps the browser's own focus outline (Proposal D7).
    expect(getComputedStyle(selected).outlineStyle).not.toBe('none')
  })

  it('puts the bar on the right edge under dir="rtl"', () => {
    render(<TreeFixture dir="rtl" />)
    expectRowBar(row('Guide'), accentInkOf(DEFAULT_LIGHT), 'right')
  })

  it('stands next to the connecting line of showLines', () => {
    render(<TreeFixture showLines />)
    const selected = row('Guide')
    const own = getComputedStyle(selected)
    const pseudo = getComputedStyle(selected, '::before')
    // The row's own 1px line, then the bar inside it — `readBar()` does not
    // take a bordered host, so the pseudo-element is read directly.
    expect(own.borderLeftWidth).toBe('1px')
    expect(own.borderLeftStyle).toBe('solid')
    expect(pseudo.position).toBe('absolute')
    expect(pseudo.left).toBe('0px')
    expect(pseudo.top).toBe('0px')
    expect(pseudo.bottom).toBe('0px')
    expect(pseudo.borderInlineStartWidth).toBe('2px')
    expect(pseudo.width).toBe('2px')
    expect(parseFloat(pseudo.height)).toBe(box(selected).height)
    // Unselected rows keep the line and get no bar.
    expect(getComputedStyle(row('API')).borderLeftWidth).toBe('1px')
    expect(getComputedStyle(row('API'), '::before').content).toBe('none')
  })

  it('is a border, so forced colors keeps it', async () => {
    render(<TreeFixture />)
    const selected = row('Guide')
    await withForcedColors(() => {
      const pseudo = getComputedStyle(selected, '::before')
      expect(pseudo.borderInlineStartStyle).toBe('solid')
      expect(pseudo.borderInlineStartWidth).toBe('2px')
    })
  })
})

describe('Tree: rows that are not selected', () => {
  it('have no bar — at rest, hovered, or focused', async () => {
    render(<TreeFixture />)
    for (const label of ['Docs', 'API', 'Source']) {
      expect(readBar(row(label)), label).toBeNull()
    }
    const other = row('API')
    await whileHovered(other, () => {
      expect(readBar(other)).toBeNull()
      // It is hovered: the row does change, just not with a bar.
      expect(resolveColor(getComputedStyle(other).backgroundColor).alpha).toBeGreaterThan(0)
    })
    await tabTo(other)
    expect(readBar(other)).toBeNull()
    // Nor anything else that could pass for one.
    const computed = getComputedStyle(other)
    expect(computed.boxShadow).toBe('none')
    expect(parseFloat(computed.borderInlineStartWidth)).toBe(0)
    expect(getComputedStyle(other, '::after').content).toBe('none')
  })

  it('a tree with no selection has no bar anywhere', () => {
    render(<TreeFixture selected={null} />)
    for (const item of screen.getAllByRole('treeitem')) {
      expect(readBar(item)).toBeNull()
      expect(item.getAttribute('aria-selected')).toBe('false')
    }
  })
})

// --- Today ------------------------------------------------------------------

const TODAY = new Date()
const LAST_YEAR = new Date(TODAY.getFullYear() - 1, TODAY.getMonth(), 1)

const PICKERS: { name: string; ui: (selected?: Date) => ReactElement }[] = [
  { name: 'DatePicker', ui: (selected) => <DatePicker defaultOpen value={selected} /> },
  {
    name: 'DateRangePicker (input variant)',
    ui: (selected) => (
      <DateRangePicker defaultOpen value={selected && { start: selected, end: null }} />
    ),
  },
  {
    name: 'DateRangePicker (calendar variant)',
    ui: (selected) => (
      <DateRangePicker
        variant="calendar"
        defaultOpen
        value={selected && { start: selected, end: null }}
      />
    ),
  },
]

const currentCells = () => Array.from(document.querySelectorAll('[aria-current]'))

/** The one cell marked as today; fails when there is none or more than one. */
function todayCell(): HTMLElement {
  const cells = currentCells()
  expect(cells).toHaveLength(1)
  const cell = cells[0] as HTMLElement
  expect(cell.getAttribute('aria-current')).toBe('date')
  expect(cell.tagName).toBe('BUTTON')
  expect(cell.textContent).toBe(String(TODAY.getDate()))
  return cell
}

/** Another day of the same month grid. */
function otherCell(today: Element): HTMLElement {
  const cells = Array.from(today.parentElement!.querySelectorAll('button')).filter(
    (cell) => cell !== today
  )
  expect(cells.length).toBeGreaterThan(20)
  return cells[0]
}

const BORDER_SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const

/** What makes a cell read as "today": outline, color, weight. */
function todayLook(cell: Element) {
  const computed = getComputedStyle(cell)
  return {
    borderWidths: BORDER_SIDES.map((side) => computed[`border${side}Width`]),
    borderStyles: BORDER_SIDES.map((side) => computed[`border${side}Style`]),
    borderColors: BORDER_SIDES.map((side) => colorOf(computed[`border${side}Color`])),
    color: colorOf(computed.color),
    fontWeight: computed.fontWeight,
    backgroundAlpha: resolveColor(computed.backgroundColor).alpha,
  }
}

function expectOutlined(cell: Element, primary: Rgb) {
  const look = todayLook(cell)
  expect(look.borderWidths).toEqual(['1px', '1px', '1px', '1px'])
  expect(look.borderStyles).toEqual(['solid', 'solid', 'solid', 'solid'])
  for (const color of look.borderColors) {
    expect(channelDistance(color, primary)).toBeLessThanOrEqual(1)
  }
  expect(channelDistance(look.color, primary)).toBeLessThanOrEqual(1)
  expect(look.fontWeight).toBe('500')
  // An outline in place of the old `muted` fill, not on top of it.
  expect(look.backgroundAlpha).toBe(0)
}

describe('today in the date pickers', () => {
  describe.each([DEFAULT_LIGHT, DEFAULT_DARK])('$id', (themed) => {
    it.each(PICKERS)('$name: a 1px outline in the primary color', ({ ui }) => {
      setTheme(themed)
      render(ui())
      const today = todayCell()
      const primary = primaryOf(themed)
      expectOutlined(today, primary)
      // The outline has to be seen against the popup it lies on.
      expect(contrast(primary, paintedBackground(today, { behind: true }))).toBeGreaterThanOrEqual(
        3
      )
    })
  })

  it.each(PICKERS)('$name: the outline takes no room, and other days have none', ({ ui }) => {
    render(ui())
    const today = todayCell()
    const other = otherCell(today)
    expect(box(today).width).toBe(box(other).width)
    expect(box(today).height).toBe(box(other).height)
    expect(todayLook(other).borderWidths).toEqual(['0px', '0px', '0px', '0px'])
    expect(other.hasAttribute('aria-current')).toBe(false)
  })

  it.each(PICKERS)('$name: selected today is filled, and still aria-current', ({ ui }) => {
    render(ui(TODAY))
    const today = todayCell()
    const primary = primaryOf(DEFAULT_LIGHT)
    const look = todayLook(today)
    expect(look.borderWidths).toEqual(['0px', '0px', '0px', '0px'])
    expect(look.backgroundAlpha).toBe(1)
    expect(
      channelDistance(colorOf(getComputedStyle(today).backgroundColor), primary)
    ).toBeLessThanOrEqual(1)
  })

  it('DatePicker: a month without today marks no cell', () => {
    render(<DatePicker defaultOpen value={LAST_YEAR} />)
    expect(currentCells()).toHaveLength(0)
  })

  it('reads the same in Calendar, DatePicker and DateRangePicker', () => {
    const lookOf = (ui: ReactElement) => {
      const { unmount } = render(ui)
      const cell = todayCell()
      expectOutlined(cell, primaryOf(DEFAULT_LIGHT))
      const look = todayLook(cell)
      unmount()
      return look
    }
    const calendar = lookOf(<Calendar month={TODAY} />)
    for (const { ui } of PICKERS) expect(lookOf(ui())).toEqual(calendar)
  })

  it('Calendar: today is aria-current selected or not; another month has none', () => {
    const { rerender } = render(<Calendar month={TODAY} />)
    todayCell()
    rerender(<Calendar month={TODAY} value={TODAY} />)
    todayCell()
    rerender(<Calendar month={LAST_YEAR} />)
    expect(currentCells()).toHaveLength(0)
  })
})
