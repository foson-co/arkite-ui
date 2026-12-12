import{j as e}from"./jsx-runtime-DgecpEhr.js";import{u as i,M as t}from"./blocks-BDPsqiAB.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Dg5YT6hJ.js";import"./index-CJCXX_Jh.js";import"./index-C5e27e_H.js";function o(r){const n={a:"a",code:"code",h1:"h1",h2:"h2",li:"li",ol:"ol",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...i(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(t,{title:"Form Patterns"}),`
`,e.jsx(n.h1,{id:"form-patterns",children:"Form Patterns"}),`
`,e.jsxs(n.p,{children:["Arkite UI Core provides ",e.jsx(n.strong,{children:"layout-only"}),` form components. They handle structure, labels, error display,
and accessibility — but `,e.jsx(n.strong,{children:"do not own form state or validation"}),"."]}),`
`,e.jsxs(n.p,{children:["This design lets you use any form library: ",e.jsx(n.code,{children:"react-hook-form"}),", ",e.jsx(n.code,{children:"formik"}),", native ",e.jsx(n.code,{children:"useState"}),", or none at all."]}),`
`,e.jsx(n.h2,{id:"optional-arkite-form-state",children:"Optional Arkite form state"}),`
`,e.jsxs(n.p,{children:["The local ",e.jsx(n.code,{children:"@arkite-ui/form"})," preview works with React alone. Try ",e.jsx(n.a,{href:"?path=/story/forms-form-state--edit-profile",children:"Edit profile"})," or ",e.jsx(n.a,{href:"?path=/story/forms-form-state--validation",children:"Validation"}),". Keep your existing React Hook Form setup if it meets your needs."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { useForm } from '@arkite-ui/form'
import { Form, FormField, FormControl, FormMessage, Input, Button } from '@arkite-ui/core'

function Profile({ save }) {
  const form = useForm({
    initialValues: { profile: { name: '' } },
    validate: ({ profile }) =>
      profile.name.trim() ? {} : { 'profile.name': 'Enter a name.' },
  })
  return (
    <Form noValidate onSubmit={form.onSubmit(save)}>
      <FormField label="Name" errorMessage={form.errors['profile.name']}>
        <FormControl>
          <Input {...form.getInputProps('profile.name')} />
        </FormControl>
        <FormMessage />
      </FormField>
      <Button type="submit" disabled={form.submitting}>Save</Button>
    </Form>
  )
}
`})}),`
`,e.jsxs(n.p,{children:["Return a field error map from save for server-side validation. Map transport-specific errors in the application. Keep messages for unmatched paths visible in a summary. Use ",e.jsx(n.code,{children:"reset(record)"})," after loading another record or confirming a save."]}),`
`,e.jsx(n.h2,{id:"components",children:"Components"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Component"}),e.jsx(n.th,{children:"Purpose"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"Form"})}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"<form>"})," wrapper with ",e.jsx(n.code,{children:"disabled"})," context"]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"FormField"})}),e.jsxs(n.td,{children:["Single field container with ",e.jsx(n.code,{children:"name"}),", ",e.jsx(n.code,{children:"errorMessage"}),", context"]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"FormLabel"})}),e.jsxs(n.td,{children:["Connected ",e.jsx(n.code,{children:"<label>"})," with ",e.jsx(n.code,{children:"required"}),"/",e.jsx(n.code,{children:"optional"})," indicator"]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"FormControl"})}),e.jsx(n.td,{children:"Wrapper for the actual input element"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"FormDescription"})}),e.jsx(n.td,{children:"Help text below the input"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"FormMessage"})}),e.jsxs(n.td,{children:["Error message (reads from ",e.jsx(n.code,{children:"FormField"})," context)"]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"FormSection"})}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"<fieldset>"})," with title and description"]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"FormActions"})}),e.jsx(n.td,{children:"Button row with alignment options"})]})]})]}),`
`,e.jsx(n.h2,{id:"basic-usage",children:"Basic Usage"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Form, FormField, FormLabel, FormControl, FormMessage, FormActions } from '@arkite-ui/core'
import { Input, Button } from '@arkite-ui/core'

<Form onSubmit={handleSubmit}>
  <FormField name="email" errorMessage={errors.email}>
    <FormLabel required>Email</FormLabel>
    <FormControl>
      <Input type="email" error={!!errors.email} />
    </FormControl>
    <FormMessage />
  </FormField>

  <FormActions>
    <Button type="submit">Save</Button>
  </FormActions>
</Form>
`})}),`
`,e.jsx(n.h2,{id:"with-react-hook-form--zod",children:"With react-hook-form + zod"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Form, FormField, FormLabel, FormControl, FormMessage, FormActions } from '@arkite-ui/core'
import { Input, Button } from '@arkite-ui/core'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
})

type FormValues = z.infer<typeof schema>

function MyForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormValues) => {
    await api.save(data)
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <FormField name="name" errorMessage={errors.name?.message}>
        <FormLabel required>Name</FormLabel>
        <FormControl>
          <Input {...register('name')} error={!!errors.name} />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormField name="email" errorMessage={errors.email?.message}>
        <FormLabel required>Email</FormLabel>
        <FormControl>
          <Input {...register('email')} error={!!errors.email} />
        </FormControl>
        <FormMessage />
      </FormField>

      <FormActions>
        <Button type="submit" loading={isSubmitting}>Save</Button>
      </FormActions>
    </Form>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"dynamic-form-pattern",children:"Dynamic Form Pattern"}),`
`,e.jsxs(n.p,{children:[`When your form fields come from a database or API (e.g. custom fields, CRM field definitions),
use `,e.jsx(n.code,{children:"Form"})," + ",e.jsx(n.code,{children:"FormField"})," with a field config array. ",e.jsxs(n.strong,{children:["Do not build a separate ",e.jsx(n.code,{children:"DynamicForm"})," component"]}),` —
compose with existing primitives.`]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Form, FormField, FormLabel, FormControl, FormSection } from '@arkite-ui/core'
import { Input, Select, Textarea } from '@arkite-ui/core'

// Field definition from your API / database
interface FieldDefinition {
  key: string
  label: string
  type: 'text' | 'email' | 'number' | 'date' | 'select' | 'textarea'
  required?: boolean
  options?: { value: string; label: string }[]  // for select type
}

// Generic renderer — put this in your project's shared/ folder
function DynamicFields({
  fields,
  data,
  onChange,
  disabled,
}: {
  fields: FieldDefinition[]
  data: Record<string, any>
  onChange: (key: string, value: any) => void
  disabled?: boolean
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {fields.map((field) => (
        <FormField key={field.key} name={field.key}>
          <FormLabel required={field.required}>{field.label}</FormLabel>
          <FormControl>
            {field.type === 'select' ? (
              <Select
                options={field.options ?? []}
                value={data[field.key] ?? ''}
                onChange={(e) => onChange(field.key, e.target.value)}
                disabled={disabled}
                placeholder={\`Select \${field.label}...\`}
              />
            ) : field.type === 'textarea' ? (
              <Textarea
                value={data[field.key] ?? ''}
                onChange={(e) => onChange(field.key, e.target.value)}
                disabled={disabled}
              />
            ) : (
              <Input
                type={field.type}
                value={data[field.key] ?? ''}
                onChange={(e) => onChange(field.key, e.target.value)}
                disabled={disabled}
              />
            )}
          </FormControl>
        </FormField>
      ))}
    </div>
  )
}
`})}),`
`,e.jsx(n.p,{children:"Usage:"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`<Form onSubmit={handleSubmit}>
  <FormSection title="Basic Info">
    {/* Static fields */}
    <FormField name="name">...</FormField>
  </FormSection>

  <FormSection title="Custom Fields">
    {/* Dynamic fields from API */}
    <DynamicFields
      fields={fieldDefinitions}
      data={formData}
      onChange={(key, value) => setFormData(prev => ({ ...prev, [key]: value }))}
    />
  </FormSection>

  <FormActions>
    <Button type="submit">Save</Button>
  </FormActions>
</Form>
`})}),`
`,e.jsx(n.p,{children:"Key points:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:["Use ",e.jsx(n.code,{children:"Select"})," from ",e.jsx(n.code,{children:"@arkite-ui/core"})," instead of native ",e.jsx(n.code,{children:"<select>"})," — it supports ",e.jsx(n.code,{children:"options"})," array, placeholder, error state, and theming."]}),`
`,e.jsxs(n.li,{children:["The renderer lives in ",e.jsx(n.strong,{children:"your project"}),", not in ",e.jsx(n.code,{children:"@arkite-ui/core"}),"."]}),`
`,e.jsxs(n.li,{children:["Extend field types as needed (e.g. ",e.jsx(n.code,{children:"multi_select"})," → ",e.jsx(n.code,{children:"Combobox"}),", ",e.jsx(n.code,{children:"color"})," → ",e.jsx(n.code,{children:"ColorPicker"}),")."]}),`
`]}),`
`,e.jsx(n.h2,{id:"key-principles",children:"Key Principles"}),`
`,e.jsxs(n.ol,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Arkite UI owns layout, you own state."})," The library never calls ",e.jsx(n.code,{children:"useState"})," or manages form values."]}),`
`,e.jsxs(n.li,{children:[e.jsxs(n.strong,{children:["Pass ",e.jsx(n.code,{children:"error"})," to ",e.jsx(n.code,{children:"FormField"})]}),", not to the input. ",e.jsx(n.code,{children:"FormMessage"})," reads it from context automatically."]}),`
`,e.jsxs(n.li,{children:[e.jsxs(n.strong,{children:["Pass ",e.jsx(n.code,{children:"error"})," (boolean) to ",e.jsx(n.code,{children:"Input"})]})," for red border styling. This is separate from the message."]}),`
`,e.jsxs(n.li,{children:[e.jsxs(n.strong,{children:["Use ",e.jsx(n.code,{children:"FormSection"})]})," for multi-step or grouped forms — it renders a semantic ",e.jsx(n.code,{children:"<fieldset>"}),"."]}),`
`,e.jsxs(n.li,{children:[e.jsxs(n.strong,{children:["Use ",e.jsx(n.code,{children:'FormActions align="between"'})]})," for split layouts (e.g. Reset on left, Save on right)."]}),`
`]})]})}function x(r={}){const{wrapper:n}={...i(),...r.components};return n?e.jsx(n,{...r,children:e.jsx(o,{...r})}):o(r)}export{x as default};
