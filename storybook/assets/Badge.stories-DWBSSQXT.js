import{j as e}from"./jsx-runtime-DSKd13jk.js";import{B as a}from"./Badge-BVp6gm-v.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";const y={title:"Primitives/Badge",component:a,argTypes:{variant:{control:"select",options:["default","secondary","success","warning","destructive","outline","info","count"]}},args:{children:"Badge",variant:"default"}},r={},t={args:{variant:"success",children:"Active"}},n={args:{variant:"warning",children:"Pending"}},i={args:{variant:"destructive",children:"Error"}},d={args:{variant:"info",children:"Info"}},c={args:{variant:"outline",children:"Outline"}},m={render:()=>e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(a,{variant:"default",children:"Default"}),e.jsx(a,{variant:"secondary",children:"Secondary"}),e.jsx(a,{variant:"success",children:"Success"}),e.jsx(a,{variant:"warning",children:"Warning"}),e.jsx(a,{variant:"destructive",children:"Destructive"}),e.jsx(a,{variant:"info",children:"Info"}),e.jsx(a,{variant:"outline",children:"Outline"}),e.jsx(a,{variant:"count",children:42})]})},l={name:"Count (tab counters)",render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{children:[e.jsx("p",{className:"mb-2 text-sm font-medium",children:"Neutral count pills — e.g. after tab labels"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-4",children:[e.jsxs("span",{className:"inline-flex items-center text-sm",children:["Items"," ",e.jsx(a,{variant:"count",size:"sm",className:"ml-1.5",children:12})]}),e.jsxs("span",{className:"inline-flex items-center text-sm",children:["Photos"," ",e.jsx(a,{variant:"count",size:"sm",className:"ml-1.5",children:7})]}),e.jsxs("span",{className:"inline-flex items-center text-sm",children:["Logs"," ",e.jsx(a,{variant:"count",size:"sm",className:"ml-1.5",max:99,children:150})]})]})]}),e.jsxs("div",{className:"border-border text-muted-foreground rounded-md border p-4 text-xs",children:[e.jsx("p",{className:"text-foreground mb-2 font-medium",children:"Usage"}),e.jsx("pre",{className:"bg-muted max-w-full rounded-sm p-3 break-all whitespace-pre-wrap",children:`// Composes with max
<Badge variant="count" max={99}>{itemCount}</Badge>  // 150 → "99+"`})]})]})},o={name:"Numeric max (99+ truncation)",render:()=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{children:[e.jsxs("p",{className:"mb-2 text-sm font-medium",children:["With ",e.jsx("code",{className:"text-xs",children:"max=99"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx(a,{variant:"destructive",max:99,children:3}),e.jsx(a,{variant:"destructive",max:99,children:50}),e.jsx(a,{variant:"destructive",max:99,children:99}),e.jsx(a,{variant:"destructive",max:99,children:100}),e.jsx(a,{variant:"destructive",max:99,children:9999})]})]}),e.jsxs("div",{children:[e.jsxs("p",{className:"mb-2 text-sm font-medium",children:["With ",e.jsx("code",{className:"text-xs",children:"max=9"})," (compact counters)"]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx(a,{variant:"info",max:9,children:1}),e.jsx(a,{variant:"info",max:9,children:9}),e.jsx(a,{variant:"info",max:9,children:10}),e.jsx(a,{variant:"info",max:9,children:42})]})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-2 text-sm font-medium",children:"Non-numeric children pass through"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx(a,{variant:"success",max:99,children:"New"}),e.jsx(a,{variant:"outline",max:99,children:"Beta"})]})]}),e.jsxs("div",{className:"border-border text-muted-foreground rounded-md border p-4 text-xs",children:[e.jsx("p",{className:"text-foreground mb-2 font-medium",children:"Usage"}),e.jsx("pre",{className:"bg-muted max-w-full rounded-sm p-3 break-all whitespace-pre-wrap",children:`// Cap at 99; anything higher becomes "99+"
<Badge variant="destructive" max={99}>{unreadCount}</Badge>

// String children are unaffected
<Badge max={99}>New</Badge>  // → "New"`})]})]})},p={pending:{label:"Pending",variant:"warning"},confirmed:{label:"Confirmed",variant:"info"},processing:{label:"Processing",variant:"secondary"},completed:{label:"Completed",variant:"success"},cancelled:{label:"Cancelled",variant:"destructive"},refunded:{label:"Refunded",variant:"outline"}},f=({status:s,map:g})=>{const x=g[s];return e.jsx(a,{variant:x?.variant??"outline",children:x?.label??s})},v=({isActive:s})=>e.jsx(a,{variant:s?"success":"outline",children:s?"Active":"Inactive"}),u={name:"Pattern: Status Badge",render:()=>e.jsxs("div",{className:"space-y-6",children:[e.jsxs("div",{children:[e.jsx("p",{className:"mb-3 text-sm font-medium",children:"Order statuses"}),e.jsx("div",{className:"flex flex-wrap gap-2",children:Object.keys(p).map(s=>e.jsx(f,{status:s,map:p},s))})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-3 text-sm font-medium",children:"Active / Inactive"}),e.jsxs("div",{className:"flex gap-2",children:[e.jsx(v,{isActive:!0}),e.jsx(v,{isActive:!1})]})]}),e.jsxs("div",{className:"border-border text-muted-foreground space-y-2 rounded-md border p-4 text-xs",children:[e.jsx("p",{className:"text-foreground font-medium",children:"How to use this pattern:"}),e.jsx("pre",{className:"bg-muted max-w-full rounded-sm p-3 text-xs break-all whitespace-pre-wrap",children:`// 1. Define status map in your project
const statusMap = {
  active:   { label: '啟用', variant: 'success' },
  inactive: { label: '停用', variant: 'outline' },
}

// 2. Use Badge directly
<Badge variant={statusMap[status].variant}>
  {statusMap[status].label}
</Badge>`})]})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'success',
    children: 'Active'
  }
}`,...t.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'warning',
    children: 'Pending'
  }
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'destructive',
    children: 'Error'
  }
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'info',
    children: 'Info'
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'outline',
    children: 'Outline'
  }
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap gap-2">
      <Badge variant="default">Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="count">{42}</Badge>
    </div>
}`,...m.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: 'Count (tab counters)',
  render: () => <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-medium">Neutral count pills — e.g. after tab labels</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center text-sm">
            Items{' '}
            <Badge variant="count" size="sm" className="ml-1.5">
              {12}
            </Badge>
          </span>
          <span className="inline-flex items-center text-sm">
            Photos{' '}
            <Badge variant="count" size="sm" className="ml-1.5">
              {7}
            </Badge>
          </span>
          <span className="inline-flex items-center text-sm">
            Logs{' '}
            <Badge variant="count" size="sm" className="ml-1.5" max={99}>
              {150}
            </Badge>
          </span>
        </div>
      </div>
      <div className="border-border text-muted-foreground rounded-md border p-4 text-xs">
        <p className="text-foreground mb-2 font-medium">Usage</p>
        <pre className="bg-muted max-w-full rounded-sm p-3 break-all whitespace-pre-wrap">{\`// Composes with max
<Badge variant="count" max={99}>{itemCount}</Badge>  // 150 → "99+"\`}</pre>
      </div>
    </div>
}`,...l.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: 'Numeric max (99+ truncation)',
  render: () => <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-medium">
          With <code className="text-xs">max=99</code>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="destructive" max={99}>
            {3}
          </Badge>
          <Badge variant="destructive" max={99}>
            {50}
          </Badge>
          <Badge variant="destructive" max={99}>
            {99}
          </Badge>
          <Badge variant="destructive" max={99}>
            {100}
          </Badge>
          <Badge variant="destructive" max={99}>
            {9999}
          </Badge>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">
          With <code className="text-xs">max=9</code> (compact counters)
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info" max={9}>
            {1}
          </Badge>
          <Badge variant="info" max={9}>
            {9}
          </Badge>
          <Badge variant="info" max={9}>
            {10}
          </Badge>
          <Badge variant="info" max={9}>
            {42}
          </Badge>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Non-numeric children pass through</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success" max={99}>
            New
          </Badge>
          <Badge variant="outline" max={99}>
            Beta
          </Badge>
        </div>
      </div>

      <div className="border-border text-muted-foreground rounded-md border p-4 text-xs">
        <p className="text-foreground mb-2 font-medium">Usage</p>
        <pre className="bg-muted max-w-full rounded-sm p-3 break-all whitespace-pre-wrap">{\`// Cap at 99; anything higher becomes "99+"
<Badge variant="destructive" max={99}>{unreadCount}</Badge>

// String children are unaffected
<Badge max={99}>New</Badge>  // → "New"\`}</pre>
      </div>
    </div>
}`,...o.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  name: 'Pattern: Status Badge',
  render: () => <div className="space-y-6">
      <div>
        <p className="mb-3 text-sm font-medium">Order statuses</p>
        <div className="flex flex-wrap gap-2">
          {Object.keys(orderStatusMap).map(status => <StatusBadge key={status} status={status} map={orderStatusMap} />)}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-medium">Active / Inactive</p>
        <div className="flex gap-2">
          <ActiveBadge isActive />
          <ActiveBadge isActive={false} />
        </div>
      </div>

      <div className="border-border text-muted-foreground space-y-2 rounded-md border p-4 text-xs">
        <p className="text-foreground font-medium">How to use this pattern:</p>
        <pre className="bg-muted max-w-full rounded-sm p-3 text-xs break-all whitespace-pre-wrap">{\`// 1. Define status map in your project
const statusMap = {
  active:   { label: '啟用', variant: 'success' },
  inactive: { label: '停用', variant: 'outline' },
}

// 2. Use Badge directly
<Badge variant={statusMap[status].variant}>
  {statusMap[status].label}
</Badge>\`}</pre>
      </div>
    </div>
}`,...u.parameters?.docs?.source}}};const C=["Default","Success","Warning","Destructive","Info","Outline","AllVariants","Count","MaxCount","StatusBadgePattern"];export{m as AllVariants,l as Count,r as Default,i as Destructive,d as Info,o as MaxCount,c as Outline,u as StatusBadgePattern,t as Success,n as Warning,C as __namedExportsOrder,y as default};
