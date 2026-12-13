import{j as e}from"./jsx-runtime-DSKd13jk.js";import{I as i}from"./Input-DCBFMZKm.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";const z={title:"Primitives/Input",component:i,argTypes:{size:{control:"select",options:["sm","md","lg"]},error:{control:"boolean"},fullWidth:{control:"boolean"},disabled:{control:"boolean"}},args:{placeholder:"Enter text...",size:"md"}},r={},s={args:{size:"sm",placeholder:"Small input"}},a={args:{size:"lg",placeholder:"Large input"}},o={args:{error:!0,errorMessage:"This field is required","aria-label":"Email"}},l={args:{disabled:!0,value:"Disabled input"}},t={render:()=>e.jsxs("div",{className:"flex w-72 flex-col gap-3",children:[e.jsx(i,{size:"sm",placeholder:"Small"}),e.jsx(i,{size:"md",placeholder:"Medium"}),e.jsx(i,{size:"lg",placeholder:"Large"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm',
    placeholder: 'Small input'
  }
}`,...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'lg',
    placeholder: 'Large input'
  }
}`,...a.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    error: true,
    errorMessage: 'This field is required',
    'aria-label': 'Email'
  }
}`,...o.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    value: 'Disabled input'
  }
}`,...l.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex w-72 flex-col gap-3">
      <Input size="sm" placeholder="Small" />
      <Input size="md" placeholder="Medium" />
      <Input size="lg" placeholder="Large" />
    </div>
}`,...t.parameters?.docs?.source}}};const S=["Default","Small","Large","WithError","Disabled","AllSizes"];export{t as AllSizes,r as Default,l as Disabled,a as Large,s as Small,o as WithError,S as __namedExportsOrder,z as default};
