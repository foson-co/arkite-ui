import{j as e}from"./jsx-runtime-DSKd13jk.js";import{o as c}from"./play-open-dialog-DzPExUZ_.js";import{P as t,a as n,b as l,d as h}from"./Popover-DFEMITYA.js";import{B as r}from"./Button-B6F2axdk.js";import{L as p}from"./Label-Zfk529Vd.js";import{I as d}from"./Input-DCBFMZKm.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./index-DbPw_wTa.js";import"./index-Dv_6tYfF.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./Combination-BpQl_C3t.js";import"./index-yCMPpL_J.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";import"./field-a11y-l0mwovqb.js";const V={title:"Overlay/Popover",component:t},s=()=>e.jsxs(t,{children:[e.jsx(n,{asChild:!0,children:e.jsx(r,{variant:"outline",children:"Open Popover"})}),e.jsx(l,{className:"w-80","aria-labelledby":"popover-default-title",children:e.jsxs("div",{className:"grid gap-4",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsx("h4",{id:"popover-default-title",className:"leading-none font-medium",children:"Dimensions"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Set the dimensions for the layer."})]}),e.jsxs("div",{className:"grid gap-2",children:[e.jsxs("div",{className:"grid grid-cols-3 items-center gap-4",children:[e.jsx(p,{children:"Width"}),e.jsx(d,{defaultValue:"100%",className:"col-span-2 h-8"})]}),e.jsxs("div",{className:"grid grid-cols-3 items-center gap-4",children:[e.jsx(p,{children:"Height"}),e.jsx(d,{defaultValue:"25px",className:"col-span-2 h-8"})]})]})]})})]}),a=()=>e.jsxs(t,{children:[e.jsx(n,{asChild:!0,children:e.jsx(r,{variant:"outline",children:"With Arrow"})}),e.jsx(l,{showArrow:!0,"aria-label":"Arrow example",children:e.jsx("p",{className:"text-sm",children:"This popover has an arrow pointing to the trigger."})})]}),i=()=>e.jsxs(t,{children:[e.jsx(n,{asChild:!0,children:e.jsx(r,{children:"Notification Settings"})}),e.jsx(l,{className:"w-72","aria-labelledby":"popover-with-close-title",children:e.jsxs("div",{className:"space-y-3",children:[e.jsx("h4",{id:"popover-with-close-title",className:"text-sm font-medium",children:"Notifications"}),e.jsx("p",{className:"text-muted-foreground text-xs",children:"Choose what you want to be notified about."}),e.jsx("div",{className:"flex justify-end",children:e.jsx(h,{asChild:!0,children:e.jsx(r,{size:"sm",variant:"primary",children:"Done"})})})]})})]}),o=()=>e.jsxs(t,{children:[e.jsx(n,{asChild:!0,children:e.jsx(r,{variant:"outline",children:"Open Filters"})}),e.jsx(l,{"aria-labelledby":"popover-open-title",children:e.jsxs("div",{className:"space-y-2",children:[e.jsx("h4",{id:"popover-open-title",className:"text-sm font-medium",children:"Filters"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Narrow the list by status and owner."})]})})]});o.play=({canvasElement:m})=>c({canvasElement:m,trigger:"Open Filters",name:"Filters"});s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`() => <Popover>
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
  </Popover>`,...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`() => <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">With Arrow</Button>
    </PopoverTrigger>
    {/* No visible heading, so the name comes from aria-label */}
    <PopoverContent showArrow aria-label="Arrow example">
      <p className="text-sm">This popover has an arrow pointing to the trigger.</p>
    </PopoverContent>
  </Popover>`,...a.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`() => <Popover>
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
  </Popover>`,...i.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`() => <Popover>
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
  </Popover>`,...o.parameters?.docs?.source}}};const z=["Default","WithArrow","WithClose","Open"];export{s as Default,o as Open,a as WithArrow,i as WithClose,z as __namedExportsOrder,V as default};
