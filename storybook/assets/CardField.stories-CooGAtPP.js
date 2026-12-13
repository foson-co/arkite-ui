import{j as e}from"./jsx-runtime-DSKd13jk.js";import{C as a,a as n}from"./CardField-ATiXm3_c.js";import{B as i}from"./Badge-BVp6gm-v.js";import{S as t}from"./StatusDot-9JrIfcgw.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";const C={title:"Data Display/CardField",component:a,parameters:{layout:"padded"}},l=()=>e.jsx(a,{label:"Full Name",value:"John Doe"}),r=()=>e.jsxs("div",{className:"bg-card max-w-2xl rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-4 text-lg font-semibold",children:"User Details"}),e.jsxs(n,{columns:2,children:[e.jsx(a,{label:"Full Name",value:"Jane Smith"}),e.jsx(a,{label:"Email",value:"jane.smith@example.com"}),e.jsx(a,{label:"Phone",value:"+1 (555) 123-4567"}),e.jsx(a,{label:"Department",value:"Engineering"}),e.jsx(a,{label:"Role",value:"Senior Developer"}),e.jsx(a,{label:"Location",value:"San Francisco, CA"}),e.jsx(a,{label:"Start Date",value:"2023-03-15"}),e.jsx(a,{label:"Manager",value:"Alex Johnson"})]})]}),s=()=>e.jsxs("div",{className:"bg-card max-w-3xl rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-4 text-lg font-semibold",children:"Order Summary"}),e.jsxs(n,{columns:3,children:[e.jsx(a,{label:"Order ID",value:"#ORD-20240315"}),e.jsx(a,{label:"Date",value:"2024-03-15"}),e.jsx(a,{label:"Total",value:"$1,250.00"}),e.jsx(a,{label:"Payment",value:"Credit Card"}),e.jsx(a,{label:"Shipping",value:"Express (2-day)"}),e.jsx(a,{label:"Tracking",value:"1Z999AA10123456784"})]})]}),d=()=>e.jsxs("div",{className:"bg-card max-w-2xl rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-4 text-lg font-semibold",children:"Project Overview"}),e.jsxs(n,{columns:2,children:[e.jsx(a,{label:"Project Name",value:"Arkite UI"}),e.jsx(a,{label:"Status",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(t,{status:"online",pulse:!0}),e.jsx("span",{className:"text-sm font-medium",children:"Active"})]})}),e.jsx(a,{label:"Priority",children:e.jsx(i,{variant:"warning",children:"High"})}),e.jsx(a,{label:"Environment",children:e.jsx(i,{variant:"info",children:"Production"})}),e.jsx(a,{label:"Health",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(t,{status:"busy"}),e.jsx("span",{className:"text-sm font-medium",children:"Degraded"})]})}),e.jsx(a,{label:"Notes"})]})]});l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:'() => <CardField label="Full Name" value="John Doe" />',...l.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-2xl rounded-lg border p-6">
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
  </div>`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-3xl rounded-lg border p-6">
    <h3 className="mb-4 text-lg font-semibold">Order Summary</h3>
    <CardGrid columns={3}>
      <CardField label="Order ID" value="#ORD-20240315" />
      <CardField label="Date" value="2024-03-15" />
      <CardField label="Total" value="$1,250.00" />
      <CardField label="Payment" value="Credit Card" />
      <CardField label="Shipping" value="Express (2-day)" />
      <CardField label="Tracking" value="1Z999AA10123456784" />
    </CardGrid>
  </div>`,...s.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-2xl rounded-lg border p-6">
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
  </div>`,...d.parameters?.docs?.source}}};const h=["SingleField","GridLayout","ThreeColumns","CustomContent"];export{d as CustomContent,r as GridLayout,l as SingleField,s as ThreeColumns,h as __namedExportsOrder,C as default};
