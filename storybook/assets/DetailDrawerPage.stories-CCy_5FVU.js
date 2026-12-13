import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as l}from"./iframe-DctACU0w.js";import{u as T}from"./chunk-EKHLX6KH-BDTT3eyy.js";import{P as O}from"./PageHeader-CUOltWJH.js";import{B as j}from"./Button-B6F2axdk.js";import{t as k}from"./toast-api-BVxYaTPI.js";import{B as N}from"./Badge-BVp6gm-v.js";import{C as P}from"./Card-DMTaMAkY.js";import{a as q,D as m}from"./DescriptionList-EI8fpQnE.js";import{D as F}from"./Drawer-BAeDeuWo.js";import{b as I,F as x,d as h,a as v,g as U,f as L}from"./Form-DdUNjzbB.js";import{I as b}from"./Input-DCBFMZKm.js";import{T as M}from"./Textarea-B8oeYTQ8.js";import{C as A}from"./ConfirmDialog-reKo5Tvi.js";import{T as H}from"./Toast-tbgflRHG.js";function K({open:n=!0,dirty:r,busy:a=!1,onClose:f}){const[w,i]=l.useState(!1),t=n&&r&&w,o=a||t;l.useEffect(()=>{(!n||!r)&&i(!1)},[n,r]);const d=()=>{!n||o||(r?i(!0):f())};return{requestClose:d,surfaceProps:{open:n,onClose:d,closeOnEscape:!o,closeOnBackdropClick:!o,showCloseButton:!o},confirmationProps:{open:t,loading:a,onClose:()=>{a||i(!1)},onConfirm:()=>{!t||a||(i(!1),f())},closeOnBackdropClick:!1}}}const _={name:"Ada Chen",email:"ada@northwind.example",company:"Northwind Trading",notes:"Prefers invoices in USD. Renewal due in Q4."};function E(){const n=l.useId(),r=T("(max-width: 767px), (max-height: 480px)"),[a,f]=l.useState(_),[w,i]=l.useState(!1),[t,o]=l.useState(_),[d,g]=l.useState(void 0),B=t.name!==a.name||t.email!==a.email||t.company!==a.company||t.notes!==a.notes,S=()=>{o(a),g(void 0),i(!0)},y=K({open:w,dirty:B,onClose:()=>i(!1)}),R=s=>{if(s.preventDefault(),!t.name.trim()){g("Name is required."),s.currentTarget.querySelector("input")?.focus();return}f(t),i(!1),k.success("Customer updated",{description:"Your changes have been saved."})};return e.jsxs("div",{"data-ark-touch":"",className:"ark-touch-page bg-background min-h-screen p-6",children:[e.jsxs("div",{className:"mx-auto flex max-w-3xl flex-col gap-4",children:[e.jsx(O,{title:a.name,description:a.company,badge:e.jsx(N,{variant:"success",children:"Active"}),onBack:()=>k.info("Back",{description:"Wire onBack to your router."}),actions:e.jsx(j,{onClick:S,children:"Edit"})}),e.jsx(P,{padding:"lg",children:e.jsxs(q,{children:[e.jsx(m,{label:"Name",value:a.name}),e.jsx(m,{label:"Email",value:a.email}),e.jsx(m,{label:"Company",value:a.company}),e.jsx(m,{label:"Notes",value:a.notes}),e.jsx(m,{label:"Status",children:e.jsx(N,{variant:"success",children:"Active"})})]})})]}),e.jsx(F,{...y.surfaceProps,title:"Edit customer",description:"Changes apply after you save.",position:r?"bottom":"right",className:r?"h-auto max-h-full rounded-t-2xl":void 0,size:"lg",footer:e.jsxs(L,{"data-ark-touch":"",className:"flex-wrap pt-0",children:[e.jsx(j,{type:"button",variant:"outline",onClick:y.requestClose,children:"Cancel"}),e.jsx(j,{type:"submit",form:n,children:"Save changes"})]}),children:e.jsxs(I,{"data-ark-touch":"",id:n,onSubmit:R,children:[e.jsxs(x,{name:"name",errorMessage:d,children:[e.jsx(h,{required:!0,children:"Name"}),e.jsx(v,{children:e.jsx(b,{value:t.name,error:!!d,onChange:s=>{o({...t,name:s.target.value}),g(void 0)}})}),e.jsx(U,{})]}),e.jsxs(x,{name:"email",children:[e.jsx(h,{required:!0,children:"Email"}),e.jsx(v,{children:e.jsx(b,{type:"email",value:t.email,onChange:s=>o({...t,email:s.target.value})})})]}),e.jsxs(x,{name:"company",children:[e.jsx(h,{children:"Company"}),e.jsx(v,{children:e.jsx(b,{value:t.company,onChange:s=>o({...t,company:s.target.value})})})]}),e.jsxs(x,{name:"notes",children:[e.jsx(h,{optional:!0,children:"Notes"}),e.jsx(v,{children:e.jsx(M,{rows:4,value:t.notes,onChange:s=>o({...t,notes:s.target.value})})})]})]})}),e.jsx(A,{...y.confirmationProps,variant:"warning",title:"Discard changes?",description:"You have unsaved edits. Closing the editor will lose them.",confirmLabel:"Discard",cancelLabel:"Keep editing"}),e.jsx(H,{})]})}try{E.displayName="DetailDrawerPage",E.__docgenInfo={description:`Recipe: a detail page with drawer editing.

Composition: PageHeader (back + Edit action) → DescriptionList inside a
Card for the read view → Drawer holding the edit form (Form family) →
ConfirmDialog guarding unsaved changes → toast confirming the save.
Every close path (X, Escape, backdrop, Cancel) funnels through one
\`requestClose\` so the dirty guard can never be bypassed.`,displayName:"DetailDrawerPage",props:{}}}catch{}const{expect:C,userEvent:c,waitFor:Y,within:D}=__STORYBOOK_MODULE_TEST__,z={title:"Recipes/Detail + Drawer Edit",component:E,parameters:{layout:"fullscreen"}},u={},p={play:async({canvasElement:n})=>{const r=D(n.ownerDocument.body);await c.click(D(n).getByRole("button",{name:"Edit"}));const a=await r.findByRole("textbox",{name:/Name/});await c.clear(a),await c.type(a,"Unsaved draft"),await c.keyboard("{Escape}"),await c.click(await r.findByRole("button",{name:"Keep editing"})),await C(a).toHaveValue("Unsaved draft"),await c.click(r.getByRole("button",{name:"Cancel"})),await c.click(await r.findByRole("button",{name:"Discard"})),await Y(()=>C(r.queryByRole("textbox",{name:/Name/})).toBeNull()),await C(D(n).queryByText("Unsaved draft")).toBeNull()}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:"{}",...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({
    canvasElement
  }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole('button', {
      name: 'Edit'
    }));
    const name = await page.findByRole('textbox', {
      name: /Name/
    });
    await userEvent.clear(name);
    await userEvent.type(name, 'Unsaved draft');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(await page.findByRole('button', {
      name: 'Keep editing'
    }));
    await expect(name).toHaveValue('Unsaved draft');
    await userEvent.click(page.getByRole('button', {
      name: 'Cancel'
    }));
    await userEvent.click(await page.findByRole('button', {
      name: 'Discard'
    }));
    await waitFor(() => expect(page.queryByRole('textbox', {
      name: /Name/
    })).toBeNull());
    await expect(within(canvasElement).queryByText('Unsaved draft')).toBeNull();
  }
}`,...p.parameters?.docs?.source}}};const G=["Default","DiscardGuard"],ce=Object.freeze(Object.defineProperty({__proto__:null,Default:u,DiscardGuard:p,__namedExportsOrder:G,default:z},Symbol.toStringTag,{value:"Module"}));export{u as D,ce as S};
