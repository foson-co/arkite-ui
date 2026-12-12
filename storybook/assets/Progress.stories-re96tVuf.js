import{j as e}from"./jsx-runtime-DgecpEhr.js";import{P as a,C as s}from"./Progress-BZ64hmNa.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./LocaleProvider-CoeovHnX.js";const b={title:"Feedback/Progress",component:a,argTypes:{value:{control:{type:"range",min:0,max:100}},size:{control:"select",options:["sm","md","lg"]},variant:{control:"select",options:["default","success","warning","destructive"]},showLabel:{control:"boolean"},indeterminate:{control:"boolean"},striped:{control:"boolean"},animated:{control:"boolean"}},args:{value:60,size:"md",variant:"default","aria-label":"Progress"}},o={decorators:[r=>e.jsx("div",{className:"w-72",children:r()})]},t={args:{showLabel:!0,value:75},decorators:[r=>e.jsx("div",{className:"w-72",children:r()})]},l={args:{indeterminate:!0},decorators:[r=>e.jsx("div",{className:"w-72",children:r()})]},n={args:{striped:!0,animated:!0,value:65},decorators:[r=>e.jsx("div",{className:"w-72",children:r()})]},i={render:()=>e.jsxs("div",{className:"w-72 space-y-3",children:[e.jsx(a,{value:80,variant:"default",showLabel:!0,"aria-label":"Default progress"}),e.jsx(a,{value:60,variant:"success",showLabel:!0,"aria-label":"Success progress"}),e.jsx(a,{value:40,variant:"warning",showLabel:!0,"aria-label":"Warning progress"}),e.jsx(a,{value:20,variant:"destructive",showLabel:!0,"aria-label":"Destructive progress"})]})},c={render:()=>e.jsxs("div",{className:"flex items-center gap-4",children:[e.jsx(s,{value:25,showLabel:!0,"aria-label":"Progress at 25%"}),e.jsx(s,{value:50,variant:"success",showLabel:!0,"aria-label":"Success progress"}),e.jsx(s,{value:75,variant:"warning",showLabel:!0,"aria-label":"Warning progress"}),e.jsx(s,{indeterminate:!0,"aria-label":"Loading"})]})};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  decorators: [Story => <div className="w-72">{Story()}</div>]
}`,...o.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    showLabel: true,
    value: 75
  },
  decorators: [Story => <div className="w-72">{Story()}</div>]
}`,...t.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    indeterminate: true
  },
  decorators: [Story => <div className="w-72">{Story()}</div>]
}`,...l.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    striped: true,
    animated: true,
    value: 65
  },
  decorators: [Story => <div className="w-72">{Story()}</div>]
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-72 space-y-3">
      <Progress value={80} variant="default" showLabel aria-label="Default progress" />
      <Progress value={60} variant="success" showLabel aria-label="Success progress" />
      <Progress value={40} variant="warning" showLabel aria-label="Warning progress" />
      <Progress value={20} variant="destructive" showLabel aria-label="Destructive progress" />
    </div>
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-4">
      <CircularProgress value={25} showLabel aria-label="Progress at 25%" />
      <CircularProgress value={50} variant="success" showLabel aria-label="Success progress" />
      <CircularProgress value={75} variant="warning" showLabel aria-label="Warning progress" />
      <CircularProgress indeterminate aria-label="Loading" />
    </div>
}`,...c.parameters?.docs?.source}}};const w=["Default","WithLabel","Indeterminate","Striped","AllVariants","Circular"];export{i as AllVariants,c as Circular,o as Default,l as Indeterminate,n as Striped,t as WithLabel,w as __namedExportsOrder,b as default};
