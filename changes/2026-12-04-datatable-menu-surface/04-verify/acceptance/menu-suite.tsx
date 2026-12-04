/**
 * Shared body of the verifier's DataTable menu acceptance tests (round 01).
 * Written from 02-plan.md (AC-01, AC-02, AC-04), not from the implementation.
 *
 * Imported by verify-menu-default.style.test.tsx and
 * verify-menu-violet.style.test.tsx — one spec file per stylesheet order,
 * because a CSS import cannot be undone inside one test iframe.
 */
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { commands, page } from 'vitest/browser'
import { DataTable, type Column } from '../components/data-table'
// @ts-expect-error -- published 0.23.1 build, copied in by run-acceptance.sh
import * as Baseline from './baseline-0.23.1/index.js'

const OldDataTable = Baseline.DataTable as typeof DataTable

interface Row {
  id: string
  name: string
  role: string
  team: string
}

const columns: Column<Row>[] = [
  { key: 'name', header: 'Name' },
  { key: 'role', header: 'Role', filterable: true },
  { key: 'team', header: 'Team', filterable: true },
]

const data: Row[] = Array.from({ length: 8 }, (_, i) => ({
  id: String(i),
  name: `Person number ${i} with a long name`,
  role: ['Admin', 'Editor', 'Viewer'][i % 3],
  team: `Team ${'MW#@'.repeat(6)} ${i}`,
}))

type Rgb = [number, number, number]
type Rgba = [number, number, number, number]

function toRgba(color: string): Rgba {
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.clearRect(0, 0, 1, 1)
  g.fillStyle = color
  g.fillRect(0, 0, 1, 1)
  const d = g.getImageData(0, 0, 1, 1).data
  // Canvas stores premultiplied alpha; un-premultiplying a translucent colour
  // is lossy, which is fine here — only opaque colours are compared exactly.
  return [d[0], d[1], d[2], d[3] / 255]
}

const over = (fg: Rgba, bg: Rgb): Rgb => [
  Math.round(fg[0] * fg[3] + bg[0] * (1 - fg[3])),
  Math.round(fg[1] * fg[3] + bg[1] * (1 - fg[3])),
  Math.round(fg[2] * fg[3] + bg[2] * (1 - fg[3])),
]

function luminance([r, g, b]: Rgb) {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrast(a: Rgb, b: Rgb) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const dist = (a: Rgb, b: Rgb) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))

/** What `hsl(var(--token))` resolves to where `near` sits. */
function token(near: Element, name: string): Rgba {
  const probe = document.createElement('div')
  probe.style.backgroundColor = `hsl(var(${name}))`
  near.appendChild(probe)
  const value = toRgba(getComputedStyle(probe).backgroundColor)
  probe.remove()
  return value
}

/** Elements inside `menu` that carry text of their own. */
function textElements(menu: Element): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>('*')).filter((el) =>
    Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())
  )
}

async function pixels(el: Element) {
  const rect = el.getBoundingClientRect()
  const base64 = await page.screenshot({ element: el, save: false })
  const img = new Image()
  img.src = `data:image/png;base64,${base64}`
  await img.decode()
  expect(img.width / rect.width, 'one CSS pixel per screenshot pixel').toBeCloseTo(1, 1)
  const c = document.createElement('canvas')
  c.width = img.width
  c.height = img.height
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0)
  const { data, width, height } = g.getImageData(0, 0, img.width, img.height)
  return {
    width,
    height,
    at(x: number, y: number): Rgb {
      const i = (Math.floor(y) * width + Math.floor(x)) * 4
      return [data[i], data[i + 1], data[i + 2]]
    },
  }
}

/**
 * The menu's padding (`p-1`, 4px inside a 1px border) holds no content: every
 * pixel of that frame is the surface colour, or something underneath shows.
 * Returns how many frame pixels are not the surface colour.
 */
async function foreignFramePixels(menu: Element, surface: Rgb) {
  // The option clicked last keeps focus, and the browser's own focus ring
  // (`outline: auto`) is drawn a few pixels outside it, into the padding.
  ;(document.activeElement as HTMLElement | null)?.blur()
  expect(menu.isConnected, 'the menu stays open without focus').toBe(true)
  const shot = await pixels(menu)
  let foreign = 0
  let total = 0
  const samples: string[] = []
  const note = (x: number, y: number) => {
    if (samples.length < 6) samples.push(`(${x},${y})=rgb(${shot.at(x, y)})`)
  }
  const corner = 10 // stay clear of the rounded corners
  for (let inset = 2; inset <= 3; inset++) {
    for (let x = corner; x < shot.width - corner; x++) {
      for (const y of [inset, shot.height - 1 - inset]) {
        total++
        if (dist(shot.at(x, y), surface) > 3) {
          foreign++
          note(x, y)
        }
      }
    }
    for (let y = corner; y < shot.height - corner; y++) {
      for (const x of [inset, shot.width - 1 - inset]) {
        total++
        if (dist(shot.at(x, y), surface) > 3) {
          foreign++
          note(x, y)
        }
      }
    }
  }
  return { foreign, total, samples, size: [shot.width, shot.height], surface }
}

