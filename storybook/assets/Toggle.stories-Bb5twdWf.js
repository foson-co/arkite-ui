import{j as e}from"./jsx-runtime-g8mjEmdK.js";import{T as l}from"./Toggle-DQxKJZL2.js";import"./iframe-bkjjx13o.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";const u={title:"Primitives/Toggle",component:l,argTypes:{size:{control:"select",options:["sm","md","lg"]},disabled:{control:"boolean"}},args:{label:"Enable notifications",size:"md"}},r={},s={args:{label:"Dark mode",description:"Use dark theme across the application"}},a={args:{disabled:!0}},t={args:{label:"Accept the terms",error:!0,errorMessage:"You must accept the terms to continue"},parameters:{a11y:{config:{rules:[{id:"label-title-only",enabled:!1}]}}}},o={render:()=>e.jsxs("div",{className:"flex flex-col gap-4",children:[e.jsx(l,{size:"sm",label:"Small"}),e.jsx(l,{size:"md",label:"Medium"}),e.jsx(l,{size:"lg",label:"Large"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Dark mode',
    description: 'Use dark theme across the application'
  }
}`,...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...a.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Accept the terms',
    error: true,
    errorMessage: 'You must accept the terms to continue'
  },
  parameters: {
    a11y: {
      config: {
        // False positive: axe's label-title-only reads only the first <label for> of the input,
        // which is the empty track. The accessible name joins both labels and is "Accept the
        // terms". Evidence: changes/2026-12-07-a11y-semantics/04-verify/round-02-fix.md
        rules: [{
          id: 'label-title-only',
          enabled: false
        }]
      }
    }
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-4">
      <Toggle size="sm" label="Small" />
      <Toggle size="md" label="Medium" />
      <Toggle size="lg" label="Large" />
    </div>
}`,...o.parameters?.docs?.source}}};const b=["Default","WithDescription","Disabled","WithError","AllSizes"];export{o as AllSizes,r as Default,a as Disabled,s as WithDescription,t as WithError,b as __namedExportsOrder,u as default};
