const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./export-Bw3onc28.js","./cartesian-C9roURT8.js","./jsx-runtime-g8mjEmdK.js","./iframe-bkjjx13o.js","./preload-helper-PPVm8Dsz.js","./iframe-BOtLF__q.css","./index-BH7-YQnU.js","./index-D_4HlpSa.js","./index-C_NZHL5h.js"])))=>i.map(i=>d[i]);
import{_ as B}from"./preload-helper-PPVm8Dsz.js";import{j as s}from"./jsx-runtime-g8mjEmdK.js";import{r as u}from"./iframe-bkjjx13o.js";import{A as m,q as K,g as E}from"./advanced-CMQVBQgj.js";import{g as I}from"./aggregate-DBHxtEl6.js";import{B as T}from"./cartesian-C9roURT8.js";import"./helpers-PGat8hGR.js";import"./layout-BB66fWYf.js";import"./Drawer-Dy11ZFUw.js";import"./chunk-XFBFMRZK-C-dVykGT.js";import"./use-has-mounted-CY0BRH3E.js";import"./index-D_4HlpSa.js";import"./index-C_NZHL5h.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";import"./position-styles-DbKU6Q3p.js";import"./LocaleProvider-BsL2sYBE.js";import"./x-B09bYAjL.js";import"./createLucideIcon-C6SPQ7GB.js";import"./chunk-WDWQKW4Y-CchZHa0u.js";import"./index-BH7-YQnU.js";const ie={title:"Extensions/Advanced DataGrid",parameters:{layout:"padded"}};function j(e){return{id:e,name:"Record "+(e+1),team:["North","South","East","West"][e%4],date:"2026-12-"+String(e%28+1).padStart(2,"0"),units:e*137%991,version:1}}const c=Array.from({length:1e4},(e,t)=>j(t)),p=e=>e.id,d=[{header:"Record",key:"name",sortable:!0,group:"Identity",width:190,editor:{apply:(e,t)=>({...e,name:t})}},{header:"Team",key:"team",sortable:!0,group:"Identity",editor:{apply:(e,t)=>({...e,team:t})},renderEditor:({value:e,onChange:t,finish:r})=>s.jsx("select",{"aria-label":"Team",value:e,onChange:n=>t(n.target.value),onBlur:r,children:["North","South","East","West"].map(n=>s.jsx("option",{children:n},n))})},{header:"Date",key:"date",sortable:!0,group:"Activity"},{header:"Units",key:"units",sortable:!0,group:"Activity",editor:{type:"number",apply:(e,t)=>({...e,units:Number(t)})},validateAsync:async e=>!e||!Number.isFinite(Number(e))||Number(e)<0?"Enter a non-negative number":void 0}],N={label:"Units",operation:"sum",value:e=>e.units},v={label:"Team",value:e=>e.team},y={label:"Band",value:e=>e.units>=500?"High":"Low"},w=()=>{const[e,t]=u.useState(()=>c.slice(0,100)),[r,n]=u.useState({version:1,query:{page:1,pageSize:50},pinned:{name:"left"}}),[a,l]=u.useState(r),[g,x]=u.useState(""),[R,k]=u.useState("");function C(o,i){x(o),k(i),n({...r,query:{...r.query,page:1,filter:{logic:"and",rules:[...o?[{key:"units",op:"number",min:o}]:[],...i?[{key:"date",op:"date",min:i}]:[]]}}})}return s.jsxs("div",{className:"grid gap-4",children:[s.jsx("p",{children:"Shift-click headers to sort by several columns. Press F2 to edit and save one row at a time."}),s.jsxs("div",{className:"flex flex-wrap gap-3",children:[s.jsxs("label",{children:["Minimum units"," ",s.jsx("input",{className:"w-24 rounded border",type:"number",value:g,onChange:o=>C(o.target.value,R)})]}),s.jsxs("label",{children:["From"," ",s.jsx("input",{className:"rounded border",type:"date",value:R,onChange:o=>C(g,o.target.value)})]}),s.jsx("button",{type:"button",onClick:()=>l(r),children:"Save view"}),s.jsx("button",{type:"button",onClick:()=>{n(a);const o=a.query.filter;if(x(""),k(""),o&&"rules"in o)for(const i of o.rules)"min"in i&&(i.op==="date"?k:x)(String(i.min))},children:"Restore view"})]}),s.jsx(m,{dataset:"worksheet",title:"Inventory",data:e,columns:d,getRowKey:p,viewState:r,onViewStateChange:n,getVersion:o=>o.version,onCommit:o=>t(i=>i.map(A=>{const G=o.find(q=>q.id===A.id)?.next;return G?{...G,version:A.version+1}:A})),pinnedBottom:[{...j(-1),name:"Total",date:"",team:"",units:e.reduce((o,i)=>o+i.units,0)}]})]})},_=e=>new Promise(t=>setTimeout(t,e)),D={async getRows({query:e,signal:t}){await _(180),t.throwIfAborted();const r=K(c,d,e),n=Number(e.cursor??0),a=n+e.pageSize;return{rows:r.all.slice(n,a),total:r.total,nextCursor:a<r.total?String(a):null,aggregates:{Units:r.all.reduce((l,g)=>l+g.units,0)}}}},f=()=>s.jsx(m,{title:"遠端查詢",dataset:"remote",dataSource:D,columns:d,getRowKey:p,locale:"zh-TW",infinite:!0,onExport:async e=>{const t=K(c,d,e.query).all,r=e.scope==="page"?e.loaded:e.scope==="filtered"?t:t.filter(a=>E(e.selection,a.id));for(let a=0;a<=100;a+=10)await _(100),e.signal.throwIfAborted(),e.progress(a);const{downloadGridCsv:n}=await B(async()=>{const{downloadGridCsv:a}=await import("./export-Bw3onc28.js");return{downloadGridCsv:a}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);e.signal.throwIfAborted(),n(r,d.map(a=>({header:String(a.header),value:l=>l[a.key]})))}}),M=[...d,...Array.from({length:196},(e,t)=>({key:"week"+t,header:"Metric "+(t+1),cell:r=>r.units+t}))],h=()=>{const[e]=u.useState(()=>Array.from({length:1e5},(t,r)=>j(r)));return s.jsx(m,{title:"100,000 × 200",dataset:"wide",data:e,columns:M,getRowKey:p,cardBreakpoint:0,defaultViewState:{version:1,query:{page:1,pageSize:e.length},pinned:{name:"left",team:"left",units:"right"}}})},b=()=>s.jsx(m,{title:"Teams",dataset:"tree",columns:d,data:c.slice(0,8),getRowKey:p,dynamicRowHeight:!0,tree:{children:e=>e.id<8?c.slice(20+e.id*4,24+e.id*4):[]}}),S=()=>{const[e,t]=u.useState(null),r=I(c,[v,y],[N]).flatMap(a=>a.children.map(l=>({label:l.path.join(" / "),units:l.values[0]??0}))),n=c.filter(a=>!e||[v.value(a),y.value(a)].join(" / ")===e);return s.jsxs("div",{className:"grid min-w-0 gap-4",children:[s.jsx(T,{title:"Units by team and band",dataKey:"label",data:r,getRowKey:a=>a.label,series:[{name:"units",label:"Units"}],selectedKey:e,onSelectionChange:t}),s.jsx("button",{type:"button",onClick:()=>t(null),children:"Show every team"}),s.jsx(m,{title:"Breakdown",dataset:"analysis",data:n,columns:d,getRowKey:p,groupBy:[v,y],measures:[N],onCellActivate:a=>t([v.value(a),y.value(a)].join(" / "))})]})};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`() => {
  const [rows, set] = useState(() => data.slice(0, 100));
  const [view, update] = useState<GridViewState>({
    version: 1,
    query: {
      page: 1,
      pageSize: 50
    },
    pinned: {
      name: 'left'
    }
  });
  const [saved, save] = useState(view);
  const [min, setMin] = useState(''),
    [after, setAfter] = useState('');
  function filter(n: string, d: string) {
    setMin(n);
    setAfter(d);
    update({
      ...view,
      query: {
        ...view.query,
        page: 1,
        filter: {
          logic: 'and',
          rules: [...(n ? [{
            key: 'units',
            op: 'number' as const,
            min: n
          }] : []), ...(d ? [{
            key: 'date',
            op: 'date' as const,
            min: d
          }] : [])]
        }
      }
    });
  }
  return <div className="grid gap-4">
      <p>
        Shift-click headers to sort by several columns. Press F2 to edit and save one row at a time.
      </p>
      <div className="flex flex-wrap gap-3">
        <label>
          Minimum units{' '}
          <input className="w-24 rounded border" type="number" value={min} onChange={e => filter(e.target.value, after)} />
        </label>
        <label>
          From{' '}
          <input className="rounded border" type="date" value={after} onChange={e => filter(min, e.target.value)} />
        </label>
        <button type="button" onClick={() => save(view)}>
          Save view
        </button>
        <button type="button" onClick={() => {
        update(saved);
        const f = saved.query.filter;
        setMin('');
        setAfter('');
        if (f && 'rules' in f) for (const rule of f.rules) if ('min' in rule) (rule.op === 'date' ? setAfter : setMin)(String(rule.min));
      }}>
          Restore view
        </button>
      </div>
      <AdvancedDataGrid dataset="worksheet" title="Inventory" data={rows} columns={columns} getRowKey={key} viewState={view} onViewStateChange={update} getVersion={r => r.version} onCommit={changes => set(old => old.map(r => {
      const next = changes.find(c => c.id === r.id)?.next;
      return next ? {
        ...next,
        version: r.version + 1
      } : r;
    }))} pinnedBottom={[{
      ...record(-1),
      name: 'Total',
      date: '',
      team: '',
      units: rows.reduce((s, r) => s + r.units, 0)
    }]} />
    </div>;
}`,...w.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`() => <AdvancedDataGrid title="遠端查詢" dataset="remote" dataSource={source} columns={columns} getRowKey={key} locale="zh-TW" infinite onExport={async job => {
  const all = queryGridRows(data, columns, job.query).all;
  const result = job.scope === 'page' ? job.loaded : job.scope === 'filtered' ? all : all.filter(r => gridSelected(job.selection, r.id));
  for (let n = 0; n <= 100; n += 10) {
    await delay(100);
    job.signal.throwIfAborted();
    job.progress(n);
  }
  const {
    downloadGridCsv
  } = await import('@arkite-ui/datagrid/export');
  job.signal.throwIfAborted();
  downloadGridCsv(result, columns.map(c => ({
    header: String(c.header),
    value: r => r[c.key as keyof Item]
  })));
}} />`,...f.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`() => {
  const [items] = useState(() => Array.from({
    length: 100000
  }, (_, i) => record(i)));
  return <AdvancedDataGrid title="100,000 × 200" dataset="wide" data={items} columns={wide} getRowKey={key} cardBreakpoint={0} defaultViewState={{
    version: 1,
    query: {
      page: 1,
      pageSize: items.length
    },
    pinned: {
      name: 'left',
      team: 'left',
      units: 'right'
    }
  }} />;
}`,...h.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => <AdvancedDataGrid title="Teams" dataset="tree" columns={columns} data={data.slice(0, 8)} getRowKey={key} dynamicRowHeight tree={{
  children: r => r.id < 8 ? data.slice(20 + r.id * 4, 24 + r.id * 4) : []
}} />`,...b.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`() => {
  const [active, set] = useState<string | null>(null);
  const points = groupGridRows(data, [team, band], [summary]).flatMap(group => group.children.map(child => ({
    label: child.path.join(' / '),
    units: child.values[0] ?? 0
  })));
  const rows = data.filter(r => !active || [team.value(r), band.value(r)].join(' / ') === active);
  return <div className="grid min-w-0 gap-4">
      <BarChart title="Units by team and band" dataKey="label" data={points} getRowKey={p => p.label} series={[{
      name: 'units',
      label: 'Units'
    }]} selectedKey={active} onSelectionChange={set} />
      <button type="button" onClick={() => set(null)}>
        Show every team
      </button>
      <AdvancedDataGrid title="Breakdown" dataset="analysis" data={rows} columns={columns} getRowKey={key} groupBy={[team, band]} measures={[summary]} onCellActivate={r => set([team.value(r), band.value(r)].join(' / '))} />
    </div>;
}`,...S.parameters?.docs?.source}}};const le=["Worksheet","Remote","Large","Hierarchy","Analysis"];export{S as Analysis,b as Hierarchy,h as Large,f as Remote,w as Worksheet,le as __namedExportsOrder,ie as default};
