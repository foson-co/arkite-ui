import{j as e}from"./jsx-runtime-g8mjEmdK.js";import{o as y}from"./play-open-dialog-DzPExUZ_.js";import{r as P}from"./iframe-bkjjx13o.js";import{R as j,T as b,a as w,P as C,C as _,A,b as T}from"./index-BPCrN7gb.js";import{c as B}from"./cn-C8nBGPD0.js";import{B as n}from"./Button-CUs-L48M.js";import{L as c}from"./Label-DiDknLTF.js";import{I as m}from"./Input-CBbZn77c.js";import"./preload-helper-PPVm8Dsz.js";import"./index-C9MnsL9i.js";import"./index-D_4HlpSa.js";import"./index-C_NZHL5h.js";import"./Combination-CiTH0Db4.js";import"./index-DPcRpKUI.js";import"./focus-DYWBdD-A.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";import"./LocaleProvider-BsL2sYBE.js";import"./field-a11y-DrfgzUAF.js";const r=j,t=b,h=T,p=w,a=P.forwardRef(({className:o,align:u="center",sideOffset:g=4,showArrow:v=!1,children:f,...x},N)=>e.jsx(C,{children:e.jsxs(_,{ref:N,align:u,sideOffset:g,className:B("bg-card text-card-foreground z-50 w-72 rounded-lg border p-4 shadow-lg outline-none","data-[state=open]:animate-in data-[state=closed]:animate-out","data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0","data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95","data-[side=bottom]:slide-in-from-top-2","data-[side=left]:slide-in-from-right-2","data-[side=right]:slide-in-from-left-2","data-[side=top]:slide-in-from-bottom-2",o),...x,children:[f,v&&e.jsx(A,{className:"fill-card stroke-border stroke-[1.5px]"})]})}));a.displayName="PopoverContent";try{r.displayName="Popover",r.__docgenInfo={description:"",displayName:"Popover",props:{}}}catch{}try{t.displayName="PopoverTrigger",t.__docgenInfo={description:"",displayName:"PopoverTrigger",props:{asChild:{defaultValue:null,description:"",name:"asChild",required:!1,type:{name:"boolean"}}}}}catch{}try{h.displayName="PopoverAnchor",h.__docgenInfo={description:"",displayName:"PopoverAnchor",props:{asChild:{defaultValue:null,description:"",name:"asChild",required:!1,type:{name:"boolean"}}}}}catch{}try{p.displayName="PopoverClose",p.__docgenInfo={description:"",displayName:"PopoverClose",props:{asChild:{defaultValue:null,description:"",name:"asChild",required:!1,type:{name:"boolean"}}}}}catch{}try{a.displayName="PopoverContent",a.__docgenInfo={description:'Positioned popover content panel with optional arrow indicator.\n\nThe panel is a `role="dialog"`, and a dialog needs an accessible name or a\nscreen reader announces only "dialog". Name it with `aria-labelledby`\npointing at a heading inside the content, or with `aria-label` when there\nis no visible heading. Nothing is added for you.',displayName:"PopoverContent",props:{showArrow:{defaultValue:{value:"false"},description:"Show arrow pointing to trigger",name:"showArrow",required:!1,type:{name:"boolean"}},asChild:{defaultValue:null,description:"",name:"asChild",required:!1,type:{name:"boolean"}}}}}catch{}const U={title:"Overlay/Popover",component:r},i=()=>e.jsxs(r,{children:[e.jsx(t,{asChild:!0,children:e.jsx(n,{variant:"outline",children:"Open Popover"})}),e.jsx(a,{className:"w-80","aria-labelledby":"popover-default-title",children:e.jsxs("div",{className:"grid gap-4",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsx("h4",{id:"popover-default-title",className:"leading-none font-medium",children:"Dimensions"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Set the dimensions for the layer."})]}),e.jsxs("div",{className:"grid gap-2",children:[e.jsxs("div",{className:"grid grid-cols-3 items-center gap-4",children:[e.jsx(c,{children:"Width"}),e.jsx(m,{defaultValue:"100%",className:"col-span-2 h-8"})]}),e.jsxs("div",{className:"grid grid-cols-3 items-center gap-4",children:[e.jsx(c,{children:"Height"}),e.jsx(m,{defaultValue:"25px",className:"col-span-2 h-8"})]})]})]})})]}),l=()=>e.jsxs(r,{children:[e.jsx(t,{asChild:!0,children:e.jsx(n,{variant:"outline",children:"With Arrow"})}),e.jsx(a,{showArrow:!0,"aria-label":"Arrow example",children:e.jsx("p",{className:"text-sm",children:"This popover has an arrow pointing to the trigger."})})]}),d=()=>e.jsxs(r,{children:[e.jsx(t,{asChild:!0,children:e.jsx(n,{children:"Notification Settings"})}),e.jsx(a,{className:"w-72","aria-labelledby":"popover-with-close-title",children:e.jsxs("div",{className:"space-y-3",children:[e.jsx("h4",{id:"popover-with-close-title",className:"text-sm font-medium",children:"Notifications"}),e.jsx("p",{className:"text-muted-foreground text-xs",children:"Choose what you want to be notified about."}),e.jsx("div",{className:"flex justify-end",children:e.jsx(p,{asChild:!0,children:e.jsx(n,{size:"sm",variant:"primary",children:"Done"})})})]})})]}),s=()=>e.jsxs(r,{children:[e.jsx(t,{asChild:!0,children:e.jsx(n,{variant:"outline",children:"Open Filters"})}),e.jsx(a,{"aria-labelledby":"popover-open-title",children:e.jsxs("div",{className:"space-y-2",children:[e.jsx("h4",{id:"popover-open-title",className:"text-sm font-medium",children:"Filters"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Narrow the list by status and owner."})]})})]});s.play=({canvasElement:o})=>y({canvasElement:o,trigger:"Open Filters",name:"Filters"});i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`() => <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">Open Popover</Button>
    </PopoverTrigger>
    {/* PopoverContent is a dialog: name it after its heading */}
    <PopoverContent className="w-80" aria-labelledby="popover-default-title">
      <div className="grid gap-4">
        <div className="space-y-2">
          <h4 id="popover-default-title" className="leading-none font-medium">
            Dimensions
          </h4>
          <p className="text-muted-foreground text-sm">Set the dimensions for the layer.</p>
        </div>
        <div className="grid gap-2">
          <div className="grid grid-cols-3 items-center gap-4">
            <Label>Width</Label>
            <Input defaultValue="100%" className="col-span-2 h-8" />
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label>Height</Label>
            <Input defaultValue="25px" className="col-span-2 h-8" />
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>`,...i.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`() => <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">With Arrow</Button>
    </PopoverTrigger>
    {/* No visible heading, so the name comes from aria-label */}
    <PopoverContent showArrow aria-label="Arrow example">
      <p className="text-sm">This popover has an arrow pointing to the trigger.</p>
    </PopoverContent>
  </Popover>`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => <Popover>
    <PopoverTrigger asChild>
      <Button>Notification Settings</Button>
    </PopoverTrigger>
    <PopoverContent className="w-72" aria-labelledby="popover-with-close-title">
      <div className="space-y-3">
        <h4 id="popover-with-close-title" className="text-sm font-medium">
          Notifications
        </h4>
        <p className="text-muted-foreground text-xs">Choose what you want to be notified about.</p>
        <div className="flex justify-end">
          <PopoverClose asChild>
            <Button size="sm" variant="primary">
              Done
            </Button>
          </PopoverClose>
        </div>
      </div>
    </PopoverContent>
  </Popover>`,...d.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`() => <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">Open Filters</Button>
    </PopoverTrigger>
    <PopoverContent aria-labelledby="popover-open-title">
      <div className="space-y-2">
        <h4 id="popover-open-title" className="text-sm font-medium">
          Filters
        </h4>
        <p className="text-muted-foreground text-sm">Narrow the list by status and owner.</p>
      </div>
    </PopoverContent>
  </Popover>`,...s.parameters?.docs?.source}}};const X=["Default","WithArrow","WithClose","Open"];export{i as Default,s as Open,l as WithArrow,d as WithClose,X as __namedExportsOrder,U as default};
