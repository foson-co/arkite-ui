import{j as e}from"./jsx-runtime-DgecpEhr.js";import{T as l}from"./Toggle-CiBBqxrB.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";const b={title:"Primitives/Switch",component:l,argTypes:{size:{control:"select",options:["sm","md","lg"]}}},a={args:{label:"Enable notifications"}},s={args:{label:"Dark mode",description:"Toggle between light and dark appearance."}},r={render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsx(l,{size:"sm",label:"Small"}),e.jsx(l,{size:"md",label:"Medium (default)"}),e.jsx(l,{size:"lg",label:"Large"})]})},t={args:{label:"Disabled switch",disabled:!0}},o={args:{label:"Locked on",disabled:!0,defaultChecked:!0}},i={args:{"aria-label":"Toggle setting"}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Enable notifications'
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Dark mode',
    description: 'Toggle between light and dark appearance.'
  }
}`,...s.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      <Switch size="sm" label="Small" />
      <Switch size="md" label="Medium (default)" />
      <Switch size="lg" label="Large" />
    </div>
}`,...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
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
}`,...i.parameters?.docs?.source}}};const h=["Default","WithDescription","Sizes","Disabled","CheckedDisabled","WithoutLabel"];export{o as CheckedDisabled,a as Default,t as Disabled,r as Sizes,s as WithDescription,i as WithoutLabel,h as __namedExportsOrder,b as default};
