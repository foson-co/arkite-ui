// contrast-focus round-01 verifier: Appendix A (Proposal rev 3) as test
// scenes. One entry per appendix row: how to render it, how to reach the
// element (opening popups with the pointer first where needed), the geometry
// the appendix assigns and the surfaces AC-02 measures on.
import type { ReactElement } from 'react'
import { screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { AdminLayout } from '../components/admin-layout/AdminLayout'
import { Breadcrumb, BreadcrumbLink } from '../components/breadcrumb/Breadcrumb'
import { BulkActionBar } from '../components/bulk-action-bar/BulkActionBar'
import { Calendar } from '../components/calendar/Calendar'
import { CollapsibleSection } from '../components/collapsible-section/CollapsibleSection'
import { DataTable } from '../components/data-table/DataTable'
import { DatePicker } from '../components/date-picker/DatePicker'
import { DateRangePicker } from '../components/date-picker/DateRangePicker'
import { FileUpload } from '../components/file-upload/FileUpload'
import { ImageUpload } from '../components/file-upload/ImageUpload'
import { AnimatedToastContainer } from '../components/motion/AnimatedToast'
import { Toast } from '../components/toast/Toast'
import { useToastStore } from '../components/toast/toast-store'
import { NavbarBrand } from '../components/navbar/Navbar'
import { SheetSelect } from '../components/sheet-select/SheetSelect'
import { TenantSwitcher } from '../components/tenant-switcher/TenantSwitcher'
import { Tree } from '../components/tree/Tree'
import { ViewToggle } from '../components/view-toggle/ViewToggle'
import { VirtualList, InfiniteScroll } from '../components/virtual-list/VirtualList'
import { Table, TableBody, TableCell, TableRow } from '../components/table/Table'
import { SurfaceBlock, type Surface } from '../theme/__fixtures__/theme-matrix'
import type { Geometry } from './r01-lib'

export const noop = () => {}
export const WHITE_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII='

const ROWS = [
  { id: 1, name: 'Alpha', status: 'open' },
  { id: 2, name: 'Beta', status: 'closed' },
]
const TENANTS = [
  { id: 'a', name: 'Acme' },
  { id: 'b', name: 'Globex' },
]
const TREE = [
  {
    key: 'root',
    label: 'Root',
    children: [
      { key: 'child', label: 'Child', children: [{ key: 'leaf', label: 'Leaf' }] },
      { key: 'sib', label: 'Sibling' },
    ],
  },
]
const NAV = [{ label: 'Main', items: [{ label: 'Home', href: '/home' }] }]
const items = Array.from({ length: 50 }, (_, i) => `Item ${i}`)

export interface Row {
  /** Appendix A row number. */
  n: number
  file: string
  what: string
  geometry: Geometry
  /** AC-07 exception colour (white on the image scrim). */
  exception?: 'image'
  /** Surfaces the element is placed on for AC-02 (outset/tight measure behind the element). */
  surfaces: Surface[]
  /** Pointer click must not show a frame (AC-05): buttons and links. */
  clickable: boolean
  scene: (surface: Surface) => ReactElement
  /** Pointer steps before the Tab walk (open a popup). */
  open?: () => Promise<void>
  target: () => HTMLElement
  /** Rendered with defaultOpen (a popup open on mount; walked as its own segment). */
  popup?: boolean
  /** Inset rows: extra states of the element's own fill to measure (AC-02). */
  insetStates?: Array<'hover' | 'selected'>
}

const at = (surface: Surface, el: ReactElement, width = 720) => (
  <SurfaceBlock surface={surface} style={{ width }}>
    {el}
  </SurfaceBlock>
)
const btn = (name: RegExp) => () => screen.getByRole('button', { name })
const clickBtn = (name: RegExp) => async () => {
  await userEvent.click(screen.getByRole('button', { name }))
}

function DataTableScene({ selected = false }: { selected?: boolean }) {
  return (
    <DataTable
      data={ROWS}
      columns={[
        { key: 'name', header: 'Name', sortable: true },
        { key: 'status', header: 'Status', filterable: true, filterOptions: ['open', 'closed'] },
      ]}
      getRowKey={(r) => r.id}
      onRowClick={noop}
      columnToggle
      expandable
      renderExpandedRow={(r) => <div>Details {r.name}</div>}
      selectable={selected}
      selectedRows={selected ? new Set([1]) : undefined}
      onSelectionChange={noop}
    />
  )
}

function AdminScene() {
  return (
    <div style={{ height: 400 }}>
      <AdminLayout
        currentPath="/home"
        navigation={NAV}
        brand={{ name: 'Arkite', shortName: 'A' }}
        onNavigate={noop}
        hideToast
      >
        <div>content</div>
      </AdminLayout>
    </div>
  )
}

function ToastScene({
  variant = 'default',
}: {
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'info'
}) {
  return (
    <Toast
      id="t"
      title="Saved"
      variant={variant}
      duration={0}
      onClose={noop}
      action={{ label: 'Undo', onClick: noop }}
    />
  )
}

export const TOAST_VARIANTS = ['default', 'success', 'warning', 'destructive', 'info'] as const

export function showAnimatedToast(variant: (typeof TOAST_VARIANTS)[number] = 'default') {
  useToastStore.getState().clearToasts()
  useToastStore.getState().addToast({
    title: 'Saved',
    variant,
    duration: 0,
    action: { label: 'Undo', onClick: noop },
  })
}

const TODAY = new Date()
const IN_MONTH = new Date(TODAY.getFullYear(), TODAY.getMonth(), 10)

export const CATALOG: Row[] = [
  {
    n: 1,
    file: 'breadcrumb/Breadcrumb.tsx',
    what: 'item link',
    geometry: 'outset',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) =>
      at(s, <Breadcrumb items={[{ label: 'Home', href: '#home' }, { label: 'Here' }]} />),
    target: () => screen.getByRole('link', { name: /home/i }),
  },
  {
    n: 2,
    file: 'breadcrumb/Breadcrumb.tsx',
    what: 'BreadcrumbLink',
    geometry: 'outset',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <nav aria-label="Trail">
          <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
        </nav>
      ),
    target: () => screen.getByRole('link', { name: /docs/i }),
  },
  {
    n: 3,
    file: 'bulk-action-bar/BulkActionBar.tsx',
    what: 'deselect button',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <BulkActionBar selectedCount={2} onClose={noop} />),
    target: btn(/deselect all/i),
  },
  {
    n: 4,
    file: 'calendar/Calendar.tsx',
    what: 'previous month',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <Calendar value={IN_MONTH} onChange={noop} />),
    target: btn(/previous month/i),
  },
  {
    n: 5,
    file: 'calendar/Calendar.tsx',
    what: 'next month',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <Calendar value={IN_MONTH} onChange={noop} />),
    target: btn(/next month/i),
  },
  {
    n: 6,
    file: 'collapsible-section/CollapsibleSection.tsx',
    what: 'header toggle',
    geometry: 'inset',
    surfaces: ['card'],
    clickable: true,
    insetStates: ['hover'],
    scene: (s) => at(s, <CollapsibleSection title="Details">Body</CollapsibleSection>),
    target: btn(/details/i),
  },
  {
    n: 7,
    file: 'data-table/DataTable.tsx',
    what: 'column visibility item',
    geometry: 'tight',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DataTableScene />),
    open: clickBtn(/columns/i),
    target: () =>
      screen
        .getAllByRole('button')
        .find((b) => b.textContent === 'Name' && !b.getAttribute('aria-label'))!,
  },
  {
    n: 8,
    file: 'data-table/DataTable.tsx',
    what: 'sort button',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DataTableScene />),
    target: btn(/sort by name/i),
  },
  {
    n: 9,
    file: 'data-table/DataTable.tsx',
    what: 'filter button',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DataTableScene />),
    target: btn(/filter status/i),
  },
  {
    n: 10,
    file: 'data-table/DataTable.tsx',
    what: 'filter option',
    geometry: 'tight',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DataTableScene />),
    open: clickBtn(/filter status/i),
    target: () => screen.getByRole('checkbox', { name: 'open' }),
  },
  {
    n: 11,
    file: 'data-table/DataTable.tsx',
    what: 'clear filter',
    geometry: 'tight',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DataTableScene />),
    open: async () => {
      await userEvent.click(screen.getByRole('button', { name: /filter status/i }))
      await userEvent.click(screen.getByRole('checkbox', { name: 'open' }))
      if (!screen.queryByRole('button', { name: /^clear$/i }))
        await userEvent.click(screen.getByRole('button', { name: /filter status/i }))
    },
    target: btn(/^clear$/i),
  },
  {
    n: 12,
    file: 'data-table/DataTable.tsx',
    what: 'clickable row',
    geometry: 'inset',
    surfaces: ['card'],
    clickable: false,
    insetStates: ['hover', 'selected'],
    scene: (s) => at(s, <DataTableScene />),
    target: () => screen.getByText('Beta').closest('tr')!,
  },
  {
    n: 13,
    file: 'data-table/DataTable.tsx',
    what: 'expand row',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DataTableScene />),
    target: () => screen.getAllByRole('button', { name: /expand row/i })[0],
  },
  {
    n: 14,
    file: 'date-picker/DatePicker.tsx',
    what: 'previous month',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DatePicker value={IN_MONTH} onChange={noop} defaultOpen />),
    target: btn(/previous month/i),
  },
  {
    n: 15,
    file: 'date-picker/DatePicker.tsx',
    what: 'next month',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DatePicker value={IN_MONTH} onChange={noop} defaultOpen />),
    target: btn(/next month/i),
  },
  {
    n: 16,
    file: 'date-picker/DatePicker.tsx',
    what: 'Today',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <DatePicker value={IN_MONTH} onChange={noop} defaultOpen />),
    target: btn(/^today$/i),
  },
  {
    n: 17,
    file: 'date-picker/DatePicker.tsx',
    what: 'open calendar icon',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) => at(s, <DatePicker value={IN_MONTH} onChange={noop} />),
    target: btn(/open calendar/i),
  },
  {
    n: 18,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'input: previous month',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(s, <DateRangePicker defaultValue={{ start: IN_MONTH, end: null }} defaultOpen />),
    target: btn(/previous month/i),
  },
  {
    n: 19,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'input: next month',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(s, <DateRangePicker defaultValue={{ start: IN_MONTH, end: null }} defaultOpen />),
    target: btn(/next month/i),
  },
  {
    n: 20,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'input: Today',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(s, <DateRangePicker defaultValue={{ start: IN_MONTH, end: null }} defaultOpen />),
    target: btn(/^today$/i),
  },
  {
    n: 21,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'calendar: previous month',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <DateRangePicker
          variant="calendar"
          defaultValue={{ start: IN_MONTH, end: null }}
          defaultOpen
        />
      ),
    target: btn(/previous month/i),
  },
  {
    n: 22,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'calendar: next month',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <DateRangePicker
          variant="calendar"
          defaultValue={{ start: IN_MONTH, end: null }}
          defaultOpen
        />
      ),
    target: btn(/next month/i),
  },
  {
    n: 23,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'calendar: Today',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <DateRangePicker
          variant="calendar"
          defaultValue={{ start: IN_MONTH, end: null }}
          defaultOpen
        />
      ),
    target: btn(/^today$/i),
  },
  {
    n: 24,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'calendar: Clear',
    popup: true,
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <DateRangePicker
          variant="calendar"
          defaultValue={{ start: IN_MONTH, end: null }}
          defaultOpen
        />
      ),
    target: btn(/clear dates/i),
  },
  {
    n: 25,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'start open-calendar icon',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) => at(s, <DateRangePicker defaultValue={{ start: IN_MONTH, end: IN_MONTH }} />),
    target: () => screen.getAllByRole('button', { name: /open calendar/i })[0],
  },
  {
    n: 26,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'end open-calendar icon',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) => at(s, <DateRangePicker defaultValue={{ start: IN_MONTH, end: IN_MONTH }} />),
    target: () => screen.getAllByRole('button', { name: /open calendar/i })[1],
  },
  {
    n: 27,
    file: 'date-picker/DateRangePicker.tsx',
    what: 'clear dates icon',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) => at(s, <DateRangePicker defaultValue={{ start: IN_MONTH, end: IN_MONTH }} />),
    target: btn(/clear dates/i),
  },
  {
    n: 28,
    file: 'file-upload/FileUpload.tsx',
    what: 'file list remove',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <FileUpload value={[new File(['x'], 'a.txt', { type: 'text/plain' })]} onChange={noop} />
      ),
    target: btn(/remove/i),
  },
  {
    n: 29,
    file: 'file-upload/ImageUpload.tsx',
    what: 'single Replace',
    geometry: 'tight',
    exception: 'image',
    surfaces: ['background'],
    clickable: true,
    scene: (s) => at(s, <ImageUpload value={[WHITE_PIXEL]} max={1} onRemove={noop} />),
    target: btn(/replace/i),
  },
  {
    n: 30,
    file: 'file-upload/ImageUpload.tsx',
    what: 'single Remove',
    geometry: 'tight',
    exception: 'image',
    surfaces: ['background'],
    clickable: true,
    scene: (s) => at(s, <ImageUpload value={[WHITE_PIXEL]} max={1} onRemove={noop} />),
    target: btn(/^remove$/i),
  },
  {
    n: 31,
    file: 'file-upload/ImageUpload.tsx',
    what: 'single empty add',
    geometry: 'outset',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) => at(s, <ImageUpload value={[]} max={1} />),
    target: () => screen.getAllByRole('button')[0],
  },
  {
    n: 32,
    file: 'file-upload/ImageUpload.tsx',
    what: 'multi remove',
    geometry: 'tight',
    exception: 'image',
    surfaces: ['background'],
    clickable: true,
    scene: (s) => at(s, <ImageUpload value={[WHITE_PIXEL, WHITE_PIXEL]} max={4} onRemove={noop} />),
    target: () => screen.getAllByRole('button', { name: /remove image/i })[0],
  },
  {
    n: 33,
    file: 'file-upload/ImageUpload.tsx',
    what: 'multi add',
    geometry: 'outset',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) => at(s, <ImageUpload value={[WHITE_PIXEL]} max={4} onRemove={noop} />),
    target: () =>
      screen
        .getAllByRole('button')
        .filter((b) => !/remove/i.test(b.getAttribute('aria-label') ?? ''))[0],
  },
  {
    n: 34,
    file: 'motion/AnimatedToast.tsx',
    what: 'action',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: () => <AnimatedToastContainer />,
    open: async () => showAnimatedToast(),
    target: btn(/undo/i),
  },
  {
    n: 35,
    file: 'motion/AnimatedToast.tsx',
    what: 'close',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: false,
    scene: () => <AnimatedToastContainer />,
    open: async () => showAnimatedToast(),
    target: btn(/close/i),
  },
  {
    n: 36,
    file: 'toast/Toast.tsx',
    what: 'action',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: () => <ToastScene />,
    target: btn(/undo/i),
  },
  {
    n: 37,
    file: 'toast/Toast.tsx',
    what: 'close',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: () => <ToastScene />,
    target: btn(/close/i),
  },
  {
    n: 38,
    file: 'navbar/Navbar.tsx',
    what: 'NavbarBrand <a>',
    geometry: 'outset',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) => at(s, <NavbarBrand href="#brand" name="Arkite" />),
    target: () => screen.getByRole('link', { name: /arkite/i }),
  },
  {
    n: 38.5,
    file: 'navbar/Navbar.tsx',
    what: 'NavbarBrand renderLink',
    geometry: 'outset',
    surfaces: ['background', 'card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <NavbarBrand
          href="#brand2"
          name="Arkite"
          renderLink={({ href, children, className }) => (
            <a href={href} className={className} data-custom="1">
              {children}
            </a>
          )}
        />
      ),
    target: () => screen.getByRole('link', { name: /arkite/i }),
  },
  {
    n: 39,
    file: 'sheet-select/SheetSelect.tsx',
    what: 'option',
    popup: true,
    geometry: 'tight',
    surfaces: ['background'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <SheetSelect
          options={[
            { value: 'a', label: 'Apple' },
            { value: 'b', label: 'Banana' },
          ]}
          defaultValue="a"
          defaultOpen
          title="Fruit"
        />
      ),
    target: () => screen.getByRole('option', { name: /banana/i }),
  },
  {
    n: 39.5,
    file: 'sheet-select/SheetSelect.tsx',
    what: 'option (selected, on muted)',
    popup: true,
    geometry: 'tight',
    surfaces: ['background'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <SheetSelect
          options={[
            { value: 'a', label: 'Apple' },
            { value: 'b', label: 'Banana' },
          ]}
          defaultValue="a"
          defaultOpen
          title="Fruit"
        />
      ),
    target: () => screen.getByRole('option', { name: /apple/i }),
  },
  {
    n: 40,
    file: 'tenant-switcher/TenantSwitcher.tsx',
    what: 'trigger',
    geometry: 'outset',
    surfaces: ['background'],
    clickable: true,
    scene: (s) =>
      at(s, <TenantSwitcher tenants={TENANTS} value={null} onChange={noop} showAllOption />),
    target: () => screen.getAllByRole('button')[0],
  },
  {
    n: 41,
    file: 'tenant-switcher/TenantSwitcher.tsx',
    what: '"all tenants" option',
    geometry: 'inset',
    surfaces: ['card'],
    clickable: true,
    insetStates: ['hover'],
    scene: (s) =>
      at(
        s,
        <TenantSwitcher
          tenants={TENANTS}
          value={TENANTS[0]}
          onChange={noop}
          showAllOption
          allLabel="All tenants"
        />
      ),
    open: async () => userEvent.click(screen.getAllByRole('button')[0]),
    target: btn(/all tenants/i),
  },
  {
    n: 41.5,
    file: 'tenant-switcher/TenantSwitcher.tsx',
    what: '"all tenants" option (selected → secondary)',
    geometry: 'inset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) =>
      at(
        s,
        <TenantSwitcher
          tenants={TENANTS}
          value={null}
          onChange={noop}
          showAllOption
          allLabel="All tenants"
        />
      ),
    open: async () => userEvent.click(screen.getAllByRole('button')[0]),
    target: () => screen.getAllByRole('button', { name: /all tenants/i }).at(-1)!,
  },
  {
    n: 42,
    file: 'tenant-switcher/TenantSwitcher.tsx',
    what: 'option (renderTenant)',
    geometry: 'inset',
    surfaces: ['card'],
    clickable: true,
    insetStates: ['hover'],
    scene: (s) =>
      at(
        s,
        <TenantSwitcher
          tenants={TENANTS}
          value={null}
          onChange={noop}
          renderTenant={(t) => <div style={{ padding: 8 }}>{t.name}</div>}
        />
      ),
    open: async () => userEvent.click(screen.getAllByRole('button')[0]),
    target: btn(/globex/i),
  },
  {
    n: 43,
    file: 'tenant-switcher/TenantSwitcher.tsx',
    what: 'option (default)',
    geometry: 'inset',
    surfaces: ['card'],
    clickable: true,
    insetStates: ['hover'],
    scene: (s) => at(s, <TenantSwitcher tenants={TENANTS} value={null} onChange={noop} />),
    open: async () => userEvent.click(screen.getAllByRole('button')[0]),
    target: btn(/globex/i),
  },
  {
    n: 43.5,
    file: 'tenant-switcher/TenantSwitcher.tsx',
    what: 'option (default, selected → secondary)',
    geometry: 'inset',
    surfaces: ['card'],
    clickable: true,
    scene: (s) => at(s, <TenantSwitcher tenants={TENANTS} value={TENANTS[1]} onChange={noop} />),
    open: async () => userEvent.click(screen.getAllByRole('button')[0]),
    target: () => screen.getAllByRole('button', { name: /globex/i }).at(-1)!,
  },
  {
    n: 44,
    file: 'tree/Tree.tsx',
    what: 'treeitem row',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: false,
    scene: (s) => at(s, <Tree data={TREE} defaultExpandedKeys={['root']} />),
    target: () =>
      (screen.getAllByRole('treeitem')[0].querySelector(':scope > div') as HTMLElement) ??
      screen.getAllByRole('treeitem')[0],
  },
  {
    n: 46,
    file: 'view-toggle/ViewToggle.tsx',
    what: 'option',
    geometry: 'tight',
    surfaces: ['background'],
    clickable: true,
    scene: (s) => at(s, <ViewToggle defaultValue="card" />),
    target: () => screen.getAllByRole('radio')[0] ?? screen.getAllByRole('button')[0],
  },
  {
    n: 47,
    file: 'admin-layout/AdminLayout.tsx',
    what: 'collapsed SidebarBrand',
    geometry: 'outset',
    surfaces: ['card'],
    clickable: true,
    scene: () => <AdminScene />,
    open: async () => {
      await userEvent.click(screen.getByRole('button', { name: /toggle sidebar/i }))
    },
    target: () => screen.getByTitle(/expand menu/i),
  },
  {
    n: 48,
    file: 'virtual-list/VirtualList.tsx',
    what: 'VirtualList scroll container',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: false,
    scene: (s) =>
      at(
        s,
        <VirtualList
          items={items}
          height={160}
          renderItem={(item) => <div style={{ height: 32 }}>{item}</div>}
          data-testid="vl"
        />
      ),
    target: () => document.querySelector('[tabindex="0"]') as HTMLElement,
  },
  {
    n: 49,
    file: 'virtual-list/VirtualList.tsx',
    what: 'InfiniteScroll scroll container',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: false,
    scene: (s) =>
      at(
        s,
        <InfiniteScroll
          items={items}
          height={160}
          hasMore={false}
          onLoadMore={noop}
          renderItem={(item) => <div style={{ height: 32 }}>{item}</div>}
        />
      ),
    target: () => document.querySelector('[tabindex="0"]') as HTMLElement,
  },
  {
    n: 50,
    file: 'table/Table.tsx',
    what: 'scroll wrapper with tabIndex',
    geometry: 'tight',
    surfaces: ['background', 'card'],
    clickable: false,
    scene: (s) =>
      at(
        s,
        <Table wrapperProps={{ tabIndex: 0, 'aria-label': 'Scrollable table' } as never}>
          <TableBody>
            <TableRow>
              <TableCell>Cell</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      ),
    target: () => screen.getByLabelText('Scrollable table'),
  },
]

export const ROW_SELECTED_SCENE = (s: Surface) => at(s, <DataTableScene selected />)
export { ToastScene, DataTableScene }
