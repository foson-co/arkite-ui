import{j as e}from"./jsx-runtime-reCDfXhB.js";import{u as i,M as n,C as s,S as o}from"./blocks-C4F7G5cL.js";import{S as d,D as c}from"./DashboardPage.stories-DNpjNYYA.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./index-haOIzeXM.js";import"./PageHeader-BMyuNopB.js";import"./chunk-2WL6PED4-Dn-PsO1I.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-DjlR6CF-.js";import"./focus-DYWBdD-A.js";import"./admin-layout-context-DvCtSlCI.js";import"./LocaleProvider-Be5HqNGs.js";import"./Stat-CDbYxm-e.js";import"./minus-Dm6R6NLm.js";import"./createLucideIcon-BGfx4dns.js";import"./trending-up-BVfhOQ0l.js";import"./Sparkline-CzZjoAQJ.js";import"./Card-C0uHOFjx.js";import"./surface-QzwDpuIz.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-CwTUCr9-.js";import"./field-a11y-DrfgzUAF.js";import"./DataTable-DgnE0fnN.js";import"./Button-fb555DDo.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BbdQ2M8w.js";import"./helpers-PGat8hGR.js";import"./check-CkGo_AW7.js";import"./Table-BsBlIQgJ.js";import"./ScrollFade-3YdpieV2.js";import"./chevron-down-CwtZdPi2.js";import"./chevron-left-D0UrF7AT.js";import"./chevron-right-Ciy-NtuN.js";import"./arrow-up-3NHqbCKl.js";import"./Badge-DxVfrjIS.js";const l=`import { DataTable, type Column } from '@arkite-ui/datagrid'
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  PageHeader,
  Sparkline,
  StatCard,
  StatGroup,
} from '../../index'

interface Kpi {
  label: string
  value: string
  change: string
  trend: 'up' | 'down' | 'neutral'
  history: number[]
}

const KPIS: Kpi[] = [
  {
    label: 'Monthly revenue',
    value: '$48,290',
    change: '+8.2%',
    trend: 'up',
    history: [31, 34, 33, 37, 36, 40, 42, 41, 45, 48],
  },
  {
    label: 'Active users',
    value: '2,841',
    change: '+3.4%',
    trend: 'up',
    history: [21, 22, 24, 23, 25, 26, 26, 27, 28, 28],
  },
  {
    label: 'Conversion rate',
    value: '4.6%',
    change: '0.0%',
    trend: 'neutral',
    history: [4.5, 4.7, 4.6, 4.5, 4.6, 4.7, 4.6, 4.6, 4.5, 4.6],
  },
  {
    label: 'Deploy frequency',
    value: '18/wk',
    change: '-5.1%',
    trend: 'down',
    history: [24, 23, 25, 22, 21, 22, 20, 19, 19, 18],
  },
]

interface ServiceTrend {
  name: string
  requests: string
  history: number[]
}

const SERVICE_TRENDS: ServiceTrend[] = [
  { name: 'gateway', requests: '1.2M', history: [40, 42, 45, 44, 48, 52, 55, 58, 57, 62] },
  { name: 'billing', requests: '384K', history: [22, 21, 23, 22, 24, 23, 25, 24, 26, 25] },
  { name: 'auth', requests: '917K', history: [50, 48, 47, 49, 46, 44, 45, 42, 41, 39] },
  { name: 'reports', requests: '128K', history: [8, 9, 8, 10, 11, 10, 12, 13, 12, 14] },
]

interface Activity {
  id: number
  actor: string
  action: string
  target: string
  status: 'success' | 'failed'
  time: string
}

const RECENT_ACTIVITY: Activity[] = [
  {
    id: 1,
    actor: 'mira',
    action: 'deployed',
    target: 'gateway v2.14.0',
    status: 'success',
    time: '2 min ago',
  },
  {
    id: 2,
    actor: 'jonas',
    action: 'updated env',
    target: 'billing / staging',
    status: 'success',
    time: '11 min ago',
  },
  {
    id: 3,
    actor: 'ci-bot',
    action: 'deployed',
    target: 'auth v1.9.3',
    status: 'failed',
    time: '24 min ago',
  },
  {
    id: 4,
    actor: 'sofia',
    action: 'invited',
    target: 'lee@acme.dev',
    status: 'success',
    time: '1 hr ago',
  },
  {
    id: 5,
    actor: 'ci-bot',
    action: 'deployed',
    target: 'reports v0.8.1',
    status: 'success',
    time: '2 hrs ago',
  },
  {
    id: 6,
    actor: 'mira',
    action: 'rotated key',
    target: 'webhooks',
    status: 'success',
    time: '3 hrs ago',
  },
]

const ACTIVITY_COLUMNS: Column<Activity>[] = [
  { key: 'actor', header: 'Actor' },
  {
    key: 'action',
    header: 'Event',
    cell: (a) => (
      <span>
        {a.action} <span className="text-muted-foreground">{a.target}</span>
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    cell: (a) => (
      <Badge variant={a.status === 'success' ? 'success' : 'destructive'}>{a.status}</Badge>
    ),
  },
  {
    key: 'time',
    header: 'When',
    align: 'right',
    cell: (a) => <span className="text-muted-foreground">{a.time}</span>,
  },
]

/**
 * Recipe: a dashboard overview page.
 *
 * Information hierarchy top-down: PageHeader → StatGroup of StatCards
 * (the at-a-glance KPI row, each pairing trend text with a Sparkline in
 * the icon slot) → detail widgets in compact Cards — a recent-activity
 * DataTable and a per-service trend list. Sparklines next to redundant
 * trend text stay decorative (no aria-label); the standalone ones in the
 * service list carry one because they are the only trend signal.
 */
export function DashboardPage() {
  return (
    <div className="bg-background min-h-screen p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <PageHeader
          size="lg"
          title="Overview"
          description="Key metrics and activity across all services."
        />

        <StatGroup columns={4}>
          {KPIS.map((kpi) => (
            <StatCard
              key={kpi.label}
              variant="bordered"
              label={kpi.label}
              value={kpi.value}
              change={kpi.change}
              trend={kpi.trend}
              icon={<Sparkline data={kpi.history} trend={kpi.trend} />}
            />
          ))}
        </StatGroup>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card density="compact" className="lg:col-span-2">
            <CardHeader
              title="Recent activity"
              description="Latest changes across the workspace."
              headingLevel={2}
            />
            {/* The Card already frames this section, so the table drops its
                own border rather than stacking a second one inside it. */}
            <CardContent>
              <DataTable
                data={RECENT_ACTIVITY}
                columns={ACTIVITY_COLUMNS}
                getRowKey={(a) => a.id}
                pagination={false}
                bordered={false}
              />
            </CardContent>
          </Card>

          <Card density="compact">
            <CardHeader title="Requests by service" description="Last 10 days." headingLevel={2} />
            <CardContent>
              <ul className="divide-y">
                {SERVICE_TRENDS.map((service) => (
                  <li
                    key={service.name}
                    className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0"
                  >
                    <span className="text-sm font-medium">{service.name}</span>
                    <Sparkline
                      data={service.history}
                      aria-label={\`\${service.name} 10-day request trend\`}
                    />
                    <span className="text-muted-foreground text-sm tabular-nums">
                      {service.requests}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
`;function r(a){const t={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...i(),...a.components};return e.jsxs(e.Fragment,{children:[e.jsx(n,{of:d}),`
`,e.jsx(t.h1,{id:"recipe-dashboard",children:"Recipe: Dashboard"}),`
`,e.jsx(t.p,{children:`An overview page assembled top-down: a KPI row for the at-a-glance numbers,
then detail widgets — a recent-activity table and a per-service trend list —
in compact cards.`}),`
`,e.jsxs(t.p,{children:[e.jsx(t.strong,{children:"Composition"})," — ",e.jsx(t.code,{children:'PageHeader size="lg"'})," → ",e.jsx(t.code,{children:"StatGroup"})," of ",e.jsx(t.code,{children:"StatCard"}),`s (trend +
`,e.jsx(t.code,{children:"Sparkline"}),") → a responsive grid of ",e.jsx(t.code,{children:'Card density="compact"'}),` widgets: a
`,e.jsx(t.code,{children:"DataTable"})," (recent activity, ",e.jsx(t.code,{children:"pagination={false}"}),") and a ",e.jsx(t.code,{children:"Sparkline"})," list."]}),`
`,e.jsx(t.p,{children:e.jsx(t.strong,{children:"Key decisions"})}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"Information hierarchy is top-down"}),`: the KPI row answers "is everything
okay?" in one glance; the widgets below answer "what changed?"; anything
deeper links out to a full page. A dashboard summarizes — it never tries to
be the detail view. The document outline mirrors it: `,e.jsx(t.code,{children:"PageHeader"}),` is the
`,e.jsx(t.code,{children:"h1"}),", so each widget card passes ",e.jsx(t.code,{children:"headingLevel={2}"}),` to keep heading order
sequential for screen readers.`]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"Stat + Sparkline pairing"}),": ",e.jsx(t.code,{children:"Stat"}),"'s ",e.jsx(t.code,{children:"icon"}),` slot is a plain ReactNode, so
a `,e.jsx(t.code,{children:"Sparkline"})," drops in as the card's visual. Pass the same ",e.jsx(t.code,{children:"trend"}),` to both
so the arrow, the change text, and the line can never point different ways.`]}),`
`,e.jsxs(t.li,{children:["Sparklines sitting next to trend text are ",e.jsx(t.strong,{children:"decorative"})," — no ",e.jsx(t.code,{children:"aria-label"}),`,
so they stay `,e.jsx(t.code,{children:"aria-hidden"}),` and screen readers hear the trend once. In the
service list the sparkline is the `,e.jsx(t.em,{children:"only"}),` trend signal, so there it gets a
real `,e.jsx(t.code,{children:"aria-label"}),"."]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:'density="compact"'}),` is for widgets on a crowded page — tighter header and
content padding, smaller title. Full-page sections keep the default
density; don't mix the two on the same card grid.`]}),`
`,e.jsxs(t.li,{children:["The activity table turns ",e.jsx(t.code,{children:"pagination"}),` off: a dashboard widget shows the
latest handful and links to the full, paginated page instead of paging
in place.`]}),`
`]}),`
`,e.jsx(s,{of:c,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(t.p,{children:"Copy-paste and replace the mock data with your API:"}),`
`,e.jsx(o,{code:l,language:"tsx",dark:!0})]})}function $(a={}){const{wrapper:t}={...i(),...a.components};return t?e.jsx(t,{...a,children:e.jsx(r,{...a})}):r(a)}export{$ as default};
