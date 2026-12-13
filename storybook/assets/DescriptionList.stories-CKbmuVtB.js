import{j as e}from"./jsx-runtime-DSKd13jk.js";import{a as s,D as a}from"./DescriptionList-EI8fpQnE.js";import{B as l}from"./Badge-BVp6gm-v.js";import{S as o}from"./StatusDot-9JrIfcgw.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./responsive-Bk6lvVUl.js";import"./cn-C8nBGPD0.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";const g={title:"Data Display/DescriptionList",component:s,parameters:{layout:"padded"}},t=()=>e.jsxs("div",{className:"bg-card max-w-md rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-2 text-lg font-semibold",children:"Customer Info"}),e.jsxs(s,{children:[e.jsx(a,{label:"Full Name",value:"Jane Smith"}),e.jsx(a,{label:"Email",value:"jane.smith@example.com"}),e.jsx(a,{label:"Phone",value:"+1 (555) 123-4567"}),e.jsx(a,{label:"Company",value:"Acme Corp"}),e.jsx(a,{label:"Notes"})]})]}),r=()=>e.jsxs("div",{className:"bg-card max-w-md rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-2 text-lg font-semibold",children:"Order Summary"}),e.jsxs(s,{divider:!1,children:[e.jsx(a,{label:"Order ID",value:"#ORD-20240315"}),e.jsx(a,{label:"Date",value:"2024-03-15"}),e.jsx(a,{label:"Total",value:"$1,250.00"}),e.jsx(a,{label:"Payment",value:"Credit Card"})]})]}),i=()=>e.jsxs("div",{className:"bg-card max-w-md rounded-lg border p-6",children:[e.jsx("h3",{className:"mb-2 text-lg font-semibold",children:"Project Details"}),e.jsxs(s,{children:[e.jsx(a,{label:"Project",value:"Arkite UI"}),e.jsx(a,{label:"Status",children:e.jsx(l,{variant:"success",children:"Active"})}),e.jsx(a,{label:"Priority",children:e.jsx(l,{variant:"warning",children:"High"})}),e.jsx(a,{label:"Health",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(o,{status:"online",pulse:!0}),e.jsx("span",{className:"text-sm font-medium",children:"Healthy"})]})}),e.jsx(a,{label:"Environment",children:e.jsx(l,{variant:"info",children:"Production"})})]})]}),n=()=>e.jsx("div",{className:"bg-card max-w-md rounded-lg border p-6",children:e.jsx(s,{children:e.jsx(a,{label:"Status",children:e.jsx(l,{variant:"success",children:"Active"})})})});t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-md rounded-lg border p-6">
    <h3 className="mb-2 text-lg font-semibold">Customer Info</h3>
    <DescriptionList>
      <DescriptionItem label="Full Name" value="Jane Smith" />
      <DescriptionItem label="Email" value="jane.smith@example.com" />
      <DescriptionItem label="Phone" value="+1 (555) 123-4567" />
      <DescriptionItem label="Company" value="Acme Corp" />
      <DescriptionItem label="Notes" />
    </DescriptionList>
  </div>`,...t.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-md rounded-lg border p-6">
    <h3 className="mb-2 text-lg font-semibold">Order Summary</h3>
    <DescriptionList divider={false}>
      <DescriptionItem label="Order ID" value="#ORD-20240315" />
      <DescriptionItem label="Date" value="2024-03-15" />
      <DescriptionItem label="Total" value="$1,250.00" />
      <DescriptionItem label="Payment" value="Credit Card" />
    </DescriptionList>
  </div>`,...r.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-md rounded-lg border p-6">
    <h3 className="mb-2 text-lg font-semibold">Project Details</h3>
    <DescriptionList>
      <DescriptionItem label="Project" value="Arkite UI" />
      <DescriptionItem label="Status">
        <Badge variant="success">Active</Badge>
      </DescriptionItem>
      <DescriptionItem label="Priority">
        <Badge variant="warning">High</Badge>
      </DescriptionItem>
      <DescriptionItem label="Health">
        <div className="flex items-center gap-2">
          <StatusDot status="online" pulse />
          <span className="text-sm font-medium">Healthy</span>
        </div>
      </DescriptionItem>
      <DescriptionItem label="Environment">
        <Badge variant="info">Production</Badge>
      </DescriptionItem>
    </DescriptionList>
  </div>`,...i.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`() => <div className="bg-card max-w-md rounded-lg border p-6">
    <DescriptionList>
      <DescriptionItem label="Status">
        <Badge variant="success">Active</Badge>
      </DescriptionItem>
    </DescriptionList>
  </div>`,...n.parameters?.docs?.source}}};const j=["Default","NoDivider","WithCustomContent","SingleItem"];export{t as Default,r as NoDivider,n as SingleItem,i as WithCustomContent,j as __namedExportsOrder,g as default};
