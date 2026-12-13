import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as o,M as s,C as i,S as n}from"./blocks-CCs1sD02.js";import{S as d,D as l}from"./AnalyticsDashboard.stories-B3OsDTO8.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./DataGrid-DTaFZhaw.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./DataTable-BCqrQgM0.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./ScrollFade-B6Hf_to3.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./admin-layout-context-Cw3wSx2m.js";import"./Select-C0nPDv3f.js";import"./Card-DMTaMAkY.js";import"./item-action-tJfgV-eJ.js";import"./cartesian-C1Ygcm7c.js";import"./interaction-CqleOP36.js";import"./utils-DqSDWZNA.js";const m=`import { useEffect, useState } from 'react'
import { BarChart } from '@arkite-ui/charts'
import { DataGrid } from '@arkite-ui/datagrid'
import { Button, Card, PageHeader, Select } from '../../index'

const ACTIVITY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
  day,
  East: [12, 19, 26, 11, 20, 9, 6][i],
  West: [8, 14, 18, 10, 9, 4, 3][i],
}))
type Point = { day: string; orders: number }

function summary(rows: Point[], region: string) {
  const peak = rows.reduce((best, item) => (item.orders > best.orders ? item : best))
  const low = rows.reduce((best, item) => (item.orders < best.orders ? item : best))
  return (
    (region === 'East' || region === 'West' ? region : 'All regions') +
    ' · Peak ' +
    peak.day +
    ' ' +
    peak.orders +
    ' orders. Low ' +
    low.day +
    ' ' +
    low.orders +
    ' orders.'
  )
}

export function AnalyticsDashboard() {
  const [region, setRegion] = useState('All')
  const [attempt, reload] = useState(0)
  const [result, setResult] = useState<Point[] | null>()
  useEffect(() => {
    const timer = setTimeout(() => {
      if (region === 'Unavailable' && !attempt) {
        setResult(null)
        return
      }
      setResult(
        region === 'New'
          ? []
          : ACTIVITY.map(({ day, East, West }) => ({
              day,
              orders: region === 'East' ? East : region === 'West' ? West : East + West,
            }))
      )
    }, 250)
    return () => clearTimeout(timer)
  }, [region, attempt])
  return (
    <main data-ark-touch="" className="ark-touch-page bg-background min-h-screen p-4 sm:p-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <PageHeader
          title="Order analytics"
          description="Completed orders by day · 2–8 March 2026"
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Select
            aria-label="Region"
            value={region}
            options={['All', 'East', 'West', 'New', 'Unavailable'].map((value) => ({
              value,
              label:
                value === 'New'
                  ? 'New region (empty)'
                  : value === 'Unavailable'
                    ? 'All regions (retry demo)'
                    : value,
            }))}
            onChange={(e) => {
              setResult(undefined)
              reload(0)
              setRegion(e.target.value)
            }}
          />
          <p role="status">
            {result === undefined
              ? 'Loading orders…'
              : result === null
                ? 'Request failed'
                : result.length
                  ? result.reduce((n, p) => n + p.orders, 0) + ' orders'
                  : 'No orders in this region'}
          </p>
        </div>
        {result === null && (
          <Button
            onClick={() => {
              setResult(undefined)
              reload((n) => n + 1)
            }}
          >
            Retry
          </Button>
        )}
        {result && result.length > 0 && (
          <>
            <Card>
              <BarChart
                classNames={{ caption: 'space-y-1', description: 'block leading-relaxed' }}
                title="Orders by day"
                description={summary(result, region)}
                data={result}
                dataKey="day"
                series={[{ name: 'orders', label: 'Orders' }]}
              />
            </Card>
            <DataGrid
              classNames={{ toolbar: 'gap-3', title: 'tracking-tight' }}
              title="Daily totals"
              data={result}
              getRowKey={(r) => r.day}
              pagination={false}
              narrowLayout="list"
              columns={[
                { key: 'day', header: 'Day' },
                { key: 'orders', header: 'Orders', sortable: true, align: 'right' },
              ]}
            />
          </>
        )}
      </div>
    </main>
  )
}
`;function a(r){const t={code:"code",h1:"h1",h2:"h2",p:"p",...o(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(s,{of:d}),`
`,e.jsx(t.h1,{id:"analytics-dashboard",children:"Analytics Dashboard"}),`
`,e.jsx(t.p,{children:"Filter daily orders and update the chart summary and responsive grid together."}),`
`,e.jsx(t.p,{children:"Select East. Focus Orders by day and check the description for Wednesday’s peak of 26 orders and Sunday’s low of 6. Compare the points with the grid. Select New to clear both views."}),`
`,e.jsx(t.p,{children:"East and West share one weekly dataset. New region demonstrates empty results. The retry demo fails once before returning all regions. Changing the filter cancels the pending timer and clears both views. Replace the timer with your regional query."}),`
`,e.jsxs(t.p,{children:["Use matching workspace packages with Core. Install ",e.jsx(t.code,{children:"@arkite-ui/charts"}),", ",e.jsx(t.code,{children:"@arkite-ui/datagrid"}),", ",e.jsx(t.code,{children:"recharts"}),", ",e.jsx(t.code,{children:"lucide-react"}),". Load ",e.jsx(t.code,{children:"@arkite-ui/charts/styles.css"}),", ",e.jsx(t.code,{children:"@arkite-ui/datagrid/styles.css"})," after Core styles."]}),`
`,e.jsxs(t.p,{children:["Run ",e.jsx(t.code,{children:"npx arkite-ui add analytics-dashboard"})," using the matching workspace CLI."]}),`
`,e.jsx(i,{of:l,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(n,{code:m,language:"tsx",dark:!0})]})}function pe(r={}){const{wrapper:t}={...o(),...r.components};return t?e.jsx(t,{...r,children:e.jsx(a,{...r})}):a(r)}export{pe as default};
