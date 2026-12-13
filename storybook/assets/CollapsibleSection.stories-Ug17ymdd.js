import{j as e}from"./jsx-runtime-DSKd13jk.js";import{C as a}from"./CollapsibleSection-qWou9Oe2.js";import{I as u}from"./Input-DCBFMZKm.js";import{B as x}from"./Badge-BVp6gm-v.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./chunk-V47574VX-Bq9XUAil.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./chevron-right-CT8TXDbO.js";import"./createLucideIcon-DD7P4Qyv.js";import"./theme-scope-Du1xxXKd.js";import"./field-a11y-l0mwovqb.js";import"./use-slot-styles-CVGEnyce.js";const{expect:i,userEvent:r,within:h}=__STORYBOOK_MODULE_TEST__,T={title:"Layout/CollapsibleSection",component:a,argTypes:{defaultOpen:{control:"boolean"},disabled:{control:"boolean"},title:{control:"text"},description:{control:"text"}},args:{title:"Section Title",defaultOpen:!0,children:"Section content goes here."}},c={render:t=>e.jsx(a,{...t,className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"This is the section content. It can contain any React nodes."})})},l={args:{defaultOpen:!1},render:t=>e.jsx(a,{...t,className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"This content is hidden by default."})})},d={args:{title:"Advanced Settings",description:"Configure advanced options for this feature"},render:t=>e.jsx(a,{...t,className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsxs("div",{className:"space-y-2",children:[e.jsx("p",{className:"text-sm",children:"Option A"}),e.jsx("p",{className:"text-sm",children:"Option B"})]})})},p={args:{title:"Notifications",rightSlot:e.jsx(x,{variant:"secondary",children:"3"})},render:t=>e.jsx(a,{...t,className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsxs("div",{className:"space-y-2 text-sm",children:[e.jsx("p",{children:"Notification 1"}),e.jsx("p",{children:"Notification 2"}),e.jsx("p",{children:"Notification 3"})]})})},m={args:{title:"Locked Section",disabled:!0,defaultOpen:!1},render:t=>e.jsx(a,{...t,className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"This section cannot be toggled."})})},g={args:{title:"Parent Section"},render:t=>e.jsx(a,{...t,className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsxs("div",{className:"space-y-3",children:[e.jsx("p",{className:"text-muted-foreground text-sm",children:"Parent content"}),e.jsx(a,{title:"Child Section A",defaultOpen:!1,children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Nested content A"})}),e.jsx(a,{title:"Child Section B",children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Nested content B"})})]})})},o={args:{title:"Shipping address",description:"Collapse and expand again — the value stays",defaultOpen:!1,keepMounted:!0,headingLevel:2},render:t=>e.jsx(a,{...t,className:"w-96 max-w-[calc(100vw-2rem)]",children:e.jsxs("label",{className:"block space-y-1 text-sm",children:[e.jsx("span",{children:"Street"}),e.jsx(u,{})]})}),play:async({canvasElement:t})=>{const s=h(t),n=s.getByRole("button",{name:"Shipping address"});await i(s.getByRole("heading",{level:2})).toContainElement(n),await i(n).toHaveAccessibleDescription("Collapse and expand again — the value stays"),await r.click(n),await r.type(s.getByRole("textbox",{name:"Street"}),"1 Main St"),await r.click(n),await i(s.queryByRole("textbox",{name:"Street"})).toBeNull(),await r.click(n),await i(s.getByRole("textbox",{name:"Street"})).toHaveValue("1 Main St")}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: args => <CollapsibleSection {...args} className="w-96 max-w-[calc(100vw-2rem)]">
      <p className="text-muted-foreground text-sm">
        This is the section content. It can contain any React nodes.
      </p>
    </CollapsibleSection>
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: false
  },
  render: args => <CollapsibleSection {...args} className="w-96 max-w-[calc(100vw-2rem)]">
      <p className="text-muted-foreground text-sm">This content is hidden by default.</p>
    </CollapsibleSection>
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Advanced Settings',
    description: 'Configure advanced options for this feature'
  },
  render: args => <CollapsibleSection {...args} className="w-96 max-w-[calc(100vw-2rem)]">
      <div className="space-y-2">
        <p className="text-sm">Option A</p>
        <p className="text-sm">Option B</p>
      </div>
    </CollapsibleSection>
}`,...d.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Notifications',
    rightSlot: <Badge variant="secondary">3</Badge>
  },
  render: args => <CollapsibleSection {...args} className="w-96 max-w-[calc(100vw-2rem)]">
      <div className="space-y-2 text-sm">
        <p>Notification 1</p>
        <p>Notification 2</p>
        <p>Notification 3</p>
      </div>
    </CollapsibleSection>
}`,...p.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Locked Section',
    disabled: true,
    defaultOpen: false
  },
  render: args => <CollapsibleSection {...args} className="w-96 max-w-[calc(100vw-2rem)]">
      <p className="text-muted-foreground text-sm">This section cannot be toggled.</p>
    </CollapsibleSection>
}`,...m.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Parent Section'
  },
  render: args => <CollapsibleSection {...args} className="w-96 max-w-[calc(100vw-2rem)]">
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
}`,...g.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Shipping address',
    description: 'Collapse and expand again — the value stays',
    defaultOpen: false,
    keepMounted: true,
    headingLevel: 2
  },
  render: args => <CollapsibleSection {...args} className="w-96 max-w-[calc(100vw-2rem)]">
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
}`,...o.parameters?.docs?.source},description:{story:"`keepMounted` keeps the content mounted (and `hidden`) while collapsed, so\nwhat was typed survives collapsing. `headingLevel` puts the toggle in the\ndocument outline; the description is the button's accessible description.",...o.parameters?.docs?.description}}};const A=["Default","Collapsed","WithDescription","WithRightSlot","Disabled","Nested","KeepMounted"];export{l as Collapsed,c as Default,m as Disabled,o as KeepMounted,g as Nested,d as WithDescription,p as WithRightSlot,A as __namedExportsOrder,T as default};
