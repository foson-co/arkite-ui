import{j as e}from"./jsx-runtime-DgecpEhr.js";import{S as t}from"./Sparkline-IdBZ1lQF.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";const r=[10,12,11,14,13,16,15,18,17,21],p=[21,19,20,17,18,15,16,13,14,11],u=[5,5,5,5,5,5],v={title:"Data Display/Sparkline",component:t,args:{data:r}},s={},d={args:{data:p}},o={args:{data:u}},n={args:{data:r,color:"hsl(var(--chart-1))"}},c={args:{data:r,width:160,height:48,strokeWidth:2}},l={args:{data:r,"aria-label":"30-day trend, up 110%"}},i={render:()=>e.jsx("div",{className:"w-72 divide-y rounded-lg border",children:[{name:"ARKW",price:"$142.30",data:r},{name:"ARKK",price:"$48.12",data:p},{name:"ARKG",price:"$31.05",data:u}].map(a=>e.jsxs("div",{className:"flex items-center justify-between p-3",children:[e.jsx("span",{className:"text-sm font-medium",children:a.name}),e.jsx(t,{data:a.data,"aria-label":`${a.name} trend`}),e.jsx("span",{className:"text-muted-foreground text-sm",children:a.price})]},a.name))}),parameters:{layout:"padded"}},m={name:"Placeholder (no data)",render:()=>e.jsxs("div",{className:"flex items-center gap-6",children:[e.jsxs("div",{className:"space-y-1 text-center",children:[e.jsx(t,{data:null,placeholder:!0,width:80,height:24}),e.jsx("p",{className:"text-2xs text-muted-foreground",children:"placeholder"})]}),e.jsxs("div",{className:"space-y-1 text-center",children:[e.jsx(t,{data:[42],placeholder:!0,width:80,height:24}),e.jsx("p",{className:"text-2xs text-muted-foreground",children:"single point + placeholder"})]}),e.jsxs("div",{className:"space-y-1 text-center",children:[e.jsx(t,{data:[],placeholder:e.jsx("span",{className:"text-muted-foreground text-xs",children:"N/A"})}),e.jsx("p",{className:"text-2xs text-muted-foreground",children:"custom node"})]})]})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:"{}",...s.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    data: downData
  }
}`,...d.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    data: flatData
  }
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    data: upData,
    color: 'hsl(var(--chart-1))'
  }
}`,...n.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    data: upData,
    width: 160,
    height: 48,
    strokeWidth: 2
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    data: upData,
    'aria-label': '30-day trend, up 110%'
  }
}`,...l.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <div className="w-72 divide-y rounded-lg border">
      {[{
      name: 'ARKW',
      price: '$142.30',
      data: upData
    }, {
      name: 'ARKK',
      price: '$48.12',
      data: downData
    }, {
      name: 'ARKG',
      price: '$31.05',
      data: flatData
    }].map(row => <div key={row.name} className="flex items-center justify-between p-3">
          <span className="text-sm font-medium">{row.name}</span>
          <Sparkline data={row.data} aria-label={\`\${row.name} trend\`} />
          <span className="text-muted-foreground text-sm">{row.price}</span>
        </div>)}
    </div>,
  parameters: {
    layout: 'padded'
  }
}`,...i.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: 'Placeholder (no data)',
  render: () => <div className="flex items-center gap-6">
      <div className="space-y-1 text-center">
        <Sparkline data={null} placeholder width={80} height={24} />
        <p className="text-2xs text-muted-foreground">placeholder</p>
      </div>
      <div className="space-y-1 text-center">
        <Sparkline data={[42]} placeholder width={80} height={24} />
        <p className="text-2xs text-muted-foreground">single point + placeholder</p>
      </div>
      <div className="space-y-1 text-center">
        <Sparkline data={[]} placeholder={<span className="text-muted-foreground text-xs">N/A</span>} />
        <p className="text-2xs text-muted-foreground">custom node</p>
      </div>
    </div>
}`,...m.parameters?.docs?.source}}};const j=["Default","TrendDown","Flat","ExplicitColor","CustomSize","WithAriaLabel","InContext","Placeholder"];export{c as CustomSize,s as Default,n as ExplicitColor,o as Flat,i as InContext,m as Placeholder,d as TrendDown,l as WithAriaLabel,j as __namedExportsOrder,v as default};
