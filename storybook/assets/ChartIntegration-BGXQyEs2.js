import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as s,M as i}from"./blocks-CCs1sD02.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function n(r){const t={a:"a",code:"code",h1:"h1",h2:"h2",li:"li",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...s(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(i,{title:"Foundation/Chart Integration"}),`
`,e.jsx(t.h1,{id:"chart-integration",children:"Chart Integration"}),`
`,e.jsxs(t.p,{children:["Arkite UI provides ",e.jsx(t.strong,{children:"chart color tokens"}),` and a compact Sparkline. This keeps the library lightweight
while ensuring all projects share a unified data visualization palette.`]}),`
`,e.jsxs(t.p,{children:["Try the optional ",e.jsx(t.a,{href:"?path=/story/extensions-charts--overview",children:"Charts preview"})," for full dashboards. Its views share these tokens. The examples below are for direct engine integrations."]}),`
`,e.jsx(t.h2,{id:"chart-colors",children:"Chart Colors"}),`
`,e.jsx(t.p,{children:"5 semantic colors that adapt to light/dark mode:"}),`
`,e.jsxs(t.table,{children:[e.jsx(t.thead,{children:e.jsxs(t.tr,{children:[e.jsx(t.th,{children:"Token"}),e.jsx(t.th,{children:"CSS Variable"}),e.jsx(t.th,{children:"Light"}),e.jsx(t.th,{children:"Dark"}),e.jsx(t.th,{children:"Use Case"})]})}),e.jsxs(t.tbody,{children:[e.jsxs(t.tr,{children:[e.jsx(t.td,{children:e.jsx(t.code,{children:"chart-1"})}),e.jsx(t.td,{children:e.jsx(t.code,{children:"--chart-1"})}),e.jsx(t.td,{children:"Ochre"}),e.jsx(t.td,{children:"Lighter ochre"}),e.jsx(t.td,{children:"Primary metric"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:e.jsx(t.code,{children:"chart-2"})}),e.jsx(t.td,{children:e.jsx(t.code,{children:"--chart-2"})}),e.jsx(t.td,{children:"Teal"}),e.jsx(t.td,{children:"Lighter teal"}),e.jsx(t.td,{children:"Secondary metric"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:e.jsx(t.code,{children:"chart-3"})}),e.jsx(t.td,{children:e.jsx(t.code,{children:"--chart-3"})}),e.jsx(t.td,{children:"Olive"}),e.jsx(t.td,{children:"Lighter olive"}),e.jsx(t.td,{children:"Tertiary metric"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:e.jsx(t.code,{children:"chart-4"})}),e.jsx(t.td,{children:e.jsx(t.code,{children:"--chart-4"})}),e.jsx(t.td,{children:"Violet"}),e.jsx(t.td,{children:"Lighter violet"}),e.jsx(t.td,{children:"Fourth metric"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:e.jsx(t.code,{children:"chart-5"})}),e.jsx(t.td,{children:e.jsx(t.code,{children:"--chart-5"})}),e.jsx(t.td,{children:"Blue"}),e.jsx(t.td,{children:"Lighter blue"}),e.jsx(t.td,{children:"Fifth metric"})]})]})]}),`
`,e.jsxs(t.p,{children:[e.jsx(t.code,{children:"chart-1"})," is ochre and ",e.jsx(t.code,{children:"chart-3"})," is olive so that the first series is not mistaken for ",e.jsx(t.code,{children:"warning"}),`
(amber): any two of the five are at least ΔE00 15 apart in both modes, and `,e.jsx(t.code,{children:"chart-1"}),` keeps that
distance from `,e.jsx(t.code,{children:"warning"})," and ",e.jsx(t.code,{children:"destructive"}),"."]}),`
`,e.jsxs(t.p,{children:[`The chart palette belongs to the stylesheet, not to the theme presets. The five built-in presets
(`,e.jsx(t.code,{children:"default"}),", ",e.jsx(t.code,{children:"violet"}),", ",e.jsx(t.code,{children:"neutral"}),", ",e.jsx(t.code,{children:"ocean"}),", ",e.jsx(t.code,{children:"forest"}),"), ",e.jsx(t.code,{children:"createTheme()"})," and ",e.jsx(t.code,{children:"applyTheme()"}),` do not touch
`,e.jsx(t.code,{children:"--chart-N"}),`, so switching presets at runtime — including with the Storybook toolbar — keeps these
colors. `,e.jsx(t.code,{children:"@arkite-ui/core/themes/violet.css"})," is the exception: it restores the ",e.jsx(t.code,{children:"chart-1"}),` (purple)
and `,e.jsx(t.code,{children:"chart-3"})," (amber) of the previous default."]}),`
`,e.jsx(t.h2,{id:"usage-with-recharts",children:"Usage with Recharts"}),`
`,e.jsx(t.pre,{children:e.jsx(t.code,{className:"language-tsx",children:`import { chartColors } from '@arkite-ui/core'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

function RevenueChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="revenue" fill={chartColors[1]} />
        <Bar dataKey="cost" fill={chartColors[2]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
`})}),`
`,e.jsx(t.h2,{id:"usage-with-multiple-datasets",children:"Usage with Multiple Datasets"}),`
`,e.jsx(t.pre,{children:e.jsx(t.code,{className:"language-tsx",children:`import { chartColorList } from '@arkite-ui/core'

// Map datasets to colors automatically
const datasets = ['revenue', 'cost', 'profit', 'tax', 'net']

const chart = <BarChart data={data}>
  {datasets.map((key, i) => (
    <Bar key={key} dataKey={key} fill={chartColorList[i]} />
  ))}
</BarChart>
`})}),`
`,e.jsx(t.h2,{id:"usage-in-tailwind-classes",children:"Usage in Tailwind Classes"}),`
`,e.jsx(t.p,{children:"Chart colors are also available as Tailwind utilities:"}),`
`,e.jsx(t.pre,{children:e.jsx(t.code,{className:"language-tsx",children:`// Legend items
<span className="h-3 w-3 rounded-full bg-chart-1" />
;<span className="h-3 w-3 rounded-full bg-chart-2" />
`})}),`
`,e.jsx(t.h2,{id:"custom-chart-tooltip",children:"Custom Chart Tooltip"}),`
`,e.jsx(t.p,{children:"Style Recharts tooltips to match Arkite UI:"}),`
`,e.jsx(t.pre,{children:e.jsx(t.code,{className:"language-tsx",children:`function CustomTooltip({ active, payload, label }) {
  if (!active || !payload) return null
  return (
    <div className="rounded-lg border bg-card p-3 shadow-md">
      <p className="text-sm font-medium">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-sm text-muted-foreground">
          <span style={{ color: entry.color }}>●</span> {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  )
}

<BarChart>
  <Tooltip content={<CustomTooltip />} />
</BarChart>
`})}),`
`,e.jsx(t.h2,{id:"overriding-chart-colors",children:"Overriding Chart Colors"}),`
`,e.jsx(t.p,{children:"Override per-project in your CSS:"}),`
`,e.jsx(t.pre,{children:e.jsx(t.code,{className:"language-css",children:`:root {
  --chart-1: 210 100% 50%;  /* custom blue */
  --chart-2: 340 80% 55%;   /* custom pink */
}
`})}),`
`,e.jsx(t.h2,{id:"why-not-wrap-recharts",children:"Why Not Wrap Recharts?"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"Bundle size"})," — load the chart engine only on routes using it"]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"API surface"})," — Chart requirements vary wildly (line, bar, pie, area, funnel, treemap)"]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.strong,{children:"Customization"})," — Wrapping Recharts limits its flexibility, defeating its purpose"]}),`
`]}),`
`,e.jsxs(t.p,{children:["Arkite UI provides the ",e.jsx(t.strong,{children:"visual standard"})," (colors, tooltip style). Each project brings its own charting library."]})]})}function j(r={}){const{wrapper:t}={...s(),...r.components};return t?e.jsx(t,{...r,children:e.jsx(n,{...r})}):n(r)}export{j as default};
