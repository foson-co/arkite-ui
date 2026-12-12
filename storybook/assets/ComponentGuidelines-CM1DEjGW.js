import{j as e}from"./jsx-runtime-reCDfXhB.js";import{u as o,M as i}from"./blocks-C4F7G5cL.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./index-haOIzeXM.js";function s(t){const n={code:"code",h1:"h1",h2:"h2",h3:"h3",li:"li",ol:"ol",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...o(),...t.components};return e.jsxs(e.Fragment,{children:[e.jsx(i,{title:"Component Guidelines"}),`
`,e.jsx(n.h1,{id:"component-guidelines",children:"Component Guidelines"}),`
`,e.jsx(n.p,{children:"Rules for using and contributing to Arkite UI."}),`
`,e.jsx(n.h2,{id:"what-belongs-in-arkite-ui",children:"What belongs in Arkite UI"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Belongs"}),e.jsx(n.th,{children:"Does NOT belong"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Pure UI components (Button, Input, Modal)"}),e.jsx(n.td,{children:"Business logic (OrderStatusBadge)"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Framework-agnostic patterns"}),e.jsx(n.td,{children:"Router-dependent components"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Reusable across 2+ projects"}),e.jsx(n.td,{children:"Single-project components"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Accepts callbacks/slots for flexibility"}),e.jsx(n.td,{children:"Calls API directly"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Design tokens and theme utilities"}),e.jsx(n.td,{children:"Domain-specific data models"})]})]})]}),`
`,e.jsx(n.h2,{id:"component-api-conventions",children:"Component API Conventions"}),`
`,e.jsx(n.h3,{id:"props-pattern",children:"Props Pattern"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Good — accepts callback, no business logic
<PageHeader title="Users" onBack={() => navigate(-1)} />

// Bad — binds to router internally
<PageHeader title="Users" backTo="/users" />
`})}),`
`,e.jsx(n.h3,{id:"slot-pattern",children:"Slot Pattern"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Good — flexible via slots
<DataTable
  columns={columns}
  emptyContent={<MyCustomEmpty />}  // escape hatch
/>

// Bad — limited configuration
<DataTable
  columns={columns}
  emptyText="No data"  // can't customize structure
/>
`})}),`
`,e.jsx(n.h3,{id:"styling",children:"Styling"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:["All components accept ",e.jsx(n.code,{children:"className"})," for overrides"]}),`
`,e.jsxs(n.li,{children:["Use ",e.jsx(n.code,{children:"cn()"})," utility internally to merge classes"]}),`
`,e.jsx(n.li,{children:"Never use inline styles — always Tailwind classes"}),`
`,e.jsxs(n.li,{children:["Consumers can override any visual via ",e.jsx(n.code,{children:"className"})," prop"]}),`
`]}),`
`,e.jsx(n.h2,{id:"composition-over-configuration",children:"Composition over Configuration"}),`
`,e.jsx(n.p,{children:"When a component doesn't do what you need, compose from primitives:"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Instead of requesting a "DataTableWithTabs" component,
// compose it yourself:
import { Tabs, TabsContent } from '@arkite-ui/core'
import { DataTable } from '@arkite-ui/datagrid'

<Tabs defaultValue="active">
  <TabsContent value="active">
    <DataTable data={activeUsers} columns={columns} />
  </TabsContent>
  <TabsContent value="inactive">
    <DataTable data={inactiveUsers} columns={columns} />
  </TabsContent>
</Tabs>
`})}),`
`,e.jsx(n.h2,{id:"adding-a-new-component",children:"Adding a New Component"}),`
`,e.jsxs(n.ol,{children:[`
`,e.jsxs(n.li,{children:["Create ",e.jsx(n.code,{children:"src/components/my-component/MyComponent.tsx"})]}),`
`,e.jsxs(n.li,{children:["Create ",e.jsx(n.code,{children:"src/components/my-component/index.ts"})," (barrel export)"]}),`
`,e.jsxs(n.li,{children:["Add export to ",e.jsx(n.code,{children:"src/index.ts"})]}),`
`,e.jsxs(n.li,{children:["Create Storybook story with ",e.jsx(n.strong,{children:"all states"})," (default, loading, empty, error, disabled)"]}),`
`,e.jsxs(n.li,{children:["Create unit tests (",e.jsx(n.code,{children:"MyComponent.test.tsx"}),")"]}),`
`,e.jsxs(n.li,{children:["Run ",e.jsx(n.code,{children:"pnpm typecheck && pnpm test && pnpm build"})]}),`
`]}),`
`,e.jsx(n.h2,{id:"commit-convention",children:"Commit Convention"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{children:`feat: add new component
fix: correct button hover state
docs: add form patterns guide
test: add DataTable edge case tests
chore: upgrade dependencies
`})})]})}function m(t={}){const{wrapper:n}={...o(),...t.components};return n?e.jsx(n,{...t,children:e.jsx(s,{...t})}):s(t)}export{m as default};
