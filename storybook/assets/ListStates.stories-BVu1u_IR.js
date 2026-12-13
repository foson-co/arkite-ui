import{j as r}from"./jsx-runtime-DSKd13jk.js";import{r as p}from"./iframe-DctACU0w.js";import{S as m}from"./SelectableList.demo-MB_dyhjP.js";import{E as d,a as l}from"./EmptyState-DTc6I7ok.js";import{c as u}from"./Skeleton-Cif7uf8C.js";import{B as g}from"./Button-B6F2axdk.js";import"./preload-helper-PPVm8Dsz.js";import"./chunk-DOZAG26H-BQpw-80l.js";import"./SearchInput-DUlwQnIv.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./search-B-fKVmGl.js";import"./createLucideIcon-DD7P4Qyv.js";import"./loader-circle-BKJFPFiu.js";import"./x-B08VmkAG.js";import"./DataTable-BCqrQgM0.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./ScrollFade-B6Hf_to3.js";import"./circle-alert-CBa_ngBZ.js";import"./plus-C-qg2bzy.js";import"./use-slot-styles-CVGEnyce.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";function f({initial:c}){const[e,n]=p.useState(c);return e==="denied"?r.jsx(d,{title:"Access required",description:"Ask a workspace administrator for access to projects."}):e==="loading"?r.jsxs("div",{role:"status",children:[r.jsx("p",{className:"mb-3 text-sm",children:"Loading projects…"}),r.jsx(u,{rows:3,columns:3})]}):e==="error"?r.jsx(l,{title:"Projects could not load",description:"Your changes are safe. Try loading the list again.",onRetry:()=>n("ready")}):e==="empty"?r.jsx(m,{projects:[]}):r.jsxs("div",{className:"space-y-3",children:[r.jsxs("div",{className:"flex items-center justify-between gap-2",children:[r.jsx("span",{role:"status",className:"text-muted-foreground text-sm",children:e==="refreshing"?"Refreshing projects…":"Projects up to date"}),r.jsx(g,{type:"button",variant:"outline",size:"sm",onClick:()=>n(e==="refreshing"?"ready":"refreshing"),children:e==="refreshing"?"Finish refresh":"Simulate refresh"})]}),r.jsx(m,{})]})}const rr={title:"Patterns/List States",component:f,parameters:{docs:{description:{component:"Simulated request outcomes. Retry recovers from failure. Keep the list mounted during refresh to preserve focus and search. The host decides access before passing rows."}}}},t={args:{initial:"loading"}},s={args:{initial:"empty"}},i={args:{initial:"error"}},o={args:{initial:"refreshing"}},a={args:{initial:"denied"}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    initial: 'loading'
  }
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    initial: 'empty'
  }
}`,...s.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    initial: 'error'
  }
}`,...i.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    initial: 'refreshing'
  }
}`,...o.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    initial: 'denied'
  }
}`,...a.parameters?.docs?.source}}};const er=["InitialLoad","FirstUse","FailedRequest","BackgroundRefresh","AccessRequired"];export{a as AccessRequired,o as BackgroundRefresh,i as FailedRequest,s as FirstUse,t as InitialLoad,er as __namedExportsOrder,rr as default};
