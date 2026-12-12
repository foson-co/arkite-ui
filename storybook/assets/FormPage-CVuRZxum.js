import{j as e}from"./jsx-runtime-reCDfXhB.js";import{u as n,M as i,C as s,S as a}from"./blocks-C4F7G5cL.js";import{S as l,D as c}from"./FormPage.stories-D2_GkqU2.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./index-haOIzeXM.js";import"./PageHeader-BMyuNopB.js";import"./chunk-2WL6PED4-Dn-PsO1I.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-DjlR6CF-.js";import"./focus-DYWBdD-A.js";import"./admin-layout-context-DvCtSlCI.js";import"./LocaleProvider-Be5HqNGs.js";import"./Form-Bj0YqLkv.js";import"./field-a11y-DrfgzUAF.js";import"./Label-CWdpgAGu.js";import"./Input-BRpyaLnu.js";import"./Select-D9eTEIsA.js";import"./chevron-down-CwtZdPi2.js";import"./createLucideIcon-BGfx4dns.js";import"./Textarea-DrXNSGXY.js";import"./Toggle-BAwNVlQl.js";import"./Button-fb555DDo.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BbdQ2M8w.js";import"./Toast-C02PWurY.js";import"./toast-api-BBq-Sx_H.js";import"./info-DIiuWV6z.js";import"./triangle-alert-BcFEGuUE.js";import"./circle-alert-Dy2uVQJX.js";import"./loader-circle-BRE1_goH.js";import"./x-Dbkrp82y.js";const d=`import { useState, type FormEvent } from 'react'
import {
  Button,
  Form,
  FormActions,
  FormControl,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
  FormSection,
  Input,
  PageHeader,
  Select,
  Switch,
  Textarea,
  ToastContainer,
  toast,
} from '../../index'

interface ProjectDraft {
  name: string
  region: string
  description: string
  deployAlerts: boolean
}

const EMPTY_DRAFT: ProjectDraft = {
  name: '',
  region: '',
  description: '',
  deployAlerts: true,
}

const REGIONS = [
  { value: 'ap-northeast', label: 'Asia Pacific (Tokyo)' },
  { value: 'ap-east', label: 'Asia Pacific (Taipei)' },
  { value: 'eu-central', label: 'Europe (Frankfurt)' },
  { value: 'us-west', label: 'US West (Oregon)' },
]

type FieldErrors = Partial<Record<'name' | 'region', string>>

function validate(draft: ProjectDraft): FieldErrors {
  const errors: FieldErrors = {}
  if (!draft.name.trim()) {
    errors.name = 'Project name is required.'
  } else if (draft.name.trim().length < 3) {
    errors.name = 'Project name needs at least 3 characters.'
  }
  if (!draft.region) {
    errors.region = 'Choose the region the project deploys to.'
  }
  return errors
}

/**
 * Recipe: a complete create/edit form page.
 *
 * Composition: PageHeader → Form → FormSection → FormField (FormLabel +
 * FormControl + FormDescription + FormMessage) → FormActions. The Form
 * family is layout-only: values, validation, and submission live in page
 * state, so swapping useState for react-hook-form later changes nothing
 * in the markup. Validation runs on submit; a field's error clears as
 * soon as the user edits it; success fires a toast and resets the form.
 */
export function FormPage() {
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [errors, setErrors] = useState<FieldErrors>({})

  const edit = <K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
    // Editing a field dismisses its error until the next submit
    setErrors((prev) => (key in prev ? { ...prev, [key]: undefined } : prev))
  }

  const reset = () => {
    setDraft(EMPTY_DRAFT)
    setErrors({})
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(draft)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    toast.success('Project created', {
      description: \`"\${draft.name.trim()}" is ready to use.\`,
    })
    reset()
  }

  return (
    <div className="bg-background min-h-screen p-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <PageHeader
          title="New project"
          description="Projects group deployments, environments, and alerts."
        />

        <Form onSubmit={handleSubmit} noValidate>
          <FormSection title="General" description="How the project appears across the dashboard.">
            <FormField errorMessage={errors.name}>
              <FormLabel required>Project name</FormLabel>
              <FormControl>
                <Input
                  value={draft.name}
                  onChange={(e) => edit('name', e.target.value)}
                  error={Boolean(errors.name)}
                  placeholder="e.g. Aurora"
                  fullWidth
                />
              </FormControl>
              <FormDescription>Shown in the sidebar and on invoices.</FormDescription>
              <FormMessage />
            </FormField>

            <FormField errorMessage={errors.region}>
              <FormLabel required>Region</FormLabel>
              <FormControl>
                <Select
                  value={draft.region}
                  onChange={(e) => edit('region', e.target.value)}
                  error={Boolean(errors.region)}
                  placeholder="Select a region"
                  options={REGIONS}
                  fullWidth
                />
              </FormControl>
              <FormDescription>Cannot be changed after the first deployment.</FormDescription>
              <FormMessage />
            </FormField>

            <FormField>
              <FormLabel optional>Description</FormLabel>
              <FormControl>
                <Textarea
                  value={draft.description}
                  onChange={(e) => edit('description', e.target.value)}
                  placeholder="What does this project do?"
                />
              </FormControl>
            </FormField>
          </FormSection>

          <FormSection title="Notifications">
            <FormField>
              <Switch
                label="Deploy alerts"
                description="Email the team when a deployment finishes or fails."
                checked={draft.deployAlerts}
                onChange={(e) => edit('deployAlerts', e.target.checked)}
              />
            </FormField>
          </FormSection>

          <FormActions>
            <Button type="button" variant="outline" onClick={reset}>
              Reset
            </Button>
            <Button type="submit">Create project</Button>
          </FormActions>
        </Form>
      </div>

      <ToastContainer />
    </div>
  )
}
`;function t(o){const r={code:"code",h1:"h1",h2:"h2",li:"li",p:"p",strong:"strong",ul:"ul",...n(),...o.components};return e.jsxs(e.Fragment,{children:[e.jsx(i,{of:l}),`
`,e.jsx(r.h1,{id:"recipe-form-page",children:"Recipe: Form Page"}),`
`,e.jsx(r.p,{children:`A complete create/edit page: grouped fields with labels, help text, and
validation messages; a guarded submit that validates, reports errors inline,
and confirms success with a toast before resetting the form.`}),`
`,e.jsxs(r.p,{children:[e.jsx(r.strong,{children:"Composition"})," — ",e.jsx(r.code,{children:"PageHeader"})," → ",e.jsx(r.code,{children:"Form"})," → ",e.jsx(r.code,{children:"FormSection"})," → ",e.jsx(r.code,{children:"FormField"}),`
(`,e.jsx(r.code,{children:"FormLabel"})," + ",e.jsx(r.code,{children:"FormControl"})," + ",e.jsx(r.code,{children:"FormDescription"})," + ",e.jsx(r.code,{children:"FormMessage"}),`) →
`,e.jsx(r.code,{children:"Input"})," / ",e.jsx(r.code,{children:"Select"})," / ",e.jsx(r.code,{children:"Textarea"})," / ",e.jsx(r.code,{children:"Switch"})," → ",e.jsx(r.code,{children:"FormActions"})," → ",e.jsx(r.code,{children:"toast"}),` +
`,e.jsx(r.code,{children:"ToastContainer"}),"."]}),`
`,e.jsx(r.p,{children:e.jsx(r.strong,{children:"Key decisions"})}),`
`,e.jsxs(r.ul,{children:[`
`,e.jsxs(r.li,{children:["The Form family is ",e.jsx(r.strong,{children:"layout-only"}),`: it wires ids, spacing, and error context
but owns no state. Values and validation live in the page (`,e.jsx(r.code,{children:"useState"}),` here),
so swapping in react-hook-form or TanStack Form later touches the handlers,
not the markup.`]}),`
`,e.jsxs(r.li,{children:["The error contract has two halves per field: ",e.jsx(r.code,{children:"FormField errorMessage"}),`
feeds the `,e.jsx(r.code,{children:"FormMessage"}),` text (and context), while the control's own
`,e.jsx(r.code,{children:"error"}),` boolean turns its border red. Drive both from the same state so
they can never disagree.`]}),`
`,e.jsx(r.li,{children:`Validation runs on submit — not on every keystroke — and a field's error
clears the moment the user edits it, so the form never nags ahead of intent.`}),`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"Switch"})," carries its own ",e.jsx(r.code,{children:"label"}),"/",e.jsx(r.code,{children:"description"}),`, so it skips
`,e.jsx(r.code,{children:"FormLabel"}),"/",e.jsx(r.code,{children:"FormControl"}),"; the label-to-input wiring is built in."]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"FormActions"}),` defaults to right alignment — the primary action sits at the
bottom-right reading endpoint, with the safe action (`,e.jsx(r.code,{children:"outline"}),") to its left."]}),`
`]}),`
`,e.jsx(s,{of:c,sourceState:"none"}),`
`,e.jsx(r.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(r.p,{children:"Copy-paste and replace the mock data with your API:"}),`
`,e.jsx(a,{code:d,language:"tsx",dark:!0})]})}function G(o={}){const{wrapper:r}={...n(),...o.components};return r?e.jsx(r,{...o,children:e.jsx(t,{...o})}):t(o)}export{G as default};
