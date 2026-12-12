import{j as e}from"./jsx-runtime-reCDfXhB.js";import{r as x}from"./iframe-Bp0uo_EZ.js";import{c as v}from"./cn-C8nBGPD0.js";import{S}from"./Spinner-BbdQ2M8w.js";import"./preload-helper-PPVm8Dsz.js";import"./LocaleProvider-Be5HqNGs.js";const a=x.forwardRef(({className:r,open:o,visible:h,blur:b=!1,fullscreen:l=!1,size:y="md",label:p,children:j,...N},O)=>{const g=x.useId();if(!(o??h??!0))return null;const f=j||e.jsxs(e.Fragment,{children:[e.jsx(S,{size:y,"aria-labelledby":p?g:void 0}),p&&e.jsx("p",{id:g,className:v("text-muted-foreground text-sm",!l&&"mt-2"),children:p})]});return e.jsx("div",{ref:O,className:v("flex flex-col items-center justify-center",l?"fixed inset-0 z-50":"absolute inset-0 z-10","bg-background/60",(b||l)&&"backdrop-blur-sm",r),...N,children:l?e.jsx("div",{className:"bg-background flex flex-col items-center gap-3 rounded-lg border px-6 py-5 shadow-lg",children:f}):f})});a.displayName="LoadingOverlay";try{a.displayName="LoadingOverlay",a.__docgenInfo={description:"Semi-transparent overlay with a centered spinner. Wrap around any element to indicate loading.",displayName:"LoadingOverlay",props:{open:{defaultValue:null,description:"Show the overlay",name:"open",required:!1,type:{name:"boolean"}},visible:{defaultValue:null,description:"@deprecated use `open` instead — removed in v1.0",name:"visible",required:!1,type:{name:"boolean"}},children:{defaultValue:null,description:"Custom spinner or content",name:"children",required:!1,type:{name:"ReactNode"}},blur:{defaultValue:{value:"false"},description:"Overlay background blur",name:"blur",required:!1,type:{name:"boolean"}},fullscreen:{defaultValue:{value:"false"},description:"Cover the whole viewport (fixed inset-0, high z-index, backdrop blur) instead of the nearest positioned container",name:"fullscreen",required:!1,type:{name:"boolean"}},size:{defaultValue:{value:"md"},description:"Spinner size",name:"size",required:!1,type:{name:"enum",value:[{value:'"sm"'},{value:'"md"'},{value:'"lg"'}]}},label:{defaultValue:null,description:`Loading text below spinner. It also becomes the spinner's accessible name
(the status reads "Saving…" instead of the generic "Loading"); ignored
when \`children\` replaces the default content.`,name:"label",required:!1,type:{name:"string"}}}}}catch{}const C={title:"Feedback/LoadingOverlay",component:a,parameters:{layout:"padded"}},n=({children:r})=>e.jsxs("div",{className:"bg-background relative h-48 w-full rounded-md border p-4",children:[e.jsx("p",{className:"text-muted-foreground text-sm",children:"Content underneath the overlay"}),e.jsx("p",{className:"mt-2 text-sm",children:"This text is covered by the loading overlay."}),r]}),d=()=>e.jsx(n,{children:e.jsx(a,{})}),i=()=>e.jsx(n,{children:e.jsx(a,{label:"Loading data..."})}),c=()=>e.jsx(n,{children:e.jsx(a,{blur:!0,label:"Processing..."})}),u=()=>e.jsx("div",{className:"flex gap-4",children:["sm","md","lg"].map(r=>e.jsxs("div",{className:"bg-background relative h-32 w-48 rounded-md border p-4",children:[e.jsxs("p",{className:"text-muted-foreground text-xs",children:['size="',r,'"']}),e.jsx(a,{size:r})]},r))}),s=()=>{const[r,o]=x.useState(!1);return e.jsxs("div",{children:[e.jsx("button",{type:"button",className:"rounded-md border px-3 py-1.5 text-sm",onClick:()=>{o(!0),setTimeout(()=>o(!1),2e3)},children:"Show fullscreen overlay (2s)"}),e.jsx(a,{fullscreen:!0,open:r,label:"Syncing data..."})]})};s.parameters={docs:{description:{story:"With `fullscreen`, the overlay covers the entire viewport (fixed, z-50, backdrop blur) with a centered panel — for app-level busy states like sync or upload."}}};const t=()=>e.jsx(n,{children:e.jsx(a,{open:!1})});t.parameters={docs:{description:{story:"When `open={false}`, nothing is rendered."}}};const m=()=>e.jsx(n,{children:e.jsx(a,{children:e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-2xl",children:"⏳"}),e.jsx("p",{className:"mt-1 text-sm font-medium",children:"Please wait..."})]})})});d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay />
  </Box>`,...d.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay label="Loading data..." />
  </Box>`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay blur label="Processing..." />
  </Box>`,...c.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`() => <div className="flex gap-4">
    {(['sm', 'md', 'lg'] as const).map(size => <div key={size} className="bg-background relative h-32 w-48 rounded-md border p-4">
        <p className="text-muted-foreground text-xs">size=&quot;{size}&quot;</p>
        <LoadingOverlay size={size} />
      </div>)}
  </div>`,...u.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`() => {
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
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay open={false} />
  </Box>`,...t.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`() => <Box>
    <LoadingOverlay>
      <div className="text-center">
        <div className="text-2xl">⏳</div>
        <p className="mt-1 text-sm font-medium">Please wait...</p>
      </div>
    </LoadingOverlay>
  </Box>`,...m.parameters?.docs?.source}}};const V=["Default","WithLabel","WithBlur","Sizes","Fullscreen","Hidden","CustomContent"];export{m as CustomContent,d as Default,s as Fullscreen,t as Hidden,u as Sizes,c as WithBlur,i as WithLabel,V as __namedExportsOrder,C as default};
