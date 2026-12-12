import{j as e}from"./jsx-runtime-DgecpEhr.js";import{r as d}from"./iframe-DIm8VxNC.js";import{B as c}from"./BulkActionBar-BrQ_sWmM.js";import{B as t}from"./Button-DG7sQ9jM.js";import{D as p}from"./DataTable-wRArAj5r.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./LocaleProvider-CoeovHnX.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Bvuc0C3_.js";import"./surface-G62aKexO.js";import"./interactive-target-qDYM_qCm.js";import"./helpers-PGat8hGR.js";import"./createLucideIcon-CZi-cW9Z.js";import"./check-B3m3_oQk.js";import"./Table-D4Epe8-5.js";import"./use-isomorphic-layout-effect-C4EFtvDw.js";import"./ScrollFade--OSUA-XK.js";import"./chevron-down-B_KRE7I8.js";import"./chevron-left-UOmJSVRw.js";import"./chevron-right-0ub7hSIK.js";import"./minus-B8uI94jC.js";import"./arrow-up-DtrDysRR.js";const J={title:"Data Display/BulkActionBar",component:c,parameters:{layout:"padded"}},r={args:{selectedCount:3,children:e.jsxs(e.Fragment,{children:[e.jsx(t,{size:"sm",variant:"secondary",children:"Export"}),e.jsx(t,{size:"sm",variant:"destructive",children:"Delete"})]})}},s={args:{selectedCount:1,children:e.jsx(t,{size:"sm",variant:"secondary",children:"Edit"})}},n={name:"Hidden (count = 0)",args:{selectedCount:0,children:e.jsx(t,{size:"sm",children:"Export"})}},u=[{id:"1",name:"Alice Johnson",email:"alice@example.com",role:"Admin"},{id:"2",name:"Bob Smith",email:"bob@example.com",role:"Editor"},{id:"3",name:"Carol Williams",email:"carol@example.com",role:"Viewer"},{id:"4",name:"Dave Brown",email:"dave@example.com",role:"Editor"},{id:"5",name:"Eve Davis",email:"eve@example.com",role:"Admin"}],h=[{key:"name",header:"Name"},{key:"email",header:"Email"},{key:"role",header:"Role"}];function x(){const[i,m]=d.useState(new Set);return e.jsxs("div",{children:[e.jsx(p,{data:u,columns:h,getRowKey:l=>l.id,selectable:!0,selectedRows:i,onSelectionChange:m,pagination:!1}),e.jsxs(c,{selectedCount:i.size,onClose:()=>m(new Set),children:[e.jsx(t,{size:"sm",variant:"secondary",children:"Export"}),e.jsx(t,{size:"sm",variant:"secondary",children:"Assign Role"}),e.jsx(t,{size:"sm",variant:"destructive",children:"Delete"})]})]})}const a={render:()=>e.jsx(x,{})},o={args:{selectedCount:7,left:e.jsxs("span",{className:"text-sm",children:[e.jsx("strong",{children:"7"})," users selected"]}),children:e.jsxs(e.Fragment,{children:[e.jsx(t,{size:"sm",variant:"secondary",children:"Send Email"}),e.jsx(t,{size:"sm",variant:"secondary",children:"Export CSV"})]}),right:e.jsx(t,{size:"sm",variant:"ghost",children:"Clear"})}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
}`,...o.parameters?.docs?.source}}};const K=["Default","SingleItem","Hidden","WithTable","CustomSlots"];export{o as CustomSlots,r as Default,n as Hidden,s as SingleItem,a as WithTable,K as __namedExportsOrder,J as default};
