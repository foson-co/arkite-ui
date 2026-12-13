import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as i,M as a,a as o}from"./blocks-CCs1sD02.js";import{d as r}from"./DESIGN-C1Gw9oxr.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function t(s){const n={a:"a",code:"code",h1:"h1",h2:"h2",h3:"h3",p:"p",pre:"pre",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",...i(),...s.components};return e.jsxs(e.Fragment,{children:[e.jsx(a,{title:"Hooks/Overview"}),`
`,e.jsx(n.h1,{id:"choose-a-hook",children:"Choose a hook"}),`
`,e.jsxs(n.p,{children:["For a React web app with custom UI, use ",e.jsx(n.code,{children:"@arkite-ui/hooks"}),". If your app already uses ",e.jsx(n.code,{children:"@arkite-ui/core"}),", keep your Core imports. Both entries expose the following groups."]}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Category"}),e.jsx(n.th,{children:"Task"}),e.jsx(n.th,{children:"Hooks"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"UI and DOM"}),e.jsx(n.td,{children:"Track focus, input, scrolling, visibility and layout"}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"useNetwork"}),", ",e.jsx(n.code,{children:"useMergedRef"}),", ",e.jsx(n.code,{children:"useClickOutside"}),", ",e.jsx(n.code,{children:"useHotkey"}),", ",e.jsx(n.code,{children:"useMediaQuery"}),", ",e.jsx(n.code,{children:"useElementSize"}),", ",e.jsx(n.code,{children:"useClipboard"}),", ",e.jsx(n.code,{children:"useFocusReturn"}),", ",e.jsx(n.code,{children:"useFocusWithin"}),", ",e.jsx(n.code,{children:"useScrollIntoView"}),", ",e.jsx(n.code,{children:"useInViewport"}),", ",e.jsx(n.code,{children:"useWindowScroll"}),", ",e.jsx(n.code,{children:"useViewportSize"}),", ",e.jsx(n.code,{children:"useReducedMotion"}),", ",e.jsx(n.code,{children:"useCollapse"})]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"State and feedback"}),e.jsx(n.td,{children:"Control inputs, settle search text or guard edits"}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"useUncontrolled"}),", ",e.jsx(n.code,{children:"useDisclosure"}),", ",e.jsx(n.code,{children:"useDebouncedValue"}),", ",e.jsx(n.code,{children:"useConfirm"}),", ",e.jsx(n.code,{children:"useDiscardChanges"}),", ",e.jsx(n.code,{children:"useDelayedVisibility"}),", ",e.jsx(n.code,{children:"useThrottledCallback"})]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Lists and pagination"}),e.jsx(n.td,{children:"Navigate pages, select rows or control server queries"}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"usePagination"}),", ",e.jsx(n.code,{children:"useRowSelection"}),", ",e.jsx(n.code,{children:"useServerTable"})]})]})]})]}),`
`,e.jsx(n.h2,{id:"choose-the-import",children:"Choose the import"}),`
`,e.jsx(n.p,{children:"Use one source per application. Check the installed package's exports before using a new hook."}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { useDisclosure, useServerTable } from '@arkite-ui/hooks'
`})}),`
`,e.jsx(n.p,{children:"If the screen already uses Core, import the hooks alongside its components."}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Button, useDisclosure, useServerTable } from '@arkite-ui/core'
`})}),`
`,e.jsx(n.h2,{id:"ui-and-dom",children:"UI and DOM"}),`
`,e.jsx(o,{children:r.split(`### UI and DOM
`)[1].split(`
### `)[0]}),`
`,e.jsx(n.h3,{id:"focus-and-scrolling",children:"Focus and scrolling"}),`
`,e.jsxs(n.p,{children:[e.jsx(n.a,{href:"?path=/story/hooks-interactions--focus-and-return",children:"Open a keyboard editor"})," or ",e.jsx(n.a,{href:"?path=/story/hooks-interactions--scroll-and-visibility",children:"reveal a report row"}),". Use a shared ref for a target that needs both observation and scrolling."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const reveal = useScrollIntoView({ behavior: 'smooth' })
const visibility = useInViewport({ threshold: 0.5 })
const ref = useMergedRef<HTMLDivElement>(reveal.ref, visibility.ref)
`})}),`
`,e.jsx(n.h3,{id:"a-disclosure-with-an-outside-boundary",children:"A disclosure with an outside boundary"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { useRef } from 'react'
import { Button, useClickOutside, useDisclosure, useHotkey } from '@arkite-ui/core'

function Help() {
  const panel = useDisclosure()
  const region = useRef<HTMLDivElement>(null)
  useClickOutside(region, panel.close, { enabled: panel.opened })
  useHotkey('Escape', panel.close, { enabled: panel.opened })
  return (
    <div ref={region}>
      <Button type="button" aria-expanded={panel.opened} onClick={panel.toggle}>Hints</Button>
      {panel.opened && <p>Enter a project ID or name.</p>}
    </div>
  )
}
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.a,{href:"?path=/story/hooks-interactions--disclosure-and-dismissal",children:"Try disclosure and dismissal"}),"."]}),`
`,e.jsx(n.h3,{id:"size-and-clipboard",children:"Size and clipboard"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const wide = useMediaQuery('(min-width: 768px)')
const { ref, width } = useElementSize()
const { copy, copied, error } = useClipboard()
return (
  <div ref={ref}>
    <p>{wide ? 'Desktop' : 'Compact'} · {Math.round(width)} px</p>
    <Button type="button" onClick={() => void copy('PROJECT-104')}>Copy ID</Button>
    <span role="status">{error ? 'Copy manually: PROJECT-104' : copied ? 'Copied' : ''}</span>
  </div>
)
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.a,{href:"?path=/story/hooks-interactions--container-and-viewport",children:"Measure a container"})," or ",e.jsx(n.a,{href:"?path=/story/hooks-interactions--clipboard-feedback",children:"try clipboard feedback"}),"."]}),`
`,e.jsx(n.h2,{id:"state-and-feedback",children:"State and feedback"}),`
`,e.jsx(o,{children:r.split(`### State and feedback
`)[1].split(`
### `)[0]}),`
`,e.jsx(n.h3,{id:"rate-limiting",children:"Rate limiting"}),`
`,e.jsxs(n.p,{children:[e.jsx(n.a,{href:"?path=/story/hooks-interactions--throttled-action",children:"Try the repeat control"}),". Use one throttle per action. Plain utilities can stay in non-React code. Cancel queued calls when switching records."]}),`
`,e.jsx(n.h3,{id:"remote-search",children:"Remote search"}),`
`,e.jsxs(n.p,{children:["Choose a single delay. Use ",e.jsx(n.code,{children:"SearchInput"})," with ",e.jsx(n.code,{children:"debounce"})," and ",e.jsx(n.code,{children:"onDebouncedChange"}),", ",e.jsx(n.a,{href:"?path=/story/overlay-combobox--debounced-search",children:"Combobox with debounce"})," and ",e.jsx(n.code,{children:"onSearch"}),", or a value hook in the host."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const [text, setText] = useState('')
const query = useDebouncedValue(text.trim(), 300)
// Use query as a cache key in the host. Cancel superseded reads there.
return <SearchInput aria-label="Search" value={text} onChange={e => setText(e.target.value)} />
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.a,{href:"?path=/story/hooks-interactions--debounced-search",children:"Try debounced search"})," or ",e.jsx(n.a,{href:"?path=/story/hooks-admin-workflows--scoped-shortcut",children:"scope a shortcut"}),"."]}),`
`,e.jsx(n.h3,{id:"admin-workflows",children:"Admin workflows"}),`
`,e.jsxs(n.p,{children:["Try ",e.jsx(n.a,{href:"?path=/docs/hooks-admin-workflows--docs",children:"confirmation retry, scoped shortcuts and delayed feedback"}),". For full screens, open ",e.jsx(n.a,{href:"?path=/docs/recipes-crud-list-page--docs",children:"bulk deletion"}),", ",e.jsx(n.a,{href:"?path=/docs/recipes-detail-drawer-edit--docs",children:"drawer editing"})," or ",e.jsx(n.a,{href:"?path=/docs/recipes-server-side-table--docs",children:"background refresh"}),"."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const removal = useConfirm<number>()
// In the row action, call removal.request(row.id).
return <DeleteConfirmDialog
  open={removal.opened}
  loading={removal.loading}
  itemName={String(removal.target ?? '')}
  onClose={removal.cancel}
  onConfirm={() => void removal.confirm(id => removeById(id))}
  description={removal.error ? 'Could not remove this item. Retry or cancel.' : undefined}
/>
`})}),`
`,e.jsx(n.p,{children:"Keep the request in the host. Reject on failure so the dialog retains the target. Send a success notification only after the operation succeeds."}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const guard = useDiscardChanges({ open, dirty, busy: saving, onClose })
return (
  <>
    <Drawer {...guard.surfaceProps} title="Edit record">
      {fields}
      <Button type="button" onClick={guard.requestClose}>Cancel</Button>
    </Drawer>
    <ConfirmDialog {...guard.confirmationProps} title="Discard edits?"
      description="Your unsaved changes will be lost."
      confirmLabel="Discard" cancelLabel="Keep editing" />
  </>
)
`})}),`
`,e.jsx(n.h2,{id:"lists-and-pagination",children:"Lists and pagination"}),`
`,e.jsx(o,{children:r.split(`### Lists and pagination
`)[1].split(`
### `)[0]}),`
`,e.jsx(n.h3,{id:"choosing-page-state",children:"Choosing page state"}),`
`,e.jsxs(n.p,{children:["Use ",e.jsx(n.code,{children:"Pagination"})," for standard navigation. For custom controls on server data, let the table own the page and pass the server's page count to the pager."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const table = useServerTable({ initialPageSize: 20 })
const pager = usePagination({
  totalPages,
  currentPage: table.query.page,
  onPageChange: table.setPage,
})
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.a,{href:"?path=/story/hooks-interactions--custom-pagination",children:"Try a custom pager"}),", ",e.jsx(n.a,{href:"?path=/story/hooks-row-selection--cross-page",children:"select across pages"})," or ",e.jsx(n.a,{href:"?path=/docs/recipes-server-side-table--docs",children:"connect a server table"}),"."]}),`
`,e.jsx(n.h3,{id:"typed-row-selection",children:"Typed row selection"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`const selection = useRowSelection<number>()
const state = selection.pageState(visibleRows.map(row => row.id))
const onRowSelect = (row: { id: number }, checked: boolean) =>
  selection.setSelected(row.id, checked)
`})}),`
`,e.jsxs(n.p,{children:["Pass eligible rows only. Empty pages report ",e.jsx(n.code,{children:"none"}),". The page checkbox can display a mixed state for ",e.jsx(n.code,{children:"some"}),". Keep IDs stable when sorting or replacing pages. Use the default key type below for whole-set updates."]}),`
`,e.jsx(n.h3,{id:"controlled-selection",children:"Controlled selection"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { useRowSelection } from '@arkite-ui/core'
import { DataTable } from '@arkite-ui/datagrid'

function Picker({ rows }: { rows: { id: number; name: string }[] }) {
  const { selectedRows, onSelectionChange } = useRowSelection()
  return (
    <DataTable
      data={rows}
      getRowKey={row => row.id}
      columns={[{ key: 'name', header: 'Name' }]}
      selectable
      selectedRows={selectedRows}
      onSelectionChange={onSelectionChange}
    />
  )
}
`})}),`
`,e.jsxs(n.p,{children:["Initial keys apply once on mount. Use ",e.jsx(n.code,{children:"toggle(key)"})," for a custom checkbox, ",e.jsx(n.code,{children:"setPage(eligibleKeys, true)"})," to select one page and ",e.jsx(n.code,{children:"setPage(eligibleKeys, false)"})," to remove it. Both preserve other pages. ",e.jsx(n.code,{children:"onSelectionChange(nextSet)"})," replaces the selection. Use ",e.jsx(n.code,{children:"clear()"})," when filters change the action scope. Remount on tenant changes."]}),`
`,e.jsx(n.p,{children:'Treat the returned Set as read-only. Keep key types consistent across pages. Numeric 1 and string "1" are separate Set members but React may render them with the same key. Normalize mixed IDs before rendering.'}),`
`,e.jsx(n.h2,{id:"core-and-motion-integrations",children:"Core and motion integrations"}),`
`,e.jsx(o,{children:r.split("### Core and motion integrations")[1].split(`
## `)[0]})]})}function g(s={}){const{wrapper:n}={...i(),...s.components};return n?e.jsx(n,{...s,children:e.jsx(t,{...s})}):t(s)}export{g as default};
