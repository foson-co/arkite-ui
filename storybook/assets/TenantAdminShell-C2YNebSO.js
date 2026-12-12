import{j as n}from"./jsx-runtime-reCDfXhB.js";import{u as r,M as o,C as i,S as s}from"./blocks-C4F7G5cL.js";import{S as l,D as m}from"./TenantAdminShell.stories-DQ487D9g.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./index-haOIzeXM.js";import"./LocaleProvider-Be5HqNGs.js";import"./zh-tw-Bn9NZQoa.js";import"./AdminLayout-CSVxkiqp.js";import"./Sidebar-Dw7Ov3w8.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./current-marker-CwWbu46D.js";import"./chevron-right-Ciy-NtuN.js";import"./createLucideIcon-BGfx4dns.js";import"./chevron-left-D0UrF7AT.js";import"./Navbar-DKRs3eD1.js";import"./Avatar-D1NYJ7VP.js";import"./StatusDot-B1iKkAol.js";import"./Badge-DxVfrjIS.js";import"./Toast-C02PWurY.js";import"./toast-api-BBq-Sx_H.js";import"./info-DIiuWV6z.js";import"./triangle-alert-BcFEGuUE.js";import"./circle-alert-Dy2uVQJX.js";import"./loader-circle-BRE1_goH.js";import"./x-Dbkrp82y.js";import"./field-a11y-DrfgzUAF.js";import"./admin-layout-context-DvCtSlCI.js";import"./use-isomorphic-layout-effect-DjlR6CF-.js";import"./Card-C0uHOFjx.js";import"./surface-QzwDpuIz.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-CwTUCr9-.js";import"./SegmentedControl-BDKUStC4.js";import"./DescriptionList-Cy1sEdrz.js";import"./TenantSwitcher-Bth6ks55.js";import"./chunk-H3I2CDXJ-DX4V33uz.js";import"./Spinner-BbdQ2M8w.js";import"./use-has-label-C4wy4hdW.js";const d=`import { useState } from 'react'
import {
  AdminLayout,
  Card,
  CardContent,
  CardHeader,
  DescriptionItem,
  DescriptionList,
  LocaleProvider,
  SegmentedControl,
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

  return (
    <LocaleProvider locale={zhTW}>
      <AdminLayout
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
        onLogout={() => toast.success('已登出')}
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
                onChange={setRole}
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
`;function a(t){const e={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...r(),...t.components};return n.jsxs(n.Fragment,{children:[n.jsx(o,{of:l}),`
`,n.jsx(e.h1,{id:"recipe-tenant-admin-shell",children:"Recipe: Tenant Admin Shell"}),`
`,n.jsx(e.p,{children:`The skeleton every multi-tenant SaaS backend starts from: a localized app
frame with brand, permission-aware navigation, the signed-in user, and a
tenant switcher in the navbar. Everything the shell needs from your app —
route, permissions, tenant — comes in through props, so the same shell works
in any project.`}),`
`,n.jsxs(e.p,{children:[n.jsx(e.strong,{children:"Composition"})," — ",n.jsx(e.code,{children:"LocaleProvider"})," → ",n.jsx(e.code,{children:"AdminLayout"}),` (brand + navigation +
user) → `,n.jsx(e.code,{children:"TenantSwitcher"})," in ",n.jsx(e.code,{children:"navbarLeft"})," → your page content as children."]}),`
`,n.jsx(e.p,{children:n.jsx(e.strong,{children:"Key decisions"})}),`
`,n.jsxs(e.ul,{children:[`
`,n.jsxs(e.li,{children:[n.jsx(e.code,{children:"LocaleProvider"})," wraps the whole tree ",n.jsx(e.strong,{children:"once at the root"}),` — every built-in
string and aria-label (logout, tenant search placeholder, "All Tenants")
resolves to `,n.jsx(e.code,{children:"zhTW"}),` from there. Never re-wrap per page or hardcode strings a
component already localizes.`]}),`
`,n.jsxs(e.li,{children:["Navigation is ",n.jsx(e.strong,{children:"data, not markup"}),": group-level ",n.jsx(e.code,{children:"visibleWhen(ctx)"}),` hides
whole sections, item-level `,n.jsx(e.code,{children:"permissions"}),` hides single entries. The layout
only calls the `,n.jsx(e.code,{children:"hasPermission"}),` function you pass — the permission model
itself stays in your auth layer (here a role → permission map behind a demo
role toggle).`]}),`
`,n.jsxs(e.li,{children:[n.jsx(e.code,{children:"TenantSwitcher"})," is ",n.jsx(e.strong,{children:"controlled"})," via ",n.jsx(e.code,{children:"value"}),"/",n.jsx(e.code,{children:"onChange"}),` (the 0.12
contract; `,n.jsx(e.code,{children:"currentTenant"}),"/",n.jsx(e.code,{children:"onSelect"})," are deprecated). ",n.jsx(e.code,{children:"null"}),` means the
"All Tenants" platform view, so the page can distinguish tenant scope from
platform scope.`]}),`
`,n.jsxs(e.li,{children:["Routing: the demo simulates a router with ",n.jsx(e.code,{children:"useState"})," + ",n.jsx(e.code,{children:"onNavigate"}),`. In a
real SPA keep `,n.jsx(e.code,{children:"onNavigate"})," and ",n.jsx(e.em,{children:"also"}),` pass
`,n.jsx(e.code,{children:"renderLink={({ href, children, className }) => <Link to={href} …/>}"}),` so
nav items render as real anchors your router understands.`]}),`
`]}),`
`,n.jsx(i,{of:m,sourceState:"none"}),`
`,n.jsx(e.h2,{id:"full-source",children:"Full source"}),`
`,n.jsx(e.p,{children:`Copy-paste and replace the role map and tenant list with your auth store and
API:`}),`
`,n.jsx(s,{code:d,language:"tsx",dark:!0})]})}function $(t={}){const{wrapper:e}={...r(),...t.components};return e?n.jsx(e,{...t,children:n.jsx(a,{...t})}):a(t)}export{$ as default};
