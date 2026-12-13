import{j as r}from"./jsx-runtime-DSKd13jk.js";import{C as s}from"./interaction-CqleOP36.js";import{L as a}from"./cartesian-C1Ygcm7c.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./utils-DqSDWZNA.js";import"./LocaleProvider-DH0RxYug.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./index-BBv7z3y5.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";const k={title:"Extensions/Time series",parameters:{layout:"padded"}},i=Array.from({length:120},(t,o)=>({day:String(o+1),value:Math.round(25+12*Math.sin(o/7)),load:Math.round(40+20*Math.cos(o/7))}));function e(){const t={data:i,dataKey:"day",zoomId:"days",syncId:"days",crosshair:!0,withToolbar:!0,exportFormats:[],performanceMode:"auto",maxPoints:70,height:220};return r.jsxs(s,{children:[r.jsx(a,{...t,title:"Daily volume",series:[{name:"value",dot:!0,gradient:!0}],annotations:[{key:"59",label:"Deployment"}]}),r.jsx(a,{...t,title:"Daily load",series:[{name:"load",dot:!0}],annotations:[{key:"4",label:"Baseline"}]})]})}e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`function LinkedViews() {
  const common = {
    data,
    dataKey: 'day',
    zoomId: 'days',
    syncId: 'days',
    crosshair: true,
    withToolbar: true,
    exportFormats: [],
    performanceMode: 'auto',
    maxPoints: 70,
    height: 220
  } as const;
  return <ChartProvider>
      <LineChart {...common} title="Daily volume" series={[{
      name: 'value',
      dot: true,
      gradient: true
    }]} annotations={[{
      key: '59',
      label: 'Deployment'
    }]} />
      <LineChart {...common} title="Daily load" series={[{
      name: 'load',
      dot: true
    }]} annotations={[{
      key: '4',
      label: 'Baseline'
    }]} />
    </ChartProvider>;
}`,...e.parameters?.docs?.source}}};const C=["LinkedViews"];export{e as LinkedViews,C as __namedExportsOrder,k as default};
