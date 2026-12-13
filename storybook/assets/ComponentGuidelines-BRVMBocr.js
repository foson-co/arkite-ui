import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as r,M as o}from"./blocks-CCs1sD02.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function s(t){const n={a:"a",code:"code",h1:"h1",h2:"h2",h3:"h3",li:"li",ol:"ol",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...r(),...t.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{title:"Component Guidelines"}),`
`,e.jsx(n.h1,{id:"component-guidelines",children:"Component Guidelines"}),`
`,e.jsx(n.p,{children:"Rules for using and contributing to Arkite UI."}),`
`,e.jsx(n.h2,{id:"inspect-a-rendered-component",children:"Inspect a rendered component"}),`
`,e.jsxs(n.p,{children:["Render components normally. Arkite UI automatically marks existing elements with ",e.jsx(n.code,{children:"data-arkite-ui"}),". For example, inspect a Button in DevTools and look for ",e.jsx(n.code,{children:'data-arkite-ui="button"'}),". Inside the Storybook preview frame, run the following in the browser console to list the component types currently mounted."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-js",children:`Array.from(new Set(Array.from(document.querySelectorAll('[data-arkite-ui]'), el => el.getAttribute('data-arkite-ui'))))
`})}),`
`,e.jsxs(n.p,{children:["Try ",e.jsx(n.a,{href:"?path=/docs/recipes-mobile-admin--docs",children:"Mobile Admin"}),". Open the action sheet to find ",e.jsx(n.code,{children:"drawer"})," in the document, then switch to Activity to find ",e.jsx(n.code,{children:"bar-chart"}),". The grid uses ",e.jsx(n.code,{children:"data-grid"})," across table and card layouts. Aliases can share a marker and headless helpers have no surface. Keep role and name queries for keyboard and accessibility tests."]}),`
`,e.jsx(n.h2,{id:"what-belongs-in-arkite-ui",children:"What belongs in Arkite UI"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Belongs"}),e.jsx(n.th,{children:"Does NOT belong"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Pure UI components (Button, Input, Modal)"}),e.jsx(n.td,{children:"Business logic (OrderStatusBadge)"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Framework-agnostic patterns"}),e.jsx(n.td,{children:"Router-dependent components"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Reusable across 2+ projects"}),e.jsx(n.td,{children:"Single-project components"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Accepts callbacks/slots for flexibility"}),e.jsx(n.td,{children:"Calls API directly"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Design tokens and theme utilities"}),e.jsx(n.td,{children:"Domain-specific data models"})]})]})]}),`
`,e.jsx(n.h2,{id:"composing-public-apis",children:"Composing public APIs"}),`
`,e.jsx(n.p,{children:"Use the canvas links to exercise each interaction. The two aliases in Migration are for older consumers only."}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Example"}),e.jsx(n.th,{children:"What to try and what to keep in your application"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/layout-composition--navigation-rail",children:"Navigation rail"})}),e.jsxs(n.td,{children:["Read ",e.jsx(n.code,{children:"useSidebar"})," inside Sidebar. Toggle details separately with ",e.jsx(n.code,{children:"useCollapse"}),". Put padding inside the measured element and preserve the disclosure's target with keepMounted."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/layout-composition--scoped-drawer",children:"Scoped drawer"})}),e.jsxs(n.td,{children:["Compose ",e.jsx(n.code,{children:"DrawerHeader"}),", ",e.jsx(n.code,{children:"DrawerBody"})," and ",e.jsx(n.code,{children:"DrawerFooter"}),". Link the dialog to the heading. Read ",e.jsx(n.code,{children:"useLocale"})," for labels and ",e.jsx(n.code,{children:"useLocaleTag"})," for formatting. Inspect ",e.jsx(n.code,{children:"useArkiteTheme"})," and ",e.jsx(n.code,{children:"useThemeScope"}),". Forward ",e.jsx(n.code,{children:"useThemePortal"})," to custom portal surfaces. ",e.jsx(n.code,{children:"PopoverAnchor"})," sets the alignment point. Press Escape to dismiss the hint before closing the drawer."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/layout-composition--sorting-menu",children:"Sorting menu"})}),e.jsxs(n.td,{children:["Open Date with ArrowRight. Use ",e.jsx(n.code,{children:"DropdownMenuPortal"})," for the submenu and a single ",e.jsx(n.code,{children:"DropdownMenuRadioGroup"})," value across the ",e.jsx(n.code,{children:"DropdownMenuRadioItem"})," choices. The top-level content already creates a portal."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/layout-composition--activity-totals",children:"Activity totals"})}),e.jsxs(n.td,{children:["Change the archived filter. Share one filtered array between ",e.jsx(n.code,{children:"Stat"})," and ",e.jsx(n.code,{children:"TableFooter"}),", name the table with ",e.jsx(n.code,{children:"TableCaption"}),", and group the summary and detail with ",e.jsx(n.code,{children:"VStack"}),"."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/layout-composition--toast-ownership",children:"Toast ownership"})}),e.jsxs(n.td,{children:["Compare a local ",e.jsx(n.code,{children:"Toast"})," preview with a workspace message. Observe only the queue count with ",e.jsx(n.code,{children:"useToastStore"}),". Mount one ToastContainer for the shared queue."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/layout-composition--migration",children:"Migration"})}),e.jsxs(n.td,{children:["Switch to legacy mode to reproduce deprecation warnings. Replace ",e.jsx(n.code,{children:"BreadcrumbItemComponent"})," with BreadcrumbItem and ",e.jsx(n.code,{children:"ImperativeToastContainer"})," with ToastContainer. Never mount both toast hosts for the same queue."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/extensions-linked-state--reporting-zone",children:"Reporting zone"})}),e.jsxs(n.td,{children:["Share the form with ",e.jsx(n.code,{children:"FormProvider"})," and ",e.jsx(n.code,{children:"useFormContext"}),". Subscribe to the chosen ID with ",e.jsx(n.code,{children:"useFieldValue"}),". Keep search text in ",e.jsx(n.code,{children:"useField"}),". Pass a fixed reporting instant to ",e.jsx(n.code,{children:"useTimezoneOptions"}),", then resolve the selected zone with ",e.jsx(n.code,{children:"useTimezone"}),". Clearing search keeps the selection."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/extensions-linked-state--paged-drafts",children:"Paged drafts"})}),e.jsxs(n.td,{children:["Page through local records with ",e.jsx(n.code,{children:"useGridSource"}),". Bind the ",e.jsx(n.code,{children:"useGridLayout"})," ref to the measured section. Edit an alias, change pages and return. ",e.jsx(n.code,{children:"useGridEditing"})," holds drafts by row ID and column key. Clear drafts when switching access scope."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/extensions-linked-state--trend-window",children:"Trend window"})}),e.jsxs(n.td,{children:["Move the range handles with the keyboard. Use the same ",e.jsx(n.code,{children:"useChartInteraction"})," window for visual bars and text values, then reset the range."]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/story/extensions-linked-state--inbox-recovery",children:"Inbox recovery"})}),e.jsxs(n.td,{children:["Use ",e.jsx(n.code,{children:"useNotificationCenter"})," to mark an item read, archive it and undo the last archive. Persist changes in the host application."]})]})]})]}),`
`,e.jsx(n.h2,{id:"component-api-conventions",children:"Component API Conventions"}),`
`,e.jsx(n.h3,{id:"props-pattern",children:"Props Pattern"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Good — accepts callback, no business logic
<PageHeader title="Users" onBack={() => navigate(-1)} />

// Bad — binds to router internally
;<PageHeader title="Users" backTo="/users" />
`})}),`
`,e.jsx(n.h3,{id:"slot-pattern",children:"Slot Pattern"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Good — flexible via slots
<DataTable
  columns={columns}
  emptyContent={<MyCustomEmpty />}  // escape hatch
/>

// Bad — limited configuration
;<DataTable
  columns={columns}
  emptyText="No data"  // can't customize structure
/>
`})}),`
`,e.jsx(n.h3,{id:"styling",children:"Styling"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:["Use the component's documented ",e.jsx(n.code,{children:"className"})," target for a single surface. Merge utility classes with ",e.jsx(n.code,{children:"cn()"}),"."]}),`
`,e.jsxs(n.li,{children:["For components with named parts, use ",e.jsx(n.code,{children:"classNames"})," for classes and ",e.jsx(n.code,{children:"styles"})," for individual CSS values. Both work outside ThemeProvider. Inside ThemeProvider the corresponding elements expose ",e.jsx(n.code,{children:"data-ark-slot"})," for inspection."]}),`
`,e.jsxs(n.li,{children:["Checkbox, Radio, Toggle and its Switch alias share ",e.jsx(n.code,{children:"root"}),", ",e.jsx(n.code,{children:"control"}),", ",e.jsx(n.code,{children:"indicator"}),", ",e.jsx(n.code,{children:"label"}),", ",e.jsx(n.code,{children:"description"})," and ",e.jsx(n.code,{children:"error"}),". The wrapper receives ",e.jsx(n.code,{children:"className"})," and ",e.jsx(n.code,{children:"styles.root"}),". The native input retains ",e.jsx(n.code,{children:"style"}),", focus, events and its ref."]}),`
`,e.jsxs(n.li,{children:["RadioGroup exposes ",e.jsx(n.code,{children:"root"})," and ",e.jsx(n.code,{children:"error"}),". Pass ",e.jsx(n.code,{children:"optionStyles"})," with ",e.jsx(n.code,{children:"classNames"})," and ",e.jsx(n.code,{children:"styles"})," to customize each Radio. Give the group an accessible name with ",e.jsx(n.code,{children:"aria-label"})," or ",e.jsx(n.code,{children:"aria-labelledby"}),"."]}),`
`,e.jsxs(n.li,{children:["ViewToggle exposes ",e.jsx(n.code,{children:"root"})," and ",e.jsx(n.code,{children:"option"}),". Native ",e.jsx(n.code,{children:"style"})," takes precedence over ",e.jsx(n.code,{children:"styles.root"}),"."]}),`
`,e.jsxs(n.li,{children:["Keep keyboard focus, disabled and checked states visible. See ",e.jsx(n.strong,{children:"Foundation / Slot Styling / Report Preferences"})," for the interactive example."]}),`
`]}),`
`,e.jsx(n.h3,{id:"surface-slots",children:"Surface slots"}),`
`,e.jsxs(n.p,{children:["Use ",e.jsx(n.code,{children:"root"})," on the Modal or Drawer panel, ",e.jsx(n.code,{children:"body"})," for its scrolling content and ",e.jsx(n.code,{children:"backdrop"})," for the overlay. Animated variants use the same keys. Apply menu styles directly to DropdownMenuContent and its items. Place title overrides on CardHeader. On Table, apply ",e.jsx(n.code,{children:"wrapper"})," to the scroll container and ",e.jsx(n.code,{children:"root"})," to the table."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`<Card classNames={{ root: 'rounded-xl' }}>
  <CardHeader title="Report" styles={{ title: { fontWeight: 600 } }} />
</Card>
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.strong,{children:"Foundation / Surface Slots / Report Review"})," demonstrates the menu, command palette, popover and dialogs. Try Shift + F10 on the table, then Escape. In ",e.jsx(n.strong,{children:"Recipes / Analytics Dashboard"}),", the chart caption and DataGrid toolbar each use their own slots. ",e.jsx(n.strong,{children:"Recipes / Enterprise Admin Shell"})," customizes inbox items and actions. For a NotificationBell, use ",e.jsx(n.code,{children:"triggerStyles"})," for the button and count badge."]}),`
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
`})})]})}function p(t={}){const{wrapper:n}={...r(),...t.components};return n?e.jsx(n,{...t,children:e.jsx(s,{...t})}):s(t)}export{p as default};
