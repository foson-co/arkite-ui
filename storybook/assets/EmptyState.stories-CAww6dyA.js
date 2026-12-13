import{j as e}from"./jsx-runtime-DSKd13jk.js";import{c as m}from"./createLucideIcon-DD7P4Qyv.js";import{T as l}from"./triangle-alert-CBncPY6H.js";import{E as d,a as u,N as h,b as y}from"./EmptyState-DTc6I7ok.js";import{B as p}from"./Button-B6F2axdk.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./circle-alert-CBa_ngBZ.js";import"./search-B-fKVmGl.js";import"./LocaleProvider-DH0RxYug.js";import"./plus-C-qg2bzy.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const g=m("ServerCrash",[["path",{d:"M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2",key:"4b9dqc"}],["path",{d:"M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2",key:"22nnkd"}],["path",{d:"M6 6h.01",key:"1utrut"}],["path",{d:"M6 18h.01",key:"uhywen"}],["path",{d:"m13 6-4 6h6l-4 6",key:"14hqih"}]]);const S=m("ShieldX",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m14.5 9.5-5 5",key:"17q4r4"}],["path",{d:"m9.5 9.5 5 5",key:"18nt4w"}]]),F={title:"Data Display/EmptyState",component:d,argTypes:{variant:{control:"select",options:["default","search","error","no-data"]},size:{control:"select",options:["sm","md","lg"]}},args:{title:"No items found",description:"Get started by creating your first item."}},r={},t={args:{title:"No projects yet",description:"Create your first project to get started.",action:e.jsx(p,{variant:"primary",children:"Create Project"})}},a={render:()=>e.jsx(y,{})},o={render:()=>e.jsx(h,{})},s={render:()=>e.jsx(u,{})},i={name:"404 — Not Found",render:()=>e.jsx(d,{size:"lg",icon:e.jsx(l,{className:"h-16 w-16"}),title:"404 — 找不到頁面",description:"你要找的頁面不存在或已被移除。",action:e.jsx(p,{onClick:()=>window.history.back(),children:"回上一頁"})})},c={name:"403 — Forbidden",render:()=>e.jsx(d,{size:"lg",icon:e.jsx(S,{className:"h-16 w-16"}),title:"403 — 沒有權限",description:"你沒有存取此頁面的權限，請聯繫管理員。",action:e.jsx(p,{variant:"secondary",onClick:()=>window.history.back(),children:"返回"})})},n={name:"500 — Server Error",render:()=>e.jsx(d,{size:"lg",icon:e.jsx(g,{className:"h-16 w-16"}),title:"500 — 伺服器錯誤",description:"系統發生異常，請稍後再試。如問題持續，請聯繫技術支援。",action:e.jsx(p,{onClick:()=>window.location.reload(),children:"重新載入"})})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'No projects yet',
    description: 'Create your first project to get started.',
    action: <Button variant="primary">Create Project</Button>
  }
}`,...t.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <NoResults />
}`,...a.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <NoData />
}`,...o.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <ErrorState />
}`,...s.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: '404 — Not Found',
  render: () => <EmptyState size="lg" icon={<AlertTriangle className="h-16 w-16" />} title="404 — 找不到頁面" description="你要找的頁面不存在或已被移除。" action={<Button onClick={() => window.history.back()}>回上一頁</Button>} />
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: '403 — Forbidden',
  render: () => <EmptyState size="lg" icon={<ShieldX className="h-16 w-16" />} title="403 — 沒有權限" description="你沒有存取此頁面的權限，請聯繫管理員。" action={<Button variant="secondary" onClick={() => window.history.back()}>
          返回
        </Button>} />
}`,...c.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: '500 — Server Error',
  render: () => <EmptyState size="lg" icon={<ServerCrash className="h-16 w-16" />} title="500 — 伺服器錯誤" description="系統發生異常，請稍後再試。如問題持續，請聯繫技術支援。" action={<Button onClick={() => window.location.reload()}>重新載入</Button>} />
}`,...n.parameters?.docs?.source}}};const T=["Default","WithAction","SearchNoResults","NoDataPreset","ErrorPreset","Page404","Page403","Page500"];export{r as Default,s as ErrorPreset,o as NoDataPreset,c as Page403,i as Page404,n as Page500,a as SearchNoResults,t as WithAction,T as __namedExportsOrder,F as default};
