// The four navigation surfaces that carry the "you are here" bar, each with
// one active item. Nothing here sets a theme or styles the bar: the look comes
// from the package and its stylesheet. (Direction A′ is one CSS rule that
// capture.mjs adds from outside; see its header.)
import {
  AdminLayout,
  Avatar,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarLink,
  NavbarSpacer,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarToggle,
} from '@arkite-ui/core'
import {
  FileText,
  FolderKanban,
  LayoutDashboard,
  LineChart,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react'

const icon = (Icon) => <Icon className="h-4 w-4" />

function SidebarPage({ collapsed }) {
  return (
    <div className="flex h-screen">
      <Sidebar defaultCollapsed={collapsed}>
        <SidebarHeader>
          {collapsed ? (
            <span className="text-sm font-semibold">A</span>
          ) : (
            <span className="px-2 text-sm font-semibold">Arkite</span>
          )}
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Main">
            <SidebarItem icon={icon(LayoutDashboard)} aria-label="Dashboard">
              Dashboard
            </SidebarItem>
            <SidebarItem icon={icon(FolderKanban)} aria-label="Projects" active>
              Projects
            </SidebarItem>
            <SidebarItem icon={icon(LineChart)} aria-label="Analytics">
              Analytics
            </SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Settings">
            <SidebarItem icon={icon(Settings)} aria-label="General">
              General
            </SidebarItem>
            <SidebarItem icon={icon(Users)} aria-label="Team">
              Team
            </SidebarItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarToggle />
        </SidebarFooter>
      </Sidebar>
      <main className="bg-muted flex-1 p-6">
        <p className="text-muted-foreground text-sm">Main content area</p>
      </main>
    </div>
  )
}

const classicNavigation = [
  {
    label: 'Overview',
    items: [{ path: '/dashboard', label: 'Dashboard', icon: icon(LayoutDashboard) }],
  },
  {
    label: 'Data',
    items: [
      { path: '/sources', label: 'Sources', icon: icon(FileText) },
      { path: '/runs', label: 'Runs', icon: icon(TrendingUp) },
      { path: '/items', label: 'Items', icon: icon(FolderKanban) },
    ],
  },
  { label: 'Settings', items: [{ path: '/settings', label: 'Settings', icon: icon(Settings) }] },
]

const railNavigation = [
  {
    label: 'Market',
    path: '/market',
    icon: <TrendingUp size={20} />,
    items: [{ path: '/market/tw', label: 'TW' }],
  },
  {
    label: 'Research',
    path: '/research',
    icon: <LineChart size={20} />,
    items: [{ path: '/research/reports', label: 'Reports' }],
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: <FileText size={20} />,
    items: [{ path: '/reports/all', label: 'All' }],
  },
  {
    label: 'Admin',
    path: '/admin',
    icon: <Users size={20} />,
    items: [{ path: '/admin/users', label: 'Users' }],
  },
]

const user = { name: 'Wilson', avatarFallback: 'W', roleLabel: 'Admin' }

function AdminLayoutPage({ rail }) {
  return (
    <AdminLayout
      sidebarVariant={rail ? 'rail' : 'classic'}
      currentPath={rail ? '/research/reports' : '/runs'}
      navigation={rail ? railNavigation : classicNavigation}
      brand={{ name: 'Arkite', shortName: 'A' }}
      user={user}
      onNavigate={() => {}}
      onLogout={() => {}}
      hideToast
    >
      <h1 className="text-2xl font-bold">{rail ? 'Research' : 'Runs'}</h1>
      <p className="text-muted-foreground mt-2 text-sm">Page content</p>
    </AdminLayout>
  )
}

function NavbarPage() {
  return (
    <div className="space-y-6">
      {/* Links placed straight in the bar: the active link draws the bar. */}
      <Navbar data-ev-navbar="links">
        <NavbarBrand name="Arkite" />
        <NavbarContent className="ml-8">
          <NavbarLink href="#dashboard">Dashboard</NavbarLink>
          <NavbarLink href="#projects" active>
            Projects
          </NavbarLink>
          <NavbarLink href="#settings">Settings</NavbarLink>
        </NavbarContent>
        <NavbarSpacer />
        <NavbarContent align="right">
          <NavbarItem>
            <Avatar size="sm" fallback="W" />
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      {/* Links wrapped in items: the active item draws the one bar. */}
      <Navbar data-ev-navbar="items">
        <NavbarBrand name="Arkite" />
        <NavbarContent className="ml-8">
          <NavbarItem>
            <NavbarLink href="#dashboard">Dashboard</NavbarLink>
          </NavbarItem>
          <NavbarItem active data-ev-active-item>
            <NavbarLink href="#projects" active>
              Projects
            </NavbarLink>
          </NavbarItem>
          <NavbarItem>
            <NavbarLink href="#settings">Settings</NavbarLink>
          </NavbarItem>
        </NavbarContent>
      </Navbar>
    </div>
  )
}

export const PAGES = {
  'sidebar-expanded': () => <SidebarPage collapsed={false} />,
  'sidebar-collapsed': () => <SidebarPage collapsed />,
  'admin-layout': () => <AdminLayoutPage rail={false} />,
  'admin-rail': () => <AdminLayoutPage rail />,
  navbar: () => <NavbarPage />,
}
