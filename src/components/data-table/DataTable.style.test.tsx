import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { DataTable, type Column } from './DataTable'

// The column menus are plain absolutely-positioned panels drawn over the
// table. A background utility that names a colour the theme does not define
// compiles to nothing, the panel is see-through, and the rows underneath show
// between the options. A class name cannot show that; the computed colour can.

interface Row {
  id: string
  name: string
  role: string
}

const columns: Column<Row>[] = [
  { key: 'name', header: 'Name' },
  { key: 'role', header: 'Role', filterable: true },
]

const data: Row[] = [
  { id: '1', name: 'Ada', role: 'Admin' },
  { id: '2', name: 'Grace', role: 'Editor' },
]

/** The colour the browser resolves for a theme variable, read off a throwaway element. */
function resolvedColor(variable: string): string {
  const probe = document.createElement('div')
  probe.style.backgroundColor = `hsl(var(${variable}))`
  document.body.appendChild(probe)
  const color = getComputedStyle(probe).backgroundColor
  probe.remove()
  return color
}

/** Alpha channel of a computed colour: `rgb(…)` has none written out and is opaque. */
function alphaOf(color: string): number {
  const slash = color.match(/\/\s*([\d.]+%?)\s*\)$/)
  const legacy = color.match(/^rgba\((?:[^,]+,){3}\s*([\d.]+)\s*\)$/)
  const raw = slash?.[1] ?? legacy?.[1]
  if (raw === undefined) return color === 'transparent' ? 0 : 1
  return raw.endsWith('%') ? Number(raw.slice(0, -1)) / 100 : Number(raw)
}

function expectOpaqueSurface(menu: Element) {
  const style = getComputedStyle(menu)
  expect(alphaOf(style.backgroundColor), style.backgroundColor).toBe(1)
  // Same surface and text colour as Popover and DropdownMenu.
  expect(style.backgroundColor).toBe(resolvedColor('--card'))
  expect(style.color).toBe(resolvedColor('--card-foreground'))
}

describe('alphaOf', () => {
  it('reads the alpha of the formats a browser serialises colours in', () => {
    expect(alphaOf('rgb(255, 255, 255)')).toBe(1)
    expect(alphaOf('rgba(0, 0, 0, 0)')).toBe(0)
    expect(alphaOf('rgba(0, 0, 0, 0.5)')).toBe(0.5)
    expect(alphaOf('oklab(0.5 0 0 / 0.25)')).toBe(0.25)
    expect(alphaOf('color(srgb 1 1 1)')).toBe(1)
  })
})

describe('DataTable column menus', () => {
  it('column visibility menu has an opaque background', async () => {
    const user = userEvent.setup()
    render(
      <DataTable
        columns={columns}
        data={data}
        getRowKey={(row) => row.id}
        columnToggle
        pagination={false}
      />
    )
    const toggle = screen.getByRole('button', { name: 'Toggle columns' })
    await user.click(toggle)

    const menu = toggle.nextElementSibling
    expect(menu).not.toBeNull()
    expect(menu).toHaveTextContent('Name')
    expectOpaqueSurface(menu as Element)
  })

  it('column filter menu has an opaque background', async () => {
    const user = userEvent.setup()
    render(
      <DataTable columns={columns} data={data} getRowKey={(row) => row.id} pagination={false} />
    )
    await user.click(screen.getByRole('button', { name: 'Filter Role' }))

    expectOpaqueSurface(screen.getByTestId('filter-dropdown-role'))
  })
})

describe('DataTable stickyHeader="page" geometry', () => {
  it('pins the header to the top of the page scrollport, offset by --arkite-sticky-top', () => {
    const many = Array.from({ length: 60 }, (_, i) => ({
      id: String(i),
      name: `Person ${i}`,
      role: 'Editor',
    }))
    render(
      <div
        data-testid="page"
        style={{ height: 400, overflow: 'auto', ['--arkite-sticky-top' as string]: '40px' }}
      >
        <div style={{ height: 200 }}>Intro</div>
        <DataTable
          columns={columns}
          data={many}
          getRowKey={(row) => row.id}
          stickyHeader="page"
          pagination={false}
        />
      </div>
    )
    const page = screen.getByTestId('page')
    page.scrollTop = 600
    expect(page.scrollTop).toBeGreaterThan(200)
    const thead = page.querySelector('thead')!
    expect(
      Math.abs(thead.getBoundingClientRect().top - (page.getBoundingClientRect().top + 40))
    ).toBeLessThanOrEqual(1)
  })
})
