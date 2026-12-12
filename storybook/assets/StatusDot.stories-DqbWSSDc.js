import{j as s}from"./jsx-runtime-DgecpEhr.js";import{S as e}from"./StatusDot-BrV6bLbN.js";import{A as t}from"./Avatar-BVMBGswt.js";import{B as d}from"./Badge-X1iCNKxb.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";const z={title:"Primitives/StatusDot",component:e,argTypes:{status:{control:"select",options:["online","offline","busy","away"]},size:{control:"select",options:["xs","sm","md","lg"]}}},i={args:{status:"online",size:"md"}},r={render:()=>s.jsx("div",{className:"flex items-center gap-6",children:["online","offline","busy","away"].map(a=>s.jsxs("div",{className:"flex items-center gap-2 text-sm",children:[s.jsx(e,{status:a,size:"md"}),s.jsx("span",{className:"capitalize",children:a})]},a))})},n={render:()=>s.jsx("div",{className:"flex items-center gap-6",children:["xs","sm","md","lg"].map(a=>s.jsxs("div",{className:"flex items-center gap-2 text-sm",children:[s.jsx(e,{status:"online",size:a}),s.jsx("span",{children:a})]},a))})},l={args:{status:"online",size:"md",pulse:!0}},m={name:"Inline with Text (Table use case)",render:()=>s.jsxs("div",{className:"space-y-2",children:[s.jsxs("div",{className:"flex items-center gap-2 text-sm",children:[s.jsx(e,{status:"online"})," Active"]}),s.jsxs("div",{className:"flex items-center gap-2 text-sm",children:[s.jsx(e,{status:"away"})," Away"]}),s.jsxs("div",{className:"flex items-center gap-2 text-sm",children:[s.jsx(e,{status:"busy"})," Do not disturb"]}),s.jsxs("div",{className:"flex items-center gap-2 text-sm",children:[s.jsx(e,{status:"offline"})," Offline"]})]})},c={name:"Used inside Avatar",render:()=>s.jsxs("div",{className:"flex items-center gap-4",children:[s.jsx(t,{fallback:"AJ",status:"online",size:"md"}),s.jsx(t,{fallback:"BS",status:"busy",size:"lg"}),s.jsx(t,{fallback:"CW",status:"away",size:"xl"}),s.jsx(t,{fallback:"DD",status:"offline",size:"sm"})]})},o={name:"Composed with Badge",render:()=>s.jsxs("div",{className:"flex items-center gap-3",children:[s.jsxs(d,{variant:"outline",children:[s.jsx(e,{status:"online",size:"xs",className:"mr-1.5"}),"Online"]}),s.jsxs(d,{variant:"outline",children:[s.jsx(e,{status:"busy",size:"xs",className:"mr-1.5"}),"Busy"]}),s.jsxs(d,{variant:"outline",size:"sm",children:[s.jsx(e,{status:"away",size:"xs",className:"mr-1.5"}),"Away"]})]})};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    status: 'online',
    size: 'md'
  }
}`,...i.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-6">
      {(['online', 'offline', 'busy', 'away'] as const).map(status => <div key={status} className="flex items-center gap-2 text-sm">
          <StatusDot status={status} size="md" />
          <span className="capitalize">{status}</span>
        </div>)}
    </div>
}`,...r.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-6">
      {(['xs', 'sm', 'md', 'lg'] as const).map(size => <div key={size} className="flex items-center gap-2 text-sm">
          <StatusDot status="online" size={size} />
          <span>{size}</span>
        </div>)}
    </div>
}`,...n.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    status: 'online',
    size: 'md',
    pulse: true
  }
}`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: 'Inline with Text (Table use case)',
  render: () => <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm">
        <StatusDot status="online" /> Active
      </div>
      <div className="flex items-center gap-2 text-sm">
        <StatusDot status="away" /> Away
      </div>
      <div className="flex items-center gap-2 text-sm">
        <StatusDot status="busy" /> Do not disturb
      </div>
      <div className="flex items-center gap-2 text-sm">
        <StatusDot status="offline" /> Offline
      </div>
    </div>
}`,...m.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: 'Used inside Avatar',
  render: () => <div className="flex items-center gap-4">
      <Avatar fallback="AJ" status="online" size="md" />
      <Avatar fallback="BS" status="busy" size="lg" />
      <Avatar fallback="CW" status="away" size="xl" />
      <Avatar fallback="DD" status="offline" size="sm" />
    </div>
}`,...c.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: 'Composed with Badge',
  render: () => <div className="flex items-center gap-3">
      <Badge variant="outline">
        <StatusDot status="online" size="xs" className="mr-1.5" />
        Online
      </Badge>
      <Badge variant="outline">
        <StatusDot status="busy" size="xs" className="mr-1.5" />
        Busy
      </Badge>
      <Badge variant="outline" size="sm">
        <StatusDot status="away" size="xs" className="mr-1.5" />
        Away
      </Badge>
    </div>
}`,...o.parameters?.docs?.source}}};const N=["Default","AllStatuses","Sizes","WithPulse","InlineWithText","WithAvatar","WithBadge"];export{r as AllStatuses,i as Default,m as InlineWithText,n as Sizes,c as WithAvatar,o as WithBadge,l as WithPulse,N as __namedExportsOrder,z as default};
