import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as i,M as n,C as a,S as s}from"./blocks-CCs1sD02.js";import{S as l,D as c}from"./MobileAdmin.stories-Cmerzj5A.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./DataGrid-DTaFZhaw.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./DataTable-BCqrQgM0.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./ScrollFade-B6Hf_to3.js";import"./index-BCi2Eb_H.js";import"./chunk-EKHLX6KH-BDTT3eyy.js";import"./chunk-DOZAG26H-BQpw-80l.js";import"./SheetSelect-DQYzsjtk.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./Popover-DFEMITYA.js";import"./index-DbPw_wTa.js";import"./index-Dv_6tYfF.js";import"./Combination-BpQl_C3t.js";import"./index-yCMPpL_J.js";import"./cartesian-C1Ygcm7c.js";import"./interaction-CqleOP36.js";import"./utils-DqSDWZNA.js";import"./Form-DdUNjzbB.js";import"./Label-Zfk529Vd.js";import"./Input-DCBFMZKm.js";import"./Checkbox-ByxKz9mS.js";import"./Modal-DDtnNXIP.js";import"./use-is-client-CaZ78-3i.js";const u=`import { useId, useRef, useState } from 'react'
import { DataGrid } from '@arkite-ui/datagrid'
import { BarChart } from '@arkite-ui/charts'
import { useForm } from '@arkite-ui/form'
import {
  Button,
  Checkbox,
  Drawer,
  FormControl,
  FormField,
  FormMessage,
  Input,
  Modal,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SheetSelect,
  useMediaQuery,
  useRowSelection,
} from '../../index'

const INITIAL = [
  { id: 1, subject: 'Renew plan', owner: 'Mira', urgent: true },
  { id: 2, subject: 'Send invoice', owner: 'Sam', urgent: false },
  { id: 3, subject: 'Review access', owner: 'Jo', urgent: true },
  { id: 4, subject: 'Schedule call', owner: 'Alex', urgent: false },
]
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
  day,
  count: [5, 3, 8, 4, 6, 7, 2][i],
}))
type Ticket = (typeof INITIAL)[number]

function WeeklyActivity() {
  const [point, pick] = useState(WEEK[0])
  return (
    <section className="space-y-3">
      <BarChart
        title="Completed this week"
        data={WEEK}
        dataKey="day"
        series={[{ name: 'count', label: 'Completed' }]}
        height={200}
        withToolbar
        onItemClick={({ row }) => pick(row)}
      />
      <p role="status">
        {point.day} · {point.count} completed
      </p>
      <p className="text-muted-foreground text-sm">
        Tap a bar or select a day. Use Zoom in and Reset to change the range.
      </p>
      <div className="flex flex-wrap gap-2">
        {WEEK.map((item) => (
          <Button
            key={item.day}
            variant="outline"
            aria-pressed={point.day === item.day}
            onClick={() => pick(item)}
          >
            {item.day}
          </Button>
        ))}
      </div>
    </section>
  )
}

function Actions({
  mobile,
  create,
  showChart,
}: {
  mobile: boolean
  create: () => void
  showChart: () => void
}) {
  const [open, setOpen] = useState(false)
  const options = (
    <div data-ark-touch="" className="grid gap-3">
      <Button
        onClick={() => {
          setOpen(false)
          create()
        }}
      >
        New request
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          setOpen(false)
          showChart()
        }}
      >
        Weekly activity
      </Button>
    </div>
  )
  const trigger = (
    <Button
      variant="outline"
      size="icon"
      aria-label="More actions"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={mobile ? () => setOpen(true) : undefined}
    >
      <span aria-hidden="true">•••</span>
    </Button>
  )
  return mobile ? (
    <>
      {trigger}
      <Drawer
        title="Actions"
        open={open}
        position="bottom"
        onClose={() => setOpen(false)}
        className="h-auto rounded-t-2xl"
      >
        {options}
      </Drawer>
    </>
  ) : (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent aria-label="Actions" align="end">
        {options}
      </PopoverContent>
    </Popover>
  )
}

function RequestEditor({
  mobile,
  close,
  save,
}: {
  mobile: boolean
  close: () => void
  save: (data: Omit<Ticket, 'id'>) => void
}) {
  const formId = useId()
  const form = useForm({
    initialValues: { subject: '', owner: '', urgent: false },
    validate: (v) => ({
      subject: v.subject.trim() ? undefined : 'Enter a subject.',
      owner: v.owner.trim() ? undefined : 'Choose an owner.',
    }),
  })
  const footer = (
    <div data-ark-touch="" className="flex w-full flex-wrap justify-end gap-2">
      <Button variant="outline" onClick={close}>
        Cancel
      </Button>
      <Button type="submit" form={formId}>
        Save request
      </Button>
    </div>
  )
  const fields = (
    <form
      data-ark-touch=""
      id={formId}
      className="space-y-4"
      noValidate
      onSubmit={form.onSubmit(
        (v) => save({ subject: v.subject.trim(), owner: v.owner.trim(), urgent: v.urgent }),
        (errors) => {
          const field = errors.subject ? 'subject' : 'owner'
          document
            .getElementById(formId)
            ?.querySelector<HTMLInputElement>('[name="' + field + '"]')
            ?.focus()
        }
      )}
    >
      <FormField label="Subject" errorMessage={form.errors.subject}>
        <FormControl>
          <Input {...form.getInputProps('subject')} />
        </FormControl>
        <FormMessage />
      </FormField>
      <Checkbox label="Urgent" {...form.getCheckboxProps('urgent')} />
      <FormField label="Owner" errorMessage={form.errors.owner}>
        <FormControl>
          <Input {...form.getInputProps('owner')} />
        </FormControl>
        <FormMessage />
      </FormField>
    </form>
  )
  const props = {
    open: true,
    onClose: close,
    closeOnBackdropClick: !form.isDirty(),
    title: 'New request',
    footer,
  }
  return mobile ? (
    <Drawer {...props} position="bottom" className="h-auto max-h-full rounded-t-2xl">
      {fields}
    </Drawer>
  ) : (
    <Modal {...props}>{fields}</Modal>
  )
}

export function MobileAdmin() {
  const mobile = useMediaQuery('(max-width: 767px), (max-height: 480px)')
  const [rows, setRows] = useState(INITIAL)
  const next = useRef(INITIAL.length + 1)
  const [page, navigate] = useState<'Queue' | 'Activity'>('Queue')
  const [filter, setFilter] = useState('all')
  const [editing, edit] = useState(false)
  const [notice, announce] = useState('')
  const { selectedRows, onSelectionChange, clear } = useRowSelection()
  const [rail, toggle] = useState(true)
  const scroll = useRef<HTMLElement>(null)
  const go = (to: typeof page) => {
    navigate(to)
    scroll.current?.scrollTo(0, 0)
    scroll.current?.focus()
  }
  const visible = filter === 'urgent' ? rows.filter((row) => row.urgent) : rows
  return (
    <div
      data-ark-touch=""
      className="bg-background text-foreground flex h-dvh min-w-0 flex-col pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]"
      style={{ flexDirection: mobile ? 'column' : 'row' }}
    >
      <nav
        aria-label="Workspace"
        className={
          mobile
            ? 'order-last flex shrink-0 justify-around gap-2 border-t p-2'
            : 'flex w-48 shrink-0 flex-col gap-3 border-r p-3'
        }
        style={!mobile && !rail ? { width: 'auto' } : undefined}
      >
        {!mobile && (
          <Button variant="outline" aria-expanded={rail} onClick={() => toggle(!rail)}>
            {rail ? 'Collapse' : 'Menu'}
          </Button>
        )}
        {(mobile || rail) &&
          (['Queue', 'Activity'] as const).map((to) => (
            <Button
              key={to}
              variant={page === to ? 'primary' : 'ghost'}
              aria-current={page === to ? 'page' : undefined}
              onClick={() => go(to)}
            >
              {to}
            </Button>
          ))}
      </nav>
      <main
        tabIndex={-1}
        ref={scroll}
        className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain px-4 pb-4"
      >
        <div className="mx-auto max-w-4xl space-y-4">
          <header className="bg-background sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b py-2">
            {page === 'Activity' && (
              <Button
                variant="outline"
                size="icon"
                aria-label="Back to queue"
                onClick={() => go('Queue')}
              >
                ←
              </Button>
            )}
            <h1 className="grow text-xl font-semibold">{page}</h1>
            <Actions mobile={mobile} create={() => edit(true)} showChart={() => go('Activity')} />
          </header>
          {page === 'Queue' ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <SheetSelect
                  title="Priority"
                  aria-label="Priority"
                  options={[
                    { label: 'All requests', value: 'all' },
                    { label: 'Urgent only', value: 'urgent' },
                  ]}
                  value={filter}
                  onChange={(v) => {
                    setFilter(v)
                    clear()
                    announce('')
                  }}
                />
                <Button onClick={() => edit(true)}>Add request</Button>
              </div>
              <p role="status">{notice}</p>
              <DataGrid
                title="Requests"
                data={visible}
                getRowKey={(r) => r.id}
                layout={mobile ? 'cards' : 'auto'}
                mobileControls
                longPressSelection
                swipeActions
                renderRowActions={(row) => (
                  <Button
                    className="min-h-11"
                    onClick={() => {
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === row.id ? { ...item, urgent: !item.urgent } : item
                        )
                      )
                      announce('Priority updated')
                    }}
                  >
                    {row.urgent ? 'Set normal' : 'Set urgent'}
                  </Button>
                )}
                selectable
                selectedRows={selectedRows}
                onSelectionChange={onSelectionChange}
                pagination={false}
                renderBatchActions={(ids) => (
                  <Button
                    onClick={() => {
                      setRows((prev) =>
                        prev.map((row) => (ids.has(row.id) ? { ...row, urgent: true } : row))
                      )
                      announce(ids.size + ' marked urgent')
                      clear()
                    }}
                  >
                    Mark urgent
                  </Button>
                )}
                columns={[
                  { key: 'subject', header: 'Subject', sortable: true, card: 'title' },
                  {
                    key: 'owner',
                    header: 'Owner',
                    sortable: true,
                    editor: {
                      validate: (value) => (value.trim() ? undefined : 'Enter an owner.'),
                      apply: (row, value) => ({ ...row, owner: value.trim() }),
                    },
                  },
                  {
                    key: 'urgent',
                    header: 'Priority',
                    cell: (row) => (row.urgent ? 'Urgent' : 'Normal'),
                  },
                ]}
                onCellCommit={({ nextRow }) => {
                  setRows((prev) => prev.map((row) => (row.id === nextRow.id ? nextRow : row)))
                  announce('Owner updated')
                }}
              />
            </>
          ) : (
            <WeeklyActivity />
          )}
        </div>
      </main>
      {editing && (
        <RequestEditor
          mobile={mobile}
          close={() => edit(false)}
          save={(data) => {
            const row = { ...data, id: next.current++ }
            setRows((prev) => [row, ...prev])
            setFilter('all')
            clear()
            announce('Request saved')
            edit(false)
            go('Queue')
          }}
        />
      )}
    </div>
  )
}
`;function r(o){const t={code:"code",h1:"h1",h2:"h2",li:"li",p:"p",ul:"ul",...i(),...o.components};return e.jsxs(e.Fragment,{children:[e.jsx(n,{of:l}),`
`,e.jsx(t.h1,{id:"mobile-admin",children:"Mobile Admin"}),`
`,e.jsx(t.p,{children:"Manage requests, priorities, drafts and weekly activity across phone and desktop layouts."}),`
`,e.jsxs(t.p,{children:["Run ",e.jsx(t.code,{children:"npx arkite-ui add mobile-admin"})," with matching Core, DataGrid, Form and Charts packages. Install ",e.jsx(t.code,{children:"@radix-ui/react-popover"})," for the desktop menu, ",e.jsx(t.code,{children:"recharts"})," and ",e.jsx(t.code,{children:"lucide-react"}),". Import the Charts and DataGrid stylesheets after Core styles. The page uses local state. Replace the fixture rows and persist edits in the host application."]}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"Tap More actions. Hold a card for 550 ms to select it, or swipe sideways to open its actions. Checkboxes and action buttons offer the same controls. Drag the sheet handle down to close, or use Close. Scrolling the list keeps the sheet open."}),`
`,e.jsx(t.li,{children:"Select two cards and mark them urgent. Changing the priority filter clears selection. Sort by owner, edit an owner, then try an empty request to move focus to the first invalid field."}),`
`,e.jsx(t.li,{children:"Switch to Activity, tap a bar, zoom in and return to the queue. Narrow or short windows use bottom navigation. Wider screens have a collapsible sidebar and a popover menu."}),`
`,e.jsxs(t.li,{children:["Include ",e.jsx(t.code,{children:"viewport-fit=cover"})," in the host viewport meta tag for edge-to-edge layouts. Keep zoom enabled. The form footer stays outside the scrollable body when the keyboard appears."]}),`
`]}),`
`,e.jsx(a,{of:c,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(s,{code:u,language:"tsx",dark:!0})]})}function Ce(o={}){const{wrapper:t}={...i(),...o.components};return t?e.jsx(t,{...o,children:e.jsx(r,{...o})}):r(o)}export{Ce as default};
