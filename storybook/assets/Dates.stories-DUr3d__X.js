import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as c}from"./iframe-DctACU0w.js";import{u as U}from"./index-BCi2Eb_H.js";import{f as A,p as G}from"./use-date-text-sX-tIf8y.js";import{r as O,i as te}from"./timezone-utils-BelMAHgm.js";import{s as K,c as H,g as y,w as ae,D as B,f as se}from"./use-grid-keyboard-B8P3IsBF.js";import{M as re,a as oe,b as ne,c as ie,Y as le,d as ce,D as X,T as q,e as de,f as me,g as ue,i as pe}from"./time-DuwncD61.js";import{D as _}from"./DatePicker-M9cgLKXU.js";import{D as $}from"./DateRangePicker-C6eLyj_x.js";import{F as h,a as g,b as I,g as J,f as L}from"./Form-DdUNjzbB.js";import{T as Z,b as T}from"./timezone-GotJ-75S.js";import{B as p}from"./Button-B6F2axdk.js";import{C as he}from"./Calendar-BMoe1MOU.js";import"./preload-helper-PPVm8Dsz.js";import"./createLucideIcon-DD7P4Qyv.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./choice-navigation-CmoPy2p4.js";import"./Input-DCBFMZKm.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./field-a11y-l0mwovqb.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./overlay-D-7RcibC.js";import"./chunk-H3I2CDXJ-CvbmC0Fp.js";import"./link-text-BXR0pmmz.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./label-text-DrOP6Rm9.js";import"./x-B08VmkAG.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./use-has-label-Dzeuy3dD.js";import"./toolbar-context-CsfufTe7.js";import"./Label-Zfk529Vd.js";import"./use-slot-styles-CVGEnyce.js";import"./Spinner-Dg53Yj6u.js";import"./page-arrow-DHht7qPG.js";function f(a,t,s=0){if(!Number.isFinite(t.getTime()))throw new RangeError("Invalid reference date");const r=K(t);switch(a){case"today":return{start:r,end:K(r)};case"yesterday":return{start:y(r,-1),end:y(r,-1)};case"last7Days":case"last30Days":return{start:y(r,a==="last7Days"?-6:-29),end:r};case"thisWeek":{const n=y(r,-ae(r,s));return{start:n,end:y(n,6)}}case"thisMonth":case"lastMonth":{const n=H(r,a==="thisMonth"?0:-1);return{start:n,end:y(H(n,1),-1)}}}}function ge({start:a,timeZone:t,frequency:s,interval:r=1,count:n}){if(!Number.isInteger(r)||r<1||r>365||!Number.isInteger(n)||n<1||n>366||!["daily","weekly","monthly"].includes(s))throw new RangeError("Invalid recurrence rule");const d=O(a,t),l=new Date(a+":00Z"),m=[];for(let i=0;m.length<n;i++){const o=new Date(l);if(s==="monthly"){if(o.setUTCMonth(l.getUTCMonth()+i*r),o.getUTCFullYear()>9999)throw new RangeError("Schedule exceeds supported dates");if(o.getUTCDate()!==l.getUTCDate())continue}else o.setUTCDate(l.getUTCDate()+i*r*(s==="weekly"?7:1));const u=o.toISOString().slice(0,16),x=i?O(u,t):d;m.push({local:u,instants:x,status:x.length?x.length>1?"ambiguous":"ready":"gap"})}return m}function xe(a){const[t,s]=c.useState(a),[r,n]=c.useState({}),d=c.useMemo(()=>{try{return ge(t)}catch(o){if(o instanceof RangeError)return[];throw o}},[t]);function l(o){s(u=>({...u,...o})),n({})}function m(o,u){const x=d.find(V=>V.local===o);if(x?.status!=="ambiguous"||!x.instants.includes(u))throw new RangeError("Unknown schedule candidate");n(V=>({...V,[o]:u}))}const i=d.flatMap(o=>o.status==="ready"?[o.instants[0]]:o.instants.includes(r[o.local])?[r[o.local]]:[]);return{rule:t,edit:l,rows:d,choose:m,choices:r,instants:d.length&&i.length===d.length?i:void 0,dateTimeProps:{value:t.start,onChange:o=>l({start:o})},timezoneProps:{value:t.timeZone,onChange:o=>l({timeZone:o}),instant:r[t.start]??d[0]?.instants[0]}}}const{userEvent:w,within:E}=__STORYBOOK_MODULE_TEST__,at={title:"Forms/Dates"},v=()=>{const[a,t]=c.useState(""),s=U({initialValues:{starts:"2026-12-14T09:00",reminder:"08:30"},validate:({starts:r,reminder:n})=>({starts:r?void 0:"Choose a start date and time.",reminder:n&&n<r.slice(11)?void 0:"Set a reminder before the start time."})});return e.jsxs(I,{className:"bg-card mx-auto max-w-md rounded-xl border p-3 sm:p-6",noValidate:!0,onSubmit:s.onSubmit(({starts:r,reminder:n})=>{t(r.replace("T"," ")+" · Reminder "+n)}),children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Schedule a review"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Enter both times in your local time zone."}),e.jsxs(h,{label:"Starts",required:!0,errorMessage:s.errors.starts,children:[e.jsx(g,{children:e.jsx(X,{required:!0,...s.getFieldProps("starts")})}),e.jsx(J,{})]}),e.jsxs(h,{label:"Same-day reminder",required:!0,errorMessage:s.errors.reminder,children:[e.jsx(g,{children:e.jsx(q,{required:!0,...s.getFieldProps("reminder")})}),e.jsx(J,{})]}),e.jsxs(L,{children:[e.jsx(p,{type:"button",variant:"outline",onClick:()=>{s.reset(),t("")},children:"Reset"}),e.jsx(p,{type:"submit",children:"Schedule"})]}),e.jsx("p",{role:"status",children:a})]})};v.play=async({canvasElement:a})=>{const t=E(a);await w.click(t.getByRole("button",{name:"Schedule"})),await t.findByText("2026-12-14 09:00 · Reminder 08:30")};const b=()=>{const a=new Date(2024,2,1),[t,s]=c.useState(()=>f("last7Days",a));return e.jsxs("section",{className:"bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-3 sm:p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Reporting period"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Sample report as of March 1, 2024. Both endpoints are included."}),e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(p,{variant:"outline",onClick:()=>s(f("last7Days",a)),children:"Last 7 days"}),e.jsx(p,{variant:"outline",onClick:()=>s(f("lastMonth",a)),children:"Previous month"})]}),e.jsx($,{variant:"single-input",presets:[{label:"This week",value:f("thisWeek",a,1)},{label:"This month",value:f("thisMonth",a)}],"aria-label":"Reporting period",value:t,onChange:s}),e.jsx("p",{role:"status",children:t.start&&t.end?A(t.start)+" to "+A(t.end):"Choose a complete range."})]})};b.play=async({canvasElement:a})=>{const t=E(a);await w.click(t.getByRole("button",{name:"Previous month"})),await t.findByText("2024-02-01 to 2024-02-29")};const N=()=>{const[a,t]=c.useState(new Date(2026,11,14)),s={weekStartsOn:1,consistentWeeks:!0,excludeDate:r=>[0,6].includes(r.getDay())};return e.jsxs("section",{className:"bg-card mx-auto max-w-sm space-y-4 rounded-xl border p-3 sm:p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Working days"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Weeks start on Monday. Saturdays and Sundays are unavailable."}),e.jsx(he,{...s,value:a,onSelect:t}),e.jsx(h,{label:"Review date",children:e.jsx(g,{children:e.jsx(_,{...s,value:a,onChange:t})})})]})},D=()=>{const[a,t]=c.useState("2026"),[s,r]=c.useState("2026-12");return e.jsxs("section",{className:"bg-card mx-auto max-w-2xl space-y-4 rounded-xl border p-3 sm:p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Compare reporting periods"}),e.jsxs("div",{className:"grid gap-6 sm:grid-cols-2",children:[e.jsxs("div",{className:"space-y-4",children:[e.jsx(h,{label:"Review month",children:e.jsx(g,{children:e.jsx(ne,{clearable:!0,value:s,onChange:r})})}),e.jsx(ie,{value:s,onChange:r})]}),e.jsxs("div",{className:"space-y-4",children:[e.jsx(h,{label:"Baseline year",children:e.jsx(g,{children:e.jsx(le,{clearable:!0,value:a,onChange:t})})}),e.jsx(ce,{value:a,onChange:t})]})]}),e.jsx("p",{className:"text-sm",role:"status",children:s&&a?s+" compared with "+a:"Select both periods."})]})};D.play=async({canvasElement:a})=>{const t=E(a);await w.click(t.getByText("Feb")),await w.click(t.getByText("2025")),await t.findByText("2026-02 compared with 2025")};const k=()=>{const[a,t]=c.useState([new Date(2026,11,14)]),[s,r]=c.useState(new Date(2026,11,1));return e.jsx(B,{settings:{weekStartsOn:1,weekendDays:[5,6],workdaysOnly:!0,consistentWeeks:!0,quickNavigation:!0,today:new Date(2026,11,14),dayMarker:n=>n.getDate()===15?"Team meeting":void 0},children:e.jsxs("section",{className:"bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-5",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Choose up to three workdays"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Friday and Saturday are off. A dot marks a team meeting."}),e.jsx(re,{onChange:n=>{n&&r(n)}}),e.jsx(oe,{className:"mx-auto",month:s,onMonthChange:r,value:a,onChange:t,maxSelections:3,renderDay:n=>e.jsx("span",{children:n.getDate()})}),e.jsx("p",{className:"text-sm",role:"status",children:a.map(n=>A(n)).join(" · ")||"No days selected"})]})})},S=()=>{const[a,t]=c.useState("13:30");return e.jsx(B,{settings:{timeFormat:"12h"},children:e.jsxs("section",{className:"bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-3 sm:p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Book a meeting"}),e.jsx(me,{label:"Available times",start:"11:00",end:"15:00",interval:30,disableTime:["12:00","12:30"],value:a,onChange:t}),e.jsxs("div",{className:"grid gap-3 sm:grid-cols-2",children:[e.jsx(h,{label:"12-hour time",children:e.jsx(g,{children:e.jsx(q,{value:a,onChange:t,presets:["11:00","13:30","15:00"]})})}),e.jsx(h,{label:"24-hour time",children:e.jsx(g,{children:e.jsx(q,{value:a,onChange:t,format:"24h"})})})]}),e.jsx("p",{role:"status",className:"text-sm",children:a?"Selected "+a:"Enter a valid local time."})]})})};S.play=async({canvasElement:a})=>{const t=E(a);await w.click(t.getByRole("button",{name:"02:30 PM"})),await t.findByText("Selected 14:30")};const C=()=>{const[a,t]=c.useState(""),s=U({initialValues:{shift:{start:"2026-12-14T22:00",end:"2026-12-15T06:00"}},validate:({shift:r})=>pe(r)?{}:{shift:"Choose an end after the start."}});return e.jsxs(I,{noValidate:!0,className:"bg-card mx-auto max-w-xl rounded-xl border p-3 sm:p-6",onSubmit:s.onSubmit(({shift:r})=>{t(r.start.replace("T"," ")+" – "+r.end.replace("T"," "))}),children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Overnight shift"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Use local times for the same location."}),e.jsx(de,{required:!0,...s.getFieldProps("shift"),errorMessage:s.errors.shift}),e.jsxs(L,{children:[e.jsx(p,{variant:"outline",type:"button",onClick:()=>{s.reset(),t("")},children:"Reset"}),e.jsx(p,{type:"submit",children:"Save shift"})]}),e.jsx("p",{role:"status",children:a})]})},j=Date.parse("2026-07-04T12:00:00Z"),ee=["Asia/Taipei","America/New_York","UTC"],F=()=>{const[a,t]=c.useState(""),s=U({initialValues:{zone:""},validate:({zone:r})=>te(r)?{}:{zone:"Select a time zone."}});return e.jsxs(I,{noValidate:!0,className:"bg-card mx-auto max-w-md rounded-xl border p-3 sm:p-6",onSubmit:s.onSubmit(({zone:r})=>t(r)),children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Display time zone"}),e.jsx("p",{className:"text-muted-foreground mb-4 text-sm",children:"Search by city, IANA name or UTC offset. Preview the same event in local time."}),e.jsx(Z,{required:!0,favorites:ee,instant:j,...s.getFieldProps("zone"),errorMessage:s.errors.zone}),e.jsxs("div",{className:"my-4 grid gap-1 text-sm",children:[e.jsx(T,{instant:j,timeZone:"UTC"}),s.values.zone&&e.jsx(T,{instant:j,timeZone:s.values.zone})]}),e.jsx(L,{children:e.jsx(p,{type:"submit",children:"Save preference"})}),e.jsx("p",{role:"status",children:a&&"Saved "+a})]})},M=()=>{const[a,t]=c.useState("Asia/Taipei");return e.jsxs("div",{className:"bg-card mx-auto grid max-w-md gap-3 rounded-xl border p-3 sm:p-6",children:[e.jsx("h2",{className:"font-semibold",children:"跨區會議"}),e.jsx(Z,{locale:"zh-TW",timezones:ee,instant:j,value:a,onChange:t}),e.jsx(T,{locale:"zh-TW",instant:j,timeZone:a}),e.jsx(T,{locale:"zh-TW",instant:Date.parse("2026-01-04T12:00:00Z"),timeZone:a})]})},W=new Date(2024,1,29),Q="dd/MM/yyyy",z=()=>{const[a,t]=c.useState(W);return e.jsx(B,{settings:{today:W,valueFormatter:s=>A(s,Q),dateParser:s=>G(s,Q)??G(s)},children:e.jsxs("section",{className:"bg-card mx-auto grid max-w-lg min-w-0 grid-cols-1 gap-4 rounded-xl border p-3 sm:p-6",children:[e.jsxs("div",{children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Reporting dates"}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Enter DD/MM/YYYY or YYYY-MM-DD. The export field shows the same day in its own format."})]}),e.jsxs("div",{children:[e.jsx("label",{htmlFor:"report-day",children:"Report date"}),e.jsx(_,{id:"report-day",value:a,onChange:t,placeholder:"DD/MM/YYYY"})]}),e.jsxs("div",{children:[e.jsx("label",{htmlFor:"export-day",children:"Export date"}),e.jsx(_,{id:"export-day",format:"yyyy-MM-dd",value:a,onChange:t})]}),e.jsxs("div",{children:[e.jsx("p",{id:"report-period",children:"Comparison period"}),e.jsx($,{"aria-labelledby":"report-period",variant:"single-input",placeholder:"DD/MM/YYYY – DD/MM/YYYY",defaultValue:{start:new Date(2024,1,1),end:W}})]})]})})},P=()=>{const[a,t]=c.useState("America/New_York"),[s,r]=c.useState("2026-11-01T01:30"),[n,d]=c.useState();let l;try{l=O(s,a)}catch{l=void 0}const m=l?.length===1?l[0]:n;function i(o){r(o),d(void 0)}return e.jsxs("section",{className:"bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-3 sm:p-6",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"跨時區排程"}),e.jsx(Z,{locale:"zh-TW",value:a,instant:m??l?.[0],timezones:["America/New_York","Asia/Taipei","Europe/Paris"],onChange:o=>{t(o),d(void 0)}}),e.jsxs("label",{className:"block",children:["當地時間",e.jsx("input",{className:"bg-background block w-full rounded-md border p-2",type:"datetime-local",value:s,onChange:o=>i(o.target.value)})]}),e.jsx("div",{className:"flex flex-wrap gap-2",children:["2026-03-08T02:30","2026-11-01T01:30"].map((o,u)=>e.jsx(p,{variant:"outline",onClick:()=>{t("America/New_York"),i(o)},children:u?"紐約秋季重複時段":"紐約春季跳時"},o))}),l&&l.length>1&&e.jsxs("fieldset",{children:[e.jsx("legend",{children:"這個時間出現兩次，請選擇實際時刻"}),l.map(o=>e.jsxs("label",{className:"block py-2",children:[e.jsx("input",{type:"radio",name:"occurrence",checked:n===o,onChange:()=>d(o)})," ",new Date(o).toISOString()]},o))]}),e.jsx("p",{role:"status",children:l?l.length?m===void 0?"尚未選擇時刻":e.jsxs("span",{children:["台北時間 ",e.jsx(T,{timeZone:"Asia/Taipei",locale:"zh-TW",instant:m})]}):"此時段不存在，請更換時間":"請輸入有效時間及時區"})]})},Y=()=>{const{rule:a,edit:t,rows:s,choices:r,choose:n,instants:d,dateTimeProps:l,timezoneProps:m}=xe({start:"2026-03-07T02:30",timeZone:"America/New_York",frequency:"daily",count:4});return e.jsxs("section",{className:"bg-card mx-auto max-w-xl space-y-4 rounded-xl border p-5",children:[e.jsx("h2",{className:"text-lg font-semibold",children:"Recurring meeting"}),e.jsx(X,{"aria-label":"Local start",...l}),e.jsx(Z,{"aria-label":"Meeting time zone",...m,timezones:["America/New_York","Asia/Taipei","Europe/Paris"]}),e.jsx("div",{className:"flex flex-wrap gap-2",children:["daily","weekly","monthly"].map(i=>e.jsx(p,{"aria-pressed":a.frequency===i,variant:a.frequency===i?"primary":"outline",onClick:()=>t({frequency:i}),children:i},i))}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Four local times · Monthly schedules skip months without that date."}),e.jsx("ol",{className:"divide-y",children:s.map(i=>e.jsxs("li",{className:"space-y-1 py-2",children:[e.jsx("strong",{children:i.local.replace("T"," ")}),i.status==="gap"?e.jsx("p",{className:"text-destructive",children:"Time skipped. Change the start time."}):i.instants.map(o=>e.jsxs("label",{className:"block text-sm",children:[i.status==="ambiguous"&&e.jsx("input",{type:"radio",name:i.local,checked:r[i.local]===o,onChange:()=>n(i.local,o)})," ",new Date(o).toISOString()]},o))]},i.local))}),e.jsx("output",{children:s.length?d?"Schedule ready":"Resolve the time changes before saving.":"Enter a valid time and zone."})]})};function ye(){const{timeFormat:a}=se(),[t,s]=c.useState("16:00:30");return e.jsxs("label",{className:"grid gap-2 text-sm",children:["Daily cutoff",e.jsx(ue,{withSeconds:!0,value:t,onChange:s}),e.jsxs("span",{className:"text-muted-foreground",children:["Stored time (",a,") · ",t||"Unset"]})]})}const R=()=>e.jsx(B,{settings:{timeFormat:"24h"},children:e.jsx(ye,{})});v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`() => {
  const [saved, setSaved] = useState('');
  const form = useForm({
    initialValues: {
      starts: '2026-12-14T09:00',
      reminder: '08:30'
    },
    validate: ({
      starts,
      reminder
    }) => ({
      starts: starts ? undefined : 'Choose a start date and time.',
      reminder: reminder && reminder < starts.slice(11) ? undefined : 'Set a reminder before the start time.'
    })
  });
  return <Form className="bg-card mx-auto max-w-md rounded-xl border p-3 sm:p-6" noValidate onSubmit={form.onSubmit(({
    starts,
    reminder
  }) => {
    setSaved(starts.replace('T', ' ') + ' · Reminder ' + reminder);
  })}>
      <h2 className="text-lg font-semibold">Schedule a review</h2>
      <p className="text-muted-foreground text-sm">Enter both times in your local time zone.</p>
      <FormField label="Starts" required errorMessage={form.errors.starts}>
        <FormControl>
          <DateTimePicker required {...form.getFieldProps('starts')} />
        </FormControl>
        <FormMessage />
      </FormField>
      <FormField label="Same-day reminder" required errorMessage={form.errors.reminder}>
        <FormControl>
          <TimePicker required {...form.getFieldProps('reminder')} />
        </FormControl>
        <FormMessage />
      </FormField>
      <FormActions>
        <Button type="button" variant="outline" onClick={() => {
        form.reset();
        setSaved('');
      }}>
          Reset
        </Button>
        <Button type="submit">Schedule</Button>
      </FormActions>
      <p role="status">{saved}</p>
    </Form>;
}`,...v.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => {
  const reference = new Date(2024, 2, 1);
  const [range, setRange] = useState<DateRangeValue>(() => getDateRange('last7Days', reference));
  return <section className="bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-3 sm:p-6">
      <h2 className="text-lg font-semibold">Reporting period</h2>
      <p className="text-muted-foreground text-sm">
        Sample report as of March 1, 2024. Both endpoints are included.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setRange(getDateRange('last7Days', reference))}>
          Last 7 days
        </Button>
        <Button variant="outline" onClick={() => setRange(getDateRange('lastMonth', reference))}>
          Previous month
        </Button>
      </div>
      <DateRangePicker variant="single-input" presets={[{
      label: 'This week',
      value: getDateRange('thisWeek', reference, 1)
    }, {
      label: 'This month',
      value: getDateRange('thisMonth', reference)
    }]} aria-label="Reporting period" value={range} onChange={setRange} />
      <p role="status">
        {range.start && range.end ? formatLocalDate(range.start) + ' to ' + formatLocalDate(range.end) : 'Choose a complete range.'}
      </p>
    </section>;
}`,...b.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`() => {
  const [day, setDay] = useState<Date | null>(new Date(2026, 11, 14));
  const settings = {
    weekStartsOn: 1 as const,
    consistentWeeks: true,
    excludeDate: (date: Date) => [0, 6].includes(date.getDay())
  };
  return <section className="bg-card mx-auto max-w-sm space-y-4 rounded-xl border p-3 sm:p-6">
      <h2 className="text-lg font-semibold">Working days</h2>
      <p className="text-muted-foreground text-sm">
        Weeks start on Monday. Saturdays and Sundays are unavailable.
      </p>
      <Calendar {...settings} value={day} onSelect={setDay} />
      <FormField label="Review date">
        <FormControl>
          <DatePicker {...settings} value={day} onChange={setDay} />
        </FormControl>
      </FormField>
    </section>;
}`,...N.parameters?.docs?.source}}};D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`() => {
  const [year, setYear] = useState('2026');
  const [month, setMonth] = useState('2026-12');
  return <section className="bg-card mx-auto max-w-2xl space-y-4 rounded-xl border p-3 sm:p-6">
      <h2 className="text-lg font-semibold">Compare reporting periods</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-4">
          <FormField label="Review month">
            <FormControl>
              <MonthPickerInput clearable value={month} onChange={setMonth} />
            </FormControl>
          </FormField>
          <MonthPicker value={month} onChange={setMonth} />
        </div>
        <div className="space-y-4">
          <FormField label="Baseline year">
            <FormControl>
              <YearPickerInput clearable value={year} onChange={setYear} />
            </FormControl>
          </FormField>
          <YearPicker value={year} onChange={setYear} />
        </div>
      </div>
      <p className="text-sm" role="status">
        {month && year ? month + ' compared with ' + year : 'Select both periods.'}
      </p>
    </section>;
}`,...D.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`() => {
  const [days, setDays] = useState<Date[]>([new Date(2026, 11, 14)]);
  const [month, setMonth] = useState(new Date(2026, 11, 1));
  return <DatesProvider settings={{
    weekStartsOn: 1,
    weekendDays: [5, 6],
    workdaysOnly: true,
    consistentWeeks: true,
    quickNavigation: true,
    today: new Date(2026, 11, 14),
    dayMarker: date => date.getDate() === 15 ? 'Team meeting' : undefined
  }}>
      <section className="bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Choose up to three workdays</h2>
        <p className="text-muted-foreground text-sm">
          Friday and Saturday are off. A dot marks a team meeting.
        </p>
        <MiniCalendar onChange={date => {
        if (date) setMonth(date);
      }} />
        <MultiDatePicker className="mx-auto" month={month} onMonthChange={setMonth} value={days} onChange={setDays} maxSelections={3} renderDay={date => <span>{date.getDate()}</span>} />
        <p className="text-sm" role="status">
          {days.map(day => formatLocalDate(day)).join(' · ') || 'No days selected'}
        </p>
      </section>
    </DatesProvider>;
}`,...k.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`() => {
  const [time, setTime] = useState('13:30');
  return <DatesProvider settings={{
    timeFormat: '12h'
  }}>
      <section className="bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-3 sm:p-6">
        <h2 className="text-lg font-semibold">Book a meeting</h2>
        <TimeGrid label="Available times" start="11:00" end="15:00" interval={30} disableTime={['12:00', '12:30']} value={time} onChange={setTime} />
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="12-hour time">
            <FormControl>
              <TimePicker value={time} onChange={setTime} presets={['11:00', '13:30', '15:00']} />
            </FormControl>
          </FormField>
          <FormField label="24-hour time">
            <FormControl>
              <TimePicker value={time} onChange={setTime} format="24h" />
            </FormControl>
          </FormField>
        </div>
        <p role="status" className="text-sm">
          {time ? 'Selected ' + time : 'Enter a valid local time.'}
        </p>
      </section>
    </DatesProvider>;
}`,...S.parameters?.docs?.source}}};C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`() => {
  const [saved, setSaved] = useState('');
  const form = useForm({
    initialValues: {
      shift: {
        start: '2026-12-14T22:00',
        end: '2026-12-15T06:00'
      }
    },
    validate: ({
      shift
    }) => isDateTimeRangeValid(shift) ? {} : {
      shift: 'Choose an end after the start.'
    }
  });
  return <Form noValidate className="bg-card mx-auto max-w-xl rounded-xl border p-3 sm:p-6" onSubmit={form.onSubmit(({
    shift
  }) => {
    setSaved(shift.start.replace('T', ' ') + ' – ' + shift.end.replace('T', ' '));
  })}>
      <h2 className="text-lg font-semibold">Overnight shift</h2>
      <p className="text-muted-foreground text-sm">Use local times for the same location.</p>
      <DateTimeRangePicker required {...form.getFieldProps('shift')} errorMessage={form.errors.shift} />
      <FormActions>
        <Button variant="outline" type="button" onClick={() => {
        form.reset();
        setSaved('');
      }}>
          Reset
        </Button>
        <Button type="submit">Save shift</Button>
      </FormActions>
      <p role="status">{saved}</p>
    </Form>;
}`,...C.parameters?.docs?.source}}};F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`() => {
  const [saved, setSaved] = useState('');
  const form = useForm({
    initialValues: {
      zone: ''
    },
    validate: ({
      zone
    }) => isValidTimezone(zone) ? {} : {
      zone: 'Select a time zone.'
    }
  });
  return <Form noValidate className="bg-card mx-auto max-w-md rounded-xl border p-3 sm:p-6" onSubmit={form.onSubmit(({
    zone
  }) => setSaved(zone))}>
      <h2 className="text-lg font-semibold">Display time zone</h2>
      <p className="text-muted-foreground mb-4 text-sm">
        Search by city, IANA name or UTC offset. Preview the same event in local time.
      </p>
      <TimezoneSelect required favorites={favorites} instant={reference} {...form.getFieldProps('zone')} errorMessage={form.errors.zone} />
      <div className="my-4 grid gap-1 text-sm">
        <TimezoneDisplay instant={reference} timeZone="UTC" />
        {form.values.zone && <TimezoneDisplay instant={reference} timeZone={form.values.zone} />}
      </div>
      <FormActions>
        <Button type="submit">Save preference</Button>
      </FormActions>
      <p role="status">{saved && 'Saved ' + saved}</p>
    </Form>;
}`,...F.parameters?.docs?.source}}};M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`() => {
  const [zone, setZone] = useState('Asia/Taipei');
  return <div className="bg-card mx-auto grid max-w-md gap-3 rounded-xl border p-3 sm:p-6">
      <h2 className="font-semibold">跨區會議</h2>
      <TimezoneSelect locale="zh-TW" timezones={favorites} instant={reference} value={zone} onChange={setZone} />
      <TimezoneDisplay locale="zh-TW" instant={reference} timeZone={zone} />
      <TimezoneDisplay locale="zh-TW" instant={Date.parse('2026-01-04T12:00:00Z')} timeZone={zone} />
    </div>;
}`,...M.parameters?.docs?.source}}};z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`() => {
  const [day, setDay] = useState<Date | null>(reportDay);
  return <DatesProvider settings={{
    today: reportDay,
    valueFormatter: date => formatLocalDate(date, reportFormat),
    dateParser: text => parseLocalDate(text, reportFormat) ?? parseLocalDate(text)
  }}>
      <section className="bg-card mx-auto grid max-w-lg min-w-0 grid-cols-1 gap-4 rounded-xl border p-3 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">Reporting dates</h2>
          <p className="text-muted-foreground text-sm">
            Enter DD/MM/YYYY or YYYY-MM-DD. The export field shows the same day in its own format.
          </p>
        </div>
        <div>
          <label htmlFor="report-day">Report date</label>
          <DatePicker id="report-day" value={day} onChange={setDay} placeholder="DD/MM/YYYY" />
        </div>
        <div>
          <label htmlFor="export-day">Export date</label>
          <DatePicker id="export-day" format="yyyy-MM-dd" value={day} onChange={setDay} />
        </div>
        <div>
          <p id="report-period">Comparison period</p>
          <DateRangePicker aria-labelledby="report-period" variant="single-input" placeholder="DD/MM/YYYY – DD/MM/YYYY" defaultValue={{
          start: new Date(2024, 1, 1),
          end: reportDay
        }} />
        </div>
      </section>
    </DatesProvider>;
}`,...z.parameters?.docs?.source}}};P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`() => {
  const [zone, setZone] = useState('America/New_York');
  const [value, setValue] = useState('2026-11-01T01:30');
  const [choice, choose] = useState<number>();
  let matches: number[] | undefined;
  try {
    matches = resolveLocalMinute(value, zone);
  } catch {
    matches = undefined;
  }
  const instant = matches?.length === 1 ? matches[0] : choice;
  function edit(next: string) {
    setValue(next);
    choose(undefined);
  }
  return <section className="bg-card mx-auto max-w-lg space-y-4 rounded-xl border p-3 sm:p-6">
      <h2 className="text-lg font-semibold">跨時區排程</h2>
      <TimezoneSelect locale="zh-TW" value={zone} instant={instant ?? matches?.[0]} timezones={['America/New_York', 'Asia/Taipei', 'Europe/Paris']} onChange={next => {
      setZone(next);
      choose(undefined);
    }} />
      <label className="block">
        當地時間
        <input className="bg-background block w-full rounded-md border p-2" type="datetime-local" value={value} onChange={e => edit(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        {['2026-03-08T02:30', '2026-11-01T01:30'].map((v, i) => <Button key={v} variant="outline" onClick={() => {
        setZone('America/New_York');
        edit(v);
      }}>
            {i ? '紐約秋季重複時段' : '紐約春季跳時'}
          </Button>)}
      </div>
      {matches && matches.length > 1 && <fieldset>
          <legend>這個時間出現兩次，請選擇實際時刻</legend>
          {matches.map(ms => <label className="block py-2" key={ms}>
              <input type="radio" name="occurrence" checked={choice === ms} onChange={() => choose(ms)} />{' '}
              {new Date(ms).toISOString()}
            </label>)}
        </fieldset>}
      <p role="status">
        {!matches ? '請輸入有效時間及時區' : !matches.length ? '此時段不存在，請更換時間' : instant === undefined ? '尚未選擇時刻' : <span>
            台北時間 <TimezoneDisplay timeZone="Asia/Taipei" locale="zh-TW" instant={instant} />
          </span>}
      </p>
    </section>;
}`,...P.parameters?.docs?.source}}};Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`() => {
  const {
    rule,
    edit,
    rows,
    choices,
    choose,
    instants,
    dateTimeProps,
    timezoneProps
  } = useZonedSchedule({
    start: '2026-03-07T02:30',
    timeZone: 'America/New_York',
    frequency: 'daily',
    count: 4
  });
  return <section className="bg-card mx-auto max-w-xl space-y-4 rounded-xl border p-5">
      <h2 className="text-lg font-semibold">Recurring meeting</h2>
      <DateTimePicker aria-label="Local start" {...dateTimeProps} />
      <TimezoneSelect aria-label="Meeting time zone" {...timezoneProps} timezones={['America/New_York', 'Asia/Taipei', 'Europe/Paris']} />
      <div className="flex flex-wrap gap-2">
        {(['daily', 'weekly', 'monthly'] as const).map(frequency => <Button key={frequency} aria-pressed={rule.frequency === frequency} variant={rule.frequency === frequency ? 'primary' : 'outline'} onClick={() => edit({
        frequency
      })}>
            {frequency}
          </Button>)}
      </div>
      <p className="text-muted-foreground text-sm">
        Four local times · Monthly schedules skip months without that date.
      </p>
      <ol className="divide-y">
        {rows.map(r => <li key={r.local} className="space-y-1 py-2">
            <strong>{r.local.replace('T', ' ')}</strong>
            {r.status === 'gap' ? <p className="text-destructive">Time skipped. Change the start time.</p> : r.instants.map(ms => <label className="block text-sm" key={ms}>
                  {r.status === 'ambiguous' && <input type="radio" name={r.local} checked={choices[r.local] === ms} onChange={() => choose(r.local, ms)} />}{' '}
                  {new Date(ms).toISOString()}
                </label>)}
          </li>)}
      </ol>
      <output>
        {!rows.length ? 'Enter a valid time and zone.' : instants ? 'Schedule ready' : 'Resolve the time changes before saving.'}
      </output>
    </section>;
}`,...Y.parameters?.docs?.source}}};R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`() => <DatesProvider settings={{
  timeFormat: '24h'
}}>
    <CutoffTime />
  </DatesProvider>`,...R.parameters?.docs?.source}}};const st=["Schedule","ReportingPeriod","WorkingDays","Periods","Availability","TimeSlots","ShiftRange","Timezones","RegionalTimezones","CustomDateText","ZonedMinute","RecurringSchedule","PreciseTime"];export{k as Availability,z as CustomDateText,D as Periods,R as PreciseTime,Y as RecurringSchedule,M as RegionalTimezones,b as ReportingPeriod,v as Schedule,C as ShiftRange,S as TimeSlots,F as Timezones,N as WorkingDays,P as ZonedMinute,st as __namedExportsOrder,at as default};
