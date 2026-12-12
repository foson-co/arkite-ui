import{j as e}from"./jsx-runtime-DgecpEhr.js";import{u as n,M as o,C as a,S as i}from"./blocks-BDPsqiAB.js";import{S as l,D as d}from"./ServerSideTable.stories-CPgi9J9A.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Dg5YT6hJ.js";import"./index-CJCXX_Jh.js";import"./index-C5e27e_H.js";import"./chunk-NLCZCFIN-CavpR16Q.js";import"./chunk-NT3FRDKP-otvYW8d6.js";import"./PageHeader-Ce_rRkoP.js";import"./chunk-2WL6PED4-meNQoz2V.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-C4EFtvDw.js";import"./focus-DYWBdD-A.js";import"./admin-layout-context-DdiKvaEb.js";import"./LocaleProvider-CoeovHnX.js";import"./Badge-X1iCNKxb.js";import"./DataTable-wRArAj5r.js";import"./Button-DG7sQ9jM.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Bvuc0C3_.js";import"./surface-G62aKexO.js";import"./interactive-target-qDYM_qCm.js";import"./helpers-PGat8hGR.js";import"./createLucideIcon-CZi-cW9Z.js";import"./check-B3m3_oQk.js";import"./Table-D4Epe8-5.js";import"./ScrollFade--OSUA-XK.js";import"./chevron-down-B_KRE7I8.js";import"./chevron-left-UOmJSVRw.js";import"./chevron-right-0ub7hSIK.js";import"./minus-B8uI94jC.js";import"./arrow-up-DtrDysRR.js";const c=`import { DataTable, type Column } from '@arkite-ui/datagrid'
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
 * and hands DataTable its six controlled props via \`{...table.props}\`.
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
    <div className="bg-background min-h-screen p-6">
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

        <DataTable
          data={rows}
          columns={columns}
          getRowKey={(d) => d.id}
          loading={loading && rows.length === 0}
          wrapperProps={{ 'aria-busy': loading }}
          totalRows={total}
          {...table.props}
        />
      </div>
    </div>
  )
}
`;function r(s){const t={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...n(),...s.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{of:l}),`
`,e.jsx(t.h1,{id:"recipe-server-side-table",children:"Recipe: Server-Side Table"}),`
`,e.jsxs(t.p,{children:[`A table whose sorting and pagination round-trip to the server: the page owns
the query state, the API returns one pre-sorted slice plus a total count, and
`,e.jsx(t.code,{children:"DataTable"})," only renders what it is given."]}),`
`,e.jsxs(t.p,{children:[e.jsx(t.strong,{children:"Composition"})," — ",e.jsx(t.code,{children:"PageHeader"})," (total-count ",e.jsx(t.code,{children:"Badge"}),") → ",e.jsx(t.code,{children:"DataTable"}),` with the
controlled props `,e.jsx(t.code,{children:"page"}),"/",e.jsx(t.code,{children:"onPageChange"})," + ",e.jsx(t.code,{children:"sortState"}),"/",e.jsx(t.code,{children:"onSortChange"}),`, plus
`,e.jsx(t.code,{children:"totalRows"})," and ",e.jsx(t.code,{children:"loading"})," — fed by a mock API (",e.jsx(t.code,{children:"setTimeout"}),", 300 ms)."]}),`
`,e.jsx(t.p,{children:e.jsx(t.strong,{children:"Key decisions"})}),`
`,e.jsxs(t.ul,{children:[`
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
`,e.jsx(i,{code:c,language:"tsx",dark:!0})]})}function K(s={}){const{wrapper:t}={...n(),...s.components};return t?e.jsx(t,{...s,children:e.jsx(r,{...s})}):r(s)}export{K as default};
