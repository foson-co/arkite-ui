import{j as e}from"./jsx-runtime-DSKd13jk.js";import{a,b as s}from"./Stat-DuO8e3b5.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./minus-CjwxndxK.js";import"./createLucideIcon-DD7P4Qyv.js";import"./trending-up-BMDtMLmK.js";const v={title:"Data Display/StatCard",component:a,args:{label:"Total Revenue",value:"$45,231",change:"+20.1%",trend:"up"}},r={},t={args:{label:"Bounce Rate",value:"42.5%",change:"-4.3%",trend:"down"}},o={args:{loading:!0}},n={render:()=>e.jsxs(s,{columns:4,children:[e.jsx(a,{label:"Total Users",value:"2,420",change:"+12%",trend:"up"}),e.jsx(a,{label:"Active Now",value:"573",change:"+8%",trend:"up"}),e.jsx(a,{label:"Revenue",value:"$45.2K",change:"-2%",trend:"down"}),e.jsx(a,{label:"Conversion",value:"3.2%",trend:"neutral"})]}),parameters:{layout:"padded"}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Bounce Rate',
    value: '42.5%',
    change: '-4.3%',
    trend: 'down'
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true
  }
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <StatGroup columns={4}>
      <StatCard label="Total Users" value="2,420" change="+12%" trend="up" />
      <StatCard label="Active Now" value="573" change="+8%" trend="up" />
      <StatCard label="Revenue" value="$45.2K" change="-2%" trend="down" />
      <StatCard label="Conversion" value="3.2%" trend="neutral" />
    </StatGroup>,
  parameters: {
    layout: 'padded'
  }
}`,...n.parameters?.docs?.source}}};const S=["Default","TrendDown","Loading","Group"];export{r as Default,n as Group,o as Loading,t as TrendDown,S as __namedExportsOrder,v as default};
