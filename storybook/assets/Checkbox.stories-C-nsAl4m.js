import{j as e}from"./jsx-runtime-DSKd13jk.js";import{C as i}from"./Checkbox-ByxKz9mS.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./check-02WLFxo5.js";import"./createLucideIcon-DD7P4Qyv.js";const f={title:"Primitives/Checkbox",component:i,argTypes:{size:{control:"select",options:["sm","md","lg"]},error:{control:"boolean"},disabled:{control:"boolean"}},args:{label:"Accept terms and conditions",size:"md"}},r={},s={args:{label:"Marketing emails",description:"Receive emails about new products and features"}},a={args:{error:!0,label:"Required field"}},o={args:{disabled:!0,label:"Disabled option"}},t={render:()=>e.jsxs("div",{className:"flex flex-col gap-3",children:[e.jsx(i,{size:"sm",label:"Small"}),e.jsx(i,{size:"md",label:"Medium"}),e.jsx(i,{size:"lg",label:"Large"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
}`,...t.parameters?.docs?.source}}};const z=["Default","WithDescription","Error","Disabled","AllSizes"];export{t as AllSizes,r as Default,o as Disabled,a as Error,s as WithDescription,z as __namedExportsOrder,f as default};
