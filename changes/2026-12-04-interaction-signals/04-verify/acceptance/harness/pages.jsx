// Acceptance pages (round-01 independent verifier). Written from Proposal
// appendix B / AC text. `data-acc="…"` names elements the runner addresses.
import { useState } from 'react'
import {
  AdminLayout,
  Alert,
  Breadcrumb,
  Button,
  Calendar,
  Card,
  Checkbox,
  CheckboxCard,
  ColorPicker,
  Combobox,
  CopyButton,
  DataTable,
  DatePicker,
  DateRangePicker,
  Drawer,
  FileUpload,
  Input,
  Modal,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarLink,
  NumberInput,
  PageHeader,
  Pagination,
  PinInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadioGroup,
  SearchInput,
  SegmentedControl,
  Select,
  SheetSelect,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarToggle,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TagInput,
  Textarea,
  Tree,
  ViewToggle,
} from '@arkite-ui/core'

const noop = () => {}
const FRUIT = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
]
const ROWS = Array.from({ length: 12 }, (_, i) => ({ id: `R${i}`, name: `Row ${i}` }))
const COLS = [
  { key: 'id', header: 'ID', sortable: true },
  { key: 'name', header: 'Name' },
]
const NODES = [
  { key: 'a', label: 'Alpha', children: [{ key: 'a1', label: 'Alpha one' }] },
  { key: 'b', label: 'Beta' },
]

const Row = ({ children }) => (
  <div className="flex flex-wrap items-center gap-6 py-3">{children}</div>
)

// ── Appendix B, everything that sits on a page surface ──
function FocusPage() {
  const [tags, setTags] = useState(['one'])
  return (
    <div className="max-w-5xl">
      <Row>
        <Button data-acc="btn-primary">Primary</Button>
        <Button variant="outline" data-acc="btn-outline">
          Outline
        </Button>
        <Button variant="destructive" data-acc="btn-destructive">
          Destructive
        </Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link" data-acc="btn-link">
          Link
        </Button>
        <CopyButton value="x" data-acc="copy" />
        <CopyButton value="x" variant="link" data-acc="copy-link" />
      </Row>
      <Row>
        <Card interactive onClick={noop} data-acc="card" className="w-40">
          Card
        </Card>
        <PageHeader title="Header" onBack={noop} />
      </Row>
      <Row>
        <div className="w-56">
          <Input placeholder="Input" data-acc="input" />
        </div>
        <div className="w-56">
          <Input error placeholder="Error" data-acc="input-error" />
        </div>
        <div className="w-56">
          <Textarea placeholder="Textarea" data-acc="textarea" />
        </div>
      </Row>
      <Row>
        <div className="w-56" data-acc="select-wrap">
          <Select options={FRUIT} placeholder="Select" error />
        </div>
        <div className="w-40">
          <NumberInput defaultValue={3} error />
        </div>
        <div className="w-56">
          <SearchInput defaultValue="query" placeholder="Search" />
        </div>
        <div className="w-56">
          <SheetSelect options={FRUIT} placeholder="Sheet" error />
        </div>
      </Row>
      <Row>
        <PinInput length={3} error />
        <div className="w-64">
          <TagInput value={tags} onChange={setTags} placeholder="Tag" error />
        </div>
        <ColorPicker defaultValue="#3b82f6" error />
      </Row>
      <Row>
        <Checkbox label="Check" />
        <RadioGroup
          name="r"
          value="a"
          onChange={noop}
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
        />
        <Switch label="Switch" />
        <div className="w-56">
          <CheckboxCard label="Card choice" />
        </div>
      </Row>
      <Row>
        {['default', 'pills', 'underline'].map((v) => (
          <Tabs key={v} defaultValue="a" variant={v}>
            <TabsList>
              <TabsTrigger value="a">A-{v}</TabsTrigger>
              <TabsTrigger value="b">B-{v}</TabsTrigger>
            </TabsList>
            <TabsContent value="a">
              <span className="text-sm">panel</span>
            </TabsContent>
          </Tabs>
        ))}
        <SegmentedControl
          defaultValue="1"
          options={[
            { value: '1', label: 'One' },
            { value: '2', label: 'Two' },
          ]}
        />
      </Row>
      <Row>
        <Pagination currentPage={2} totalPages={5} onPageChange={noop} showPageSize mode="full" />
      </Row>
      <Row>
        <div className="w-full">
          <DataTable data={ROWS} columns={COLS} getRowKey={(r) => r.id} selectable pagination />
        </div>
      </Row>
      <Row>
        <Tree data={NODES} checkable defaultExpandedKeys={['a']} />
        <FileUpload onChange={noop} />
        <Alert dismissible onClose={noop} title="Alert">
          Body
        </Alert>
      </Row>
      <Row>
        <div className="w-56">
          <DatePicker defaultValue={new Date(2026, 11, 10)} error />
        </div>
        <div className="w-72">
          <DateRangePicker error />
        </div>
        <div className="w-56">
          <Combobox options={FRUIT} placeholder="Combobox" error />
        </div>
      </Row>
    </div>
  )
}

