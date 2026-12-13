import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as a,M as n,C as i,S as s}from"./blocks-CCs1sD02.js";import{S as d,D as m}from"./ReportingPage.stories-pMqvy_IA.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./DataGrid-DTaFZhaw.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./DataTable-BCqrQgM0.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./ScrollFade-B6Hf_to3.js";import"./chunk-NLCZCFIN-aX8GW_sp.js";import"./use-date-text-sX-tIf8y.js";import"./use-grid-keyboard-B8P3IsBF.js";import"./choice-navigation-CmoPy2p4.js";import"./timezone-utils-BelMAHgm.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./admin-layout-context-Cw3wSx2m.js";import"./DateRangePicker-C6eLyj_x.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-H3I2CDXJ-CvbmC0Fp.js";import"./label-text-DrOP6Rm9.js";import"./use-has-label-Dzeuy3dD.js";import"./toolbar-context-CsfufTe7.js";import"./timezone-GotJ-75S.js";import"./Input-DCBFMZKm.js";const u=`import { useEffect, useState } from 'react'
import {
  DateRangePicker,
  TimezoneSelect,
  formatLocalDate,
  resolveLocalMinute,
  type DateRangeValue,
} from '@arkite-ui/dates'
import { DataGrid } from '@arkite-ui/datagrid'
import { Button, PageHeader, useServerTable } from '../../index'

const ZONES = ['America/New_York', 'Asia/Taipei', 'UTC', 'Australia/Lord_Howe', 'America/Havana']
function singleDay(month: number, day: number) {
  const date = new Date(2026, month - 1, day)
  return { start: date, end: date }
}

// UTC arithmetic here advances calendar labels only. Resolve each local boundary separately.
function periods(start: string, end: string, zone: string) {
  const day = 86400000
  const first = Date.parse(start)
  const after = Date.parse(end) + day
  if (!Number.isFinite(first) || !Number.isFinite(after) || after <= first) return
  const bounds = []
  for (const date of [first - (after - first), first, after]) {
    const label = new Date(date).toISOString()
    if (!/^\\d{4}-/.test(label) || label.startsWith('0000')) return
    const local = label.slice(0, 10)
    const candidates = resolveLocalMinute(local + 'T00:00', zone)
    if (candidates.length !== 1)
      return {
        error:
          local +
          ' midnight is ' +
          (candidates.length ? 'repeated' : 'skipped') +
          ' in ' +
          zone +
          '. Choose a different period or zone.',
      }
    bounds.push(candidates[0])
  }
  const [previous, from, to] = bounds
  return { previous, from, to }
}

type WindowQuery = { previous: number; from: number; to: number }
type Sample = { id: number; time: string; units: number }
// The mock endpoint generates one reading per elapsed hour and returns a single page.
function readPage({ previous, from, to }: WindowQuery, page: number, size: number) {
  const hours = (a: number, b: number) => (b - a) / 3600000
  const duration = hours(from, to)
  const total = Math.ceil(duration)
  const offset = (page - 1) * size
  const rows: Sample[] = Array.from(
    { length: Math.max(0, Math.min(size, total - offset)) },
    (_, i) => ({
      id: offset + i,
      time: new Date(from + (offset + i) * 3600000).toISOString(),
      units: Math.min(1, duration - offset - i),
    })
  )
  return { rows, total, duration, prior: hours(previous, from) }
}

function Results({ windowQuery, zone }: { windowQuery: WindowQuery; zone: string }) {
  const table = useServerTable()
  const { page, pageSize } = table.query
  const [data, setData] = useState<ReturnType<typeof readPage>>()
  useEffect(() => {
    setData(undefined)
    const timer = setTimeout(() => setData(readPage(windowQuery, page, pageSize)), 250)
    return () => clearTimeout(timer)
  }, [windowQuery, page, pageSize])
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZoneName: 'short',
  })
  return (
    <section aria-busy={!data} className="space-y-4">
      <p role="status">
        {data
          ? 'Current ' + data.duration + ' hours · Previous ' + data.prior + ' hours'
          : 'Loading readings…'}
      </p>
      <p className="text-muted-foreground text-sm break-words">
        {new Date(windowQuery.from).toISOString()} to {new Date(windowQuery.to).toISOString()}{' '}
        (exclusive)
      </p>
      {data && (
        <DataGrid
          title="Hourly readings"
          data={data.rows}
          getRowKey={(r) => r.id}
          columns={[
            { key: 'time', header: 'Local time', cell: (r) => format.format(new Date(r.time)) },
            { key: 'units', header: 'Hours' },
          ]}
          totalRows={data.total}
          {...table.props}
        />
      )}
    </section>
  )
}

export function ReportingPage() {
  const [range, setRange] = useState<DateRangeValue>(() => singleDay(3, 8))
  const [zone, setZone] = useState(ZONES[0])
  const start = range.start ? formatLocalDate(range.start) : ''
  const end = range.end ? formatLocalDate(range.end) : ''
  const resolved = start && end ? periods(start, end, zone) : undefined
  const query = resolved && !resolved.error && resolved.from !== undefined ? resolved : undefined
  return (
    <main data-ark-touch="" className="ark-touch-page bg-background min-h-screen p-4 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <PageHeader
          wrap
          title="Usage report"
          description="Compare hourly readings with the preceding period of equal calendar length."
        />
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <p>Reporting period</p>
            <DateRangePicker
              aria-label="Reporting period"
              variant="single-input"
              value={range}
              onChange={setRange}
            />
          </div>
          <div className="min-w-0 space-y-2">
            <p>Time zone</p>
            <TimezoneSelect
              aria-label="Time zone"
              value={zone}
              timezones={ZONES}
              instant={query?.from}
              onChange={setZone}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setRange(singleDay(3, 8))}>
            March 8
          </Button>
          <Button variant="outline" onClick={() => setRange(singleDay(11, 1))}>
            November 1
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setZone('Australia/Lord_Howe')
              setRange(singleDay(10, 4))
            }}
          >
            Half-hour shift
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setZone('America/Havana')
              setRange(singleDay(3, 8))
            }}
          >
            Skipped midnight
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setZone('America/Havana')
              setRange(singleDay(11, 1))
            }}
          >
            Repeated midnight
          </Button>
          <Button variant="ghost" onClick={() => setRange({ start: null, end: null })}>
            Clear period
          </Button>
        </div>
        {query ? (
          <Results key={[start, end, zone].join('/')} windowQuery={query} zone={zone} />
        ) : (
          <p role="status">{resolved?.error ?? 'Choose a complete reporting period.'}</p>
        )}
      </div>
    </main>
  )
}
`;function o(r){const t={code:"code",h1:"h1",h2:"h2",p:"p",...a(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(n,{of:d}),`
`,e.jsx(t.h1,{id:"reporting-page",children:"Reporting Page"}),`
`,e.jsx(t.p,{children:"Compare zoned calendar periods with fractional hours and boundary checks."}),`
`,e.jsx(t.p,{children:"Half-hour shift shows a 23.5-hour day on Lord Howe Island. Skipped midnight and Repeated midnight use Havana. Each should remove stale rows and explain why the query is blocked."}),`
`,e.jsx(t.p,{children:"Choose March 8 or November 1 in New York to compare a 23 or 25 hour day with the prior day. Each local midnight resolves separately. The mock endpoint uses an exclusive upper bound and returns only the requested page. Unsupported ambiguous or missing midnights block the query. Replace readPage with your authorized API."}),`
`,e.jsxs(t.p,{children:["Use matching workspace packages with Core. Install ",e.jsx(t.code,{children:"@arkite-ui/dates"}),", ",e.jsx(t.code,{children:"@arkite-ui/datagrid"}),", ",e.jsx(t.code,{children:"lucide-react"}),". Load ",e.jsx(t.code,{children:"@arkite-ui/dates/styles.css"}),", ",e.jsx(t.code,{children:"@arkite-ui/datagrid/styles.css"})," after Core styles."]}),`
`,e.jsxs(t.p,{children:["Run ",e.jsx(t.code,{children:"npx arkite-ui add reporting-page"})," using the matching workspace CLI."]}),`
`,e.jsx(i,{of:m,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(s,{code:u,language:"tsx",dark:!0})]})}function we(r={}){const{wrapper:t}={...a(),...r.components};return t?e.jsx(t,{...r,children:e.jsx(o,{...r})}):o(r)}export{we as default};
