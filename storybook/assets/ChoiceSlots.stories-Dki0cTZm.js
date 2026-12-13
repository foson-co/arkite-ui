import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as a}from"./iframe-DctACU0w.js";import{T as f}from"./ThemeProvider-Da9NEXcN.js";import{V as v}from"./ViewToggle-f834SJTC.js";import{T as x}from"./Toggle-BYqJqilW.js";import{R as w}from"./Radio-CBU7QjHj.js";import{C as y}from"./Checkbox-ByxKz9mS.js";import{B as S}from"./Button-B6F2axdk.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./create-theme-C9vquUDf.js";import"./choice-navigation-CmoPy2p4.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./createLucideIcon-DD7P4Qyv.js";import"./field-a11y-l0mwovqb.js";import"./check-02WLFxo5.js";import"./use-slot-styles-CVGEnyce.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const L={title:"Foundation/Slot Styling",parameters:{layout:"padded"}},o={root:"rounded-lg border p-3",label:"font-semibold",description:"text-sm"},N=[{value:"daily",label:"每日摘要"},{value:"weekly",label:"每週摘要"}];function r(){const d=a.useId(),[i,m]=a.useState("card"),[t,p]=a.useState(!0),[l,u]=a.useState(!1),[g,n]=a.useState(!1),[h,b]=a.useState(!1),c=h&&t&&!l;return e.jsx(f,{className:"mx-auto max-w-lg",children:e.jsxs("form",{className:"grid min-w-0 gap-5",onChange:()=>n(!1),onSubmit:s=>{s.preventDefault(),b(!0),n(!t||l)},children:[e.jsxs("header",{className:"flex flex-wrap items-center justify-between gap-3",children:[e.jsx("h1",{className:"text-xl font-semibold",children:"報表偏好設定"}),e.jsx(v,{"aria-label":"寄送頻率檢視",value:i,onChange:m,classNames:{root:"rounded-xl",option:"rounded-lg"},styles:{option:{minWidth:44,minHeight:44},root:{height:"auto"}}})]}),e.jsx(x,{label:"訂閱摘要",description:"定期寄送最新報表",checked:t,onChange:s=>p(s.target.checked),classNames:o,styles:{control:{borderRadius:8},indicator:{borderRadius:6}}}),e.jsxs("fieldset",{disabled:!t,className:"grid min-w-0 gap-4",children:[e.jsx("legend",{id:d,className:"mb-2 font-semibold",children:"寄送頻率"}),e.jsx(w,{"aria-labelledby":d,disabled:!t,name:"frequency",defaultValue:"daily",options:N,classNames:{root:i==="card"?"gap-2":"gap-0 divide-y rounded-lg border"},optionStyles:{classNames:{...o,root:i==="card"?o.root+" has-[:checked]:border-primary":"p-3"}}}),e.jsx(y,{label:"確認使用公司信箱",description:"報表包含內部資料",disabled:!t,checked:l,onChange:s=>u(s.target.checked),error:c,errorMessage:c?"請先確認收件信箱":void 0,classNames:{...o,error:"font-semibold"},styles:{control:{borderRadius:5}}})]}),e.jsx(S,{type:"submit",children:"儲存偏好"}),e.jsx("output",{children:g?"已儲存本次示範設定":""})]})})}r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`function ReportPreferences() {
  const legend = useId();
  const [view, setView] = useState<'table' | 'card'>('card');
  const [active, setActive] = useState(true);
  const [email, setEmail] = useState(false);
  const [saved, setSaved] = useState(false);
  const [attempted, attempt] = useState(false);
  const invalid = attempted && active && !email;
  return <ThemeProvider className="mx-auto max-w-lg">
      <form className="grid min-w-0 gap-5" onChange={() => setSaved(false)} onSubmit={event => {
      event.preventDefault();
      attempt(true);
      setSaved(!active || email);
    }}>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold">報表偏好設定</h1>
          <ViewToggle aria-label="寄送頻率檢視" value={view} onChange={setView} classNames={{
          root: 'rounded-xl',
          option: 'rounded-lg'
        }} styles={{
          option: {
            minWidth: 44,
            minHeight: 44
          },
          root: {
            height: 'auto'
          }
        }} />
        </header>
        <Switch label="訂閱摘要" description="定期寄送最新報表" checked={active} onChange={e => setActive(e.target.checked)} classNames={row} styles={{
        control: {
          borderRadius: 8
        },
        indicator: {
          borderRadius: 6
        }
      }} />
        <fieldset disabled={!active} className="grid min-w-0 gap-4">
          <legend id={legend} className="mb-2 font-semibold">
            寄送頻率
          </legend>
          <RadioGroup aria-labelledby={legend} disabled={!active} name="frequency" defaultValue="daily" options={options} classNames={{
          root: view === 'card' ? 'gap-2' : 'gap-0 divide-y rounded-lg border'
        }} optionStyles={{
          classNames: {
            ...row,
            root: view === 'card' ? row.root + ' has-[:checked]:border-primary' : 'p-3'
          }
        }} />
          <Checkbox label="確認使用公司信箱" description="報表包含內部資料" disabled={!active} checked={email} onChange={e => setEmail(e.target.checked)} error={invalid} errorMessage={invalid ? '請先確認收件信箱' : undefined} classNames={{
          ...row,
          error: 'font-semibold'
        }} styles={{
          control: {
            borderRadius: 5
          }
        }} />
        </fieldset>
        <Button type="submit">儲存偏好</Button>
        <output>{saved ? '已儲存本次示範設定' : ''}</output>
      </form>
    </ThemeProvider>;
}`,...r.parameters?.docs?.source}}};const Q=["ReportPreferences"];export{r as ReportPreferences,Q as __namedExportsOrder,L as default};
