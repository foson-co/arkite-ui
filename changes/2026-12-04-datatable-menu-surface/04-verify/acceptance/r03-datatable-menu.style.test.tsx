// Round 03 independent acceptance spec (verifier, not the implementer).
// Written from 02-plan.md AC-01, AC-02 (+ AC-04 class invariants); does not reuse
// DataTable.style.test.tsx. Run with ./r03-run.sh (copies into src/__verify_r03__/).
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { DataTable, type Column } from '../components/data-table'
import { PRESET_CASES, resetTheme, setTheme } from '../theme/__fixtures__/theme-matrix'
import { contrast, resolveColor } from '../theme/__fixtures__/browser-color'

type Row = { id: number; name: string; role: string; city: string }
const ROLES = ['Admin', 'Editor', 'Viewer']
const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  name: `Person number ${i} with a long name`,
  role: ROLES[i % 3],
  city: `City ${i}`,
}))
const columns: Column<Row>[] = [
  { key: 'name', header: 'Name' },
  { key: 'role', header: 'Role', filterable: true },
  { key: 'city', header: 'City' },
]

afterEach(() => {
  cleanup()
  resetTheme()
})

/** What `hsl(var(--<token>))` paints in the current theme, resolved by the browser. */
function token(name: string) {
  const probe = document.createElement('div')
  probe.style.backgroundColor = `hsl(var(--${name}))`
  document.body.appendChild(probe)
  const c = resolveColor(getComputedStyle(probe).backgroundColor)
  probe.remove()
  return c
}

/** The open menu must be the topmost thing over its own area: sample a 6x6 grid. */
function coveredPoints(menu: Element): string[] {
  const r = menu.getBoundingClientRect()
  const bad: string[] = []
  let sampled = 0
  for (let i = 1; i <= 6; i++)
    for (let j = 1; j <= 6; j++) {
      const x = r.left + (r.width * i) / 7
      const y = r.top + (r.height * j) / 7
      // the test iframe is narrow; points past its viewport cannot be hit-tested
      if (x >= window.innerWidth || y >= window.innerHeight) continue
      sampled++
      const hit = document.elementFromPoint(x, y)
      if (!hit || !menu.contains(hit))
        bad.push(`${Math.round(x)},${Math.round(y)}->${hit?.tagName}.${hit?.className}`)
    }
  if (sampled < 20) bad.push(`only ${sampled} points inside the viewport`)
  return bad
}

function expectOpaqueCardSurface(menu: HTMLElement, id: string) {
  const s = getComputedStyle(menu)
  const bg = resolveColor(s.backgroundColor)
  const card = token('card')
  expect(bg.alpha, `${id} alpha`).toBe(1)
  expect(bg.rgb, `${id} bg == --card`).toEqual(card.rgb)
  const fg = resolveColor(s.color)
  expect(fg.rgb, `${id} text == --card-foreground`).toEqual(token('card-foreground').rgb)
  // adversarial: the pairing must be readable in every preset/mode
  expect(contrast(fg.rgb, bg.rgb), `${id} contrast`).toBeGreaterThanOrEqual(4.5)
  expect(coveredPoints(menu), `${id} menu is on top of the table`).toEqual([])
}

describe.each(PRESET_CASES)('DataTable menus — $id', (theme) => {
  it('AC-01 column visibility menu: opaque, == --card', async () => {
    setTheme(theme)
    const user = userEvent.setup()
    render(<DataTable data={rows} columns={columns} columnToggle />)
    await user.click(screen.getByRole('button', { name: 'Toggle columns' }))
    const option = screen.getByRole('button', { name: 'City' })
    const menu = option.parentElement as HTMLElement
    expectOpaqueCardSurface(menu, theme.id)
    // invariant: toggling still hides the column
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toContain('City')
    await user.click(option)
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).not.toContain('City')
  })

  it('AC-02 column filter menu: opaque, == --card', async () => {
    setTheme(theme)
    const user = userEvent.setup()
    render(<DataTable data={rows} columns={columns} />)
    await user.click(screen.getByRole('button', { name: 'Filter Role' }))
    const menu = screen.getByTestId('filter-dropdown-role')
    expectOpaqueCardSurface(menu, theme.id)
    // invariant: filtering still filters
    await user.click(screen.getByRole('checkbox', { name: 'Admin' }))
    const body = screen.getAllByRole('row').slice(1)
    expect(body.length).toBe(4)
  })
})

describe('AC-04 menu geometry/decoration classes unchanged (computed)', () => {
  it('AC-04 both menus keep z-index 20, min-width 10rem, border, shadow, radius', async () => {
    const user = userEvent.setup()
    render(<DataTable data={rows} columns={columns} columnToggle />)
    await user.click(screen.getByRole('button', { name: 'Toggle columns' }))
    const toggleMenu = screen.getByRole('button', { name: 'City' }).parentElement as HTMLElement
    await user.click(screen.getByRole('button', { name: 'Filter Role' }))
    const filterMenu = screen.getByTestId('filter-dropdown-role')
    for (const m of [toggleMenu, filterMenu].filter((m) => m.isConnected)) {
      const s = getComputedStyle(m)
      expect(s.position).toBe('absolute')
      expect(s.zIndex).toBe('20')
      expect(s.minWidth).toBe('160px')
      expect(s.borderTopWidth).toBe('1px')
      expect(s.boxShadow).not.toBe('none')
      expect(parseFloat(s.borderTopLeftRadius)).toBeGreaterThan(0)
    }
  })
})
