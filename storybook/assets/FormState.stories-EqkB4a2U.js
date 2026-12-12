import{j as e}from"./jsx-runtime-DgecpEhr.js";import{A as k}from"./AnimatedList-tkao_nwq.js";import{r as f}from"./iframe-DIm8VxNC.js";import{u as b}from"./index-i-KhjfF7.js";import{b as x,F as g,a as y,g as h,f as w}from"./Form-BMAyAWP0.js";import{I as S}from"./Input-CM3HrXiI.js";import{B as p}from"./Button-DG7sQ9jM.js";import{T as N}from"./Toggle-CiBBqxrB.js";import"./proxy-BSbNRJTS.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./field-a11y-DrfgzUAF.js";import"./Label-BjBrLIUC.js";import"./LocaleProvider-CoeovHnX.js";import"./focus-DYWBdD-A.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Bvuc0C3_.js";const{expect:v,userEvent:m,within:F,waitFor:j}=__STORYBOOK_MODULE_TEST__,$={title:"Forms/Form State"},d=()=>{const[n,a]=f.useState(""),t=b({initialValues:{profile:{name:""},alerts:!0},validate:({profile:r})=>r.name.trim()?{}:{"profile.name":"Enter a display name."}}),s=t.onSubmit(async(r,o)=>{if(await new Promise(i=>setTimeout(i,350)),!(o.aborted||t.getValues()!==r)){if(r.profile.name.trim().toLowerCase()==="admin")return{"profile.name":"This name is already taken."};a(r.profile.name),t.reset(r)}});return e.jsxs(x,{noValidate:!0,onSubmit:s,className:"bg-card mx-auto max-w-md rounded-xl border p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Team profile"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Try “admin” to see a server error, or save a different name."}),e.jsxs(g,{label:"Display name",required:!0,errorMessage:t.errors["profile.name"],children:[e.jsx(y,{children:e.jsx(S,{required:!0,...t.getInputProps("profile.name")})}),e.jsx(h,{})]}),e.jsx(N,{label:"Weekly updates",...t.getCheckboxProps("alerts")}),e.jsx("p",{role:"status",className:"text-sm",children:t.submitting?"Saving…":t.isDirty()?"Unsaved changes":n?"Saved "+n:"No changes"}),e.jsxs(w,{children:[e.jsx(p,{type:"button",variant:"outline",onClick:()=>t.reset(),children:"Reset"}),e.jsx(p,{type:"submit",disabled:t.submitting,children:"Save"})]})]})},u=d.bind({});u.play=async({canvasElement:n})=>{const a=F(n),t=a.getByRole("textbox"),s=a.getByRole("button",{name:"Save"});await m.click(s),await j(()=>v(t).toHaveFocus()),await v(t).toHaveAccessibleDescription("Enter a display name."),await m.type(t,"admin"),await m.click(s),await a.findByText("This name is already taken."),await m.clear(t),await m.type(t,"Ada"),await m.click(s),await a.findByText("Saved Ada")};const c=()=>{const[n,a]=f.useState(2),[t,s]=f.useState(""),r=b({initialValues:{members:[{id:1,name:"Ada"}]},mode:"uncontrolled",validateOnBlur:!0,validateDebounce:200,validate:({members:o})=>Object.fromEntries(o.flatMap(({name:i},l)=>i.trim()?[]:[[`members.${l}.name`,"Enter a name."]])),transformValues:({members:o})=>o.map(({name:i})=>i.trim()).join(", ")});return e.jsxs(x,{noValidate:!0,className:"bg-card mx-auto max-w-lg rounded-xl border p-6",onSubmit:r.onSubmit(o=>{s(o)}),children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Reviewers"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Add a reviewer, then save to check all names."}),e.jsx(k,{items:r.values.members,getKey:o=>o.id,className:"space-y-4",children:(o,i)=>{const l=`members.${i}.name`;return e.jsxs("div",{className:"flex items-start gap-3",children:[e.jsxs(g,{label:"Reviewer "+(i+1),required:!0,errorMessage:r.errors[l],children:[e.jsx(y,{children:e.jsx(S,{required:!0,...r.getInputProps(l)},r.key(l))}),e.jsx(h,{})]}),r.values.members.length>1&&e.jsx(p,{type:"button",variant:"outline","aria-label":"Remove reviewer "+(i+1),onClick:()=>r.removeListItem("members",i),children:"Remove"})]})}}),e.jsxs(w,{children:[e.jsx(p,{type:"button",variant:"outline",onClick:()=>{r.insertListItem("members",{id:n,name:""}),a(n+1)},children:"Add reviewer"}),e.jsx(p,{type:"submit",children:"Save reviewers"})]}),e.jsx("p",{role:"status",children:t&&"Saved "+t})]})};c.play=async({canvasElement:n})=>{const a=F(n);await m.click(a.getByRole("button",{name:"Add reviewer"}));const t=a.getAllByRole("textbox")[1],s=a.getByRole("button",{name:"Save reviewers"});await m.click(s),await j(()=>v(t).toHaveFocus()),await v(t).toHaveAccessibleDescription("Enter a name."),await m.type(t,"Lin"),await m.click(s),await a.findByText("Saved Ada, Lin")};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => {
  const [saved, setSaved] = useState('');
  const form = useForm({
    initialValues: {
      profile: {
        name: ''
      },
      alerts: true
    },
    validate: ({
      profile
    }) => !profile.name.trim() ? {
      'profile.name': 'Enter a display name.'
    } : {}
  });
  const submit = form.onSubmit(async (values, signal) => {
    await new Promise(resolve => setTimeout(resolve, 350));
    if (signal.aborted || form.getValues() !== values) return;
    if (values.profile.name.trim().toLowerCase() === 'admin') return {
      'profile.name': 'This name is already taken.'
    };
    setSaved(values.profile.name);
    form.reset(values);
  });
  return <Form noValidate onSubmit={submit} className="bg-card mx-auto max-w-md rounded-xl border p-6">
      <h2 className="text-lg font-semibold">Team profile</h2>
      <p className="text-muted-foreground text-sm">
        Try “admin” to see a server error, or save a different name.
      </p>
      <FormField label="Display name" required errorMessage={form.errors['profile.name']}>
        <FormControl>
          <Input required {...form.getInputProps('profile.name')} />
        </FormControl>
        <FormMessage />
      </FormField>
      <Switch label="Weekly updates" {...form.getCheckboxProps('alerts')} />
      <p role="status" className="text-sm">
        {form.submitting ? 'Saving…' : form.isDirty() ? 'Unsaved changes' : saved ? 'Saved ' + saved : 'No changes'}
      </p>
      <FormActions>
        <Button type="button" variant="outline" onClick={() => form.reset()}>
          Reset
        </Button>
        <Button type="submit" disabled={form.submitting}>
          Save
        </Button>
      </FormActions>
    </Form>;
}`,...d.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`() => {
  const [saved, setSaved] = useState('');
  const form = useForm({
    initialValues: {
      profile: {
        name: ''
      },
      alerts: true
    },
    validate: ({
      profile
    }) => !profile.name.trim() ? {
      'profile.name': 'Enter a display name.'
    } : {}
  });
  const submit = form.onSubmit(async (values, signal) => {
    await new Promise(resolve => setTimeout(resolve, 350));
    if (signal.aborted || form.getValues() !== values) return;
    if (values.profile.name.trim().toLowerCase() === 'admin') return {
      'profile.name': 'This name is already taken.'
    };
    setSaved(values.profile.name);
    form.reset(values);
  });
  return <Form noValidate onSubmit={submit} className="bg-card mx-auto max-w-md rounded-xl border p-6">
      <h2 className="text-lg font-semibold">Team profile</h2>
      <p className="text-muted-foreground text-sm">
        Try “admin” to see a server error, or save a different name.
      </p>
      <FormField label="Display name" required errorMessage={form.errors['profile.name']}>
        <FormControl>
          <Input required {...form.getInputProps('profile.name')} />
        </FormControl>
        <FormMessage />
      </FormField>
      <Switch label="Weekly updates" {...form.getCheckboxProps('alerts')} />
      <p role="status" className="text-sm">
        {form.submitting ? 'Saving…' : form.isDirty() ? 'Unsaved changes' : saved ? 'Saved ' + saved : 'No changes'}
      </p>
      <FormActions>
        <Button type="button" variant="outline" onClick={() => form.reset()}>
          Reset
        </Button>
        <Button type="submit" disabled={form.submitting}>
          Save
        </Button>
      </FormActions>
    </Form>;
}`,...u.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`() => {
  const [next, setNext] = useState(2);
  const [saved, setSaved] = useState('');
  const form = useForm({
    initialValues: {
      members: [{
        id: 1,
        name: 'Ada'
      }]
    },
    mode: 'uncontrolled',
    validateOnBlur: true,
    validateDebounce: 200,
    validate: ({
      members
    }) => Object.fromEntries(members.flatMap(({
      name
    }, index) => name.trim() ? [] : [[\`members.\${index}.name\`, 'Enter a name.']])),
    transformValues: ({
      members
    }) => members.map(({
      name
    }) => name.trim()).join(', ')
  });
  return <Form noValidate className="bg-card mx-auto max-w-lg rounded-xl border p-6" onSubmit={form.onSubmit(names => {
    setSaved(names);
  })}>
      <h2 className="text-lg font-semibold">Reviewers</h2>
      <p className="text-muted-foreground text-sm">Add a reviewer, then save to check all names.</p>
      <AnimatedList items={form.values.members} getKey={row => row.id} className="space-y-4">
        {(_, index) => {
        const path = \`members.\${index}.name\` as const;
        return <div className="flex items-start gap-3">
              <FormField label={'Reviewer ' + (index + 1)} required errorMessage={form.errors[path]}>
                <FormControl>
                  <Input key={form.key(path)} required {...form.getInputProps(path)} />
                </FormControl>
                <FormMessage />
              </FormField>
              {form.values.members.length > 1 && <Button type="button" variant="outline" aria-label={'Remove reviewer ' + (index + 1)} onClick={() => form.removeListItem('members', index)}>
                  Remove
                </Button>}
            </div>;
      }}
      </AnimatedList>
      <FormActions>
        <Button type="button" variant="outline" onClick={() => {
        form.insertListItem('members', {
          id: next,
          name: ''
        });
        setNext(next + 1);
      }}>
          Add reviewer
        </Button>
        <Button type="submit">Save reviewers</Button>
      </FormActions>
      <p role="status">{saved && 'Saved ' + saved}</p>
    </Form>;
}`,...c.parameters?.docs?.source}}};const K=["EditProfile","Validation","AnimatedMembers"];export{c as AnimatedMembers,d as EditProfile,u as Validation,K as __namedExportsOrder,$ as default};
