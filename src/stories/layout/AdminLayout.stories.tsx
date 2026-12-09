import { useState } from 'react'
import type { Meta, StoryFn } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { TrendingUp, LineChart, FileText, Users, Search } from 'lucide-react'
import { AdminLayout, useAdminLayout, type AdminNavGroup } from '../../components/admin-layout'
import { Button } from '../../components/button'
import { Input } from '../../components/input'
import { Badge } from '../../components/badge'
import { SegmentedControl } from '../../components/segmented-control'

const navigation: AdminNavGroup[] = [
  {
    label: 'Overview',
    items: [{ path: '/dashboard', label: 'Dashboard' }],
  },
  {
    label: 'Platform',
    visibleWhen: (ctx) => ctx.hasPermission?.(['platform:access']) ?? false,
    items: [
      { path: '/tenants', label: 'Tenants' },
      { path: '/platform-users', label: 'Users' },
    ],
  },
  {
    label: 'Data',
    items: [
      { path: '/sources', label: 'Sources', permissions: ['sources:view'] },
      {
        path: '/runs',
        label: 'Runs',
        badge: (
          <Badge variant="info" className="text-2xs px-1.5 py-0">
            3
          </Badge>
        ),
      },
      { path: '/items', label: 'Items' },
    ],
  },
  {
    label: 'Integrations',
    items: [
      { path: '/webhooks', label: 'Webhooks' },
      { path: '/docs', label: 'API Docs', external: true },
    ],
  },
  {
    label: 'Settings',
    items: [{ path: '/settings', label: 'Settings' }],
  },
]

const meta: Meta = {
  component: AdminLayout,
  title: 'Layout/AdminLayout',
  parameters: { layout: 'fullscreen' },
}

export default meta

const DefaultDemo = () => {
  const [path, setPath] = useState('/dashboard')
  return (
    <AdminLayout
      currentPath={path}
      onNavigate={setPath}
      navigation={navigation}
      brand={{ name: 'Arkite', shortName: 'A' }}
      user={{
        name: 'Wilson Chen',
        email: 'wilson@example.com',
        avatarFallback: 'WC',
        roleLabel: 'Admin',
        roleBadgeVariant: 'success',
      }}
      hasPermission={() => true}
      onLogout={() => alert('Logout clicked')}
    >
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">
          {path
            .replace('/', '')
            .replace('-', ' ')
            .replace(/^\w/, (c) => c.toUpperCase()) || 'Dashboard'}
        </h1>
        <p className="text-muted-foreground">Current path: {path}</p>
      </div>
    </AdminLayout>
  )
}

export const Default: StoryFn = () => <DefaultDemo />

const WithBasePathDemo = () => {
  const [path, setPath] = useState('/admin/dashboard')
  return (
    <AdminLayout
      currentPath={path}
      onNavigate={setPath}
      basePath="/admin"
      navigation={navigation}
      brand={{ name: 'My SaaS', shortName: 'MS' }}
      user={{
        name: 'Demo User',
        email: 'demo@example.com',
        avatarFallback: 'DU',
      }}
      hasPermission={() => true}
    >
      <div>
        <h1 className="text-2xl font-bold">With basePath="/admin"</h1>
        <p className="text-muted-foreground mt-2">Current path: {path}</p>
      </div>
    </AdminLayout>
  )
}

export const WithBasePath: StoryFn = () => <WithBasePathDemo />

const CustomRenderLinkDemo = () => {
  const [path, setPath] = useState('/dashboard')
  return (
    <AdminLayout
      currentPath={path}
      onNavigate={setPath}
      navigation={navigation}
      brand={{ name: 'Next.js App' }}
      user={{ name: 'User', avatarFallback: 'U' }}
      hasPermission={() => true}
      renderLink={({ href, children, className }) => (
        // In a real app, this would be <Link href={href}>
        <a
          href={href}
          className={className}
          onClick={(e) => {
            e.preventDefault()
            setPath(href)
          }}
        >
          {children}
        </a>
      )}
    >
      <div>
        <h1 className="text-2xl font-bold">Custom renderLink</h1>
        <p className="text-muted-foreground mt-2">
          Using renderLink prop for framework-specific Link components
        </p>
      </div>
    </AdminLayout>
  )
}

export const CustomRenderLink: StoryFn = () => <CustomRenderLinkDemo />

/* ------------------------------------------------------------------ */
/*  sidebarVariant="rail" — 72px icon rail                             */
/*  Each nav group becomes one rail item (icon + small label).         */
/*  Sub-items live in the optional `subNav` slot above the main area.  */
/* ------------------------------------------------------------------ */

