import{j as e}from"./jsx-runtime-g8mjEmdK.js";import{A as r}from"./Alert-DO-PoO0m.js";import"./iframe-bkjjx13o.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./LocaleProvider-BsL2sYBE.js";import"./circle-alert-CHlpZcmJ.js";import"./createLucideIcon-C6SPQ7GB.js";import"./triangle-alert-COhzzRxo.js";import"./info-s1A__J1n.js";import"./x-B09bYAjL.js";const A={title:"Feedback/Alert",component:r,argTypes:{variant:{control:"select",options:["info","success","warning","destructive"]},dismissible:{control:"boolean"}},args:{variant:"info",title:"Heads up!",children:"You can add components to your app using the CLI."}},s={},a={args:{variant:"success",title:"Success!",children:"Your changes have been saved."}},t={args:{variant:"warning",title:"Warning",children:"Your trial expires in 3 days."}},n={args:{variant:"destructive",title:"Error",children:"Something went wrong. Please try again."}},i={args:{dismissible:!0}},o={render:()=>e.jsxs("div",{className:"w-96 space-y-3",children:[e.jsx(r,{variant:"info",title:"Info",children:"Informational message."}),e.jsx(r,{variant:"success",title:"Success",children:"Operation completed."}),e.jsx(r,{variant:"warning",title:"Warning",children:"Please review carefully."}),e.jsx(r,{variant:"destructive",title:"Error",children:"Something went wrong."})]})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:"{}",...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'success',
    title: 'Success!',
    children: 'Your changes have been saved.'
  }
}`,...a.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'warning',
    title: 'Warning',
    children: 'Your trial expires in 3 days.'
  }
}`,...t.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'destructive',
    title: 'Error',
    children: 'Something went wrong. Please try again.'
  }
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    dismissible: true
  }
}`,...i.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-96 space-y-3">
      <Alert variant="info" title="Info">
        Informational message.
      </Alert>
      <Alert variant="success" title="Success">
        Operation completed.
      </Alert>
      <Alert variant="warning" title="Warning">
        Please review carefully.
      </Alert>
      <Alert variant="destructive" title="Error">
        Something went wrong.
      </Alert>
    </div>
}`,...o.parameters?.docs?.source}}};const x=["Info","Success","Warning","Destructive","Dismissible","AllVariants"];export{o as AllVariants,n as Destructive,i as Dismissible,s as Info,a as Success,t as Warning,x as __namedExportsOrder,A as default};
