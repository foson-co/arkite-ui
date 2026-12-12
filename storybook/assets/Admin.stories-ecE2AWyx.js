import{j as a}from"./jsx-runtime-g8mjEmdK.js";import{r as d}from"./iframe-bkjjx13o.js";import{u as g}from"./chunk-6VOPQ7AV-UxV4_Dwh.js";import{u as h,a as y}from"./chunk-I2Q26RQ2-NSmEdcl_.js";import{u as v}from"./chunk-WDWQKW4Y-CchZHa0u.js";import{u as f}from"./chunk-NT3FRDKP-Bhvp9crx.js";import{C as w}from"./ConfirmDialog-JT54JlHA.js";import{B as m}from"./Button-CUs-L48M.js";import{C as b}from"./Card-Cg2tsHsb.js";import"./preload-helper-PPVm8Dsz.js";import"./Modal-oIJ6p0hz.js";import"./chunk-XFBFMRZK-C-dVykGT.js";import"./use-has-mounted-CY0BRH3E.js";import"./index-D_4HlpSa.js";import"./index-C_NZHL5h.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./field-a11y-DrfgzUAF.js";import"./use-is-client-B7NRtJaz.js";import"./LocaleProvider-BsL2sYBE.js";import"./x-B09bYAjL.js";import"./createLucideIcon-C6SPQ7GB.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";import"./surface-Ce18ox2p.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-9KcTi0Xy.js";const{expect:s,userEvent:o,waitFor:B,within:p}=__STORYBOOK_MODULE_TEST__,Z={title:"Hooks/Admin Workflows",parameters:{layout:"padded"}};function j(){const e=g(),t=d.useRef(!1),[n,r]=d.useState(!1);return a.jsxs("div",{className:"max-w-lg space-y-3",children:[a.jsx("p",{className:"text-muted-foreground text-sm",children:"The first attempt fails. Retry with the same target."}),a.jsx(m,{type:"button",disabled:n,onClick:()=>{t.current=!1,e.request("Atlas")},children:"Archive project"}),a.jsx("p",{role:"status",children:n?"Atlas archived":"Atlas active"}),a.jsx(w,{open:e.opened,onClose:e.cancel,loading:e.loading,title:`Archive ${e.target??""}?`,description:e.error?a.jsx("span",{role:"alert",children:"Could not archive the project. Try again."}):"The project will leave the active list.",confirmLabel:e.error?"Retry":"Archive",onConfirm:()=>{e.confirm(async()=>{if(await new Promise(u=>setTimeout(u,300)),!t.current)throw t.current=!0,new Error("Simulated failure");r(!0)})}})]})}const i={render:()=>a.jsx(j,{}),play:async({canvasElement:e})=>{const t=p(e),n=p(e.ownerDocument.body);await o.click(t.getByRole("button",{name:"Archive project"})),await o.click(await n.findByRole("button",{name:"Archive"})),await n.findByText(/Could not archive/),await o.click(n.getByRole("button",{name:"Retry"})),await t.findByText("Atlas archived")}};function A(){const e=d.useRef(null),[t,n]=d.useState(!1),r=h({opened:t,onChange:n}),{ref:u,height:x}=v({box:"border-box"});return y("u",r.toggle,{scope:e,mod:!0,shift:!0,preventDefault:!0}),a.jsxs("div",{ref:e,className:"max-w-lg space-y-3",children:[a.jsx("p",{className:"text-muted-foreground text-sm",children:"Focus the button and press Ctrl or Command + Shift + U, or use the button."}),a.jsx(m,{type:"button","aria-expanded":r.opened,onClick:r.toggle,children:"Show details"}),a.jsxs(b,{ref:u,children:[a.jsx("p",{children:"Project Atlas"}),r.opened&&a.jsx("p",{className:"mt-3 text-sm",children:"Updated this morning"})]}),a.jsxs("p",{className:"text-sm tabular-nums",children:["Panel height including padding and borders · ",Math.round(x)," px"]})]})}const c={render:()=>a.jsx(A,{}),play:async({canvasElement:e})=>{const t=p(e),n=t.getByRole("button",{name:"Show details"});n.focus(),await o.keyboard("{Control>}{Shift>}u{/Shift}{/Control}"),await s(n).toHaveAttribute("aria-expanded","true");const r=t.getByText("Project Atlas").parentElement;await B(()=>s(t.getByText(/Panel height/)).toHaveTextContent(`${r.offsetHeight} px`)),await o.click(n),await s(n).toHaveAttribute("aria-expanded","false")}};function S(){const e=h(),t=f(e.opened);return a.jsxs("div",{className:"max-w-lg space-y-3",children:[a.jsx(m,{type:"button",onClick:e.toggle,children:e.opened?"Stop update":"Start update"}),a.jsx("div",{"aria-busy":e.opened,className:"text-sm",children:"Latest results"}),a.jsx("p",{role:"status",className:"text-muted-foreground text-sm",children:t?"Updating…":""})]})}const l={render:()=>a.jsx(S,{}),play:async({canvasElement:e})=>{const t=p(e);await o.click(t.getByRole("button",{name:"Start update"})),await s(t.getByText("Latest results")).toHaveAttribute("aria-busy","true"),await t.findByText("Updating…"),await o.click(t.getByRole("button",{name:"Stop update"})),await s(t.queryByText("Updating…")).toBeNull()}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <ArchiveExample />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', {
      name: 'Archive project'
    }));
    await userEvent.click(await page.findByRole('button', {
      name: 'Archive'
    }));
    await page.findByText(/Could not archive/);
    await userEvent.click(page.getByRole('button', {
      name: 'Retry'
    }));
    await canvas.findByText('Atlas archived');
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => <ScopedPanel />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', {
      name: 'Show details'
    });
    trigger.focus();
    await userEvent.keyboard('{Control>}{Shift>}u{/Shift}{/Control}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = canvas.getByText('Project Atlas').parentElement!;
    await waitFor(() => expect(canvas.getByText(/Panel height/)).toHaveTextContent(\`\${panel.offsetHeight} px\`));
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <Activity />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', {
      name: 'Start update'
    }));
    await expect(canvas.getByText('Latest results')).toHaveAttribute('aria-busy', 'true');
    await canvas.findByText('Updating…');
    await userEvent.click(canvas.getByRole('button', {
      name: 'Stop update'
    }));
    await expect(canvas.queryByText('Updating…')).toBeNull();
  }
}`,...l.parameters?.docs?.source}}};const ee=["ConfirmAndRetry","ScopedShortcut","DelayedFeedback"];export{i as ConfirmAndRetry,l as DelayedFeedback,c as ScopedShortcut,ee as __namedExportsOrder,Z as default};
