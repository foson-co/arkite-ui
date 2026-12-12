import{j as e}from"./jsx-runtime-reCDfXhB.js";import{T as l,a as d,b as a,c as n}from"./Tabs-C4iz_WPZ.js";import{B as u}from"./Badge-DxVfrjIS.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";const f={title:"Navigation/Tabs",component:l,argTypes:{variant:{control:"select",options:["default","pills","underline"]},size:{control:"select",options:["sm","md","lg"]}},args:{defaultValue:"overview"}},s={render:v=>e.jsxs(l,{...v,children:[e.jsxs(d,{children:[e.jsx(a,{value:"overview",children:"Overview"}),e.jsx(a,{value:"analytics",children:"Analytics"}),e.jsx(a,{value:"settings",children:"Settings"}),e.jsx(a,{value:"disabled",disabled:!0,children:"Disabled"})]}),e.jsx(n,{value:"overview",children:e.jsx("p",{className:"text-muted-foreground mt-4 text-sm",children:"Overview content"})}),e.jsx(n,{value:"analytics",children:e.jsx("p",{className:"text-muted-foreground mt-4 text-sm",children:"Analytics content"})}),e.jsx(n,{value:"settings",children:e.jsx("p",{className:"text-muted-foreground mt-4 text-sm",children:"Settings content"})})]})},o={...s,args:{defaultValue:"overview",variant:"pills"}},c={...s,args:{defaultValue:"overview",variant:"underline"}},r={render:()=>e.jsxs(l,{defaultValue:"overview",variant:"underline",orientation:"vertical",children:[e.jsxs(d,{children:[e.jsx(a,{value:"overview",children:"Overview"}),e.jsx(a,{value:"technical",children:"Technical"}),e.jsx(a,{value:"holdings",children:"Holdings"}),e.jsx(a,{value:"filings",children:"Filings"})]}),e.jsx(n,{value:"overview",children:"Overview panel"}),e.jsx(n,{value:"technical",children:"Technical panel"}),e.jsx(n,{value:"holdings",children:"Holdings panel"}),e.jsx(n,{value:"filings",children:"Filings panel"})]})},i={name:"Vertical (landscape phone)",render:()=>e.jsx("div",{className:"h-[375px] w-[812px] overflow-hidden rounded-lg border p-3",children:e.jsxs(l,{defaultValue:"overview",variant:"pills",orientation:"vertical",size:"sm",children:[e.jsxs(d,{children:[e.jsx(a,{value:"overview",children:"Overview"}),e.jsx(a,{value:"technical",children:"Technical"}),e.jsx(a,{value:"holdings",children:"Holdings"})]}),e.jsx(n,{value:"overview",children:e.jsx("div",{className:"bg-muted/40 h-[320px] overflow-auto rounded-md p-3 text-sm",children:"The panel scrolls on its own; the strip stays put."})}),e.jsx(n,{value:"technical",children:"Technical panel"}),e.jsx(n,{value:"holdings",children:"Holdings panel"})]})})},t={render:()=>e.jsxs(l,{defaultValue:"conflicts",children:[e.jsxs(d,{children:[e.jsx(a,{value:"conflicts",badge:e.jsx(u,{variant:"count",children:"3"}),children:"Conflicts"}),e.jsx(a,{value:"review",badge:e.jsx("span",{className:"bg-primary size-2 rounded-full"}),badgeLabel:"New items",children:"Review"}),e.jsx(a,{value:"done",children:"Done"})]}),e.jsx(n,{value:"conflicts",children:"Conflicts panel"}),e.jsx(n,{value:"review",children:"Review panel"}),e.jsx(n,{value:"done",children:"Done panel"})]})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: args => <Tabs {...args}>
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
        <TabsTrigger value="disabled" disabled>
          Disabled
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <p className="text-muted-foreground mt-4 text-sm">Overview content</p>
      </TabsContent>
      <TabsContent value="analytics">
        <p className="text-muted-foreground mt-4 text-sm">Analytics content</p>
      </TabsContent>
      <TabsContent value="settings">
        <p className="text-muted-foreground mt-4 text-sm">Settings content</p>
      </TabsContent>
    </Tabs>
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  ...Default,
  args: {
    defaultValue: 'overview',
    variant: 'pills'
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  ...Default,
  args: {
    defaultValue: 'overview',
    variant: 'underline'
  }
}`,...c.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <Tabs defaultValue="overview" variant="underline" orientation="vertical">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="technical">Technical</TabsTrigger>
        <TabsTrigger value="holdings">Holdings</TabsTrigger>
        <TabsTrigger value="filings">Filings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview panel</TabsContent>
      <TabsContent value="technical">Technical panel</TabsContent>
      <TabsContent value="holdings">Holdings panel</TabsContent>
      <TabsContent value="filings">Filings panel</TabsContent>
    </Tabs>
}`,...r.parameters?.docs?.source},description:{story:"Vertical strip — the shape for landscape phones, where a horizontal tab row\neats scarce vertical space. `orientation` is a prop rather than a className\nrecipe because it also moves the underline variant's active rule to the\ninline edge, sets `aria-orientation`, and swaps keyboard navigation to the\nup/down axis.",...r.parameters?.docs?.description}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: 'Vertical (landscape phone)',
  render: () => <div className="h-[375px] w-[812px] overflow-hidden rounded-lg border p-3">
      <Tabs defaultValue="overview" variant="pills" orientation="vertical" size="sm">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="technical">Technical</TabsTrigger>
          <TabsTrigger value="holdings">Holdings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <div className="bg-muted/40 h-[320px] overflow-auto rounded-md p-3 text-sm">
            The panel scrolls on its own; the strip stays put.
          </div>
        </TabsContent>
        <TabsContent value="technical">Technical panel</TabsContent>
        <TabsContent value="holdings">Holdings panel</TabsContent>
      </Tabs>
    </div>
}`,...i.parameters?.docs?.source},description:{story:"The same strip as pills, at a landscape-phone width.",...i.parameters?.docs?.description}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <Tabs defaultValue="conflicts">
      <TabsList>
        <TabsTrigger value="conflicts" badge={<Badge variant="count">3</Badge>}>
          Conflicts
        </TabsTrigger>
        <TabsTrigger value="review" badge={<span className="bg-primary size-2 rounded-full" />} badgeLabel="New items">
          Review
        </TabsTrigger>
        <TabsTrigger value="done">Done</TabsTrigger>
      </TabsList>
      <TabsContent value="conflicts">Conflicts panel</TabsContent>
      <TabsContent value="review">Review panel</TabsContent>
      <TabsContent value="done">Done panel</TabsContent>
    </Tabs>
}`,...t.parameters?.docs?.source},description:{story:`Counts and "new" indicators go in \`badge\`, not in the children: the tab's
name is also its panel's name, so the badge is exposed as the tab's
description instead ("Conflicts", described as "3"). A badge with no text —
a dot — needs \`badgeLabel\` as its text alternative.`,...t.parameters?.docs?.description}}};const j=["Default","Pills","Underline","Vertical","VerticalOnLandscapePhone","WithBadges"];export{s as Default,o as Pills,c as Underline,r as Vertical,i as VerticalOnLandscapePhone,t as WithBadges,j as __namedExportsOrder,f as default};
