import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as d}from"./iframe-DctACU0w.js";import{S as t}from"./Steps-t1eIqqcs.js";import{B as m}from"./Button-B6F2axdk.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./item-action-tJfgV-eJ.js";import"./field-a11y-l0mwovqb.js";import"./LocaleProvider-DH0RxYug.js";import"./triangle-alert-CBncPY6H.js";import"./createLucideIcon-DD7P4Qyv.js";import"./x-B08VmkAG.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const M={title:"Data Display/Steps",component:t},r=[{label:"Account",description:"Create your account"},{label:"Profile",description:"Complete your profile"},{label:"Settings",description:"Configure preferences"},{label:"Done",description:"Ready to go"}],b=()=>{const[s,a]=d.useState(1);return e.jsxs("div",{className:"space-y-6",children:[e.jsx(t,{steps:r,currentStep:s}),e.jsxs("div",{className:"flex gap-2",children:[e.jsx(m,{variant:"outline",size:"sm",onClick:()=>a(Math.max(0,s-1)),disabled:s===0,children:"Back"}),e.jsx(m,{size:"sm",onClick:()=>a(Math.min(r.length,s+1)),disabled:s>=r.length,children:"Next"})]})]})},c=()=>e.jsx(b,{}),x=()=>{const[s,a]=d.useState(2);return e.jsxs("div",{className:"space-y-6",children:[e.jsx(t,{steps:r,currentStep:s,orientation:"vertical"}),e.jsxs("div",{className:"flex gap-2",children:[e.jsx(m,{variant:"outline",size:"sm",onClick:()=>a(Math.max(0,s-1)),children:"Back"}),e.jsx(m,{size:"sm",onClick:()=>a(Math.min(r.length,s+1)),children:"Next"})]})]})},l=()=>e.jsx(x,{}),n=()=>e.jsx(t,{steps:r,currentStep:r.length}),p=()=>e.jsx(t,{steps:r,currentStep:1,size:"sm"}),u=[{label:"Basics",description:"Name and category"},{label:"Images",description:"At least one photo",status:"warning",hint:"Two images are smaller than 800 × 800"},{label:"Price",description:"Price and stock",status:"complete"},{label:"Review",description:"Submit for review"}],i=()=>e.jsxs("div",{className:"space-y-8",children:[e.jsx(t,{steps:u,currentStep:1}),e.jsx(t,{steps:[{label:"Upload",status:"complete"},{label:"Validate",status:"destructive",hint:"3 rows failed validation"},{label:"Import"}],currentStep:2,orientation:"vertical"})]}),g=()=>{const[s,a]=d.useState(1);return e.jsx(t,{currentStep:s,steps:u.map((S,h)=>({...S,onClick:()=>a(h)}))})},o=()=>e.jsxs("div",{className:"space-y-8",children:[e.jsx(g,{}),e.jsx(t,{currentStep:2,steps:[{label:"Basics",href:"#basics"},{label:"Images",href:"#images",status:"warning",hint:"Images too small"},{label:"Price",href:"#price"},{label:"Review"}]})]});c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:"() => <InteractiveDemo />",...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:"() => <VerticalDemo />",...l.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:"() => <Steps steps={steps} currentStep={steps.length} />",...n.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:'() => <Steps steps={steps} currentStep={1} size="sm" />',...p.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`() => <div className="space-y-8">
    <Steps steps={listingSteps} currentStep={1} />
    <Steps steps={[{
    label: 'Upload',
    status: 'complete'
  }, {
    label: 'Validate',
    status: 'destructive',
    hint: '3 rows failed validation'
  }, {
    label: 'Import'
  }]} currentStep={2} orientation="vertical" />
  </div>`,...i.parameters?.docs?.source},description:{story:"Each step may set its own `status`; `warning` and `destructive` have their own icons.",...i.parameters?.docs?.description}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`() => <div className="space-y-8">
    <ClickableDemo />
    <Steps currentStep={2} steps={[{
    label: 'Basics',
    href: '#basics'
  }, {
    label: 'Images',
    href: '#images',
    status: 'warning',
    hint: 'Images too small'
  }, {
    label: 'Price',
    href: '#price'
  }, {
    label: 'Review'
  }]} />
  </div>`,...o.parameters?.docs?.source},description:{story:"Steps with `onClick` render their label as a button; with `href`, as a link.",...o.parameters?.docs?.description}}};const H=["Horizontal","Vertical","AllComplete","Small","PerStepStatus","ClickableSteps"];export{n as AllComplete,o as ClickableSteps,c as Horizontal,i as PerStepStatus,p as Small,l as Vertical,H as __namedExportsOrder,M as default};
