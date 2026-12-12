import{j as e}from"./jsx-runtime-reCDfXhB.js";import{u as a,M as i,C as n,S as s}from"./blocks-C4F7G5cL.js";import{S as l,D as c}from"./CrudListPage.stories-Bf91tdW_.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./index-haOIzeXM.js";import"./PageHeader-BMyuNopB.js";import"./chunk-2WL6PED4-Dn-PsO1I.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-DjlR6CF-.js";import"./focus-DYWBdD-A.js";import"./admin-layout-context-DvCtSlCI.js";import"./LocaleProvider-Be5HqNGs.js";import"./FilterBar-DDrdQU-f.js";import"./toolbar-context-CtNopkzx.js";import"./FilterSelect-BmYuIOJO.js";import"./Select-D9eTEIsA.js";import"./field-a11y-DrfgzUAF.js";import"./chevron-down-CwtZdPi2.js";import"./createLucideIcon-BGfx4dns.js";import"./ConfirmDialog-BU4l7k7H.js";import"./Modal-BFFn0fM-.js";import"./chunk-XFBFMRZK-DQ2eXkG0.js";import"./use-has-mounted-BYsbQQWB.js";import"./use-is-client-CNgnjpP1.js";import"./x-Dbkrp82y.js";import"./Button-fb555DDo.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BbdQ2M8w.js";import"./chunk-DOZAG26H-CCdGEYj6.js";import"./chunk-6VOPQ7AV-CJ4ztLgq.js";import"./DataTable-DgnE0fnN.js";import"./surface-QzwDpuIz.js";import"./interactive-target-qDYM_qCm.js";import"./helpers-PGat8hGR.js";import"./check-CkGo_AW7.js";import"./Table-BsBlIQgJ.js";import"./ScrollFade-3YdpieV2.js";import"./chevron-left-D0UrF7AT.js";import"./chevron-right-Ciy-NtuN.js";import"./minus-Dm6R6NLm.js";import"./arrow-up-3NHqbCKl.js";import"./BulkActionBar-B5MgO1kw.js";import"./Toast-C02PWurY.js";import"./toast-api-BBq-Sx_H.js";import"./info-DIiuWV6z.js";import"./triangle-alert-BcFEGuUE.js";import"./circle-alert-Dy2uVQJX.js";import"./loader-circle-BRE1_goH.js";import"./Badge-DxVfrjIS.js";const d=`import { DataTable, type Column } from '@arkite-ui/datagrid'
import { useMemo, useState } from 'react'
import {
  Badge,
  BulkActionBar,
  Button,
  DeleteConfirmDialog,
  FilterBar,
  FilterBarActions,
  FilterBarFilters,
  FilterBarSearch,
  FilterSelect,
  PageHeader,
  ToastContainer,
  toast,
  useConfirm,
  useRowSelection,
} from '../../index'

interface Order {
  id: number
  number: string
  customer: string
  status: 'paid' | 'pending' | 'refunded'
  amount: number
}

const STATUS_META: Record<
  Order['status'],
  { label: string; variant: 'success' | 'warning' | 'secondary' }
> = {
  paid: { label: 'Paid', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  refunded: { label: 'Refunded', variant: 'secondary' },
}

const INITIAL_ORDERS: Order[] = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  number: \`ORD-\${2100 + i}\`,
  customer: ['Northwind', 'Acme Corp', 'Globex', 'Initech'][i % 4],
  status: (['paid', 'pending', 'refunded'] as const)[i % 3],
  amount: 1200 + i * 340,
}))

/**
 * Recipe: a complete CRUD list page.
 *
 * Composition: PageHeader → FilterBar (search + status filter) →
 * DataTable (sortable, selectable, paginated) → BulkActionBar appears on
 * selection → DeleteConfirmDialog guards the destructive action → toast
 * confirms the outcome. Search/filter state lives in the page; the
 * table's sorting and pagination stay uncontrolled (see the server-side
 * pagination recipe for the controlled variant).
 */
export function CrudListPage() {
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const { selectedRows: selected, onSelectionChange, clear } = useRowSelection()
  const deletion = useConfirm<ReadonlySet<string | number>>()

  const filtered = useMemo(
    () =>
      orders.filter(
        (o) =>
          (!status || o.status === status) &&
          (!search ||
            o.number.toLowerCase().includes(search.toLowerCase()) ||
            o.customer.toLowerCase().includes(search.toLowerCase()))
      ),
    [orders, search, status]
  )

  const columns: Column<Order>[] = [
    { key: 'number', header: 'Order', sortable: true },
    { key: 'customer', header: 'Customer', sortable: true },
    {
      key: 'status',
      header: 'Status',
      cell: (o) => (
        <Badge variant={STATUS_META[o.status].variant}>{STATUS_META[o.status].label}</Badge>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortable: true,
      cell: (o) => <span className="tabular-nums">\${o.amount.toLocaleString()}</span>,
    },
  ]

  const deleteSelected = () =>
    deletion.confirm((ids) => {
      setOrders((prev) => prev.filter((order) => !ids.has(order.id)))
      toast.success('Orders deleted', { description: \`\${ids.size} orders removed.\` })
      clear()
    })

  return (
    <div className="bg-background min-h-screen p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <PageHeader title="Orders" description="Search, filter, and manage customer orders." />

        <FilterBar>
          <FilterBarSearch
            placeholder="Search orders..."
            value={search}
            onChange={(value) => {
              setSearch(value)
              clear()
            }}
          />
          <FilterBarFilters>
            <FilterSelect
              label="Status"
              value={status}
              onChange={(value) => {
                setStatus(value)
                clear()
              }}
              options={[
                { value: 'paid', label: 'Paid' },
                { value: 'pending', label: 'Pending' },
                { value: 'refunded', label: 'Refunded' },
              ]}
            />
          </FilterBarFilters>
          <FilterBarActions>
            <Button size="sm">New order</Button>
          </FilterBarActions>
        </FilterBar>

        <DataTable
          data={filtered}
          columns={columns}
          getRowKey={(o) => o.id}
          selectable
          selectedRows={selected}
          onSelectionChange={onSelectionChange}
          defaultPageSize={10}
        />
      </div>

      <BulkActionBar selectedCount={selected.size} onClose={clear}>
        <Button variant="destructive" size="sm" onClick={() => deletion.request(new Set(selected))}>
          Delete selected
        </Button>
      </BulkActionBar>

      <DeleteConfirmDialog
        open={deletion.opened}
        loading={deletion.loading}
        onClose={deletion.cancel}
        onConfirm={deleteSelected}
        itemName={\`\${deletion.target?.size ?? 0} orders\`}
        description={deletion.error ? 'Deletion failed. Try again or cancel.' : undefined}
      />

      <ToastContainer />
    </div>
  )
}
`;function o(r){const t={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...a(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(i,{of:l}),`
`,e.jsx(t.h1,{id:"recipe-crud-list-page",children:"Recipe: CRUD List Page"}),`
`,e.jsx(t.p,{children:`The most common admin page, assembled end to end: search and filters above a
sortable, selectable, paginated table; a bulk-action bar that appears on
selection; a guarded destructive action; and a toast confirming the outcome.`}),`
`,e.jsxs(t.p,{children:[e.jsx(t.strong,{children:"Composition"})," — ",e.jsx(t.code,{children:"PageHeader"})," → ",e.jsx(t.code,{children:"FilterBar"})," (",e.jsx(t.code,{children:"FilterBarSearch"}),` +
`,e.jsx(t.code,{children:"FilterSelect"}),") → ",e.jsx(t.code,{children:"DataTable"})," → ",e.jsx(t.code,{children:"BulkActionBar"})," → ",e.jsx(t.code,{children:"DeleteConfirmDialog"}),` →
`,e.jsx(t.code,{children:"toast"})," + ",e.jsx(t.code,{children:"ToastContainer"}),"."]}),`
`,e.jsx(t.p,{children:e.jsx(t.strong,{children:"Key decisions"})}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:["Search/filter state lives in the page and narrows ",e.jsx(t.code,{children:"data"}),` before it reaches
the table — the table's own sorting and pagination stay uncontrolled. When
the server does the filtering, switch to the controlled props instead (see
the `,e.jsx(t.em,{children:"Server-Side Table"})," recipe)."]}),`
`,e.jsxs(t.li,{children:["Changing search or status clears selection so a bulk delete cannot affect hidden matches. ",e.jsx(t.code,{children:"useRowSelection"})," controls selection (",e.jsx(t.code,{children:"selectedRows"})," + ",e.jsx(t.code,{children:"onSelectionChange"}),`) because
the page needs the selection for the bulk bar and the delete action.`]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"useConfirm"}),` captures a copy of the selected IDs when the user starts deletion.
Rejection keeps those IDs available for retry. Execute the request in the
supplied action and clear selection only after success.`]}),`
`,e.jsxs(t.li,{children:["The destructive path is always two-step: ",e.jsx(t.code,{children:"BulkActionBar"}),` → confirm dialog →
action → `,e.jsx(t.code,{children:"toast.success"}),". Never delete on first click."]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"FilterSelect"})," with no ",e.jsx(t.code,{children:"allLabel"}),` uses the locale's "All" — wrap your app in
`,e.jsx(t.code,{children:"LocaleProvider"})," with ",e.jsx(t.code,{children:"zhTW"})," and it localizes for free."]}),`
`]}),`
`,e.jsx(n,{of:c,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(t.p,{children:"Copy-paste and replace the mock data with your API:"}),`
`,e.jsx(s,{code:d,language:"tsx",dark:!0})]})}function ce(r={}){const{wrapper:t}={...a(),...r.components};return t?e.jsx(t,{...r,children:e.jsx(o,{...r})}):o(r)}export{ce as default};
