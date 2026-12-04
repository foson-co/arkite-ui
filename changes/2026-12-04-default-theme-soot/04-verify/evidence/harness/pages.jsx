// The fixed page list of AC-38.
//
// Every page uses only API that exists in both @arkite-ui/core 0.23.1 and the
// candidate, so the same source builds against either package. Nothing here
// sets a theme: the look comes entirely from the package and the stylesheet
// the build was given.
//
// `data-ev="card-noshadow"` marks a Card that passes no `shadow` prop. Those
// are the only elements whose box-shadow is allowed to differ between the
// baseline and candidate + violet.css (AC-39); compare.mjs reads the marker.
import { useEffect, useState } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Calendar,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Combobox,
  DataTable,
  DatePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FilterBar,
  FilterBarActions,
  FilterBarFilters,
  FilterBarSearch,
  FilterSelect,
  InlineCode,
  Input,
  Kbd,
  Modal,
  PageHeader,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedControl,
  Select,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  StatCard,
  StatGroup,
  StatusDot,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToastContainer,
  ViewToggle,
  chartColorList,
  toast,
} from '@arkite-ui/core'
import { CreditCard, Home, Package, Settings, ShoppingCart, Users } from 'lucide-react'

const ORDERS = [
  {
    id: 'ORD-1042',
    customer: 'Lin Mei-hua',
    total: 'NT$ 12,480',
    status: 'paid',
    date: '2026-12-01',
  },
  {
    id: 'ORD-1041',
    customer: 'Chen Wei',
    total: 'NT$ 3,200',
    status: 'pending',
    date: '2026-12-01',
  },
  {
    id: 'ORD-1040',
    customer: 'Huang Yu-ting',
    total: 'NT$ 8,990',
    status: 'paid',
    date: '2026-11-30',
  },
  {
    id: 'ORD-1039',
    customer: 'Wang Chih-ming',
    total: 'NT$ 640',
    status: 'refunded',
    date: '2026-11-30',
  },
  {
    id: 'ORD-1038',
    customer: 'Tsai Pei-shan',
    total: 'NT$ 21,300',
    status: 'failed',
    date: '2026-11-29',
  },
  {
    id: 'ORD-1037',
    customer: 'Liu Chia-hao',
    total: 'NT$ 5,760',
    status: 'paid',
    date: '2026-11-29',
  },
]

const STATUS_BADGE = {
  paid: 'success',
  pending: 'warning',
  refunded: 'info',
  failed: 'destructive',
}

const ORDER_COLUMNS = [
  { key: 'id', header: 'Order', sortable: true, cell: (o) => <InlineCode>{o.id}</InlineCode> },
  { key: 'customer', header: 'Customer', sortable: true },
  { key: 'date', header: 'Date' },
  {
    key: 'status',
    header: 'Status',
    cell: (o) => <Badge variant={STATUS_BADGE[o.status]}>{o.status}</Badge>,
  },
  { key: 'total', header: 'Total', align: 'right' },
]

function Section({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="text-muted-foreground mb-3 text-xs font-medium tracking-wide uppercase">
        {title}
      </h2>
      {children}
    </section>
  )
}

