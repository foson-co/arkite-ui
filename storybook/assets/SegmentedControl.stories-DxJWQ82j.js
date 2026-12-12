import{j as a}from"./jsx-runtime-reCDfXhB.js";import{r as m}from"./iframe-Bp0uo_EZ.js";import{S as s}from"./SegmentedControl-BDKUStC4.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";const j={title:"Primitives/SegmentedControl",component:s,argTypes:{size:{control:"select",options:["sm","md","lg"]},fullWidth:{control:"boolean"},disabled:{control:"boolean"}},args:{size:"md",options:[{value:"list",label:"List"},{value:"grid",label:"Grid"},{value:"board",label:"Board"}],value:"list",onChange:()=>{}}},e=r=>{const[p,g]=m.useState(r.value);return a.jsx(s,{...r,value:p,onChange:g})},o={render:e},l={args:{size:"sm"},render:e},n={args:{size:"lg"},render:e},t={args:{fullWidth:!0},render:e,parameters:{layout:"padded"}},d={args:{disabled:!0},render:e},i={args:{options:[{value:"table",label:"Table"},{value:"card",label:"Card"}],value:"table"},render:e},c={args:{options:[{value:"all",label:"All"},{value:"active",label:"Active"},{value:"archived",label:"Archived",disabled:!0}],value:"all"},render:e};function h(){const r=[{value:"a",label:"Option A"},{value:"b",label:"Option B"},{value:"c",label:"Option C"}],[p,g]=m.useState("a"),[v,b]=m.useState("a"),[S,C]=m.useState("a");return a.jsxs("div",{className:"flex flex-col items-start gap-4",children:[a.jsx(s,{size:"sm",options:r,value:p,onChange:g}),a.jsx(s,{size:"md",options:r,value:v,onChange:b}),a.jsx(s,{size:"lg",options:r,value:S,onChange:C})]})}const u={render:h};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: ControlledDemo
}`,...o.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm'
  },
  render: ControlledDemo
}`,...l.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'lg'
  },
  render: ControlledDemo
}`,...n.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    fullWidth: true
  },
  render: ControlledDemo,
  parameters: {
    layout: 'padded'
  }
}`,...t.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  },
  render: ControlledDemo
}`,...d.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    options: [{
      value: 'table',
      label: 'Table'
    }, {
      value: 'card',
      label: 'Card'
    }],
    value: 'table'
  },
  render: ControlledDemo
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    options: [{
      value: 'all',
      label: 'All'
    }, {
      value: 'active',
      label: 'Active'
    }, {
      value: 'archived',
      label: 'Archived',
      disabled: true
    }],
    value: 'all'
  },
  render: ControlledDemo
}`,...c.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: AllSizesDemo
}`,...u.parameters?.docs?.source}}};const W=["Default","Small","Large","FullWidth","Disabled","TwoOptions","WithDisabledOption","AllSizes"];export{u as AllSizes,o as Default,d as Disabled,t as FullWidth,n as Large,l as Small,i as TwoOptions,c as WithDisabledOption,W as __namedExportsOrder,j as default};
