import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as p}from"./iframe-DctACU0w.js";import{L as s}from"./LoadingOverlay-BzuLwUch.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";const y={title:"Feedback/LoadingOverlay",component:s,parameters:{layout:"padded"}},o=({children:r})=>e.jsxs("div",{className:"bg-background relative h-48 w-full rounded-md border p-4",children:[e.jsx("p",{className:"text-muted-foreground text-sm",children:"Content underneath the overlay"}),e.jsx("p",{className:"mt-2 text-sm",children:"This text is covered by the loading overlay."}),r]}),n=()=>e.jsx(o,{children:e.jsx(s,{})}),d=()=>e.jsx(o,{children:e.jsx(s,{label:"Loading data..."})}),l=()=>e.jsx(o,{children:e.jsx(s,{blur:!0,label:"Processing..."})}),c=()=>e.jsx("div",{className:"flex flex-col gap-3 md:flex-row md:gap-4",children:["sm","md","lg"].map(r=>e.jsxs("div",{className:"bg-background relative h-32 rounded-md border p-4 md:w-48",children:[e.jsxs("p",{className:"text-muted-foreground text-xs",children:['size="',r,'"']}),e.jsx(s,{size:r})]},r))}),a=()=>{const[r,m]=p.useState(!1);return e.jsxs("div",{children:[e.jsx("button",{type:"button",className:"rounded-md border px-3 py-1.5 text-sm",onClick:()=>{m(!0),setTimeout(()=>m(!1),2e3)},children:"Show fullscreen overlay (2s)"}),e.jsx(s,{fullscreen:!0,open:r,label:"Syncing data..."})]})};a.parameters={docs:{description:{story:"With `fullscreen`, the overlay covers the entire viewport (fixed, z-50, backdrop blur) with a centered panel — for app-level busy states like sync or upload."}}};const t=()=>e.jsx(o,{children:e.jsx(s,{open:!1})});t.parameters={docs:{description:{story:"When `open={false}`, nothing is rendered."}}};const i=()=>e.jsx(o,{children:e.jsx(s,{children:e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-2xl",children:"⏳"}),e.jsx("p",{className:"mt-1 text-sm font-medium",children:"Please wait..."})]})})});n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay />
  </Box>`,...n.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay label="Loading data..." />
  </Box>`,...d.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay blur label="Processing..." />
  </Box>`,...l.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`() => <div className="flex flex-col gap-3 md:flex-row md:gap-4">
    {(['sm', 'md', 'lg'] as const).map(size => <div key={size} className="bg-background relative h-32 rounded-md border p-4 md:w-48">
        <p className="text-muted-foreground text-xs">size=&quot;{size}&quot;</p>
        <LoadingOverlay size={size} />
      </div>)}
  </div>`,...c.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`() => {
  const [open, setOpen] = useState(false);
  return <div>
      <button type="button" className="rounded-md border px-3 py-1.5 text-sm" onClick={() => {
      setOpen(true);
      setTimeout(() => setOpen(false), 2000);
    }}>
        Show fullscreen overlay (2s)
      </button>
      <LoadingOverlay fullscreen open={open} label="Syncing data..." />
    </div>;
}`,...a.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay open={false} />
  </Box>`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay>
      <div className="text-center">
        <div className="text-2xl">⏳</div>
        <p className="mt-1 text-sm font-medium">Please wait...</p>
      </div>
    </LoadingOverlay>
  </Box>`,...i.parameters?.docs?.source}}};const j=["Default","WithLabel","WithBlur","Sizes","Fullscreen","Hidden","CustomContent"];export{i as CustomContent,n as Default,a as Fullscreen,t as Hidden,c as Sizes,l as WithBlur,d as WithLabel,j as __namedExportsOrder,y as default};