// ── Alert close button on each soft background ──
function AlertPage() {
  return (
    <div className="flex max-w-xl flex-col gap-6">
      {['info', 'success', 'warning', 'error'].map((v) => (
        <Alert key={v} variant={v} dismissible onClose={noop} title={v} data-acc={`alert-${v}`}>
          Text
        </Alert>
      ))}
    </div>
  )
}

// ── Calendar cells, today ──
function CalendarPage() {
  return (
    <div className="flex flex-wrap gap-8">
      <Calendar defaultValue={new Date(2026, 11, 10)} defaultMonth={new Date(2026, 11, 1)} />
      <DatePicker defaultOpen defaultValue={new Date(2026, 11, 10)} />
      <div className="w-80">
        <DateRangePicker
          defaultOpen
          defaultValue={{ start: new Date(2026, 11, 2), end: new Date(2026, 11, 8) }}
        />
      </div>
    </div>
  )
}

function RangeCalendarPage() {
  return (
    <div className="w-80" data-acc="drp-cal">
      <DateRangePicker variant="calendar" />
    </div>
  )
}

function RangeInputPage() {
  return (
    <div className="w-80" data-acc="drp-input">
      <DateRangePicker />
    </div>
  )
}

// ── Overlays: focus inside modal / drawer / popover ──
function OverlayPage() {
  const params = new URLSearchParams(location.search)
  const which = params.get('overlay')
  return (
    <div>
      <p className="text-sm">behind</p>
      {which === 'modal' && (
        <Modal open onClose={noop} title="Modal" footer={<Button>OK</Button>}>
          <Input placeholder="in modal" />
        </Modal>
      )}
      {which === 'drawer' && (
        <Drawer open onClose={noop} title="Drawer" footer={<Button>OK</Button>}>
          <Input placeholder="in drawer" />
        </Drawer>
      )}
      {which === 'popover' && (
        <Popover defaultOpen>
          <PopoverTrigger asChild>
            <Button variant="outline">Open</Button>
          </PopoverTrigger>
          <PopoverContent>
            <div className="flex flex-col gap-2">
              <Input placeholder="in popover" />
              <Button>Inside</Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

// ── Navbar at y = 0 in several heights (bare page, no padding) ──
function NavTopPage() {
  const params = new URLSearchParams(location.search)
  const h = params.get('h')
  const bordered = params.get('bordered') !== '0'
  return (
    <div>
      <Navbar height={h ? `${h}px` : undefined} bordered={bordered} data-acc="navbar">
        <NavbarBrand>Brand</NavbarBrand>
        <NavbarContent>
          <NavbarLink href="#a" data-acc="nl-a">
            Home
          </NavbarLink>
          <NavbarLink href="#b" active data-acc="nl-active">
            Orders
          </NavbarLink>
          <NavbarLink href="#c" active aria-current="location" data-acc="nl-custom">
            Custom
          </NavbarLink>
          <NavbarItem active data-acc="ni-active">
            <NavbarLink href="#d" active data-acc="nl-nested">
              Reports
            </NavbarLink>
          </NavbarItem>
          <NavbarItem data-acc="ni-plain">
            <span className="text-sm">Plain</span>
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <p className="p-4 text-sm">content</p>
    </div>
  )
}

// ── Sidebar ──
const Ico = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="6" fill="currentColor" />
  </svg>
)
function SidebarBlock({ collapsed }) {
  return (
    <Sidebar collapsed={collapsed}>
      <SidebarContent>
        <SidebarGroup label="Main">
          <SidebarItem icon={<Ico />} data-acc="sb-inactive">
            Dashboard
          </SidebarItem>
          <SidebarItem active icon={<Ico />} data-acc="sb-active">
            Orders
          </SidebarItem>
          <SidebarItem active aria-current="step" icon={<Ico />} data-acc="sb-custom">
            Custom
          </SidebarItem>
          <SidebarItem href="#x" active icon={<Ico />} data-acc="sb-link">
            As link
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarToggle />
    </Sidebar>
  )
}
function SidebarPage() {
  const params = new URLSearchParams(location.search)
  return (
    <div className="flex h-[420px] gap-6">
      <div className="border-border flex border" data-acc="sb-wrap">
        <SidebarBlock collapsed={params.get('collapsed') === '1'} />
      </div>
    </div>
  )
}

const NAV = [
  {
    label: 'Sales',
    icon: <span>S</span>,
    items: [{ path: '/orders', label: 'Orders' }],
  },
  { label: 'Catalog', icon: <span>C</span>, items: [{ path: '/products', label: 'Products' }] },
]
function RailPage() {
  return (
    <div className="h-[480px] overflow-hidden">
      <AdminLayout
        currentPath="/orders"
        navigation={NAV}
        brand={{ name: 'Acme', shortName: 'A' }}
        sidebarVariant="rail"
        hideToast
        onNavigate={noop}
      >
        <p className="text-sm">main</p>
      </AdminLayout>
    </div>
  )
}

// ── Links, CopyButton boxes, Tree selection ──
function LinksPage() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm">
        Text{' '}
        <Button variant="link" data-acc="link">
          resend
        </Button>{' '}
        text{' '}
        <Button variant="link" disabled data-acc="link-disabled">
          disabled
        </Button>{' '}
        <CopyButton value="v" variant="link" data-acc="copylink-inline" />
      </p>
      {['sm', 'md', 'lg', 'icon'].map((s) => (
        <div key={s} className="flex items-start gap-6">
          <CopyButton value="v" variant="link" size={s} data-acc={`cb-${s}`} />
          <Button variant="link" size={s} data-acc={`b-${s}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <rect width="16" height="16" fill="currentColor" />
            </svg>
            {s === 'icon' ? null : 'Copy'}
          </Button>
        </div>
      ))}
      <div className="w-64" data-acc="tree">
        <Tree data={NODES} defaultExpandedKeys={['a']} selectedKey="a1" onSelect={noop} />
      </div>
      <div className="w-64" data-acc="tree-lines">
        <Tree data={NODES} defaultExpandedKeys={['a']} selectedKey="b" onSelect={noop} showLines />
      </div>
      <Breadcrumb items={[{ label: 'Home', href: '#h' }, { label: 'Here' }]} />
      <ViewToggle defaultValue="table" />
      <div className="w-full">
        <DataTable data={ROWS.slice(0, 2)} columns={COLS} getRowKey={(r) => r.id} />
      </div>
    </div>
  )
}

// ── Hover probes ──
function HoverPage() {
  return (
    <div className="flex flex-col gap-4">
      <Button data-acc="hv-primary">Primary</Button>
      <Button variant="destructive" data-acc="hv-destructive">
        Destructive
      </Button>
      <div className="bg-primary-hover h-4 w-4" data-acc="hv-deep" />
      <div className="dark">
        <div className="bg-primary-hover h-4 w-4" data-acc="hv-nested-dark" />
        <Button data-acc="hv-nested-dark-btn">Nested dark</Button>
      </div>
    </div>
  )
}

function ColorPage() {
  return (
    <div data-acc="cp">
      <ColorPicker defaultValue="#3b82f6" presets={['#ef4444', '#3b82f6', '#10b981']} />
    </div>
  )
}

export const PAGES = {
  color: ColorPage,
  focus: FocusPage,
  alert: AlertPage,
  calendar: CalendarPage,
  'range-cal': RangeCalendarPage,
  'range-input': RangeInputPage,
  overlay: OverlayPage,
  'nav-top': NavTopPage,
  sidebar: SidebarPage,
  rail: RailPage,
  links: LinksPage,
  hover: HoverPage,
}