// ── The order page of the prototype, rebuilt from its component list ──
function Orders() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageHeader
        title="Orders"
        description="Everything placed in the last 30 days"
        badge={<Badge variant="secondary">128</Badge>}
        actions={
          <>
            <Button variant="outline">Export</Button>
            <Button>New order</Button>
          </>
        }
      />
      <StatGroup columns={4}>
        <StatCard variant="bordered" label="Revenue" value="NT$ 482,300" change="+12%" trend="up" />
        <StatCard variant="bordered" label="Orders" value="128" change="+4%" trend="up" />
        <StatCard variant="bordered" label="Refunds" value="6" change="-2%" trend="down" />
        <StatCard variant="bordered" label="Avg. order" value="NT$ 3,768" trend="neutral" />
      </StatGroup>
      <Alert variant="warning" title="3 orders are waiting for payment confirmation">
        They are released automatically after 48 hours.
      </Alert>
      <Tabs defaultValue="all" variant="underline">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="paid">Paid</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="refunded">Refunded</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <Card data-ev="card-noshadow">
            <CardHeader title="All orders" description="Sorted by date" />
            <CardContent>
              <FilterBar>
                <FilterBarSearch placeholder="Search orders..." />
                <FilterBarFilters>
                  <FilterSelect
                    label="Status"
                    options={[
                      { value: 'paid', label: 'Paid' },
                      { value: 'pending', label: 'Pending' },
                    ]}
                  />
                </FilterBarFilters>
                <FilterBarActions>
                  <Button size="sm" variant="outline">
                    Filters
                  </Button>
                </FilterBarActions>
              </FilterBar>
              <div className="mt-4">
                <DataTable data={ORDERS} columns={ORDER_COLUMNS} getRowKey={(o) => o.id} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Cards() {
  const body = <p className="text-muted-foreground text-sm">Body text inside the card.</p>
  return (
    <div className="mx-auto max-w-6xl">
      <Section title="Card — shadow prop">
        <div className="grid grid-cols-4 gap-6">
          <Card data-ev="card-noshadow" padding="md">
            <p className="text-sm font-medium">no shadow prop</p>
            {body}
          </Card>
          <Card shadow="sm" padding="md">
            <p className="text-sm font-medium">shadow=&quot;sm&quot;</p>
            {body}
          </Card>
          <Card shadow="md" padding="md">
            <p className="text-sm font-medium">shadow=&quot;md&quot;</p>
            {body}
          </Card>
          <Card shadow="lg" padding="md">
            <p className="text-sm font-medium">shadow=&quot;lg&quot;</p>
            {body}
          </Card>
          <Card shadow="none" padding="md">
            <p className="text-sm font-medium">shadow=&quot;none&quot;</p>
            {body}
          </Card>
          <Card data-ev="card-noshadow" bordered={false} padding="md">
            <p className="text-sm font-medium">bordered=false</p>
            {body}
          </Card>
          <Card data-ev="card-noshadow" hoverable padding="md">
            <p className="text-sm font-medium">hoverable</p>
            {body}
          </Card>
          <Card data-ev="card-noshadow">
            <CardHeader title="With header" description="Compound children" />
            <CardContent>{body}</CardContent>
          </Card>
        </div>
      </Section>
      <Section title="StatCard — variants">
        <StatGroup columns={3}>
          <StatCard label="default" value="1,284" change="+8%" trend="up" icon={<Users />} />
          <StatCard
            variant="bordered"
            label="bordered"
            value="1,284"
            change="+8%"
            trend="up"
            icon={<Users />}
          />
          <StatCard
            variant="filled"
            label="filled"
            value="1,284"
            change="-3%"
            trend="down"
            icon={<Users />}
          />
        </StatGroup>
      </Section>
      <Section title="Small radii">
        <div className="flex items-center gap-4">
          <Kbd>⌘K</Kbd>
          <InlineCode>pnpm add @arkite-ui/core</InlineCode>
          <Avatar fallback="LM" />
          <Avatar fallback="CW" variant="rounded" />
          <Avatar fallback="HY" variant="square" />
        </div>
      </Section>
    </div>
  )
}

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
    <div className="mx-auto max-w-6xl">
      <Section title="Button — variants">
        <div className="flex flex-wrap items-center gap-4">
          {BUTTON_VARIANTS.map((v) => (
            <Button key={v} variant={v} data-ev-button={v}>
              {v}
            </Button>
          ))}
        </div>
      </Section>
      <Section title="Button — sizes">
        <div className="flex flex-wrap items-center gap-4">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Settings">
            <Settings />
          </Button>
          <Button variant="outline" size="sm">
            Small
          </Button>
          <Button variant="outline" size="md">
            Medium
          </Button>
          <Button variant="outline" size="lg">
            Large
          </Button>
        </div>
      </Section>
      <Section title="Button — disabled and loading">
        <div className="flex flex-wrap items-center gap-4">
          <Button disabled>Disabled</Button>
          <Button variant="outline" disabled>
            Disabled
          </Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
        </div>
      </Section>
    </div>
  )
}

const FRUIT = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'grape', label: 'Grape' },
]