const railNavigation: AdminNavGroup[] = [
  {
    label: '市場',
    path: '/market',
    icon: <TrendingUp size={20} />,
    items: [
      { path: '/market/tw', label: '台股' },
      { path: '/market/us', label: '美股' },
      { path: '/market/crypto', label: '加密貨幣' },
    ],
  },
  {
    label: '經濟指標',
    path: '/indicators',
    icon: <LineChart size={20} />,
    items: [
      { path: '/indicators/rates', label: '利率' },
      { path: '/indicators/inflation', label: '通膨' },
    ],
  },
  {
    label: '研究',
    path: '/research',
    icon: <FileText size={20} />,
    items: [
      { path: '/research/reports', label: '研究報告' },
      { path: '/research/notes', label: '筆記' },
    ],
  },
  {
    label: '管理',
    path: '/admin',
    icon: <Users size={20} />,
    items: [{ path: '/admin/users', label: '使用者' }],
  },
]

const RailDemo = ({ withSubNav }: { withSubNav: boolean }) => {
  const [path, setPath] = useState('/market/tw')
  const activeGroup = railNavigation.find(
    (g) =>
      g.items.some((i) => path === i.path || path.startsWith(`${i.path}/`)) ||
      (g.path && (path === g.path || path.startsWith(`${g.path}/`)))
  )

  return (
    <AdminLayout
      sidebarVariant="rail"
      currentPath={path}
      onNavigate={setPath}
      navigation={railNavigation}
      brand={{ name: 'ark-finance', shortName: 'AF' }}
      user={{ name: 'Wilson', avatarFallback: 'W', roleLabel: 'Analyst', roleBadgeVariant: 'info' }}
      hasPermission={() => true}
      onLogout={() => alert('Logout')}
      subNav={
        withSubNav && activeGroup ? (
          <SegmentedControl
            size="sm"
            options={activeGroup.items.map((i) => ({ value: i.path, label: i.label }))}
            value={
              activeGroup.items.find((i) => path === i.path || path.startsWith(`${i.path}/`))
                ?.path ?? activeGroup.items[0].path
            }
            onChange={(v) => setPath(v)}
          />
        ) : undefined
      }
    >
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{activeGroup?.label ?? 'Dashboard'}</h1>
        <p className="text-muted-foreground">Current path: {path}</p>
        <p className="text-muted-foreground text-sm">
          {withSubNav
            ? '在頂部 subNav 切換同區塊的子項；左側 rail 切換大類。'
            : 'subNav 未提供 — 只有左側 rail 導航。'}
        </p>
      </div>
    </AdminLayout>
  )
}

export const RailWithSubNav: StoryFn = () => <RailDemo withSubNav />
RailWithSubNav.storyName = 'Rail Variant (with subNav)'

export const RailWithoutSubNav: StoryFn = () => <RailDemo withSubNav={false} />
RailWithoutSubNav.storyName = 'Rail Variant (no subNav)'

