import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as a,M as o,C as r,S as s}from"./blocks-CCs1sD02.js";import{S as c,D as m}from"./EnterpriseAdminShell.stories-CeTIedUt.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./headless-Dg3l6wPY.js";import"./center-BMJdanwi.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./feed-BFgBwcVA.js";import"./proxy-De4KiZg3.js";import"./AdminLayout-Z8fCu_-F.js";import"./Sidebar-dd_PV9aq.js";import"./current-marker-CwWbu46D.js";import"./chevron-right-CT8TXDbO.js";import"./chevron-left-74Zq7npz.js";import"./Navbar-BPpFIuZI.js";import"./Avatar-BFQrMQ2e.js";import"./StatusDot-9JrIfcgw.js";import"./Badge-BVp6gm-v.js";import"./Toast-tbgflRHG.js";import"./toast-api-BVxYaTPI.js";import"./loader-circle-BKJFPFiu.js";import"./info-BQ578g8T.js";import"./triangle-alert-CBncPY6H.js";import"./circle-alert-CBa_ngBZ.js";import"./admin-layout-context-Cw3wSx2m.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./AnimatedPage-CHSKF_zz.js";import"./Toggle-BYqJqilW.js";import"./AnimatedDrawer-CmPq-rep.js";import"./use-is-client-CaZ78-3i.js";import"./Select-C0nPDv3f.js";import"./chevron-down-DJuhRBXB.js";const d=`import { useState } from 'react'
import { AnimatedDrawer, AnimatedPage, MotionProvider } from '@arkite-ui/motion'
import {
  NotificationCenter,
  applyNotificationChange,
  createNotificationReplay,
  type NotificationDelivery,
  NotificationsProvider,
  useNotifications,
  type NotificationItem,
} from '@arkite-ui/notifications'
import { useNotificationFeed } from '@arkite-ui/notifications/feed'
import { AdminLayout, Button, PageHeader, Select, Switch } from '../../index'

const TENANTS = ['North', 'South']
// Replace the in-memory log with a scoped server subscription and a resume cursor.
function createStream(tenant: string) {
  const replay = createNotificationReplay(tenant)
  const log: NotificationDelivery[] = []
  let listener: ((item: NotificationItem) => void) | undefined
  function catchUp() {
    if (!listener) return
    // Include the last acknowledged record, like an at-least-once server.
    for (const event of log.slice(Math.max(0, replay.cursor - 1))) replay.accept(event, listener)
  }
  return {
    subscribe(receive: (item: NotificationItem) => void) {
      listener = receive
      catchUp()
      return () => {
        if (listener === receive) listener = undefined
      }
    },
    send(item: NotificationItem) {
      log.push({ scope: tenant, sequence: log.length + 1, item })
      catchUp()
    },
  }
}
type Inbox = {
  stream: ReturnType<typeof createStream>
  items: readonly NotificationItem[]
  muted: boolean
}
function seed(tenant: string): Inbox {
  return {
    muted: false,
    stream: createStream(tenant),
    items: [{ id: 'welcome', category: 'Workspace', title: tenant + ' workspace ready' }],
  }
}

function Workspace({
  tenant,
  stream,
  reduce,
  setReduce,
  muted,
  select,
  mute,
}: {
  tenant: string
  stream: Inbox['stream']
  reduce: boolean
  setReduce: (value: boolean) => void
  select: (name: string) => void
  muted: boolean
  mute: (value: boolean) => void
}) {
  const [view, setView] = useState('Overview')
  const [open, setOpen] = useState(false)
  const { items, upsert, unreadCount } = useNotifications()
  const [paused, pause] = useState(false)
  const groups = useNotificationFeed({
    subscribe: stream.subscribe,
    paused,
    upsert,
    items: items.filter((item) => !item.archived),
    mutedCategories: muted ? ['Reports'] : [],
  })
  return (
    <AdminLayout
      className="ark-touch"
      onNavigate={setView}
      hideSidebar="mobile"
      navigation={[
        {
          label: 'Workspace',
          items: ['Overview', 'Preferences'].map((name) => ({ path: name, label: name })),
        },
      ]}
      currentPath={view}
      brand={{ name: 'Workspace' }}
      navbarLeft={
        <Select
          aria-label="Tenant"
          value={tenant}
          onChange={(e) => select(e.target.value)}
          options={TENANTS.map((value) => ({ value, label: value }))}
        />
      }
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <PageHeader
          title={tenant + ' workspace'}
          description="Review activity and manage delivery settings."
        />
        <div className="flex flex-wrap gap-2">
          {['Overview', 'Preferences'].map((name) => (
            <Button
              className="md:hidden"
              key={name}
              variant={view === name ? 'primary' : 'outline'}
              aria-pressed={view === name}
              onClick={() => setView(name)}
            >
              {name}
            </Button>
          ))}
          <Button variant="outline" onClick={() => setOpen(true)}>
            Inbox ({unreadCount})
          </Button>
        </div>
        <AnimatedPage
          pageKey={view}
          transitionPreset="fade"
          className="bg-card space-y-4 rounded-xl border p-4"
        >
          <h2 className="font-semibold" aria-live="polite">
            {view}
          </h2>
          {view === 'Overview' ? (
            <ul className="divide-y">
              {groups.map((g) => (
                <li key={g.category} className="py-2">
                  {g.category} · {g.unread} unread
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-3">
              <Switch
                label="Reduce motion across workspaces"
                checked={reduce}
                onChange={(event) => setReduce(event.target.checked)}
              />
              <Switch
                label="Mute new reports"
                checked={muted}
                onChange={(e) => mute(e.target.checked)}
              />
            </div>
          )}
        </AnimatedPage>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => pause((v) => !v)}>
            {paused ? 'Reconnect' : 'Disconnect'}
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              stream.send({
                id: 'welcome',
                title: tenant + ' workspace ready',
                category: 'Workspace',
                read: true,
              })
            }
          >
            Read welcome on another device
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              stream.send({
                id: crypto.randomUUID(),
                title: tenant + ' report ready',
                category: 'Reports',
              })
            }
          >
            Simulate report
          </Button>
        </div>
        <p role="status">{muted ? 'Report delivery muted' : unreadCount + ' unread'}</p>
        <AnimatedDrawer
          open={open}
          onClose={() => setOpen(false)}
          title={tenant + ' inbox'}
          size="xl"
          className="max-w-full"
        >
          <NotificationCenter
            searchable
            classNames={{ item: 'py-4', actions: 'gap-2', description: 'leading-relaxed' }}
          />
        </AnimatedDrawer>
      </div>
    </AdminLayout>
  )
}

export function EnterpriseAdminShell() {
  const [reduce, setReduce] = useState(false)
  const [tenant, select] = useState(TENANTS[0])
  const [accounts, setAccounts] = useState<Record<string, Inbox>>(() =>
    Object.fromEntries(TENANTS.map((id) => [id, seed(id)]))
  )
  const current = accounts[tenant]
  function update(patch: Partial<Inbox>) {
    setAccounts((all) => ({ ...all, [tenant]: { ...all[tenant], ...patch } }))
  }
  return (
    <MotionProvider reduceMotion={reduce}>
      <NotificationsProvider
        key={tenant}
        items={current.items}
        onItemsChange={(_, change) =>
          setAccounts((all) => ({
            ...all,
            [tenant]: { ...all[tenant], items: applyNotificationChange(all[tenant].items, change) },
          }))
        }
      >
        <Workspace
          reduce={reduce}
          setReduce={setReduce}
          stream={current.stream}
          select={select}
          tenant={tenant}
          muted={current.muted}
          mute={(muted) => update({ muted })}
        />
      </NotificationsProvider>
    </MotionProvider>
  )
}
`;function i(n){const t={code:"code",h1:"h1",h2:"h2",p:"p",...a(),...n.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{of:c}),`
`,e.jsx(t.h1,{id:"enterprise-admin-shell",children:"Enterprise Admin Shell"}),`
`,e.jsx(t.p,{children:"Replay missed tenant alerts, sync simulated read state and manage delivery preferences."}),`
`,e.jsx(t.p,{children:"Disconnect, simulate two reports and mark the welcome message read on another device. Reconnect twice and check that unread counts only change once. Both devices share an in-memory simulation. Production requires an authenticated replay service."}),`
`,e.jsx(t.p,{children:"Switch to Preferences, mute reports and compare the two tenants. Inbox state lives in memory until reload. The keyed provider resets search and unsubscribes on tenant change. Replace the local event source with authenticated subscriptions and scope stored preferences by account and tenant. Client filtering does not enforce authorization. Enable Reduce motion across workspaces to skip page and drawer effects for this session. The system preference always takes priority."}),`
`,e.jsxs(t.p,{children:["Use matching workspace packages with Core. Install ",e.jsx(t.code,{children:"@arkite-ui/motion"}),", ",e.jsx(t.code,{children:"@arkite-ui/notifications"}),", ",e.jsx(t.code,{children:"lucide-react"}),", ",e.jsx(t.code,{children:"framer-motion"}),". Load ",e.jsx(t.code,{children:"@arkite-ui/notifications/styles.css"})," after Core styles."]}),`
`,e.jsxs(t.p,{children:["Run ",e.jsx(t.code,{children:"npx arkite-ui add enterprise-admin-shell"})," using the matching workspace CLI."]}),`
`,e.jsx(r,{of:m,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(s,{code:d,language:"tsx",dark:!0})]})}function pe(n={}){const{wrapper:t}={...a(),...n.components};return t?e.jsx(t,{...n,children:e.jsx(i,{...n})}):i(n)}export{pe as default};
