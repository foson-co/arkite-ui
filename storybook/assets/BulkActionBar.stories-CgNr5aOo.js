import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as d}from"./iframe-DctACU0w.js";import{B as c}from"./BulkActionBar-R5D8uQLA.js";import{B as t}from"./Button-B6F2axdk.js";import{D as p}from"./DataTable-BCqrQgM0.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./createLucideIcon-DD7P4Qyv.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./ScrollFade-B6Hf_to3.js";const q={title:"Data Display/BulkActionBar",component:c,parameters:{layout:"padded"}},r={args:{selectedCount:3,children:e.jsxs(e.Fragment,{children:[e.jsx(t,{size:"sm",variant:"secondary",children:"Export"}),e.jsx(t,{size:"sm",variant:"destructive",children:"Delete"})]})}},s={args:{selectedCount:1,children:e.jsx(t,{size:"sm",variant:"secondary",children:"Edit"})}},n={name:"Hidden (count = 0)",args:{selectedCount:0,children:e.jsx(t,{size:"sm",children:"Export"})}},u=[{id:"1",name:"Alice Johnson",email:"alice@example.com",role:"Admin"},{id:"2",name:"Bob Smith",email:"bob@example.com",role:"Editor"},{id:"3",name:"Carol Williams",email:"carol@example.com",role:"Viewer"},{id:"4",name:"Dave Brown",email:"dave@example.com",role:"Editor"},{id:"5",name:"Eve Davis",email:"eve@example.com",role:"Admin"}],h=[{key:"name",header:"Name"},{key:"email",header:"Email"},{key:"role",header:"Role"}];function x(){const[i,m]=d.useState(new Set);return e.jsxs("div",{children:[e.jsx(p,{data:u,columns:h,getRowKey:l=>l.id,selectable:!0,selectedRows:i,onSelectionChange:m,pagination:!1}),e.jsxs(c,{selectedCount:i.size,onClose:()=>m(new Set),children:[e.jsx(t,{size:"sm",variant:"secondary",children:"Export"}),e.jsx(t,{size:"sm",variant:"secondary",children:"Assign Role"}),e.jsx(t,{size:"sm",variant:"destructive",children:"Delete"})]})]})}const a={render:()=>e.jsx(x,{})},o={args:{selectedCount:7,left:e.jsxs("span",{className:"text-sm",children:[e.jsx("strong",{children:"7"})," users selected"]}),children:e.jsxs(e.Fragment,{children:[e.jsx(t,{size:"sm",variant:"secondary",children:"Send Email"}),e.jsx(t,{size:"sm",variant:"secondary",children:"Export CSV"})]}),right:e.jsx(t,{size:"sm",variant:"ghost",children:"Clear"})}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    selectedCount: 3,
    children: <>
        <Button size="sm" variant="secondary">
          Export
        </Button>
        <Button size="sm" variant="destructive">
          Delete
        </Button>
      </>
  }
}`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    selectedCount: 1,
    children: <Button size="sm" variant="secondary">
        Edit
      </Button>
  }
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: 'Hidden (count = 0)',
  args: {
    selectedCount: 0,
    children: <Button size="sm">Export</Button>
  }
}`,...n.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <WithTableDemo />
}`,...a.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    selectedCount: 7,
    left: <span className="text-sm">
        <strong>7</strong> users selected
      </span>,
    children: <>
        <Button size="sm" variant="secondary">
          Send Email
        </Button>
        <Button size="sm" variant="secondary">
          Export CSV
        </Button>
      </>,
    right: <Button size="sm" variant="ghost">
        Clear
      </Button>
  }
}`,...o.parameters?.docs?.source}}};const G=["Default","SingleItem","Hidden","WithTable","CustomSlots"];export{o as CustomSlots,r as Default,n as Hidden,s as SingleItem,a as WithTable,G as __namedExportsOrder,q as default};
