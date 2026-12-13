import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as r,M as a,C as i,S as s}from"./blocks-CCs1sD02.js";import{S as d,D as c}from"./IncidentResponse.stories-Dhbj3nNP.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./focus-CTs3iFPq.js";import"./admin-layout-context-Cw3wSx2m.js";import"./LocaleProvider-DH0RxYug.js";import"./Badge-BVp6gm-v.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./Card-DMTaMAkY.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-tJfgV-eJ.js";import"./field-a11y-l0mwovqb.js";import"./Form-DdUNjzbB.js";import"./Label-Zfk529Vd.js";import"./Textarea-B8oeYTQ8.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./Timeline-Dvtv9KgB.js";const m=`import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  FormControl,
  FormField,
  FormMessage,
  PageHeader,
  Textarea,
  Timeline,
} from '../../index'

const PHASES = ['Investigating', 'Monitoring', 'Resolved']
const ACTIONS = ['Start monitoring', 'Resolve incident', 'Reopen incident']

export function IncidentResponse() {
  const [phase, advance] = useState(0)
  const [note, edit] = useState('')
  const [error, fail] = useState('')
  const [history, record] = useState([
    { title: 'Investigating', description: 'Elevated latency detected on the checkout API.' },
  ])
  return (
    <main
      data-ark-touch=""
      className="ark-touch-page bg-background text-foreground min-h-screen p-4 sm:p-8"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader
          wrap
          title="Checkout latency"
          description="INC-2048 · Payments"
          badge={<Badge variant={phase === 2 ? 'success' : 'warning'}>{PHASES[phase]}</Badge>}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-semibold">Incident update</h2>
            <form
              noValidate
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                if (!note.trim()) {
                  fail('Add a handoff note before changing status.')
                  e.currentTarget.querySelector('textarea')?.focus()
                  return
                }
                const next = (phase + 1) % PHASES.length
                advance(next)
                record((prev) => [{ title: PHASES[next], description: note.trim() }, ...prev])
                edit('')
              }}
            >
              <FormField label="Handoff note" required errorMessage={error || undefined}>
                <FormControl>
                  <Textarea
                    value={note}
                    rows={4}
                    onChange={(e) => {
                      edit(e.target.value)
                      fail('')
                    }}
                    placeholder="What changed and who is following up?"
                  />
                </FormControl>
                <FormMessage />
              </FormField>
              <Button type="submit">{ACTIONS[phase]}</Button>
            </form>
            <p role="status" className="text-muted-foreground text-sm">
              {PHASES[phase]} · {history.length} updates
            </p>
          </Card>
          <Card className="min-w-0 space-y-4 [overflow-wrap:anywhere]">
            <h2 className="font-semibold">Activity log</h2>
            <Timeline items={history} />
          </Card>
        </div>
      </div>
    </main>
  )
}
`;function n(o){const t={code:"code",h1:"h1",h2:"h2",p:"p",...r(),...o.components};return e.jsxs(e.Fragment,{children:[e.jsx(a,{of:d}),`
`,e.jsx(t.h1,{id:"incident-response",children:"Incident Response"}),`
`,e.jsx(t.p,{children:"Record handoffs while monitoring, resolving and reopening an incident."}),`
`,e.jsx(t.p,{children:"Try submitting without a note. Add a note, start monitoring, then resolve and reopen the incident. The newest entry appears first. Replace local state with server-authorized transitions and a durable audit trail."}),`
`,e.jsxs(t.p,{children:["Run ",e.jsx(t.code,{children:"npx arkite-ui add incident-response"})," with matching workspace packages."]}),`
`,e.jsx(i,{of:c,sourceState:"none"}),`
`,e.jsx(t.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(s,{code:m,language:"tsx",dark:!0})]})}function _(o={}){const{wrapper:t}={...r(),...o.components};return t?e.jsx(t,{...o,children:e.jsx(n,{...o})}):n(o)}export{_ as default};
