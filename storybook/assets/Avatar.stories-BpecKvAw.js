import{j as a}from"./jsx-runtime-DSKd13jk.js";import{A as s,a as o}from"./Avatar-BFQrMQ2e.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./StatusDot-9JrIfcgw.js";const x={title:"Primitives/Avatar",component:s,argTypes:{size:{control:"select",options:["xs","sm","md","lg","xl","2xl"]},variant:{control:"select",options:["circle","rounded","square"]},status:{control:"select",options:[void 0,"online","offline","busy","away"]}},args:{fallback:"JD",size:"md",variant:"circle"}},r={},e={args:{status:"online",fallback:"WC"}},l={render:()=>a.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[a.jsx(s,{size:"xs",fallback:"XS"}),a.jsx(s,{size:"sm",fallback:"SM"}),a.jsx(s,{size:"md",fallback:"MD"}),a.jsx(s,{size:"lg",fallback:"LG"}),a.jsx(s,{size:"xl",fallback:"XL"}),a.jsx(s,{size:"2xl",fallback:"2X"})]})},t={render:()=>a.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[a.jsx(s,{variant:"circle",fallback:"CI"}),a.jsx(s,{variant:"rounded",fallback:"RO"}),a.jsx(s,{variant:"square",fallback:"SQ"})]})},c={render:()=>a.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[a.jsx(s,{status:"online",fallback:"ON"}),a.jsx(s,{status:"offline",fallback:"OF"}),a.jsx(s,{status:"busy",fallback:"BU"}),a.jsx(s,{status:"away",fallback:"AW"})]})},n={render:()=>a.jsxs(o,{max:3,children:[a.jsx(s,{fallback:"A"}),a.jsx(s,{fallback:"B"}),a.jsx(s,{fallback:"C"}),a.jsx(s,{fallback:"D"}),a.jsx(s,{fallback:"E"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    status: 'online',
    fallback: 'WC'
  }
}`,...e.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap items-center gap-3">
      <Avatar size="xs" fallback="XS" />
      <Avatar size="sm" fallback="SM" />
      <Avatar size="md" fallback="MD" />
      <Avatar size="lg" fallback="LG" />
      <Avatar size="xl" fallback="XL" />
      <Avatar size="2xl" fallback="2X" />
    </div>
}`,...l.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap items-center gap-3">
      <Avatar variant="circle" fallback="CI" />
      <Avatar variant="rounded" fallback="RO" />
      <Avatar variant="square" fallback="SQ" />
    </div>
}`,...t.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap items-center gap-3">
      <Avatar status="online" fallback="ON" />
      <Avatar status="offline" fallback="OF" />
      <Avatar status="busy" fallback="BU" />
      <Avatar status="away" fallback="AW" />
    </div>
}`,...c.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <AvatarGroup max={3}>
      <Avatar fallback="A" />
      <Avatar fallback="B" />
      <Avatar fallback="C" />
      <Avatar fallback="D" />
      <Avatar fallback="E" />
    </AvatarGroup>
}`,...n.parameters?.docs?.source}}};const b=["Default","WithStatus","AllSizes","AllVariants","StatusIndicators","Group"];export{l as AllSizes,t as AllVariants,r as Default,n as Group,c as StatusIndicators,e as WithStatus,b as __namedExportsOrder,x as default};