function Form() {
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8">
      <Section title="Text input">
        <div className="flex flex-col gap-4">
          <Input placeholder="First field (receives focus)" data-ev-focus="input" />
          <Input defaultValue="Filled value" />
          <Input error errorMessage="This field is required" placeholder="Error state" />
          <Input disabled placeholder="Disabled" />
        </div>
      </Section>
      <Section title="Select (native) and Combobox">
        <div className="flex flex-col gap-4">
          <Select options={FRUIT} placeholder="Pick a fruit" />
          <div data-ev-combobox>
            <Combobox options={FRUIT} placeholder="Search a fruit" />
          </div>
        </div>
      </Section>
      <Section title="Checkbox">
        <div className="flex flex-col gap-3">
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Disabled" disabled />
          <Checkbox
            label="With description"
            description="Helper text under the label"
            defaultChecked
          />
        </div>
      </Section>
      <Section title="Switch">
        <div className="flex flex-col gap-3">
          <Switch label="Off" />
          <Switch label="On" defaultChecked />
          <Switch label="Disabled" disabled />
        </div>
      </Section>
    </div>
  )
}

function Table() {
  return (
    <div className="mx-auto max-w-6xl">
      <Section title="DataTable — two rows selected, column menu available">
        <DataTable
          data={ORDERS}
          columns={ORDER_COLUMNS}
          getRowKey={(o) => o.id}
          selectable
          defaultSelectedRows={new Set(['ORD-1041', 'ORD-1039'])}
          columnToggle
        />
      </Section>
    </div>
  )
}

function TabsPage() {
  const triggers = (
    <TabsList>
      <TabsTrigger value="a">Overview</TabsTrigger>
      <TabsTrigger value="b">Activity</TabsTrigger>
      <TabsTrigger value="c">Settings</TabsTrigger>
      <TabsTrigger value="d" disabled>
        Disabled
      </TabsTrigger>
    </TabsList>
  )
  const content = (
    <TabsContent value="a">
      <p className="text-muted-foreground p-2 text-sm">Panel content.</p>
    </TabsContent>
  )
  return (
    <div className="mx-auto max-w-4xl">
      {['default', 'pills', 'underline'].map((variant) => (
        <Section key={variant} title={`Tabs — ${variant}`}>
          <Tabs defaultValue="a" variant={variant}>
            {triggers}
            {content}
          </Tabs>
        </Section>
      ))}
      <Section title="SegmentedControl">
        <div className="flex items-center gap-6">
          <SegmentedControl
            defaultValue="7d"
            options={[
              { value: '1d', label: '1D' },
              { value: '7d', label: '7D' },
              { value: '30d', label: '30D' },
            ]}
          />
          <SegmentedControl
            size="sm"
            defaultValue="list"
            options={[
              { value: 'list', label: 'List' },
              { value: 'board', label: 'Board' },
            ]}
          />
        </div>
      </Section>
      <Section title="ViewToggle">
        <ViewToggle defaultValue="table" />
      </Section>
    </div>
  )
}

const STATUSES = ['success', 'warning', 'destructive', 'info']

function Feedback() {
  useEffect(() => {
    // duration 0 keeps them on screen; the order is fixed.
    toast.success('Saved', { description: 'Changes are live.', duration: 0 })
    toast.warning('Quota at 90%', { description: 'Upgrade to keep syncing.', duration: 0 })
    toast.error('Failed to save', { description: 'The server rejected the request.', duration: 0 })
    toast.info('New version available', { description: 'Reload to update.', duration: 0 })
  }, [])
  return (
    <div className="max-w-3xl">
      <Section title="Alert">
        <div className="flex flex-col gap-3">
          {STATUSES.map((v) => (
            <Alert key={v} variant={v} title={`${v} alert`}>
              Supporting text for the {v} state.
            </Alert>
          ))}
        </div>
      </Section>
      <Section title="Badge">
        <div className="flex flex-wrap items-center gap-3">
          {['default', 'secondary', 'outline', ...STATUSES].map((v) => (
            <Badge key={v} variant={v}>
              {v}
            </Badge>
          ))}
          <Badge variant="count">12</Badge>
        </div>
      </Section>
      <ToastContainer position="bottom-right" />
    </div>
  )
}

function ModalPage() {
  return (
    <div>
      <p className="text-muted-foreground text-sm">Page content behind the dialog.</p>
      <Modal
        open
        onClose={() => {}}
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
        <div className="mt-4">
          <Input placeholder="Type the order number to confirm" />
        </div>
      </Modal>
    </div>
  )
}

