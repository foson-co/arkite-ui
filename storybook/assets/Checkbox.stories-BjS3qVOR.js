import{j as e}from"./jsx-runtime-reCDfXhB.js";import{C as i}from"./Checkbox-DkDOngbw.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";import"./check-CkGo_AW7.js";import"./createLucideIcon-BGfx4dns.js";const x={title:"Primitives/Checkbox",component:i,argTypes:{size:{control:"select",options:["sm","md","lg"]},error:{control:"boolean"},disabled:{control:"boolean"}},args:{label:"Accept terms and conditions",size:"md"}},r={},s={args:{label:"Marketing emails",description:"Receive emails about new products and features"}},a={args:{error:!0,label:"Required field"}},o={args:{disabled:!0,label:"Disabled option"}},t={render:()=>e.jsxs("div",{className:"flex flex-col gap-3",children:[e.jsx(i,{size:"sm",label:"Small"}),e.jsx(i,{size:"md",label:"Medium"}),e.jsx(i,{size:"lg",label:"Large"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Marketing emails',
    description: 'Receive emails about new products and features'
  }
}`,...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    error: true,
    label: 'Required field'
  }
}`,...a.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    label: 'Disabled option'
  }
}`,...o.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-3">
      <Checkbox size="sm" label="Small" />
      <Checkbox size="md" label="Medium" />
      <Checkbox size="lg" label="Large" />
    </div>
}`,...t.parameters?.docs?.source}}};const f=["Default","WithDescription","Error","Disabled","AllSizes"];export{t as AllSizes,r as Default,o as Disabled,a as Error,s as WithDescription,f as __namedExportsOrder,x as default};
