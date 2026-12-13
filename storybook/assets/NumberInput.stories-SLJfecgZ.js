import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as t}from"./iframe-DctACU0w.js";import{N as a}from"./NumberInput-CIqt6k_h.js";import"./preload-helper-PPVm8Dsz.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./LocaleProvider-DH0RxYug.js";import"./createLucideIcon-DD7P4Qyv.js";import"./chevron-down-DJuhRBXB.js";const I={title:"Form/NumberInput",component:a,parameters:{layout:"centered"}},u=()=>{const[r,s]=t.useState(42);return e.jsxs("div",{className:"w-64",children:[e.jsx(a,{value:r,onChange:s,placeholder:"Enter number","aria-label":"Number input"}),e.jsxs("p",{className:"text-muted-foreground mt-2 text-xs",children:["Value: ",r??"null"]})]})},l=()=>{const[r,s]=t.useState(5);return e.jsxs("div",{className:"w-64",children:[e.jsx(a,{value:r,onChange:s,min:0,max:10,step:1,"aria-label":"Number with range"}),e.jsx("p",{className:"text-muted-foreground mt-2 text-xs",children:"Range: 0–10"})]})},n=()=>{const[r,s]=t.useState(99.99);return e.jsx("div",{className:"w-64",children:e.jsx(a,{value:r,onChange:s,prefix:"$",precision:2,min:0,step:.01,"aria-label":"Amount"})})},o=()=>{const[r,s]=t.useState(75);return e.jsx("div",{className:"w-64",children:e.jsx(a,{value:r,onChange:s,suffix:"%",min:0,max:100,step:5,"aria-label":"Percentage"})})},m=()=>{const[r,s]=t.useState(100);return e.jsx("div",{className:"w-64",children:e.jsx(a,{value:r,onChange:s,controls:!1,"aria-label":"Number input"})})},i=()=>e.jsxs("div",{className:"flex w-64 flex-col gap-3",children:[e.jsx(a,{defaultValue:10,size:"sm",placeholder:"Small","aria-label":"Small number input"}),e.jsx(a,{defaultValue:20,size:"md",placeholder:"Medium","aria-label":"Medium number input"}),e.jsx(a,{defaultValue:30,size:"lg",placeholder:"Large","aria-label":"Large number input"})]}),c=()=>e.jsx("div",{className:"w-64",children:e.jsx(a,{defaultValue:-5,error:!0,errorMessage:"Value must be positive",min:0,"aria-label":"Number input"})}),p=()=>e.jsx("div",{className:"w-64",children:e.jsx(a,{defaultValue:42,disabled:!0,"aria-label":"Number input"})});u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`() => {
  const [value, setValue] = useState<number | null>(42);
  return <div className="w-64">
      <NumberInput value={value} onChange={setValue} placeholder="Enter number" aria-label="Number input" />
      <p className="text-muted-foreground mt-2 text-xs">Value: {value ?? 'null'}</p>
    </div>;
}`,...u.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`() => {
  const [value, setValue] = useState<number | null>(5);
  return <div className="w-64">
      <NumberInput value={value} onChange={setValue} min={0} max={10} step={1} aria-label="Number with range" />
      <p className="text-muted-foreground mt-2 text-xs">Range: 0–10</p>
    </div>;
}`,...l.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`() => {
  const [value, setValue] = useState<number | null>(99.99);
  return <div className="w-64">
      <NumberInput value={value} onChange={setValue} prefix="$" precision={2} min={0} step={0.01} aria-label="Amount" />
    </div>;
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`() => {
  const [value, setValue] = useState<number | null>(75);
  return <div className="w-64">
      <NumberInput value={value} onChange={setValue} suffix="%" min={0} max={100} step={5} aria-label="Percentage" />
    </div>;
}`,...o.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`() => {
  const [value, setValue] = useState<number | null>(100);
  return <div className="w-64">
      <NumberInput value={value} onChange={setValue} controls={false} aria-label="Number input" />
    </div>;
}`,...m.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`() => <div className="flex w-64 flex-col gap-3">
    <NumberInput defaultValue={10} size="sm" placeholder="Small" aria-label="Small number input" />
    <NumberInput defaultValue={20} size="md" placeholder="Medium" aria-label="Medium number input" />
    <NumberInput defaultValue={30} size="lg" placeholder="Large" aria-label="Large number input" />
  </div>`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`() => <div className="w-64">
    <NumberInput defaultValue={-5} error errorMessage="Value must be positive" min={0} aria-label="Number input" />
  </div>`,...c.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`() => <div className="w-64">
    <NumberInput defaultValue={42} disabled aria-label="Number input" />
  </div>`,...p.parameters?.docs?.source}}};const M=["Default","WithMinMax","Currency","Percentage","WithoutControls","Sizes","Error","Disabled"];export{n as Currency,u as Default,p as Disabled,c as Error,o as Percentage,i as Sizes,l as WithMinMax,m as WithoutControls,M as __namedExportsOrder,I as default};
