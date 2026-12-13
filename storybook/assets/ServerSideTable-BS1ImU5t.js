import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as o,M as n,C as a,S as i}from"./blocks-CCs1sD02.js";import{S as l,D as d}from"./ServerSideTable.stories-DDAc5ajJ.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./DataGrid-DTaFZhaw.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./DataTable-BCqrQgM0.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./ScrollFade-B6Hf_to3.js";import"./chunk-NLCZCFIN-aX8GW_sp.js";import"./chunk-NT3FRDKP-C5y2ilQz.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./admin-layout-context-Cw3wSx2m.js";import"./Badge-BVp6gm-v.js";const c=`import { DataGrid, type Column } from '@arkite-ui/datagrid'
import { useEffect, useState } from 'react'
import {
  Badge,
  PageHeader,
  useDelayedVisibility,
  useServerTable,
  type ServerTableQuery,
} from '../../index'

interface Deployment {
  id: number
  service: string
  environment: 'production' | 'staging'
  status: 'success' | 'failed' | 'running'
  duration: number
}

const STATUS_META: Record<
  Deployment['status'],
  { label: string; variant: 'success' | 'destructive' | 'info' }
> = {
  success: { label: 'Success', variant: 'success' },
  failed: { label: 'Failed', variant: 'destructive' },
  running: { label: 'Running', variant: 'info' },
}

// ─── Mock server ───────────────────────────────────────────────────────
// Stands in for a real API: sorting and slicing happen HERE, not in the
// table. Replace with your endpoint, keeping the same page/sort inputs.

const DB: Deployment[] = Array.from({ length: 47 }, (_, i) => ({
  id: i + 1,
  service: ['gateway', 'billing', 'auth', 'reports', 'webhooks'][i % 5],
  environment: i % 3 === 0 ? 'staging' : 'production',
  status: (['success', 'success', 'running', 'failed'] as const)[i % 4],
  duration: 40 + ((i * 37) % 300),
}))

interface PageResult {
  rows: Deployment[]
  total: number
}

function fetchDeployments({ page, pageSize, sort }: ServerTableQuery): Promise<PageResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const sorted = [...DB]
      if (sort?.direction) {
        sorted.sort((a, b) => {
          const aValue = a[sort.key as keyof Deployment]
          const bValue = b[sort.key as keyof Deployment]
          if (aValue === bValue) return 0
          const comparison = aValue < bValue ? -1 : 1
          return sort.direction === 'asc' ? comparison : -comparison
        })
      }
      const start = (page - 1) * pageSize
      resolve({ rows: sorted.slice(start, start + pageSize), total: DB.length })
    }, 300)
  })
}

// ─── Page ──────────────────────────────────────────────────────────────

/**
 * Recipe: a fully server-driven table.
 *
 * \`useServerTable\` owns the query state — page, page size, sort, filters —
 * and hands DataGrid its six controlled props via \`{...table.props}\`.
 * The page just fetches whenever \`table.query\` changes and passes the
 * slice back with \`totalRows\`. Sort and page-size changes reset to page 1
 * automatically (page N of a re-sorted result set is a different page N).
 */
export function ServerSideTable() {
  const table = useServerTable({ initialPageSize: 10 })
  const [rows, setRows] = useState<Deployment[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const refreshing = useDelayedVisibility(loading && rows.length > 0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchDeployments(table.query).then((result) => {
      if (cancelled) return // a newer request superseded this one
      setRows(result.rows)
      setTotal(result.total)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [table.query])

  const columns: Column<Deployment>[] = [
    { key: 'service', header: 'Service', sortable: true },
    {
      key: 'environment',
      header: 'Environment',
      cell: (d) => (
        <Badge variant={d.environment === 'production' ? 'default' : 'secondary'}>
          {d.environment}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (d) => (
        <Badge variant={STATUS_META[d.status].variant}>{STATUS_META[d.status].label}</Badge>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      align: 'right',
      sortable: true,
      cell: (d) => <span className="tabular-nums">{d.duration}s</span>,
    },
  ]

  return (
    <div data-ark-touch="" className="ark-touch-page bg-background min-h-screen p-6">
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        <PageHeader
          title="Deployments"
          description="Sorting and pagination round-trip to the server."
          badge={
            total > 0 ? (
              <Badge variant="secondary">
                <span role="status">{refreshing ? 'Updating…' : \`\${total} total\`}</span>
              </Badge>
            ) : undefined
          }
        />

        <div aria-busy={loading}>
          <DataGrid
            title="Deployment results"
            data={rows}
            columns={columns}
            getRowKey={(d) => d.id}
            loading={loading && rows.length === 0}
            totalRows={total}
            {...table.props}
          />
        </div>
      </div>
    </div>
  )
}
`;function s(r){const t={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...o(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(n,{of:l}),`
`,e.jsx(t.h1,{id:"recipe-server-side-table",children:"Recipe: Server-Side Table"}),`
`,e.jsxs(t.p,{children:[`A table whose sorting and pagination round-trip to the server: the page owns
the query state, the API returns one pre-sorted slice plus a total count, and
`,e.jsx(t.code,{children:"DataGrid"})," only renders what it is given."]}),`
`,e.jsxs(t.p,{children:[e.jsx(t.strong,{children:"Composition"})," — ",e.jsx(t.code,{children:"PageHeader"})," (total-count ",e.jsx(t.code,{children:"Badge"}),") → ",e.jsx(t.code,{children:"DataGrid"}),` with the
controlled props `,e.jsx(t.code,{children:"page"}),"/",e.jsx(t.code,{children:"onPageChange"})," + ",e.jsx(t.code,{children:"sortState"}),"/",e.jsx(t.code,{children:"onSortChange"}),`, plus
`,e.jsx(t.code,{children:"totalRows"})," and ",e.jsx(t.code,{children:"loading"})," — fed by a mock API (",e.jsx(t.code,{children:"setTimeout"}),", 300 ms)."]}),`
`,e.jsx(t.p,{children:e.jsx(t.strong,{children:"Key decisions"})}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"Below 768 CSS pixels, a sort drawer and cards share the same server query as the wide table. The busy state wraps both layouts."}),`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"Uncontrolled vs controlled"}),`: when all rows are already in memory, leave
sorting/pagination uncontrolled and let the table do the work (see the
`,e.jsx(t.em,{children:"CRUD List Page"}),` recipe). The moment the server does it, the table can no
longer know the full ordering or the total — the query state must live
where the fetch happens, so every one of these props becomes controlled.`]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"totalRows"}),` tells the table "this data is already one processed page":
it skips client-side sorting/slicing and derives the footer's page count
and range (`,e.jsx(t.code,{children:"21-30 of 47"}),") from the server's total instead of ",e.jsx(t.code,{children:"data.length"}),"."]}),`
`,e.jsxs(t.li,{children:["Controlled ",e.jsx(t.code,{children:"page"})," is ",e.jsx(t.strong,{children:"1-based"})," — it matches ",e.jsx(t.code,{children:"onPageChange"}),`, URL params,
and typical API contracts, with no off-by-one bookkeeping in the page.`]}),`
`,e.jsxs(t.li,{children:["A sort change resets ",e.jsx(t.code,{children:"page"}),` to 1: page 3 of the old ordering is a
different, meaningless set of rows under the new one.`]}),`
`,e.jsxs(t.li,{children:[`The first load shows a loading row. Later requests retain the rows and
set `,e.jsx(t.code,{children:"aria-busy"})," immediately. ",e.jsx(t.code,{children:"useDelayedVisibility"}),` shows an update indicator
after 250 ms. The effect ignores responses from superseded requests.
Clear stale rows when the authorized scope changes.`]}),`
`]}),`
`,e.jsx(a,{of:d,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(t.p,{children:"Copy-paste and replace the mock data with your API:"}),`
`,e.jsx(i,{code:c,language:"tsx",dark:!0})]})}function le(r={}){const{wrapper:t}={...o(),...r.components};return t?e.jsx(t,{...r,children:e.jsx(s,{...r})}):s(r)}export{le as default};
