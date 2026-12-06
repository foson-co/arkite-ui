// The fixed page list of AC-44 (interaction signals).
//
// Copied from the default-theme (soot) evidence harness and rewritten for this
// change. Every page uses only API that exists in @arkite-ui/core 0.23.1, in
// the soot baseline (origin/main) and in the candidate, so the same source
// builds against all three packages. Pages set no theme themselves: main.jsx
// applies the theme named in the URL, the same way in every build.
//
// `data-ev-target="…"` names an element that capture.mjs hovers, focuses or
// samples. `data-ev="…"` marks an element for compare.mjs (see its header).
import { useEffect } from 'react'
import {
  AdminLayout,
  Breadcrumb,
  Button,
  Calendar,
  Checkbox,
  ColorPicker,
  CopyButton,
  DataTable,
  DatePicker,
  DateRangePicker,
  Input,
  Modal,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarLink,
  RadioGroup,
  SearchInput,
  SegmentedControl,
  Select,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  Switch,
  Tabs,
  TagInput,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToastContainer,
  Tree,
  ViewToggle,
  toast,
} from '@arkite-ui/core'
import { BookOpen, Home, Package, Settings, ShoppingCart, Users } from 'lucide-react'

const noop = () => {}

function Section({ title, children }) {
  return (
    <section className="mb-6">
      <h2 className="text-muted-foreground mb-3 text-xs font-medium tracking-wide uppercase">
        {title}
      </h2>
      {children}
    </section>
  )
}

// ── Sidebar: active item, collapsed, RTL ──
function SidebarBlock({ collapsed = false }) {
  return (
    <Sidebar collapsed={collapsed}>
      <SidebarHeader>
        <span className="px-2 text-sm font-semibold">{collapsed ? 'A' : 'Acme Admin'}</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup label="Main">
          <SidebarItem icon={<Home />}>Dashboard</SidebarItem>
          <SidebarItem icon={<ShoppingCart />} active>
            Orders
          </SidebarItem>
          <SidebarItem icon={<Package />}>Products</SidebarItem>
          <SidebarItem icon={<Users />}>Customers</SidebarItem>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

function SidebarPage() {
  return (
    <div className="flex h-[420px] gap-6" data-ev-content>
      <div className="border-border flex border" data-ev-target="sidebar-expanded">
        <SidebarBlock />
      </div>
      <div className="border-border flex border" data-ev-target="sidebar-collapsed">
        <SidebarBlock collapsed />
      </div>
      <div className="border-border flex border" dir="rtl" data-ev-target="sidebar-rtl">
        <SidebarBlock />
      </div>
    </div>
  )
}

// ── AdminLayout rail ──
const NAV = [
  {
    label: 'Sales',
    icon: <ShoppingCart />,
    items: [
      { path: '/orders', label: 'Orders' },
      { path: '/invoices', label: 'Invoices' },
    ],
  },
  { label: 'Catalog', icon: <Package />, items: [{ path: '/products', label: 'Products' }] },
  { label: 'People', icon: <Users />, items: [{ path: '/customers', label: 'Customers' }] },
]

function RailPage() {
  return (
    <div className="h-[560px] overflow-hidden" data-ev-content>
      <AdminLayout
        currentPath="/orders"
        navigation={NAV}
        brand={{ name: 'Acme Admin', shortName: 'A' }}
        sidebarVariant="rail"
        hideToast
        onNavigate={noop}
      >
        <p className="text-muted-foreground text-sm">Main content area</p>
      </AdminLayout>
    </div>
  )
}

// ── Navbar ──
function NavbarPage() {
  return (
    <div className="flex flex-col gap-6" data-ev-content>
      <div className="border-border border">
        <Navbar>
          <NavbarBrand>Acme</NavbarBrand>
          <NavbarContent>
            <NavbarLink href="#dashboard">Dashboard</NavbarLink>
            <NavbarLink href="#orders" active data-ev-target="navbar-active">
              Orders
            </NavbarLink>
            <NavbarLink href="#docs">
              <BookOpen className="inline size-4" /> Docs
            </NavbarLink>
            <NavbarItem active>
              <NavbarLink href="#reports" active>
                Reports
              </NavbarLink>
            </NavbarItem>
          </NavbarContent>
        </Navbar>
      </div>
      <div className="border-border border">
        <Navbar bordered={false} height="48px">
          <NavbarBrand>Compact</NavbarBrand>
          <NavbarContent>
            <NavbarLink href="#a" active>
              Overview
            </NavbarLink>
            <NavbarLink href="#b">Settings</NavbarLink>
          </NavbarContent>
        </Navbar>
      </div>
    </div>
  )
}

// ── Buttons ──
const BUTTON_VARIANTS = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'destructive',
  'gradient',
  'link',
]

function Buttons() {
  return (
    <div className="max-w-5xl" data-ev-content>
      <Section title="Button — variants">
        <div className="flex flex-wrap items-center gap-4">
          {BUTTON_VARIANTS.map((v) => (
            <Button key={v} variant={v} data-ev-button={v}>
              {v}
            </Button>
          ))}
        </div>
      </Section>
      <Section title="Button — disabled">
        <div className="flex flex-wrap items-center gap-4">
          <Button disabled>Disabled</Button>
          <Button variant="link" disabled>
            Disabled link
          </Button>
        </div>
      </Section>
      <Section title="CopyButton — link variant, three sizes">
        <div className="flex flex-wrap items-center gap-4">
          {['sm', 'md', 'lg'].map((size) => (
            <CopyButton key={size} value="token" variant="link" size={size} data-ev="copy-link" />
          ))}
          <CopyButton value="token" variant="outline" />
        </div>
      </Section>
    </div>
  )
}

// ── Links in text and in a table cell ──
const ROWS = [
  { id: 'ORD-1042', customer: 'Lin Mei-hua', total: 'NT$ 12,480' },
  { id: 'ORD-1041', customer: 'Chen Wei', total: 'NT$ 3,200' },
  { id: 'ORD-1040', customer: 'Huang Yu-ting', total: 'NT$ 8,990' },
]

const LINK_COLUMNS = [
  { key: 'id', header: 'Order' },
  { key: 'customer', header: 'Customer' },
  { key: 'total', header: 'Total' },
  {
    key: 'action',
    header: '',
    cell: () => (
      <Button variant="link" size="sm">
        View details
      </Button>
    ),
  },
]

function Links() {
  return (
    <div className="max-w-4xl" data-ev-content>
      <Section title="A link inside running text">
        <p className="text-sm">
          Payment for this order is still pending. You can{' '}
          <Button variant="link" data-ev-target="link-inline">
            resend the invoice
          </Button>{' '}
          or wait for the automatic reminder tomorrow.
        </p>
      </Section>
      <Section title="Links in table cells">
        <DataTable data={ROWS} columns={LINK_COLUMNS} getRowKey={(r) => r.id} />
      </Section>
    </div>
  )
}

// ── Form ──
const FRUIT = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
]

