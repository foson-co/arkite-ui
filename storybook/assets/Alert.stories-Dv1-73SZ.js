import{j as e}from"./jsx-runtime-DSKd13jk.js";import{A as r}from"./Alert-BnrgknGD.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./circle-alert-CBa_ngBZ.js";import"./createLucideIcon-DD7P4Qyv.js";import"./triangle-alert-CBncPY6H.js";import"./info-BQ578g8T.js";import"./x-B08VmkAG.js";const y={title:"Feedback/Alert",component:r,argTypes:{variant:{control:"select",options:["info","success","warning","destructive"]},dismissible:{control:"boolean"}},args:{variant:"info",title:"Heads up!",children:"You can add components to your app using the CLI."}},a={},s={args:{variant:"success",title:"Success!",children:"Your changes have been saved."}},t={args:{variant:"warning",title:"Warning",children:"Your trial expires in 3 days."}},n={args:{variant:"destructive",title:"Error",children:"Something went wrong. Please try again."}},i={args:{dismissible:!0}},o={parameters:{layout:"padded"},render:()=>e.jsxs("div",{className:"mx-auto max-w-96 space-y-3",children:[e.jsx(r,{variant:"info",title:"Info",children:"Informational message."}),e.jsx(r,{variant:"success",title:"Success",children:"Operation completed."}),e.jsx(r,{variant:"warning",title:"Warning",children:"Please review carefully."}),e.jsx(r,{variant:"destructive",title:"Error",children:"Something went wrong."})]})};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:"{}",...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'success',
    title: 'Success!',
    children: 'Your changes have been saved.'
  }
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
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
  parameters: {
    layout: 'padded'
  },
  render: () => <div className="mx-auto max-w-96 space-y-3">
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
}`,...o.parameters?.docs?.source}}};const b=["Info","Success","Warning","Destructive","Dismissible","AllVariants"];export{o as AllVariants,n as Destructive,i as Dismissible,a as Info,s as Success,t as Warning,b as __namedExportsOrder,y as default};
