import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as h}from"./iframe-DctACU0w.js";import{u as v,F as f,a as y,b,c as j}from"./index-BCi2Eb_H.js";import{a as k}from"./headless-CC1E_jJH.js";import{u as N}from"./headless-Dg3l6wPY.js";import{B as i}from"./Button-B6F2axdk.js";import{u as w}from"./layout-Bg5gmlhQ.js";import{u as C}from"./source-8iplpY7P.js";import{a as z,e as S}from"./interaction-CqleOP36.js";import{u as B,a as R}from"./timezone-GotJ-75S.js";import{I as x}from"./Input-DCBFMZKm.js";import"./preload-helper-PPVm8Dsz.js";import"./helpers-PGat8hGR.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";import"./chunk-WDWQKW4Y-VqbyLuNo.js";import"./query-Byc6BaYu.js";import"./utils-DqSDWZNA.js";import"./timezone-utils-BelMAHgm.js";import"./field-a11y-l0mwovqb.js";const oe={title:"Extensions/Linked State",parameters:{layout:"padded"}},u="bg-card text-card-foreground mx-auto max-w-3xl space-y-4 rounded-xl border p-4 [overflow-wrap:anywhere]",I=["Asia/Taipei","America/New_York","UTC"];function D(){const a=y(),s=b(a,"zone"),o=B(s),r=j({initialValue:""}),n=R({timezones:I,instant:Date.UTC(2026,6,1)},r.value);return e.jsxs("div",{className:u,children:[e.jsxs("label",{className:"block space-y-2",children:["Search time zones",e.jsx(x,{type:"search",value:r.value,onChange:t=>r.setValue(t.target.value)})]}),e.jsxs("fieldset",{className:"space-y-3",children:[e.jsx("legend",{children:"Reporting zone · 1 July 2026"}),n.map(t=>e.jsxs("label",{className:"block",children:[e.jsx("input",{type:"radio",name:"report-zone",checked:o===t.value,onChange:()=>a.setFieldValue("zone",t.value)})," ",t.label]},t.value)),!n.length&&e.jsx("p",{children:"No matching zone"})]}),e.jsxs("p",{role:"status",children:["Selected · ",o]}),e.jsx(i,{variant:"outline",onClick:()=>r.reset(),children:"Clear search"})]})}const d=()=>{const a=v({initialValues:{zone:"Asia/Taipei"}});return e.jsx(f,{form:a,children:e.jsx(D,{})})},F=[{id:1,name:"Mira"},{id:2,name:"Jo"},{id:3,name:"Sam"},{id:4,name:"Alex"}],P=[{key:"name"}],l=()=>{const[a,s]=h.useState(1),o=k(),r=w({cardBreakpoint:560}),n=C({query:{page:a,pageSize:2},data:F,columns:P,getRowKey:t=>t.id});return e.jsxs("section",{ref:r.ref,className:u,children:[e.jsx("h2",{className:"font-semibold",children:"Team aliases"}),e.jsxs("p",{role:"status",children:["Page ",a," of 2 · ",r.records?"Stacked":"Side by side"]}),e.jsx("div",{className:r.records?"space-y-3":"grid grid-cols-2 gap-4",children:n.rows.map(t=>e.jsxs("label",{className:"block rounded-lg border p-3",children:[t.name,e.jsx(x,{value:o.getDraft(t.id,"name")?.value??t.name,onChange:g=>o.setDraft(t.id,"name",{value:g.target.value})})]},t.id))}),e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(i,{onClick:()=>s(a===1?2:1),children:a===1?"Next page":"Previous page"}),e.jsx(i,{variant:"outline",onClick:o.clearDrafts,children:"Discard drafts"})]})]})},p=[12,15,18,10,16,13].map((a,s)=>({row:a,index:s,key:"Day "+(s+1)})),c=()=>{const a=z({},p);return e.jsxs("div",{className:u,children:[e.jsx("h2",{className:"font-semibold",children:"Daily tickets"}),e.jsx("div",{className:"flex h-32 items-end gap-2","aria-hidden":"true",children:a.window.map(s=>e.jsx("div",{className:"bg-primary min-w-0 flex-1 rounded-t",style:{height:s.row*5}},s.key))}),e.jsx(S,{zoom:a.zoom,names:p.map(s=>s.key)}),e.jsx("p",{role:"status",children:a.window.map(s=>s.key+" · "+s.row).join(", ")}),e.jsx(i,{variant:"outline",onClick:()=>a.zoom.change(),children:"Reset range"})]})},m=()=>{const a=N({defaultItems:[{id:"report",title:"Report ready"},{id:"review",title:"Review requested"}]}),[s,o]=h.useState();return e.jsxs("section",{className:u,children:[e.jsx("h2",{className:"font-semibold",children:"Inbox"}),e.jsxs("p",{role:"status",children:[a.unreadCount," unread"]}),a.visibleItems.map(r=>e.jsxs("div",{className:"space-y-2 rounded-lg border p-3",children:[e.jsx("h3",{children:r.title}),e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(i,{disabled:r.read,onClick:()=>a.markRead(r.id),children:r.read?"Read":"Mark read"}),e.jsx(i,{variant:"outline",onClick:()=>{a.archive(r.id),o(r.id)},children:"Archive"})]})]},r.id)),!a.visibleItems.length&&e.jsx("p",{children:"Inbox empty"}),s&&e.jsx(i,{onClick:()=>{a.archive(s,!1),o(void 0)},children:"Undo last archive"})]})};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => {
  const form = useForm({
    initialValues: {
      zone: 'Asia/Taipei'
    }
  });
  return <FormProvider form={form}>
      <ZoneField />
    </FormProvider>;
}`,...d.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`() => {
  const [page, setPage] = useState(1);
  const edits = useGridEditing();
  const layout = useGridLayout({
    cardBreakpoint: 560
  });
  const source = useGridSource({
    query: {
      page,
      pageSize: 2
    },
    data: people,
    columns,
    getRowKey: row => row.id
  });
  return <section ref={layout.ref} className={panel}>
      <h2 className="font-semibold">Team aliases</h2>
      <p role="status">
        Page {page} of 2 · {layout.records ? 'Stacked' : 'Side by side'}
      </p>
      <div className={layout.records ? 'space-y-3' : 'grid grid-cols-2 gap-4'}>
        {source.rows.map(person => <label className="block rounded-lg border p-3" key={person.id}>
            {person.name}
            <Input value={edits.getDraft(person.id, 'name')?.value ?? person.name} onChange={e => edits.setDraft(person.id, 'name', {
          value: e.target.value
        })} />
          </label>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setPage(page === 1 ? 2 : 1)}>
          {page === 1 ? 'Next page' : 'Previous page'}
        </Button>
        <Button variant="outline" onClick={edits.clearDrafts}>
          Discard drafts
        </Button>
      </div>
    </section>;
}`,...l.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`() => {
  const chart = useChartInteraction({}, trend);
  return <div className={panel}>
      <h2 className="font-semibold">Daily tickets</h2>
      <div className="flex h-32 items-end gap-2" aria-hidden="true">
        {chart.window.map(item => <div className="bg-primary min-w-0 flex-1 rounded-t" style={{
        height: item.row * 5
      }} key={item.key} />)}
      </div>
      <ChartBrush zoom={chart.zoom} names={trend.map(item => item.key)} />
      <p role="status">{chart.window.map(item => item.key + ' · ' + item.row).join(', ')}</p>
      <Button variant="outline" onClick={() => chart.zoom.change()}>
        Reset range
      </Button>
    </div>;
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`() => {
  const inbox = useNotificationCenter({
    defaultItems: [{
      id: 'report',
      title: 'Report ready'
    }, {
      id: 'review',
      title: 'Review requested'
    }]
  });
  const [last, setLast] = useState<string>();
  return <section className={panel}>
      <h2 className="font-semibold">Inbox</h2>
      <p role="status">{inbox.unreadCount} unread</p>
      {inbox.visibleItems.map(item => <div key={item.id} className="space-y-2 rounded-lg border p-3">
          <h3>{item.title}</h3>
          <div className="flex flex-wrap gap-2">
            <Button disabled={item.read} onClick={() => inbox.markRead(item.id)}>
              {item.read ? 'Read' : 'Mark read'}
            </Button>
            <Button variant="outline" onClick={() => {
          inbox.archive(item.id);
          setLast(item.id);
        }}>
              Archive
            </Button>
          </div>
        </div>)}
      {!inbox.visibleItems.length && <p>Inbox empty</p>}
      {last && <Button onClick={() => {
      inbox.archive(last, false);
      setLast(undefined);
    }}>
          Undo last archive
        </Button>}
    </section>;
}`,...m.parameters?.docs?.source}}};const ie=["ReportingZone","PagedDrafts","TrendWindow","InboxRecovery"];export{m as InboxRecovery,l as PagedDrafts,d as ReportingZone,c as TrendWindow,ie as __namedExportsOrder,oe as default};
