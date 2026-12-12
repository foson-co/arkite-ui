const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./export-Blmr5qra.js","./cartesian-5r_1FsjI.js","./jsx-runtime-DgecpEhr.js","./iframe-DIm8VxNC.js","./preload-helper-PPVm8Dsz.js","./iframe-BOtLF__q.css","./index-C5e27e_H.js","./index-Dg5YT6hJ.js","./index-CJCXX_Jh.js"])))=>i.map(i=>d[i]);
import{_ as x}from"./preload-helper-PPVm8Dsz.js";import{j as e}from"./jsx-runtime-DgecpEhr.js";import{r as i}from"./iframe-DIm8VxNC.js";import{u as v}from"./index-i-KhjfF7.js";import{n as g}from"./transient-CtipoIla.js";import{B as d}from"./Button-DG7sQ9jM.js";import{T as y}from"./Toast-nC6qEH2F.js";import{f as h}from"./timezone-utils-CDN7SCLE.js";import{I as b}from"./Input-CM3HrXiI.js";import{B as C}from"./cartesian-5r_1FsjI.js";import{A as E}from"./AnimatedList-tkao_nwq.js";import"./toast-api-qrhA6v29.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Bvuc0C3_.js";import"./LocaleProvider-CoeovHnX.js";import"./info-BS8Clrz5.js";import"./createLucideIcon-CZi-cW9Z.js";import"./triangle-alert-Dz5spCFR.js";import"./circle-alert-zzAIFDoY.js";import"./loader-circle-WqaNRiYN.js";import"./x-DCrzkTyI.js";import"./field-a11y-DrfgzUAF.js";import"./index-C5e27e_H.js";import"./index-Dg5YT6hJ.js";import"./index-CJCXX_Jh.js";import"./proxy-BSbNRJTS.js";function S(a){return window.addEventListener("online",a),window.addEventListener("offline",a),()=>{window.removeEventListener("online",a),window.removeEventListener("offline",a)}}var j=()=>navigator.onLine,T=()=>{};function R(){return{online:i.useSyncExternalStore(S,j,T)}}const se={title:"Extensions/Report delivery",parameters:{layout:"padded"}},p=[{day:"Mon",units:21},{day:"Tue",units:34},{day:"Wed",units:27}],L=h(Date.UTC(2026,2,9),Date.UTC(2026,2,11,23,59),"UTC",{dateStyle:"medium"});function o(){const{online:a}=R(),[l,m]=i.useState([]),[c,n]=i.useState(""),r=v({initialValues:{name:"Weekly units"},transformValues:({name:t})=>t.trim()||"Untitled"}),u=r.onSubmit(async t=>{try{const{downloadGridCsv:f}=await x(async()=>{const{downloadGridCsv:s}=await import("./export-Blmr5qra.js");return{downloadGridCsv:s}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);f(p,[{header:"Day",value:s=>s.day},{header:"Units",value:s=>s.units}],t+".csv"),m(s=>[t,...s.filter(w=>w!==t)]),n(""),g.show({id:"download",title:"CSV download started"})}catch{n("Download failed. Please try again.")}});return e.jsxs("div",{className:"mx-auto max-w-2xl space-y-4",children:[e.jsxs("p",{children:[L," · UTC"]}),a===!1&&e.jsx("p",{role:"status",children:"Offline. Loaded rows are available for export."}),e.jsxs("form",{onSubmit:u,className:"flex flex-wrap items-end gap-2",children:[e.jsxs("label",{className:"min-w-0 flex-1",children:["Report title",e.jsx(b,{...r.getInputProps("name")})]}),e.jsx(d,{type:"submit",pending:r.submitting,children:"Export CSV"})]}),e.jsx(C,{title:r.getTransformedValues(),data:p,dataKey:"day",series:[{name:"units",label:"Units"}],withToolbar:!0,pngScale:3,exportFormats:["png","svg"]}),e.jsx(E,{items:l,getKey:t=>t,onExitComplete:()=>n("Recent downloads cleared"),children:t=>e.jsxs("span",{className:"break-all",children:[t,".csv"]})}),e.jsx(d,{variant:"outline",disabled:!l.length,onClick:()=>m([]),children:"Clear recent"}),e.jsx("p",{role:"status",children:c}),e.jsx(y,{})]})}o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`function ExportPreview() {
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
}`,...o.parameters?.docs?.source}}};const re=["ExportPreview"];export{o as ExportPreview,re as __namedExportsOrder,se as default};
