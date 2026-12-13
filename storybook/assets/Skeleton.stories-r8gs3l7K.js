import{j as e}from"./jsx-runtime-DSKd13jk.js";import{S as i,a as r,b as m,c as l,d as p}from"./Skeleton-Cif7uf8C.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";const w={title:"Feedback/Skeleton",component:i,argTypes:{variant:{control:"select",options:["default","circular","rounded","text"]},animation:{control:"select",options:["pulse","wave","none"]}},args:{width:200,height:20}},s={},a={render:()=>e.jsx(p,{lines:3}),decorators:[d=>e.jsx("div",{className:"w-72",children:d()})]},o={render:()=>e.jsxs("div",{className:"flex items-center gap-4",children:[e.jsx(r,{size:"sm"}),e.jsx(r,{size:"md"}),e.jsx(r,{size:"lg"}),e.jsx(r,{size:"xl"})]})},t={render:()=>e.jsx(m,{}),decorators:[d=>e.jsx("div",{className:"w-72",children:d()})]},n={render:()=>e.jsx(l,{rows:4,columns:3}),parameters:{layout:"padded"}},c={render:()=>e.jsx("div",{className:"w-[560px] max-w-[calc(100vw-2rem)]",children:e.jsx(l,{rows:4,columnWidths:[40,"30%",void 0,80]})})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:"{}",...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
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
}`,...n.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-[560px] max-w-[calc(100vw-2rem)]">
      {/* Widths mirror the real table so the layout doesn't jump on swap-in */}
      <SkeletonTable rows={4} columnWidths={[40, '30%', undefined, 80]} />
    </div>
}`,...c.parameters?.docs?.source}}};const h=["Default","Text","AvatarSkeleton","CardSkeleton","TableSkeleton","TableWithColumnWidths"];export{o as AvatarSkeleton,t as CardSkeleton,s as Default,n as TableSkeleton,c as TableWithColumnWidths,a as Text,h as __namedExportsOrder,w as default};
