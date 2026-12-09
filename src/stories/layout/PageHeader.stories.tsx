import { useState } from 'react'
import type { Meta, StoryFn } from '@storybook/react-vite'
import { expect, waitFor } from 'storybook/test'
import { PageHeader } from '../../components/page-header'
import { Button } from '../../components/button'
import { Badge } from '../../components/badge'
import { AdminLayout, type AdminNavGroup } from '../../components/admin-layout'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/tabs'
import { DataTable, type Column } from '../../components/data-table'
import { BulkActionBar } from '../../components/bulk-action-bar'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
} satisfies Meta<typeof PageHeader>

export default meta

export const Default: StoryFn = () => (
  <PageHeader title="Users" description="Manage all registered users." />
)

export const WithActions: StoryFn = () => (
  <PageHeader
    title="Products"
    description="Manage your product catalog."
    actions={
      <>
        <Button variant="outline">Export</Button>
        <Button variant="primary">Add Product</Button>
      </>
    }
  />
)

export const WithBadge: StoryFn = () => (
  <PageHeader
    title="Orders"
    description="View and manage customer orders."
    badge={<Badge variant="info">128 total</Badge>}
    actions={<Button variant="primary">New Order</Button>}
  />
)

export const WithBackButton: StoryFn = () => (
  <PageHeader
    onBack={() => alert('Navigate back')}
    title="User Detail"
    description="View and edit user information."
    badge={<Badge variant="success">Active</Badge>}
    actions={
      <>
        <Button variant="outline">Reset Password</Button>
        <Button variant="primary">Save</Button>
      </>
    }
  />
)

export const Sizes: StoryFn = () => (
  <div className="space-y-8">
    {(['sm', 'md', 'lg'] as const).map((size) => (
      <PageHeader
        key={size}
        size={size}
        title={`Dashboard (size="${size}")`}
        description="Overview of your workspace activity."
        badge={<Badge variant="info">Live</Badge>}
      />
    ))}
  </div>
)

export const WithBreadcrumb: StoryFn = () => (
  <PageHeader
    breadcrumb={
      <nav className="text-muted-foreground text-sm">
        <span>Settings</span> / <span className="text-foreground">General</span>
      </nav>
    }
    title="General Settings"
    description="Configure your application preferences."
    actions={<Button variant="primary">Save Changes</Button>}
  />
)

/**
 * `sticky` outside `AdminLayout`: the header sticks to the top of the nearest
 * scroll container (here the page itself) with a bottom border and an opaque
 * background. Inside `AdminLayout` it also stretches to main's edges and
 * publishes its height as `--arkite-sticky-top`.
 */
export const Sticky: StoryFn = () => (
  <div>
    <PageHeader
      sticky
      title="Orders"
      description="Scroll the page — the header stays put."
      actions={<Button variant="primary">New Order</Button>}
    />
    <div className="space-y-3 pt-4">
      {Array.from({ length: 40 }, (_, i) => (
        <p key={i} className="text-muted-foreground text-sm">
          Order #{1000 + i}
        </p>
      ))}
    </div>
  </div>
)

/* ------------------------------------------------------------------ */
/*  Sticky inside AdminLayout — the whole composition                  */
/*  The `Tabs` root wraps the header AND the content, so the header    */
/*  (tabs row included) sticks for the whole page; the table header    */
/*  sticks right below it with `stickyHeader="page"`; the bulk bar     */
/*  centres on the content area.                                       */
/* ------------------------------------------------------------------ */

interface Order {
  id: number
  customer: string
  status: 'paid' | 'pending'
  total: number
}

const orders: Order[] = Array.from({ length: 60 }, (_, i) => ({
  id: 1000 + i,
  customer: `Customer ${i + 1}`,
  status: i % 3 === 0 ? 'pending' : 'paid',
  total: ((i * 37) % 500) + 20,
}))

const orderColumns: Column<Order>[] = [
  { key: 'id', header: 'Order', cell: (row) => `#${row.id}` },
  { key: 'customer', header: 'Customer' },
  {
    key: 'status',
    header: 'Status',
    cell: (row) => (
      <Badge variant={row.status === 'paid' ? 'success' : 'warning'}>{row.status}</Badge>
    ),
  },
  { key: 'total', header: 'Total', align: 'right', cell: (row) => row.total.toFixed(2) },
]

const stickyNavigation: AdminNavGroup[] = [
  {
    label: 'Sales',
    items: [
      { path: '/orders', label: 'Orders', description: 'Every order, newest first' },
      { path: '/customers', label: 'Customers' },
    ],
  },
]

const StickyInAdminLayoutDemo = () => {
  const [path, setPath] = useState('/orders')
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState<Set<string | number>>(() => new Set([1001, 1002]))

  return (
    <AdminLayout
      currentPath={path}
      onNavigate={setPath}
      navigation={stickyNavigation}
      brand={{ name: 'Arkite', shortName: 'A' }}
    >
      <Tabs value={tab} onChange={setTab}>
        <PageHeader
          sticky
          title="Orders"
          description="Scroll the page — the header and its tabs stay, the table header sticks below them."
          actions={<Button variant="primary">New Order</Button>}
        >
          <TabsList className="mt-3">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
          </TabsList>
        </PageHeader>
        {(['all', 'pending'] as const).map((value) => (
          <TabsContent key={value} value={value} className="mt-4">
            <DataTable<Order>
              data={value === 'pending' ? orders.filter((o) => o.status === 'pending') : orders}
              columns={orderColumns}
              getRowKey={(row) => row.id}
              stickyHeader="page"
              selectable
              selectedRows={selected}
              onSelectionChange={setSelected}
              pagination={false}
            />
          </TabsContent>
        ))}
      </Tabs>
      <BulkActionBar
        selectedCount={selected.size}
        left={<span className="text-sm">{selected.size} selected</span>}
        onClose={() => setSelected(new Set())}
      >
        <Button size="sm" variant="secondary">
          Export
        </Button>
      </BulkActionBar>
    </AdminLayout>
  )
}

/**
 * `sticky` inside `AdminLayout`, composed the way a list page should be: the
 * tabs row in the header's `children`, a `Tabs` root around header and
 * content, `DataTable stickyHeader="page"` under it, and a `BulkActionBar`
 * that centres on the content area. See `DESIGN.md` "Layout variables".
 */
export const StickyInAdminLayout: StoryFn = () => <StickyInAdminLayoutDemo />
StickyInAdminLayout.storyName = 'Sticky in AdminLayout (tabs, page table header, bulk bar)'
StickyInAdminLayout.parameters = { layout: 'fullscreen' }
StickyInAdminLayout.play = async ({ canvasElement }) => {
  const main = canvasElement.querySelector('main')
  await expect(main).not.toBeNull()
  // The sticky header publishes its measured height on main.
  await waitFor(() => expect(main?.style.getPropertyValue('--arkite-sticky-top')).toMatch(/px$/))
}
