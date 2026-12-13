import{j as e}from"./jsx-runtime-DSKd13jk.js";import{o as x}from"./play-open-dialog-DzPExUZ_.js";import{d as m,b as d,a as i,e as c,C as p,c as h,f as s,g as C,h as n,u as j}from"./CommandPalette-BihDbgcr.js";import{K as l}from"./Kbd-BVev1Glj.js";import{B as u}from"./Button-B6F2axdk.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./index-Dv_6tYfF.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./Combination-BpQl_C3t.js";import"./focus-CTs3iFPq.js";import"./search-B-fKVmGl.js";import"./createLucideIcon-DD7P4Qyv.js";import"./LocaleProvider-DH0RxYug.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const{expect:g,screen:S}=__STORYBOOK_MODULE_TEST__,H={component:p,subcomponents:{Command:c,CommandInput:i,CommandList:d,CommandItem:m},title:"Overlay/CommandPalette"},r=()=>e.jsxs(c,{className:"w-96 max-w-[calc(100vw-2rem)] rounded-lg border shadow-md",children:[e.jsx(i,{placeholder:"Type a command or search..."}),e.jsxs(d,{children:[e.jsx(h,{children:"No results found."}),e.jsxs(s,{heading:"Suggestions",children:[e.jsx(m,{children:"Calendar"}),e.jsx(m,{children:"Search Emoji"}),e.jsx(m,{children:"Calculator"})]}),e.jsx(C,{}),e.jsxs(s,{heading:"Settings",children:[e.jsxs(m,{children:["Profile",e.jsx(n,{children:"Cmd+P"})]}),e.jsxs(m,{children:["Billing",e.jsx(n,{children:"Cmd+B"})]}),e.jsxs(m,{children:["Settings",e.jsx(n,{children:"Cmd+S"})]})]})]})]}),f=()=>{const{open:t,setOpen:o}=j();return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"space-y-2 text-center",children:[e.jsx(u,{onClick:()=>o(!0),children:"Open Command Palette"}),e.jsxs("p",{className:"text-muted-foreground text-xs",children:["or press ",e.jsx(l,{children:"⌘"})," ",e.jsx(l,{children:"K"})]})]}),e.jsxs(p,{open:t,onClose:()=>o(!1),children:[e.jsx(i,{placeholder:"Type a command or search..."}),e.jsxs(d,{children:[e.jsx(h,{children:"No results found."}),e.jsxs(s,{heading:"Actions",children:[e.jsxs(m,{onSelect:()=>o(!1),children:["New Project",e.jsx(n,{children:"Cmd+N"})]}),e.jsxs(m,{onSelect:()=>o(!1),children:["Search Users",e.jsx(n,{children:"Cmd+U"})]}),e.jsxs(m,{onSelect:()=>o(!1),children:["Toggle Theme",e.jsx(n,{children:"Cmd+T"})]})]}),e.jsx(C,{}),e.jsxs(s,{heading:"Navigation",children:[e.jsx(m,{onSelect:()=>o(!1),children:"Dashboard"}),e.jsx(m,{onSelect:()=>o(!1),children:"Projects"}),e.jsx(m,{onSelect:()=>o(!1),children:"Settings"})]})]})]})]})},a=()=>e.jsx(f,{});a.play=async({canvasElement:t})=>{await x({canvasElement:t,trigger:"Open Command Palette",name:"Command palette"}),await g(S.getByRole("dialog",{name:"Command palette"})).toHaveAttribute("aria-modal","true")};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`() => <Command className="w-96 max-w-[calc(100vw-2rem)] rounded-lg border shadow-md">
    <CommandInput placeholder="Type a command or search..." />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem>Calendar</CommandItem>
        <CommandItem>Search Emoji</CommandItem>
        <CommandItem>Calculator</CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Settings">
        <CommandItem>
          Profile
          <CommandShortcut>Cmd+P</CommandShortcut>
        </CommandItem>
        <CommandItem>
          Billing
          <CommandShortcut>Cmd+B</CommandShortcut>
        </CommandItem>
        <CommandItem>
          Settings
          <CommandShortcut>Cmd+S</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>`,...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:"() => <DialogDemo />",...a.parameters?.docs?.source}}};const M=["Inline","Dialog"];export{a as Dialog,r as Inline,M as __namedExportsOrder,H as default};
