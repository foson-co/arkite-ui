import{j as e}from"./jsx-runtime-g8mjEmdK.js";import{r as v}from"./iframe-bkjjx13o.js";import{C as r,a as o,b as s,c as b,d as j}from"./Card-Cg2tsHsb.js";import{B as h}from"./Button-CUs-L48M.js";import"./preload-helper-PPVm8Dsz.js";import"./surface-Ce18ox2p.js";import"./cn-C8nBGPD0.js";import"./focus-DYWBdD-A.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-9KcTi0Xy.js";import"./field-a11y-DrfgzUAF.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";import"./LocaleProvider-BsL2sYBE.js";const{expect:c,userEvent:i,within:y}=__STORYBOOK_MODULE_TEST__,z={title:"Layout/Card",component:r,argTypes:{padding:{control:"select",options:["none","sm","md","lg"]},shadow:{control:"select",options:["none","sm","md","lg"]},hoverable:{control:"boolean"},bordered:{control:"boolean"},density:{control:"select",options:["default","compact"]}},args:{padding:"md",shadow:"none",bordered:!0}},d={render:t=>e.jsxs(r,{...t,className:"w-80",children:[e.jsx(o,{title:"Card Title",description:"Card description text"}),e.jsx(s,{children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Card content goes here."})})]})},l={render:t=>e.jsxs(r,{...t,className:"w-80",children:[e.jsx(o,{title:"Settings",description:"Manage your account",action:e.jsx(h,{size:"sm",variant:"outline",children:"Edit"})}),e.jsx(s,{children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Your account settings content."})}),e.jsx(b,{children:e.jsx(h,{variant:"primary",size:"sm",children:"Save"})})]})},m={name:"Dashboard widget (compact + actions)",render:()=>e.jsxs("div",{className:"flex gap-4",children:[e.jsxs(r,{density:"compact",className:"w-80",children:[e.jsx(o,{title:"Watchlist",description:"12 symbols tracked",actions:e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button","aria-label":"Refresh",className:"text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md",children:"↻"}),e.jsx("button",{type:"button","aria-label":"Settings",className:"text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md",children:"⚙"})]})}),e.jsx(s,{children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Compact density: tighter padding and smaller header typography for dense dashboard grids."})})]}),e.jsxs(r,{className:"w-80",children:[e.jsx(o,{title:"Watchlist",description:"12 symbols tracked"}),e.jsx(s,{children:e.jsx("p",{className:"text-muted-foreground text-sm",children:"Default density for comparison — unchanged from before."})})]})]})},p={render:()=>e.jsx("div",{className:"flex gap-4",children:["Project A","Project B","Project C"].map(t=>e.jsx(r,{hoverable:!0,className:"w-48 cursor-pointer",children:e.jsxs(s,{children:[e.jsx("p",{className:"font-medium",children:t}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Click to open"})]})},t))})},u={render:()=>e.jsx("div",{className:"flex gap-4",children:["Project A","Project B"].map(t=>e.jsx(r,{onClick:()=>alert(`Open ${t}`),className:"w-56",children:e.jsxs(s,{children:[e.jsx("p",{className:"font-medium",children:t}),e.jsx("p",{className:"text-muted-foreground text-sm",children:"Whole card is a button — Tab to it, press Enter."})]})},t))})};function w(){const[t,a]=v.useState("nothing yet"),n=g=>C=>{C.preventDefault(),a(g)};return e.jsxs("div",{className:"w-96 space-y-3",children:[e.jsxs(r,{children:[e.jsx(o,{title:e.jsx(j,{href:"#batches/12",renderLink:({href:g,children:C,className:f})=>e.jsx("a",{href:g,className:f,onClick:n("Opened batch 12"),children:C}),children:"Batch 12"}),description:"Due 2026-12-20 · 48 objects",actions:e.jsxs(e.Fragment,{children:[e.jsx(h,{size:"sm",variant:"outline",onClick:()=>a("Opened conflicts"),children:"Conflicts 3"}),e.jsx(h,{size:"sm",variant:"outline",onClick:()=>a("Marked deliverable"),children:"Deliverable"})]})}),e.jsx(s,{children:e.jsxs("p",{className:"text-muted-foreground text-sm",children:["Click anywhere on the card to open the batch; Cmd/Ctrl-click the title to open it in a new tab. The buttons and the"," ",e.jsx("a",{href:"#batches/12/log",className:"underline",onClick:n("Opened the log"),children:"activity log"})," ","keep their own clicks."]})})]}),e.jsxs("p",{className:"text-muted-foreground text-sm","data-testid":"last-action",children:["Last action: ",t]})]})}const x={name:"Link card (CardLink + actions)",render:()=>e.jsx(w,{}),play:async({canvasElement:t})=>{const a=y(t),n=a.getByTestId("last-action");await i.click(a.getByText(/Click anywhere on the card/)),await c(n).toHaveTextContent("Opened batch 12"),await i.click(a.getByRole("button",{name:"Conflicts 3"})),await c(n).toHaveTextContent("Opened conflicts"),await i.click(a.getByRole("button",{name:"Deliverable"})),await c(n).toHaveTextContent("Marked deliverable"),await i.click(a.getByRole("link",{name:"activity log"})),await c(n).toHaveTextContent("Opened the log")}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: args => <Card {...args} className="w-80">
      <CardHeader title="Card Title" description="Card description text" />
      <CardContent>
        <p className="text-muted-foreground text-sm">Card content goes here.</p>
      </CardContent>
    </Card>
}`,...d.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: args => <Card {...args} className="w-80">
      <CardHeader title="Settings" description="Manage your account" action={<Button size="sm" variant="outline">
            Edit
          </Button>} />
      <CardContent>
        <p className="text-muted-foreground text-sm">Your account settings content.</p>
      </CardContent>
      <CardFooter>
        <Button variant="primary" size="sm">
          Save
        </Button>
      </CardFooter>
    </Card>
}`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: 'Dashboard widget (compact + actions)',
  render: () => <div className="flex gap-4">
      <Card density="compact" className="w-80">
        <CardHeader title="Watchlist" description="12 symbols tracked" actions={<>
              <button type="button" aria-label="Refresh" className="text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md">
                ↻
              </button>
              <button type="button" aria-label="Settings" className="text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md">
                ⚙
              </button>
            </>} />
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Compact density: tighter padding and smaller header typography for dense dashboard
            grids.
          </p>
        </CardContent>
      </Card>
      <Card className="w-80">
        <CardHeader title="Watchlist" description="12 symbols tracked" />
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Default density for comparison — unchanged from before.
          </p>
        </CardContent>
      </Card>
    </div>
}`,...m.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex gap-4">
      {['Project A', 'Project B', 'Project C'].map(name => <Card key={name} hoverable className="w-48 cursor-pointer">
          <CardContent>
            <p className="font-medium">{name}</p>
            <p className="text-muted-foreground text-sm">Click to open</p>
          </CardContent>
        </Card>)}
    </div>
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex gap-4">
      {['Project A', 'Project B'].map(name => <Card key={name} onClick={() => alert(\`Open \${name}\`)} className="w-56">
          <CardContent>
            <p className="font-medium">{name}</p>
            <p className="text-muted-foreground text-sm">
              Whole card is a button — Tab to it, press Enter.
            </p>
          </CardContent>
        </Card>)}
    </div>
}`,...u.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  name: 'Link card (CardLink + actions)',
  render: () => <LinkCardDemo />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const last = canvas.getByTestId('last-action');
    await userEvent.click(canvas.getByText(/Click anywhere on the card/));
    await expect(last).toHaveTextContent('Opened batch 12');
    await userEvent.click(canvas.getByRole('button', {
      name: 'Conflicts 3'
    }));
    await expect(last).toHaveTextContent('Opened conflicts');
    await userEvent.click(canvas.getByRole('button', {
      name: 'Deliverable'
    }));
    await expect(last).toHaveTextContent('Marked deliverable');
    await userEvent.click(canvas.getByRole('link', {
      name: 'activity log'
    }));
    await expect(last).toHaveTextContent('Opened the log');
  }
}`,...x.parameters?.docs?.source}}};const A=["Default","WithAction","DashboardWidget","Hoverable","Interactive","LinkCard"];export{m as DashboardWidget,d as Default,p as Hoverable,u as Interactive,x as LinkCard,l as WithAction,A as __namedExportsOrder,z as default};