const GEOMETRY = [
  'position',
  'z-index',
  'min-width',
  'margin-top',
  'padding-top',
  'padding-left',
  'border-top-width',
  'border-top-style',
  'border-top-color',
  'border-top-left-radius',
  'border-bottom-right-radius',
  'box-shadow',
  'font-size',
  'font-weight',
  'font-family',
  'text-align',
  'line-height',
  'letter-spacing',
  'text-transform',
  'white-space',
  'opacity',
]

function describeMenu(menu: Element, trigger: Element) {
  const m = menu.getBoundingClientRect()
  const t = trigger.getBoundingClientRect()
  const style = getComputedStyle(menu)
  return {
    rect: {
      left: +(m.left - t.left).toFixed(2),
      top: +(m.top - t.top).toFixed(2),
      width: +m.width.toFixed(2),
      height: +m.height.toFixed(2),
    },
    style: Object.fromEntries(GEOMETRY.map((p) => [p, style.getPropertyValue(p)])),
    classes: menu.className
      .split(/\s+/)
      .filter((c) => !['bg-popover', 'bg-card', 'text-card-foreground'].includes(c))
      .sort(),
    options: Array.from(menu.querySelectorAll('button')).map((b) => {
      const r = b.getBoundingClientRect()
      const s = getComputedStyle(b)
      return {
        text: b.textContent,
        classes: b.className,
        role: b.getAttribute('role'),
        checked: b.getAttribute('aria-checked'),
        rect: [r.left - m.left, r.top - m.top, r.width, r.height].map((v) => +v.toFixed(2)),
        font: [s.fontSize, s.fontWeight, s.textAlign],
      }
    }),
  }
}

type Which = 'columns' | 'filter'

/** Renders a table and opens one of the two menus; the filter has one value picked. */
async function open(Component: typeof DataTable, which: Which) {
  const user = userEvent.setup()
  render(
    <div style={{ width: 720, padding: 16 }} data-testid="host">
      <Component
        columns={columns}
        data={data}
        getRowKey={(row) => row.id}
        columnToggle
        pagination={false}
      />
    </div>
  )
  if (which === 'columns') {
    const trigger = screen.getByRole('button', { name: 'Toggle columns' })
    await user.click(trigger)
    const menu = trigger.nextElementSibling as HTMLElement
    expect(menu, 'column menu is rendered').not.toBeNull()
    await user.click(Array.from(menu.querySelectorAll('button')).at(-1)!) // hide "Team"
    return { menu, trigger }
  }
  const trigger = screen.getByRole('button', { name: 'Filter Role' })
  await user.click(trigger)
  const menu = screen.getByTestId('filter-dropdown-role')
  await user.click(screen.getByRole('checkbox', { name: 'Admin' }))
  expect(menu.textContent, 'the Clear button shows once a value is picked').toContain('Clear')
  return { menu: screen.getByTestId('filter-dropdown-role'), trigger }
}

export interface ThemeCase {
  name: string
  /** Applied to <html> before each test, undone after. */
  setup?: (root: HTMLElement) => void
  /** Extra expectation on the tokens, to prove the case is what it says. */
  card?: Rgb
}

const report: Record<string, unknown>[] = []

