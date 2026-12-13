import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as t,M as i}from"./blocks-CCs1sD02.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function r(n){const s={a:"a",code:"code",h2:"h2",li:"li",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...t(),...n.components};return e.jsxs(e.Fragment,{children:[e.jsx(i,{title:"Introduction"}),`
`,e.jsxs("div",{className:"not-prose rounded-xl border border-border bg-card p-5 md:p-8",children:[e.jsx("p",{className:"text-xs font-semibold uppercase tracking-widest text-muted-foreground",children:"Community preview"}),e.jsx("h1",{className:"mt-2 text-3xl font-semibold tracking-tight",children:"Arkite UI"}),e.jsx("p",{className:"mt-3 max-w-2xl text-muted-foreground",children:e.jsx(s.p,{children:"Build a React admin workspace with eight packages. Start with the responsive grid and switch between phone, tablet and desktop while keeping your selection."})}),e.jsxs("div",{className:"mt-5 flex flex-wrap gap-3",children:[e.jsx("a",{className:"rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground",href:"?path=/story/extensions-grid-layouts--advanced",children:"Try the responsive grid"}),e.jsx("a",{className:"rounded-md border border-border px-4 py-2 text-sm font-medium",href:"?path=/story/extensions-reporting--grouped-records",children:"Explore grouped reports"})]})]}),`
`,e.jsx(s.h2,{id:"explore-the-packages",children:"Explore the packages"}),`
`,e.jsxs(s.table,{children:[e.jsx(s.thead,{children:e.jsxs(s.tr,{children:[e.jsx(s.th,{children:"Package"}),e.jsx(s.th,{children:"Try it"})]})}),e.jsxs(s.tbody,{children:[e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/primitives-button--docs",children:"@arkite-ui/core"})}),e.jsxs(s.td,{children:["Controls, layout, ",e.jsx(s.a,{href:"?path=/docs/foundation-design-tokens--docs",children:"themes and design tokens"})]})]}),e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/hooks-overview--docs",children:"@arkite-ui/hooks"})}),e.jsx(s.td,{children:"Selection, focus, timing and browser state"})]}),e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/extensions-motion-overview--docs",children:"@arkite-ui/motion"})}),e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/story/extensions-motion-playground--workflow",children:"Animated workflows"})})]}),e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/forms-form-state--docs",children:"@arkite-ui/form"})}),e.jsxs(s.td,{children:[e.jsx(s.a,{href:"?path=/story/forms-form-state--validation",children:"Field validation"})," and dynamic forms"]})]}),e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/forms-dates--docs",children:"@arkite-ui/dates"})}),e.jsxs(s.td,{children:[e.jsx(s.a,{href:"?path=/story/forms-dates--regional-timezones",children:"Regional time zones"})," and date ranges"]})]}),e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/extensions-charts--docs",children:"@arkite-ui/charts"})}),e.jsxs(s.td,{children:[e.jsx(s.a,{href:"?path=/story/extensions-charts--dense-series",children:"Dense series"})," and ",e.jsx(s.a,{href:"?path=/story/extensions-renderers--engine-comparison",children:"rendering engines"})]})]}),e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/extensions-grid-layouts--docs",children:"@arkite-ui/datagrid"})}),e.jsxs(s.td,{children:[e.jsx(s.a,{href:"?path=/story/extensions-grid-layouts--basic",children:"Basic"})," and ",e.jsx(s.a,{href:"?path=/story/extensions-grid-layouts--advanced",children:"advanced"})," responsive views"]})]}),e.jsxs(s.tr,{children:[e.jsx(s.td,{children:e.jsx(s.a,{href:"?path=/docs/extensions-notifications--docs",children:"@arkite-ui/notifications"})}),e.jsxs(s.td,{children:[e.jsx(s.a,{href:"?path=/story/extensions-notifications--header-bell",children:"Header bell"})," and ",e.jsx(s.a,{href:"?path=/story/extensions-notifications--inbox",children:"inbox"})]})]})]})]}),`
`,e.jsx(s.h2,{id:"quick-start",children:"Quick start"}),`
`,e.jsxs(s.p,{children:["The examples use matching workspace builds. The following command installs published Core. Preview packages may be unavailable on npm. See ",e.jsx(s.a,{href:"?path=/docs/getting-started--docs",children:"Getting Started"})," for setup."]}),`
`,e.jsx(s.pre,{children:e.jsx(s.code,{className:"language-bash",children:`npx @arkite-ui/core init
`})}),`
`,e.jsx(s.pre,{children:e.jsx(s.code,{className:"language-tsx",children:`import { Button, LocaleProvider, zhTW } from '@arkite-ui/core'
import '@arkite-ui/core/styles.css'

