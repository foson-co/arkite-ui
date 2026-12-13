import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as n}from"./iframe-DctACU0w.js";import{u as k}from"./chunk-HP5VUFSK-BrYI8MLe.js";import{L as D,u as y,b as B}from"./LocaleProvider-DH0RxYug.js";import{t as g,u as M}from"./toast-api-BVxYaTPI.js";import{T as C,a as I}from"./Toast-tbgflRHG.js";import{S as N,u as P}from"./Sidebar-dd_PV9aq.js";import{T as R,u as L}from"./ThemeProvider-Da9NEXcN.js";import{u as H,a as A}from"./theme-scope-Du1xxXKd.js";import{V as E}from"./Stack-BLm8EJT5.js";import{S as O}from"./Stat-DuO8e3b5.js";import{T as W,f as V,a as F,b as j,c as T,d as G,e as d,g as _}from"./Table-D_BahyXC.js";import{B as z,a as q,b as J,c as K,d as Q}from"./Breadcrumb-DByEZWA6.js";import{B as l}from"./Button-B6F2axdk.js";import{I as U}from"./ToastContainer-7U2EYabo.js";import{D as X,a as Y,b as Z,f as $,g as ee,h as ae,i as oe,j as re,k as te}from"./DropdownMenu-a6jwLkJj.js";import{D as se,a as ne,b as le,c as ie}from"./Drawer-BAeDeuWo.js";import{P as ce,c as de,a as pe,b as ue}from"./Popover-DFEMITYA.js";import"./preload-helper-PPVm8Dsz.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./loader-circle-BKJFPFiu.js";import"./createLucideIcon-DD7P4Qyv.js";import"./info-BQ578g8T.js";import"./triangle-alert-CBncPY6H.js";import"./circle-alert-CBa_ngBZ.js";import"./x-B08VmkAG.js";import"./current-marker-CwWbu46D.js";import"./chevron-right-CT8TXDbO.js";import"./chevron-left-74Zq7npz.js";import"./create-theme-C9vquUDf.js";import"./spacing-DYhnN04V.js";import"./responsive-Bk6lvVUl.js";import"./minus-CjwxndxK.js";import"./trending-up-BMDtMLmK.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./ScrollFade-B6Hf_to3.js";import"./use-slot-styles-CVGEnyce.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./index-Dv_6tYfF.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./Combination-BpQl_C3t.js";import"./index-yCMPpL_J.js";import"./use-overlay-viewport-DUq5_fch.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./field-a11y-l0mwovqb.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./index-DbPw_wTa.js";const xa={title:"Layout/Composition",parameters:{layout:"padded"}},i="mx-auto max-w-lg space-y-4 rounded-xl border bg-card p-4 text-card-foreground";function me(){const{collapsed:a,setCollapsed:o}=P();return e.jsx(l,{variant:"outline","aria-label":"Toggle navigation","aria-expanded":!a,onClick:()=>o(!a),children:a?"+":"Collapse navigation"})}const p=()=>{const[a,o]=n.useState(!1),{mounted:r,collapseProps:s}=k({expanded:a,keepMounted:!0}),t=n.useId();return e.jsxs("div",{className:i,children:[e.jsx(N,{collapsible:!0,className:"h-auto max-w-full p-2",children:e.jsx(me,{})}),e.jsx(l,{variant:"outline","aria-controls":t,"aria-expanded":a,onClick:()=>o(!a),children:"Workspace details"}),r&&e.jsx("div",{id:t,...s,children:e.jsx("p",{className:"p-2",children:"Billing · 3 active members"})})]})};function he(){const[a,o]=n.useState(!1),[r,s]=n.useState(!1),{density:t}=L(),c=H(),v=A(),S=y(),f=B(),w=n.useId();return e.jsxs("div",{className:i,children:[e.jsx(l,{onClick:()=>o(!0),children:"Inspect settings"}),e.jsxs(se,{open:a,closeOnEscape:!r,onClose:()=>{s(!1),o(!1)},showCloseButton:!1,"aria-labelledby":w,children:[e.jsx(ne,{children:e.jsx("h2",{id:w,className:"font-semibold",children:"Workspace settings"})}),e.jsxs(le,{children:[e.jsxs("p",{children:["Locale · ",f]}),e.jsxs("p",{children:["Density · ",t]}),e.jsxs(ce,{open:r,onOpenChange:s,children:[e.jsx(de,{asChild:!0,children:e.jsx("p",{className:"my-3 text-sm",children:"Portal preview"})}),e.jsx(pe,{asChild:!0,children:e.jsx(l,{variant:"outline",children:"Explain density"})}),e.jsx(ue,{"aria-label":"Density preview",className:"max-w-[calc(100vw-2rem)]",children:e.jsxs("div",{...v,children:[c?"Inherited":"Default"," · ",v["data-density"]??t]})})]})]}),e.jsx(ie,{children:e.jsx(l,{onClick:()=>o(!1),children:S.drawer.close})})]})]})}const u=()=>e.jsx(R,{density:"compact",children:e.jsx(D,{locale:{dateLocale:"zh-TW",drawer:{close:"關閉"}},children:e.jsx(he,{})})}),m=()=>{const[a,o]=n.useState("Newest");return e.jsx("div",{className:i,children:e.jsxs(X,{children:[e.jsx(Y,{asChild:!0,children:e.jsxs(l,{variant:"outline",children:["Sort · ",a]})}),e.jsx(Z,{align:"start",children:e.jsxs($,{children:[e.jsx(ee,{children:"Date"}),e.jsx(ae,{children:e.jsx(oe,{children:e.jsx(re,{value:a,onValueChange:o,children:["Newest","Oldest"].map(r=>e.jsx(te,{value:r,children:r},r))})})})]})})]})})},h=()=>{const[a,o]=n.useState(!0),r=a?[["Active",18],["Archived",4]]:[["Active",18]],s=r.reduce((t,c)=>t+c[1],0);return e.jsxs(E,{className:i,children:[e.jsx(O,{label:"Projects",value:s}),e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:a,onChange:t=>o(t.target.checked)})," ","Include archived"]}),e.jsxs(W,{children:[e.jsx(V,{children:"Projects by status"}),e.jsx(F,{children:e.jsxs(j,{children:[e.jsx(T,{children:"Status"}),e.jsx(T,{children:"Count"})]})}),e.jsx(G,{children:r.map(([t,c])=>e.jsxs(j,{children:[e.jsx(d,{children:t}),e.jsx(d,{children:c})]},t))}),e.jsx(_,{children:e.jsxs(j,{children:[e.jsx(d,{children:"Total"}),e.jsx(d,{children:s})]})})]})]})},x=()=>{const[a,o]=n.useState(!1),r=M(s=>s.toasts.length);return e.jsxs("div",{className:i,children:[e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(l,{onClick:()=>o(!0),children:"Preview inline"}),e.jsx(l,{variant:"outline",onClick:()=>g.success("Export ready"),children:"Notify workspace"})]}),e.jsxs("p",{children:["Workspace notifications · ",r]}),a&&e.jsx(I,{id:"preview",title:"Local preview",duration:0,onClose:()=>o(!1)}),e.jsx(C,{})]})},b=()=>{const[a,o]=n.useState(!1),r=a?J:K,s=a?U:C;return e.jsxs("div",{className:i,children:[e.jsxs("label",{children:[e.jsx("input",{type:"checkbox",checked:a,onChange:t=>o(t.target.checked)})," ","Show deprecated API"]}),e.jsx("p",{className:"text-sm break-all",children:a?"BreadcrumbItemComponent + ImperativeToastContainer":"BreadcrumbItem + ToastContainer"}),e.jsx(z,{children:e.jsx(q,{children:e.jsx(r,{children:e.jsx(Q,{children:"Reports"})})})}),e.jsx(l,{onClick:()=>g.success("Report saved"),children:"Save report"}),e.jsx(s,{})]})};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`() => {
  const [expanded, setExpanded] = useState(false);
  const {
    mounted,
    collapseProps
  } = useCollapse({
    expanded,
    keepMounted: true
  });
  const id = useId();
  return <div className={panel}>
      <Sidebar collapsible className="h-auto max-w-full p-2">
        <Navigation />
      </Sidebar>
      <Button variant="outline" aria-controls={id} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        Workspace details
      </Button>
      {mounted && <div id={id} {...collapseProps}>
          <p className="p-2">Billing · 3 active members</p>
        </div>}
    </div>;
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`() => <ThemeProvider density="compact">
    <LocaleProvider locale={{
    dateLocale: 'zh-TW',
    drawer: {
      close: '關閉'
    }
  }}>
      <Preferences />
    </LocaleProvider>
  </ThemeProvider>`,...u.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`() => {
  const [sort, setSort] = useState('Newest');
  return <div className={panel}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Sort · {sort}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Date</DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                  {['Newest', 'Oldest'].map(value => <DropdownMenuRadioItem key={value} value={value}>
                      {value}
                    </DropdownMenuRadioItem>)}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>;
}`,...m.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`() => {
  const [include, setInclude] = useState(true);
  const rows = include ? [['Active', 18], ['Archived', 4]] as const : [['Active', 18]] as const;
  const total = rows.reduce((n, row) => n + row[1], 0);
  return <VStack className={panel}>
      <Stat label="Projects" value={total} />
      <label>
        <input type="checkbox" checked={include} onChange={e => setInclude(e.target.checked)} />{' '}
        Include archived
      </label>
      <Table>
        <TableCaption>Projects by status</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Status</TableHead>
            <TableHead>Count</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([label, count]) => <TableRow key={label}>
              <TableCell>{label}</TableCell>
              <TableCell>{count}</TableCell>
            </TableRow>)}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell>{total}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </VStack>;
}`,...h.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`() => {
  const [local, setLocal] = useState(false);
  const count = useToastStore(state => state.toasts.length);
  return <div className={panel}>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setLocal(true)}>Preview inline</Button>
        <Button variant="outline" onClick={() => toast.success('Export ready')}>
          Notify workspace
        </Button>
      </div>
      <p>Workspace notifications · {count}</p>
      {local && <Toast id="preview" title="Local preview" duration={0} onClose={() => setLocal(false)} />}
      <ToastContainer />
    </div>;
}`,...x.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`() => {
  const [legacy, setLegacy] = useState(false);
  const Item = legacy ? BreadcrumbItemComponent : BreadcrumbItem;
  const Host = legacy ? ImperativeToastContainer : ToastContainer;
  return <div className={panel}>
      <label>
        <input type="checkbox" checked={legacy} onChange={e => setLegacy(e.target.checked)} />{' '}
        Show deprecated API
      </label>
      <p className="text-sm break-all">
        {legacy ? 'BreadcrumbItemComponent + ImperativeToastContainer' : 'BreadcrumbItem + ToastContainer'}
      </p>
      <BreadcrumbRoot>
        <BreadcrumbList>
          <Item>
            <BreadcrumbPage>Reports</BreadcrumbPage>
          </Item>
        </BreadcrumbList>
      </BreadcrumbRoot>
      <Button onClick={() => toast.success('Report saved')}>Save report</Button>
      <Host />
    </div>;
}`,...b.parameters?.docs?.source}}};const ba=["NavigationRail","ScopedDrawer","SortingMenu","ActivityTotals","ToastOwnership","Migration"];export{h as ActivityTotals,b as Migration,p as NavigationRail,u as ScopedDrawer,m as SortingMenu,x as ToastOwnership,ba as __namedExportsOrder,xa as default};
