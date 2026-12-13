import{j as e}from"./jsx-runtime-DSKd13jk.js";import{T as i}from"./Timeline-Dvtv9KgB.js";import{B as n}from"./Badge-BVp6gm-v.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./item-action-tJfgV-eJ.js";import"./field-a11y-l0mwovqb.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";const h={title:"Data Display/Timeline",component:i},o=[{date:"2024-01-15 14:32",title:"User logged in",description:"wilson@example.com from 192.168.1.1",variant:"primary"},{date:"2024-01-15 14:35",title:"Settings updated",description:"Changed notification preferences",variant:"muted"},{date:"2024-01-15 14:38",title:"Verification email sent",description:"Delivery scheduled by the notification service",variant:"info"},{date:"2024-01-15 14:40",title:"API key created",description:e.jsxs("div",{className:"mt-1 flex items-center gap-2",children:[e.jsx("code",{className:"bg-muted rounded-sm px-1.5 py-0.5 text-xs",children:"sk-prod-***"}),e.jsx(n,{variant:"success",children:"Active"})]}),variant:"success"},{date:"2024-01-15 15:00",title:"Failed login attempt",description:"Invalid password (3rd attempt)",variant:"destructive"},{date:"2024-01-15 15:05",title:"Account locked",description:"Too many failed attempts. Auto-unlock in 30 minutes.",variant:"warning"}],a=()=>e.jsx(i,{items:o}),r=()=>e.jsx(i,{items:o,size:"sm"}),m=[{title:"Order placed",date:"Jan 10"},{title:"Payment confirmed",date:"Jan 10"},{title:"Processing",date:"Jan 11",variant:"primary"},{title:"Shipped",date:"Jan 12",variant:"success"}],s=()=>e.jsx(i,{items:m}),t=()=>e.jsx(i,{items:[{date:"2024-01-15 14:32",title:"User logged in",description:"wilson@example.com from 192.168.1.1",variant:"primary",href:"#audit-1"},{date:"2024-01-15 14:40",title:"API key created",description:"sk-prod-***",variant:"success",onClick:()=>{}},{date:"2024-01-15 15:00",title:"Failed login attempt",variant:"destructive"}]});a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:"() => <Timeline items={auditItems} />",...a.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:'() => <Timeline items={auditItems} size="sm" />',...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:"() => <Timeline items={simpleItems} />",...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`() => <Timeline items={[{
  date: '2024-01-15 14:32',
  title: 'User logged in',
  description: 'wilson@example.com from 192.168.1.1',
  variant: 'primary',
  href: '#audit-1'
}, {
  date: '2024-01-15 14:40',
  title: 'API key created',
  description: 'sk-prod-***',
  variant: 'success',
  onClick: () => {}
}, {
  date: '2024-01-15 15:00',
  title: 'Failed login attempt',
  variant: 'destructive'
}]} />`,...t.parameters?.docs?.source},description:{story:"Items with `href` (or `onClick`) render their title as a link (or button).",...t.parameters?.docs?.description}}};const I=["AuditLog","Small","Simple","ClickableItems"];export{a as AuditLog,t as ClickableItems,s as Simple,r as Small,I as __namedExportsOrder,h as default};
