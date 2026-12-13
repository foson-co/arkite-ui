import{_ as w}from"./preload-helper-PPVm8Dsz.js";import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as s}from"./iframe-DctACU0w.js";import"./advanced-Byv8n42N.js";import{i as S}from"./utils-DqSDWZNA.js";import{G as y}from"./analytics-BBrYvply.js";import{D as x}from"./DataGrid-DTaFZhaw.js";import{S as b}from"./sankey-B_HsdEbl.js";import{L as D}from"./cartesian-C1Ygcm7c.js";import"./interaction-CqleOP36.js";import"./LocaleProvider-DH0RxYug.js";import"./aggregate-rLXfcRMe.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./headless-CC1E_jJH.js";import"./helpers-PGat8hGR.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./DataTable-BCqrQgM0.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./ScrollFade-B6Hf_to3.js";import"./index-BBv7z3y5.js";const Ce={title:"Extensions/Reporting",parameters:{layout:"padded"}},j=Array.from({length:48},(t,r)=>({id:r+1,region:["North","South","West"][r%3],channel:r%2?"Online":"Store",units:5+r%11})),C={label:"Region",value:t=>t.region},k={label:"Channel",value:t=>t.channel},f={label:"Units",operation:"sum",value:t=>t.units},L=["id","region","channel","units"].map(t=>({key:t,header:t,sortable:!0})),F=t=>t.id;function l(){return e.jsx(y,{title:"Orders by region",by:[C,k],measures:[f,{...f,label:"Average",operation:"mean"}],data:j,renderRows:t=>e.jsx(x,{title:"Orders",columns:L,data:t,getRowKey:F})})}function c(){const[t,r]=s.useState("Select a node or link");return e.jsxs(e.Fragment,{children:[e.jsx(b,{title:"Distribution channels",withToolbar:!0,exportFormats:["csv","svg"],nodes:["Warehouse","Direct","Partner","Delivered"].map(a=>({id:a})),links:[{source:"Warehouse",target:"Direct",value:50},{source:"Warehouse",target:"Partner",value:30},{source:"Direct",target:"Delivered",value:50},{source:"Partner",target:"Delivered",value:30}],nodeStyle:a=>({rx:a.id==="Direct"?4:0}),linkStyle:a=>({strokeOpacity:a.value===30?.6:.4}),onNodeClick:a=>r(a.id),onLinkClick:a=>r(a.source+" → "+a.target)}),e.jsx("output",{children:t})]})}function v(t){return{minute:t,load:Math.round(100+35*Math.sin(t/117)+20*Math.cos(t/7))}}function d(){const[t,r]=s.useState(()=>Array.from({length:1e4},(n,o)=>v(o))),[a,i]=s.useState(!1);return s.useEffect(()=>{if(!a)return;const n=setInterval(()=>r(o=>[...o.slice(1),v(o[o.length-1].minute+1)]),1e3);return()=>clearInterval(n)},[a]),e.jsxs(e.Fragment,{children:[e.jsx("button",{className:"mb-3 rounded border p-2",type:"button","aria-pressed":a,onClick:()=>i(!a),children:"Live updates"}),e.jsx(D,{title:"Load by minute",data:t,dataKey:"minute",series:[{name:"load"}],grouping:"mean",withToolbar:!0,withBrush:!0,exportScope:"range",exportFormats:["csv","png","svg","print"]})]})}const h=Array.from({length:36},(t,r)=>({time:1704067200+86400*r,low:r+7,open:r+10,close:r%3?r+13:r+9,high:r+15}));function u(){const t=s.useRef(null),[r,a]=s.useState(!1);return s.useEffect(()=>{let i=!1,n;if(S(h))return w(async()=>{const{createChart:o,CandlestickSeries:m}=await import("./lightweight-charts.production-U7egIW-l.js");return{createChart:o,CandlestickSeries:m}},[],import.meta.url).then(({createChart:o,CandlestickSeries:m})=>{if(i||!t.current)return;const p=o(t.current,{autoSize:!0});n=()=>p.remove(),p.addSeries(m).setData(h.map(g=>({...g,time:g.time}))),p.timeScale().fitContent()}).catch(()=>{i||a(!0)}),()=>{i=!0,n?.()}},[]),e.jsxs("figure",{children:[e.jsxs("figcaption",{children:["Sample daily candles ·"," ",e.jsx("a",{href:"https://www.tradingview.com/",children:"TradingView Lightweight Charts™"})," © 2026 TradingView, Inc."]}),r&&e.jsx("p",{role:"alert",children:"Chart unavailable"}),e.jsx("div",{role:"group","aria-label":"Daily candlestick chart",className:"h-80",ref:t}),e.jsxs("details",{children:[e.jsx("summary",{children:"View daily prices"}),e.jsx("div",{className:"overflow-auto",children:e.jsxs("table",{className:"w-full text-sm","aria-label":"Daily prices",children:[e.jsx("thead",{children:e.jsx("tr",{children:["Date","Open","High","Low","Close"].map(i=>e.jsx("th",{scope:"col",children:i},i))})}),e.jsx("tbody",{children:h.map(i=>e.jsxs("tr",{children:[e.jsx("th",{scope:"row",children:new Date(i.time*1e3).toISOString().slice(0,10)}),e.jsx("td",{children:i.open}),e.jsx("td",{children:i.high}),e.jsx("td",{children:i.low}),e.jsx("td",{children:i.close})]},i.time))})]})})]})]})}l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`function GroupedRecords() {
  return <GroupedGrid title="Orders by region" by={[region, channel]} measures={[measure, {
    ...measure,
    label: 'Average',
    operation: 'mean'
  }]} data={orders} renderRows={rows => <DataGrid title="Orders" columns={columns} data={rows} getRowKey={key} />} />;
}`,...l.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`function Flow() {
  const [selection, set] = useState('Select a node or link');
  return <>
      <SankeyChart title="Distribution channels" withToolbar exportFormats={['csv', 'svg']} nodes={['Warehouse', 'Direct', 'Partner', 'Delivered'].map(id => ({
      id
    }))} links={[{
      source: 'Warehouse',
      target: 'Direct',
      value: 50
    }, {
      source: 'Warehouse',
      target: 'Partner',
      value: 30
    }, {
      source: 'Direct',
      target: 'Delivered',
      value: 50
    }, {
      source: 'Partner',
      target: 'Delivered',
      value: 30
    }]} nodeStyle={n => ({
      rx: n.id === 'Direct' ? 4 : 0
    })} linkStyle={l => ({
      strokeOpacity: l.value === 30 ? 0.6 : 0.4
    })} onNodeClick={n => set(n.id)} onLinkClick={l => set(l.source + ' → ' + l.target)} />
      <output>{selection}</output>
    </>;
}`,...c.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`function Streaming() {
  const [rows, set] = useState(() => Array.from({
    length: 10000
  }, (_, i) => observation(i)));
  const [live, toggle] = useState(false);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => set(previous => [...previous.slice(1), observation(previous[previous.length - 1].minute + 1)]), 1000);
    return () => clearInterval(timer);
  }, [live]);
  return <>
      <button className="mb-3 rounded border p-2" type="button" aria-pressed={live} onClick={() => toggle(!live)}>
        Live updates
      </button>
      <LineChart title="Load by minute" data={rows} dataKey="minute" series={[{
      name: 'load'
    }]} grouping="mean" withToolbar withBrush exportScope="range" exportFormats={['csv', 'png', 'svg', 'print']} />
    </>;
}`,...d.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`function FinancialAdapter() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let disposed = false,
      dispose: (() => void) | undefined;
    if (!isOHLCSeries(data)) return;
    void import('lightweight-charts').then(({
      createChart,
      CandlestickSeries
    }) => {
      if (disposed || !host.current) return;
      const chart = createChart(host.current, {
        autoSize: true
      });
      dispose = () => chart.remove();
      chart.addSeries(CandlestickSeries).setData(data.map(d => ({
        ...d,
        time: d.time as import('lightweight-charts').UTCTimestamp
      })));
      chart.timeScale().fitContent();
    }).catch(() => {
      if (!disposed) setFailed(true);
    });
    return () => {
      disposed = true;
      dispose?.();
    };
  }, []);
  return <figure>
      <figcaption>
        Sample daily candles ·{' '}
        <a href="https://www.tradingview.com/">TradingView Lightweight Charts™</a> © 2026
        TradingView, Inc.
      </figcaption>
      {failed && <p role="alert">Chart unavailable</p>}
      <div role="group" aria-label="Daily candlestick chart" className="h-80" ref={host} />
      <details>
        <summary>View daily prices</summary>
        <div className="overflow-auto">
          <table className="w-full text-sm" aria-label="Daily prices">
            <thead>
              <tr>
                {['Date', 'Open', 'High', 'Low', 'Close'].map(name => <th scope="col" key={name}>
                    {name}
                  </th>)}
              </tr>
            </thead>
            <tbody>
              {data.map(d => <tr key={d.time}>
                  <th scope="row">{new Date(d.time * 1000).toISOString().slice(0, 10)}</th>
                  <td>{d.open}</td>
                  <td>{d.high}</td>
                  <td>{d.low}</td>
                  <td>{d.close}</td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </figure>;
}`,...u.parameters?.docs?.source}}};const ke=["GroupedRecords","Flow","Streaming","FinancialAdapter"];export{u as FinancialAdapter,c as Flow,l as GroupedRecords,d as Streaming,ke as __namedExportsOrder,Ce as default};