function Form() {
  return (
    <div className="grid max-w-4xl grid-cols-2 gap-8" data-ev-content>
      <Section title="Text input">
        <div className="flex flex-col gap-4">
          <Input placeholder="First field" data-ev-target="input" />
          <Input
            error
            errorMessage="This field is required"
            placeholder="Error state"
            data-ev-target="input-error"
          />
          <div data-ev-target="select">
            <Select options={FRUIT} placeholder="Pick a fruit" />
          </div>
        </div>
      </Section>
      <Section title="Clear buttons">
        <div className="flex flex-col gap-4" data-ev-target="clear-buttons">
          <SearchInput defaultValue="invoice" placeholder="Search" />
          <DatePicker defaultValue={new Date(2026, 11, 10)} />
        </div>
      </Section>
      <Section title="Checkbox and Radio">
        <div className="flex flex-col gap-3">
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <div data-ev-target="radio">
            <RadioGroup
              name="plan"
              value="pro"
              onChange={noop}
              options={[
                { value: 'basic', label: 'Basic' },
                { value: 'pro', label: 'Pro' },
              ]}
            />
          </div>
        </div>
      </Section>
      <Section title="Switch">
        <div className="flex flex-col gap-3" data-ev-target="switch">
          <Switch label="Off" />
          <Switch label="On" defaultChecked />
        </div>
      </Section>
    </div>
  )
}

// ── Tabs and SegmentedControl ──
function TabsPage() {
  return (
    <div className="max-w-3xl" data-ev-content>
      {['default', 'pills', 'underline'].map((variant) => (
        <Section key={variant} title={`Tabs — ${variant}`}>
          <Tabs defaultValue="a" variant={variant}>
            <TabsList>
              <TabsTrigger value="a" data-ev-target={`tab-${variant}`}>
                Overview
              </TabsTrigger>
              <TabsTrigger value="b">Activity</TabsTrigger>
              <TabsTrigger value="c">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="a">
              <p className="text-muted-foreground p-2 text-sm">Panel content.</p>
            </TabsContent>
          </Tabs>
        </Section>
      ))}
      <Section title="SegmentedControl">
        <div data-ev-target="segmented">
          <SegmentedControl
            defaultValue="7d"
            options={[
              { value: '1d', label: '1D' },
              { value: '7d', label: '7D' },
              { value: '30d', label: '30D' },
            ]}
          />
        </div>
      </Section>
    </div>
  )
}

