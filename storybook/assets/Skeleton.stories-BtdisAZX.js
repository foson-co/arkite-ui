import{j as e}from"./jsx-runtime-g8mjEmdK.js";import{S as i,a as r,b as m,c as l,d as p}from"./Skeleton-Bhcqh5XH.js";import"./iframe-bkjjx13o.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";const h={title:"Feedback/Skeleton",component:i,argTypes:{variant:{control:"select",options:["default","circular","rounded","text"]},animation:{control:"select",options:["pulse","wave","none"]}},args:{width:200,height:20}},s={},a={render:()=>e.jsx(p,{lines:3}),decorators:[c=>e.jsx("div",{className:"w-72",children:c()})]},o={render:()=>e.jsxs("div",{className:"flex items-center gap-4",children:[e.jsx(r,{size:"sm"}),e.jsx(r,{size:"md"}),e.jsx(r,{size:"lg"}),e.jsx(r,{size:"xl"})]})},t={render:()=>e.jsx(m,{}),decorators:[c=>e.jsx("div",{className:"w-72",children:c()})]},n={render:()=>e.jsx(l,{rows:4,columns:3}),parameters:{layout:"padded"}},d={render:()=>e.jsx("div",{className:"w-[560px]",children:e.jsx(l,{rows:4,columnWidths:[48,"40%",void 0,96]})})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:"{}",...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <SkeletonText lines={3} />,
  decorators: [Story => <div className="w-72">{Story()}</div>]
}`,...a.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-4">
      <SkeletonAvatar size="sm" />
      <SkeletonAvatar size="md" />
      <SkeletonAvatar size="lg" />
      <SkeletonAvatar size="xl" />
    </div>
}`,...o.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <SkeletonCard />,
  decorators: [Story => <div className="w-72">{Story()}</div>]
}`,...t.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <SkeletonTable rows={4} columns={3} />,
  parameters: {
    layout: 'padded'
  }
}`,...n.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-[560px]">
      {/* Widths mirror the real table so the layout doesn't jump on swap-in */}
      <SkeletonTable rows={4} columnWidths={[48, '40%', undefined, 96]} />
    </div>
}`,...d.parameters?.docs?.source}}};const j=["Default","Text","AvatarSkeleton","CardSkeleton","TableSkeleton","TableWithColumnWidths"];export{o as AvatarSkeleton,t as CardSkeleton,s as Default,n as TableSkeleton,d as TableWithColumnWidths,a as Text,j as __namedExportsOrder,h as default};
