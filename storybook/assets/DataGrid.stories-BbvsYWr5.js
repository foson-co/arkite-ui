import{j as t}from"./jsx-runtime-DSKd13jk.js";import{r as l}from"./iframe-DctACU0w.js";import{D as y,a as N}from"./DataGrid-DTaFZhaw.js";import{s as R}from"./helpers-PGat8hGR.js";import{u as j}from"./headless-CC1E_jJH.js";import{u as C}from"./chunk-DOZAG26H-BQpw-80l.js";import{u as z}from"./chunk-NLCZCFIN-aX8GW_sp.js";import"./preload-helper-PPVm8Dsz.js";import"./mobile-H3dHBLRJ.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./LocaleProvider-DH0RxYug.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./layout-Bg5gmlhQ.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./DataTable-BCqrQgM0.js";import"./Button-B6F2axdk.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./check-02WLFxo5.js";import"./chevron-down-DJuhRBXB.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./minus-CjwxndxK.js";import"./arrow-up-BH6b3ABV.js";import"./Table-D_BahyXC.js";import"./ScrollFade-B6Hf_to3.js";const we={title:"Extensions/DataGrid",parameters:{layout:"padded"}},D=["Atlas","Birch","Cedar","Dune","Elm","Fjord","Grove","Harbor","Iris","Juniper","Kite","Lime"],m=D.map((e,a)=>({id:a+1,name:e,location:["Taipei","Tainan","Taichung"][a%3],stock:10+a,code:"SKU-"+String(2400+a)})),d=[{key:"name",header:"Product",card:"title",sortable:!0,width:160,editor:{apply:(e,a)=>({...e,name:a.trim()}),validate:e=>e.trim()?void 0:"Enter a product name"}},{key:"code",header:"SKU",visibleFrom:"lg",width:132},{key:"location",header:"Warehouse",filterable:!0,visibleFrom:"md",width:156},{key:"stock",header:"Stock",align:"right",sortable:!0,width:128,editor:{type:"number",apply:(e,a)=>({...e,stock:Number(a)}),validate:e=>!e||!Number.isSafeInteger(Number(e))||Number(e)<0?"Use a nonnegative integer":void 0}}],u=e=>e.id;function b(){const[e,a]=l.useState(m),{selectedRows:o,onSelectionChange:s}=C();return t.jsxs("div",{className:"mx-auto max-w-5xl space-y-3",children:[t.jsx("p",{className:"text-muted-foreground text-sm",children:"Edit a product or quantity. Save with Enter or cancel with Escape. Use arrows between edit buttons."}),t.jsx(y,{title:"Inventory",data:e,columns:d,getRowKey:u,searchable:!0,columnToggle:!0,resizable:!0,selectable:!0,selectedRows:o,onSelectionChange:s,toolbar:t.jsxs("output",{className:"text-muted-foreground text-sm",children:[o.size," selected"]}),onCellCommit:({nextRow:i})=>a(r=>r.map(n=>n.id===i.id?i:n))})]})}function h(){const[e,a]=l.useState(420);return t.jsxs("div",{className:"space-y-4",children:[t.jsxs("label",{className:"flex flex-wrap gap-3",children:["Panel width"," ",t.jsx("input",{type:"range",min:280,max:960,value:e,onChange:o=>a(Number(o.target.value))}),e," px"]}),t.jsx("div",{style:{width:e,maxWidth:"100%"},children:t.jsx(b,{})})]})}function x(){return t.jsxs("div",{className:"space-y-3",children:[t.jsx("p",{className:"text-muted-foreground text-sm",id:"wide-grid-keys",children:"Focus All columns and use Left or Right to scroll. Home and End show the first and last columns."}),t.jsx(y,{wrapperProps:{"aria-describedby":"wide-grid-keys"},layout:"table",title:"All columns",columns:d.map(e=>({...e,visibleFrom:void 0})),getRowKey:u,data:m,minWidth:760,maxHeight:340,stickyHeader:!0,resizable:!0})]})}function f(){const{query:e,props:a}=z({initialPageSize:5}),[o,s]=l.useState(""),[i,r]=l.useState(!1),n=d.map(g=>({...g,visibleFrom:void 0,filterable:!1,sortable:g.key==="stock"})),c=[...R(m,n,o)];e.sort&&c.sort((g,k)=>(g.stock-k.stock)*(e.sort?.direction==="desc"?-1:1));const S=(e.page-1)*e.pageSize;return t.jsx(y,{...a,title:"Warehouse stock",getRowKey:u,columns:n,data:c.slice(S,S+e.pageSize),totalRows:c.length,defaultPageSize:5,pageSizeOptions:[5,10],search:o,searchable:!0,onSearchChange:s,toolbar:t.jsx("button",{type:"button",className:"rounded border px-3 py-2",onClick:()=>r(!0),children:"Simulate failure"}),error:i?"Could not load inventory":void 0,onRetry:()=>r(!1)})}function w(){const[e,a]=l.useState(""),o=m.slice(0,4).map((s,i)=>({...s,name:["林育安","陳子晴","黃品睿","王庭瑜"][i],team:["產品設計","平台開發","顧客支援","財務"][i],office:["台北","台南","台中","台北"][i],active:i!==2}));return t.jsxs("div",{className:"mx-auto max-w-4xl",children:[t.jsx(y,{title:"成員管理",data:o,getRowKey:u,searchable:!0,labels:{search:"搜尋成員或團隊"},pagination:!1,columns:[{key:"name",header:"成員",card:"title",cell:s=>t.jsxs("div",{className:"flex items-center gap-3",children:[t.jsx("span",{"aria-hidden":"true",className:"bg-muted grid size-9 place-items-center rounded-full",children:s.name.slice(0,1)}),t.jsx("span",{children:s.name})]})},{key:"team",header:"團隊"},{key:"office",header:"辦公室"},{key:"active",header:"狀態",cell:s=>t.jsxs("span",{className:"bg-muted inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs",children:[t.jsx("span",{className:"size-2 rounded-full "+(s.active?"bg-emerald-600":"bg-amber-600")}),s.active?"使用中":"已停用"]})},{key:"actions",header:"操作",card:"action",searchable:!1,cell:s=>t.jsx("button",{type:"button",className:"text-primary min-h-10 rounded-md border px-3 text-sm font-medium",onClick:()=>a(s.name),children:"查看資料"})}]}),t.jsx("output",{className:"block py-2 text-sm",children:e&&"已選擇 "+e})]})}function p(){const[e,a]=l.useState("table"),[o,s]=l.useState(m),i=j({data:o,columns:d,getRowKey:u,selectable:!0,defaultPageSize:5});return t.jsxs("div",{className:"space-y-4",children:[t.jsx("div",{role:"group","aria-label":"Layout",className:"flex flex-wrap gap-2",children:["table","cards","list"].map(r=>t.jsx("button",{className:"rounded border px-3 py-2",type:"button","aria-pressed":e===r,onClick:()=>a(r),children:r},r))}),t.jsxs("output",{children:[i.selection.size," selected"]}),t.jsx(N,{grid:i,title:"Stock",columns:d,searchable:!0,layout:e,onCellCommit:({nextRow:r})=>s(n=>n.map(c=>c.id===r.id?r:c)),renderListItem:({heading:r,row:n})=>t.jsxs("span",{children:[r," · ",n.code]})})]})}function v(){return t.jsx(y,{title:"Locations",columns:d,data:m,getRowKey:u,layout:"cards",selectable:!0,renderCard:({heading:e,fields:a,row:o})=>t.jsxs("div",{className:"space-y-2",children:[t.jsx("strong",{children:e}),t.jsxs("div",{children:[o.location," · ",a.find(s=>s.key==="stock")?.value," in stock"]})]})})}b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`function Inventory() {
  const [rows, setRows] = useState(records);
  const {
    selectedRows,
    onSelectionChange
  } = useRowSelection();
  return <div className="mx-auto max-w-5xl space-y-3">
      <p className="text-muted-foreground text-sm">
        Edit a product or quantity. Save with Enter or cancel with Escape. Use arrows between edit
        buttons.
      </p>
      <DataGrid title="Inventory" data={rows} columns={columns} getRowKey={key} searchable columnToggle resizable selectable selectedRows={selectedRows} onSelectionChange={onSelectionChange} toolbar={<output className="text-muted-foreground text-sm">{selectedRows.size} selected</output>} onCellCommit={({
      nextRow
    }) => setRows(old => old.map(r => r.id === nextRow.id ? nextRow : r))} />
    </div>;
}`,...b.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`function Responsive() {
  const [size, set] = useState(420);
  return <div className="space-y-4">
      <label className="flex flex-wrap gap-3">
        Panel width{' '}
        <input type="range" min={280} max={960} value={size} onChange={e => set(Number(e.target.value))} />
        {size} px
      </label>
      <div style={{
      width: size,
      maxWidth: '100%'
    }}>
        <Inventory />
      </div>
    </div>;
}`,...h.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`function WideTable() {
  return <div className="space-y-3">
      <p className="text-muted-foreground text-sm" id="wide-grid-keys">
        Focus All columns and use Left or Right to scroll. Home and End show the first and last
        columns.
      </p>
      <DataGrid wrapperProps={{
      'aria-describedby': 'wide-grid-keys'
    }} layout="table" title="All columns" columns={columns.map(c => ({
      ...c,
      visibleFrom: undefined
    }))} getRowKey={key} data={records} minWidth={760} maxHeight={340} stickyHeader resizable />
    </div>;
}`,...x.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`function ServerPage() {
  const {
    query,
    props
  } = useServerTable({
    initialPageSize: 5
  });
  const [text, set] = useState('');
  const [failed, setFailed] = useState(false);
  const fields = columns.map(c => ({
    ...c,
    visibleFrom: undefined,
    filterable: false,
    sortable: c.key === 'stock'
  }));
  const filtered = [...searchGridRows(records, fields, text)];
  if (query.sort) filtered.sort((a, b) => (a.stock - b.stock) * (query.sort?.direction === 'desc' ? -1 : 1));
  const start = (query.page - 1) * query.pageSize;
  return <DataGrid {...props} title="Warehouse stock" getRowKey={key} columns={fields} data={filtered.slice(start, start + query.pageSize)} totalRows={filtered.length} defaultPageSize={5} pageSizeOptions={[5, 10]} search={text} searchable onSearchChange={set} toolbar={<button type="button" className="rounded border px-3 py-2" onClick={() => setFailed(true)}>
          Simulate failure
        </button>} error={failed ? 'Could not load inventory' : undefined} onRetry={() => setFailed(false)} />;
}`,...f.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`function MemberCards() {
  const [member, setMember] = useState('');
  const members = records.slice(0, 4).map((row, i) => ({
    ...row,
    name: ['林育安', '陳子晴', '黃品睿', '王庭瑜'][i],
    team: ['產品設計', '平台開發', '顧客支援', '財務'][i],
    office: ['台北', '台南', '台中', '台北'][i],
    active: i !== 2
  }));
  return <div className="mx-auto max-w-4xl">
      <DataGrid title="成員管理" data={members} getRowKey={key} searchable labels={{
      search: '搜尋成員或團隊'
    }} pagination={false} columns={[{
      key: 'name',
      header: '成員',
      card: 'title',
      cell: r => <div className="flex items-center gap-3">
                <span aria-hidden="true" className="bg-muted grid size-9 place-items-center rounded-full">
                  {r.name.slice(0, 1)}
                </span>
                <span>{r.name}</span>
              </div>
    }, {
      key: 'team',
      header: '團隊'
    }, {
      key: 'office',
      header: '辦公室'
    }, {
      key: 'active',
      header: '狀態',
      cell: r => <span className="bg-muted inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs">
                <span className={'size-2 rounded-full ' + (r.active ? 'bg-emerald-600' : 'bg-amber-600')} />
                {r.active ? '使用中' : '已停用'}
              </span>
    }, {
      key: 'actions',
      header: '操作',
      card: 'action',
      searchable: false,
      cell: r => <button type="button" className="text-primary min-h-10 rounded-md border px-3 text-sm font-medium" onClick={() => setMember(r.name)}>
                查看資料
              </button>
    }]} />
      <output className="block py-2 text-sm">{member && '已選擇 ' + member}</output>
    </div>;
}`,...w.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`function ViewSwitcher() {
  const [layout, setLayout] = useState<'table' | 'list' | 'cards'>('table');
  const [data, setData] = useState(records);
  const grid = useDataGrid({
    data,
    columns,
    getRowKey: key,
    selectable: true,
    defaultPageSize: 5
  });
  return <div className="space-y-4">
      <div role="group" aria-label="Layout" className="flex flex-wrap gap-2">
        {(['table', 'cards', 'list'] as const).map(mode => <button className="rounded border px-3 py-2" key={mode} type="button" aria-pressed={layout === mode} onClick={() => setLayout(mode)}>
            {mode}
          </button>)}
      </div>
      <output>{grid.selection.size} selected</output>
      <DataGridView grid={grid} title="Stock" columns={columns} searchable layout={layout} onCellCommit={({
      nextRow
    }) => setData(previous => previous.map(row => row.id === nextRow.id ? nextRow : row))} renderListItem={({
      heading,
      row
    }) => <span>
            {heading} · {row.code}
          </span>} />
    </div>;
}`,...p.parameters?.docs?.source},description:{story:"A single model survives both a presentation change and a change of data order.",...p.parameters?.docs?.description}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`function CustomCards() {
  return <DataGrid title="Locations" columns={columns} data={records} getRowKey={key} layout="cards" selectable renderCard={({
    heading,
    fields,
    row
  }) => <div className="space-y-2">
          <strong>{heading}</strong>
          <div>
            {row.location} · {fields.find(field => field.key === 'stock')?.value} in stock
          </div>
        </div>} />;
}`,...v.parameters?.docs?.source}}};const ve=["Inventory","Responsive","WideTable","ServerPage","MemberCards","ViewSwitcher","CustomCards"];export{v as CustomCards,b as Inventory,w as MemberCards,h as Responsive,f as ServerPage,p as ViewSwitcher,x as WideTable,ve as __namedExportsOrder,we as default};
