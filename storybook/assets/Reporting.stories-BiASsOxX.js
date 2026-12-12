import{_ as R}from"./preload-helper-PPVm8Dsz.js";import{j as r}from"./jsx-runtime-g8mjEmdK.js";import{r as f}from"./iframe-bkjjx13o.js";import"./advanced-CyHn4sZ7.js";import{a as T,C as G,i as L,j as E,L as O}from"./cartesian-C9roURT8.js";import{g as I}from"./aggregate-DBHxtEl6.js";import{D as M}from"./DataGrid-DmVL2OjE.js";import"./index-BH7-YQnU.js";import"./index-D_4HlpSa.js";import"./index-C_NZHL5h.js";import"./layout-BB66fWYf.js";import"./Drawer-Dy11ZFUw.js";import"./chunk-XFBFMRZK-C-dVykGT.js";import"./use-has-mounted-CY0BRH3E.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";import"./position-styles-DbKU6Q3p.js";import"./LocaleProvider-BsL2sYBE.js";import"./x-B09bYAjL.js";import"./createLucideIcon-C6SPQ7GB.js";import"./chunk-WDWQKW4Y-CchZHa0u.js";import"./DataTable-DmVckDyq.js";import"./Button-CUs-L48M.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";import"./surface-Ce18ox2p.js";import"./interactive-target-qDYM_qCm.js";import"./helpers-PGat8hGR.js";import"./check-DkzYnRLj.js";import"./Table-cQT97Orn.js";import"./use-isomorphic-layout-effect-DfYXyc84.js";import"./ScrollFade-CprVOwEk.js";import"./chevron-down-DE4PBJL6.js";import"./chevron-left-BWd3NzxP.js";import"./chevron-right-wF85wXNY.js";import"./minus-DHsAQbQb.js";import"./arrow-up-_UVi4Ovu.js";function F({nodes:e,links:l}){const a=new Map(e.map((t,o)=>[t.id,{node:t,i:o,input:0,output:0,depth:0,pending:0,edges:[],x:0,y:0,height:0,inY:0,outY:0}]));if(a.size!==e.length||e.some(t=>!t.id))return;for(const t of l){const o=a.get(t.source),s=a.get(t.target);if(!o||!s||!Number.isFinite(t.value)||t.value<=0)return;o.output+=t.value,s.input+=t.value,s.pending++,o.edges.push(t)}const i=[...a.values()].filter(t=>!t.pending),c=[];for(const t of i){(c[t.depth]??=[]).push(t);for(const o of t.edges){const s=a.get(o.target);s.depth=Math.max(s.depth,t.depth+1),--s.pending===0&&i.push(s)}}if(i.length!==a.size)return;const u=c.reduce((t,o)=>Math.max(t,o.length*38),310),h=t=>Math.max(t.input,t.output),m=c.reduce((t,o)=>Math.min(t,(u-24*o.length)/(o.reduce((s,d)=>s+h(d),0)||1)),1/0);if(!m||!Number.isFinite(m))return;c.forEach((t,o)=>{let s=12;for(const d of t)d.x=12+740*o/Math.max(1,c.length-1),d.y=d.inY=d.outY=s,d.height=Math.max(3,h(d)*m),s+=d.height+20});const n=l.map(t=>{const o=a.get(t.source),s=a.get(t.target),d=t.value*m,x=o.x+16,p=o.outY+d/2,y=s.inY+d/2,v=(x+s.x)/2;return o.outY+=d,s.inY+=d,{d:"M"+x+" "+p+" C"+v+" "+p+" "+v+" "+y+" "+s.x+" "+y,width:d,color:t.color??o.node.color??L(o.i)}});return{height:u,paths:n,points:[...a.values()]}}function _(e){return!!F(e)}function j(e){const{nodes:l,links:a}=e,i=F(e),c=[...l.map((n,t)=>({label:n.label??n.id,value:Math.max(i?.points[t].input??0,i?.points[t].output??0),click:()=>e.onNodeClick?.(n)})),...a.map(n=>({label:n.source+" → "+n.target,value:n.value,click:()=>e.onLinkClick?.(n)}))],u=c.map((n,t)=>({row:n,index:t,key:String(t)})),h=T({onItemClick:n=>n.row.click()},u);if(!i&&l.length+a.length)return r.jsx("div",{role:"alert",children:"Invalid flow. Check unique nodes, positive weights and acyclic links."});const m=h.highlighted??h.selected;return r.jsx(G,{options:e,headers:["Node / flow","Value"],rows:c.map(n=>[n.label,String(n.value)]),state:h,items:u,empty:!a.length,tip:({row:n})=>({label:n.label,entries:[{label:"Value",value:String(n.value)}]}),children:i&&r.jsxs("svg",{width:"100%",height:"100%",viewBox:"0 0 780 "+i.height,children:[i.paths.map(({d:n,width:t,color:o},s)=>r.jsx("path",{d:n,stroke:o,strokeWidth:t,strokeOpacity:m===String(l.length+s)?1:.42,fill:"none","data-point":l.length+s,style:e.linkStyle?.(a[s])},s)),i.points.map(({node:n,i:t,x:o,y:s,height:d})=>r.jsxs("g",{"data-point":t,children:[r.jsx("rect",{x:o,y:s,width:16,height:d,fill:n.color??L(t),stroke:m===String(t)?"currentColor":"none",strokeWidth:3,style:e.nodeStyle?.(n)}),r.jsx("text",{x:o>390?o-5:o+21,y:s+d/2,dominantBaseline:"middle",textAnchor:o>390?"end":"start",fill:"currentColor",children:n.label??n.id})]},n.id))]})})}try{_.displayName="isSankeyData",_.__docgenInfo={description:"",displayName:"isSankeyData",props:{nodes:{defaultValue:null,description:"",name:"nodes",required:!0,type:{name:"readonly SankeyNode[]"}},links:{defaultValue:null,description:"",name:"links",required:!0,type:{name:"readonly SankeyLink[]"}}}}}catch{}try{j.displayName="SankeyChart",j.__docgenInfo={description:"",displayName:"SankeyChart",props:{nodeStyle:{defaultValue:null,description:"",name:"nodeStyle",required:!1,type:{name:"((node: SankeyNode) => CSSProperties)"}},linkStyle:{defaultValue:null,description:"",name:"linkStyle",required:!1,type:{name:"((link: SankeyLink) => CSSProperties)"}},onNodeClick:{defaultValue:null,description:"",name:"onNodeClick",required:!1,type:{name:"((node: SankeyNode) => void)"}},onLinkClick:{defaultValue:null,description:"",name:"onLinkClick",required:!1,type:{name:"((link: SankeyLink) => void)"}},withToolbar:{defaultValue:null,description:"",name:"withToolbar",required:!1,type:{name:"boolean"}},exportFormats:{defaultValue:null,description:"",name:"exportFormats",required:!1,type:{name:"readonly ChartExportFormat[]"}},exportScope:{defaultValue:null,description:"",name:"exportScope",required:!1,type:{name:"enum",value:[{value:'"all"'},{value:'"range"'},{value:'"filtered"'}]}},csv:{defaultValue:null,description:"",name:"csv",required:!1,type:{name:"ChartCsvOptions"}},pngScale:{defaultValue:null,description:"",name:"pngScale",required:!1,type:{name:"number"}},onExport:{defaultValue:null,description:"",name:"onExport",required:!1,type:{name:"((request: ChartExportRequest) => void | Promise<void>)"}},title:{defaultValue:null,description:"",name:"title",required:!0,type:{name:"string"}},description:{defaultValue:null,description:"",name:"description",required:!1,type:{name:"string"}},height:{defaultValue:null,description:"",name:"height",required:!1,type:{name:"number"}},className:{defaultValue:null,description:"",name:"className",required:!1,type:{name:"string"}},loading:{defaultValue:null,description:"",name:"loading",required:!1,type:{name:"boolean"}},error:{defaultValue:null,description:"",name:"error",required:!1,type:{name:"ReactNode"}},withLegend:{defaultValue:null,description:"",name:"withLegend",required:!1,type:{name:"boolean"}},withTooltip:{defaultValue:null,description:"",name:"withTooltip",required:!1,type:{name:"boolean"}},hiddenSeries:{defaultValue:null,description:"",name:"hiddenSeries",required:!1,type:{name:"readonly string[]"}},onLegendChange:{defaultValue:null,description:"",name:"onLegendChange",required:!1,type:{name:"((hidden: string[]) => void)"}},renderLegend:{defaultValue:null,description:"",name:"renderLegend",required:!1,type:{name:"((props: ChartLegendProps) => ReactNode)"}},config:{defaultValue:null,description:"",name:"config",required:!1,type:{name:"ChartConfig"}},locale:{defaultValue:null,description:"",name:"locale",required:!1,type:{name:"string"}},palette:{defaultValue:null,description:"",name:"palette",required:!1,type:{name:"readonly string[]"}},labels:{defaultValue:null,description:"",name:"labels",required:!1,type:{name:"ChartLabels"}},format:{defaultValue:null,description:"",name:"format",required:!1,type:{name:"ChartFormat"}},valueFormatter:{defaultValue:null,description:"",name:"valueFormatter",required:!1,type:{name:"((value: number) => string)"}},nodes:{defaultValue:null,description:"",name:"nodes",required:!0,type:{name:"readonly SankeyNode[]"}},links:{defaultValue:null,description:"",name:"links",required:!0,type:{name:"readonly SankeyLink[]"}}}}}catch{}const P=e=>e===null?"—":String(e),A="rounded underline underline-offset-4 focus-visible:outline-2";function q({title:e,data:l,by:a,measures:i,renderRows:c,expandedGroups:u,onExpandedGroupsChange:h,format:m}){const n=f.useMemo(()=>I(l,a,i),[l,a,i]),[t,o]=f.useState(new Set),s=u??t;function d(x){return r.jsx("ul",{className:"space-y-2",children:x.map(p=>{const y=s.has(p.id),v=p.path.length-1;return r.jsxs("li",{className:"rounded border p-3",children:[r.jsxs("button",{className:A,type:"button","aria-expanded":y,onClick:()=>{const g=new Set(s);y?g.delete(p.id):g.add(p.id),u||o(g),h?.(g)},children:[a[v].label," · ",P(p.path[v])," (",p.rows.length,")"]}),r.jsx("dl",{className:"flex flex-wrap gap-4 py-2",children:p.values.map((g,C)=>r.jsxs("div",{children:[r.jsx("dt",{className:"text-muted-foreground text-xs",children:i[C].label}),r.jsx("dd",{children:g===null?"—":m?.(g,C)??g})]},C))}),y&&(p.children.length?d(p.children):c(p.rows))]},p.id)})})}return r.jsxs("section",{"aria-label":e,children:[r.jsx("h2",{className:"mb-2 font-semibold",children:e}),d(n)]})}try{q.displayName="GroupedGrid",q.__docgenInfo={description:"",displayName:"GroupedGrid",props:{title:{defaultValue:null,description:"",name:"title",required:!0,type:{name:"string"}},data:{defaultValue:null,description:"",name:"data",required:!0,type:{name:"readonly T[]"}},by:{defaultValue:null,description:"",name:"by",required:!0,type:{name:"readonly GridDimensionField<T>[]"}},measures:{defaultValue:null,description:"",name:"measures",required:!0,type:{name:"readonly GridMeasure<T>[]"}},renderRows:{defaultValue:null,description:"",name:"renderRows",required:!0,type:{name:"(rows: readonly T[]) => ReactNode"}},expandedGroups:{defaultValue:null,description:"",name:"expandedGroups",required:!1,type:{name:"ReadonlySet<string>"}},onExpandedGroupsChange:{defaultValue:null,description:"",name:"onExpandedGroupsChange",required:!1,type:{name:"((expanded: Set<string>) => void)"}},format:{defaultValue:null,description:"",name:"format",required:!1,type:{name:"((value: number, index: number) => string)"}}}}}catch{}const Le={title:"Extensions/Reporting",parameters:{layout:"padded"}},W=Array.from({length:48},(e,l)=>({id:l+1,region:["North","South","West"][l%3],channel:l%2?"Online":"Store",units:5+l%11})),Y={label:"Region",value:e=>e.region},H={label:"Channel",value:e=>e.channel},N={label:"Units",operation:"sum",value:e=>e.units},z=["id","region","channel","units"].map(e=>({key:e,header:e,sortable:!0})),B=e=>e.id;function S(){return r.jsx(q,{title:"Orders by region",by:[Y,H],measures:[N,{...N,label:"Average",operation:"mean"}],data:W,renderRows:e=>r.jsx(M,{title:"Orders",columns:z,data:e,getRowKey:B})})}function b(){const[e,l]=f.useState("Select a node or link");return r.jsxs(r.Fragment,{children:[r.jsx(j,{title:"Distribution channels",withToolbar:!0,exportFormats:["csv","svg"],nodes:["Warehouse","Direct","Partner","Delivered"].map(a=>({id:a})),links:[{source:"Warehouse",target:"Direct",value:50},{source:"Warehouse",target:"Partner",value:30},{source:"Direct",target:"Delivered",value:50},{source:"Partner",target:"Delivered",value:30}],nodeStyle:a=>({rx:a.id==="Direct"?4:0}),linkStyle:a=>({strokeOpacity:a.value===30?.6:.4}),onNodeClick:a=>l(a.id),onLinkClick:a=>l(a.source+" → "+a.target)}),r.jsx("output",{children:e})]})}function D(e){return{minute:e,load:Math.round(100+35*Math.sin(e/117)+20*Math.cos(e/7))}}function w(){const[e,l]=f.useState(()=>Array.from({length:1e4},(c,u)=>D(u))),[a,i]=f.useState(!1);return f.useEffect(()=>{if(!a)return;const c=setInterval(()=>l(u=>[...u.slice(1),D(u[u.length-1].minute+1)]),1e3);return()=>clearInterval(c)},[a]),r.jsxs(r.Fragment,{children:[r.jsx("button",{className:"mb-3 rounded border p-2",type:"button","aria-pressed":a,onClick:()=>i(!a),children:"Live updates"}),r.jsx(O,{title:"Load by minute",data:e,dataKey:"minute",series:[{name:"load"}],grouping:"mean",withToolbar:!0,withBrush:!0,exportScope:"range",exportFormats:["csv","png","svg","print"]})]})}const V=Array.from({length:36},(e,l)=>({time:1704067200+86400*l,low:l+7,open:l+10,close:l%3?l+13:l+9,high:l+15}));function k(){const e=f.useRef(null),[l,a]=f.useState(!1);return f.useEffect(()=>{let i=!1,c;if(E(V))return R(async()=>{const{createChart:u,CandlestickSeries:h}=await import("./lightweight-charts.production-U7egIW-l.js");return{createChart:u,CandlestickSeries:h}},[],import.meta.url).then(({createChart:u,CandlestickSeries:h})=>{if(i||!e.current)return;const m=u(e.current,{autoSize:!0});c=()=>m.remove(),m.addSeries(h).setData(V.map(n=>({...n,time:n.time}))),m.timeScale().fitContent()}).catch(()=>{i||a(!0)}),()=>{i=!0,c?.()}},[]),r.jsxs("figure",{children:[r.jsxs("figcaption",{children:["Sample daily candles ·"," ",r.jsx("a",{href:"https://www.tradingview.com/",children:"TradingView Lightweight Charts™"})," © 2026 TradingView, Inc."]}),l&&r.jsx("p",{role:"alert",children:"Chart unavailable"}),r.jsx("div",{role:"group","aria-label":"Daily candlestick chart",className:"h-80",ref:e}),r.jsxs("details",{children:[r.jsx("summary",{children:"View daily prices"}),r.jsx("div",{className:"overflow-auto",children:r.jsxs("table",{className:"w-full text-sm","aria-label":"Daily prices",children:[r.jsx("thead",{children:r.jsx("tr",{children:["Date","Open","High","Low","Close"].map(i=>r.jsx("th",{scope:"col",children:i},i))})}),r.jsx("tbody",{children:V.map(i=>r.jsxs("tr",{children:[r.jsx("th",{scope:"row",children:new Date(i.time*1e3).toISOString().slice(0,10)}),r.jsx("td",{children:i.open}),r.jsx("td",{children:i.high}),r.jsx("td",{children:i.low}),r.jsx("td",{children:i.close})]},i.time))})]})})]})]})}S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`function GroupedRecords() {
  return <GroupedGrid title="Orders by region" by={[region, channel]} measures={[measure, {
    ...measure,
    label: 'Average',
    operation: 'mean'
  }]} data={orders} renderRows={rows => <DataGrid title="Orders" columns={columns} data={rows} getRowKey={key} />} />;
}`,...S.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`function Flow() {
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
}`,...b.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`function Streaming() {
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
}`,...w.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`function FinancialAdapter() {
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
}`,...k.parameters?.docs?.source}}};const Fe=["GroupedRecords","Flow","Streaming","FinancialAdapter"];export{k as FinancialAdapter,b as Flow,S as GroupedRecords,w as Streaming,Fe as __namedExportsOrder,Le as default};
