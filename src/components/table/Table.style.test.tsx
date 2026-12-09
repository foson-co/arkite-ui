import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './Table'

// `stickyHeader="page"` hands the sticky thead to the page's scrollport. A
// class name can't prove that — the wrapper's computed overflow and the
// thead's computed offset can.

function rows(count: number) {
  return Array.from({ length: count }, (_, i) => (
    <TableRow key={i}>
      <TableCell>Row {i}</TableCell>
    </TableRow>
  ))
}

function PageTable() {
  return (
    <Table stickyHeader="page">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>{rows(60)}</TableBody>
    </Table>
  )
}

describe('Table stickyHeader="page" (computed)', () => {
  it('leaves the wrapper unscrollable and pins the thead at sticky-top minus main padding', () => {
    const { container } = render(
      <div
        style={{
          ['--arkite-sticky-top' as string]: '48px',
          ['--arkite-main-padding-top' as string]: '24px',
        }}
      >
        <PageTable />
      </div>
    )
    const wrapper = container.querySelector('[data-scroll-container]')!
    expect(getComputedStyle(wrapper).overflowX).toBe('visible')
    expect(getComputedStyle(wrapper).overflowY).toBe('visible')
    const thead = getComputedStyle(container.querySelector('thead')!)
    expect(thead.position).toBe('sticky')
    expect(thead.zIndex).toBe('10')
    expect(thead.top).toBe('24px')
  })

  it('falls back to top: 0px without the layout variables', () => {
    const { container } = render(<PageTable />)
    expect(getComputedStyle(container.querySelector('thead')!).top).toBe('0px')
  })

  it('keeps top: 0px for the boolean mode even under --arkite-sticky-top', () => {
    const { container } = render(
      <div style={{ ['--arkite-sticky-top' as string]: '48px' }}>
        <Table stickyHeader maxHeight="200px">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{rows(20)}</TableBody>
        </Table>
      </div>
    )
    expect(getComputedStyle(container.querySelector('thead')!).top).toBe('0px')
  })

  // Chromium insets the sticky range by the scroller's padding, so a padded
  // page (AdminLayout's main is p-6) needs --arkite-main-padding-top taken
  // back off for the thead to reach the scroller's top edge.
  it('sticks to the top edge of a padded page scrollport once it scrolls past the table top', () => {
    const { container } = render(
      <div
        style={{
          height: 400,
          overflow: 'auto',
          padding: 24,
          ['--arkite-main-padding-top' as string]: '24px',
        }}
      >
        <div style={{ height: 300 }}>Intro</div>
        <PageTable />
      </div>
    )
    const page = container.firstElementChild as HTMLElement
    page.scrollTop = 600
    expect(page.scrollTop).toBeGreaterThan(300)
    const thead = page.querySelector('thead')!
    expect(
      Math.abs(thead.getBoundingClientRect().top - page.getBoundingClientRect().top)
    ).toBeLessThanOrEqual(1)
  })
})
