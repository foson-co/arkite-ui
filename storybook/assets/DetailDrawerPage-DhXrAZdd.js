import{j as e}from"./jsx-runtime-reCDfXhB.js";import{u as a,M as n,C as i,S as s}from"./blocks-C4F7G5cL.js";import{S as d,D as c}from"./DetailDrawerPage.stories-DZ9rby5k.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./index-haOIzeXM.js";import"./DescriptionList-Cy1sEdrz.js";import"./cn-C8nBGPD0.js";import"./Textarea-DrXNSGXY.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";import"./PageHeader-BMyuNopB.js";import"./chunk-2WL6PED4-Dn-PsO1I.js";import"./use-isomorphic-layout-effect-DjlR6CF-.js";import"./admin-layout-context-DvCtSlCI.js";import"./LocaleProvider-Be5HqNGs.js";import"./Button-fb555DDo.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BbdQ2M8w.js";import"./toast-api-BBq-Sx_H.js";import"./Badge-DxVfrjIS.js";import"./Card-C0uHOFjx.js";import"./surface-QzwDpuIz.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-CwTUCr9-.js";import"./Drawer-BH48Y5rn.js";import"./chunk-XFBFMRZK-DQ2eXkG0.js";import"./use-has-mounted-BYsbQQWB.js";import"./position-styles-DbKU6Q3p.js";import"./x-Dbkrp82y.js";import"./createLucideIcon-BGfx4dns.js";import"./Form-Bj0YqLkv.js";import"./Label-CWdpgAGu.js";import"./Input-BRpyaLnu.js";import"./ConfirmDialog-BU4l7k7H.js";import"./Modal-BFFn0fM-.js";import"./use-is-client-CNgnjpP1.js";import"./Toast-C02PWurY.js";import"./info-DIiuWV6z.js";import"./triangle-alert-BcFEGuUE.js";import"./circle-alert-Dy2uVQJX.js";import"./loader-circle-BRE1_goH.js";const m=`import { useState, type FormEvent } from 'react'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DescriptionItem,
  DescriptionList,
  Drawer,
  Form,
  FormActions,
  FormControl,
  FormField,
  FormLabel,
  FormMessage,
  Input,
  PageHeader,
  Textarea,
  ToastContainer,
  toast,
  useDiscardChanges,
} from '../../index'

interface Customer {
  name: string
  email: string
  company: string
  notes: string
}

const INITIAL_CUSTOMER: Customer = {
  name: 'Ada Chen',
  email: 'ada@northwind.example',
  company: 'Northwind Trading',
  notes: 'Prefers invoices in USD. Renewal due in Q4.',
}

/**
 * Recipe: a detail page with drawer editing.
 *
 * Composition: PageHeader (back + Edit action) → DescriptionList inside a
 * Card for the read view → Drawer holding the edit form (Form family) →
 * ConfirmDialog guarding unsaved changes → toast confirming the save.
 * Every close path (X, Escape, backdrop, Cancel) funnels through one
 * \`requestClose\` so the dirty guard can never be bypassed.
 */
export function DetailDrawerPage() {
  const [customer, setCustomer] = useState(INITIAL_CUSTOMER)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [draft, setDraft] = useState(INITIAL_CUSTOMER)
  const [nameError, setNameError] = useState<string | undefined>(undefined)

  const isDirty =
    draft.name !== customer.name ||
    draft.email !== customer.email ||
    draft.company !== customer.company ||
    draft.notes !== customer.notes

  const openEditor = () => {
    setDraft(customer)
    setNameError(undefined)
    setDrawerOpen(true)
  }

  const guard = useDiscardChanges({
    open: drawerOpen,
    dirty: isDirty,
    onClose: () => setDrawerOpen(false),
  })

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.name.trim()) {
      setNameError('Name is required.')
      return
    }
    setCustomer(draft)
    setDrawerOpen(false)
    toast.success('Customer updated', { description: 'Your changes have been saved.' })
  }

  return (
    <div className="bg-background min-h-screen p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <PageHeader
          title={customer.name}
          description={customer.company}
          badge={<Badge variant="success">Active</Badge>}
          onBack={() => toast.info('Back', { description: 'Wire onBack to your router.' })}
          actions={<Button onClick={openEditor}>Edit</Button>}
        />

        <Card padding="lg">
          <DescriptionList>
            <DescriptionItem label="Name" value={customer.name} />
            <DescriptionItem label="Email" value={customer.email} />
            <DescriptionItem label="Company" value={customer.company} />
            <DescriptionItem label="Notes" value={customer.notes} />
            <DescriptionItem label="Status">
              <Badge variant="success">Active</Badge>
            </DescriptionItem>
          </DescriptionList>
        </Card>
      </div>

      <Drawer
        {...guard.surfaceProps}
        title="Edit customer"
        description="Changes apply after you save."
        size="lg"
      >
        <Form onSubmit={save}>
          <FormField name="name" errorMessage={nameError}>
            <FormLabel required>Name</FormLabel>
            <FormControl>
              <Input
                value={draft.name}
                error={Boolean(nameError)}
                onChange={(e) => {
                  setDraft({ ...draft, name: e.target.value })
                  setNameError(undefined)
                }}
              />
            </FormControl>
            <FormMessage />
          </FormField>

          <FormField name="email">
            <FormLabel required>Email</FormLabel>
            <FormControl>
              <Input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              />
            </FormControl>
          </FormField>

          <FormField name="company">
            <FormLabel>Company</FormLabel>
            <FormControl>
              <Input
                value={draft.company}
                onChange={(e) => setDraft({ ...draft, company: e.target.value })}
              />
            </FormControl>
          </FormField>

          <FormField name="notes">
            <FormLabel optional>Notes</FormLabel>
            <FormControl>
              <Textarea
                rows={4}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              />
            </FormControl>
          </FormField>

          <FormActions>
            <Button type="button" variant="outline" onClick={guard.requestClose}>
              Cancel
            </Button>
            <Button type="submit">Save changes</Button>
          </FormActions>
        </Form>
      </Drawer>

      <ConfirmDialog
        {...guard.confirmationProps}
        variant="warning"
        title="Discard changes?"
        description="You have unsaved edits. Closing the editor will lose them."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
      />

      <ToastContainer />
    </div>
  )
}
`;function o(t){const r={code:"code",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...a(),...t.components};return e.jsxs(e.Fragment,{children:[e.jsx(n,{of:d}),`
`,e.jsx(r.h1,{id:"recipe-detail--drawer-edit",children:"Recipe: Detail + Drawer Edit"}),`
`,e.jsx(r.p,{children:`A record's detail page with in-place editing: the read view stays on screen
while a drawer slides in with the edit form. Closing the drawer with unsaved
changes triggers a confirmation, and a successful save lands as a toast.`}),`
`,e.jsxs(r.p,{children:[e.jsx(r.strong,{children:"Composition"})," — ",e.jsx(r.code,{children:"PageHeader"})," (",e.jsx(r.code,{children:"onBack"})," + Edit action) → ",e.jsx(r.code,{children:"Card"}),` +
`,e.jsx(r.code,{children:"DescriptionList"})," for the read view → ",e.jsx(r.code,{children:"Drawer"})," holding the ",e.jsx(r.code,{children:"Form"}),` family →
`,e.jsx(r.code,{children:"ConfirmDialog"})," as the dirty guard → ",e.jsx(r.code,{children:"toast.success"})," + ",e.jsx(r.code,{children:"ToastContainer"}),"."]}),`
`,e.jsx(r.p,{children:e.jsx(r.strong,{children:"Key decisions"})}),`
`,e.jsxs(r.ul,{children:[`
`,e.jsxs(r.li,{children:[e.jsx(r.strong,{children:"Drawer, not Modal"}),`: editing happens next to the detail view, so the user
keeps the record in sight for reference. Reach for `,e.jsx(r.code,{children:"Modal"}),` when the task
should interrupt and take over (confirmations, short one-shot forms).`]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.strong,{children:"One close gate"})," — spread ",e.jsx(r.code,{children:"guard.surfaceProps"}),` on the drawer, pass
`,e.jsx(r.code,{children:"guard.requestClose"})," to Cancel and spread ",e.jsx(r.code,{children:"guard.confirmationProps"}),` on
the confirmation. While confirmation is open, Escape dismisses that prompt
and leaves the draft intact. Pass the real saving flag as `,e.jsx(r.code,{children:"busy"}),"."]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.strong,{children:"Dirty means draft ≠ saved"}),": the form edits a separate ",e.jsx(r.code,{children:"draft"}),` object
seeded on open; comparing it to the saved record is the entire dirty check.
Discard simply throws the draft away — the read view was never touched.`]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"DescriptionList"}),"/",e.jsx(r.code,{children:"DescriptionItem"}),` renders the read view as label–value
rows for free; pass `,e.jsx(r.code,{children:"children"})," instead of ",e.jsx(r.code,{children:"value"}),` when a cell needs
markup (like the status `,e.jsx(r.code,{children:"Badge"}),")."]}),`
`,e.jsxs(r.li,{children:["Validation follows the library convention: ",e.jsx(r.code,{children:"FormField errorMessage"}),` +
`,e.jsx(r.code,{children:"FormMessage"})," for the text, ",e.jsx(r.code,{children:"error"})," on the ",e.jsx(r.code,{children:"Input"}),` for the red border, and
the error clears as the user types.`]}),`
`]}),`
`,e.jsx(i,{of:c,sourceState:"none"}),`
`,e.jsx(r.h2,{id:"full-source",children:"Full source"}),`
`,e.jsxs(r.p,{children:["Copy-paste and replace the mock record and ",e.jsx(r.code,{children:"save"})," with your API:"]}),`
`,e.jsx(s,{code:m,language:"tsx",dark:!0})]})}function re(t={}){const{wrapper:r}={...a(),...t.components};return r?e.jsx(r,{...t,children:e.jsx(o,{...t})}):o(t)}export{re as default};
