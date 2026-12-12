import{j as r}from"./jsx-runtime-g8mjEmdK.js";import{r as p}from"./iframe-bkjjx13o.js";import{S as c}from"./SelectableList.demo-BKp_coWl.js";import{E as d,a as l}from"./EmptyState-CsgSj40v.js";import{c as u}from"./Skeleton-Bhcqh5XH.js";import{B as g}from"./Button-CUs-L48M.js";import"./preload-helper-PPVm8Dsz.js";import"./chunk-DOZAG26H-CUBOPvoe.js";import"./SearchInput-BnDw7os8.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./LocaleProvider-BsL2sYBE.js";import"./search-iHoOmr33.js";import"./createLucideIcon-C6SPQ7GB.js";import"./loader-circle-Dfnx5Ab2.js";import"./x-B09bYAjL.js";import"./DataTable-DmVckDyq.js";import"./surface-Ce18ox2p.js";import"./interactive-target-qDYM_qCm.js";import"./helpers-PGat8hGR.js";import"./check-DkzYnRLj.js";import"./Table-cQT97Orn.js";import"./use-isomorphic-layout-effect-DfYXyc84.js";import"./ScrollFade-CprVOwEk.js";import"./chevron-down-DE4PBJL6.js";import"./chevron-left-BWd3NzxP.js";import"./chevron-right-wF85wXNY.js";import"./minus-DHsAQbQb.js";import"./arrow-up-_UVi4Ovu.js";import"./circle-alert-CHlpZcmJ.js";import"./plus-CHcu4_oD.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";function f({initial:m}){const[e,n]=p.useState(m);return e==="denied"?r.jsx(d,{title:"Access required",description:"Ask a workspace administrator for access to projects."}):e==="loading"?r.jsxs("div",{role:"status",children:[r.jsx("p",{className:"mb-3 text-sm",children:"Loading projects…"}),r.jsx(u,{rows:3,columns:3})]}):e==="error"?r.jsx(l,{title:"Projects could not load",description:"Your changes are safe. Try loading the list again.",onRetry:()=>n("ready")}):e==="empty"?r.jsx(c,{projects:[]}):r.jsxs("div",{className:"space-y-3",children:[r.jsxs("div",{className:"flex items-center justify-between gap-2",children:[r.jsx("span",{role:"status",className:"text-muted-foreground text-sm",children:e==="refreshing"?"Refreshing projects…":"Projects up to date"}),r.jsx(g,{type:"button",variant:"outline",size:"sm",onClick:()=>n(e==="refreshing"?"ready":"refreshing"),children:e==="refreshing"?"Finish refresh":"Simulate refresh"})]}),r.jsx(c,{})]})}const V={title:"Patterns/List States",component:f,parameters:{docs:{description:{component:"Simulated request outcomes. Retry recovers from failure. Keep the list mounted during refresh to preserve focus and search. The host decides access before passing rows."}}}},s={args:{initial:"loading"}},t={args:{initial:"empty"}},i={args:{initial:"error"}},o={args:{initial:"refreshing"}},a={args:{initial:"denied"}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    initial: 'loading'
  }
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    initial: 'empty'
  }
}`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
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
}`,...a.parameters?.docs?.source}}};const W=["InitialLoad","FirstUse","FailedRequest","BackgroundRefresh","AccessRequired"];export{a as AccessRequired,o as BackgroundRefresh,i as FailedRequest,t as FirstUse,s as InitialLoad,W as __namedExportsOrder,V as default};
