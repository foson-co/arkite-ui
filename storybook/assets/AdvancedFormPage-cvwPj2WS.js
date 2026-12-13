import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as a,M as s,C as n,S as i}from"./blocks-CCs1sD02.js";import{S as m,D as c}from"./AdvancedFormPage.stories-Bp5hrD43.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";import"./index-BCi2Eb_H.js";import"./wizard-DSZKHYf-.js";import"./PageHeader-CUOltWJH.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./focus-CTs3iFPq.js";import"./admin-layout-context-Cw3wSx2m.js";import"./LocaleProvider-DH0RxYug.js";import"./Button-B6F2axdk.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./Form-DdUNjzbB.js";import"./field-a11y-l0mwovqb.js";import"./Label-Zfk529Vd.js";import"./Input-DCBFMZKm.js";import"./Toggle-BYqJqilW.js";const l=`import { useState, useRef, useEffect } from 'react'
import { useForm } from '@arkite-ui/form'
import { useFormSteps } from '@arkite-ui/form/wizard'
import {
  Button,
  Form,
  FormActions,
  FormControl,
  FormField,
  FormMessage,
  Input,
  PageHeader,
  Switch,
} from '../../index'

const INITIAL = { name: '', approval: true, reviewer: '', confirm: '' }

export function AdvancedFormPage() {
  const [version, reset] = useState(0)
  return <ProjectDraft key={version} restart={() => reset((n) => n + 1)} />
}

function ProjectDraft({ restart }: { restart: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [focus, setFocus] = useState<string>()
  const [saved, setSaved] = useState('')
  const [failOnce, setFailOnce] = useState(false)
  const form = useForm({
    initialValues: INITIAL,
    transformValues: (v) => ({
      name: v.name.trim(),
      reviewer: v.approval ? v.reviewer.trim() : undefined,
    }),
  })
  const steps = useFormSteps(form, [
    {
      id: 'Project',
      fields: ['name', 'approval'],
      validate: async (v, signal) => {
        const name = v.name.trim()
        if (!name) return { name: 'Enter a project name.' }
        await new Promise((resolve) => setTimeout(resolve, 250))
        if (signal.aborted) return {}
        return name.toLowerCase() === 'atlas' ? { name: 'Atlas is already taken.' } : {}
      },
    },
    {
      id: 'Approval',
      when: (v) => v.approval,
      fields: ['reviewer', 'confirm'],
      validate: (v) => ({
        reviewer: !v.reviewer.trim() ? 'Enter a reviewer.' : undefined,
        confirm: v.reviewer.trim() !== v.confirm.trim() ? 'Reviewers must match.' : undefined,
      }),
    },
    { id: 'Review', fields: [] },
  ])
  useEffect(() => {
    if (!focus) return
    root.current?.querySelector<HTMLInputElement>('input[name="' + focus + '"]')?.focus()
    setFocus(undefined)
  }, [focus])
  const save = form.onSubmit(
    async (payload, signal) => {
      await new Promise((resolve) => setTimeout(resolve, 400))
      if (signal.aborted) return
      if (payload.name.toLowerCase() === 'nova')
        return { name: 'Nova was reserved during review. Choose another name.' }
      if (failOnce) {
        setFailOnce(false)
        return { $form: 'Could not save. Try again.' }
      }
      setSaved(payload.name)
    },
    (errors) => setFocus(steps.revealError(errors))
  )
  const busy = steps.checking || form.submitting
  const values = form.getTransformedValues()
  return (
    <main data-ark-touch="" className="ark-touch-page bg-background min-h-screen p-4 sm:p-8">
      <div ref={root} className="mx-auto max-w-xl space-y-5">
        <PageHeader
          title="Create a project"
          description="Set up a workspace and choose who reviews it."
        />
        {saved ? (
          <div className="space-y-4">
            <p role="status" className="break-words">
              Created {saved}
            </p>
            <Button onClick={restart}>Create another project</Button>
          </div>
        ) : (
          <Form
            noValidate
            className="bg-card space-y-5 rounded-xl border p-4 sm:p-6"
            onSubmit={async (event) => {
              event.preventDefault()
              if (!busy && (await steps.next())) await save()
            }}
          >
            <ol className="flex flex-wrap gap-3 text-sm">
              {steps.steps.map((step, i) => (
                <li
                  key={step.id}
                  aria-current={i === steps.index ? 'step' : undefined}
                  className="text-muted-foreground aria-current:text-foreground aria-current:font-semibold"
                >
                  {i + 1}. {step.id}
                </li>
              ))}
            </ol>
            <h2 className="text-lg font-semibold" aria-live="polite">
              {steps.current.id}
            </h2>
            {steps.index === 0 && (
              <>
                <FormField label="Project name" errorMessage={form.errors.name}>
                  <FormControl>
                    <Input {...form.getInputProps('name')} />
                  </FormControl>
                  <FormMessage />
                </FormField>
                <p className="text-muted-foreground text-sm">
                  Try Atlas for an immediate conflict or Nova for a conflict on save.
                </p>
                <Switch label="Require approval" {...form.getCheckboxProps('approval')} />
              </>
            )}
            {steps.current.id === 'Approval' &&
              (['reviewer', 'confirm'] as const).map((key) => (
                <FormField
                  key={key}
                  label={key === 'reviewer' ? 'Reviewer' : 'Confirm reviewer'}
                  errorMessage={form.errors[key]}
                >
                  <FormControl>
                    <Input {...form.getInputProps(key)} />
                  </FormControl>
                  <FormMessage />
                </FormField>
              ))}
            {steps.last && (
              <>
                <p className="break-words">
                  {values.name} · {values.reviewer ?? 'No approval needed'}
                </p>
                <Switch
                  label="Simulate one failed save"
                  disabled={busy}
                  checked={failOnce}
                  onChange={(e) => setFailOnce(e.target.checked)}
                />
              </>
            )}
            {form.errors.$form && <p role="alert">{form.errors.$form}</p>}
            <FormActions className="ark-touch-actions flex-wrap">
              {steps.index > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    form.cancelSubmit()
                    steps.back()
                  }}
                >
                  Back
                </Button>
              )}
              <Button type="submit" pending={busy}>
                {steps.last ? 'Save project' : 'Continue'}
              </Button>
            </FormActions>
          </Form>
        )}
      </div>
    </main>
  )
}
`;function o(t){const r={code:"code",h1:"h1",h2:"h2",p:"p",...a(),...t.components};return e.jsxs(e.Fragment,{children:[e.jsx(s,{of:m}),`
`,e.jsx(r.h1,{id:"advanced-form-page",children:"Advanced Form Page"}),`
`,e.jsx(r.p,{children:"Create a project with conditional approval and recover from a name conflict on save."}),`
`,e.jsx(r.p,{children:"Enter Nova and use Sam for both reviewer fields. Save to return focus to the conflicting name. Rename it and continue. Both reviewer fields should still contain Sam."}),`
`,e.jsx(r.p,{children:"Enter Atlas to trigger the mock availability check. Turn approval off to skip both reviewer fields. Back cancels pending work. On review, simulate a failed save and retry without losing edits. Replace the timers with requests using the supplied abort signal. Enforce uniqueness and approval rules on the server."}),`
`,e.jsxs(r.p,{children:["Use matching workspace packages with Core. Install ",e.jsx(r.code,{children:"@arkite-ui/form"}),"."]}),`
`,e.jsxs(r.p,{children:["Run ",e.jsx(r.code,{children:"npx arkite-ui add advanced-form-page"})," using the matching workspace CLI."]}),`
`,e.jsx(n,{of:c,sourceState:"none"}),`
`,e.jsx(r.h2,{id:"full-source",children:"Full source"}),`
`,e.jsx(i,{code:l,language:"tsx",dark:!0})]})}function O(t={}){const{wrapper:r}={...a(),...t.components};return r?e.jsx(r,{...t,children:e.jsx(o,{...t})}):o(t)}export{O as default};
