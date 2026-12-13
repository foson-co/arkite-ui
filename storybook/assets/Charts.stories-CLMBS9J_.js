import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as d}from"./iframe-DctACU0w.js";import{C as T,b as O,u as z,d as E,e as H}from"./interaction-CqleOP36.js";import{L as h,B as m,c as V,d as W,A as M,e as U,f as G,g as _}from"./cartesian-C1Ygcm7c.js";import{F as J,G as $,H as q,W as Z,S as Q,B as X,R as Y,a as ee}from"./advanced-Byv8n42N.js";import{P,D as ae}from"./pie-UzWLIMF3.js";import"./preload-helper-PPVm8Dsz.js";import"./utils-DqSDWZNA.js";import"./LocaleProvider-DH0RxYug.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./index-BBv7z3y5.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";const xe={title:"Extensions/Charts",parameters:{layout:"padded"}},u=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],i=[42,48,45,56,69,63,76,72,84,99,94,108].map((a,t)=>({month:u[t],revenue:a*1e3,cost:[27,29,33,30,40,41,47,46,50,57,60,62][t]*1e3})),L=[{name:"revenue",label:"Revenue"},{name:"cost",label:"Cost"}],o=a=>"$"+a/1e3+"k",K=[{name:"Online",value:54},{name:"In store",value:31},{name:"Partners",value:15}],s="bg-card min-w-0 rounded-xl border p-5",p=()=>{const[a,t]=d.useState(12),r=i.slice(-a);return e.jsxs("div",{className:"mx-auto grid max-w-6xl gap-5",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3",children:[e.jsx("h1",{className:"text-2xl font-semibold",children:"Sales overview"}),e.jsxs("label",{className:"text-sm",children:["Reporting period"," ",e.jsxs("select",{className:"bg-background focus-visible:outline-ring rounded-md border px-2 py-1.5 focus-visible:outline-2",value:a,onChange:n=>t(+n.target.value),children:[e.jsx("option",{value:12,children:"Full year"}),e.jsx("option",{value:6,children:"Last six months"})]})]})]}),e.jsxs("div",{className:"grid gap-5 lg:grid-cols-3",children:[e.jsx(h,{className:s+" lg:col-span-2",title:"Monthly performance",description:"December revenue reached $108k, the highest this year.",data:r,dataKey:"month",series:L,labels:{category:"Month"},valueFormatter:o}),e.jsx(ae,{className:s,title:"December sales mix",description:"Online purchases accounted for 54% of sales.",data:K,valueFormatter:n=>n+"%"})]}),e.jsx(m,{className:s,title:"Revenue and cost",data:r,dataKey:"month",series:L,valueFormatter:o})]})},v=()=>e.jsx(m,{className:s,title:"每週來客數",description:"比較預約及現場來客人數",data:[{week:"第一週",booked:120,walkIn:20},{week:"第二週",booked:135,walkIn:26},{week:"第三週",booked:110,walkIn:18},{week:"第四週",booked:151,walkIn:37}],dataKey:"week",series:[{name:"booked",label:"預約"},{name:"walkIn",label:"現場"}],stacked:!0,labels:{category:"週次",table:"查看資料"},valueFormatter:a=>a+" 人"}),g=()=>e.jsx(m,{className:s,title:"Sales by location",data:[{store:"Taipei",total:86e3},{store:"Taichung",total:64e3},{store:"Kaohsiung",total:42e3}],dataKey:"store",series:[{name:"total",label:"Sales"}],orientation:"horizontal",valueFormatter:o}),b=()=>e.jsx(M,{className:s,title:"Daily sessions",description:"No observations on Wednesday.",data:[120,174,null,162,185,151,127].map((a,t)=>({day:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][t],sessions:a})),dataKey:"day",series:[{name:"sessions",label:"Sessions"}]}),x=()=>e.jsx(P,{className:s,title:"Sales by channel",data:K,valueFormatter:a=>a+"%"}),y=()=>e.jsxs("div",{className:"grid gap-4 md:grid-cols-3",children:[e.jsx(h,{className:s,title:"Orders",height:150,data:[],dataKey:"day",series:[],loading:!0}),e.jsx(P,{className:s,title:"Referrals",height:150,data:[]}),e.jsx(m,{className:s,title:"Expenses",height:150,data:[],dataKey:"month",series:[],error:"Unable to load expenses."})]}),F=i.map(a=>({...a,margin:(a.revenue-a.cost)/a.revenue})),A={revenue:{label:"Revenue",valueFormatter:o},cost:{label:"Cost",valueFormatter:o},margin:{label:"Gross margin",format:{style:"percent",maximumFractionDigits:1}}},C=()=>{const[a,t]=d.useState("");return e.jsx(T,{config:A,labels:{category:"Month"},children:e.jsxs("div",{className:"mx-auto max-w-5xl space-y-4",children:[e.jsx(W,{className:s,title:"Revenue and margin",description:"Select a month to compare costs. Press Escape to clear the filter.",data:F,dataKey:"month",series:[{name:"revenue",type:"bar"},{name:"margin",type:"line",curve:"monotone",yAxisId:"right",dot:4}],referenceLines:[{y:8e4,label:"Goal"}],referenceAreas:[{x1:"Mar",x2:"May",label:"Launch"}],referenceDots:[{x:"Dec",y:108e3}],syncId:"month",filterId:"period",withBrush:!0,withToolbar:!0,onDrillDown:({row:r})=>t(r.month),onSelectionChange:r=>{r===null&&t("")}}),e.jsx(M,{className:s,title:a?"Costs in "+a:"Monthly costs",data:F,series:[{name:"cost",gradient:!0,dot:!0}],dataKey:"month",syncId:"month",filterId:"period",renderTooltip:r=>e.jsx(U,{...r,label:"Cost · "+r.label})})]})})},S=()=>{const[a,t]=d.useState([]),[r,n]=d.useState(null),[c,l]=d.useState(null);return e.jsx(T,{config:A,children:e.jsxs("div",{className:"space-y-3",children:[e.jsxs("p",{children:["Selected month ",c??"—"]}),e.jsx(h,{title:"Actuals",className:s,data:i,dataKey:"month",series:L,hiddenSeries:a,onLegendChange:t,highlightedKey:r,onHighlightChange:n,selectedKey:c,onSelectionChange:l,renderLegend:R=>e.jsx(V,{...R})}),e.jsx(m,{title:"Share of combined values",className:s,data:i.slice().reverse(),dataKey:"month",series:L,stacked:"percent",hiddenSeries:a,onLegendChange:t,highlightedKey:r,onHighlightChange:n,selectedKey:c,onSelectionChange:l})]})})},D=[{name:"North",x:45,y:68,size:36},{name:"South",x:64,y:25,size:52},{name:"West",x:81,y:46,size:97},{name:"East",x:32,y:54,size:18}],te=[{name:"Quality",value:82},{name:"Speed",value:57},{name:"Service",value:91},{name:"Accuracy",value:76},{name:"Reach",value:64}],B="grid gap-4 lg:grid-cols-2",N=()=>e.jsxs("div",{className:B,children:[e.jsx(Q,{className:s,title:"Reach and conversion",xLabel:"Visits",yLabel:"Leads",data:D,withLabels:!0}),e.jsx(X,{className:s,title:"Order volume by region",xLabel:"Visits",yLabel:"Leads",sizeLabel:"Orders",data:D,withLabels:!0}),e.jsx(Y,{className:s,title:"Service score",data:te,max:100}),e.jsx(ee,{className:s,title:"Channel targets",data:K,max:100})]}),f=()=>e.jsxs("div",{className:B,children:[e.jsx(J,{className:s,title:"Lead conversion",data:[{name:"Visits",value:892},{name:"Trials",value:517},{name:"Subscribed",value:235}]}),e.jsx($,{className:s,title:"Capacity used",value:.72,max:1,format:"percent",withToolbar:!0}),e.jsx(q,{className:s,title:"Support requests",data:["Morning","Afternoon","Evening"].flatMap((a,t)=>["Mon","Tue","Wed","Thu","Fri"].map((r,n)=>({x:r,y:a,value:10+(t*17+n*5)%24}))),withLabels:!0}),e.jsx(Z,{className:s,title:"Month-end balance",data:[{name:"Open",value:80},{name:"Sales",value:55},{name:"Payroll",value:-48},{name:"Rent",value:-17},{name:"Other",value:14}],withLabels:!0}),e.jsx(m,{className:s,title:"Net change",data:i.slice(1).map((a,t)=>({month:a.month,change:a.revenue-i[t].revenue})),dataKey:"month",series:[{name:"change",negativeColor:"hsl(var(--destructive))"}],withLabels:!0,valueFormatter:o})]}),I=Array.from({length:2e4},(a,t)=>({sample:String(t),value:t===8321?100:40+Math.sin(t/550)*18+Math.cos(t/80)*6})),w=()=>e.jsx(h,{title:"20,000 measurements",className:s,description:"Drag across the range strip to inspect a shorter interval. The table keeps every observation.",data:I,series:[{name:"value",label:"Reading"}],dataKey:"sample",maxPoints:500,withToolbar:!0,withBrush:!0,valueFormatter:a=>a.toFixed(1)}),j=()=>{const[a,t]=d.useState("canvas");return e.jsxs("section",{className:"mx-auto max-w-4xl space-y-3",children:[e.jsx("div",{className:"flex gap-2",children:["canvas","svg"].map(r=>e.jsx("button",{type:"button",className:"aria-pressed:bg-muted rounded-md border px-4 py-2","aria-pressed":r===a,onClick:()=>t(r),children:r.toUpperCase()},r))}),e.jsx(h,{title:"Sensor history",description:"20,000 samples. Page Up and Page Down skip 10% of plotted points. Home and End reach the limits. Open View data for exact readings.",className:s,dataKey:"sample",data:I,series:[{name:"value",label:"Reading"}],renderer:a,maxPoints:500,sampling:"fixed",valueFormatter:r=>r.toFixed(1)})]})},k=()=>{const a=O(u.length),{labels:t}=z({labels:{reset:"All months"}}),[r,n]=a.range,c=i.slice(r,n+1);return e.jsxs(G,{title:"Revenue by month",description:"Use either slider or the toolbar to change the reporting period.",children:[e.jsx(E,{title:"Revenue",formats:[],target:{current:null},labels:t,zoom:a}),e.jsx(H,{zoom:a,names:u,labels:t}),e.jsxs("p",{role:"status",children:[u[r]," – ",u[n]," · ",o(c.reduce((l,R)=>l+R.revenue,0))]}),e.jsx(_,{title:"Selected revenue",headers:["Month","Revenue"],rows:c.map(l=>[l.month,o(l.revenue)])})]})};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`() => {
  const [period, setPeriod] = useState(12);
  const data = revenue.slice(-period);
  return <div className="mx-auto grid max-w-6xl gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Sales overview</h1>
        <label className="text-sm">
          Reporting period{' '}
          <select className="bg-background focus-visible:outline-ring rounded-md border px-2 py-1.5 focus-visible:outline-2" value={period} onChange={e => setPeriod(+e.target.value)}>
            <option value={12}>Full year</option>
            <option value={6}>Last six months</option>
          </select>
        </label>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <LineChart className={panel + ' lg:col-span-2'} title="Monthly performance" description="December revenue reached $108k, the highest this year." data={data} dataKey="month" series={series} labels={{
        category: 'Month'
      }} valueFormatter={usd} />
        <DonutChart className={panel} title="December sales mix" description="Online purchases accounted for 54% of sales." data={channels} valueFormatter={n => n + '%'} />
      </div>
      <BarChart className={panel} title="Revenue and cost" data={data} dataKey="month" series={series} valueFormatter={usd} />
    </div>;
}`,...p.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`() => <BarChart className={panel} title="每週來客數" description="比較預約及現場來客人數" data={[{
  week: '第一週',
  booked: 120,
  walkIn: 20
}, {
  week: '第二週',
  booked: 135,
  walkIn: 26
}, {
  week: '第三週',
  booked: 110,
  walkIn: 18
}, {
  week: '第四週',
  booked: 151,
  walkIn: 37
}]} dataKey="week" series={[{
  name: 'booked',
  label: '預約'
}, {
  name: 'walkIn',
  label: '現場'
}]} stacked labels={{
  category: '週次',
  table: '查看資料'
}} valueFormatter={n => n + ' 人'} />`,...v.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`() => <BarChart className={panel} title="Sales by location" data={[{
  store: 'Taipei',
  total: 86000
}, {
  store: 'Taichung',
  total: 64000
}, {
  store: 'Kaohsiung',
  total: 42000
}]} dataKey="store" series={[{
  name: 'total',
  label: 'Sales'
}]} orientation="horizontal" valueFormatter={usd} />`,...g.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => <AreaChart className={panel} title="Daily sessions" description="No observations on Wednesday." data={[120, 174, null, 162, 185, 151, 127].map((sessions, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  sessions
}))} dataKey="day" series={[{
  name: 'sessions',
  label: 'Sessions'
}]} />`,...b.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`() => <PieChart className={panel} title="Sales by channel" data={channels} valueFormatter={v => v + '%'} />`,...x.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`() => <div className="grid gap-4 md:grid-cols-3">
    <LineChart className={panel} title="Orders" height={150} data={[] as {
    day: string;
  }[]} dataKey="day" series={[]} loading />
    <PieChart className={panel} title="Referrals" height={150} data={[]} />
    <BarChart className={panel} title="Expenses" height={150} data={[] as {
    month: string;
  }[]} dataKey="month" series={[]} error="Unable to load expenses." />
  </div>`,...y.parameters?.docs?.source}}};C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`() => {
  const [detail, setDetail] = useState('');
  return <ChartProvider config={config} labels={{
    category: 'Month'
  }}>
      <div className="mx-auto max-w-5xl space-y-4">
        <CompositeChart className={panel} title="Revenue and margin" description="Select a month to compare costs. Press Escape to clear the filter." data={results} dataKey="month" series={[{
        name: 'revenue',
        type: 'bar'
      }, {
        name: 'margin',
        type: 'line',
        curve: 'monotone',
        yAxisId: 'right',
        dot: 4
      }]} referenceLines={[{
        y: 80000,
        label: 'Goal'
      }]} referenceAreas={[{
        x1: 'Mar',
        x2: 'May',
        label: 'Launch'
      }]} referenceDots={[{
        x: 'Dec',
        y: 108000
      }]} syncId="month" filterId="period" withBrush withToolbar onDrillDown={({
        row
      }) => setDetail(row.month)} onSelectionChange={key => {
        if (key === null) setDetail('');
      }} />
        <AreaChart className={panel} title={detail ? 'Costs in ' + detail : 'Monthly costs'} data={results} series={[{
        name: 'cost',
        gradient: true,
        dot: true
      }]} dataKey="month" syncId="month" filterId="period" renderTooltip={tip => <ChartTooltip {...tip} label={'Cost · ' + tip.label} />} />
      </div>
    </ChartProvider>;
}`,...C.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`() => {
  const [hidden, setHidden] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [selection, setSelection] = useState<string | null>(null);
  return <ChartProvider config={config}>
      <div className="space-y-3">
        <p>Selected month {selection ?? '—'}</p>
        <LineChart title="Actuals" className={panel} data={revenue} dataKey="month" series={series} hiddenSeries={hidden} onLegendChange={setHidden} highlightedKey={active} onHighlightChange={setActive} selectedKey={selection} onSelectionChange={setSelection} renderLegend={props => <ChartLegend {...props} />} />
        <BarChart title="Share of combined values" className={panel} data={revenue.slice().reverse()} dataKey="month" series={series} stacked="percent" hiddenSeries={hidden} onLegendChange={setHidden} highlightedKey={active} onHighlightChange={setActive} selectedKey={selection} onSelectionChange={setSelection} />
      </div>
    </ChartProvider>;
}`,...S.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`() => <div className={grid}>
    <ScatterChart className={panel} title="Reach and conversion" xLabel="Visits" yLabel="Leads" data={regions} withLabels />
    <BubbleChart className={panel} title="Order volume by region" xLabel="Visits" yLabel="Leads" sizeLabel="Orders" data={regions} withLabels />
    <RadarChart className={panel} title="Service score" data={skills} max={100} />
    <RadialBarChart className={panel} title="Channel targets" data={channels} max={100} />
  </div>`,...N.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`() => <div className={grid}>
    <FunnelChart className={panel} title="Lead conversion" data={[{
    name: 'Visits',
    value: 892
  }, {
    name: 'Trials',
    value: 517
  }, {
    name: 'Subscribed',
    value: 235
  }]} />
    <GaugeChart className={panel} title="Capacity used" value={0.72} max={1} format="percent" withToolbar />
    <Heatmap className={panel} title="Support requests" data={['Morning', 'Afternoon', 'Evening'].flatMap((y, i) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((x, j) => ({
    x,
    y,
    value: 10 + (i * 17 + j * 5) % 24
  })))} withLabels />
    <WaterfallChart className={panel} title="Month-end balance" data={[{
    name: 'Open',
    value: 80
  }, {
    name: 'Sales',
    value: 55
  }, {
    name: 'Payroll',
    value: -48
  }, {
    name: 'Rent',
    value: -17
  }, {
    name: 'Other',
    value: 14
  }]} withLabels />
    <BarChart className={panel} title="Net change" data={revenue.slice(1).map((r, i) => ({
    month: r.month,
    change: r.revenue - revenue[i].revenue
  }))} dataKey="month" series={[{
    name: 'change',
    negativeColor: 'hsl(var(--destructive))'
  }]} withLabels valueFormatter={usd} />
  </div>`,...f.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`() => <LineChart title="20,000 measurements" className={panel} description="Drag across the range strip to inspect a shorter interval. The table keeps every observation." data={observations} series={[{
  name: 'value',
  label: 'Reading'
}]} dataKey="sample" maxPoints={500} withToolbar withBrush valueFormatter={v => v.toFixed(1)} />`,...w.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`() => {
  const [renderer, setRenderer] = useState<'svg' | 'canvas'>('canvas');
  return <section className="mx-auto max-w-4xl space-y-3">
      <div className="flex gap-2">
        {(['canvas', 'svg'] as const).map(mode => <button type="button" className="aria-pressed:bg-muted rounded-md border px-4 py-2" key={mode} aria-pressed={mode === renderer} onClick={() => setRenderer(mode)}>
            {mode.toUpperCase()}
          </button>)}
      </div>
      <LineChart title="Sensor history" description="20,000 samples. Page Up and Page Down skip 10% of plotted points. Home and End reach the limits. Open View data for exact readings." className={panel} dataKey="sample" data={observations} series={[{
      name: 'value',
      label: 'Reading'
    }]} renderer={renderer} maxPoints={500} sampling="fixed" valueFormatter={v => v.toFixed(1)} />
    </section>;
}`,...j.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`() => {
  const zoom = useChartZoom(months.length);
  const {
    labels
  } = useChartSettings({
    labels: {
      reset: 'All months'
    }
  });
  const [start, end] = zoom.range;
  const visible = revenue.slice(start, end + 1);
  return <ChartContainer title="Revenue by month" description="Use either slider or the toolbar to change the reporting period.">
      <ChartToolbar title="Revenue" formats={[]} target={{
      current: null
    }} labels={labels} zoom={zoom} />
      <ChartBrush zoom={zoom} names={months} labels={labels} />
      <p role="status">
        {months[start]} – {months[end]} · {usd(visible.reduce((sum, row) => sum + row.revenue, 0))}
      </p>
      <ChartDataTable title="Selected revenue" headers={['Month', 'Revenue']} rows={visible.map(row => [row.month, usd(row.revenue)])} />
    </ChartContainer>;
}`,...k.parameters?.docs?.source}}};const ye=["Overview","BookingVolume","Rankings","Traffic","Distribution","States","Performance","Controlled","Relationships","Operations","DenseSeries","AccessibleSeries","SharedRange"];export{j as AccessibleSeries,v as BookingVolume,S as Controlled,w as DenseSeries,x as Distribution,f as Operations,p as Overview,C as Performance,g as Rankings,N as Relationships,k as SharedRange,y as States,b as Traffic,ye as __namedExportsOrder,xe as default};
