import{j as e}from"./jsx-runtime-g8mjEmdK.js";import{r as d}from"./iframe-bkjjx13o.js";import{D as R,a as u}from"./DescriptionList-4s32RQOB.js";import{T as S}from"./Textarea-D2nYHEnt.js";import{P as O}from"./PageHeader-fTkVLfyZ.js";import{B as y}from"./Button-CUs-L48M.js";import{t as B}from"./toast-api-ChtM0HAV.js";import{B as k}from"./Badge-DqwGui30.js";import{C as P}from"./Card-Cg2tsHsb.js";import{D as T}from"./Drawer-Dy11ZFUw.js";import{b as F,F as h,d as v,a as w,g as q,f as U}from"./Form-S8awB6bb.js";import{I as j}from"./Input-CBbZn77c.js";import{C as I}from"./ConfirmDialog-JT54JlHA.js";import{T as L}from"./Toast-5EojWeST.js";function A({open:a=!0,dirty:n,busy:r=!1,onClose:l}){const[t,s]=d.useState(!1),m=a&&n&&t,i=r||m;d.useEffect(()=>{(!a||!n)&&s(!1)},[a,n]);const g=()=>{!a||i||(n?s(!0):l())};return{requestClose:g,surfaceProps:{open:a,onClose:g,closeOnEscape:!i,closeOnBackdropClick:!i,showCloseButton:!i},confirmationProps:{open:m,loading:r,onClose:()=>{r||s(!1)},onConfirm:()=>{!m||r||(s(!1),l())},closeOnBackdropClick:!1}}}const _={name:"Ada Chen",email:"ada@northwind.example",company:"Northwind Trading",notes:"Prefers invoices in USD. Renewal due in Q4."};function D(){const[a,n]=d.useState(_),[r,l]=d.useState(!1),[t,s]=d.useState(_),[m,i]=d.useState(void 0),g=t.name!==a.name||t.email!==a.email||t.company!==a.company||t.notes!==a.notes,E=()=>{s(a),i(void 0),l(!0)},x=A({open:r,dirty:g,onClose:()=>l(!1)}),N=o=>{if(o.preventDefault(),!t.name.trim()){i("Name is required.");return}n(t),l(!1),B.success("Customer updated",{description:"Your changes have been saved."})};return e.jsxs("div",{className:"bg-background min-h-screen p-6",children:[e.jsxs("div",{className:"mx-auto flex max-w-3xl flex-col gap-4",children:[e.jsx(O,{title:a.name,description:a.company,badge:e.jsx(k,{variant:"success",children:"Active"}),onBack:()=>B.info("Back",{description:"Wire onBack to your router."}),actions:e.jsx(y,{onClick:E,children:"Edit"})}),e.jsx(P,{padding:"lg",children:e.jsxs(R,{children:[e.jsx(u,{label:"Name",value:a.name}),e.jsx(u,{label:"Email",value:a.email}),e.jsx(u,{label:"Company",value:a.company}),e.jsx(u,{label:"Notes",value:a.notes}),e.jsx(u,{label:"Status",children:e.jsx(k,{variant:"success",children:"Active"})})]})})]}),e.jsx(T,{...x.surfaceProps,title:"Edit customer",description:"Changes apply after you save.",size:"lg",children:e.jsxs(F,{onSubmit:N,children:[e.jsxs(h,{name:"name",errorMessage:m,children:[e.jsx(v,{required:!0,children:"Name"}),e.jsx(w,{children:e.jsx(j,{value:t.name,error:!!m,onChange:o=>{s({...t,name:o.target.value}),i(void 0)}})}),e.jsx(q,{})]}),e.jsxs(h,{name:"email",children:[e.jsx(v,{required:!0,children:"Email"}),e.jsx(w,{children:e.jsx(j,{type:"email",value:t.email,onChange:o=>s({...t,email:o.target.value})})})]}),e.jsxs(h,{name:"company",children:[e.jsx(v,{children:"Company"}),e.jsx(w,{children:e.jsx(j,{value:t.company,onChange:o=>s({...t,company:o.target.value})})})]}),e.jsxs(h,{name:"notes",children:[e.jsx(v,{optional:!0,children:"Notes"}),e.jsx(w,{children:e.jsx(S,{rows:4,value:t.notes,onChange:o=>s({...t,notes:o.target.value})})})]}),e.jsxs(U,{children:[e.jsx(y,{type:"button",variant:"outline",onClick:x.requestClose,children:"Cancel"}),e.jsx(y,{type:"submit",children:"Save changes"})]})]})}),e.jsx(I,{...x.confirmationProps,variant:"warning",title:"Discard changes?",description:"You have unsaved edits. Closing the editor will lose them.",confirmLabel:"Discard",cancelLabel:"Keep editing"}),e.jsx(L,{})]})}try{D.displayName="DetailDrawerPage",D.__docgenInfo={description:`Recipe: a detail page with drawer editing.

Composition: PageHeader (back + Edit action) → DescriptionList inside a
Card for the read view → Drawer holding the edit form (Form family) →
ConfirmDialog guarding unsaved changes → toast confirming the save.
Every close path (X, Escape, backdrop, Cancel) funnels through one
\`requestClose\` so the dirty guard can never be bypassed.`,displayName:"DetailDrawerPage",props:{}}}catch{}const{expect:b,userEvent:c,waitFor:M,within:C}=__STORYBOOK_MODULE_TEST__,H={title:"Recipes/Detail + Drawer Edit",component:D,parameters:{layout:"fullscreen"}},p={},f={play:async({canvasElement:a})=>{const n=C(a.ownerDocument.body);await c.click(C(a).getByRole("button",{name:"Edit"}));const r=await n.findByRole("textbox",{name:/Name/});await c.clear(r),await c.type(r,"Unsaved draft"),await c.keyboard("{Escape}"),await c.click(await n.findByRole("button",{name:"Keep editing"})),await b(r).toHaveValue("Unsaved draft"),await c.click(n.getByRole("button",{name:"Cancel"})),await c.click(await n.findByRole("button",{name:"Discard"})),await M(()=>b(n.queryByRole("textbox",{name:/Name/})).toBeNull()),await b(C(a).queryByText("Unsaved draft")).toBeNull()}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:"{}",...p.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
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
}`,...f.parameters?.docs?.source}}};const K=["Default","DiscardGuard"],re=Object.freeze(Object.defineProperty({__proto__:null,Default:p,DiscardGuard:f,__namedExportsOrder:K,default:H},Symbol.toStringTag,{value:"Module"}));export{p as D,re as S};
