import{j as r}from"./jsx-runtime-reCDfXhB.js";import{r as p}from"./iframe-Bp0uo_EZ.js";import{S as c}from"./SelectableList.demo-D8ghUdny.js";import{E as d,a as l}from"./EmptyState-LdPGPSj_.js";import{c as u}from"./Skeleton-BFAAPciO.js";import{B as g}from"./Button-fb555DDo.js";import"./preload-helper-PPVm8Dsz.js";import"./chunk-DOZAG26H-CCdGEYj6.js";import"./SearchInput-CB1yovzd.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./LocaleProvider-Be5HqNGs.js";import"./search-B5tmjRWA.js";import"./createLucideIcon-BGfx4dns.js";import"./loader-circle-BRE1_goH.js";import"./x-Dbkrp82y.js";import"./DataTable-DgnE0fnN.js";import"./surface-QzwDpuIz.js";import"./interactive-target-qDYM_qCm.js";import"./helpers-PGat8hGR.js";import"./check-CkGo_AW7.js";import"./Table-BsBlIQgJ.js";import"./use-isomorphic-layout-effect-DjlR6CF-.js";import"./ScrollFade-3YdpieV2.js";import"./chevron-down-CwtZdPi2.js";import"./chevron-left-D0UrF7AT.js";import"./chevron-right-Ciy-NtuN.js";import"./minus-Dm6R6NLm.js";import"./arrow-up-3NHqbCKl.js";import"./circle-alert-Dy2uVQJX.js";import"./plus-Dj3xdx31.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BbdQ2M8w.js";function f({initial:m}){const[e,n]=p.useState(m);return e==="denied"?r.jsx(d,{title:"Access required",description:"Ask a workspace administrator for access to projects."}):e==="loading"?r.jsxs("div",{role:"status",children:[r.jsx("p",{className:"mb-3 text-sm",children:"Loading projects…"}),r.jsx(u,{rows:3,columns:3})]}):e==="error"?r.jsx(l,{title:"Projects could not load",description:"Your changes are safe. Try loading the list again.",onRetry:()=>n("ready")}):e==="empty"?r.jsx(c,{projects:[]}):r.jsxs("div",{className:"space-y-3",children:[r.jsxs("div",{className:"flex items-center justify-between gap-2",children:[r.jsx("span",{role:"status",className:"text-muted-foreground text-sm",children:e==="refreshing"?"Refreshing projects…":"Projects up to date"}),r.jsx(g,{type:"button",variant:"outline",size:"sm",onClick:()=>n(e==="refreshing"?"ready":"refreshing"),children:e==="refreshing"?"Finish refresh":"Simulate refresh"})]}),r.jsx(c,{})]})}const V={title:"Patterns/List States",component:f,parameters:{docs:{description:{component:"Simulated request outcomes. Retry recovers from failure. Keep the list mounted during refresh to preserve focus and search. The host decides access before passing rows."}}}},s={args:{initial:"loading"}},t={args:{initial:"empty"}},i={args:{initial:"error"}},o={args:{initial:"refreshing"}},a={args:{initial:"denied"}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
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
