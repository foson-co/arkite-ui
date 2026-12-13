import{j as n}from"./jsx-runtime-DSKd13jk.js";import{r as o}from"./iframe-DctACU0w.js";import{u as H}from"./chunk-QCDCJZZ4-C8Kdf157.js";import{u as L}from"./chunk-6DFJYOEL-DI-QRI43.js";import{u as D}from"./chunk-WJJGPMRB-CpIVqRWh.js";import{u as I}from"./chunk-V47574VX-Bq9XUAil.js";import{u as S,a as O}from"./chunk-I2Q26RQ2-DC6Qose9.js";import{u as W}from"./chunk-WDWQKW4Y-VqbyLuNo.js";import{u as N}from"./chunk-LKZDIHNF-BWEZgMO2.js";import{u as _}from"./chunk-EKHLX6KH-BDTT3eyy.js";import{u as P}from"./chunk-2WL6PED4-DwTdhkWR.js";import{u as M}from"./chunk-H3I2CDXJ-CvbmC0Fp.js";import{B as d}from"./Button-B6F2axdk.js";import{C as A}from"./Card-DMTaMAkY.js";import{S as G}from"./SearchInput-DUlwQnIv.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-tJfgV-eJ.js";import"./field-a11y-l0mwovqb.js";import"./use-form-reset-BeXFcDU7.js";import"./search-B-fKVmGl.js";import"./createLucideIcon-DD7P4Qyv.js";import"./loader-circle-BKJFPFiu.js";import"./x-B08VmkAG.js";function F(e){const[t,a]=o.useState([0,0]);return o.useEffect(()=>{let r;const s=()=>{r=void 0;const c=e==="scroll"?window.scrollX:window.innerWidth,u=e==="scroll"?window.scrollY:window.innerHeight;a(m=>m[0]===c&&m[1]===u?m:[c,u])},i=()=>{r===void 0&&(r=window.requestAnimationFrame(s))};return s(),window.addEventListener(e,i,{passive:!0}),()=>{window.removeEventListener(e,i),r!==void 0&&window.cancelAnimationFrame(r)}},[e]),t}function q(){const[e,t]=F("resize");return{width:e,height:t}}function z(){const[e,t]=F("scroll");return{x:e,y:t}}var V=typeof window>"u"?o.useEffect:o.useLayoutEffect;function J(e,t=300,{trailing:a=!1}={}){const r=o.useRef(e);V(()=>{r.current=e},[e]);const s=o.useMemo(()=>{let i,c;const u=()=>{clearTimeout(i),i=void 0,c=void 0},m=(...f)=>{if(i!==void 0){a&&(c=f);return}t>0&&(i=setTimeout(()=>{const x=c;i=void 0,c=void 0,x&&m(...x)},t)),r.current(...f)};return Object.assign(m,{cancel:u})},[t,a]);return V(()=>s.cancel,[s]),s}function U(){const e=o.useRef(void 0),[t,a]=o.useState(!1);return{ref:o.useCallback(s=>{if(e.current?.(),e.current=void 0,a(!!(s&&s.contains(s.ownerDocument.activeElement))),!s)return;const i=()=>a(!0),c=u=>{const m=u.relatedTarget;m instanceof(s.ownerDocument.defaultView?.Node??Node)&&s.contains(m)||a(!1)};s.addEventListener("focusin",i),s.addEventListener("focusout",c),e.current=()=>{s.removeEventListener("focusin",i),s.removeEventListener("focusout",c)}},[]),focused:t}}function Y({root:e=null,rootMargin:t="0px",threshold:a=0,fallback:r=!1}={}){const[s,i]=o.useState(null),[c,u]=o.useState(!1),m=o.useCallback(f=>{i(f),u(!1)},[]);return o.useEffect(()=>{if(!s)return;if(typeof IntersectionObserver>"u"){u(r);return}let f=!0;const x=new IntersectionObserver(T=>{const C=T[T.length-1];f&&C&&u(C.isIntersecting&&C.intersectionRatio>=a)},{root:e,rootMargin:t,threshold:a});return x.observe(s),()=>{f=!1,x.disconnect()}},[s,e,t,a,r]),{ref:m,inViewport:c}}function K(e,t=300){const[a,r]=o.useState(()=>e);return o.useEffect(()=>{if(Object.is(e,a))return;const s=setTimeout(()=>r(()=>e),t);return()=>clearTimeout(s)},[e,t,a]),a}const{expect:p,userEvent:l,waitFor:v,within:w}=__STORYBOOK_MODULE_TEST__,De={title:"Hooks/Interactions",parameters:{layout:"padded"}};function Q(){const e=S(),t=o.useRef(null),a=o.useRef(null),r=o.useId();return M(t,e.close,{enabled:e.opened}),O("Escape",()=>{t.current?.contains(document.activeElement)&&a.current?.focus(),e.close()},{enabled:e.opened}),n.jsxs("div",{className:"max-w-lg space-y-4",children:[n.jsxs("div",{ref:t,className:"space-y-3",children:[n.jsx(d,{ref:a,type:"button",variant:"outline","aria-expanded":e.opened,"aria-controls":e.opened?r:void 0,onClick:e.toggle,children:"Search tips"}),e.opened&&n.jsx(A,{id:r,children:n.jsx("p",{className:"text-sm",children:"Search by name or project ID. Enclose an exact phrase in quotes."})})]}),n.jsx("p",{className:"text-muted-foreground text-sm",children:"Press Escape or click here to dismiss the tips."})]})}const g={render:()=>n.jsx(Q,{}),play:async({canvasElement:e})=>{const t=w(e),a=t.getByRole("button",{name:"Search tips"});await l.click(a),await l.click(t.getByText(/Search by name/)),await p(a).toHaveAttribute("aria-expanded","true"),await l.click(t.getByText(/Press Escape/)),await p(a).toHaveAttribute("aria-expanded","false"),await l.click(a),await l.keyboard("{Escape}"),await v(()=>p(a).toHaveAttribute("aria-expanded","false"))}};function X(){const[e,t]=o.useState(""),a=K(e.trim()),r=["Atlas","Beacon","Orion"].filter(s=>s.toLowerCase().includes(a.toLowerCase()));return n.jsxs("div",{className:"max-w-lg space-y-3",children:[n.jsx(G,{"aria-label":"Filter projects",placeholder:"Filter projects",value:e,onChange:s=>t(s.target.value)}),n.jsx("p",{className:"text-sm",role:"status",children:r.join(", ")||"No matches"}),n.jsx("p",{className:"text-muted-foreground text-sm",children:"Results update 300 ms after typing stops."})]})}const h={render:()=>n.jsx(X,{}),play:async({canvasElement:e})=>{const t=w(e);await l.type(t.getByRole("searchbox"),"bea"),await t.findByText("Beacon")}};function Z(){const{ref:e,width:t,height:a}=W(),r=_("(min-width: 768px)"),s=S();return n.jsxs("div",{className:"space-y-4",children:[n.jsx(d,{type:"button",variant:"outline",onClick:s.toggle,children:s.opened?"Expand panel":"Narrow panel"}),n.jsx("div",{ref:e,className:s.opened?"w-1/2":"w-full",children:n.jsxs(A,{children:[n.jsx("p",{className:"text-sm font-medium",children:"Panel size"}),n.jsxs("p",{className:"text-lg tabular-nums",children:[Math.round(t)," × ",Math.round(a)," px"]}),n.jsxs("p",{className:"text-muted-foreground text-sm",children:[r?"Wide":"Narrow"," viewport"]})]})})]})}const b={render:()=>n.jsx(Z,{}),play:async({canvasElement:e})=>{const t=w(e),a=()=>parseInt(t.getByText(/× .*px/).textContent??"",10);await v(()=>p(a()).toBeGreaterThan(0));const r=a();await l.click(t.getByRole("button",{name:"Narrow panel"})),await v(()=>p(a()).toBeLessThan(r))}};function $(){const{copy:e,copied:t,error:a}=H();return n.jsxs("div",{className:"space-y-2",children:[n.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[n.jsx("code",{className:"text-sm",children:"PROJECT-104"}),n.jsx(d,{type:"button",variant:"outline",onClick:()=>{e("PROJECT-104")},children:"Copy reference"})]}),n.jsx("p",{className:"text-muted-foreground text-sm",role:"status",children:a?"Select the reference and copy it manually.":t?"Copied":"Clipboard access may require permission."})]})}const y={render:()=>n.jsx($,{})};function ee(){const e=o.useRef(null),t=o.useRef(null),a=P(e,t),[r,s]=I({defaultValue:1}),i=L({totalPages:12,currentPage:r,onPageChange:s});return n.jsxs("form",{className:"flex flex-wrap items-center gap-3",onSubmit:c=>{c.preventDefault(),e.current&&i.setPage(e.current.valueAsNumber),t.current?.select()},children:[n.jsxs("label",{children:["Go to page ",n.jsx("input",{ref:a,type:"number",min:1,max:12,defaultValue:6})]}),n.jsx(d,{type:"submit",children:"Go"}),n.jsx(d,{type:"button",disabled:!i.canPrevious,onClick:i.previous,children:"Previous"}),n.jsxs("output",{children:["Page ",r," of ",i.totalPages]}),n.jsx(d,{type:"button",disabled:!i.canNext,onClick:i.next,children:"Next"})]})}const R={render:()=>n.jsx(ee,{}),play:async({canvasElement:e})=>{const t=w(e);await l.click(t.getByRole("button",{name:"Go"})),await p(t.getByText("Page 6 of 12")).toBeVisible(),await l.click(t.getByRole("button",{name:"Next"})),await p(t.getByText("Page 7 of 12")).toBeVisible()}};function te(){const e=o.useRef(null),t=S(),a=U();return N(t.opened,e),n.jsxs("div",{className:"space-y-3",children:[n.jsx(d,{ref:e,"aria-expanded":t.opened,onClick:t.toggle,children:"Edit label"}),t.opened&&n.jsxs("div",{ref:a.ref,className:"flex items-center gap-3",children:[n.jsxs("label",{children:["Label ",n.jsx("input",{className:"border-input rounded border p-2",defaultValue:"Revenue"})]}),n.jsx(d,{onClick:t.close,children:"Done"}),n.jsx("span",{children:a.focused?"Editing":"Ready"})]})]})}const E={render:()=>n.jsx(te,{}),play:async({canvasElement:e})=>{const t=w(e),a=t.getByRole("button",{name:"Edit label"});await l.click(a),await l.click(t.getByRole("textbox")),await p(t.getByText("Editing")).toBeVisible(),await l.tab(),await p(t.getByText("Editing")).toBeVisible(),await l.keyboard("{Enter}"),await v(()=>p(a).toHaveFocus())}};function ne(){const[e,t]=o.useState(null),a=D({block:"nearest"}),r=Y({root:e,threshold:.5}),s=P(a.ref,r.ref),{x:i,y:c}=z(),{width:u,height:m}=q();return n.jsxs("div",{className:"max-w-lg space-y-3",children:[n.jsxs("p",{children:["Window ",u," × ",m," · Scroll ",i,", ",c]}),n.jsx(d,{onClick:()=>a.scrollIntoView(),children:"Reveal flagged row"}),n.jsx("output",{className:"ml-2",children:r.inViewport?"Row visible":"Row outside view"}),n.jsxs("div",{ref:t,role:"region",tabIndex:0,"aria-label":"Report rows",className:"border-border h-40 overflow-auto rounded border",children:[Array.from({length:12},(f,x)=>n.jsxs("div",{className:"border-border border-b p-2",children:["Report ",x+1]},x)),n.jsx("div",{ref:s,className:"bg-muted p-2 font-medium",children:"Report 13 · Review required"})]})]})}const j={render:()=>n.jsx(ne,{}),play:async({canvasElement:e})=>{const t=w(e);await l.click(t.getByRole("button",{name:"Reveal flagged row"})),await v(()=>p(t.getByText("Row visible")).toBeVisible()),await l.tab(),await p(t.getByRole("region",{name:"Report rows"})).toHaveFocus()}};function ae(){const[e,t]=o.useState(0),a=J(()=>t(r=>r+1),1e3);return n.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[n.jsx(d,{onClick:()=>a(),children:"Refresh once per second"}),n.jsx(d,{variant:"outline",onClick:a.cancel,children:"Reset timer"}),n.jsxs("output",{children:["Refreshes: ",e]})]})}const B={render:()=>n.jsx(ae,{}),play:async({canvasElement:e})=>{const t=w(e),a=t.getByRole("button",{name:"Refresh once per second"});await l.dblClick(a),await p(t.getByText("Refreshes: 1")).toBeVisible(),await l.click(t.getByRole("button",{name:"Reset timer"})),await l.click(a),await p(t.getByText("Refreshes: 2")).toBeVisible()}};function se(){const[e,t]=o.useState(0),[a,r]=o.useState(!1),s=o.useRef(null),i=o.useRef(null),c=o.useRef(null);N(e>0,s),N(e===2,i,c);const u=o.useRef(null);return o.useEffect(()=>{e===2&&u.current?.focus()},[e]),n.jsxs("div",{className:"space-y-3",children:[n.jsx(d,{ref:s,"aria-expanded":e>0,onClick:()=>{r(!1),t(1)},children:"Show project"}),e>0&&n.jsxs("section",{"aria-label":"Project",className:"space-y-3 rounded-lg border p-3",children:[!a&&n.jsx(d,{ref:i,onClick:()=>t(2),children:"Show task"}),e===2&&n.jsx("div",{children:n.jsx(d,{ref:u,onClick:()=>{r(!0),t(1)},children:"Remove task"})}),n.jsx(d,{ref:c,disabled:e===2,variant:"outline",onClick:()=>t(0),children:"Close project"})]})]})}const k={render:()=>n.jsx(se,{})};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => <HelpPanel />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', {
      name: 'Search tips'
    });
    await userEvent.click(button);
    await userEvent.click(canvas.getByText(/Search by name/));
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByText(/Press Escape/));
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(button);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(button).toHaveAttribute('aria-expanded', 'false'));
  }
}`,...g.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <SearchPreview />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('searchbox'), 'bea');
    await canvas.findByText('Beacon');
  }
}`,...h.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => <Measurements />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const readWidth = () => parseInt(canvas.getByText(/× .*px/).textContent ?? '', 10);
    await waitFor(() => expect(readWidth()).toBeGreaterThan(0));
    const full = readWidth();
    await userEvent.click(canvas.getByRole('button', {
      name: 'Narrow panel'
    }));
    await waitFor(() => expect(readWidth()).toBeLessThan(full));
  }
}`,...b.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => <CopyReference />
}`,...y.parameters?.docs?.source}}};R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  render: () => <PageNavigator />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: 'Go'
    }));
    await expect(canvas.getByText('Page 6 of 12')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', {
      name: 'Next'
    }));
    await expect(canvas.getByText('Page 7 of 12')).toBeVisible();
  }
}`,...R.parameters?.docs?.source}}};E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  render: () => <Editor />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', {
      name: 'Edit label'
    });
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByRole('textbox'));
    await expect(canvas.getByText('Editing')).toBeVisible();
    await userEvent.tab();
    await expect(canvas.getByText('Editing')).toBeVisible();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveFocus());
  }
}`,...E.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => <ReportRows />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: 'Reveal flagged row'
    }));
    await waitFor(() => expect(canvas.getByText('Row visible')).toBeVisible());
    await userEvent.tab();
    await expect(canvas.getByRole('region', {
      name: 'Report rows'
    })).toHaveFocus();
  }
}`,...j.parameters?.docs?.source}}};B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  render: () => <RepeatControl />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const refresh = canvas.getByRole('button', {
      name: 'Refresh once per second'
    });
    await userEvent.dblClick(refresh);
    await expect(canvas.getByText('Refreshes: 1')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', {
      name: 'Reset timer'
    }));
    await userEvent.click(refresh);
    await expect(canvas.getByText('Refreshes: 2')).toBeVisible();
  }
}`,...B.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: () => <NestedExample />
}`,...k.parameters?.docs?.source}}};const Ie=["DisclosureAndDismissal","DebouncedSearch","ContainerAndViewport","ClipboardFeedback","CustomPagination","FocusAndReturn","ScrollAndVisibility","ThrottledAction","NestedReturn"];export{y as ClipboardFeedback,b as ContainerAndViewport,R as CustomPagination,h as DebouncedSearch,g as DisclosureAndDismissal,E as FocusAndReturn,k as NestedReturn,j as ScrollAndVisibility,B as ThrottledAction,Ie as __namedExportsOrder,De as default};
