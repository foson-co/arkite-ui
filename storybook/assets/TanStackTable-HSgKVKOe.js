import{j as e}from"./jsx-runtime-DgecpEhr.js";import{u as l,M as o}from"./blocks-BDPsqiAB.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Dg5YT6hJ.js";import"./index-CJCXX_Jh.js";import"./index-C5e27e_H.js";function t(a){const n={a:"a",blockquote:"blockquote",code:"code",h1:"h1",h2:"h2",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",...l(),...a.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{title:"Foundation/TanStack Table Integration"}),`
`,e.jsx(n.h1,{id:"integrating-with-tanstack-table",children:"Integrating with TanStack Table"}),`
`,e.jsxs(n.p,{children:["Arkite UI provides ",e.jsx(n.strong,{children:"Table primitives"})," (",e.jsx(n.code,{children:"Table"}),", ",e.jsx(n.code,{children:"TableHeader"}),", ",e.jsx(n.code,{children:"TableRow"}),", ",e.jsx(n.code,{children:"TableHead"}),", ",e.jsx(n.code,{children:"TableCell"}),`, etc.) —
not a full data-grid. This keeps the library lightweight while letting each project own its data layer.`]}),`
`,e.jsxs(n.p,{children:[e.jsx(n.a,{href:"https://tanstack.com/table",rel:"nofollow",children:"TanStack Table"}),` is the recommended headless table library. Below are
copy-paste recipes for common patterns.`]}),`
`,e.jsx(n.h2,{id:"basic-setup",children:"Basic Setup"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`npm install @tanstack/react-table
`})}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@arkite-ui/core'

interface User {
  id: string
  name: string
  email: string
  role: string
}

const columns: ColumnDef<User>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role' },
]

function UsersTable({ data }: { data: User[] }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
                {flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"sorting",children:"Sorting"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type SortingState,
} from '@tanstack/react-table'

function SortableTable({ data, columns }) {
  const [sorting, setSorting] = useState<SortingState>([])

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                sortable={header.column.getCanSort()}
                sortDirection={header.column.getIsSorted() || null}
                onClick={header.column.getToggleSortingHandler()}
              >
                {flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"row-selection--bulkactionbar",children:"Row Selection + BulkActionBar"}),`
`,e.jsxs(n.blockquote,{children:[`
`,e.jsxs(n.p,{children:[e.jsx(n.strong,{children:"Tip:"})," For most cases, ",e.jsx(n.code,{children:"DataTable"})," has ",e.jsx(n.strong,{children:"built-in row selection"})," — no TanStack Table needed:"]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const [selected, setSelected] = useState(new Set())

<DataTable
  selectable
  selectedRows={selected}
  onSelectionChange={setSelected}
  columns={columns}
  data={data}
  getRowKey={(row) => row.id}
/>
<BulkActionBar selectedCount={selected.size} onClose={() => setSelected(new Set())}>
  <Button size="sm" variant="destructive">Delete</Button>
</BulkActionBar>
`})}),`
`]}),`
`,e.jsx(n.p,{children:`If you need TanStack Table's advanced selection (sub-row selection, row selection with server-side pagination, etc.),
use Table primitives with TanStack's selection model:`}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type RowSelectionState,
} from '@tanstack/react-table'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@arkite-ui/core'
import { BulkActionBar } from '@arkite-ui/core'
import { Checkbox } from '@arkite-ui/core'
import { Button } from '@arkite-ui/core'

function SelectableTable({ data, columns }) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const table = useReactTable({
    data,
    columns: [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
        size: 40,
      },
      ...columns,
    ],
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
  })

  const selectedCount = Object.keys(rowSelection).length

  return (
    <>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} selected={row.getIsSelected()}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <BulkActionBar
        selectedCount={selectedCount}
        onClose={() => setRowSelection({})}
      >
        <Button size="sm" variant="secondary">Export</Button>
        <Button size="sm" variant="destructive">Delete</Button>
      </BulkActionBar>
    </>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"sticky-header--action-column",children:"Sticky Header + Action Column"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`<Table stickyHeader>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
      <TableHead stickyAction>Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {table.getRowModel().rows.map((row) => (
      <TableRow key={row.id}>
        <TableCell>{row.getValue('name')}</TableCell>
        <TableCell>{row.getValue('email')}</TableCell>
        <TableCell stickyAction>
          <Button size="sm" variant="ghost">Edit</Button>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
`})}),`
`,e.jsx(n.h2,{id:"pagination-server-side",children:"Pagination (Server-Side)"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { getPaginationRowModel } from '@tanstack/react-table'
import { Pagination } from '@arkite-ui/core'

function PaginatedTable({ data, columns, pageCount, onPageChange }) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })

  const table = useReactTable({
    data,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount,
  })

  return (
    <div className="space-y-4">
      <Table>{/* ...render header/body as above */}</Table>

      <Pagination
        currentPage={pagination.pageIndex + 1}
        totalPages={pageCount}
        onPageChange={(page) => table.setPageIndex(page - 1)}
      />
    </div>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"why-headless",children:"Why Headless?"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Concern"}),e.jsx(n.th,{children:"Owned by"}),e.jsx(n.th,{children:"Rationale"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsxs(n.td,{children:["Visual markup (",e.jsx(n.code,{children:"<table>"}),", ",e.jsx(n.code,{children:"<tr>"}),", ",e.jsx(n.code,{children:"<td>"}),")"]}),e.jsx(n.td,{children:e.jsx(n.strong,{children:"Arkite UI"})}),e.jsx(n.td,{children:"Consistent styling across projects"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Data fetching, sorting, filtering, pagination logic"}),e.jsx(n.td,{children:e.jsx(n.strong,{children:"TanStack Table"})}),e.jsx(n.td,{children:"Headless, framework-agnostic, well-tested"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Business rules (permissions, row actions, API calls)"}),e.jsx(n.td,{children:e.jsx(n.strong,{children:"Your app"})}),e.jsx(n.td,{children:"Domain-specific, varies per project"})]})]})]}),`
`,e.jsx(n.p,{children:`This separation keeps Arkite UI lightweight (~0 KB runtime for tables) while giving
each project full control over data and behavior.`})]})}function g(a={}){const{wrapper:n}={...l(),...a.components};return n?e.jsx(n,{...a,children:e.jsx(t,{...a})}):t(a)}export{g as default};
