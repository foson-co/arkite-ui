import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as f}from"./iframe-DctACU0w.js";import{T as d,u as v}from"./Toast-tbgflRHG.js";import{t as o}from"./toast-api-BVxYaTPI.js";import{B as a}from"./Button-B6F2axdk.js";import{M as x}from"./Modal-DDtnNXIP.js";import{I as g}from"./Input-DCBFMZKm.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./loader-circle-BKJFPFiu.js";import"./createLucideIcon-DD7P4Qyv.js";import"./info-BQ578g8T.js";import"./triangle-alert-CBncPY6H.js";import"./circle-alert-CBa_ngBZ.js";import"./x-B08VmkAG.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./use-is-client-CaZ78-3i.js";const{expect:l,userEvent:m,within:c}=__STORYBOOK_MODULE_TEST__,Z={title:"Feedback/Toast",component:d,parameters:{layout:"padded"},beforeEach:()=>()=>o.dismissAll()},w=()=>{const t=v();return e.jsxs("div",{className:"space-y-2",children:[e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(a,{variant:"primary",onClick:()=>t.success("Saved successfully"),children:"Success"}),e.jsx(a,{variant:"destructive",onClick:()=>t.error("Something went wrong"),children:"Error"}),e.jsx(a,{variant:"outline",onClick:()=>t.warning("Trial expires soon"),children:"Warning"}),e.jsx(a,{variant:"secondary",onClick:()=>t.info("New version available"),children:"Info"}),e.jsx(a,{variant:"outline",onClick:()=>t.loading("Uploading...",{description:"This stays until dismissed"}),children:"Loading"}),e.jsx(a,{variant:"ghost",onClick:()=>t.dismissAll(),children:"Dismiss all"})]}),e.jsx(d,{position:"top-right"})]})},r={render:()=>e.jsx(w,{}),play:async({canvasElement:t})=>{const n=c(t);await m.click(n.getByRole("button",{name:"Success"})),await m.click(n.getByRole("button",{name:"Error"})),await l(await n.findByRole("status")).toHaveTextContent("Saved successfully"),await l(await n.findByRole("alert")).toHaveTextContent("Something went wrong")}};o.configure({formatError:t=>t.detail??(t instanceof Error?t.message:String(t))});const h=()=>e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(a,{variant:"destructive",onClick:()=>o.fromError(new Error("Connection timed out"),{prefix:"Failed to save"}),children:"Error instance"}),e.jsx(a,{variant:"outline",onClick:()=>o.fromError({detail:"quota exceeded (429)"},{prefix:"Upload failed"}),children:"API envelope (custom formatError)"}),e.jsx(a,{variant:"ghost",onClick:()=>o.fromError({opaque:!0},{prefix:"Sync failed"}),children:"Unparseable → prefix only"}),e.jsx(d,{position:"top-right"})]}),i={render:()=>e.jsx(h,{})},E=()=>{const[t,n]=f.useState(!1);return e.jsxs(e.Fragment,{children:[e.jsx(a,{onClick:()=>n(!0),children:"Edit list"}),e.jsx(d,{}),e.jsx(x,{open:t,title:"Edit list",onClose:()=>n(!1),onSubmit:p=>{p.preventDefault(),o.success("Draft saved")},footer:e.jsx(a,{type:"submit",children:"Save draft"}),children:e.jsxs("label",{className:"flex flex-col gap-1",children:["List name",e.jsx(g,{name:"name",defaultValue:"Weekly shopping",required:!0})]})})]})},s={render:()=>e.jsx(E,{}),play:async({canvasElement:t})=>{const n=c(t),p=c(t.ownerDocument.body);await m.click(n.getByRole("button",{name:"Edit list"}));const u=await p.findByRole("dialog",{name:"Edit list"});await m.click(c(u).getByRole("button",{name:"Save draft"})),await l(await n.findByRole("status")).toHaveTextContent("Draft saved"),await l(u).toBeVisible()}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <ToastDemo />,
  // Shows one status and one alert toast, so the axe run after the play sees both
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: 'Success'
    }));
    await userEvent.click(canvas.getByRole('button', {
      name: 'Error'
    }));
    await expect(await canvas.findByRole('status')).toHaveTextContent('Saved successfully');
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Something went wrong');
  }
}`,...r.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <FromErrorDemo />
}`,...i.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <WhileEditingDemo />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', {
      name: 'Edit list'
    }));
    const dialog = await page.findByRole('dialog', {
      name: 'Edit list'
    });
    await userEvent.click(within(dialog).getByRole('button', {
      name: 'Save draft'
    }));
    await expect(await canvas.findByRole('status')).toHaveTextContent('Draft saved');
    await expect(dialog).toBeVisible();
  }
}`,...s.parameters?.docs?.source}}};const $=["Default","FromError","WhileEditing"];export{r as Default,i as FromError,s as WhileEditing,$ as __namedExportsOrder,Z as default};