<LocaleProvider locale={zhTW}>
  <Button variant="primary">開始使用</Button>
</LocaleProvider>
`})}),`
`,e.jsx(s.h2,{id:"try-the-latest-ui-patterns",children:"Try the latest UI patterns"}),`
`,e.jsxs(s.ul,{children:[`
`,e.jsxs(s.li,{children:[e.jsx(s.a,{href:"?path=/story/form-daterangepicker--single-input",children:"Single-input date range"})," · Click the text field to open the calendar, or type the range into the same field."]}),`
`,e.jsxs(s.li,{children:[e.jsx(s.a,{href:"?path=/story/form-fileupload--import-file-field",children:"Compact file field"})," · Select a file and review or remove it in the form."]}),`
`,e.jsxs(s.li,{children:[e.jsx(s.a,{href:"?path=/story/feedback-modal--form-dialog",children:"Form dialog"})," · Submit an empty required field to see the validation message inside the dialog."]}),`
`,e.jsxs(s.li,{children:[e.jsx(s.a,{href:"../themes/",children:"Interactive theme gallery"})," · Try the latest controls together in an order list, switch industry themes, and download the theme and AI instructions."]}),`
`,e.jsxs(s.li,{children:[e.jsx(s.a,{href:"?path=/story/foundation-surface-slots--report-review",children:"Report review"})," · Style a report, filter with a menu and confirm approval from a dialog."]}),`
`]}),`
`,e.jsx(s.h2,{id:"explore",children:"Explore"}),`
`,e.jsxs(s.ul,{children:[`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/primitives-button--docs",children:"Components"})})," — start with a control or ",e.jsx(s.a,{href:"?path=/docs/data-display-datatable--docs",children:"data table"})]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/hooks-overview--docs",children:"Hooks"})})," — headless state for custom controls"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/patterns-overview--docs",children:"Patterns"})})," — choose loading, recovery and editing behavior"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/blocks-overview--docs",children:"Blocks"})})," — editable sections for an existing page"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/extensions-overview--docs",children:"Extensions"})})," — ",e.jsx(s.a,{href:"?path=/docs/extensions-motion-overview--docs",children:"Motion"})," and integration guides for charts and grids"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/accessibility--docs",children:"Accessibility"})})," — interaction checks and known limits"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/developer-tools--docs",children:"Developer Tools"})})," — CLI, registry and agent setup"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/getting-started--docs",children:"Getting Started"})})," — installation and setup"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/recipes-overview--docs",children:"Recipes"})})," — whole pages assembled from the library, plus a component → recipe index"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/foundation-design-tokens--docs",children:"Foundation / Design Tokens"})})," — colors, scales, and the live contrast audit"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/foundation-theme-system--docs",children:"Theme System"})})," — presets, dark mode, ",e.jsx(s.code,{children:"createTheme()"})]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/form-patterns--docs",children:"Form Patterns"})})," — form layout with validation examples"]}),`
`]}),`
`,e.jsxs(s.li,{children:[`
`,e.jsxs(s.p,{children:[e.jsx(s.strong,{children:e.jsx(s.a,{href:"?path=/docs/component-guidelines--docs",children:"Component Guidelines"})})," — API conventions and contribution guide"]}),`
`]}),`
`]}),`
`,e.jsxs(s.p,{children:["Use the ",e.jsx(s.strong,{children:"Theme"})," and ",e.jsx(s.strong,{children:"Mode"})," toolbar controls above to preview any story in all five presets, light and dark."]})]})}function p(n={}){const{wrapper:s}={...t(),...n.components};return s?e.jsx(s,{...n,children:e.jsx(r,{...n})}):r(n)}export{p as default};
