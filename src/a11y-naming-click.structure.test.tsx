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

/**
 * DOM deltas that later changes make on purpose. Each is undone before the
 * comparison (every occurrence of `received` in that component's shape is
 * replaced with `baseline`), so everything else stays guarded against 0.25.0.
 * Keep entries as narrow as the change: one exact text per delta.
 */
interface AllowedDelta {
  /** Owning change directory under changes/. */
  change: string
  /** The owning change's AC that makes this delta. */
  ac: string
  /** Key in the fixture. */
  component: string
  /** Text in the current shape. */
  received: string
  /** What 0.25.0 had in its place ('' for a pure addition). */
  baseline: string
}

const ALLOWED_DELTAS: AllowedDelta[] = [
  {
    // `TableHeader` gains the `stickyHeader="page"` offset class (Design 3.9).
    // It only applies under `data-sticky-header=page`, so it is inert here.
    change: '2026-12-09-layout-sticky-sidebar',
    ac: 'AC-60',
    component: 'DataTable.expanded',
    received:
      ' [table[data-sticky-header][data-sticky-header=page]_&]:top-[calc(var(--arkite-sticky-top,0px)-var(--arkite-main-padding-top,0px))]',
    baseline: '',
  },
  ...(['CollapsibleSection.open', 'CollapsibleSection.closed'] as const).map((component) => ({
    // The label wrapper becomes a `span.block` so the toggle button can sit
    // inside an optional heading (D16).
    change: '2026-12-09-api-extensions',
    ac: 'AC-43',
    component,
    received: 'span.block min-w-0 flex-1[',
    baseline: 'div.min-w-0 flex-1[',
  })),
  ...(['ConfirmDialog.default', 'ConfirmDialog.destructive', 'ConfirmDialog.warning'] as const).map(
    (component) => ({
      // The confirm dialog's title is an h2, the top heading inside a dialog (D19).
      change: '2026-12-09-api-extensions',
      ac: 'AC-62',
      component,
      received: 'h2.text-lg leading-none font-semibold',
      baseline: 'h3.text-lg leading-none font-semibold',
    })
  ),
]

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

  // Undo each intended delta, then compare the rest with 0.25.0. An entry
  // whose `received` text no longer occurs is stale and fails the test.
  const stale: AllowedDelta[] = []
  for (const delta of ALLOWED_DELTAS) {
    const shape = out[delta.component]
    if (shape === undefined || !shape.includes(delta.received)) {
      stale.push(delta)
      continue
    }
    out[delta.component] = shape.split(delta.received).join(delta.baseline)
  }
  expect(stale, 'stale ALLOWED_DELTAS entries: the delta is gone, delete the entry').toEqual([])
  expect(out).toEqual(baseline)
})
