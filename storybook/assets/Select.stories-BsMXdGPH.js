import{j as e}from"./jsx-runtime-DSKd13jk.js";import{S as o}from"./Select-C0nPDv3f.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./chevron-down-DJuhRBXB.js";import"./createLucideIcon-DD7P4Qyv.js";const t=[{value:"react",label:"React"},{value:"vue",label:"Vue"},{value:"angular",label:"Angular"},{value:"svelte",label:"Svelte",disabled:!0}],x={title:"Primitives/Select",component:o,argTypes:{size:{control:"select",options:["sm","md","lg"]},error:{control:"boolean"},fullWidth:{control:"boolean"},disabled:{control:"boolean"}},args:{options:t,placeholder:"Select framework...",size:"md","aria-label":"Select option"}},r={},a={args:{error:!0,errorMessage:"Please select an option"}},s={args:{disabled:!0}},l={render:()=>e.jsxs("div",{className:"flex w-72 flex-col gap-3",children:[e.jsx(o,{size:"sm",options:t,placeholder:"Small","aria-label":"Small select"}),e.jsx(o,{size:"md",options:t,placeholder:"Medium","aria-label":"Medium select"}),e.jsx(o,{size:"lg",options:t,placeholder:"Large","aria-label":"Large select"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    error: true,
    errorMessage: 'Please select an option'
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...s.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex w-72 flex-col gap-3">
      <Select size="sm" options={sampleOptions} placeholder="Small" aria-label="Small select" />
      <Select size="md" options={sampleOptions} placeholder="Medium" aria-label="Medium select" />
      <Select size="lg" options={sampleOptions} placeholder="Large" aria-label="Large select" />
    </div>
}`,...l.parameters?.docs?.source}}};const f=["Default","WithError","Disabled","AllSizes"];export{l as AllSizes,r as Default,s as Disabled,a as WithError,f as __namedExportsOrder,x as default};
