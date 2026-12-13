const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./export-Bysnfqfn.js","./interaction-CqleOP36.js","./jsx-runtime-DSKd13jk.js","./iframe-DctACU0w.js","./preload-helper-PPVm8Dsz.js","./iframe-CQEP8y6G.css","./utils-DqSDWZNA.js","./LocaleProvider-DH0RxYug.js"])))=>i.map(i=>d[i]);
import{_ as Z}from"./preload-helper-PPVm8Dsz.js";import{j as s}from"./jsx-runtime-DSKd13jk.js";import"./analytics-BBrYvply.js";import{r as m}from"./iframe-DctACU0w.js";import{A as N}from"./advanced-CF6uT3oL.js";import{g as $,a as J}from"./aggregate-rLXfcRMe.js";import{q as T,g as ee}from"./query-Byc6BaYu.js";import{B as te}from"./cartesian-C1Ygcm7c.js";import{R as ae}from"./RemoteGroups-D9liB_O-.js";import"./ThemeProvider-Da9NEXcN.js";import"./theme-scope-Du1xxXKd.js";import"./create-theme-C9vquUDf.js";import"./use-slot-styles-CVGEnyce.js";import"./cn-C8nBGPD0.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./helpers-PGat8hGR.js";import"./source-8iplpY7P.js";import"./interaction-CqleOP36.js";import"./utils-DqSDWZNA.js";import"./index-BBv7z3y5.js";function X(e,{blockSize:a=100,maxBlocks:r=24,ttl:o=3e4}={}){if(!Number.isSafeInteger(a)||a<1||!Number.isSafeInteger(r)||r<1||!Number.isFinite(o)||o<0)throw new RangeError("Invalid block cache settings");const t=new Map,i=new Map;function c(){i.clear(),t.clear()}return{invalidate:c,async getRows({query:d,signal:p}){const{page:f,pageSize:n,cursor:l,...u}=d,b=(f-1)*n;if(l!==void 0||!Number.isSafeInteger(f)||f<1||!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(b+n))throw new RangeError("Expected a positive offset page without a cursor");const g=JSON.stringify(u),h=i.get(g)??{count:0};i.set(g,h),h.count++;function S(){if(p.throwIfAborted(),i.get(g)!==h)throw new DOMException("Grid cache invalidated","AbortError")}const W=[];let A,U,L;try{for(let k=b-b%a;k<b+n;k+=a){S();const _=g+":"+k,C=t.get(_),F=C&&C.until>Date.now(),y=F?C.block:await e({query:u,offset:k,limit:a,signal:p});S();const Y=w=>w.total!==y.total||w.revision!==y.revision;if(!Number.isSafeInteger(y.total)||y.total<0||y.rows.length!==Math.min(a,Math.max(0,y.total-k))||A!==void 0&&(A!==y.total||U!==y.revision)||!F&&Array.from(t).some(([w,O])=>w.startsWith(g+":")&&O.until>Date.now()&&Y(O.block))){i.delete(g);for(const w of t.keys())w.startsWith(g+":")&&t.delete(w);throw new RangeError("Inconsistent remote block. Retry with a stable total, revision and complete rows.")}A=y.total,U=y.revision,L??=y.aggregates,o>0&&(t.delete(_),t.set(_,{until:F?C.until:Date.now()+o,block:y}),t.size>r&&t.delete(t.keys().next().value));const H=Math.min(b+n,A);for(let w=Math.max(b,k);w<Math.min(H,k+a);w++)W.push(y.rows[w-k]);if(k+a>=H)break}return{rows:W,total:A,aggregates:L}}finally{h.count--,!h.count&&i.get(g)===h&&i.delete(g)}}}}const Ue={title:"Extensions/Advanced DataGrid",parameters:{layout:"padded"}};function V(e){return{id:e,name:"Record "+(e+1),team:["North","South","East","West"][e%4],date:"2026-12-"+String(e%28+1).padStart(2,"0"),units:e*137%991,version:1}}const x=Array.from({length:1e4},(e,a)=>V(a)),R=e=>e.id,v=[{header:"Record",key:"name",sortable:!0,group:"Identity",width:190,editor:{apply:(e,a)=>({...e,name:a})}},{header:"Team",key:"team",sortable:!0,group:"Identity",editor:{apply:(e,a)=>({...e,team:a})},renderEditor:({value:e,onChange:a,finish:r})=>s.jsx("select",{"aria-label":"Team",value:e,onChange:o=>a(o.target.value),onBlur:r,children:["North","South","East","West"].map(o=>s.jsx("option",{children:o},o))})},{header:"Date",key:"date",sortable:!0,group:"Activity"},{header:"Units",key:"units",sortable:!0,group:"Activity",editor:{type:"number",apply:(e,a)=>({...e,units:Number(a)})},validateAsync:async e=>!e||!Number.isFinite(Number(e))||Number(e)<0?"Enter a non-negative number":void 0}],Q={label:"Units",operation:"sum",value:e=>e.units},G={label:"Team",value:e=>e.team},I={label:"Band",value:e=>e.units>=500?"High":"Low"},M=()=>{const[e,a]=m.useState(()=>x.slice(0,100)),[r,o]=m.useState({version:1,query:{page:1,pageSize:50},pinned:{name:"left"}}),[t,i]=m.useState(r),[c,d]=m.useState(""),[p,f]=m.useState("");function n(l,u){d(l),f(u),o({...r,query:{...r.query,page:1,filter:{logic:"and",rules:[...l?[{key:"units",op:"number",min:l}]:[],...u?[{key:"date",op:"date",min:u}]:[]]}}})}return s.jsxs("div",{className:"grid gap-4",children:[s.jsx("p",{children:"Shift-click headers to sort by several columns. Press F2 to edit and save one row at a time."}),s.jsxs("div",{className:"flex flex-wrap gap-3",children:[s.jsxs("label",{children:["Minimum units"," ",s.jsx("input",{className:"w-24 rounded border",type:"number",value:c,onChange:l=>n(l.target.value,p)})]}),s.jsxs("label",{children:["From"," ",s.jsx("input",{className:"rounded border",type:"date",value:p,onChange:l=>n(c,l.target.value)})]}),s.jsx("button",{type:"button",onClick:()=>i(r),children:"Save view"}),s.jsx("button",{type:"button",onClick:()=>{o(t);const l=t.query.filter;if(d(""),f(""),l&&"rules"in l)for(const u of l.rules)"min"in u&&(u.op==="date"?f:d)(String(u.min))},children:"Restore view"})]}),s.jsx(N,{dataset:"worksheet",title:"Inventory",data:e,columns:v,getRowKey:R,viewState:r,onViewStateChange:o,getVersion:l=>l.version,onCommit:l=>a(u=>u.map(b=>{const g=l.find(h=>h.id===b.id)?.next;return g?{...g,version:b.version+1}:b})),pinnedBottom:[{...V(-1),name:"Total",date:"",team:"",units:e.reduce((l,u)=>l+u.units,0)}]})]})},j=e=>new Promise(a=>setTimeout(a,e)),re={async getRows({query:e,signal:a}){await j(180),a.throwIfAborted();const r=T(x,v,e),o=Number(e.cursor??0),t=o+e.pageSize;return{rows:r.all.slice(o,t),total:r.total,nextCursor:t<r.total?String(t):null,aggregates:{Units:r.all.reduce((i,c)=>i+c.units,0)}}}},q=()=>s.jsx(N,{title:"遠端查詢",dataset:"remote",dataSource:re,columns:v,getRowKey:R,locale:"zh-TW",infinite:!0,onExport:async e=>{const a=T(x,v,e.query).all,r=e.scope==="page"?e.loaded:e.scope==="filtered"?a:a.filter(t=>ee(e.selection,t.id));for(let t=0;t<=100;t+=10)await j(100),e.signal.throwIfAborted(),e.progress(t);const{downloadGridCsv:o}=await Z(async()=>{const{downloadGridCsv:t}=await import("./export-Bysnfqfn.js");return{downloadGridCsv:t}},__vite__mapDeps([0,1,2,3,4,5,6,7]),import.meta.url);e.signal.throwIfAborted(),o(r,v.map(t=>({header:String(t.header),value:i=>i[t.key]})))}}),se=[...v,...Array.from({length:196},(e,a)=>({key:"week"+a,header:"Metric "+(a+1),cell:r=>r.units+a}))],z=()=>{const[e]=m.useState(()=>Array.from({length:1e5},(a,r)=>V(r)));return s.jsx(N,{title:"100,000 × 200",dataset:"wide",data:e,columns:se,getRowKey:R,cardBreakpoint:0,defaultViewState:{version:1,query:{page:1,pageSize:e.length},pinned:{name:"left",team:"left",units:"right"}}})},D=()=>s.jsx(N,{title:"Teams",dataset:"tree",columns:v,data:x.slice(0,8),getRowKey:R,dynamicRowHeight:!0,tree:{children:e=>e.id<8?x.slice(20+e.id*4,24+e.id*4):[]}}),K=()=>{const[e,a]=m.useState(null),r=$(x,[G,I],[Q]).flatMap(t=>t.children.map(i=>({label:i.path.join(" / "),units:i.values[0]??0}))),o=x.filter(t=>!e||[G.value(t),I.value(t)].join(" / ")===e);return s.jsxs("div",{className:"grid min-w-0 gap-4",children:[s.jsx(te,{title:"Units by team and band",dataKey:"label",data:r,getRowKey:t=>t.label,series:[{name:"units",label:"Units"}],selectedKey:e,onSelectionChange:a}),s.jsx("button",{type:"button",onClick:()=>a(null),children:"Show every team"}),s.jsx(N,{title:"Breakdown",dataset:"analysis",data:o,columns:v,getRowKey:R,groupBy:[G,I],measures:[Q],onCellActivate:t=>a([G.value(t),I.value(t)].join(" / "))})]})},oe={async getRows({query:e,signal:a}){const r=e.groupPath??[];await j(240),a.throwIfAborted();const o=x.filter(d=>(!r.length||d.team===r[0])&&(r.length<2||d.date===r[1])),t=new Map;for(const d of o){const p=r.length===0?d.team:r.length===1?d.date:d.name;t.set(p,(t.get(p)??0)+1)}const i=Array.from(t,([d,p])=>({id:d,name:d,count:p})).filter(d=>d.name.toLowerCase().includes((e.search??"").toLowerCase())),c=(e.page-1)*e.pageSize;return{rows:i.slice(c,c+e.pageSize),total:i.length}}},P=()=>{const[e,a]=m.useState([]);return s.jsxs("div",{className:"space-y-3",children:[s.jsx("nav",{"aria-label":"Group path",className:"flex flex-wrap gap-2",children:["All teams",...e].map((r,o)=>s.jsx("button",{type:"button",className:"text-link rounded border px-3 py-2","aria-current":o===e.length?"page":void 0,onClick:()=>a(e.slice(0,o)),children:r},o))}),s.jsx(N,{title:["Teams","Dates","Records"][e.length],dataset:"grouped-records",groupPath:e,dataSource:oe,getRowKey:r=>r.id,columns:[{key:"name",header:"Name",cell:r=>e.length===2?r.name:s.jsx("button",{type:"button",className:"text-link underline",onClick:()=>a([...e,r.name]),children:r.name})},{key:"count",header:"Records"}]})]})},E=()=>{const e=m.useRef(1),[a,r]=m.useState("North"),[o,t]=m.useState(10),[i,c]=m.useState(0),[d,p]=m.useState(0),f=m.useMemo(()=>X(async({query:n,offset:l,limit:u,signal:b})=>{c(S=>S+1),await j(180),b.throwIfAborted();const g=x.filter(S=>S.team===n.groupPath?.[0]),h=T(g,v,{...n,page:1,pageSize:u});return{rows:h.all.slice(l,l+u),total:h.total,revision:String(e.current),aggregates:{"Median units":J(h.all,{operation:"median",label:"Units",value:S=>S.units}),"Distinct days":J(h.all,{operation:"distinct",label:"Days",value:S=>Number(S.date.slice(-2))})}}},{blockSize:20}),[]);return s.jsxs("section",{className:"space-y-3",children:[s.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[["North","South"].map(n=>s.jsx("button",{className:"aria-pressed:bg-muted rounded-md border p-2",type:"button","aria-pressed":a===n,onClick:()=>r(n),children:n},n)),s.jsx("select",{"aria-label":"Page size",className:"bg-background rounded-md border p-2",value:o,onChange:n=>t(Number(n.target.value)),children:[10,20,40].map(n=>s.jsxs("option",{value:n,children:[n," rows"]},n))}),s.jsx("button",{type:"button",className:"rounded-md border p-2",onClick:()=>{f.invalidate(),p(n=>n+1)},children:"Refresh data"}),s.jsx("button",{type:"button",className:"rounded-md border p-2",onClick:()=>{e.current++,t(40),p(n=>n+1)},children:"Change server revision"}),s.jsxs("output",{children:["Block requests · ",i]})]}),s.jsx(N,{title:a+" records",dataset:"cached",dataSource:f,groupPath:[a],cacheTime:0,getRowKey:R,columns:v,defaultViewState:{version:1,query:{page:1,pageSize:o}}},[a,o,d].join(":"))]})},B=()=>{const[e,a]=m.useState(0),r=m.useMemo(()=>async(t,i)=>(a(c=>c+1),await j(180),i.throwIfAborted(),t.length?["First half","Second half"].map(c=>({key:c,label:c,leaf:!0})):["North","South","East","West"].map(c=>({key:c,label:c}))),[]),o=m.useMemo(()=>X(async({query:t,offset:i,limit:c,signal:d})=>{const[p,f]=t.groupPath??[];await j(120),d.throwIfAborted();const n=x.filter(u=>u.team===p&&Number(u.date.slice(-2))<=15==(f==="First half")),l=T(n,v,{...t,page:1,pageSize:c});return{total:l.total,rows:l.all.slice(i,i+c),revision:"december"}}),[]);return s.jsxs("div",{className:"space-y-3",children:[s.jsxs("output",{children:["Group requests · ",e]}),s.jsx(ae,{title:"Inventory by team and period",scope:"inventory-december",loadGroups:r,renderRows:t=>s.jsx(N,{title:t.join(" / "),dataset:"inventory-december",groupPath:t,dataSource:o,columns:v,getRowKey:R,cacheTime:0,height:360})})]})};M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`() => {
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
}`,...M.parameters?.docs?.source}}};q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`() => <AdvancedDataGrid title="遠端查詢" dataset="remote" dataSource={source} columns={columns} getRowKey={key} locale="zh-TW" infinite onExport={async job => {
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
}} />`,...q.parameters?.docs?.source}}};z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`() => {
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
}`,...z.parameters?.docs?.source}}};D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`() => <AdvancedDataGrid title="Teams" dataset="tree" columns={columns} data={data.slice(0, 8)} getRowKey={key} dynamicRowHeight tree={{
  children: r => r.id < 8 ? data.slice(20 + r.id * 4, 24 + r.id * 4) : []
}} />`,...D.parameters?.docs?.source}}};K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`() => {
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
}`,...K.parameters?.docs?.source}}};P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`() => {
  const [path, setPath] = useState<string[]>([]);
  return <div className="space-y-3">
      <nav aria-label="Group path" className="flex flex-wrap gap-2">
        {['All teams', ...path].map((name, i) => <button type="button" className="text-link rounded border px-3 py-2" aria-current={i === path.length ? 'page' : undefined} key={i} onClick={() => setPath(path.slice(0, i))}>
            {name}
          </button>)}
      </nav>
      <AdvancedDataGrid<Branch> title={['Teams', 'Dates', 'Records'][path.length]} dataset="grouped-records" groupPath={path} dataSource={branchSource} getRowKey={r => r.id} columns={[{
      key: 'name',
      header: 'Name',
      cell: r => path.length === 2 ? r.name : <button type="button" className="text-link underline" onClick={() => setPath([...path, r.name])}>
                  {r.name}
                </button>
    }, {
      key: 'count',
      header: 'Records'
    }]} />
    </div>;
}`,...P.parameters?.docs?.source}}};E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`() => {
  const snapshot = useRef(1);
  const [team, select] = useState('North');
  const [size, resize] = useState(10);
  const [requests, count] = useState(0);
  const [revision, refresh] = useState(0);
  const adapter = useMemo(() => createGridBlockSource<Item>(async ({
    query,
    offset,
    limit,
    signal
  }) => {
    count(n => n + 1);
    await delay(180);
    signal.throwIfAborted();
    const subset = data.filter(row => row.team === query.groupPath?.[0]);
    const result = queryGridRows(subset, columns, {
      ...query,
      page: 1,
      pageSize: limit
    });
    return {
      rows: result.all.slice(offset, offset + limit),
      total: result.total,
      revision: String(snapshot.current),
      aggregates: {
        'Median units': aggregateGridRows(result.all, {
          operation: 'median',
          label: 'Units',
          value: r => r.units
        }),
        'Distinct days': aggregateGridRows(result.all, {
          operation: 'distinct',
          label: 'Days',
          value: r => Number(r.date.slice(-2))
        })
      }
    };
  }, {
    blockSize: 20
  }), []);
  return <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {['North', 'South'].map(t => <button className="aria-pressed:bg-muted rounded-md border p-2" key={t} type="button" aria-pressed={team === t} onClick={() => select(t)}>
            {t}
          </button>)}
        <select aria-label="Page size" className="bg-background rounded-md border p-2" value={size} onChange={event => resize(Number(event.target.value))}>
          {[10, 20, 40].map(n => <option key={n} value={n}>
              {n} rows
            </option>)}
        </select>
        <button type="button" className="rounded-md border p-2" onClick={() => {
        adapter.invalidate();
        refresh(n => n + 1);
      }}>
          Refresh data
        </button>
        <button type="button" className="rounded-md border p-2" onClick={() => {
        snapshot.current++;
        resize(40);
        refresh(n => n + 1);
      }}>
          Change server revision
        </button>
        <output>Block requests · {requests}</output>
      </div>
      <AdvancedDataGrid key={[team, size, revision].join(':')} title={team + ' records'} dataset="cached" dataSource={adapter} groupPath={[team]} cacheTime={0} getRowKey={key} columns={columns} defaultViewState={{
      version: 1,
      query: {
        page: 1,
        pageSize: size
      }
    }} />
    </section>;
}`,...E.parameters?.docs?.source}}};B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`() => {
  const [count, setCount] = useState(0);
  const loadGroups = useMemo(() => async (path: readonly string[], signal: AbortSignal) => {
    setCount(n => n + 1);
    await delay(180);
    signal.throwIfAborted();
    return path.length ? ['First half', 'Second half'].map(label => ({
      key: label,
      label,
      leaf: true
    })) : ['North', 'South', 'East', 'West'].map(label => ({
      key: label,
      label
    }));
  }, []);
  const source = useMemo(() => createGridBlockSource<Item>(async ({
    query,
    offset,
    limit,
    signal
  }) => {
    const [team, half] = query.groupPath ?? [];
    await delay(120);
    signal.throwIfAborted();
    const rows = data.filter(r => r.team === team && Number(r.date.slice(-2)) <= 15 === (half === 'First half'));
    const result = queryGridRows(rows, columns, {
      ...query,
      page: 1,
      pageSize: limit
    });
    return {
      total: result.total,
      rows: result.all.slice(offset, offset + limit),
      revision: 'december'
    };
  }), []);
  return <div className="space-y-3">
      <output>Group requests · {count}</output>
      <RemoteGridGroups title="Inventory by team and period" scope="inventory-december" loadGroups={loadGroups} renderRows={path => <AdvancedDataGrid title={path.join(' / ')} dataset="inventory-december" groupPath={path} dataSource={source} columns={columns} getRowKey={key} cacheTime={0} height={360} />} />
    </div>;
}`,...B.parameters?.docs?.source}}};const Le=["Worksheet","Remote","Large","Hierarchy","Analysis","RemoteGroups","CachedGroups","LazyGroups"];export{K as Analysis,E as CachedGroups,D as Hierarchy,z as Large,B as LazyGroups,q as Remote,P as RemoteGroups,M as Worksheet,Le as __namedExportsOrder,Ue as default};
