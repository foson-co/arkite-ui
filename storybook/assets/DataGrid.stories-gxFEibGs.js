import{j as t}from"./jsx-runtime-g8mjEmdK.js";import{r as l}from"./iframe-bkjjx13o.js";import{D as y,a as N}from"./DataGrid-DmVL2OjE.js";import{s as C}from"./helpers-PGat8hGR.js";import{u as R}from"./DataTable-DmVckDyq.js";import{u as j}from"./chunk-DOZAG26H-CUBOPvoe.js";import{u as z}from"./chunk-NLCZCFIN-CB_fRxhS.js";import"./preload-helper-PPVm8Dsz.js";import"./layout-BB66fWYf.js";import"./Drawer-Dy11ZFUw.js";import"./chunk-XFBFMRZK-C-dVykGT.js";import"./use-has-mounted-CY0BRH3E.js";import"./index-D_4HlpSa.js";import"./index-C_NZHL5h.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";import"./position-styles-DbKU6Q3p.js";import"./LocaleProvider-BsL2sYBE.js";import"./x-B09bYAjL.js";import"./createLucideIcon-C6SPQ7GB.js";import"./chunk-WDWQKW4Y-CchZHa0u.js";import"./Button-CUs-L48M.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";import"./surface-Ce18ox2p.js";import"./interactive-target-qDYM_qCm.js";import"./check-DkzYnRLj.js";import"./Table-cQT97Orn.js";import"./use-isomorphic-layout-effect-DfYXyc84.js";import"./ScrollFade-CprVOwEk.js";import"./chevron-down-DE4PBJL6.js";import"./chevron-left-BWd3NzxP.js";import"./chevron-right-wF85wXNY.js";import"./minus-DHsAQbQb.js";import"./arrow-up-_UVi4Ovu.js";const ue={title:"Extensions/DataGrid",parameters:{layout:"padded"}},D=["Atlas","Birch","Cedar","Dune","Elm","Fjord","Grove","Harbor","Iris","Juniper","Kite","Lime"],m=D.map((e,a)=>({id:a+1,name:e,location:["Taipei","Tainan","Taichung"][a%3],stock:10+a,code:"SKU-"+String(2400+a)})),d=[{key:"name",header:"Product",card:"title",sortable:!0,width:160,editor:{apply:(e,a)=>({...e,name:a.trim()}),validate:e=>e.trim()?void 0:"Enter a product name"}},{key:"code",header:"SKU",visibleFrom:"lg",width:132},{key:"location",header:"Warehouse",filterable:!0,visibleFrom:"md",width:156},{key:"stock",header:"Stock",align:"right",sortable:!0,width:128,editor:{type:"number",apply:(e,a)=>({...e,stock:Number(a)}),validate:e=>!e||!Number.isSafeInteger(Number(e))||Number(e)<0?"Use a nonnegative integer":void 0}}],u=e=>e.id;function b(){const[e,a]=l.useState(m),{selectedRows:o,onSelectionChange:r}=j();return t.jsxs("div",{className:"mx-auto max-w-5xl space-y-3",children:[t.jsx("p",{className:"text-muted-foreground text-sm",children:"Edit a product or quantity. Save with Enter or cancel with Escape. Use arrows between edit buttons."}),t.jsx(y,{title:"Inventory",data:e,columns:d,getRowKey:u,searchable:!0,columnToggle:!0,resizable:!0,selectable:!0,selectedRows:o,onSelectionChange:r,toolbar:t.jsxs("output",{className:"text-muted-foreground text-sm",children:[o.size," selected"]}),onCellCommit:({nextRow:i})=>a(s=>s.map(n=>n.id===i.id?i:n))})]})}function x(){const[e,a]=l.useState(420);return t.jsxs("div",{className:"space-y-4",children:[t.jsxs("label",{className:"flex flex-wrap gap-3",children:["Panel width"," ",t.jsx("input",{type:"range",min:280,max:960,value:e,onChange:o=>a(Number(o.target.value))}),e," px"]}),t.jsx("div",{style:{width:e,maxWidth:"100%"},children:t.jsx(b,{})})]})}function h(){return t.jsx(y,{layout:"table",title:"All columns",columns:d.map(e=>({...e,visibleFrom:void 0})),getRowKey:u,data:m,minWidth:760,maxHeight:340,stickyHeader:!0,resizable:!0})}function f(){const{query:e,props:a}=z({initialPageSize:5}),[o,r]=l.useState(""),[i,s]=l.useState(!1),n=d.map(g=>({...g,visibleFrom:void 0,filterable:!1,sortable:g.key==="stock"})),c=[...C(m,n,o)];e.sort&&c.sort((g,k)=>(g.stock-k.stock)*(e.sort?.direction==="desc"?-1:1));const S=(e.page-1)*e.pageSize;return t.jsx(y,{...a,title:"Warehouse stock",getRowKey:u,columns:n,data:c.slice(S,S+e.pageSize),totalRows:c.length,defaultPageSize:5,pageSizeOptions:[5,10],search:o,searchable:!0,onSearchChange:r,toolbar:t.jsx("button",{type:"button",className:"rounded border px-3 py-2",onClick:()=>s(!0),children:"Simulate failure"}),error:i?"Could not load inventory":void 0,onRetry:()=>s(!1)})}function v(){const[e,a]=l.useState(""),o=m.slice(0,4).map((r,i)=>({...r,name:["林育安","陳子晴","黃品睿","王庭瑜"][i],team:["產品設計","平台開發","顧客支援","財務"][i],office:["台北","台南","台中","台北"][i],active:i!==2}));return t.jsxs("div",{className:"mx-auto max-w-4xl",children:[t.jsx(y,{title:"成員管理",data:o,getRowKey:u,searchable:!0,labels:{search:"搜尋成員或團隊"},pagination:!1,columns:[{key:"name",header:"成員",card:"title",cell:r=>t.jsxs("div",{className:"flex items-center gap-3",children:[t.jsx("span",{"aria-hidden":"true",className:"bg-muted grid size-9 place-items-center rounded-full",children:r.name.slice(0,1)}),t.jsx("span",{children:r.name})]})},{key:"team",header:"團隊"},{key:"office",header:"辦公室"},{key:"active",header:"狀態",cell:r=>t.jsxs("span",{className:"bg-muted inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs",children:[t.jsx("span",{className:"size-2 rounded-full "+(r.active?"bg-emerald-600":"bg-amber-600")}),r.active?"使用中":"已停用"]})},{key:"actions",header:"操作",card:"action",searchable:!1,cell:r=>t.jsx("button",{type:"button",className:"text-primary min-h-10 rounded-md border px-3 text-sm font-medium",onClick:()=>a(r.name),children:"查看資料"})}]}),t.jsx("output",{className:"block py-2 text-sm",children:e&&"已選擇 "+e})]})}function p(){const[e,a]=l.useState("table"),[o,r]=l.useState(m),i=R({data:o,columns:d,getRowKey:u,selectable:!0,defaultPageSize:5});return t.jsxs("div",{className:"space-y-4",children:[t.jsx("div",{role:"group","aria-label":"Layout",className:"flex flex-wrap gap-2",children:["table","cards","list"].map(s=>t.jsx("button",{className:"rounded border px-3 py-2",type:"button","aria-pressed":e===s,onClick:()=>a(s),children:s},s))}),t.jsxs("output",{children:[i.selection.size," selected"]}),t.jsx(N,{grid:i,title:"Stock",columns:d,searchable:!0,layout:e,onCellCommit:({nextRow:s})=>r(n=>n.map(c=>c.id===s.id?s:c)),renderListItem:({heading:s,row:n})=>t.jsxs("span",{children:[s," · ",n.code]})})]})}function w(){return t.jsx(y,{title:"Locations",columns:d,data:m,getRowKey:u,layout:"cards",selectable:!0,renderCard:({heading:e,fields:a,row:o})=>t.jsxs("div",{className:"space-y-2",children:[t.jsx("strong",{children:e}),t.jsxs("div",{children:[o.location," · ",a.find(r=>r.key==="stock")?.value," in stock"]})]})})}b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`function Inventory() {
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
}`,...b.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`function Responsive() {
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
}`,...x.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`function WideTable() {
  return <DataGrid layout="table" title="All columns" columns={columns.map(c => ({
    ...c,
    visibleFrom: undefined
  }))} getRowKey={key} data={records} minWidth={760} maxHeight={340} stickyHeader resizable />;
}`,...h.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`function ServerPage() {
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
}`,...f.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`function MemberCards() {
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
}`,...v.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`function ViewSwitcher() {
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
}`,...p.parameters?.docs?.source},description:{story:"A single model survives both a presentation change and a change of data order.",...p.parameters?.docs?.description}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`function CustomCards() {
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
}`,...w.parameters?.docs?.source}}};const pe=["Inventory","Responsive","WideTable","ServerPage","MemberCards","ViewSwitcher","CustomCards"];export{w as CustomCards,b as Inventory,v as MemberCards,x as Responsive,f as ServerPage,p as ViewSwitcher,h as WideTable,pe as __namedExportsOrder,ue as default};
