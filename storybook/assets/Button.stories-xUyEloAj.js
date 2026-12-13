import{j as e}from"./jsx-runtime-DSKd13jk.js";import{B as a}from"./Button-B6F2axdk.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";const w={title:"Primitives/Button",component:a,argTypes:{variant:{control:"select",options:["primary","secondary","outline","ghost","destructive","link"]},size:{control:"select",options:["sm","md","lg","icon"]},loading:{control:"boolean"},fullWidth:{control:"boolean"},disabled:{control:"boolean"}},args:{children:"Button",variant:"primary",size:"md"}},r={},t={args:{variant:"secondary"}},s={args:{variant:"outline"}},n={args:{variant:"ghost"}},i={args:{variant:"destructive"}},o={args:{size:"sm",children:"Small"}},c={args:{size:"lg",children:"Large"}},l={args:{loading:!0,children:"Saving..."}},d={args:{fullWidth:!0,children:"Full Width"},parameters:{layout:"padded"}},m={render:()=>e.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[e.jsx(a,{variant:"primary",children:"Primary"}),e.jsx(a,{variant:"secondary",children:"Secondary"}),e.jsx(a,{variant:"outline",children:"Outline"}),e.jsx(a,{variant:"ghost",children:"Ghost"}),e.jsx(a,{variant:"destructive",children:"Destructive"}),e.jsx(a,{variant:"link",children:"Link"})]})},u={render:()=>e.jsxs("div",{className:"max-w-xl space-y-6",children:[e.jsxs("p",{className:"text-sm",children:["Inline action in a sentence or table cell: ",e.jsx(a,{variant:"link",children:"view details"})," — link look, button semantics. Use a real ",e.jsx("code",{children:"<a>"})," for navigation."]}),e.jsxs("table",{className:"w-full text-left text-sm",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"text-muted-foreground border-b",children:[e.jsx("th",{className:"py-2 font-medium",children:"Invoice"}),e.jsx("th",{className:"py-2 font-medium",children:"Amount"}),e.jsx("th",{className:"py-2 font-medium",children:"Actions"})]})}),e.jsxs("tbody",{children:[[{id:"INV-1042",amount:"$1,280.00"},{id:"INV-1043",amount:"$310.50"}].map(h=>e.jsxs("tr",{className:"border-b",children:[e.jsx("td",{className:"py-2",children:h.id}),e.jsx("td",{className:"py-2",children:h.amount}),e.jsx("td",{className:"py-2",children:e.jsx(a,{variant:"link",children:"View details"})})]},h.id)),e.jsxs("tr",{children:[e.jsx("td",{className:"py-2",children:"INV-1044"}),e.jsx("td",{className:"py-2",children:"$96.00"}),e.jsx("td",{className:"py-2",children:e.jsx(a,{variant:"link",disabled:!0,children:"View details"})})]})]})]})]})},p={render:()=>e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(a,{size:"sm",children:"Small"}),e.jsx(a,{size:"md",children:"Medium"}),e.jsx(a,{size:"lg",children:"Large"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'secondary'
  }
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'outline'
  }
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'ghost'
  }
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'destructive'
  }
}`,...i.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm',
    children: 'Small'
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'lg',
    children: 'Large'
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true,
    children: 'Saving...'
  }
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    fullWidth: true,
    children: 'Full Width'
  },
  parameters: {
    layout: 'padded'
  }
}`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link">Link</Button>
    </div>
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="max-w-xl space-y-6">
      <p className="text-sm">
        Inline action in a sentence or table cell: <Button variant="link">view details</Button> —
        link look, button semantics. Use a real <code>&lt;a&gt;</code> for navigation.
      </p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-muted-foreground border-b">
            <th className="py-2 font-medium">Invoice</th>
            <th className="py-2 font-medium">Amount</th>
            <th className="py-2 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {[{
          id: 'INV-1042',
          amount: '$1,280.00'
        }, {
          id: 'INV-1043',
          amount: '$310.50'
        }].map(row => <tr key={row.id} className="border-b">
              <td className="py-2">{row.id}</td>
              <td className="py-2">{row.amount}</td>
              <td className="py-2">
                <Button variant="link">View details</Button>
              </td>
            </tr>)}
          <tr>
            <td className="py-2">INV-1044</td>
            <td className="py-2">$96.00</td>
            <td className="py-2">
              <Button variant="link" disabled>
                View details
              </Button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
}`,...p.parameters?.docs?.source}}};const z=["Primary","Secondary","Outline","Ghost","Destructive","Small","Large","Loading","FullWidth","AllVariants","Link","AllSizes"];export{p as AllSizes,m as AllVariants,i as Destructive,d as FullWidth,n as Ghost,c as Large,u as Link,l as Loading,s as Outline,r as Primary,t as Secondary,o as Small,z as __namedExportsOrder,w as default};
