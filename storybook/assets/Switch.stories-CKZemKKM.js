import{j as e}from"./jsx-runtime-DSKd13jk.js";import{T as l}from"./Toggle-BYqJqilW.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";const h={title:"Primitives/Switch",component:l,argTypes:{size:{control:"select",options:["sm","md","lg"]}}},a={args:{label:"Enable notifications"}},r={args:{label:"Dark mode",description:"Toggle between light and dark appearance."}},s={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsx(l,{size:"sm",label:"Small"}),e.jsx(l,{size:"md",label:"Medium (default)"}),e.jsx(l,{size:"lg",label:"Large"})]})},t={args:{label:"Disabled switch",disabled:!0}},o={args:{label:"Locked on",disabled:!0,defaultChecked:!0}},i={args:{"aria-label":"Toggle setting"}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Enable notifications'
  }
}`,...a.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Dark mode',
    description: 'Toggle between light and dark appearance.'
  }
}`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <Switch size="sm" label="Small" />
      <Switch size="md" label="Medium (default)" />
      <Switch size="lg" label="Large" />
    </div>
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Disabled switch',
    disabled: true
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Locked on',
    disabled: true,
    defaultChecked: true
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    'aria-label': 'Toggle setting'
  }
}`,...i.parameters?.docs?.source}}};const S=["Default","WithDescription","Sizes","Disabled","CheckedDisabled","WithoutLabel"];export{o as CheckedDisabled,a as Default,t as Disabled,s as Sizes,r as WithDescription,i as WithoutLabel,S as __namedExportsOrder,h as default};
