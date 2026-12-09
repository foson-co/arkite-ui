import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Sidebar, SidebarHeader, SidebarToggle, useSidebar } from './Sidebar'
import { AdminLayout, type AdminLayoutProps } from '../admin-layout/AdminLayout'
import { CollapsibleSection } from '../collapsible-section/CollapsibleSection'
import { LocaleProvider, enUS, zhTW } from '../../locale'

// a11y-naming-click S4 acceptance (AC-50..AC-53, AC-55, AC-56), written by
// the verifier from the Proposal ACs. AC-54 lives in
// admin-layout/AdminLayout.keyboard.test.tsx (unit + keyboard-browser).

describe('SidebarToggle (AC-50, AC-51)', () => {
  it('AC-50: aria-expanded follows state, aria-controls is the aside id', async () => {
    render(
      <Sidebar collapsible>
        <SidebarHeader>
          <SidebarToggle />
        </SidebarHeader>
      </Sidebar>
    )
    const aside = screen.getByRole('complementary')
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    expect(aside.id).toBeTruthy()
    expect(toggle.getAttribute('aria-controls')).toBe(aside.id)
    expect(document.getElementById(aside.id)).toBe(aside)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle.getAttribute('aria-controls')).toBe(aside.id)
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('AC-50: controlled collapsed -> aria-expanded mirrors the prop', () => {
    const { rerender } = render(
      <Sidebar collapsible collapsed>
        <SidebarToggle />
      </Sidebar>
    )
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
    rerender(
      <Sidebar collapsible collapsed={false}>
        <SidebarToggle />
      </Sidebar>
    )
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
  })

  it('AC-51: consumer id is used; two sidebars without id get different ids', () => {
    const { unmount } = render(
      <Sidebar id="main-nav">
        <SidebarToggle />
      </Sidebar>
    )
    expect(screen.getByRole('complementary')).toHaveAttribute('id', 'main-nav')
    expect(screen.getByRole('button')).toHaveAttribute('aria-controls', 'main-nav')
    unmount()
    render(
      <>
        <Sidebar>
          <SidebarToggle />
        </Sidebar>
        <Sidebar>
          <SidebarToggle />
        </Sidebar>
      </>
    )
    const [a, b] = screen.getAllByRole('complementary')
    expect(a.id).toBeTruthy()
    expect(b.id).toBeTruthy()
    expect(a.id).not.toBe(b.id)
    const [ta, tb] = screen.getAllByRole('button')
    expect(ta).toHaveAttribute('aria-controls', a.id)
    expect(tb).toHaveAttribute('aria-controls', b.id)
  })
})

const baseProps: AdminLayoutProps = {
  currentPath: '/dashboard',
  brand: { name: 'Acme Admin' },
  navigation: [{ label: 'Main', items: [{ path: '/dashboard', label: 'Dashboard' }] }],
  onNavigate: vi.fn(),
  children: <div>Page</div>,
}

describe('AdminLayout classic (AC-52, AC-53)', () => {
  it.each([
    ['en', enUS, {}],
    ['en', enUS, { collapsedLogo: <span>LOGO</span> }],
    ['zh-TW', zhTW, { shortName: 'AC' }],
    ['zh-TW', zhTW, { collapsedLogo: 'X' }],
  ] as const)(
    'AC-52: collapsed brand button is named by %s adminLayout.expandMenu (%#)',
    async (_, locale, brandExtra) => {
      const user = userEvent.setup()
      render(
        <LocaleProvider locale={locale}>
          <AdminLayout {...baseProps} brand={{ name: 'Acme Admin', ...brandExtra }} />
        </LocaleProvider>
      )
      const aside = document.querySelector('aside')!
      await user.click(screen.getByRole('button', { name: locale.sidebar.toggle }))
      const expand = screen.getByRole('button', { name: locale.adminLayout.expandMenu })
      expect(expand).toHaveAccessibleName(locale.adminLayout.expandMenu)
      expect(expand).toHaveAttribute('aria-expanded', 'false')
      expect(expand).toHaveAttribute('aria-controls', aside.id)
      expect(document.getElementById(aside.id)).toBe(aside)
      expect(expand).toHaveAttribute('title')
    }
  )

  it('AC-53: expanded header toggle has aria-expanded=true and controls the aside', () => {
    render(<AdminLayout {...baseProps} />)
    const aside = document.querySelector('aside')!
    const toggle = screen.getByRole('button', { name: 'Toggle sidebar' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(aside.id).toBeTruthy()
    expect(toggle).toHaveAttribute('aria-controls', aside.id)
  })
})

describe('CollapsibleSection (AC-55)', () => {
  it('AC-55: open -> aria-controls points at content; closed -> no aria-controls', async () => {
    render(
      <CollapsibleSection title="Advanced" id="root-id">
        <p>secret content</p>
      </CollapsibleSection>
    )
    const btn = screen.getByRole('button', { name: 'Advanced' })
    const content = document.getElementById(btn.getAttribute('aria-controls')!)
    expect(content).not.toBeNull()
    expect(content).toHaveTextContent('secret content')
    await userEvent.click(btn)
    expect(btn).not.toHaveAttribute('aria-controls')
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('root-id')).toBe(btn.closest('#root-id'))
    expect(document.getElementById('root-id')!.parentElement!.tagName).not.toBe('BUTTON')
  })

  it('AC-55: two sections get different content ids; consumer id stays on the root', () => {
    const { container } = render(
      <>
        <CollapsibleSection title="A" id="a-root">
          a
        </CollapsibleSection>
        <CollapsibleSection title="B">b</CollapsibleSection>
      </>
    )
    const [a, b] = screen.getAllByRole('button')
    expect(a.getAttribute('aria-controls')).toBeTruthy()
    expect(a.getAttribute('aria-controls')).not.toBe(b.getAttribute('aria-controls'))
    expect(container.firstElementChild).toHaveAttribute('id', 'a-root')
  })

  it('AC-55: controlled closed renders without aria-controls; opening adds it', () => {
    const { rerender } = render(
      <CollapsibleSection title="C" open={false}>
        c
      </CollapsibleSection>
    )
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-controls')
    rerender(
      <CollapsibleSection title="C" open>
        c
      </CollapsibleSection>
    )
    const id = screen.getByRole('button').getAttribute('aria-controls')!
    expect(document.getElementById(id)).toHaveTextContent('c')
  })
})

describe('Unchanged behaviour (AC-56)', () => {
  it('AC-56: Object.keys(useSidebar()) is exactly collapsed, setCollapsed, collapsible', () => {
    let keys: string[] = []
    function Probe() {
      keys = Object.keys(useSidebar())
      return null
    }
    render(
      <Sidebar>
        <Probe />
      </Sidebar>
    )
    expect(keys.sort()).toEqual(['collapsed', 'collapsible', 'setCollapsed'])
  })

  it('AC-56: collapsible=false renders no toggle; onCollapsedChange fires; toggle named sidebar.toggle', async () => {
    const onCollapsedChange = vi.fn()
    const { unmount } = render(
      <Sidebar collapsible={false}>
        <SidebarToggle />
      </Sidebar>
    )
    expect(screen.queryByRole('button')).toBeNull()
    unmount()
    render(
      <LocaleProvider locale={zhTW}>
        <Sidebar onCollapsedChange={onCollapsedChange}>
          <SidebarToggle />
        </Sidebar>
      </LocaleProvider>
    )
    await userEvent.click(screen.getByRole('button', { name: zhTW.sidebar.toggle }))
    expect(onCollapsedChange).toHaveBeenCalledWith(true)
  })

  it('AC-56: CollapsibleSection disabled does not toggle', async () => {
    const onOpenChange = vi.fn()
    render(
      <CollapsibleSection title="D" disabled onOpenChange={onOpenChange}>
        d
      </CollapsibleSection>
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
  })
})

// round-02: round-01 observation 2 — an empty consumer id must not produce
// aria-controls="" or <aside id="">.
describe('SidebarToggle with empty id (AC-50, round-02)', () => {
  it('AC-50: id="" falls back to a generated, unique id that aria-controls points at', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Sidebar id="">
          <SidebarToggle />
        </Sidebar>
        <Sidebar id="">
          <SidebarToggle />
        </Sidebar>
      </>
    )
    const asides = screen.getAllByRole('complementary')
    const toggles = screen.getAllByRole('button')
    expect(asides[0].id).not.toBe('')
    expect(asides[1].id).not.toBe('')
    expect(asides[0].id).not.toBe(asides[1].id)
    for (const [i, toggle] of toggles.entries()) {
      expect(toggle.getAttribute('aria-controls')).toBe(asides[i].id)
      expect(document.getElementById(toggle.getAttribute('aria-controls')!)).toBe(asides[i])
    }
    await user.click(toggles[0])
    expect(toggles[0].getAttribute('aria-controls')).toBe(asides[0].id)
    expect(asides[0].id).not.toBe('')
  })
})
