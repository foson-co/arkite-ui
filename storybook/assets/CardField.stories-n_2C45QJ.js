import{j as e}from"./jsx-runtime-reCDfXhB.js";import{r as x}from"./iframe-Bp0uo_EZ.js";import{c as v}from"./cn-C8nBGPD0.js";import{B as u}from"./Badge-DxVfrjIS.js";import{S as p}from"./StatusDot-B1iKkAol.js";import"./preload-helper-PPVm8Dsz.js";const a=x.forwardRef(({className:r,label:i,value:o,children:m,...c},b)=>{const g=m??o??"—";return e.jsxs("div",{ref:b,className:v("space-y-1",r),...c,children:[e.jsx("p",{className:"text-muted-foreground text-sm",children:i}),e.jsx("div",{className:"text-foreground text-sm font-medium",children:g})]})});a.displayName="CardField";const h={1:"sm:grid-cols-1",2:"sm:grid-cols-2",3:"sm:grid-cols-3",4:"sm:grid-cols-4"},l=x.forwardRef(({className:r,columns:i=2,children:o,...m},c)=>e.jsx("div",{ref:c,className:v("grid grid-cols-1 gap-4",h[i],r),...m,children:o}));l.displayName="CardGrid";try{a.displayName="CardField",a.__docgenInfo={description:"Label-value pair for detail pages.\n\nRenders a small muted label above the value. When neither `value` nor\n`children` is provided, a dash placeholder is shown.",displayName:"CardField",props:{label:{defaultValue:null,description:"Field label displayed above the value.",name:"label",required:!0,type:{name:"string"}},value:{defaultValue:null,description:"Field value rendered as text. Use `children` for custom rendering.",name:"value",required:!1,type:{name:"ReactNode"}},children:{defaultValue:null,description:"Custom content rendered instead of `value`.",name:"children",required:!1,type:{name:"ReactNode"}}}}}catch{}try{l.displayName="CardGrid",l.__docgenInfo={description:"Responsive grid layout for `CardField` items.\n\nAlways renders a single column on mobile and expands to the configured\nnumber of columns at the `sm` breakpoint.",displayName:"CardGrid",props:{columns:{defaultValue:{value:"2"},description:"Number of columns at `sm` breakpoint and above. Defaults to `2`.",name:"columns",required:!1,type:{name:"enum",value:[{value:"1"},{value:"2"},{value:"3"},{value:"4"}]}}}}}catch{}const S={title:"Data Display/CardField",component:a,parameters:{layout:"padded"}},s=()=>e.jsx(a,{label:"Full Name",value:"John Doe"}),d=()=>e.jsxs("div",{className:"bg-card max-w-2xl rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-4 text-lg font-semibold",children:"User Details"}),e.jsxs(l,{columns:2,children:[e.jsx(a,{label:"Full Name",value:"Jane Smith"}),e.jsx(a,{label:"Email",value:"jane.smith@example.com"}),e.jsx(a,{label:"Phone",value:"+1 (555) 123-4567"}),e.jsx(a,{label:"Department",value:"Engineering"}),e.jsx(a,{label:"Role",value:"Senior Developer"}),e.jsx(a,{label:"Location",value:"San Francisco, CA"}),e.jsx(a,{label:"Start Date",value:"2023-03-15"}),e.jsx(a,{label:"Manager",value:"Alex Johnson"})]})]}),n=()=>e.jsxs("div",{className:"bg-card max-w-3xl rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-4 text-lg font-semibold",children:"Order Summary"}),e.jsxs(l,{columns:3,children:[e.jsx(a,{label:"Order ID",value:"#ORD-20240315"}),e.jsx(a,{label:"Date",value:"2024-03-15"}),e.jsx(a,{label:"Total",value:"$1,250.00"}),e.jsx(a,{label:"Payment",value:"Credit Card"}),e.jsx(a,{label:"Shipping",value:"Express (2-day)"}),e.jsx(a,{label:"Tracking",value:"1Z999AA10123456784"})]})]}),t=()=>e.jsxs("div",{className:"bg-card max-w-2xl rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-4 text-lg font-semibold",children:"Project Overview"}),e.jsxs(l,{columns:2,children:[e.jsx(a,{label:"Project Name",value:"Arkite UI"}),e.jsx(a,{label:"Status",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(p,{status:"online",pulse:!0}),e.jsx("span",{className:"text-sm font-medium",children:"Active"})]})}),e.jsx(a,{label:"Priority",children:e.jsx(u,{variant:"warning",children:"High"})}),e.jsx(a,{label:"Environment",children:e.jsx(u,{variant:"info",children:"Production"})}),e.jsx(a,{label:"Health",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(p,{status:"busy"}),e.jsx("span",{className:"text-sm font-medium",children:"Degraded"})]})}),e.jsx(a,{label:"Notes"})]})]});s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:'() => <CardField label="Full Name" value="John Doe" />',...s.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-2xl rounded-lg border p-6">
    <h3 className="mb-4 text-lg font-semibold">User Details</h3>
    <CardGrid columns={2}>
      <CardField label="Full Name" value="Jane Smith" />
      <CardField label="Email" value="jane.smith@example.com" />
      <CardField label="Phone" value="+1 (555) 123-4567" />
      <CardField label="Department" value="Engineering" />
      <CardField label="Role" value="Senior Developer" />
      <CardField label="Location" value="San Francisco, CA" />
      <CardField label="Start Date" value="2023-03-15" />
      <CardField label="Manager" value="Alex Johnson" />
    </CardGrid>
  </div>`,...d.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-3xl rounded-lg border p-6">
    <h3 className="mb-4 text-lg font-semibold">Order Summary</h3>
    <CardGrid columns={3}>
      <CardField label="Order ID" value="#ORD-20240315" />
      <CardField label="Date" value="2024-03-15" />
      <CardField label="Total" value="$1,250.00" />
      <CardField label="Payment" value="Credit Card" />
      <CardField label="Shipping" value="Express (2-day)" />
      <CardField label="Tracking" value="1Z999AA10123456784" />
    </CardGrid>
  </div>`,...n.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-2xl rounded-lg border p-6">
    <h3 className="mb-4 text-lg font-semibold">Project Overview</h3>
    <CardGrid columns={2}>
      <CardField label="Project Name" value="Arkite UI" />
      <CardField label="Status">
        <div className="flex items-center gap-2">
          <StatusDot status="online" pulse />
          <span className="text-sm font-medium">Active</span>
        </div>
      </CardField>
      <CardField label="Priority">
        <Badge variant="warning">High</Badge>
      </CardField>
      <CardField label="Environment">
        <Badge variant="info">Production</Badge>
      </CardField>
      <CardField label="Health">
        <div className="flex items-center gap-2">
          <StatusDot status="busy" />
          <span className="text-sm font-medium">Degraded</span>
        </div>
      </CardField>
      <CardField label="Notes" />
    </CardGrid>
  </div>`,...t.parameters?.docs?.source}}};const D=["SingleField","GridLayout","ThreeColumns","CustomContent"];export{t as CustomContent,d as GridLayout,s as SingleField,n as ThreeColumns,D as __namedExportsOrder,S as default};
