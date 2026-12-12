import{j as a}from"./jsx-runtime-g8mjEmdK.js";import{r as i}from"./iframe-bkjjx13o.js";import{u as A}from"./chunk-QCDCJZZ4-DIu6tC1-.js";import{u as F}from"./chunk-6DFJYOEL-CaC8Selp.js";import{u as L}from"./chunk-WJJGPMRB-CX8EwAba.js";import{u as H}from"./chunk-V47574VX-UeVCko2x.js";import{u as C,a as D}from"./chunk-I2Q26RQ2-NSmEdcl_.js";import{u as I}from"./chunk-WDWQKW4Y-CchZHa0u.js";import{u as O}from"./chunk-XFBFMRZK-C-dVykGT.js";import{u as T}from"./chunk-2WL6PED4-DbfWmSVh.js";import{u as W}from"./chunk-H3I2CDXJ-BGAloUYI.js";import{S as M}from"./SearchInput-BnDw7os8.js";import{B as m}from"./Button-CUs-L48M.js";import{C as V}from"./Card-Cg2tsHsb.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./LocaleProvider-BsL2sYBE.js";import"./search-iHoOmr33.js";import"./createLucideIcon-C6SPQ7GB.js";import"./loader-circle-Dfnx5Ab2.js";import"./x-B09bYAjL.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";import"./surface-Ce18ox2p.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-9KcTi0Xy.js";import"./field-a11y-DrfgzUAF.js";function P(e){const[t,n]=i.useState([0,0]);return i.useEffect(()=>{let r;const s=()=>{r=void 0;const l=e==="scroll"?window.scrollX:window.innerWidth,p=e==="scroll"?window.scrollY:window.innerHeight;n(d=>d[0]===l&&d[1]===p?d:[l,p])},o=()=>{r===void 0&&(r=window.requestAnimationFrame(s))};return s(),window.addEventListener(e,o,{passive:!0}),()=>{window.removeEventListener(e,o),r!==void 0&&window.cancelAnimationFrame(r)}},[e]),t}function _(){const[e,t]=P("resize");return{width:e,height:t}}function G(){const[e,t]=P("scroll");return{x:e,y:t}}var N=typeof window>"u"?i.useEffect:i.useLayoutEffect;function z(e,t=300,{trailing:n=!1}={}){const r=i.useRef(e);N(()=>{r.current=e},[e]);const s=i.useMemo(()=>{let o,l;const p=()=>{clearTimeout(o),o=void 0,l=void 0},d=(...f)=>{if(o!==void 0){n&&(l=f);return}t>0&&(o=setTimeout(()=>{const x=l;o=void 0,l=void 0,x&&d(...x)},t)),r.current(...f)};return Object.assign(d,{cancel:p})},[t,n]);return N(()=>s.cancel,[s]),s}function q(){const e=i.useRef(void 0),[t,n]=i.useState(!1);return{ref:i.useCallback(s=>{if(e.current?.(),e.current=void 0,n(!!(s&&s.contains(s.ownerDocument.activeElement))),!s)return;const o=()=>n(!0),l=p=>{const d=p.relatedTarget;d instanceof(s.ownerDocument.defaultView?.Node??Node)&&s.contains(d)||n(!1)};s.addEventListener("focusin",o),s.addEventListener("focusout",l),e.current=()=>{s.removeEventListener("focusin",o),s.removeEventListener("focusout",l)}},[]),focused:t}}function J({root:e=null,rootMargin:t="0px",threshold:n=0,fallback:r=!1}={}){const[s,o]=i.useState(null),[l,p]=i.useState(!1),d=i.useCallback(f=>{o(f),p(!1)},[]);return i.useEffect(()=>{if(!s)return;if(typeof IntersectionObserver>"u"){p(r);return}let f=!0;const x=new IntersectionObserver(S=>{const k=S[S.length-1];f&&k&&p(k.isIntersecting&&k.intersectionRatio>=n)},{root:e,rootMargin:t,threshold:n});return x.observe(s),()=>{f=!1,x.disconnect()}},[s,e,t,n,r]),{ref:d,inViewport:l}}function U(e,t=!1){const[n,r]=i.useState();return i.useEffect(()=>{if(typeof window.matchMedia!="function")return;const s=window.matchMedia(e),o=()=>r({query:e,matches:s.matches});return o(),s.addEventListener("change",o),()=>s.removeEventListener("change",o)},[e]),n?.query===e?n.matches:t}function Y(e,t=300){const[n,r]=i.useState(()=>e);return i.useEffect(()=>{if(Object.is(e,n))return;const s=setTimeout(()=>r(()=>e),t);return()=>clearTimeout(s)},[e,t,n]),n}const{expect:u,userEvent:c,waitFor:v,within:w}=__STORYBOOK_MODULE_TEST__,Ve={title:"Hooks/Interactions",parameters:{layout:"padded"}};function K(){const e=C(),t=i.useRef(null),n=i.useRef(null),r=i.useId();return W(t,e.close,{enabled:e.opened}),D("Escape",()=>{t.current?.contains(document.activeElement)&&n.current?.focus(),e.close()},{enabled:e.opened}),a.jsxs("div",{className:"max-w-lg space-y-4",children:[a.jsxs("div",{ref:t,className:"space-y-3",children:[a.jsx(m,{ref:n,type:"button",variant:"outline","aria-expanded":e.opened,"aria-controls":e.opened?r:void 0,onClick:e.toggle,children:"Search tips"}),e.opened&&a.jsx(V,{id:r,children:a.jsx("p",{className:"text-sm",children:"Search by name or project ID. Enclose an exact phrase in quotes."})})]}),a.jsx("p",{className:"text-muted-foreground text-sm",children:"Press Escape or click here to dismiss the tips."})]})}const g={render:()=>a.jsx(K,{}),play:async({canvasElement:e})=>{const t=w(e),n=t.getByRole("button",{name:"Search tips"});await c.click(n),await c.click(t.getByText(/Search by name/)),await u(n).toHaveAttribute("aria-expanded","true"),await c.click(t.getByText(/Press Escape/)),await u(n).toHaveAttribute("aria-expanded","false"),await c.click(n),await c.keyboard("{Escape}"),await v(()=>u(n).toHaveAttribute("aria-expanded","false"))}};function Q(){const[e,t]=i.useState(""),n=Y(e.trim()),r=["Atlas","Beacon","Orion"].filter(s=>s.toLowerCase().includes(n.toLowerCase()));return a.jsxs("div",{className:"max-w-lg space-y-3",children:[a.jsx(M,{"aria-label":"Filter projects",placeholder:"Filter projects",value:e,onChange:s=>t(s.target.value)}),a.jsx("p",{className:"text-sm",role:"status",children:r.join(", ")||"No matches"}),a.jsx("p",{className:"text-muted-foreground text-sm",children:"Results update 300 ms after typing stops."})]})}const h={render:()=>a.jsx(Q,{}),play:async({canvasElement:e})=>{const t=w(e);await c.type(t.getByRole("searchbox"),"bea"),await t.findByText("Beacon")}};function X(){const{ref:e,width:t,height:n}=I(),r=U("(min-width: 768px)"),s=C();return a.jsxs("div",{className:"space-y-4",children:[a.jsx(m,{type:"button",variant:"outline",onClick:s.toggle,children:s.opened?"Expand panel":"Narrow panel"}),a.jsx("div",{ref:e,className:s.opened?"w-1/2":"w-full",children:a.jsxs(V,{children:[a.jsx("p",{className:"text-sm font-medium",children:"Panel size"}),a.jsxs("p",{className:"text-lg tabular-nums",children:[Math.round(t)," × ",Math.round(n)," px"]}),a.jsxs("p",{className:"text-muted-foreground text-sm",children:[r?"Wide":"Narrow"," viewport"]})]})})]})}const b={render:()=>a.jsx(X,{}),play:async({canvasElement:e})=>{const t=w(e),n=()=>parseInt(t.getByText(/× .*px/).textContent??"",10);await v(()=>u(n()).toBeGreaterThan(0));const r=n();await c.click(t.getByRole("button",{name:"Narrow panel"})),await v(()=>u(n()).toBeLessThan(r))}};function Z(){const{copy:e,copied:t,error:n}=A();return a.jsxs("div",{className:"space-y-2",children:[a.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[a.jsx("code",{className:"text-sm",children:"PROJECT-104"}),a.jsx(m,{type:"button",variant:"outline",onClick:()=>{e("PROJECT-104")},children:"Copy reference"})]}),a.jsx("p",{className:"text-muted-foreground text-sm",role:"status",children:n?"Select the reference and copy it manually.":t?"Copied":"Clipboard access may require permission."})]})}const y={render:()=>a.jsx(Z,{})};function $(){const e=i.useRef(null),t=i.useRef(null),n=T(e,t),[r,s]=H({defaultValue:1}),o=F({totalPages:12,currentPage:r,onPageChange:s});return a.jsxs("form",{className:"flex flex-wrap items-center gap-3",onSubmit:l=>{l.preventDefault(),e.current&&o.setPage(e.current.valueAsNumber),t.current?.select()},children:[a.jsxs("label",{children:["Go to page ",a.jsx("input",{ref:n,type:"number",min:1,max:12,defaultValue:6})]}),a.jsx(m,{type:"submit",children:"Go"}),a.jsx(m,{type:"button",disabled:!o.canPrevious,onClick:o.previous,children:"Previous"}),a.jsxs("output",{children:["Page ",r," of ",o.totalPages]}),a.jsx(m,{type:"button",disabled:!o.canNext,onClick:o.next,children:"Next"})]})}const E={render:()=>a.jsx($,{}),play:async({canvasElement:e})=>{const t=w(e);await c.click(t.getByRole("button",{name:"Go"})),await u(t.getByText("Page 6 of 12")).toBeVisible(),await c.click(t.getByRole("button",{name:"Next"})),await u(t.getByText("Page 7 of 12")).toBeVisible()}};function ee(){const e=i.useRef(null),t=C(),n=q();return O(t.opened,e),a.jsxs("div",{className:"space-y-3",children:[a.jsx(m,{ref:e,"aria-expanded":t.opened,onClick:t.toggle,children:"Edit label"}),t.opened&&a.jsxs("div",{ref:n.ref,className:"flex items-center gap-3",children:[a.jsxs("label",{children:["Label ",a.jsx("input",{className:"border-input rounded border p-2",defaultValue:"Revenue"})]}),a.jsx(m,{onClick:t.close,children:"Done"}),a.jsx("span",{children:n.focused?"Editing":"Ready"})]})]})}const R={render:()=>a.jsx(ee,{}),play:async({canvasElement:e})=>{const t=w(e),n=t.getByRole("button",{name:"Edit label"});await c.click(n),await c.click(t.getByRole("textbox")),await u(t.getByText("Editing")).toBeVisible(),await c.tab(),await u(t.getByText("Editing")).toBeVisible(),await c.keyboard("{Enter}"),await v(()=>u(n).toHaveFocus())}};function te(){const[e,t]=i.useState(null),n=L({block:"nearest"}),r=J({root:e,threshold:.5}),s=T(n.ref,r.ref),{x:o,y:l}=G(),{width:p,height:d}=_();return a.jsxs("div",{className:"max-w-lg space-y-3",children:[a.jsxs("p",{children:["Window ",p," × ",d," · Scroll ",o,", ",l]}),a.jsx(m,{onClick:()=>n.scrollIntoView(),children:"Reveal flagged row"}),a.jsx("output",{className:"ml-2",children:r.inViewport?"Row visible":"Row outside view"}),a.jsxs("div",{ref:t,role:"region",tabIndex:0,"aria-label":"Report rows",className:"border-border h-40 overflow-auto rounded border",children:[Array.from({length:12},(f,x)=>a.jsxs("div",{className:"border-border border-b p-2",children:["Report ",x+1]},x)),a.jsx("div",{ref:s,className:"bg-muted p-2 font-medium",children:"Report 13 · Review required"})]})]})}const B={render:()=>a.jsx(te,{}),play:async({canvasElement:e})=>{const t=w(e);await c.click(t.getByRole("button",{name:"Reveal flagged row"})),await v(()=>u(t.getByText("Row visible")).toBeVisible()),await c.tab(),await u(t.getByRole("region",{name:"Report rows"})).toHaveFocus()}};function ne(){const[e,t]=i.useState(0),n=z(()=>t(r=>r+1),1e3);return a.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[a.jsx(m,{onClick:()=>n(),children:"Refresh once per second"}),a.jsx(m,{variant:"outline",onClick:n.cancel,children:"Reset timer"}),a.jsxs("output",{children:["Refreshes: ",e]})]})}const j={render:()=>a.jsx(ne,{}),play:async({canvasElement:e})=>{const t=w(e),n=t.getByRole("button",{name:"Refresh once per second"});await c.dblClick(n),await u(t.getByText("Refreshes: 1")).toBeVisible(),await c.click(t.getByRole("button",{name:"Reset timer"})),await c.click(n),await u(t.getByText("Refreshes: 2")).toBeVisible()}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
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
}`,...y.parameters?.docs?.source}}};E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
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
}`,...E.parameters?.docs?.source}}};R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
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
}`,...R.parameters?.docs?.source}}};B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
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
}`,...B.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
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
}`,...j.parameters?.docs?.source}}};const Pe=["DisclosureAndDismissal","DebouncedSearch","ContainerAndViewport","ClipboardFeedback","CustomPagination","FocusAndReturn","ScrollAndVisibility","ThrottledAction"];export{y as ClipboardFeedback,b as ContainerAndViewport,E as CustomPagination,h as DebouncedSearch,g as DisclosureAndDismissal,R as FocusAndReturn,B as ScrollAndVisibility,j as ThrottledAction,Pe as __namedExportsOrder,Ve as default};
