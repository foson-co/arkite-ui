const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./export-Bysnfqfn.js","./interaction-CqleOP36.js","./jsx-runtime-DSKd13jk.js","./iframe-DctACU0w.js","./preload-helper-PPVm8Dsz.js","./iframe-CQEP8y6G.css","./utils-DqSDWZNA.js","./LocaleProvider-DH0RxYug.js"])))=>i.map(i=>d[i]);
import{_ as x}from"./preload-helper-PPVm8Dsz.js";import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as i}from"./iframe-DctACU0w.js";import{u as v}from"./index-BCi2Eb_H.js";import{n as g}from"./transient-aER_RAm8.js";import{B as d}from"./Button-B6F2axdk.js";import{T as y}from"./Toast-tbgflRHG.js";import{c as h}from"./timezone-utils-BelMAHgm.js";import{I as b}from"./Input-DCBFMZKm.js";import{B as C}from"./cartesian-C1Ygcm7c.js";import{A as E}from"./AnimatedList-BB-HSId3.js";import"./toast-api-BVxYaTPI.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";import"./loader-circle-BKJFPFiu.js";import"./createLucideIcon-DD7P4Qyv.js";import"./info-BQ578g8T.js";import"./triangle-alert-CBncPY6H.js";import"./circle-alert-CBa_ngBZ.js";import"./x-B08VmkAG.js";import"./field-a11y-l0mwovqb.js";import"./interaction-CqleOP36.js";import"./utils-DqSDWZNA.js";import"./index-BBv7z3y5.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./proxy-De4KiZg3.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";function S(a){return window.addEventListener("online",a),window.addEventListener("offline",a),()=>{window.removeEventListener("online",a),window.removeEventListener("offline",a)}}var j=()=>navigator.onLine,T=()=>{};function R(){return{online:i.useSyncExternalStore(S,j,T)}}const me={title:"Extensions/Report delivery",parameters:{layout:"padded"}},p=[{day:"Mon",units:21},{day:"Tue",units:34},{day:"Wed",units:27}],L=h(Date.UTC(2026,2,9),Date.UTC(2026,2,11,23,59),"UTC",{dateStyle:"medium"});function s(){const{online:a}=R(),[l,m]=i.useState([]),[c,n]=i.useState(""),o=v({initialValues:{name:"Weekly units"},transformValues:({name:t})=>t.trim()||"Untitled"}),u=o.onSubmit(async t=>{try{const{downloadGridCsv:f}=await x(async()=>{const{downloadGridCsv:r}=await import("./export-Bysnfqfn.js");return{downloadGridCsv:r}},__vite__mapDeps([0,1,2,3,4,5,6,7]),import.meta.url);f(p,[{header:"Day",value:r=>r.day},{header:"Units",value:r=>r.units}],t+".csv"),m(r=>[t,...r.filter(w=>w!==t)]),n(""),g.show({id:"download",title:"CSV download started"})}catch{n("Download failed. Please try again.")}});return e.jsxs("div",{className:"mx-auto max-w-2xl space-y-4",children:[e.jsxs("p",{children:[L," · UTC"]}),a===!1&&e.jsx("p",{role:"status",children:"Offline. Loaded rows are available for export."}),e.jsxs("form",{onSubmit:u,className:"flex flex-wrap items-end gap-2",children:[e.jsxs("label",{className:"min-w-0 flex-1",children:["Report title",e.jsx(b,{...o.getInputProps("name")})]}),e.jsx(d,{type:"submit",pending:o.submitting,children:"Export CSV"})]}),e.jsx(C,{title:o.getTransformedValues(),data:p,dataKey:"day",series:[{name:"units",label:"Units"}],withToolbar:!0,pngScale:3,exportFormats:["png","svg"]}),e.jsx(E,{items:l,getKey:t=>t,onExitComplete:()=>n("Recent downloads cleared"),children:t=>e.jsxs("span",{className:"break-all",children:[t,".csv"]})}),e.jsx(d,{variant:"outline",disabled:!l.length,onClick:()=>m([]),children:"Clear recent"}),e.jsx("p",{role:"status",children:c}),e.jsx(y,{})]})}s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`function ExportPreview() {
  const {
    online
  } = useNetwork();
  const [recent, setRecent] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const form = useForm({
    initialValues: {
      name: 'Weekly units'
    },
    transformValues: ({
      name
    }) => name.trim() || 'Untitled'
  });
  const download = form.onSubmit(async title => {
    try {
      const {
        downloadGridCsv
      } = await import('@arkite-ui/datagrid/export');
      downloadGridCsv(rows, [{
        header: 'Day',
        value: r => r.day
      }, {
        header: 'Units',
        value: r => r.units
      }], title + '.csv');
      setRecent(items => [title, ...items.filter(i => i !== title)]);
      setMessage('');
      notifications.show({
        id: 'download',
        title: 'CSV download started'
      });
    } catch {
      setMessage('Download failed. Please try again.');
    }
  });
  return <div className="mx-auto max-w-2xl space-y-4">
      <p>{period} · UTC</p>
      {online === false && <p role="status">Offline. Loaded rows are available for export.</p>}
      <form onSubmit={download} className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1">
          Report title
          <Input {...form.getInputProps('name')} />
        </label>
        <Button type="submit" pending={form.submitting}>
          Export CSV
        </Button>
      </form>
      <BarChart title={form.getTransformedValues()} data={rows} dataKey="day" series={[{
      name: 'units',
      label: 'Units'
    }]} withToolbar pngScale={3} exportFormats={['png', 'svg']} />
      <AnimatedList items={recent} getKey={name => name} onExitComplete={() => setMessage('Recent downloads cleared')}>
        {name => <span className="break-all">{name}.csv</span>}
      </AnimatedList>
      <Button variant="outline" disabled={!recent.length} onClick={() => setRecent([])}>
        Clear recent
      </Button>
      <p role="status">{message}</p>
      <Notifications />
    </div>;
}`,...s.parameters?.docs?.source}}};const de=["ExportPreview"];export{s as ExportPreview,de as __namedExportsOrder,me as default};
