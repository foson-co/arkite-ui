import{j as e}from"./jsx-runtime-DSKd13jk.js";import{T as l}from"./Textarea-B8oeYTQ8.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";const T={title:"Form/Textarea",component:l,argTypes:{size:{control:"select",options:["sm","md","lg"]}}},r={args:{placeholder:"Type your message here..."}},a={render:()=>e.jsxs("div",{className:"w-[400px] max-w-[calc(100vw-2rem)] space-y-4",children:[e.jsx(l,{size:"sm",placeholder:"Small textarea"}),e.jsx(l,{size:"md",placeholder:"Medium textarea (default)"}),e.jsx(l,{size:"lg",placeholder:"Large textarea"})]})},s={args:{error:!0,errorMessage:"This field is required.",placeholder:"Enter description...",defaultValue:"","aria-label":"Description"}},t={args:{disabled:!0,defaultValue:"This textarea is disabled.","aria-label":"Description"}},o={args:{autoResize:!0,placeholder:"This textarea grows as you type..."}},c={args:{placeholder:"Max 200 characters...",maxLength:200}},i={args:{rows:8,placeholder:"Textarea with 8 rows..."}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Type your message here...'
  }
}`,...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-[400px] max-w-[calc(100vw-2rem)] space-y-4">
      <Textarea size="sm" placeholder="Small textarea" />
      <Textarea size="md" placeholder="Medium textarea (default)" />
      <Textarea size="lg" placeholder="Large textarea" />
    </div>
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    error: true,
    errorMessage: 'This field is required.',
    placeholder: 'Enter description...',
    defaultValue: '',
    'aria-label': 'Description'
  }
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    defaultValue: 'This textarea is disabled.',
    'aria-label': 'Description'
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    autoResize: true,
    placeholder: 'This textarea grows as you type...'
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Max 200 characters...',
    maxLength: 200
  }
}`,...c.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    rows: 8,
    placeholder: 'Textarea with 8 rows...'
  }
}`,...i.parameters?.docs?.source}}};const w=["Default","Sizes","WithError","Disabled","AutoResize","WithMaxLength","CustomRows"];export{o as AutoResize,i as CustomRows,r as Default,t as Disabled,a as Sizes,s as WithError,c as WithMaxLength,w as __namedExportsOrder,T as default};
