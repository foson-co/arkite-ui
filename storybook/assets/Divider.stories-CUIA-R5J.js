import{j as e}from"./jsx-runtime-reCDfXhB.js";import{D as s}from"./Divider-CnuDoXyz.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";const d={title:"Layout/Divider",component:s,argTypes:{orientation:{control:"select",options:["horizontal","vertical"]},labelPosition:{control:"select",options:["left","center","right"]}}},a={render:()=>e.jsxs("div",{className:"w-64",children:[e.jsx("p",{className:"mb-2 text-sm",children:"Above"}),e.jsx(s,{}),e.jsx("p",{className:"mt-2 text-sm",children:"Below"})]})},r={render:()=>e.jsx("div",{className:"w-64",children:e.jsx(s,{label:"OR"})})},t={render:()=>e.jsxs("div",{className:"w-64 space-y-4",children:[e.jsx(s,{label:"Left",labelPosition:"left"}),e.jsx(s,{label:"Center",labelPosition:"center"}),e.jsx(s,{label:"Right",labelPosition:"right"})]})},i={render:()=>e.jsxs("div",{className:"flex h-8 items-center gap-2",children:[e.jsx("span",{className:"text-sm",children:"Home"}),e.jsx(s,{orientation:"vertical"}),e.jsx("span",{className:"text-sm",children:"Settings"}),e.jsx(s,{orientation:"vertical"}),e.jsx("span",{className:"text-sm",children:"Profile"})]})};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-64">
      <p className="mb-2 text-sm">Above</p>
      <Divider />
      <p className="mt-2 text-sm">Below</p>
    </div>
}`,...a.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-64">
      <Divider label="OR" />
    </div>
}`,...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-64 space-y-4">
      <Divider label="Left" labelPosition="left" />
      <Divider label="Center" labelPosition="center" />
      <Divider label="Right" labelPosition="right" />
    </div>
}`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex h-8 items-center gap-2">
      <span className="text-sm">Home</span>
      <Divider orientation="vertical" />
      <span className="text-sm">Settings</span>
      <Divider orientation="vertical" />
      <span className="text-sm">Profile</span>
    </div>
}`,...i.parameters?.docs?.source}}};const p=["Default","WithLabel","LabelPositions","Vertical"];export{a as Default,t as LabelPositions,i as Vertical,r as WithLabel,p as __namedExportsOrder,d as default};
