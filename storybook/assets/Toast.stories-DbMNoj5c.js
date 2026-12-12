import{j as e}from"./jsx-runtime-reCDfXhB.js";import{r as f}from"./iframe-Bp0uo_EZ.js";import{T as m,u as v}from"./Toast-C02PWurY.js";import{t as o}from"./toast-api-BBq-Sx_H.js";import{B as a}from"./Button-fb555DDo.js";import{M as x}from"./Modal-BFFn0fM-.js";import{I as g}from"./Input-BRpyaLnu.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./LocaleProvider-Be5HqNGs.js";import"./info-DIiuWV6z.js";import"./createLucideIcon-BGfx4dns.js";import"./triangle-alert-BcFEGuUE.js";import"./circle-alert-Dy2uVQJX.js";import"./loader-circle-BRE1_goH.js";import"./x-Dbkrp82y.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BbdQ2M8w.js";import"./chunk-XFBFMRZK-DQ2eXkG0.js";import"./use-has-mounted-BYsbQQWB.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./field-a11y-DrfgzUAF.js";import"./use-is-client-CNgnjpP1.js";const{expect:l,userEvent:d,within:c}=__STORYBOOK_MODULE_TEST__,Y={title:"Feedback/Toast",component:m,parameters:{layout:"padded"},beforeEach:()=>()=>o.dismissAll()},w=()=>{const t=v();return e.jsxs("div",{className:"space-y-2",children:[e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(a,{variant:"primary",onClick:()=>t.success("Saved successfully"),children:"Success"}),e.jsx(a,{variant:"destructive",onClick:()=>t.error("Something went wrong"),children:"Error"}),e.jsx(a,{variant:"outline",onClick:()=>t.warning("Trial expires soon"),children:"Warning"}),e.jsx(a,{variant:"secondary",onClick:()=>t.info("New version available"),children:"Info"}),e.jsx(a,{variant:"outline",onClick:()=>t.loading("Uploading...",{description:"This stays until dismissed"}),children:"Loading"}),e.jsx(a,{variant:"ghost",onClick:()=>t.dismissAll(),children:"Dismiss all"})]}),e.jsx(m,{position:"top-right"})]})},r={render:()=>e.jsx(w,{}),play:async({canvasElement:t})=>{const n=c(t);await d.click(n.getByRole("button",{name:"Success"})),await d.click(n.getByRole("button",{name:"Error"})),await l(await n.findByRole("status")).toHaveTextContent("Saved successfully"),await l(await n.findByRole("alert")).toHaveTextContent("Something went wrong")}};o.configure({formatError:t=>t.detail??(t instanceof Error?t.message:String(t))});const h=()=>e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(a,{variant:"destructive",onClick:()=>o.fromError(new Error("Connection timed out"),{prefix:"Failed to save"}),children:"Error instance"}),e.jsx(a,{variant:"outline",onClick:()=>o.fromError({detail:"quota exceeded (429)"},{prefix:"Upload failed"}),children:"API envelope (custom formatError)"}),e.jsx(a,{variant:"ghost",onClick:()=>o.fromError({opaque:!0},{prefix:"Sync failed"}),children:"Unparseable → prefix only"}),e.jsx(m,{position:"top-right"})]}),s={render:()=>e.jsx(h,{})},E=()=>{const[t,n]=f.useState(!1);return e.jsxs(e.Fragment,{children:[e.jsx(a,{onClick:()=>n(!0),children:"Edit list"}),e.jsx(m,{}),e.jsx(x,{open:t,title:"Edit list",onClose:()=>n(!1),onSubmit:p=>{p.preventDefault(),o.success("Draft saved")},footer:e.jsx(a,{type:"submit",children:"Save draft"}),children:e.jsxs("label",{className:"flex flex-col gap-1",children:["List name",e.jsx(g,{name:"name",defaultValue:"Weekly shopping",required:!0})]})})]})},i={render:()=>e.jsx(E,{}),play:async({canvasElement:t})=>{const n=c(t),p=c(t.ownerDocument.body);await d.click(n.getByRole("button",{name:"Edit list"}));const u=await p.findByRole("dialog",{name:"Edit list"});await d.click(c(u).getByRole("button",{name:"Save draft"})),await l(await n.findByRole("status")).toHaveTextContent("Draft saved"),await l(u).toBeVisible()}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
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
}`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <FromErrorDemo />
}`,...s.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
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
}`,...i.parameters?.docs?.source}}};const z=["Default","FromError","WhileEditing"];export{r as Default,s as FromError,i as WhileEditing,z as __namedExportsOrder,Y as default};
