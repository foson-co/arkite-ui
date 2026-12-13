import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as i,M as n,C as a,S as s}from"./blocks-CCs1sD02.js";import{S as l,D as c}from"./CrudListPage.stories-13aXkG3H.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./DataGrid-DTaFZhaw.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./DataTable-BCqrQgM0.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./ScrollFade-B6Hf_to3.js";import"./chunk-DOZAG26H-BQpw-80l.js";import"./chunk-6VOPQ7AV-DMF2kSJn.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./admin-layout-context-Cw3wSx2m.js";import"./FilterBar-DivA3GpD.js";import"./toolbar-context-CsfufTe7.js";import"./FilterSelect-6JGEq4Ha.js";import"./Select-C0nPDv3f.js";import"./BulkActionBar-R5D8uQLA.js";import"./ConfirmDialog-reKo5Tvi.js";import"./Modal-DDtnNXIP.js";import"./use-is-client-CaZ78-3i.js";import"./Toast-tbgflRHG.js";import"./toast-api-BVxYaTPI.js";import"./loader-circle-BKJFPFiu.js";import"./info-BQ578g8T.js";import"./triangle-alert-CBncPY6H.js";import"./circle-alert-CBa_ngBZ.js";import"./Badge-BVp6gm-v.js";const d=`import { DataGrid, type Column } from '@arkite-ui/datagrid'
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
  useElementSize,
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
 * DataGrid (sortable, selectable, paginated) → BulkActionBar appears on
 * selection → DeleteConfirmDialog guards the destructive action → toast
 * confirms the outcome. Search/filter state lives in the page; the
 * table's sorting and pagination stay uncontrolled (see the server-side
 * pagination recipe for the controlled variant).
 */
export function CrudListPage() {
  const { ref, width } = useElementSize()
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

  const cardBreakpoint = 768
  const deleteAction = (
    <Button variant="destructive" size="sm" onClick={() => deletion.request(new Set(selected))}>
      Delete selected
    </Button>
  )

  return (
    <div data-ark-touch="" className="ark-touch-page bg-background min-h-screen p-6">
      <div ref={ref} className="mx-auto flex max-w-5xl flex-col gap-4">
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

        <DataGrid
          title="Order results"
          cardBreakpoint={cardBreakpoint}
          renderBatchActions={() => deleteAction}
          data={filtered}
          columns={columns}
          getRowKey={(o) => o.id}
          selectable
          selectedRows={selected}
          onSelectionChange={onSelectionChange}
          defaultPageSize={10}
        />
      </div>

      {width >= cardBreakpoint && (
        <BulkActionBar selectedCount={selected.size} onClose={clear}>
          {deleteAction}
        </BulkActionBar>
      )}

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
`;function o(r){const t={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...i(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(n,{of:l}),`
`,e.jsx(t.h1,{id:"recipe-crud-list-page",children:"Recipe: CRUD List Page"}),`
`,e.jsx(t.p,{children:`The most common admin page, assembled end to end: search and filters above a
sortable, selectable, paginated table; a bulk-action bar that appears on
selection; a guarded destructive action; and a toast confirming the outcome.`}),`
`,e.jsxs(t.p,{children:[e.jsx(t.strong,{children:"Composition"})," — ",e.jsx(t.code,{children:"PageHeader"})," → ",e.jsx(t.code,{children:"FilterBar"})," (",e.jsx(t.code,{children:"FilterBarSearch"}),` +
`,e.jsx(t.code,{children:"FilterSelect"}),") → ",e.jsx(t.code,{children:"DataGrid"})," → ",e.jsx(t.code,{children:"BulkActionBar"})," → ",e.jsx(t.code,{children:"DeleteConfirmDialog"}),` →
`,e.jsx(t.code,{children:"toast"})," + ",e.jsx(t.code,{children:"ToastContainer"}),"."]}),`
`,e.jsx(t.p,{children:e.jsx(t.strong,{children:"Key decisions"})}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:["Below 768 CSS pixels of content width, cards use the built-in selection bar. Wider tables use ",e.jsx(t.code,{children:"BulkActionBar"}),". Both open the same confirmation dialog."]}),`
`,e.jsxs(t.li,{children:["Search/filter state lives in the page and narrows ",e.jsx(t.code,{children:"data"}),` before it reaches
the table — the table's own sorting and pagination stay uncontrolled. When
the server does the filtering, switch to the controlled props instead (see
the `,e.jsx(t.em,{children:"Server-Side Table"})," recipe)."]}),`
`,e.jsxs(t.li,{children:["Changing search or status clears selection so a bulk delete cannot affect hidden matches. ",e.jsx(t.code,{children:"useRowSelection"})," controls selection (",e.jsx(t.code,{children:"selectedRows"})," + ",e.jsx(t.code,{children:"onSelectionChange"}),`) because
the page needs the selection for the bulk bar and the delete action.`]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"useConfirm"}),` captures a copy of the selected IDs when the user starts deletion.
Rejection keeps those IDs available for retry. Execute the request in the
supplied action and clear selection only after success.`]}),`
`,e.jsxs(t.li,{children:[`The destructive path is always two-step: selection bar → confirm dialog →
action → `,e.jsx(t.code,{children:"toast.success"}),". Never delete on first click."]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"FilterSelect"})," with no ",e.jsx(t.code,{children:"allLabel"}),` uses the locale's "All" — wrap your app in
`,e.jsx(t.code,{children:"LocaleProvider"})," with ",e.jsx(t.code,{children:"zhTW"})," and it localizes for free."]}),`
`]}),`
`,e.jsx(a,{of:c,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(t.p,{children:"Copy-paste and replace the mock data with your API:"}),`
`,e.jsx(s,{code:d,language:"tsx",dark:!0})]})}function Be(r={}){const{wrapper:t}={...i(),...r.components};return t?e.jsx(t,{...r,children:e.jsx(o,{...r})}):o(r)}export{Be as default};
