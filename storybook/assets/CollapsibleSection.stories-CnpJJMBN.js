import{j as e}from"./jsx-runtime-reCDfXhB.js";import{u as V}from"./chunk-V47574VX-Bfq0PYbn.js";import{r}from"./iframe-Bp0uo_EZ.js";import{c}from"./cn-C8nBGPD0.js";import{h as q}from"./focus-DYWBdD-A.js";import{C as M}from"./chevron-right-Ciy-NtuN.js";import{I as A}from"./Input-BRpyaLnu.js";import{B as D}from"./Badge-DxVfrjIS.js";import"./preload-helper-PPVm8Dsz.js";import"./createLucideIcon-BGfx4dns.js";import"./field-a11y-DrfgzUAF.js";const a=r.forwardRef(({title:t,children:s,defaultOpen:n=!0,open:k,onOpenChange:R,description:b,rightSlot:N,disabled:l=!1,keepMounted:B=!1,headingLevel:v,className:_,...E},I)=>{const[o,y]=V({value:k,defaultValue:n,onChange:R}),S=r.useId(),w=r.useId(),C=o||B,T=r.useCallback(()=>{l||y(!o)},[l,o,y]),j=e.jsxs("button",{type:"button","aria-expanded":o,"aria-controls":C?S:void 0,"aria-describedby":b?w:void 0,disabled:l,onClick:T,className:c("flex min-w-0 flex-1 items-center gap-2 text-left select-none",q,N?"py-4 pr-2 pl-4":"p-4",!l&&"cursor-pointer"),children:[e.jsx(M,{"data-arkite-motion":"",className:c("text-muted-foreground h-4 w-4 shrink-0 transition-transform duration-200",o&&"rotate-90")}),e.jsxs("span",{className:"block min-w-0 flex-1",children:[e.jsx("span",{className:"text-sm font-medium",children:t}),b&&e.jsx("span",{id:w,"aria-hidden":"true",className:"text-muted-foreground mt-0.5 block text-xs",children:b})]})]}),O=v?`h${v}`:null;return e.jsxs("div",{ref:I,className:c("bg-card text-card-foreground rounded-lg border",l&&"opacity-50",_),...E,children:[e.jsxs("div",{className:c("flex w-full items-center",!l&&"hover:bg-muted/50",o&&"border-b"),children:[O?e.jsx(O,{className:"flex min-w-0 flex-1",children:j}):j,N&&e.jsx("div",{className:"shrink-0 pr-4",children:N})]}),C&&e.jsx("div",{id:S,hidden:!o,className:"p-4",children:s})]})});a.displayName="CollapsibleSection";try{a.displayName="CollapsibleSection",a.__docgenInfo={description:"Independent collapsible block for form sections, advanced settings, etc.\n\nSupports both controlled (`open` / `onOpenChange`) and uncontrolled (`defaultOpen`) modes.\nUnlike Accordion, each CollapsibleSection operates independently.",displayName:"CollapsibleSection",props:{title:{defaultValue:null,description:"Section title displayed in the header",name:"title",required:!0,type:{name:"ReactNode"}},children:{defaultValue:null,description:"Content to show/hide when toggling",name:"children",required:!0,type:{name:"ReactNode"}},defaultOpen:{defaultValue:{value:"true"},description:"Whether the section is open by default (uncontrolled mode)",name:"defaultOpen",required:!1,type:{name:"boolean"}},open:{defaultValue:null,description:"Controlled open state",name:"open",required:!1,type:{name:"boolean"}},onOpenChange:{defaultValue:null,description:"Callback when open state changes",name:"onOpenChange",required:!1,type:{name:"((open: boolean) => void)"}},description:{defaultValue:null,description:"Subtitle text displayed below the title. It is the toggle button's\naccessible description (`aria-describedby`), not part of its name.",name:"description",required:!1,type:{name:"string"}},rightSlot:{defaultValue:null,description:"Content rendered on the right side of the header (e.g. badge, counter)",name:"rightSlot",required:!1,type:{name:"ReactNode"}},disabled:{defaultValue:{value:"false"},description:"Prevents toggling when true",name:"disabled",required:!1,type:{name:"boolean"}},keepMounted:{defaultValue:{value:"false"},description:"Keep the content mounted while collapsed: it renders from the first\nrender (also with `defaultOpen={false}`) and is `hidden` when collapsed,\nso state inside it (input values) survives collapsing. Relies on\nTailwind preflight's `[hidden] { display: none !important }`.",name:"keepMounted",required:!1,type:{name:"boolean"}},headingLevel:{defaultValue:null,description:"Wraps the toggle button in an `<hN>` so the section shows up in the\ndocument outline (visual style is unchanged). No heading by default;\nset to match the outline — e.g. `2` directly under a PageHeader's `h1`.",name:"headingLevel",required:!1,type:{name:"enum",value:[{value:"5"},{value:"2"},{value:"3"},{value:"4"},{value:"6"}]}}}}}catch{}const{expect:d,userEvent:p,within:L}=__STORYBOOK_MODULE_TEST__,Q={title:"Layout/CollapsibleSection",component:a,argTypes:{defaultOpen:{control:"boolean"},disabled:{control:"boolean"},title:{control:"text"},description:{control:"text"}},args:{title:"Section Title",defaultOpen:!0,children:"Section content goes here."}},u={render:t=>e.jsx(a,{...t,className:"w-96",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"This is the section content. It can contain any React nodes."})})},m={args:{defaultOpen:!1},render:t=>e.jsx(a,{...t,className:"w-96",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"This content is hidden by default."})})},g={args:{title:"Advanced Settings",description:"Configure advanced options for this feature"},render:t=>e.jsx(a,{...t,className:"w-96",children:e.jsxs("div",{className:"space-y-2",children:[e.jsx("p",{className:"text-sm",children:"Option A"}),e.jsx("p",{className:"text-sm",children:"Option B"})]})})},h={args:{title:"Notifications",rightSlot:e.jsx(D,{variant:"secondary",children:"3"})},render:t=>e.jsx(a,{...t,className:"w-96",children:e.jsxs("div",{className:"space-y-2 text-sm",children:[e.jsx("p",{children:"Notification 1"}),e.jsx("p",{children:"Notification 2"}),e.jsx("p",{children:"Notification 3"})]})})},f={args:{title:"Locked Section",disabled:!0,defaultOpen:!1},render:t=>e.jsx(a,{...t,className:"w-96",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"This section cannot be toggled."})})},x={args:{title:"Parent Section"},render:t=>e.jsx(a,{...t,className:"w-96",children:e.jsxs("div",{className:"space-y-3",children:[e.jsx("p",{className:"text-muted-foreground text-sm",children:"Parent content"}),e.jsx(a,{title:"Child Section A",defaultOpen:!1,children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Nested content A"})}),e.jsx(a,{title:"Child Section B",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Nested content B"})})]})})},i={args:{title:"Shipping address",description:"Collapse and expand again — the value stays",defaultOpen:!1,keepMounted:!0,headingLevel:2},render:t=>e.jsx(a,{...t,className:"w-96",children:e.jsxs("label",{className:"block space-y-1 text-sm",children:[e.jsx("span",{children:"Street"}),e.jsx(A,{})]})}),play:async({canvasElement:t})=>{const s=L(t),n=s.getByRole("button",{name:"Shipping address"});await d(s.getByRole("heading",{level:2})).toContainElement(n),await d(n).toHaveAccessibleDescription("Collapse and expand again — the value stays"),await p.click(n),await p.type(s.getByRole("textbox",{name:"Street"}),"1 Main St"),await p.click(n),await d(s.queryByRole("textbox",{name:"Street"})).toBeNull(),await p.click(n),await d(s.getByRole("textbox",{name:"Street"})).toHaveValue("1 Main St")}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: args => <CollapsibleSection {...args} className="w-96">
      <p className="text-muted-foreground text-sm">
        This is the section content. It can contain any React nodes.
      </p>
    </CollapsibleSection>
}`,...u.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: false
  },
  render: args => <CollapsibleSection {...args} className="w-96">
      <p className="text-muted-foreground text-sm">This content is hidden by default.</p>
    </CollapsibleSection>
}`,...m.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Advanced Settings',
    description: 'Configure advanced options for this feature'
  },
  render: args => <CollapsibleSection {...args} className="w-96">
      <div className="space-y-2">
        <p className="text-sm">Option A</p>
        <p className="text-sm">Option B</p>
      </div>
    </CollapsibleSection>
}`,...g.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Notifications',
    rightSlot: <Badge variant="secondary">3</Badge>
  },
  render: args => <CollapsibleSection {...args} className="w-96">
      <div className="space-y-2 text-sm">
        <p>Notification 1</p>
        <p>Notification 2</p>
        <p>Notification 3</p>
      </div>
    </CollapsibleSection>
}`,...h.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Locked Section',
    disabled: true,
    defaultOpen: false
  },
  render: args => <CollapsibleSection {...args} className="w-96">
      <p className="text-muted-foreground text-sm">This section cannot be toggled.</p>
    </CollapsibleSection>
}`,...f.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Parent Section'
  },
  render: args => <CollapsibleSection {...args} className="w-96">
      <div className="space-y-3">
        <p className="text-muted-foreground text-sm">Parent content</p>
        <CollapsibleSection title="Child Section A" defaultOpen={false}>
          <p className="text-muted-foreground text-sm">Nested content A</p>
        </CollapsibleSection>
        <CollapsibleSection title="Child Section B">
          <p className="text-muted-foreground text-sm">Nested content B</p>
        </CollapsibleSection>
      </div>
    </CollapsibleSection>
}`,...x.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Shipping address',
    description: 'Collapse and expand again — the value stays',
    defaultOpen: false,
    keepMounted: true,
    headingLevel: 2
  },
  render: args => <CollapsibleSection {...args} className="w-96">
      <label className="block space-y-1 text-sm">
        <span>Street</span>
        <Input />
      </label>
    </CollapsibleSection>,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', {
      name: 'Shipping address'
    });
    await expect(canvas.getByRole('heading', {
      level: 2
    })).toContainElement(toggle);
    await expect(toggle).toHaveAccessibleDescription('Collapse and expand again — the value stays');
    await userEvent.click(toggle);
    await userEvent.type(canvas.getByRole('textbox', {
      name: 'Street'
    }), '1 Main St');
    await userEvent.click(toggle);
    await expect(canvas.queryByRole('textbox', {
      name: 'Street'
    })).toBeNull();
    await userEvent.click(toggle);
    await expect(canvas.getByRole('textbox', {
      name: 'Street'
    })).toHaveValue('1 Main St');
  }
}`,...i.parameters?.docs?.source},description:{story:"`keepMounted` keeps the content mounted (and `hidden`) while collapsed, so\nwhat was typed survives collapsing. `headingLevel` puts the toggle in the\ndocument outline; the description is the button's accessible description.",...i.parameters?.docs?.description}}};const X=["Default","Collapsed","WithDescription","WithRightSlot","Disabled","Nested","KeepMounted"];export{m as Collapsed,u as Default,f as Disabled,i as KeepMounted,x as Nested,g as WithDescription,h as WithRightSlot,X as __namedExportsOrder,Q as default};
