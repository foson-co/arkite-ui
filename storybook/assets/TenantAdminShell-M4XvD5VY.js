import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as o,M as r,C as i,S as s}from"./blocks-CCs1sD02.js";import{S as l,D as m}from"./TenantAdminShell.stories-DS9GXeXO.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./LocaleProvider-DH0RxYug.js";import"./zh-tw-Bn9NZQoa.js";import"./AdminLayout-Z8fCu_-F.js";import"./Sidebar-dd_PV9aq.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./current-marker-CwWbu46D.js";import"./chevron-right-CT8TXDbO.js";import"./createLucideIcon-DD7P4Qyv.js";import"./chevron-left-74Zq7npz.js";import"./Navbar-BPpFIuZI.js";import"./Avatar-BFQrMQ2e.js";import"./StatusDot-9JrIfcgw.js";import"./Badge-BVp6gm-v.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./Toast-tbgflRHG.js";import"./toast-api-BVxYaTPI.js";import"./loader-circle-BKJFPFiu.js";import"./info-BQ578g8T.js";import"./triangle-alert-CBncPY6H.js";import"./circle-alert-CBa_ngBZ.js";import"./x-B08VmkAG.js";import"./field-a11y-l0mwovqb.js";import"./admin-layout-context-Cw3wSx2m.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./Card-DMTaMAkY.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-tJfgV-eJ.js";import"./SegmentedControl-P0w33uPh.js";import"./choice-navigation-CmoPy2p4.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./DescriptionList-EI8fpQnE.js";import"./responsive-Bk6lvVUl.js";import"./TenantSwitcher-DH2pBsVy.js";import"./chunk-H3I2CDXJ-CvbmC0Fp.js";import"./Spinner-Dg53Yj6u.js";import"./use-has-label-Dzeuy3dD.js";import"./Select-C0nPDv3f.js";import"./chevron-down-DJuhRBXB.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";const d=`import { useState } from 'react'
import {
  AdminLayout,
  Button,
  Card,
  CardContent,
  CardHeader,
  DescriptionItem,
  DescriptionList,
  LocaleProvider,
  SegmentedControl,
  Select,
  TenantSwitcher,
  toast,
  zhTW,
  type AdminNavGroup,
  type TenantItem,
} from '../../index'

type Role = 'platformAdmin' | 'member'

/**
 * The app layer owns permissions — the layout only receives a check
 * function. Here a role → permission map stands in for your auth store.
 */
const ROLE_PERMISSIONS: Record<Role, string[]> = {
  platformAdmin: ['platform:access', 'billing:view'],
  member: [],
}

/**
 * Navigation is plain data: group-level \`visibleWhen\` hides whole
 * sections, item-level \`permissions\` hides single entries. Adding a page
 * for a new role is a data change, not a layout change.
 */
const NAVIGATION: AdminNavGroup[] = [
  {
    label: '總覽',
    items: [{ path: '/dashboard', label: '儀表板' }],
  },
  {
    label: '平台管理',
    visibleWhen: (ctx) => ctx.hasPermission?.(['platform:access']) ?? false,
    items: [
      { path: '/tenants', label: '租戶' },
      { path: '/platform-users', label: '平台使用者' },
    ],
  },
  {
    label: '營運',
    items: [
      { path: '/orders', label: '訂單' },
      { path: '/billing', label: '帳務', permissions: ['billing:view'] },
    ],
  },
  {
    label: '設定',
    items: [{ path: '/settings', label: '設定' }],
  },
]

const TENANTS: TenantItem[] = [
  {
    id: 't1',
    name: '宏達物流',
    slug: 'hongda',
    planLabel: 'Enterprise',
    status: '啟用',
    statusVariant: 'success',
  },
  { id: 't2', name: '晨星文創', slug: 'morningstar', planLabel: 'Pro' },
  {
    id: 't3',
    name: '青田餐飲',
    slug: 'aozora',
    planLabel: 'Starter',
    status: '試用',
    statusVariant: 'warning',
  },
]

/**
 * Recipe: a multi-tenant admin shell.
 *
 * Composition: LocaleProvider (zhTW, once at the root — every built-in
 * string and aria-label localizes from here) → AdminLayout (brand +
 * permission-aware navigation + user) → TenantSwitcher in the navbar,
 * controlled via \`value\`/\`onChange\`. Routing is simulated with useState;
 * in a real SPA keep \`onNavigate\` for imperative moves and also pass
 * \`renderLink\` so nav items render as your router's \`<Link>\` elements.
 * The role toggle in the content area stands in for your auth layer.
 */
export function TenantAdminShell() {
  const [role, setRole] = useState<Role>('platformAdmin')
  const [tenant, setTenant] = useState<TenantItem | null>(TENANTS[0])
  const [path, setPath] = useState('/dashboard')

  const hasPermission = (permissions: string[]) =>
    permissions.some((p) => ROLE_PERMISSIONS[role].includes(p))

  const routes = NAVIGATION.filter(
    (group) => group.visibleWhen?.({ currentPath: path, hasPermission }) ?? true
  )
    .flatMap((group) => group.items)
    .filter((item) => !item.permissions?.length || hasPermission(item.permissions))
    .map((item) => ({ value: item.path, label: item.label }))
  const logout = () => toast.success('已登出')

  return (
    <LocaleProvider locale={zhTW}>
      <AdminLayout
        className="ark-touch"
        currentPath={path}
        onNavigate={setPath}
        navigation={NAVIGATION}
        brand={{ name: 'Arkite Cloud', shortName: 'A' }}
        user={{
          name: '林雨薇',
          email: 'yuwei@example.com',
          avatarFallback: '林',
          roleLabel: role === 'platformAdmin' ? '平台管理員' : '一般成員',
          roleBadgeVariant: role === 'platformAdmin' ? 'success' : 'secondary',
        }}
        hasPermission={hasPermission}
        onLogout={logout}
        hideSidebar="mobile"
        bottomNav={
          <div className="flex items-center gap-2 p-2">
            <div className="min-w-0 flex-1">
              <Select
                fullWidth
                aria-label={zhTW.adminLayout.primaryNavigation}
                value={path}
                options={routes}
                onChange={(event) => setPath(event.target.value)}
              />
            </div>
            <Button variant="ghost" onClick={logout}>
              {zhTW.adminLayout.logout}
            </Button>
          </div>
        }
        navbarLeft={<TenantSwitcher tenants={TENANTS} value={tenant} onChange={setTenant} />}
      >
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader
              title="目前狀態"
              description="切換角色觀察側欄導航依權限增減；切換租戶觀察受控的 value 更新。"
            />
            <CardContent className="space-y-4">
              <SegmentedControl
                size="sm"
                options={[
                  { value: 'platformAdmin', label: '平台管理員' },
                  { value: 'member', label: '一般成員' },
                ]}
                value={role}
                onChange={(next) => {
                  setRole(next)
                  setPath('/dashboard')
                }}
              />
              <DescriptionList>
                <DescriptionItem label="目前路徑" value={path} />
                <DescriptionItem label="目前租戶" value={tenant ? tenant.name : '全部租戶'} />
              </DescriptionList>
            </CardContent>
          </Card>
        </div>
      </AdminLayout>
    </LocaleProvider>
  )
}
`;function a(n){const t={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...o(),...n.components};return e.jsxs(e.Fragment,{children:[e.jsx(r,{of:l}),`
`,e.jsx(t.h1,{id:"recipe-tenant-admin-shell",children:"Recipe: Tenant Admin Shell"}),`
`,e.jsx(t.p,{children:`The skeleton every multi-tenant SaaS backend starts from: a localized app
frame with brand, permission-aware navigation, the signed-in user, and a
tenant switcher in the navbar. Everything the shell needs from your app —
route, permissions, tenant — comes in through props, so the same shell works
in any project.`}),`
`,e.jsxs(t.p,{children:[e.jsx(t.strong,{children:"Composition"})," — ",e.jsx(t.code,{children:"LocaleProvider"})," → ",e.jsx(t.code,{children:"AdminLayout"}),` (brand + navigation +
user) → `,e.jsx(t.code,{children:"TenantSwitcher"})," in ",e.jsx(t.code,{children:"navbarLeft"})," → your page content as children."]}),`
`,e.jsx(t.p,{children:e.jsx(t.strong,{children:"Key decisions"})}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:["Below the md breakpoint, ",e.jsx(t.code,{children:'hideSidebar="mobile"'}),` frees the content area.
The bottom navigation uses a native `,e.jsx(t.code,{children:"Select"}),` with the same group and item
checks and a logout button. Changing demo roles returns to the dashboard.
Enforce authorization independently on the server.`]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"LocaleProvider"})," wraps the whole tree ",e.jsx(t.strong,{children:"once at the root"}),` — every built-in
string and aria-label (logout, tenant search placeholder, "All Tenants")
resolves to `,e.jsx(t.code,{children:"zhTW"}),` from there. Never re-wrap per page or hardcode strings a
component already localizes.`]}),`
`,e.jsxs(t.li,{children:["Navigation is ",e.jsx(t.strong,{children:"data, not markup"}),": group-level ",e.jsx(t.code,{children:"visibleWhen(ctx)"}),` hides
whole sections, item-level `,e.jsx(t.code,{children:"permissions"}),` hides single entries. The layout
only calls the `,e.jsx(t.code,{children:"hasPermission"}),` function you pass — the permission model
itself stays in your auth layer (here a role → permission map behind a demo
role toggle).`]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"TenantSwitcher"})," is ",e.jsx(t.strong,{children:"controlled"})," via ",e.jsx(t.code,{children:"value"}),"/",e.jsx(t.code,{children:"onChange"}),` (the 0.12
contract; `,e.jsx(t.code,{children:"currentTenant"}),"/",e.jsx(t.code,{children:"onSelect"})," are deprecated). ",e.jsx(t.code,{children:"null"}),` means the
"All Tenants" platform view, so the page can distinguish tenant scope from
platform scope.`]}),`
`,e.jsxs(t.li,{children:["Routing: the demo simulates a router with ",e.jsx(t.code,{children:"useState"})," + ",e.jsx(t.code,{children:"onNavigate"}),`. In a
real SPA keep `,e.jsx(t.code,{children:"onNavigate"})," and ",e.jsx(t.em,{children:"also"}),` pass
`,e.jsx(t.code,{children:"renderLink={({ href, children, className }) => <Link to={href} …/>}"}),` so
nav items render as real anchors your router understands.`]}),`
`]}),`
`,e.jsx(i,{of:m,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(t.p,{children:`Copy-paste and replace the role map and tenant list with your auth store and
API:`}),`
`,e.jsx(s,{code:d,language:"tsx",dark:!0})]})}function me(n={}){const{wrapper:t}={...o(),...n.components};return t?e.jsx(t,{...n,children:e.jsx(a,{...n})}):a(n)}export{me as default};
