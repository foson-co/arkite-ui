import{j as e}from"./jsx-runtime-DSKd13jk.js";import{T as l,a as d,b as a,c as s}from"./Tabs-CFzdNQ_l.js";import{B as u}from"./Badge-BVp6gm-v.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./choice-navigation-CmoPy2p4.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-slot-styles-CVGEnyce.js";const N={title:"Navigation/Tabs",component:l,argTypes:{variant:{control:"select",options:["default","pills","underline"]},size:{control:"select",options:["sm","md","lg"]}},args:{defaultValue:"overview"}},n={render:v=>e.jsxs(l,{...v,children:[e.jsxs(d,{className:"max-w-full overflow-x-auto",children:[e.jsx(a,{value:"overview",children:"Overview"}),e.jsx(a,{value:"analytics",children:"Analytics"}),e.jsx(a,{value:"settings",children:"Settings"}),e.jsx(a,{value:"disabled",disabled:!0,children:"Disabled"})]}),e.jsx(s,{value:"overview",children:e.jsx("p",{className:"text-muted-foreground mt-4 text-sm",children:"Overview content"})}),e.jsx(s,{value:"analytics",children:e.jsx("p",{className:"text-muted-foreground mt-4 text-sm",children:"Analytics content"})}),e.jsx(s,{value:"settings",children:e.jsx("p",{className:"text-muted-foreground mt-4 text-sm",children:"Settings content"})})]})},o={...n,args:{defaultValue:"overview",variant:"pills"}},c={...n,args:{defaultValue:"overview",variant:"underline"}},r={render:()=>e.jsxs(l,{defaultValue:"overview",variant:"underline",orientation:"vertical",children:[e.jsxs(d,{className:"max-w-full overflow-x-auto",children:[e.jsx(a,{value:"overview",children:"Overview"}),e.jsx(a,{value:"technical",children:"Technical"}),e.jsx(a,{value:"holdings",children:"Holdings"}),e.jsx(a,{value:"filings",children:"Filings"})]}),e.jsx(s,{value:"overview",children:"Overview panel"}),e.jsx(s,{value:"technical",children:"Technical panel"}),e.jsx(s,{value:"holdings",children:"Holdings panel"}),e.jsx(s,{value:"filings",children:"Filings panel"})]})},t={name:"Vertical (landscape phone)",render:()=>e.jsx("div",{className:"h-[375px] w-[812px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border p-3",children:e.jsxs(l,{defaultValue:"overview",variant:"pills",orientation:"vertical",size:"sm",children:[e.jsxs(d,{className:"max-w-full overflow-x-auto",children:[e.jsx(a,{value:"overview",children:"Overview"}),e.jsx(a,{value:"technical",children:"Technical"}),e.jsx(a,{value:"holdings",children:"Holdings"})]}),e.jsx(s,{value:"overview",children:e.jsx("div",{className:"bg-muted/40 h-[320px] overflow-auto rounded-md p-3 text-sm",children:"The panel scrolls on its own; the strip stays put."})}),e.jsx(s,{value:"technical",children:"Technical panel"}),e.jsx(s,{value:"holdings",children:"Holdings panel"})]})})},i={render:()=>e.jsxs(l,{defaultValue:"conflicts",children:[e.jsxs(d,{className:"max-w-full overflow-x-auto",children:[e.jsx(a,{value:"conflicts",badge:e.jsx(u,{variant:"count",children:"3"}),children:"Conflicts"}),e.jsx(a,{value:"review",badge:e.jsx("span",{className:"bg-primary size-2 rounded-full"}),badgeLabel:"New items",children:"Review"}),e.jsx(a,{value:"done",children:"Done"})]}),e.jsx(s,{value:"conflicts",children:"Conflicts panel"}),e.jsx(s,{value:"review",children:"Review panel"}),e.jsx(s,{value:"done",children:"Done panel"})]})};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: args => <Tabs {...args}>
      <TabsList className="max-w-full overflow-x-auto">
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
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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
      <TabsList className="max-w-full overflow-x-auto">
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
}`,...r.parameters?.docs?.source},description:{story:"Vertical strip — the shape for landscape phones, where a horizontal tab row\neats scarce vertical space. `orientation` is a prop rather than a className\nrecipe because it also moves the underline variant's active rule to the\ninline edge, sets `aria-orientation`, and swaps keyboard navigation to the\nup/down axis.",...r.parameters?.docs?.description}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  name: 'Vertical (landscape phone)',
  render: () => <div className="h-[375px] w-[812px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border p-3">
      <Tabs defaultValue="overview" variant="pills" orientation="vertical" size="sm">
        <TabsList className="max-w-full overflow-x-auto">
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
}`,...t.parameters?.docs?.source},description:{story:"The same strip as pills, at a landscape-phone width.",...t.parameters?.docs?.description}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <Tabs defaultValue="conflicts">
      <TabsList className="max-w-full overflow-x-auto">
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
}`,...i.parameters?.docs?.source},description:{story:`Counts and "new" indicators go in \`badge\`, not in the children: the tab's
name is also its panel's name, so the badge is exposed as the tab's
description instead ("Conflicts", described as "3"). A badge with no text —
a dot — needs \`badgeLabel\` as its text alternative.`,...i.parameters?.docs?.description}}};const V=["Default","Pills","Underline","Vertical","VerticalOnLandscapePhone","WithBadges"];export{n as Default,o as Pills,c as Underline,r as Vertical,t as VerticalOnLandscapePhone,i as WithBadges,V as __namedExportsOrder,N as default};
