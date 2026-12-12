import{j as o}from"./jsx-runtime-reCDfXhB.js";import{e as s,L as r}from"./cartesian-JVu3Jvtx.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-haOIzeXM.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";const p={title:"Extensions/Time series",parameters:{layout:"padded"}},n=Array.from({length:120},(t,a)=>({day:String(a+1),value:Math.round(25+12*Math.sin(a/7)),load:Math.round(40+20*Math.cos(a/7))}));function e(){const t={data:n,dataKey:"day",zoomId:"days",syncId:"days",crosshair:!0,withToolbar:!0,exportFormats:[],performanceMode:"auto",maxPoints:70,height:220};return o.jsxs(s,{children:[o.jsx(r,{...t,title:"Daily volume",series:[{name:"value",dot:!0,gradient:!0}],annotations:[{key:"59",label:"Deployment"}]}),o.jsx(r,{...t,title:"Daily load",series:[{name:"load",dot:!0}],annotations:[{key:"4",label:"Baseline"}]})]})}e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`function LinkedViews() {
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
}`,...e.parameters?.docs?.source}}};const h=["LinkedViews"];export{e as LinkedViews,h as __namedExportsOrder,p as default};
