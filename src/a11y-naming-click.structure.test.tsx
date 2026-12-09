import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { createRef, type ComponentType } from 'react'
import { expect, it, vi, beforeAll } from 'vitest'
import baseline from './__fixtures__/a11y-naming-click-structure-0.25.0.json'
import { Modal } from './components/modal/Modal'
import { Drawer } from './components/drawer/Drawer'
import { AnimatedModal } from './components/motion/AnimatedModal'
import { AnimatedDrawer } from './components/motion/AnimatedDrawer'
import { ConfirmDialog } from './components/confirm-dialog/ConfirmDialog'
import { SheetSelect } from './components/sheet-select/SheetSelect'
import { Sidebar, SidebarToggle } from './components/sidebar/Sidebar'
import { AdminLayout } from './components/admin-layout/AdminLayout'
import { CollapsibleSection } from './components/collapsible-section/CollapsibleSection'
import { DataTable } from './components/data-table/DataTable'

function structure(el: Element): string {
  const cls = el.getAttribute('class')
  const kids = Array.from(el.children).map(structure).join(',')
  return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}${kids ? `[${kids}]` : ''}`
}

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((q: string) => ({
      matches: false,
      media: q,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
})

// a11y-naming-click AC-05, AC-13, AC-16, AC-56 ("unchanged" columns): the
// tag + className tree of each touched surface equals 0.25.0 (54af28f). The
// fixture was captured by running this same scenario list on a 54af28f
// worktree; ids, aria-* and text are deliberately left out of the shape.
it('AC-05/AC-13/AC-16/AC-56: tag and className tree identical to 0.25.0', () => {
  const out: Record<string, string> = {}
  const family = { Modal, Drawer, AnimatedModal, AnimatedDrawer } as unknown as Record<
    string,
    ComponentType<Record<string, unknown>>
  >
  for (const [name, D] of Object.entries(family)) {
    const cases: Record<string, object> = {
      titleDescClose: { title: 'T', description: 'D' },
      titleNoClose: { title: 'T', showCloseButton: false },
      closeOnly: {},
    }
    for (const [c, p] of Object.entries(cases)) {
      const ref = createRef<HTMLDivElement>()
      render(
        <D ref={ref} open onClose={() => {}} {...p}>
          body
        </D>
      )
      out[`${name}.${c}`] = structure(ref.current!)
      cleanup()
    }
  }
  for (const variant of ['default', 'destructive', 'warning'] as const) {
    const ref = createRef<HTMLDivElement>()
    render(
      <ConfirmDialog
        ref={ref}
        open
        onClose={() => {}}
        onConfirm={() => {}}
        variant={variant}
        title="T"
        description="D"
      />
    )
    out[`ConfirmDialog.${variant}`] = structure(ref.current!)
    cleanup()
  }
  {
    const ref = createRef<HTMLDivElement>()
    render(
      <SheetSelect
        options={[{ value: 'a', label: 'A' }]}
        defaultOpen
        title="Pick"
        classNames={{ sheet: 'x-sheet' }}
      />
    )
    out['SheetSelect.panel'] = structure(document.querySelector('.x-sheet')!)
    cleanup()
    void ref
  }
  {
    const { container } = render(
      <Sidebar collapsible>
        <SidebarToggle />
      </Sidebar>
    )
    out['Sidebar.expanded'] = structure(container.querySelector('aside')!)
    fireEvent.click(screen.getByRole('button'))
    out['Sidebar.collapsed'] = structure(container.querySelector('aside')!)
    cleanup()
  }
  {
    const { container } = render(
      <AdminLayout
        currentPath="/"
        brand={{ name: 'Acme' }}
        navigation={[{ label: 'Main', items: [{ path: '/', label: 'Home' }] }]}
        onNavigate={() => {}}
      >
        x
      </AdminLayout>
    )
    out['AdminLayout.expanded'] = structure(container.querySelector('aside')!)
    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
    out['AdminLayout.collapsed'] = structure(container.querySelector('aside')!)
    cleanup()
  }
  {
    const { container } = render(<CollapsibleSection title="S">content</CollapsibleSection>)
    out['CollapsibleSection.open'] = structure(container.firstElementChild!)
    fireEvent.click(screen.getByRole('button'))
    out['CollapsibleSection.closed'] = structure(container.firstElementChild!)
    cleanup()
  }
  {
    const { container } = render(
      <DataTable
        data={[{ id: 1, n: 'a' }]}
        columns={[{ key: 'n', header: 'N' }]}
        renderExpandedRow={() => 'more'}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Expand row' }))
    out['DataTable.expanded'] = structure(container.querySelector('table')!)
    cleanup()
  }
  // api-extensions D16/AC-43 (0.26.0) deliberately turns the CollapsibleSection
  // label wrapper into a `span.block` so the button can sit inside a heading;
  // the fixture stays the 0.25.0 capture and this is the one sanctioned delta.
  const expected: Record<string, string> = { ...baseline }
  for (const key of ['CollapsibleSection.open', 'CollapsibleSection.closed']) {
    expected[key] = expected[key].replace('div.min-w-0 flex-1[', 'span.block min-w-0 flex-1[')
  }
  expect(out).toEqual(expected)
})