// The clock is fixed by capture.mjs (2026-12-04), so "today" is stable.
function CalendarPage() {
  return (
    <div className="grid max-w-4xl grid-cols-2 gap-8" data-ev-content>
      <Section title="Calendar — a selected day, today outlined">
        <Calendar defaultValue={new Date(2026, 11, 10)} defaultMonth={new Date(2026, 11, 1)} />
      </Section>
      <Section title="DatePicker — open">
        <DatePicker defaultOpen defaultValue={new Date(2026, 11, 10)} />
      </Section>
    </div>
  )
}

function RangePage() {
  return (
    <div className="grid max-w-5xl grid-cols-2 gap-8" data-ev-content>
      <Section title="DateRangePicker — input variant, open">
        <div data-ev-target="range-input">
          <DateRangePicker defaultOpen defaultValue={{ start: new Date(2026, 11, 2), end: null }} />
        </div>
      </Section>
      <Section title="DateRangePicker — calendar variant, open">
        <DateRangePicker
          variant="calendar"
          defaultOpen
          defaultValue={{ start: new Date(2026, 11, 2), end: new Date(2026, 11, 8) }}
        />
      </Section>
    </div>
  )
}

const NODES = [
  {
    key: 'docs',
    label: 'Docs',
    children: [
      { key: 'guide', label: 'Guide' },
      { key: 'api', label: 'API' },
    ],
  },
  { key: 'blog', label: 'Blog' },
  { key: 'about', label: 'About' },
]

function TreePage() {
  return (
    <div className="grid max-w-3xl grid-cols-2 gap-8" data-ev-content>
      <Section title="Tree — Guide selected">
        <div className="border-border border p-2" data-ev-target="tree">
          <Tree data={NODES} defaultExpandedKeys={['docs']} selectedKey="guide" onSelect={noop} />
        </div>
      </Section>
      <Section title="Tree — with lines">
        <div className="border-border border p-2">
          <Tree
            data={NODES}
            defaultExpandedKeys={['docs']}
            selectedKey="api"
            onSelect={noop}
            showLines
          />
        </div>
      </Section>
    </div>
  )
}

const ORDER_COLUMNS = [
  { key: 'id', header: 'Order', sortable: true },
  { key: 'customer', header: 'Customer', sortable: true },
  { key: 'total', header: 'Total' },
]

function Table() {
  return (
    <div className="max-w-4xl" data-ev-content>
      <Section title="DataTable — one row selected">
        <DataTable
          data={ROWS}
          columns={ORDER_COLUMNS}
          getRowKey={(r) => r.id}
          selectable
          defaultSelectedRows={new Set(['ORD-1041'])}
        />
      </Section>
    </div>
  )
}

function ModalPage() {
  return (
    <div data-ev-content>
      <p className="text-muted-foreground text-sm">Page content behind the dialog.</p>
      <Modal
        open
        onClose={noop}
        title="Delete order ORD-1038?"
        description="This cannot be undone."
        footer={
          <>
            <Button variant="outline">Cancel</Button>
            <Button variant="destructive">Delete</Button>
          </>
        }
      >
        <p className="text-sm">The customer will be notified by email.</p>
      </Modal>
    </div>
  )
}

// Elements left on the browser's own focus outline (AC-06, second half).
function BrowserDefault() {
  useEffect(() => {
    toast.info('New version available', { description: 'Reload to update.', duration: 0 })
  }, [])
  return (
    <div className="max-w-3xl" data-ev-content>
      <Section title="Breadcrumb">
        <Breadcrumb
          items={[
            { label: 'Home', href: '#home' },
            { label: 'Orders', href: '#orders' },
            { label: 'ORD-1042' },
          ]}
        />
      </Section>
      <Section title="ViewToggle">
        <ViewToggle defaultValue="table" />
      </Section>
      <ToastContainer position="bottom-right" />
    </div>
  )
}

// ── Round-02: composite fields (TagInput remove button, ColorPicker hex field) ──
function Composite() {
  return (
    <div className="grid max-w-4xl grid-cols-2 gap-8" data-ev-content>
      <Section title="TagInput">
        <div className="w-72" data-ev-target="taginput">
          <TagInput aria-label="Tags" value={['billing', 'support']} onChange={noop} />
        </div>
      </Section>
      <Section title="ColorPicker">
        <div data-ev-target="colorpicker">
          <ColorPicker defaultValue="#3b82f6" />
        </div>
      </Section>
    </div>
  )
}

export const PAGES = {
  composite: Composite,
  sidebar: SidebarPage,
  rail: RailPage,
  navbar: NavbarPage,
  buttons: Buttons,
  links: Links,
  form: Form,
  tabs: TabsPage,
  calendar: CalendarPage,
  range: RangePage,
  tree: TreePage,
  'data-table': Table,
  modal: ModalPage,
  'browser-default': BrowserDefault,
}
