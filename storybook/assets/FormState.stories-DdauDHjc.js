import{j as e}from"./jsx-runtime-DSKd13jk.js";import{A as P}from"./AnimatedList-BB-HSId3.js";import{r as g}from"./iframe-DctACU0w.js";import{u as y}from"./index-BCi2Eb_H.js";import{u as R}from"./wizard-DSZKHYf-.js";import{b as j,F as u,a as c,g as p,f as S}from"./Form-DdUNjzbB.js";import{I as v}from"./Input-DCBFMZKm.js";import{B as d}from"./Button-B6F2axdk.js";import{T as C}from"./Toggle-BYqJqilW.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./proxy-De4KiZg3.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./field-a11y-l0mwovqb.js";import"./Label-Zfk529Vd.js";import"./LocaleProvider-DH0RxYug.js";import"./theme-scope-Du1xxXKd.js";import"./focus-CTs3iFPq.js";import"./use-slot-styles-CVGEnyce.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const{expect:F,userEvent:l,within:N,waitFor:B}=__STORYBOOK_MODULE_TEST__,re={title:"Forms/Form State"},f=()=>{const[n,i]=g.useState(""),r=y({initialValues:{profile:{name:""},alerts:!0},validate:({profile:a})=>a.name.trim()?{}:{"profile.name":"Enter a display name."}}),o=r.onSubmit(async(a,t)=>{if(await new Promise(s=>setTimeout(s,350)),!(t.aborted||r.getValues()!==a)){if(a.profile.name.trim().toLowerCase()==="admin")return{"profile.name":"This name is already taken."};i(a.profile.name),r.reset(a)}});return e.jsxs(j,{noValidate:!0,onSubmit:o,className:"bg-card mx-auto max-w-md rounded-xl border p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Team profile"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Try “admin” to see a server error, or save a different name."}),e.jsxs(u,{label:"Display name",required:!0,errorMessage:r.errors["profile.name"],children:[e.jsx(c,{children:e.jsx(v,{required:!0,...r.getInputProps("profile.name")})}),e.jsx(p,{})]}),e.jsx(C,{label:"Weekly updates",...r.getCheckboxProps("alerts")}),e.jsx("p",{role:"status",className:"text-sm",children:r.submitting?"Saving…":r.isDirty()?"Unsaved changes":n?"Saved "+n:"No changes"}),e.jsxs(S,{children:[e.jsx(d,{type:"button",variant:"outline",onClick:()=>r.reset(),children:"Reset"}),e.jsx(d,{type:"submit",disabled:r.submitting,children:"Save"})]})]})},b=f.bind({});b.play=async({canvasElement:n})=>{const i=N(n),r=i.getByRole("textbox"),o=i.getByRole("button",{name:"Save"});await l.click(o),await B(()=>F(r).toHaveFocus()),await F(r).toHaveAccessibleDescription("Enter a display name."),await l.type(r,"admin"),await l.click(o),await i.findByText("This name is already taken."),await l.clear(r),await l.type(r,"Ada"),await l.click(o),await i.findByText("Saved Ada")};const x=()=>{const[n,i]=g.useState(2),[r,o]=g.useState(""),a=y({initialValues:{members:[{id:1,name:"Ada"}]},mode:"uncontrolled",validateOnBlur:!0,validateDebounce:200,validate:({members:t})=>Object.fromEntries(t.flatMap(({name:s},m)=>s.trim()?[]:[[`members.${m}.name`,"Enter a name."]])),transformValues:({members:t})=>t.map(({name:s})=>s.trim()).join(", ")});return e.jsxs(j,{noValidate:!0,className:"bg-card mx-auto max-w-lg rounded-xl border p-6",onSubmit:a.onSubmit(t=>{o(t)}),children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Reviewers"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Add a reviewer, then save to check all names."}),e.jsx(P,{items:a.values.members,getKey:t=>t.id,className:"space-y-4",children:(t,s)=>{const m=`members.${s}.name`;return e.jsxs("div",{className:"flex items-start gap-3",children:[e.jsxs(u,{label:"Reviewer "+(s+1),required:!0,errorMessage:a.errors[m],children:[e.jsx(c,{children:e.jsx(v,{required:!0,...a.getInputProps(m)},a.key(m))}),e.jsx(p,{})]}),a.values.members.length>1&&e.jsx(d,{type:"button",variant:"outline","aria-label":"Remove reviewer "+(s+1),onClick:()=>a.removeListItem("members",s),children:"Remove"})]})}}),e.jsxs(S,{children:[e.jsx(d,{type:"button",variant:"outline",onClick:()=>{a.insertListItem("members",{id:n,name:""}),i(n+1)},children:"Add reviewer"}),e.jsx(d,{type:"submit",children:"Save reviewers"})]}),e.jsx("p",{role:"status",children:r&&"Saved "+r})]})};x.play=async({canvasElement:n})=>{const i=N(n);await l.click(i.getByRole("button",{name:"Add reviewer"}));const r=i.getAllByRole("textbox")[1],o=i.getByRole("button",{name:"Save reviewers"});await l.click(o),await B(()=>F(r).toHaveFocus()),await F(r).toHaveAccessibleDescription("Enter a name."),await l.type(r,"Lin"),await l.click(o),await i.findByText("Saved Ada, Lin")};const h=()=>{const[n,i]=g.useState(""),r=y({initialValues:{team:"Platform",members:[{email:"ada@example.org"},{email:"taken@example.org"}]},validate:({team:a,members:t})=>{const s={};a.trim()||(s.team="Enter a team name.");const m=new Set;return t.forEach(({email:I},A)=>{const k=I.trim().toLowerCase();/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(k)?m.has(k)&&(s["members."+A+".email"]="Duplicate address."):s["members."+A+".email"]="Enter a valid address.",m.add(k)}),s}}),o=r.onSubmit(async(a,t)=>{if(i(""),await new Promise(m=>setTimeout(m,950)),t.aborted||a!==r.getValues())return;const s=a.members.findIndex(m=>m.email.trim().toLowerCase()==="taken@example.org");if(s>=0)return{["members."+s+".email"]:"Already a member. Use another address."};r.reset(a),i("Invitations saved")});return e.jsxs(j,{noValidate:!0,onSubmit:o,className:"bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Invite teammates"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"The demo server rejects taken@example.org. Cancel a save to keep editing."}),e.jsxs(u,{label:"Team",errorMessage:r.errors.team,children:[e.jsx(c,{children:e.jsx(v,{...r.getInputProps("team")})}),e.jsx(p,{})]}),r.values.members.map((a,t)=>{const s=`members.${t}.email`;return e.jsxs(u,{label:"Email "+(t+1),errorMessage:r.errors[s],children:[e.jsx(c,{children:e.jsx(v,{type:"email",...r.getInputProps(s)})}),e.jsx(p,{})]},s)}),e.jsx(d,{type:"button",variant:"outline",onClick:()=>r.insertListItem("members",{email:""}),children:"Add address"}),e.jsx("p",{role:"status",children:r.submitting?"Saving…":r.isDirty()?"Draft changed":n}),e.jsxs(S,{children:[r.submitting&&e.jsx(d,{type:"button",variant:"outline",onClick:r.cancelSubmit,children:"Cancel save"}),e.jsx(d,{type:"submit",disabled:r.submitting,children:"Send invitations"})]})]})},w=()=>{const[n,i]=g.useState(!1),r=y({initialValues:{name:"",needsApproval:!0,owner:"",confirm:""}}),o=R(r,[{id:"Project",fields:["name","needsApproval"],validate:t=>({name:t.name.trim()?void 0:"Enter a name."})},{id:"Approval",when:t=>t.needsApproval,fields:["owner","confirm"],validate:t=>({owner:t.owner.trim()?void 0:"Enter a reviewer.",confirm:t.owner.trim()!==t.confirm.trim()?"Reviewers must match.":void 0})},{id:"Review",fields:[]}]),a=r.values;return e.jsxs(j,{className:"bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-5",onSubmit:async t=>{t.preventDefault(),await o.next()&&i(!0)},children:[e.jsx("ol",{className:"flex flex-wrap gap-3 text-sm",children:o.steps.map((t,s)=>e.jsxs("li",{"aria-current":o.index===s?"step":void 0,className:"aria-current:font-semibold",children:[s+1,". ",t.id]},t.id))}),e.jsx("h2",{"aria-live":"polite",className:"text-lg font-semibold",children:n?"Project saved":o.current.id}),o.current.id==="Project"&&e.jsxs(e.Fragment,{children:[e.jsxs(u,{label:"Project name",errorMessage:r.errors.name,children:[e.jsx(c,{children:e.jsx(v,{...r.getInputProps("name")})}),e.jsx(p,{})]}),e.jsx(C,{label:"Require approval",...r.getCheckboxProps("needsApproval")})]}),o.current.id==="Approval"&&["owner","confirm"].map(t=>e.jsxs(u,{label:t==="owner"?"Reviewer":"Confirm reviewer",errorMessage:r.errors[t],children:[e.jsx(c,{children:e.jsx(v,{...r.getInputProps(t)})}),e.jsx(p,{})]},t)),o.last&&e.jsxs("p",{children:[a.name," · ",a.needsApproval?a.owner:"No approval needed"]}),e.jsxs(S,{children:[o.index>0&&e.jsx(d,{type:"button",variant:"outline",onClick:()=>{i(!1),o.back()},children:"Back"}),!n&&e.jsx(d,{disabled:o.checking,type:"submit",children:o.last?"Save project":"Continue"})]})]})};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`() => {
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
}`,...f.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => {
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
}`,...b.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`() => {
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
}`,...x.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`() => {
  const [result, setResult] = useState('');
  const form = useForm({
    initialValues: {
      team: 'Platform',
      members: [{
        email: 'ada@example.org'
      }, {
        email: 'taken@example.org'
      }]
    },
    validate: ({
      team,
      members
    }) => {
      const errors: Record<string, string> = {};
      if (!team.trim()) errors.team = 'Enter a team name.';
      const seen = new Set<string>();
      members.forEach(({
        email
      }, i) => {
        const key = email.trim().toLowerCase();
        if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(key)) errors['members.' + i + '.email'] = 'Enter a valid address.';else if (seen.has(key)) errors['members.' + i + '.email'] = 'Duplicate address.';
        seen.add(key);
      });
      return errors;
    }
  });
  const submit = form.onSubmit(async (values, signal) => {
    setResult('');
    await new Promise(resolve => setTimeout(resolve, 950));
    if (signal.aborted || values !== form.getValues()) return;
    const i = values.members.findIndex(m => m.email.trim().toLowerCase() === 'taken@example.org');
    if (i >= 0) return {
      ['members.' + i + '.email']: 'Already a member. Use another address.'
    };
    form.reset(values);
    setResult('Invitations saved');
  });
  return <Form noValidate onSubmit={submit} className="bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-6">
      <h2 className="text-lg font-semibold">Invite teammates</h2>
      <p className="text-muted-foreground text-sm">
        The demo server rejects taken@example.org. Cancel a save to keep editing.
      </p>
      <FormField label="Team" errorMessage={form.errors.team}>
        <FormControl>
          <Input {...form.getInputProps('team')} />
        </FormControl>
        <FormMessage />
      </FormField>
      {form.values.members.map((_, i) => {
      const path = \`members.\${i}.email\` as const;
      return <FormField key={path} label={'Email ' + (i + 1)} errorMessage={form.errors[path]}>
            <FormControl>
              <Input type="email" {...form.getInputProps(path)} />
            </FormControl>
            <FormMessage />
          </FormField>;
    })}
      <Button type="button" variant="outline" onClick={() => form.insertListItem('members', {
      email: ''
    })}>
        Add address
      </Button>
      <p role="status">{form.submitting ? 'Saving…' : form.isDirty() ? 'Draft changed' : result}</p>
      <FormActions>
        {form.submitting && <Button type="button" variant="outline" onClick={form.cancelSubmit}>
            Cancel save
          </Button>}
        <Button type="submit" disabled={form.submitting}>
          Send invitations
        </Button>
      </FormActions>
    </Form>;
}`,...h.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`() => {
  const [done, finish] = useState(false);
  const form = useForm({
    initialValues: {
      name: '',
      needsApproval: true,
      owner: '',
      confirm: ''
    }
  });
  const wizard = useFormSteps(form, [{
    id: 'Project',
    fields: ['name', 'needsApproval'],
    validate: v => ({
      name: v.name.trim() ? undefined : 'Enter a name.'
    })
  }, {
    id: 'Approval',
    when: v => v.needsApproval,
    fields: ['owner', 'confirm'],
    validate: v => ({
      owner: !v.owner.trim() ? 'Enter a reviewer.' : undefined,
      confirm: v.owner.trim() !== v.confirm.trim() ? 'Reviewers must match.' : undefined
    })
  }, {
    id: 'Review',
    fields: []
  }]);
  const v = form.values;
  return <Form className="bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-5" onSubmit={async event => {
    event.preventDefault();
    if (await wizard.next()) finish(true);
  }}>
      <ol className="flex flex-wrap gap-3 text-sm">
        {wizard.steps.map((s, i) => <li key={s.id} aria-current={wizard.index === i ? 'step' : undefined} className="aria-current:font-semibold">
            {i + 1}. {s.id}
          </li>)}
      </ol>
      <h2 aria-live="polite" className="text-lg font-semibold">
        {done ? 'Project saved' : wizard.current.id}
      </h2>
      {wizard.current.id === 'Project' && <>
          <FormField label="Project name" errorMessage={form.errors.name}>
            <FormControl>
              <Input {...form.getInputProps('name')} />
            </FormControl>
            <FormMessage />
          </FormField>
          <Switch label="Require approval" {...form.getCheckboxProps('needsApproval')} />
        </>}
      {wizard.current.id === 'Approval' && (['owner', 'confirm'] as const).map(path => <FormField key={path} label={path === 'owner' ? 'Reviewer' : 'Confirm reviewer'} errorMessage={form.errors[path]}>
            <FormControl>
              <Input {...form.getInputProps(path)} />
            </FormControl>
            <FormMessage />
          </FormField>)}
      {wizard.last && <p>
          {v.name} · {v.needsApproval ? v.owner : 'No approval needed'}
        </p>}
      <FormActions>
        {wizard.index > 0 && <Button type="button" variant="outline" onClick={() => {
        finish(false);
        wizard.back();
      }}>
            Back
          </Button>}
        {!done && <Button disabled={wizard.checking} type="submit">
            {wizard.last ? 'Save project' : 'Continue'}
          </Button>}
      </FormActions>
    </Form>;
}`,...w.parameters?.docs?.source}}};const te=["EditProfile","Validation","AnimatedMembers","TeamInvitations","ApprovalSteps"];export{x as AnimatedMembers,w as ApprovalSteps,f as EditProfile,h as TeamInvitations,b as Validation,te as __namedExportsOrder,re as default};
