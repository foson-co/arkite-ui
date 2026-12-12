import{j as e}from"./jsx-runtime-reCDfXhB.js";import{S as c}from"./SearchInput-CB1yovzd.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./LocaleProvider-Be5HqNGs.js";import"./search-B5tmjRWA.js";import"./createLucideIcon-BGfx4dns.js";import"./loader-circle-BRE1_goH.js";import"./x-Dbkrp82y.js";const x={title:"Form/SearchInput",component:c,argTypes:{size:{control:"select",options:["sm","md","lg"]},loading:{control:"boolean"},clearable:{control:"boolean"},disabled:{control:"boolean"}},args:{placeholder:"Search...",size:"md"}},r={},o={args:{loading:!0}},a={args:{debounce:300,placeholder:"Search with 300ms debounce..."}},s={render:()=>e.jsxs("div",{className:"flex w-72 flex-col gap-3",children:[e.jsx(c,{size:"sm",placeholder:"Small"}),e.jsx(c,{size:"md",placeholder:"Medium"}),e.jsx(c,{size:"lg",placeholder:"Large"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true
  }
}`,...o.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    debounce: 300,
    placeholder: 'Search with 300ms debounce...'
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex w-72 flex-col gap-3">
      <SearchInput size="sm" placeholder="Small" />
      <SearchInput size="md" placeholder="Medium" />
      <SearchInput size="lg" placeholder="Large" />
    </div>
}`,...s.parameters?.docs?.source}}};const b=["Default","Loading","WithDebounce","AllSizes"];export{s as AllSizes,r as Default,o as Loading,a as WithDebounce,b as __namedExportsOrder,x as default};