function PopoverPage() {
  return (
    <div className="flex justify-center pt-16">
      <Popover defaultOpen>
        <PopoverTrigger asChild>
          <Button variant="outline">Open popover</Button>
        </PopoverTrigger>
        <PopoverContent>
          <p className="text-sm font-medium">Dimensions</p>
          <p className="text-muted-foreground mb-3 text-sm">Set the size of the layer.</p>
          <Input defaultValue="100%" />
        </PopoverContent>
      </Popover>
    </div>
  )
}

function DropdownPage() {
  return (
    <div className="flex justify-center pt-16">
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Open menu</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Order ORD-1042</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>View</DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuItem disabled>Archive</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Refund</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function SidebarPage() {
  return (
    <div className="border-border flex h-[640px] border">
      <Sidebar>
        <SidebarHeader>
          <span className="px-2 text-sm font-semibold">Acme Admin</span>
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
          <SidebarGroup label="Settings">
            <SidebarItem icon={<Settings />}>General</SidebarItem>
            <SidebarItem icon={<CreditCard />} disabled>
              Billing
            </SidebarItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <span className="text-muted-foreground px-2 text-xs">v1.0</span>
        </SidebarFooter>
      </Sidebar>
      <div className="flex-1 p-6">
        <p className="text-muted-foreground text-sm">Main content area</p>
      </div>
    </div>
  )
}

// The clock is fixed by capture.mjs (2026-12-04), so "today" is stable.
function CalendarPage() {
  const [value] = useState(() => new Date(2026, 11, 10))
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8">
      <Section title="Calendar — a selected day, today outlined">
        <Calendar defaultValue={value} defaultMonth={new Date(2026, 11, 1)} />
      </Section>
      <Section title="DatePicker — open">
        <DatePicker defaultOpen defaultValue={value} />
      </Section>
    </div>
  )
}

const SERIES = [64, 48, 80, 36, 56]

function Charts() {
  return (
    <div className="mx-auto max-w-4xl">
      <Section title="chart-1 … chart-5 as bars">
        <Card data-ev="card-noshadow" padding="md">
          <div className="flex h-56 gap-6">
            {SERIES.map((height, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
                {/* The track has a definite height (the column minus the label), so
                    the bar's percentage resolves. Without it the bar is 0px tall;
                    capture.mjs refuses to continue if that happens again. */}
                <div className="flex min-h-0 w-full flex-1 items-end">
                  <div
                    className="w-full"
                    data-ev-chart={i + 1}
                    style={{ height: `${height}%`, background: chartColorList[i] }}
                  />
                </div>
                <span className="text-muted-foreground text-xs">chart-{i + 1}</span>
              </div>
            ))}
          </div>
        </Card>
      </Section>
      <Section title="chart colors as lines on the card surface">
        <Card data-ev="card-noshadow" padding="md">
          <svg viewBox="0 0 600 120" className="h-32 w-full" role="img" aria-label="Five series">
            {SERIES.map((_, i) => (
              <polyline
                key={i}
                fill="none"
                strokeWidth="2"
                stroke={chartColorList[i]}
                points={[0, 1, 2, 3, 4, 5]
                  .map((x) => `${x * 120},${100 - ((x * (i + 2) * 17 + i * 23) % 80)}`)
                  .join(' ')}
              />
            ))}
          </svg>
        </Card>
      </Section>
      <Section title="StatusDot">
        <div className="flex items-center gap-6">
          {['online', 'offline', 'busy', 'away'].map((s) => (
            <span key={s} className="flex items-center gap-2 text-sm">
              <StatusDot status={s} size="md" /> {s}
            </span>
          ))}
          <Avatar fallback="LM" status="online" />
          <Avatar fallback="CW" status="away" />
        </div>
      </Section>
    </div>
  )
}

export const PAGES = {
  orders: Orders,
  cards: Cards,
  buttons: Buttons,
  form: Form,
  'data-table': Table,
  tabs: TabsPage,
  feedback: Feedback,
  modal: ModalPage,
  popover: PopoverPage,
  'dropdown-menu': DropdownPage,
  sidebar: SidebarPage,
  calendar: CalendarPage,
  charts: Charts,
}
