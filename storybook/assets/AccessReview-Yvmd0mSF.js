import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as i,M as o,C as a,S as s}from"./blocks-CCs1sD02.js";import{S as c,D as l}from"./AccessReview.stories-DGCXydAQ.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./focus-CTs3iFPq.js";import"./admin-layout-context-Cw3wSx2m.js";import"./LocaleProvider-DH0RxYug.js";import"./Progress-Dip8C3wI.js";import"./Alert-BnrgknGD.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./circle-alert-CBa_ngBZ.js";import"./createLucideIcon-DD7P4Qyv.js";import"./triangle-alert-CBncPY6H.js";import"./info-BQ578g8T.js";import"./x-B08VmkAG.js";import"./SearchInput-DUlwQnIv.js";import"./use-form-reset-BeXFcDU7.js";import"./search-B-fKVmGl.js";import"./loader-circle-BKJFPFiu.js";import"./Card-DMTaMAkY.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-tJfgV-eJ.js";import"./field-a11y-l0mwovqb.js";import"./Checkbox-ByxKz9mS.js";import"./check-02WLFxo5.js";import"./EmptyState-DTc6I7ok.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./plus-C-qg2bzy.js";import"./ConfirmDialog-reKo5Tvi.js";import"./Modal-DDtnNXIP.js";import"./use-overlay-viewport-DUq5_fch.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./use-has-mounted-Bq1yuX_A.js";import"./use-is-client-CaZ78-3i.js";const m=`import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Progress,
  SearchInput,
} from '../../index'

const GRANTS = [
  { id: 'grant-0', name: 'Mira Chen', role: 'Billing administrator' },
  { id: 'grant-1', name: 'Sam Patel', role: 'Workspace owner' },
  { id: 'grant-2', name: 'Jo Rivera', role: 'Report editor' },
  { id: 'grant-3', name: 'Alex Lee', role: 'Billing analyst' },
]

export function AccessReview() {
  const [query, search] = useState('')
  const [selected, select] = useState<string[]>([])
  const [removed, revoke] = useState<string[]>([])
  const [open, confirm] = useState(false)
  const [notice, announce] = useState('')
  const pending = GRANTS.filter((g) => !removed.includes(g.id))
  const visible = pending.filter((g) =>
    (g.name + ' ' + g.role).toLowerCase().includes(query.trim().toLowerCase())
  )
  const summary = pending
    .filter((g) => selected.includes(g.id))
    .map((g) => g.name + ' (' + g.role + ')')
    .join(', ')
  return (
    <main
      data-ark-touch=""
      className="ark-touch-page bg-background text-foreground min-h-screen p-4 sm:p-8"
    >
      <div className="mx-auto max-w-2xl space-y-5">
        <PageHeader
          wrap
          title="Access review"
          description="Review elevated permissions in the Finance workspace."
        />
        <div className="space-y-2">
          <p className="text-sm">
            {pending.length} of {GRANTS.length} grants active
          </p>
          <Progress aria-label="Active grants" value={pending.length} max={GRANTS.length} />
        </div>
        <div role="status">
          {notice && (
            <Alert role="presentation" variant="success">
              {notice}
            </Alert>
          )}
        </div>
        <SearchInput
          aria-label="Find a grant"
          placeholder="Search name or role"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <fieldset className="space-y-3">
          <legend className="font-semibold">Active grants</legend>
          {visible.map(({ id, name, role }) => (
            <Card key={id} padding="sm">
              <Checkbox
                classNames={{
                  label: 'font-semibold break-words',
                  description: 'text-sm break-words',
                }}
                label={name}
                description={role}
                checked={selected.includes(id)}
                onChange={() =>
                  select((prev) =>
                    prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
                  )
                }
              />
            </Card>
          ))}
          {!visible.length && (
            <EmptyState
              headingLevel={2}
              title={pending.length ? 'No matching grants' : 'No active grants'}
              action={
                pending.length ? (
                  <Button variant="outline" onClick={() => search('')}>
                    Clear filter
                  </Button>
                ) : undefined
              }
            />
          )}
        </fieldset>
        <div className="bg-background flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <span aria-live="polite">
            {selected.length} selected ·{' '}
            {selected.filter((n) => !visible.some((g) => g.id === n)).length} hidden
          </span>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={!selected.length} onClick={() => select([])}>
              Clear selection
            </Button>
            <Button variant="destructive" disabled={!selected.length} onClick={() => confirm(true)}>
              Revoke access
            </Button>
          </div>
        </div>
        <ConfirmDialog
          open={open}
          onClose={() => confirm(false)}
          variant="destructive"
          title="Revoke selected grants?"
          description={summary}
          confirmLabel="Confirm revocation"
          cancelLabel="Cancel"
          onConfirm={() => {
            revoke((prev) => [...prev, ...selected])
            announce('Revoked access for ' + summary + '.')
            select([])
            confirm(false)
          }}
        />
      </div>
    </main>
  )
}
`;function n(r){const t={code:"code",h1:"h1",h2:"h2",p:"p",...i(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{of:c}),`
`,e.jsx(t.h1,{id:"access-review",children:"Access Review"}),`
`,e.jsx(t.p,{children:"Review privileged grants across filters and confirm a batch revocation."}),`
`,e.jsx(t.p,{children:"Select Mira, search for Jo, and check the hidden count. Select Jo and open Revoke access. Cancel, then confirm both names. Use server-issued grant IDs and recheck authorization on the server before applying changes."}),`
`,e.jsx(t.p,{children:"Checkbox uses the label and description slots for long names and role text. The native checkbox still owns selection and focus."}),`
`,e.jsxs(t.p,{children:["Run ",e.jsx(t.code,{children:"npx arkite-ui add access-review"})," with matching workspace packages."]}),`
`,e.jsx(a,{of:l,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(s,{code:m,language:"tsx",dark:!0})]})}function oe(r={}){const{wrapper:t}={...i(),...r.components};return t?e.jsx(t,{...r,children:e.jsx(n,{...r})}):n(r)}export{oe as default};
