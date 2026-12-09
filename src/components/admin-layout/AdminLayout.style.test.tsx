import { render, screen, waitFor } from '@testing-library/react'
import { page } from 'vitest/browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from './AdminLayout'

// layout-sticky-sidebar S1: the layout variables against the real stylesheet
// and layout engine. Implementer's basic coverage; the AC acceptance tests
// (breakpoints, transitions, render counts) are the verifier's.

const props: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation: [{ label: 'Main', items: [{ path: '/dashboard', label: 'Dashboard' }] }],
  onNavigate: vi.fn(),
  hideToast: true,
  children: <div>Page</div>,
}

const paddingProperties = {
  top: 'paddingTop',
  right: 'paddingRight',
  bottom: 'paddingBottom',
  left: 'paddingLeft',
} as const
const sides = Object.keys(paddingProperties) as (keyof typeof paddingProperties)[]

function variables(element: HTMLElement, names: string[]) {
  return Object.fromEntries(names.map((name) => [name, element.style.getPropertyValue(name)]))
}

afterEach(async () => {
  await page.viewport(1280, 800)
})

describe('AdminLayout layout variables', () => {
  it('main padding variables match the computed padding (default 24px)', async () => {
    await page.viewport(1280, 800)
    render(<AdminLayout {...props} />)
    const main = screen.getByRole('main')
    const computed = getComputedStyle(main)
    for (const side of sides) {
      const value = computed[paddingProperties[side]]
      expect(main.style.getPropertyValue(`--arkite-main-padding-${side}`), side).toBe(value)
      expect(value, side).toBe('24px')
    }
  })

  it('classNames.main="px-0" changes left and right only', async () => {
    await page.viewport(1280, 800)
    render(<AdminLayout {...props} classNames={{ main: 'px-0' }} />)
    const main = screen.getByRole('main')
    expect(
      variables(
        main,
        sides.map((side) => `--arkite-main-padding-${side}`)
      )
    ).toEqual({
      '--arkite-main-padding-top': '24px',
      '--arkite-main-padding-right': '0px',
      '--arkite-main-padding-bottom': '24px',
      '--arkite-main-padding-left': '0px',
    })
  })

  it.each([
    ['classic', {}, '240px'],
    ['rail', { sidebarVariant: 'rail' as const }, '72px'],
    ['hidden', { hideSidebar: true }, '0px'],
  ])('insets on the root at 1280px (%s)', async (_, extra, left) => {
    await page.viewport(1280, 800)
    const { container } = render(<AdminLayout {...props} {...extra} />)
    const root = container.firstElementChild as HTMLElement
    expect(
      variables(root, [
        '--arkite-layout-inset-left',
        '--arkite-layout-inset-right',
        '--arkite-layout-inset-bottom',
      ])
    ).toEqual({
      '--arkite-layout-inset-left': left,
      '--arkite-layout-inset-right': '0px',
      '--arkite-layout-inset-bottom': '0px',
    })
  })

  it('a visible bottomNav sets the bottom inset to its height (375px)', async () => {
    await page.viewport(375, 700)
    const { container } = render(
      <AdminLayout {...props} hideSidebar="mobile" bottomNav={<div className="h-14">tabs</div>} />
    )
    const root = container.firstElementChild as HTMLElement
    const nav = container.querySelector('nav[class*="fixed"]') as HTMLElement
    await waitFor(() => {
      expect(root.style.getPropertyValue('--arkite-layout-inset-left')).toBe('0px')
      expect(root.style.getPropertyValue('--arkite-layout-inset-bottom')).toBe(
        `${nav.getBoundingClientRect().height}px`
      )
    })
    expect(nav.getBoundingClientRect().height).toBeGreaterThan(0)
    expect(screen.getByRole('main').style.getPropertyValue('--arkite-main-padding-bottom')).toBe(
      '96px'
    )
  })

  it('no sticky header: --arkite-sticky-top is unset and scroll-padding-top is 0px', () => {
    render(<AdminLayout {...props} />)
    const main = screen.getByRole('main')
    expect(main.style.getPropertyValue('--arkite-sticky-top')).toBe('')
    expect(getComputedStyle(main).scrollPaddingTop).toBe('0px')
  })
})
