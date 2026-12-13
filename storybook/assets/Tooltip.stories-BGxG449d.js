import{j as t}from"./jsx-runtime-DSKd13jk.js";import{T as o,a as e,S as d,b as n,c as m}from"./Tooltip-Ckaihz5A.js";import{B as i}from"./Button-B6F2axdk.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./index-Dv_6tYfF.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-yCMPpL_J.js";import"./cn-C8nBGPD0.js";import"./use-slot-styles-CVGEnyce.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";const b={component:d,subcomponents:{TooltipTrigger:e,TooltipContent:o},title:"Overlay/Tooltip",decorators:[c=>t.jsx(m,{children:t.jsx(c,{})})]},r=()=>t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",children:"Hover me"})}),t.jsx(o,{children:t.jsx("p",{children:"This is a tooltip"})})]}),l=()=>t.jsxs("div",{className:"flex gap-4",children:[t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Top"})}),t.jsx(o,{side:"top",children:"Top tooltip"})]}),t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Right"})}),t.jsx(o,{side:"right",children:"Right tooltip"})]}),t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Bottom"})}),t.jsx(o,{side:"bottom",children:"Bottom tooltip"})]}),t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Left"})}),t.jsx(o,{side:"left",children:"Left tooltip"})]})]}),a=()=>t.jsxs("div",{className:"flex gap-4",children:[t.jsx(d,{content:"Save your changes",children:t.jsx(i,{children:"Save"})}),t.jsx(d,{content:"Delete this item",side:"bottom",children:t.jsx(i,{variant:"destructive",children:"Delete"})})]}),p=()=>t.jsxs("div",{className:"flex gap-8",children:[t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Default (4px)"})}),t.jsx(o,{sideOffset:4,children:"sideOffset: 4"})]}),t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Relaxed (10px)"})}),t.jsx(o,{sideOffset:10,children:"sideOffset: 10"})]})]}),s=()=>t.jsxs("div",{className:"flex w-full justify-between px-0",children:[t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Left edge"})}),t.jsx(o,{side:"left",collisionPadding:8,children:"Auto-flips when clipped"})]}),t.jsxs(n,{children:[t.jsx(e,{asChild:!0,children:t.jsx(i,{variant:"outline",size:"sm",children:"Right edge"})}),t.jsx(o,{side:"right",collisionPadding:8,children:"Auto-flips when clipped"})]})]});s.parameters={layout:"padded"};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`() => <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="outline">Hover me</Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>This is a tooltip</p>
    </TooltipContent>
  </Tooltip>`,...r.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`() => <div className="flex gap-4">
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Top
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">Top tooltip</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Right
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">Right tooltip</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Bottom
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Bottom tooltip</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Left
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">Left tooltip</TooltipContent>
    </Tooltip>
  </div>`,...l.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`() => <div className="flex gap-4">
    <SimpleTooltip content="Save your changes">
      <Button>Save</Button>
    </SimpleTooltip>
    <SimpleTooltip content="Delete this item" side="bottom">
      <Button variant="destructive">Delete</Button>
    </SimpleTooltip>
  </div>`,...a.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`() => <div className="flex gap-8">
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Default (4px)
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={4}>sideOffset: 4</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Relaxed (10px)
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={10}>sideOffset: 10</TooltipContent>
    </Tooltip>
  </div>`,...p.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`() => <div className="flex w-full justify-between px-0">
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Left edge
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left" collisionPadding={8}>
        Auto-flips when clipped
      </TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Right edge
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right" collisionPadding={8}>
        Auto-flips when clipped
      </TooltipContent>
    </Tooltip>
  </div>`,...s.parameters?.docs?.source},description:{story:"Radix auto-flips when hitting viewport edges",...s.parameters?.docs?.description}}};const D=["Default","Positions","Simple","CustomOffset","BoundaryAware"];export{s as BoundaryAware,p as CustomOffset,r as Default,l as Positions,a as Simple,D as __namedExportsOrder,b as default};
