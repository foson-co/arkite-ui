import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as n,f as x,o as g}from"./iframe-DctACU0w.js";import{q as f}from"./query-Byc6BaYu.js";import{s as h,p as b}from"./utils-DqSDWZNA.js";import{T as N}from"./ThemeProvider-Da9NEXcN.js";import{S as d}from"./SegmentedControl-P0w33uPh.js";import{B as l}from"./Button-B6F2axdk.js";import{D as j}from"./Drawer-BAeDeuWo.js";import"./preload-helper-PPVm8Dsz.js";import"./helpers-PGat8hGR.js";import"./theme-scope-Du1xxXKd.js";import"./create-theme-C9vquUDf.js";import"./choice-navigation-CmoPy2p4.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./use-slot-styles-CVGEnyce.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";const ae={title:"Foundation/Performance Lab",parameters:{layout:"padded"}};function v(s){const o=Array.from({length:s},(w,p)=>({id:p,value:p*7919%100003})),r=performance.now(),{rows:t}=f(o,[{key:"value"}],{page:1,pageSize:50,sort:[{key:"value",direction:"desc"}]}),a=performance.now(),u=h(b(o,"id",[{name:"value"}]),600);return{count:s,page:t,points:u.length,sort:a-r,sample:performance.now()-a}}function i(){const[s,o]=n.useState("10000"),[r,t]=n.useState();return e.jsxs("main",{className:"mx-auto grid max-w-3xl gap-5",children:[e.jsx("h1",{className:"text-2xl font-semibold",children:"大量資料量測"}),e.jsx("p",{children:"單次 CPU 計時，排除資料建立與畫面繪製。百萬筆排序可能短暫阻塞操作。"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[e.jsx(d,{"aria-label":"資料筆數",options:["10000","100000","1000000"].map(a=>({value:a,label:Number(a)/1e4+" 萬"})),value:s,onChange:o}),e.jsx(l,{onClick:()=>t(v(Number(s))),children:"執行量測"})]}),e.jsx("output",{className:"rounded-lg border p-4",children:r?r.count+" 筆 · 排序 "+r.sort.toFixed(2)+" ms · 整理與取樣 "+r.sample.toFixed(2)+" ms · "+r.points+" 點":"請選擇筆數"}),r&&e.jsx("ol",{className:"grid grid-cols-2 gap-2 sm:grid-cols-5","aria-label":"排序前 50 筆",children:r.page.map(a=>e.jsx("li",{className:"bg-muted rounded px-2 py-1 tabular-nums",children:a.value},a.id))})]})}function c({rtl:s}){const[o,r]=n.useState(!1),t=s?"Forest":"Ocean";return e.jsxs(N,{className:"grid min-w-0 justify-items-start gap-5 rounded-lg border p-5",theme:s?x:g,semantic:s?{light:{primary:"152 60% 31%"}}:void 0,dir:s?"rtl":"ltr",style:{"--ark-button-radius":s?"18px":"4px"},children:[e.jsxs("h2",{className:"text-lg font-semibold",children:[t," · ",s?"RTL":"LTR"]}),e.jsx(d,{"aria-label":t,defaultValue:"Day",options:["Day","Week","Month"].map(a=>({value:a,label:a}))}),e.jsxs(l,{onClick:()=>r(!0),children:["Open ",t]}),e.jsx(j,{title:t,open:o,onClose:()=>r(!1),position:s?"left":"right",children:e.jsx(l,{onClick:()=>r(!1),children:"Done"})})]})}function m(){return e.jsxs("main",{className:"mx-auto grid max-w-3xl gap-4",children:[e.jsx("h1",{className:"text-2xl font-semibold",children:"品牌與浮層隔離"}),e.jsxs("div",{className:"grid gap-4 sm:grid-cols-2",children:[e.jsx(c,{rtl:!1}),e.jsx(c,{rtl:!0})]})]})}i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`function DataVolume() {
  const [size, choose] = useState('10000');
  const [result, set] = useState<ReturnType<typeof measure>>();
  return <main className="mx-auto grid max-w-3xl gap-5">
      <h1 className="text-2xl font-semibold">大量資料量測</h1>
      <p>單次 CPU 計時，排除資料建立與畫面繪製。百萬筆排序可能短暫阻塞操作。</p>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl aria-label="資料筆數" options={['10000', '100000', '1000000'].map(value => ({
        value,
        label: Number(value) / 10000 + ' 萬'
      }))} value={size} onChange={choose} />
        <Button onClick={() => set(measure(Number(size)))}>執行量測</Button>
      </div>
      <output className="rounded-lg border p-4">
        {result ? result.count + ' 筆 · 排序 ' + result.sort.toFixed(2) + ' ms · 整理與取樣 ' + result.sample.toFixed(2) + ' ms · ' + result.points + ' 點' : '請選擇筆數'}
      </output>
      {result && <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="排序前 50 筆">
          {result.page.map(row => <li key={row.id} className="bg-muted rounded px-2 py-1 tabular-nums">
              {row.value}
            </li>)}
        </ol>}
    </main>;
}`,...i.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`function BrandIsolation() {
  return <main className="mx-auto grid max-w-3xl gap-4">
      <h1 className="text-2xl font-semibold">品牌與浮層隔離</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Tenant rtl={false} />
        <Tenant rtl />
      </div>
    </main>;
}`,...m.parameters?.docs?.source}}};const te=["DataVolume","BrandIsolation"];export{m as BrandIsolation,i as DataVolume,te as __namedExportsOrder,ae as default};
