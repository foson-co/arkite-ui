import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as o}from"./iframe-DctACU0w.js";import{u as R}from"./chunk-TH2R4CN3-Coh-LXQV.js";import{M as C}from"./proxy-De4KiZg3.js";import{F as A,R as B,C as O,S as M,T as E,A as T}from"./component-SxfcfKa9.js";import{B as c}from"./Button-B6F2axdk.js";import{A as P}from"./AnimatedList-BB-HSId3.js";import{A as N}from"./AnimatedPage-CHSKF_zz.js";import"./preload-helper-PPVm8Dsz.js";import"./focus-CTs3iFPq.js";import"./createLucideIcon-DD7P4Qyv.js";import"./arrow-up-BH6b3ABV.js";import"./chunk-HP5VUFSK-BrYI8MLe.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./chunk-V47574VX-Bq9XUAil.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";import"./use-has-mounted-Bq1yuX_A.js";const{expect:x,userEvent:k,within:L}=__STORYBOOK_MODULE_TEST__,oe={title:"Extensions/Motion/Playground"},I=["fade","scale","pop","fade-up","slide-up","slide-down","slide-left","slide-right"],y="bg-card text-card-foreground rounded-xl border p-5 shadow-sm",j="flex flex-wrap items-center gap-3",v=()=>{const[t,r]=o.useState("fade-up"),[a,i]=o.useState(!1),[n,s]=o.useState(!1),l=R(),[w,m]=o.useState("Closed");return e.jsxs("div",{className:"mx-auto max-w-xl space-y-4 p-6",children:[e.jsxs("div",{className:j,children:[e.jsxs("label",{children:["Effect"," ",e.jsx("select",{className:"bg-background rounded border p-2",value:t,onChange:d=>r(d.target.value),children:I.map(d=>e.jsx("option",{children:d},d))})]}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:n,onChange:d=>s(d.target.checked)})," ","Instant"]}),e.jsx(c,{"aria-expanded":a,onClick:()=>i(!a),children:"Toggle summary"})]}),e.jsxs("p",{className:"text-muted-foreground text-sm",children:[l?"Reduced motion":"System default"," · ",e.jsx("span",{role:"status",children:w})]}),e.jsx("div",{className:"bg-muted relative h-48 overflow-hidden rounded-xl",children:e.jsx(E,{mounted:a,transition:t,duration:n?0:300,exitDuration:n?0:200,onEnter:()=>m("Opening"),onEntered:()=>m("Open"),onExit:()=>m("Closing"),onExited:()=>m("Closed"),children:d=>e.jsxs("div",{style:d,className:y+" absolute inset-x-6 top-6",children:[e.jsx("strong",{children:"Weekly summary"}),e.jsx("p",{children:"18 orders are ready for review."})]})})})]})},h=()=>{const[t,r]=o.useState(0),[a,i]=o.useState(null),[n,s]=o.useState(null),[l,w]=o.useState(!1);return e.jsxs("div",{className:"mx-auto max-w-xl space-y-4 p-6",children:[e.jsxs("div",{ref:i,className:"bg-muted relative inline-flex gap-1 rounded-lg p-1",children:[e.jsx(A,{parent:a,target:n,className:"bg-background rounded-md shadow-sm"}),["Week","Month","Quarter"].map((m,d)=>e.jsx("button",{className:"relative rounded-md px-4 py-2 text-sm",type:"button",ref:t===d?s:void 0,"aria-pressed":t===d,onClick:()=>r(d),children:m},m))]}),e.jsxs("div",{className:y+" space-y-4",children:[e.jsx("p",{className:"text-muted-foreground text-sm",children:"Confirmed revenue"}),e.jsx(B,{className:"block text-3xl font-semibold",prefix:"NT$ ",thousandSeparator:",",value:[24680,128650,468920][t]}),e.jsx(c,{variant:"outline","aria-expanded":l,"aria-controls":"breakdown",onClick:()=>w(!l),children:"Breakdown"}),e.jsx(O,{id:"breakdown",expanded:l,keepMounted:!0,children:e.jsx("div",{className:"bg-muted rounded-lg p-4",children:"Online 68% · In store 32%"})}),e.jsx(M,{maxHeight:48,showLabel:"Show more",hideLabel:"Show less",children:e.jsxs("div",{className:"leading-6",children:["Confirmed orders include paid invoices.",e.jsx("br",{}),"Refunds are applied on the settlement date.",e.jsx("br",{}),"Pending transfers will appear after clearing.",e.jsx("br",{}),"The dashboard refreshes every hour."]})})]})]})},K={up:t=>"Move "+t+" up",down:t=>"Move "+t+" down",moved:(t,r,a)=>t+" moved to "+r+" of "+a},S=t=>t,u=()=>{const[t,r]=o.useState(["Revenue","Orders","Retention"]),[a,i]=o.useState(!1),n=t.includes("Refunds");return e.jsxs("div",{className:"mx-auto max-w-xl space-y-4 p-6",children:[e.jsxs("div",{className:j,children:[e.jsx(c,{variant:"outline",onClick:()=>r(n?t.filter(s=>s!=="Refunds"):[...t,"Refunds"]),children:n?"Remove refunds":"Add refunds"}),e.jsx(c,{onClick:()=>i(!a),children:a?"Edit order":"Preview report"})]}),e.jsx(N,{pageKey:a?"preview":"edit",className:y,children:a?e.jsxs(e.Fragment,{children:[e.jsx("h2",{className:"mb-3 font-semibold",children:"Report sections"}),e.jsx(P,{items:t,getKey:S,className:"space-y-3 md:space-y-2",children:s=>e.jsx("div",{className:"bg-muted rounded p-3",children:s})})]}):e.jsxs(e.Fragment,{children:[e.jsx("h2",{className:"font-semibold",children:"Arrange sections"}),e.jsx("p",{className:"text-muted-foreground mb-3 text-sm",children:"Drag a handle or use the arrow buttons. Press Home or End on a button to move to either end."}),e.jsx(T,{items:t,getKey:S,onReorder:r,labels:K,className:"divide-y",children:s=>s})]})})]})},p=u.bind({});p.play=async({canvasElement:t})=>{const r=L(t),a=r.getByRole("button",{name:"Move Revenue down"});a.focus(),await k.keyboard("{Enter}"),await x(r.getByRole("status")).toHaveTextContent("Revenue moved to 2 of 3"),await x(a).toHaveFocus(),await k.keyboard(" "),await x(a).toHaveAttribute("aria-disabled","true"),await x(r.getByRole("status")).toHaveTextContent("Revenue moved to 3 of 3")};const g=()=>{const t=["Overview","Activity","Settings"],[r,a]=o.useState(0),i=n=>a(s=>Math.max(0,Math.min(t.length-1,s+n)));return e.jsxs("section",{className:"mx-auto max-w-lg space-y-4 overflow-hidden rounded-xl border p-4",children:[e.jsx("p",{className:"text-muted-foreground text-sm",children:"Swipe horizontally or use the navigation buttons."}),e.jsx(N,{pageKey:r,transitionPreset:"slide",onSwipe:n=>i(n==="left"?1:-1),children:e.jsx("div",{className:"bg-muted grid min-h-48 place-items-center rounded-lg text-xl font-semibold select-none",children:t[r]})}),e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx(c,{variant:"outline",disabled:!r,onClick:()=>i(-1),children:"Previous"}),e.jsxs("output",{children:[r+1," / ",t.length]}),e.jsx(c,{disabled:r===t.length-1,onClick:()=>i(1),children:"Next"})]})]})},b=()=>{const[t,r]=o.useState(!1),[a,i]=o.useState(!1),n=Array.from({length:100},(s,l)=>a?100-l:l+1);return e.jsxs("div",{className:"mx-auto max-w-md space-y-3",children:[e.jsxs("label",{className:"block",children:[e.jsx("input",{type:"checkbox",checked:t,onChange:s=>r(s.target.checked)})," ","Animate row positions"]}),e.jsx(c,{onClick:()=>i(s=>!s),children:"Reverse rows"}),e.jsx("div",{role:"region","aria-label":"Records",tabIndex:0,className:"max-h-80 overflow-auto",children:e.jsx(P,{animateLayout:t,items:n,getKey:s=>s,className:"divide-y",children:s=>e.jsxs("div",{className:"py-2",children:["Record ",s]})})})]})},f=()=>{const[t,r]=o.useState(!1),[a,i]=o.useState(0),n=R();return e.jsxs("div",{className:"mx-auto max-w-lg space-y-4 p-4",children:[e.jsxs("div",{className:j,children:[e.jsx(c,{onClick:()=>i(s=>s+1),children:"Next report"}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:t,onChange:s=>r(s.target.checked)})," ","Reduce motion"]})]}),e.jsx("p",{role:"status",children:n?"Device reduction":t?"App reduction":"Full motion"}),e.jsx(C,{reduceMotion:t,children:e.jsxs(N,{className:y,pageKey:a,transitionPreset:"slide",motionOptions:{duration:1200},children:[e.jsxs("h2",{children:["Report ",a+1]}),e.jsxs("label",{children:["Private draft",e.jsx("input",{className:"mt-2 block w-full rounded border p-2"})]})]})})]})};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`() => {
  const [preset, setPreset] = useState<TransitionPreset>('fade-up');
  const [opened, setOpened] = useState(false);
  const [instant, setInstant] = useState(false);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState('Closed');
  return <div className="mx-auto max-w-xl space-y-4 p-6">
      <div className={row}>
        <label>
          Effect{' '}
          <select className="bg-background rounded border p-2" value={preset} onChange={e => setPreset(e.target.value as TransitionPreset)}>
            {presets.map(p => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={instant} onChange={e => setInstant(e.target.checked)} />{' '}
          Instant
        </label>
        <Button aria-expanded={opened} onClick={() => setOpened(!opened)}>
          Toggle summary
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        {reduced ? 'Reduced motion' : 'System default'} · <span role="status">{phase}</span>
      </p>
      <div className="bg-muted relative h-48 overflow-hidden rounded-xl">
        <Transition mounted={opened} transition={preset} duration={instant ? 0 : 300} exitDuration={instant ? 0 : 200} onEnter={() => setPhase('Opening')} onEntered={() => setPhase('Open')} onExit={() => setPhase('Closing')} onExited={() => setPhase('Closed')}>
          {style => <div style={style} className={card + ' absolute inset-x-6 top-6'}>
              <strong>Weekly summary</strong>
              <p>18 orders are ready for review.</p>
            </div>}
        </Transition>
      </div>
    </div>;
}`,...v.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`() => {
  const [period, setPeriod] = useState(0);
  const [parent, setParent] = useState<HTMLDivElement | null>(null);
  const [target, setTarget] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  return <div className="mx-auto max-w-xl space-y-4 p-6">
      <div ref={setParent} className="bg-muted relative inline-flex gap-1 rounded-lg p-1">
        <FloatingIndicator parent={parent} target={target} className="bg-background rounded-md shadow-sm" />
        {['Week', 'Month', 'Quarter'].map((name, i) => <button className="relative rounded-md px-4 py-2 text-sm" key={name} type="button" ref={period === i ? setTarget : undefined} aria-pressed={period === i} onClick={() => setPeriod(i)}>
            {name}
          </button>)}
      </div>
      <div className={card + ' space-y-4'}>
        <p className="text-muted-foreground text-sm">Confirmed revenue</p>
        <RollingNumber className="block text-3xl font-semibold" prefix="NT$ " thousandSeparator="," value={[24680, 128650, 468920][period]} />
        <Button variant="outline" aria-expanded={open} aria-controls="breakdown" onClick={() => setOpen(!open)}>
          Breakdown
        </Button>
        <Collapse id="breakdown" expanded={open} keepMounted>
          <div className="bg-muted rounded-lg p-4">Online 68% · In store 32%</div>
        </Collapse>
        <Spoiler maxHeight={48} showLabel="Show more" hideLabel="Show less">
          <div className="leading-6">
            Confirmed orders include paid invoices.
            <br />
            Refunds are applied on the settlement date.
            <br />
            Pending transfers will appear after clearing.
            <br />
            The dashboard refreshes every hour.
          </div>
        </Spoiler>
      </div>
    </div>;
}`,...h.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`() => {
  const [items, setItems] = useState(['Revenue', 'Orders', 'Retention']);
  const [preview, setPreview] = useState(false);
  const extra = items.includes('Refunds');
  return <div className="mx-auto max-w-xl space-y-4 p-6">
      <div className={row}>
        <Button variant="outline" onClick={() => setItems(extra ? items.filter(x => x !== 'Refunds') : [...items, 'Refunds'])}>
          {extra ? 'Remove refunds' : 'Add refunds'}
        </Button>
        <Button onClick={() => setPreview(!preview)}>
          {preview ? 'Edit order' : 'Preview report'}
        </Button>
      </div>
      <AnimatedPage pageKey={preview ? 'preview' : 'edit'} className={card}>
        {preview ? <>
            <h2 className="mb-3 font-semibold">Report sections</h2>
            <AnimatedList items={items} getKey={keyOf} className="space-y-3 md:space-y-2">
              {name => <div className="bg-muted rounded p-3">{name}</div>}
            </AnimatedList>
          </> : <>
            <h2 className="font-semibold">Arrange sections</h2>
            <p className="text-muted-foreground mb-3 text-sm">
              Drag a handle or use the arrow buttons. Press Home or End on a button to move to
              either end.
            </p>
            <AnimatedReorder items={items} getKey={keyOf} onReorder={setItems} labels={labels} className="divide-y">
              {name => name}
            </AnimatedReorder>
          </>}
      </AnimatedPage>
    </div>;
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`() => {
  const [items, setItems] = useState(['Revenue', 'Orders', 'Retention']);
  const [preview, setPreview] = useState(false);
  const extra = items.includes('Refunds');
  return <div className="mx-auto max-w-xl space-y-4 p-6">
      <div className={row}>
        <Button variant="outline" onClick={() => setItems(extra ? items.filter(x => x !== 'Refunds') : [...items, 'Refunds'])}>
          {extra ? 'Remove refunds' : 'Add refunds'}
        </Button>
        <Button onClick={() => setPreview(!preview)}>
          {preview ? 'Edit order' : 'Preview report'}
        </Button>
      </div>
      <AnimatedPage pageKey={preview ? 'preview' : 'edit'} className={card}>
        {preview ? <>
            <h2 className="mb-3 font-semibold">Report sections</h2>
            <AnimatedList items={items} getKey={keyOf} className="space-y-3 md:space-y-2">
              {name => <div className="bg-muted rounded p-3">{name}</div>}
            </AnimatedList>
          </> : <>
            <h2 className="font-semibold">Arrange sections</h2>
            <p className="text-muted-foreground mb-3 text-sm">
              Drag a handle or use the arrow buttons. Press Home or End on a button to move to
              either end.
            </p>
            <AnimatedReorder items={items} getKey={keyOf} onReorder={setItems} labels={labels} className="divide-y">
              {name => name}
            </AnimatedReorder>
          </>}
      </AnimatedPage>
    </div>;
}`,...p.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`() => {
  const pages = ['Overview', 'Activity', 'Settings'];
  const [index, set] = useState(0);
  const move = (delta: number) => set(i => Math.max(0, Math.min(pages.length - 1, i + delta)));
  return <section className="mx-auto max-w-lg space-y-4 overflow-hidden rounded-xl border p-4">
      <p className="text-muted-foreground text-sm">
        Swipe horizontally or use the navigation buttons.
      </p>
      <AnimatedPage pageKey={index} transitionPreset="slide" onSwipe={direction => move(direction === 'left' ? 1 : -1)}>
        <div className="bg-muted grid min-h-48 place-items-center rounded-lg text-xl font-semibold select-none">
          {pages[index]}
        </div>
      </AnimatedPage>
      <div className="flex items-center justify-between">
        <Button variant="outline" disabled={!index} onClick={() => move(-1)}>
          Previous
        </Button>
        <output>
          {index + 1} / {pages.length}
        </output>
        <Button disabled={index === pages.length - 1} onClick={() => move(1)}>
          Next
        </Button>
      </div>
    </section>;
}`,...g.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => {
  const [measure, setMeasure] = useState(false);
  const [reverse, setReverse] = useState(false);
  const items = Array.from({
    length: 100
  }, (_, i) => reverse ? 100 - i : i + 1);
  return <div className="mx-auto max-w-md space-y-3">
      <label className="block">
        <input type="checkbox" checked={measure} onChange={e => setMeasure(e.target.checked)} />{' '}
        Animate row positions
      </label>
      <Button onClick={() => setReverse(v => !v)}>Reverse rows</Button>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable text needs a keyboard target. */}
      <div role="region" aria-label="Records" tabIndex={0} className="max-h-80 overflow-auto">
        <AnimatedList animateLayout={measure} items={items} getKey={n => n} className="divide-y">
          {n => <div className="py-2">Record {n}</div>}
        </AnimatedList>
      </div>
    </div>;
}`,...b.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`() => {
  const [reduce, setReduce] = useState(false);
  const [page, setPage] = useState(0);
  const system = useReducedMotion();
  return <div className="mx-auto max-w-lg space-y-4 p-4">
      <div className={row}>
        <Button onClick={() => setPage(n => n + 1)}>Next report</Button>
        <label>
          <input type="checkbox" checked={reduce} onChange={e => setReduce(e.target.checked)} />{' '}
          Reduce motion
        </label>
      </div>
      <p role="status">{system ? 'Device reduction' : reduce ? 'App reduction' : 'Full motion'}</p>
      <MotionProvider reduceMotion={reduce}>
        <AnimatedPage className={card} pageKey={page} transitionPreset="slide" motionOptions={{
        duration: 1200
      }}>
          <h2>Report {page + 1}</h2>
          <label>
            Private draft
            <input className="mt-2 block w-full rounded border p-2" />
          </label>
        </AnimatedPage>
      </MotionProvider>
    </div>;
}`,...f.parameters?.docs?.source}}};const ie=["Presence","Dashboard","Workflow","KeyboardSorting","SwipePages","DenseList","LivePreference"];export{h as Dashboard,b as DenseList,p as KeyboardSorting,f as LivePreference,v as Presence,g as SwipePages,u as Workflow,ie as __namedExportsOrder,oe as default};
