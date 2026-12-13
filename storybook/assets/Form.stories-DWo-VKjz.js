import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as S}from"./iframe-DctACU0w.js";import{b as c,c as d,F as r,d as o,a,e as N,f as u,g as p}from"./Form-DdUNjzbB.js";import{I as n}from"./Input-DCBFMZKm.js";import{S as q}from"./Select-C0nPDv3f.js";import{B as m}from"./Button-B6F2axdk.js";import{C as w}from"./Checkbox-ByxKz9mS.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./field-a11y-l0mwovqb.js";import"./Label-Zfk529Vd.js";import"./LocaleProvider-DH0RxYug.js";import"./theme-scope-Du1xxXKd.js";import"./focus-CTs3iFPq.js";import"./chevron-down-DJuhRBXB.js";import"./createLucideIcon-DD7P4Qyv.js";import"./use-slot-styles-CVGEnyce.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./check-02WLFxo5.js";const X={title:"Form/Form",component:c,parameters:{layout:"padded"}},x=()=>e.jsxs(c,{className:"w-96 max-w-[calc(100vw-2rem)]",children:[e.jsxs(d,{title:"Profile",description:"Update your personal information",children:[e.jsxs(r,{name:"name",children:[e.jsx(o,{required:!0,children:"Full Name"}),e.jsx(a,{children:e.jsx(n,{placeholder:"John Doe"})})]}),e.jsxs(r,{name:"email",children:[e.jsx(o,{required:!0,children:"Email"}),e.jsx(a,{children:e.jsx(n,{type:"email",placeholder:"john@example.com"})}),e.jsx(N,{children:"We'll never share your email."})]}),e.jsxs(r,{name:"role",children:[e.jsx(o,{children:"Role"}),e.jsx(a,{children:e.jsx(q,{options:[{value:"admin",label:"Admin"},{value:"editor",label:"Editor"},{value:"viewer",label:"Viewer"}],placeholder:"Select role..."})})]})]}),e.jsxs(u,{children:[e.jsx(m,{variant:"outline",children:"Cancel"}),e.jsx(m,{variant:"primary",children:"Save"})]})]}),j=()=>e.jsxs(c,{className:"w-96 max-w-[calc(100vw-2rem)]",children:[e.jsxs(r,{name:"email",errorMessage:"Invalid email address",children:[e.jsx(o,{required:!0,children:"Email"}),e.jsx(a,{children:e.jsx(n,{type:"email",placeholder:"john@example.com",error:!0})}),e.jsx(p,{})]}),e.jsxs(r,{name:"password",errorMessage:"Password must be at least 8 characters",children:[e.jsx(o,{required:!0,children:"Password"}),e.jsx(a,{children:e.jsx(n,{type:"password",error:!0})}),e.jsx(p,{})]})]}),b=()=>e.jsxs(c,{className:"w-96 max-w-[calc(100vw-2rem)]",disabled:!0,children:[e.jsxs(r,{name:"name",children:[e.jsx(o,{children:"Full Name"}),e.jsx(a,{children:e.jsx(n,{placeholder:"John Doe",value:"Alice Chen",disabled:!0})})]}),e.jsxs(r,{name:"email",children:[e.jsx(o,{children:"Email"}),e.jsx(a,{children:e.jsx(n,{type:"email",value:"alice@example.com",disabled:!0})})]}),e.jsx(u,{children:e.jsx(m,{variant:"primary",disabled:!0,children:"Save"})})]}),D=()=>{const[i,h]=S.useState(!1),s=F=>{F.preventDefault(),h(!0),setTimeout(()=>h(!1),2e3)};return e.jsxs(c,{className:"w-96 max-w-[calc(100vw-2rem)]",onSubmit:s,children:[e.jsxs(r,{name:"name",children:[e.jsx(o,{required:!0,children:"Full Name"}),e.jsx(a,{children:e.jsx(n,{placeholder:"John Doe",disabled:i})})]}),e.jsxs(r,{name:"email",children:[e.jsx(o,{required:!0,children:"Email"}),e.jsx(a,{children:e.jsx(n,{type:"email",placeholder:"john@example.com",disabled:i})})]}),e.jsxs(u,{children:[e.jsx(m,{variant:"outline",disabled:i,children:"Cancel"}),e.jsx(m,{variant:"primary",type:"submit",loading:i,children:i?"Saving...":"Save"})]})]})},g=()=>e.jsx(D,{}),I=()=>{const[i,h]=S.useState({}),[s,F]=S.useState({name:"",email:"",agree:!1}),y=()=>{const l={};return s.name.trim()||(l.name="Name is required"),s.email.trim()?s.email.includes("@")||(l.email="Invalid email format"):l.email="Email is required",s.agree||(l.agree="You must agree to the terms"),l},L=l=>{l.preventDefault();const t=y();h(t),Object.keys(t).length===0&&alert("Form submitted successfully!")};return e.jsxs(c,{className:"w-96 max-w-[calc(100vw-2rem)]",onSubmit:L,children:[e.jsxs(d,{title:"Registration",description:"Create your account",children:[e.jsxs(r,{name:"name",errorMessage:i.name,children:[e.jsx(o,{required:!0,children:"Name"}),e.jsx(a,{children:e.jsx(n,{placeholder:"Your name",value:s.name,onChange:l=>F(t=>({...t,name:l.target.value})),error:!!i.name})}),e.jsx(p,{})]}),e.jsxs(r,{name:"email",errorMessage:i.email,children:[e.jsx(o,{required:!0,children:"Email"}),e.jsx(a,{children:e.jsx(n,{type:"email",placeholder:"you@example.com",value:s.email,onChange:l=>F(t=>({...t,email:l.target.value})),error:!!i.email})}),e.jsx(N,{children:"We'll send a verification email."}),e.jsx(p,{})]}),e.jsxs(r,{name:"agree",errorMessage:i.agree,children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(a,{children:e.jsx(w,{checked:s.agree,onChange:l=>F(t=>({...t,agree:l.target.checked}))})}),e.jsx(o,{children:"I agree to the terms and conditions"})]}),e.jsx(p,{})]})]}),e.jsx(u,{children:e.jsx(m,{variant:"primary",type:"submit",children:"Register"})})]})},v=()=>e.jsx(I,{}),f=()=>e.jsxs(c,{className:"max-w-lg",children:[e.jsxs(d,{title:"Personal Info",description:"Basic personal details",children:[e.jsxs(r,{name:"firstName",children:[e.jsx(o,{required:!0,children:"First Name"}),e.jsx(a,{children:e.jsx(n,{placeholder:"John"})})]}),e.jsxs(r,{name:"lastName",children:[e.jsx(o,{required:!0,children:"Last Name"}),e.jsx(a,{children:e.jsx(n,{placeholder:"Doe"})})]})]}),e.jsxs(d,{title:"Company",description:"Your organization details",children:[e.jsxs(r,{name:"company",children:[e.jsx(o,{children:"Company Name"}),e.jsx(a,{children:e.jsx(n,{placeholder:"Acme Inc."})})]}),e.jsxs(r,{name:"role",children:[e.jsx(o,{children:"Job Title"}),e.jsx(a,{children:e.jsx(n,{placeholder:"Software Engineer"})})]})]}),e.jsxs(d,{title:"Preferences",description:"Notification preferences",children:[e.jsx(r,{name:"notifications",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(a,{children:e.jsx(w,{})}),e.jsx(o,{children:"Email notifications"})]})}),e.jsx(r,{name:"marketing",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(a,{children:e.jsx(w,{})}),e.jsx(o,{optional:!0,children:"Marketing emails"})]})})]}),e.jsxs(u,{align:"between",children:[e.jsx(m,{variant:"ghost",children:"Reset"}),e.jsxs("div",{className:"flex gap-2",children:[e.jsx(m,{variant:"outline",children:"Cancel"}),e.jsx(m,{variant:"primary",children:"Save Changes"})]})]})]}),C=()=>e.jsx(c,{className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsxs(d,{title:"Shorthand",description:"FormField label/required render a wired FormLabel",children:[e.jsx(r,{name:"name",label:"Full Name",required:!0,children:e.jsx(a,{children:e.jsx(n,{placeholder:"John Doe"})})}),e.jsx(r,{name:"bio",label:"Bio",errorMessage:"Required for public profiles",children:e.jsx(a,{children:e.jsx(n,{})})})]})});x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`() => <Form className="w-96 max-w-[calc(100vw-2rem)]">
    <FormSection title="Profile" description="Update your personal information">
      <FormField name="name">
        <FormLabel required>Full Name</FormLabel>
        <FormControl>
          <Input placeholder="John Doe" />
        </FormControl>
      </FormField>

      <FormField name="email">
        <FormLabel required>Email</FormLabel>
        <FormControl>
          <Input type="email" placeholder="john@example.com" />
        </FormControl>
        <FormDescription>We&apos;ll never share your email.</FormDescription>
      </FormField>

      <FormField name="role">
        <FormLabel>Role</FormLabel>
        <FormControl>
          <Select options={[{
          value: 'admin',
          label: 'Admin'
        }, {
          value: 'editor',
          label: 'Editor'
        }, {
          value: 'viewer',
          label: 'Viewer'
        }]} placeholder="Select role..." />
        </FormControl>
      </FormField>
    </FormSection>

    <FormActions>
      <Button variant="outline">Cancel</Button>
      <Button variant="primary">Save</Button>
    </FormActions>
  </Form>`,...x.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`() => <Form className="w-96 max-w-[calc(100vw-2rem)]">
    <FormField name="email" errorMessage="Invalid email address">
      <FormLabel required>Email</FormLabel>
      <FormControl>
        <Input type="email" placeholder="john@example.com" error />
      </FormControl>
      <FormMessage />
    </FormField>

    <FormField name="password" errorMessage="Password must be at least 8 characters">
      <FormLabel required>Password</FormLabel>
      <FormControl>
        <Input type="password" error />
      </FormControl>
      <FormMessage />
    </FormField>
  </Form>`,...j.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => <Form className="w-96 max-w-[calc(100vw-2rem)]" disabled>
    <FormField name="name">
      <FormLabel>Full Name</FormLabel>
      <FormControl>
        <Input placeholder="John Doe" value="Alice Chen" disabled />
      </FormControl>
    </FormField>

    <FormField name="email">
      <FormLabel>Email</FormLabel>
      <FormControl>
        <Input type="email" value="alice@example.com" disabled />
      </FormControl>
    </FormField>

    <FormActions>
      <Button variant="primary" disabled>
        Save
      </Button>
    </FormActions>
  </Form>`,...b.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:"() => <SubmittingDemo />",...g.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:"() => <ValidationDemo />",...v.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`() => <Form className="max-w-lg">
    <FormSection title="Personal Info" description="Basic personal details">
      <FormField name="firstName">
        <FormLabel required>First Name</FormLabel>
        <FormControl>
          <Input placeholder="John" />
        </FormControl>
      </FormField>
      <FormField name="lastName">
        <FormLabel required>Last Name</FormLabel>
        <FormControl>
          <Input placeholder="Doe" />
        </FormControl>
      </FormField>
    </FormSection>

    <FormSection title="Company" description="Your organization details">
      <FormField name="company">
        <FormLabel>Company Name</FormLabel>
        <FormControl>
          <Input placeholder="Acme Inc." />
        </FormControl>
      </FormField>
      <FormField name="role">
        <FormLabel>Job Title</FormLabel>
        <FormControl>
          <Input placeholder="Software Engineer" />
        </FormControl>
      </FormField>
    </FormSection>

    <FormSection title="Preferences" description="Notification preferences">
      <FormField name="notifications">
        <div className="flex items-center gap-2">
          <FormControl>
            <Checkbox />
          </FormControl>
          <FormLabel>Email notifications</FormLabel>
        </div>
      </FormField>
      <FormField name="marketing">
        <div className="flex items-center gap-2">
          <FormControl>
            <Checkbox />
          </FormControl>
          <FormLabel optional>Marketing emails</FormLabel>
        </div>
      </FormField>
    </FormSection>

    <FormActions align="between">
      <Button variant="ghost">Reset</Button>
      <div className="flex gap-2">
        <Button variant="outline">Cancel</Button>
        <Button variant="primary">Save Changes</Button>
      </div>
    </FormActions>
  </Form>`,...f.parameters?.docs?.source}}};C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`() => <Form className="w-96 max-w-[calc(100vw-2rem)]">
    <FormSection title="Shorthand" description="FormField label/required render a wired FormLabel">
      <FormField name="name" label="Full Name" required>
        <FormControl>
          <Input placeholder="John Doe" />
        </FormControl>
      </FormField>
      <FormField name="bio" label="Bio" errorMessage="Required for public profiles">
        <FormControl>
          <Input />
        </FormControl>
      </FormField>
    </FormSection>
  </Form>`,...C.parameters?.docs?.source}}};const Z=["Default","WithErrors","Disabled","Submitting","WithValidation","MultiSection","LabelShorthand"];export{x as Default,b as Disabled,C as LabelShorthand,f as MultiSection,g as Submitting,j as WithErrors,v as WithValidation,Z as __namedExportsOrder,X as default};