const MobileBottomNavDemo = () => {
  const [path, setPath] = useState('/dashboard')
  const tabs = [
    { path: '/dashboard', label: '總覽', icon: '▦' },
    { path: '/users', label: '用戶', icon: '▤' },
    { path: '/reports', label: '報表', icon: '◔' },
    { path: '/settings', label: '設定', icon: '⚙' },
  ]
  return (
    <AdminLayout
      currentPath={path}
      onNavigate={setPath}
      navigation={navigation}
      brand={{ name: 'Arkite', shortName: 'A' }}
      // Desktop keeps the sidebar; below `md` it hides and bottomNav takes over
      hideSidebar="mobile"
      bottomNav={
        <div className="flex">
          {tabs.map((t) => (
            <button
              key={t.path}
              type="button"
              onClick={() => setPath(t.path)}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-xs ${
                path.startsWith(t.path) ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <span className="text-base leading-none">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Mobile bottom nav</h1>
        <p className="text-muted-foreground">Current path: {path}</p>
        <p className="text-muted-foreground text-sm">
          縮窄視窗(或用 Storybook viewport 切到 mobile):側欄消失、底部導覽出現, safe-area padding
          已內建,main 區自動讓位。
        </p>
      </div>
    </AdminLayout>
  )
}

export const MobileBottomNav: StoryFn = () => <MobileBottomNavDemo />
MobileBottomNav.storyName = 'Mobile (hideSidebar + bottomNav)'

const COLLAPSED_KEY = 'arkite-story-sidebar-collapsed'

/** Rendered in main: reads and sets the collapsed state through the hook. */
const CollapseReadout = () => {
  const layout = useAdminLayout()
  if (!layout) return null
  return (
    <div className="flex items-center gap-3">
      <p className="text-muted-foreground">
        Sidebar is {layout.sidebarCollapsed ? 'collapsed' : 'expanded'}.
      </p>
      <button
        type="button"
        className="rounded-md border px-3 py-1 text-sm"
        onClick={() => layout.setSidebarCollapsed(!layout.sidebarCollapsed)}
      >
        {layout.sidebarCollapsed ? 'Expand' : 'Collapse'} from the page
      </button>
    </div>
  )
}

const ControlledCollapseDemo = () => {
  const [path, setPath] = useState('/dashboard')
  // Controlled: the layout only requests; this state (persisted to
  // localStorage, so a reload keeps it) decides.
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSED_KEY) === 'true'
    } catch {
      return false
    }
  })
  const handleCollapsedChange = (next: boolean) => {
    setCollapsed(next)
    try {
      localStorage.setItem(COLLAPSED_KEY, String(next))
    } catch {
      // Storage unavailable (private mode): the state still works for this visit.
    }
  }
  return (
    <AdminLayout
      currentPath={path}
      onNavigate={setPath}
      navigation={navigation}
      brand={{ name: 'Arkite', shortName: 'A' }}
      sidebarCollapsed={collapsed}
      onSidebarCollapsedChange={handleCollapsedChange}
    >
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Controlled collapse</h1>
        <CollapseReadout />
        <p className="text-muted-foreground text-sm">
          `sidebarCollapsed` + `onSidebarCollapsedChange`, persisted to localStorage. The button
          above uses `useAdminLayout().setSidebarCollapsed` — the same path as the sidebar toggle.
        </p>
      </div>
    </AdminLayout>
  )
}

export const ControlledCollapse: StoryFn = () => <ControlledCollapseDemo />
ControlledCollapse.storyName = 'Controlled collapse (localStorage)'

/* ------------------------------------------------------------------ */
/*  sidebarHeader — a slot between the brand and the navigation        */
/*  Outside the navigation's scroll area, so a filter never scrolls   */
/*  away. A function swaps the content when the sidebar collapses.     */
/* ------------------------------------------------------------------ */

const SidebarHeaderSlotDemo = ({ variant }: { variant: 'classic' | 'rail' }) => {
  const [path, setPath] = useState(variant === 'rail' ? '/market/tw' : '/dashboard')
  const [filter, setFilter] = useState('')
  const source = variant === 'rail' ? railNavigation : navigation
  const filtered = source
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLowerCase().includes(filter.trim().toLowerCase())
      ),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <AdminLayout
      sidebarVariant={variant}
      currentPath={path}
      onNavigate={setPath}
      navigation={filtered}
      brand={{ name: 'Arkite', shortName: 'A' }}
      hasPermission={() => true}
      sidebarHeader={({ collapsed, variant: v }) =>
        collapsed || v === 'rail' ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Filter menu"
            className="mx-auto flex"
            onClick={() => setFilter('')}
          >
            <Search className="h-4 w-4" />
          </Button>
        ) : (
          <Input
            aria-label="Filter menu"
            placeholder="Filter menu…"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        )
      }
    >
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">sidebarHeader slot</h1>
        <p className="text-muted-foreground">Current path: {path}</p>
        <p className="text-muted-foreground text-sm">
          {variant === 'rail'
            ? 'rail 寬 72px:slot 放圖示鈕。'
            : '展開時是篩選框;收合側欄後 render function 換成圖示鈕。'}
        </p>
      </div>
    </AdminLayout>
  )
}

export const SidebarHeaderSlot: StoryFn = () => <SidebarHeaderSlotDemo variant="classic" />
SidebarHeaderSlot.storyName = 'sidebarHeader slot (classic)'

export const SidebarHeaderSlotRail: StoryFn = () => <SidebarHeaderSlotDemo variant="rail" />
SidebarHeaderSlotRail.storyName = 'sidebarHeader slot (rail)'

/* ------------------------------------------------------------------ */
/*  Nav item descriptions                                              */
/*  `description` is the item's accessible description and shows in   */
/*  a hint on hover (300ms) and keyboard focus. Collapsed, every item  */
/*  shows its label in the hint.                                       */
/* ------------------------------------------------------------------ */

const describedNavigation: AdminNavGroup[] = [
  {
    label: 'Stores',
    items: [
      { path: '/stores', label: '門市', description: '管理門市資料與營業時間' },
      { path: '/staff', label: '員工', description: '排班、權限與聯絡方式' },
      { path: '/reports', label: '報表' },
    ],
  },
]

const NavDescriptionsDemo = () => {
  const [path, setPath] = useState('/stores')
  return (
    <AdminLayout
      currentPath={path}
      onNavigate={setPath}
      navigation={describedNavigation}
      brand={{ name: 'Arkite', shortName: 'A' }}
    >
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Nav item descriptions</h1>
        <p className="text-muted-foreground text-sm">
          以 Tab 或滑鼠停留在「門市」「員工」上看說明;收合側欄後每個項目都顯示標籤提示。
        </p>
      </div>
    </AdminLayout>
  )
}

export const NavDescriptions: StoryFn = () => <NavDescriptionsDemo />
NavDescriptions.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement)
  const item = canvas.getByRole('button', { name: '門市' })
  await expect(item).toHaveAccessibleDescription('管理門市資料與營業時間')
  for (let i = 0; i < 20 && document.activeElement !== item; i++) await userEvent.tab()
  await expect(item).toHaveFocus()
  // The hint is portalled to body, outside the canvas.
  await waitFor(() =>
    expect(document.body.querySelector('[data-nav-hint]')).toHaveTextContent(
      '管理門市資料與營業時間'
    )
  )
}
