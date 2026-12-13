import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as c}from"./iframe-DctACU0w.js";import{u as B}from"./feed-BFgBwcVA.js";import{n as I}from"./transient-aER_RAm8.js";import{N as g,a as P,b as C,u as A}from"./center-BMJdanwi.js";import{B as m}from"./Button-B6F2axdk.js";import{T}from"./Toast-tbgflRHG.js";import{L}from"./LocaleProvider-DH0RxYug.js";import{z as W}from"./zh-tw-Bn9NZQoa.js";import"./preload-helper-PPVm8Dsz.js";import"./toast-api-BVxYaTPI.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./Drawer-BAeDeuWo.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./use-overlay-viewport-DUq5_fch.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./x-B08VmkAG.js";import"./createLucideIcon-DD7P4Qyv.js";import"./headless-Dg3l6wPY.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./loader-circle-BKJFPFiu.js";import"./info-BQ578g8T.js";import"./triangle-alert-CBncPY6H.js";import"./circle-alert-CBa_ngBZ.js";const ye={title:"Extensions/Notifications",parameters:{layout:"padded"}},h=[{id:"share",title:"A workspace was shared with you",category:"Access",description:"Review your new permissions.",createdAt:17477244e5},{id:"report",title:"Your export is ready",category:"Reports",description:"The requested file is available for download.",createdAt:17477208e5},{id:"sync",title:"Sync finished",category:"System",read:!0,createdAt:17477172e5},{id:"archive",title:"Invitation accepted",read:!0,archived:!0}];function O(){const{upsert:t,unreadCount:n}=A(),[s,i]=c.useState("");return e.jsxs("div",{className:"mx-auto max-w-xl space-y-4",children:[e.jsxs("header",{className:"flex flex-wrap items-center justify-between gap-2",children:[e.jsxs("strong",{children:["Inbox · ",n]}),e.jsx(m,{onClick:()=>t({id:"notice",title:"New announcement",read:!1,archived:!1}),children:"Receive update"})]}),e.jsx(C,{onOpenItem:d=>i(d.title)}),e.jsx("output",{children:s})]})}function y(){return e.jsx(g,{defaultItems:h,children:e.jsx(O,{})})}function j(){const[t,n]=c.useState(!1),[s,i]=c.useState("");return e.jsxs(g,{defaultItems:h,children:[e.jsxs("header",{className:"bg-card flex items-center justify-between rounded-xl border p-4",children:[e.jsx("strong",{children:"Workspace"}),e.jsx(P,{open:t,onOpenChange:n,onOpenItem:d=>{i(d.title),n(!1)}})]}),e.jsx("output",{children:s})]})}function b(){const[t,n]=c.useState(h.slice(0,1)),[s,i]=c.useState("error"),d=()=>{i("loading"),setTimeout(()=>i("ready"),600)};return e.jsx(g,{items:t,onItemsChange:a=>n(a),unreadCount:t.filter(a=>!a.read&&!a.archived).length+h.slice(t.length).filter(a=>!a.read&&!a.archived).length,children:e.jsxs("div",{className:"mx-auto max-w-lg space-y-4",children:[e.jsx(P,{}),e.jsx(C,{loading:s==="loading",error:s==="error"?"Unable to refresh.":void 0,onRetry:d,onLoadMore:t.length<h.length?()=>n([...t,...h.slice(t.length)]):void 0})]})})}function N(){return e.jsx(L,{locale:W,children:e.jsx(g,{timeZone:"Asia/Taipei",defaultItems:[{id:"1",title:"報表已完成",category:"報表",createdAt:17477244e5,description:"可以前往下載檔案。"}],children:e.jsx("div",{className:"mx-auto max-w-lg",children:e.jsx(C,{})})})})}function w(){function t(n){I.promise(()=>new Promise((s,i)=>setTimeout(()=>n?i(new Error("Unavailable")):s("Saved"),900)),{loading:"Saving…",success:s=>s,error:"Could not save"}).catch(()=>{})}return e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(m,{onClick:()=>t(!1),children:"Save"}),e.jsx(m,{onClick:()=>t(!0),children:"Simulate failure"}),e.jsx(m,{variant:"outline",onClick:I.clean,children:"Dismiss all"}),e.jsx(T,{position:"bottom-center"})]})}function S(){const[t,n]=c.useState(),[s,i]=c.useState([{id:"analytics:1",category:"Analytics",title:"Revenue report is ready"},{id:"analytics:2",category:"Analytics",title:"Weekly digest is ready"},{id:"workspace:1",category:"Workspace",title:"Team invitation"},{id:"workspace:2",category:"Workspace",title:"Import finished",archived:!0}]),[d,a]=c.useState("");return e.jsxs("section",{className:"bg-card mx-auto max-w-xl space-y-4 rounded-xl border p-5",children:[e.jsx("h2",{className:"font-semibold",children:"Product inbox"}),e.jsx("div",{className:"flex flex-wrap gap-2",children:[void 0,"Analytics","Workspace"].map(o=>{const p=s.filter(u=>(!o||u.category===o)&&!u.archived&&!u.read).length;return e.jsxs(m,{variant:t===o?"primary":"outline","aria-pressed":t===o,onClick:()=>{n(o),a("")},children:[o??"All products"," · ",p]},o??"all")})}),e.jsx(g,{category:t,items:s,onItemsChange:o=>i(o),children:e.jsx(C,{onOpenItem:o=>a(o.title),onReadVisible:o=>{const p=new Set(o);i(u=>u.map(r=>p.has(r.id)&&!r.archived?{...r,read:!0}:r))}})},t??"all"),d&&e.jsx("output",{children:d})]})}function E(){const{visibleItems:t,upsert:n,markRead:s}=A(),[i,d]=c.useState(!1),[a,o]=c.useState(!1),p=c.useMemo(()=>{const r=new Set;let f=0,v;return{subscribe(x){return r.add(x),typeof BroadcastChannel<"u"&&(v=new BroadcastChannel("arkite-story-inbox-demo"),v.onmessage=({data:l})=>{typeof l?.id=="string"&&typeof l.title=="string"&&["Reports","System"].includes(l.category)&&x({id:l.id,title:l.title,category:l.category})}),()=>{r.delete(x),v?.close(),v=void 0}},send(x){const l={id:crypto.randomUUID(),category:x,title:x+" update "+ ++f};r.forEach(R=>R(l)),v?.postMessage(l)}}},[]),u=B({items:t,upsert:n,subscribe:p.subscribe,mutedCategories:i?["Reports"]:[],paused:a});return e.jsxs("section",{className:"bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-5",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Live inbox"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Open this example in two tabs to receive demo updates across tabs."}),e.jsxs("div",{className:"flex flex-wrap gap-4",children:[e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:i,onChange:r=>d(r.target.checked)})," Mute reports"]}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:a,onChange:r=>o(r.target.checked)})," Pause feed"]})]}),e.jsx("div",{className:"flex flex-wrap gap-2",children:["Reports","System"].map(r=>e.jsxs(m,{variant:"outline",onClick:()=>p.send(r),children:["Simulate ",r]},r))}),e.jsx("p",{role:"status",children:a?"Paused":t.length+" received"}),u.map(r=>e.jsxs("section",{className:"space-y-2",children:[e.jsxs("h3",{className:"font-semibold",children:[r.category," · ",r.unread," unread"]}),e.jsx("ul",{className:"divide-y",children:r.items.map(f=>e.jsxs("li",{className:"flex items-center justify-between gap-2 py-2",children:[f.title,f.read?e.jsx("span",{children:"Read"}):e.jsx(m,{size:"sm",onClick:()=>s(f.id),children:"Mark read"})]},f.id))})]},r.category))]})}function k(){return e.jsx(g,{children:e.jsx(E,{})})}y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`function Inbox() {
  return <NotificationsProvider defaultItems={items}>
      <Feed />
    </NotificationsProvider>;
}`,...y.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`function HeaderBell() {
  const [open, set] = useState(false);
  const [selected, setSelected] = useState('');
  return <NotificationsProvider defaultItems={items}>
      <header className="bg-card flex items-center justify-between rounded-xl border p-4">
        <strong>Workspace</strong>
        <NotificationBell open={open} onOpenChange={set} onOpenItem={item => {
        setSelected(item.title);
        set(false);
      }} />
      </header>
      <output>{selected}</output>
    </NotificationsProvider>;
}`,...j.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`function ServerPage() {
  const [rows, setRows] = useState<readonly NotificationItem[]>(items.slice(0, 1));
  const [state, setState] = useState<'error' | 'loading' | 'ready'>('error');
  const retry = () => {
    setState('loading');
    setTimeout(() => setState('ready'), 600);
  };
  return <NotificationsProvider items={rows} onItemsChange={next => setRows(next)} unreadCount={rows.filter(i => !i.read && !i.archived).length + items.slice(rows.length).filter(i => !i.read && !i.archived).length}>
      <div className="mx-auto max-w-lg space-y-4">
        <NotificationBell />
        <NotificationCenter loading={state === 'loading'} error={state === 'error' ? 'Unable to refresh.' : undefined} onRetry={retry} onLoadMore={rows.length < items.length ? () => setRows([...rows, ...items.slice(rows.length)]) : undefined} />
      </div>
    </NotificationsProvider>;
}`,...b.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`function TraditionalChinese() {
  return <LocaleProvider locale={zhTW}>
      <NotificationsProvider timeZone="Asia/Taipei" defaultItems={[{
      id: '1',
      title: '報表已完成',
      category: '報表',
      createdAt: 1747724400000,
      description: '可以前往下載檔案。'
    }]}>
        <div className="mx-auto max-w-lg">
          <NotificationCenter />
        </div>
      </NotificationsProvider>
    </LocaleProvider>;
}`,...N.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`function AsyncFeedback() {
  function run(fail: boolean) {
    void notifications.promise(() => new Promise<string>((resolve, reject) => setTimeout(() => fail ? reject(new Error('Unavailable')) : resolve('Saved'), 900)), {
      loading: 'Saving…',
      success: message => message,
      error: 'Could not save'
    }).catch(() => undefined);
  }
  return <div className="flex flex-wrap gap-2">
      <Button onClick={() => run(false)}>Save</Button>
      <Button onClick={() => run(true)}>Simulate failure</Button>
      <Button variant="outline" onClick={notifications.clean}>
        Dismiss all
      </Button>
      <Notifications position="bottom-center" />
    </div>;
}`,...w.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`function ProductInbox() {
  const [category, select] = useState<string>();
  const [records, save] = useState<readonly NotificationItem[]>([{
    id: 'analytics:1',
    category: 'Analytics',
    title: 'Revenue report is ready'
  }, {
    id: 'analytics:2',
    category: 'Analytics',
    title: 'Weekly digest is ready'
  }, {
    id: 'workspace:1',
    category: 'Workspace',
    title: 'Team invitation'
  }, {
    id: 'workspace:2',
    category: 'Workspace',
    title: 'Import finished',
    archived: true
  }]);
  const [opened, open] = useState('');
  return <section className="bg-card mx-auto max-w-xl space-y-4 rounded-xl border p-5">
      <h2 className="font-semibold">Product inbox</h2>
      <div className="flex flex-wrap gap-2">
        {([undefined, 'Analytics', 'Workspace'] as const).map(product => {
        const unread = records.filter(r => (!product || r.category === product) && !r.archived && !r.read).length;
        return <Button key={product ?? 'all'} variant={category === product ? 'primary' : 'outline'} aria-pressed={category === product} onClick={() => {
          select(product);
          open('');
        }}>
              {product ?? 'All products'} · {unread}
            </Button>;
      })}
      </div>
      <NotificationsProvider key={category ?? 'all'} category={category} items={records} onItemsChange={next => save(next)}>
        <NotificationCenter onOpenItem={item => open(item.title)} onReadVisible={ids => {
        const selected = new Set(ids);
        save(previous => previous.map(item => selected.has(item.id) && !item.archived ? {
          ...item,
          read: true
        } : item));
      }} />
      </NotificationsProvider>
      {opened && <output>{opened}</output>}
    </section>;
}`,...S.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`function LiveInbox() {
  return <NotificationsProvider>
      <LiveGroups />
    </NotificationsProvider>;
}`,...k.parameters?.docs?.source}}};const je=["Inbox","HeaderBell","ServerPage","TraditionalChinese","AsyncFeedback","ProductInbox","LiveInbox"];export{w as AsyncFeedback,j as HeaderBell,y as Inbox,k as LiveInbox,S as ProductInbox,b as ServerPage,N as TraditionalChinese,je as __namedExportsOrder,ye as default};