export function menuSuite(stylesheet: string, themes: ThemeCase[]) {
  beforeAll(async () => {
    await page.viewport(800, 600)
  })

  afterEach(() => {
    cleanup()
    const root = document.documentElement
    root.classList.remove('dark')
    root.removeAttribute('style')
  })

  describe.each(themes)(`${stylesheet} — $name`, (theme) => {
    const apply = () => theme.setup?.(document.documentElement)

    describe.each(['columns', 'filter'] as Which[])('%s menu', (which) => {
      const ac = which === 'columns' ? 'AC-01' : 'AC-02'

      it(`${ac}: the surface is opaque and is --card`, async () => {
        apply()
        const { menu } = await open(DataTable, which)
        const background = toRgba(getComputedStyle(menu).backgroundColor)
        const card = token(menu, '--card')
        expect(card[3]).toBe(1)
        if (theme.card) expect([card[0], card[1], card[2]]).toEqual(theme.card)
        expect(background[3], 'alpha').toBe(1)
        expect(background).toEqual(card)
        expect(getComputedStyle(menu).backgroundImage).toBe('none')

        // Nothing above it makes it see-through either.
        for (let node: Element | null = menu; node; node = node.parentElement) {
          const style = getComputedStyle(node)
          expect(style.opacity, `opacity of <${node.tagName.toLowerCase()}>`).toBe('1')
          expect(style.visibility).toBe('visible')
          expect(style.mixBlendMode).toBe('normal')
        }
      })

      it(`${ac}: nothing underneath shows through (pixels)`, async () => {
        apply()
        const { menu } = await open(DataTable, which)
        const card = token(menu, '--card')
        const frame = await foreignFramePixels(menu, [card[0], card[1], card[2]])
        expect(frame.total).toBeGreaterThan(200)
        expect(
          frame.foreign,
          `frame pixels that are not the surface colour: ${JSON.stringify(frame)}`
        ).toBe(0)
      })

      it(`${ac}: every text in the menu has at least 4.5:1 against the surface`, async () => {
        apply()
        const { menu } = await open(DataTable, which)
        const surface = toRgba(getComputedStyle(menu).backgroundColor)
        const bg: Rgb = [surface[0], surface[1], surface[2]]
        const cardForeground = token(menu, '--card-foreground')
        const texts = textElements(menu)
        expect(texts.length).toBeGreaterThanOrEqual(3)
        const rows = texts.map((el) => {
          const own = getComputedStyle(el)
          // An option's own background, if it has one, is what its text sits on.
          const ownBg = toRgba(own.backgroundColor)
          const behind = ownBg[3] === 0 ? bg : over(ownBg, bg)
          const color = over(toRgba(own.color), behind)
          return { text: el.textContent!.trim(), color, behind, ratio: contrast(color, behind) }
        })
        report.push({
          stylesheet,
          theme: theme.name,
          menu: which,
          surface: bg,
          texts: rows.map((r) => `${r.text}: rgb(${r.color}) ${r.ratio.toFixed(2)}:1`),
        })
        for (const row of rows) {
          expect(
            row.ratio,
            `"${row.text}" rgb(${row.color}) on rgb(${row.behind})`
          ).toBeGreaterThanOrEqual(4.5)
        }
        // The options (not the muted "Clear") use the surface's own text colour.
        const options = rows.filter((r) => r.text !== 'Clear')
        for (const option of options) {
          expect(option.color, option.text).toEqual([
            cardForeground[0],
            cardForeground[1],
            cardForeground[2],
          ])
        }
      })

      it(`${ac}: no text is harder to read than it was in 0.23.1 on the same surface`, async () => {
        apply()
        const before = await open(OldDataTable, which)
        const card = token(before.menu, '--card')
        const bg: Rgb = [card[0], card[1], card[2]]
        const read = (menu: Element) =>
          textElements(menu).map((el) => ({
            text: el.textContent!.trim(),
            ratio: contrast(over(toRgba(getComputedStyle(el).color), bg), bg),
          }))
        const old = read(before.menu)
        cleanup()
        const now = read((await open(DataTable, which)).menu)
        expect(now.map((r) => r.text)).toEqual(old.map((r) => r.text))
        report.push({
          stylesheet,
          theme: theme.name,
          menu: which,
          contrastBeforeAfter: now.map(
            (r, i) => `${r.text}: ${old[i].ratio.toFixed(2)} -> ${r.ratio.toFixed(2)}`
          ),
        })
        now.forEach((r, i) => {
          expect(r.ratio, `${r.text}: was ${old[i].ratio.toFixed(2)}`).toBeGreaterThanOrEqual(
            Math.min(old[i].ratio, 4.5) - 0.01
          )
        })
      })

      it('AC-04: position, size, border, radius, shadow and option layout match 0.23.1', async () => {
        apply()
        const old = await open(OldDataTable, which)
        const before = describeMenu(old.menu, old.trigger)
        cleanup()
        const now = await open(DataTable, which)
        expect(describeMenu(now.menu, now.trigger)).toEqual(before)
      })

      it('control: the published 0.23.1 menu is transparent and fails the pixel check', async () => {
        apply()
        const { menu } = await open(OldDataTable, which)
        expect(toRgba(getComputedStyle(menu).backgroundColor)[3]).toBe(0)
        // The pixel check needs a backdrop that differs from the card colour to
        // see through a transparent menu; the rows' text and rules provide it.
        const card = token(menu, '--card')
        const { foreign } = await foreignFramePixels(menu, [card[0], card[1], card[2]])
        expect(foreign).toBeGreaterThan(0)
      })
    })
  })

  it('writes the measured contrast ratios (moved to 04-verify/evidence by the runner)', async () => {
    expect(report.length).toBe(themes.length * 4)
    const name = stylesheet.includes('violet') ? 'violet' : 'default'
    await commands.writeFile(`./contrast-report.${name}.json`, JSON.stringify(report, null, 2))
  })
}
