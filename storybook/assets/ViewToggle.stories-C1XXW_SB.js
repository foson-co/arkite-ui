import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as n}from"./iframe-DctACU0w.js";import{V as i}from"./ViewToggle-f834SJTC.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./choice-navigation-CmoPy2p4.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./createLucideIcon-DD7P4Qyv.js";const h={title:"Primitives/ViewToggle",component:i,parameters:{layout:"centered"}},r=()=>{const[t,s]=n.useState("table");return e.jsxs("div",{className:"flex items-center gap-4",children:[e.jsx(i,{value:t,onChange:s}),e.jsxs("span",{className:"text-muted-foreground text-sm",children:["Current: ",t]})]})},a=()=>{const[t,s]=n.useState("card");return e.jsx(i,{value:t,onChange:s,size:"sm"})},o=()=>{const[t,s]=n.useState("table");return e.jsxs("div",{className:"w-[600px] max-w-[calc(100vw-2rem)] space-y-4",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("h3",{className:"text-lg font-semibold",children:"Items"}),e.jsx(i,{value:t,onChange:s})]}),e.jsx("div",{className:"text-muted-foreground rounded-md border p-8 text-center text-sm",children:t==="table"?"Table view content":"Card grid content"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`() => {
  const [view, setView] = useState<ViewMode>('table');
  return <div className="flex items-center gap-4">
      <ViewToggle value={view} onChange={setView} />
      <span className="text-muted-foreground text-sm">Current: {view}</span>
    </div>;
}`,...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`() => {
  const [view, setView] = useState<ViewMode>('card');
  return <ViewToggle value={view} onChange={setView} size="sm" />;
}`,...a.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`() => {
  const [view, setView] = useState<ViewMode>('table');
  return <div className="w-[600px] max-w-[calc(100vw-2rem)] space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Items</h3>
        <ViewToggle value={view} onChange={setView} />
      </div>
      <div className="text-muted-foreground rounded-md border p-8 text-center text-sm">
        {view === 'table' ? 'Table view content' : 'Card grid content'}
      </div>
    </div>;
}`,...o.parameters?.docs?.source}}};const b=["Default","Small","WithContent"];export{r as Default,a as Small,o as WithContent,b as __namedExportsOrder,h as default};
