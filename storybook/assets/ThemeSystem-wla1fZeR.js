import{j as e}from"./jsx-runtime-reCDfXhB.js";import{u as d,M as t}from"./blocks-C4F7G5cL.js";import"./iframe-Bp0uo_EZ.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./index-haOIzeXM.js";function s(n){const r={code:"code",em:"em",h1:"h1",h2:"h2",li:"li",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...d(),...n.components};return e.jsxs(e.Fragment,{children:[e.jsx(t,{title:"Foundation/Theme System"}),`
`,e.jsx(r.h1,{id:"theme-system",children:"Theme System"}),`
`,e.jsxs(r.p,{children:["Arkite UI uses ",e.jsx(r.strong,{children:"HSL CSS variables"}),` for theming. All colors are defined as CSS custom properties,
making it easy to switch themes at runtime.`]}),`
`,e.jsx(r.h2,{id:"dark-mode",children:"Dark Mode"}),`
`,e.jsxs(r.p,{children:["Toggle dark mode by adding/removing the ",e.jsx(r.code,{children:"dark"})," class on ",e.jsx(r.code,{children:"<html>"}),":"]}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-ts",children:`// Toggle
document.documentElement.classList.toggle('dark')

// Set explicitly
document.documentElement.classList.add('dark')    // dark
document.documentElement.classList.remove('dark')  // light
`})}),`
`,e.jsx(r.h2,{id:"default-theme",children:"Default Theme"}),`
`,e.jsxs(r.p,{children:["Importing ",e.jsx(r.code,{children:"@arkite-ui/core/styles.css"}),` is all it takes — no JavaScript, no setup. The default theme is
ink on white: a warm near-black primary, warm-grey neutrals, an ochre focus ring, a 2px corner radius,
and cards separated by a border instead of a shadow. Saturated color is kept for status, data series
and focus.`]}),`
`,e.jsx(r.h2,{id:"preset-themes",children:"Preset Themes"}),`
`,e.jsxs(r.p,{children:["5 built-in presets: ",e.jsx(r.code,{children:"default"}),", ",e.jsx(r.code,{children:"violet"}),", ",e.jsx(r.code,{children:"neutral"}),", ",e.jsx(r.code,{children:"ocean"}),", ",e.jsx(r.code,{children:"forest"}),"."]}),`
`,e.jsxs(r.table,{children:[e.jsx(r.thead,{children:e.jsxs(r.tr,{children:[e.jsx(r.th,{children:"Preset"}),e.jsx(r.th,{children:"Look"})]})}),e.jsxs(r.tbody,{children:[e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"default"})}),e.jsx(r.td,{children:"Ink on white, ochre focus ring, 2px radius"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"violet"})}),e.jsx(r.td,{children:"Purple primary, teal accent, 8px radius — the previous default"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"neutral"})}),e.jsx(r.td,{children:"Zinc monochrome, 6px radius"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"ocean"})}),e.jsx(r.td,{children:"Blue tones, 8px radius"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"forest"})}),e.jsx(r.td,{children:"Green tones, 8px radius"})]})]})]}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-tsx",children:`import { themePresets, applyTheme, applyDarkTheme } from '@arkite-ui/core'

// Apply a preset
applyTheme(themePresets.ocean)

// Apply dark variant
applyDarkTheme(themePresets.ocean)
`})}),`
`,e.jsxs(r.p,{children:["A preset holds the theme tokens — colors and ",e.jsx(r.code,{children:"--radius"}),". It does ",e.jsx(r.strong,{children:"not"}),` hold the chart palette
(`,e.jsx(r.code,{children:"--chart-1"}),"…",e.jsx(r.code,{children:"--chart-5"}),") or anything about shadows, so ",e.jsx(r.code,{children:"applyTheme"})," leaves those as they are."]}),`
`,e.jsxs(r.p,{children:[e.jsx(r.strong,{children:"Known limitation of the toolbar's Theme switch:"})," it calls ",e.jsx(r.code,{children:"applyTheme"})," / ",e.jsx(r.code,{children:"applyDarkTheme"}),`, so it has
the same limits. Switching to `,e.jsx(r.code,{children:"violet"}),` in the toolbar repaints the tokens but keeps the default theme's
`,e.jsx(r.code,{children:"chart-1"})," and ",e.jsx(r.code,{children:"chart-3"}),`, and cards stay shadowless. To see the complete violet look, use the stylesheet
below.`]}),`
`,e.jsx(r.h2,{id:"keeping-the-previous-violet-look",children:"Keeping the Previous (Violet) Look"}),`
`,e.jsxs(r.p,{children:["Import the violet stylesheet ",e.jsx(r.strong,{children:"after"})," the library styles:"]}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-css",children:`@import '@arkite-ui/core/styles.css';
@import '@arkite-ui/core/themes/violet.css';
`})}),`
`,e.jsxs(r.p,{children:["It restores every theme token, the 8px radius, and ",e.jsx(r.code,{children:"--chart-1"})," / ",e.jsx(r.code,{children:"--chart-3"}),", for both ",e.jsx(r.code,{children:":root"}),` and
`,e.jsx(r.code,{children:".dark"}),`. Order matters: both files set the same variables with the same specificity, so imported
before `,e.jsx(r.code,{children:"styles.css"})," it changes nothing."]}),`
`,e.jsx(r.p,{children:"Three things it does not do:"}),`
`,e.jsxs(r.ul,{children:[`
`,e.jsxs(r.li,{children:["It cannot restore the card shadow. ",e.jsx(r.code,{children:"Card"}),` no longer has a shadow by default, and that is a prop, not
a token — pass `,e.jsx(r.code,{children:'shadow="sm"'})," on the cards that need one."]}),`
`,e.jsxs(r.li,{children:["Its ",e.jsx(r.code,{children:".dark"})," block sets ",e.jsx(r.code,{children:"--radius"})," too. Loaded through ",e.jsx(r.code,{children:"styles.css"}),", that does not move ",e.jsx(r.code,{children:"rounded-lg"}),` /
`,e.jsx(r.code,{children:"rounded-md"})," / ",e.jsx(r.code,{children:"rounded-sm"})," (all three are resolved on ",e.jsx(r.code,{children:":root"}),`; on the deprecated JS preset alone they
are not, see Radius in `,e.jsx(r.code,{children:"DESIGN.md"}),"), and an override on ",e.jsx(r.code,{children:":root"}),` placed after this file still applies
in both modes when the `,e.jsx(r.code,{children:"dark"})," class is on ",e.jsx(r.code,{children:"<html>"}),". The one place it shows: with the ",e.jsx(r.code,{children:"dark"}),` class on
a nested element, your own CSS that reads `,e.jsx(r.code,{children:"var(--radius)"})," directly inside that element gets ",e.jsx(r.code,{children:"0.5rem"}),`
rather than your `,e.jsx(r.code,{children:":root"})," override — repeat the override on ",e.jsx(r.code,{children:".dark"})," if you rely on that."]}),`
`,e.jsxs(r.li,{children:[`It does not bring back the old interaction signals. The focus outline, the link underline and the
bars that mark the current page and the selected tree row are component behavior, not tokens, so
they stay under every theme, in that theme's `,e.jsx(r.code,{children:"ring"})," / ",e.jsx(r.code,{children:"primary"})," colors."]}),`
`]}),`
`,e.jsx(r.h2,{id:"custom-themes",children:"Custom Themes"}),`
`,e.jsx(r.p,{children:"Create a theme from 1-2 hex colors:"}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-tsx",children:`import { createTheme, applyTheme } from '@arkite-ui/core'

const myTheme = createTheme({
  name: 'brand',
  primary: '#FF6B00',
  accent: '#00B4D8',
  radius: '0.75rem',
})

applyTheme(myTheme)
`})}),`
`,e.jsx(r.p,{children:"Foregrounds are computed from the actual WCAG contrast ratio — black or white, whichever reads better on your brand color, in both light and dark mode. Every generated pair is guaranteed to meet AA (4.5:1), so any hex value is safe."}),`
`,e.jsxs(r.p,{children:[e.jsx(r.code,{children:"createTheme()"})," builds on the ",e.jsx(r.strong,{children:"violet"}),` preset's neutrals, not on the default theme's: borders, muted
surfaces and text come out cool grey, and `,e.jsx(r.code,{children:"radius"})," defaults to ",e.jsx(r.code,{children:"0.5rem"}),`. The same input always gives
the same output, and it does not shift when the library's default changes. v0.25.0 changed it once,
on purpose:`]}),`
`,e.jsxs(r.ul,{children:[`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"input"})," follows violet's: control borders at 3:1 on ",e.jsx(r.code,{children:"background"})," and ",e.jsx(r.code,{children:"card"}),"."]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"ring"})," equals ",e.jsx(r.code,{children:"primary"})," unless the brand color is under 3:1 against ",e.jsx(r.code,{children:"background"}),", ",e.jsx(r.code,{children:"card"}),", ",e.jsx(r.code,{children:"muted"}),`,
`,e.jsx(r.code,{children:"secondary"}),` or a soft status fill — then it is the brand color with its lightness moved the fewest
whole points that pass (`,e.jsx(r.code,{children:"#10b981"})," light: ",e.jsx(r.code,{children:"160 84% 34%"}),", 3.36:1 on white instead of 2.59:1)."]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"link"})," (the primary as text, ",e.jsx(r.code,{children:"text-link"}),`) is derived the same way where a mode's primary is under
4.5:1 as text on `,e.jsx(r.code,{children:"background"}),", ",e.jsx(r.code,{children:"card"})," or ",e.jsx(r.code,{children:"muted"}),` — and then written in both modes, the other one
equal to its primary, so the `,e.jsx(r.code,{children:":root"})," value never stays in effect under ",e.jsx(r.code,{children:".dark"}),"."]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"primary-hover-mix: 0 0% 100%"}),` is added (in both modes) when the darkened primary hover would drop
a mode's foreground below 4.5:1 — bright brand colors with black text, mostly in dark mode — and
that mode's hover lightens instead.`]}),`
`]}),`
`,e.jsxs(r.p,{children:["Every other key is as in v0.24. A committed ",e.jsx(r.code,{children:"arkite-theme.css"}),` from an older version keeps the old
values (a missing `,e.jsx(r.code,{children:"--link"})," falls back to the primary) — re-run ",e.jsx(r.code,{children:"theme apply"}),"."]}),`
`,e.jsxs(r.p,{children:[`If you override CSS variables by hand instead, check the contrast ratios yourself. The
`,e.jsx(r.strong,{children:"Foundation / Design Tokens → Contrast Audit"}),` page audits the hex values exported by
`,e.jsx(r.code,{children:"@arkite-ui/core/tokens"}),` (the JS tokens for non-DOM targets). It does not read CSS variables, so it
reflects neither your overrides nor the default theme.`]}),`
`,e.jsxs(r.h2,{id:"theme-file-arkitethemejson",children:["Theme File (",e.jsx(r.code,{children:"arkite.theme.json"}),")"]}),`
`,e.jsxs(r.p,{children:["A brand copied as CSS variables into nine repos drifts, and nothing can tell you ",e.jsx(r.em,{children:"how much"}),". Commit the four inputs instead and generate the rest:"]}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-json",children:`{ "name": "acme", "primary": "#6a4dff", "accent": "#00b4d8", "radius": "0.5rem" }
`})}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-bash",children:`npx arkite-ui theme apply                      # → src/styles/arkite-theme.css
npx arkite-ui theme apply --print               # stdout, for a build pipeline
npx arkite-ui theme apply brand.json --out src/brand.css
npx arkite-ui theme apply --selector '[data-tenant="acme"]'   # scoped, per tenant
`})}),`
`,e.jsxs(r.p,{children:["Import the generated file ",e.jsx(r.strong,{children:"after"})," the library stylesheet. The file is marked generated — edit the JSON and re-run instead, so the artifact stays the source of truth."]}),`
`,e.jsxs(r.p,{children:["The ",e.jsx(r.strong,{children:"Foundation / Theme Playground"})," page produces this JSON interactively: pick colors, watch the components repaint, copy the file out."]}),`
`,e.jsx(r.p,{children:"Same generation is available in-process — server-safe, no components loaded:"}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-ts",children:`import { parseThemeFile, themeFileToCSS } from '@arkite-ui/core/theme'

const css = themeFileToCSS(parseThemeFile(JSON.parse(json)))
`})}),`
`,e.jsxs(r.p,{children:[e.jsx(r.code,{children:"parseThemeFile"})," is strict on purpose: ",e.jsx(r.code,{children:"createTheme"})," turns a malformed hex into ",e.jsx(r.code,{children:"NaN NaN% NaN%"})," and the failure only shows up as an unstyled app, so a bad value is rejected where it is written. Unknown keys are errors too — a typo'd ",e.jsx(r.code,{children:"primaryColor"})," would otherwise silently ship the default brand."]}),`
`,e.jsx(r.h2,{id:"ssr--style-tag",children:"SSR / Style Tag"}),`
`,e.jsx(r.p,{children:"Generate a CSS string for server-side rendering:"}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-tsx",children:`import { themeToCSS, themePresets } from '@arkite-ui/core'

const css = themeToCSS(themePresets.ocean)
// Returns: :root { --primary: 210 100% 45%; ... } .dark { ... }
`})}),`
`,e.jsx(r.h2,{id:"available-tokens",children:"Available Tokens"}),`
`,e.jsxs(r.table,{children:[e.jsx(r.thead,{children:e.jsxs(r.tr,{children:[e.jsx(r.th,{children:"Token"}),e.jsx(r.th,{children:"Light Default"}),e.jsx(r.th,{children:"Usage"})]})}),e.jsxs(r.tbody,{children:[e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--primary"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"24 10% 13%"})}),e.jsx(r.td,{children:"Main actions, CTA buttons"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--secondary"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"40 12% 93%"})}),e.jsx(r.td,{children:"Secondary buttons, backgrounds"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--accent"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"40 12% 93%"})}),e.jsx(r.td,{children:"Hover fill for menu items and rows"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--destructive"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"0 72% 51%"})}),e.jsx(r.td,{children:"Delete, error states"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--success"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"145 65% 42%"})}),e.jsx(r.td,{children:"Success states"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--warning"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"38 92% 50%"})}),e.jsx(r.td,{children:"Warning states"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--info"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"217 91% 55%"})}),e.jsx(r.td,{children:"Informational states"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--muted"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"40 12% 95%"})}),e.jsx(r.td,{children:"Muted text, subtle backgrounds"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--background"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"0 0% 100%"})}),e.jsx(r.td,{children:"Page background"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--foreground"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"24 10% 12%"})}),e.jsx(r.td,{children:"Main text color"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--border"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"35 10% 87%"})}),e.jsx(r.td,{children:"Border color"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--ring"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"30 70% 40%"})}),e.jsxs(r.td,{children:["Focus outline only (ochre; not the same color as ",e.jsx(r.code,{children:"--primary"}),")"]})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--primary-hover-mix"})}),e.jsx(r.td,{children:"unset (black)"}),e.jsxs(r.td,{children:["Optional: what the primary hover mixes 12% of; ",e.jsx(r.code,{children:"createTheme()"})," sets ",e.jsx(r.code,{children:"0 0% 100%"})," where the hover has to lighten. Only counts on ",e.jsx(r.code,{children:":root"})]})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--color-primary-hover-mix"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"hsl(var(--primary-hover-mix, 0 0% 0%))"})}),e.jsxs(r.td,{children:["Not a theme token: the direction resolved on ",e.jsx(r.code,{children:":root"})," and inherited. Set it on a subtree to change that subtree's direction (",e.jsx(r.code,{children:"applyTheme(theme, el)"})," sets it for you)"]})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--radius"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"0.125rem"})}),e.jsx(r.td,{children:"Border radius base"})]})]})]}),`
`,e.jsxs(r.p,{children:[e.jsx(r.code,{children:"rounded-lg"})," is ",e.jsx(r.code,{children:"--radius"}),"; ",e.jsx(r.code,{children:"rounded-md"})," and ",e.jsx(r.code,{children:"rounded-sm"}),` step down by 2px and 4px but never below
`,e.jsx(r.code,{children:"min(--radius, 2px)"}),", so in the default theme all three are 2px. All three steps are resolved on ",e.jsx(r.code,{children:":root"}),`
and inherited: overriding `,e.jsx(r.code,{children:"--radius"}),` on a nested element changes none of them there (only CSS that
reads `,e.jsx(r.code,{children:"var(--radius)"})," directly sees the nested value). That is with ",e.jsx(r.code,{children:"styles.css"}),`; on the deprecated
JS preset alone the steps resolve on each element instead (see Radius in `,e.jsx(r.code,{children:"DESIGN.md"}),`). To change the
corners, set `,e.jsx(r.code,{children:"--radius"})," on ",e.jsx(r.code,{children:":root"}),"."]}),`
`,e.jsxs(r.p,{children:["Each status color (",e.jsx(r.code,{children:"success"}),", ",e.jsx(r.code,{children:"warning"}),", ",e.jsx(r.code,{children:"destructive"}),", ",e.jsx(r.code,{children:"info"}),") also has a ",e.jsx(r.strong,{children:"soft layer"}),`
for pale, tinted surfaces (Alert, Toast, soft Badge):`]}),`
`,e.jsxs(r.table,{children:[e.jsx(r.thead,{children:e.jsxs(r.tr,{children:[e.jsx(r.th,{children:"Token"}),e.jsx(r.th,{children:"Light Default (success)"}),e.jsx(r.th,{children:"Usage"})]})}),e.jsxs(r.tbody,{children:[e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--{status}-soft"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"138 76% 97%"})}),e.jsx(r.td,{children:"Pale status background"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--{status}-soft-foreground"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"143 64% 24%"})}),e.jsx(r.td,{children:"Readable text on the soft background"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"--{status}-border"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"141 79% 85%"})}),e.jsx(r.td,{children:"Pale status border"})]})]})]}),`
`,e.jsxs(r.p,{children:["Use them via utilities like ",e.jsx(r.code,{children:"bg-success-soft"}),", ",e.jsx(r.code,{children:"text-info-soft-foreground"}),", ",e.jsx(r.code,{children:"border-warning-border"}),"."]}),`
`,e.jsx(r.h2,{id:"elevation-shadows",children:"Elevation Shadows"}),`
`,e.jsxs(r.p,{children:[`Layers on the page are separated by a 1px border; shadows are for things that float above it.
`,e.jsx(r.code,{children:"Card"})," has no shadow unless you pass ",e.jsx(r.code,{children:'shadow="sm" | "md" | "lg"'}),` (hoverable and clickable cards
still lift to `,e.jsx(r.code,{children:"shadow-md"})," on hover)."]}),`
`,e.jsxs(r.table,{children:[e.jsx(r.thead,{children:e.jsxs(r.tr,{children:[e.jsx(r.th,{children:"Token"}),e.jsx(r.th,{children:"Use Case"})]})}),e.jsxs(r.tbody,{children:[e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-xs"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"Kbd"})})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-sm"})}),e.jsxs(r.td,{children:["Selected option of ",e.jsx(r.code,{children:"Tabs"})," (default variant), ",e.jsx(r.code,{children:"SegmentedControl"}),", ",e.jsx(r.code,{children:"ViewToggle"}),"; ",e.jsx(r.code,{children:"Switch"})," thumb; solid ",e.jsx(r.code,{children:"Button"})," variants"]})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-md"})}),e.jsxs(r.td,{children:[e.jsx(r.code,{children:"Tooltip"}),"; ",e.jsx(r.code,{children:"Card"})," on hover when hoverable or clickable"]})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-lg"})}),e.jsxs(r.td,{children:[e.jsx(r.code,{children:"Popover"}),", ",e.jsx(r.code,{children:"DropdownMenu"}),", ",e.jsx(r.code,{children:"Combobox"}),", ",e.jsx(r.code,{children:"DatePicker"}),", ",e.jsx(r.code,{children:"Toast"})]})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-xl"})}),e.jsxs(r.td,{children:[e.jsx(r.code,{children:"Modal"}),", ",e.jsx(r.code,{children:"Drawer"})]})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-2xl"})}),e.jsx(r.td,{children:e.jsx(r.code,{children:"CommandPalette"})})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-sticky-left"})}),e.jsx(r.td,{children:"Table sticky action column separator"})]}),e.jsxs(r.tr,{children:[e.jsx(r.td,{children:e.jsx(r.code,{children:"shadow-sticky-header"})}),e.jsx(r.td,{children:"Table sticky header bottom hairline"})]})]})]}),`
`,e.jsx(r.h2,{id:"overriding-tokens",children:"Overriding Tokens"}),`
`,e.jsx(r.p,{children:"Override any token in your project's CSS:"}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-css",children:`:root {
  --primary: 210 100% 50%;
  --ring: 210 100% 50%;
  --radius: 0.75rem;
}
`})}),`
`,e.jsxs(r.p,{children:["Set ",e.jsx(r.code,{children:"--ring"})," together with ",e.jsx(r.code,{children:"--primary"}),` if the focus ring should follow your brand — in the default
theme the two are different colors.`]}),`
`,e.jsxs(r.p,{children:["Set the brand color on ",e.jsx(r.code,{children:"--primary"})," (HSL channels) at ",e.jsx(r.code,{children:":root"})," / ",e.jsx(r.code,{children:"html"}),` level, or by generating it with
`,e.jsx(r.code,{children:"createTheme()"})," (recommended). Setting Tailwind's ",e.jsx(r.code,{children:"--color-primary"}),` directly also works when it is
written in `,e.jsx(r.code,{children:"@theme { --color-primary: #2563eb; }"}),", a ",e.jsx(r.code,{children:":root"})," (or ",e.jsx(r.code,{children:"html"}),") rule, a ",e.jsx(r.code,{children:":root"}),` rule in
`,e.jsx(r.code,{children:"@layer base"}),`, or a stylesheet loaded before the library's; the primary hover darkens as in any
other theme. For a brand on part of the page (a tenant section, an embedded widget), set
`,e.jsx(r.code,{children:"--color-primary"})," on an element inside ",e.jsx(r.code,{children:"<body>"}),`: everything inside it gets that brand's own hover.
Put it on a wrapper around the buttons, not on a button itself — the hover direction is taken from
the parent element. `,e.jsx(r.code,{children:"--primary"})," alone on a subtree does not change the fill (",e.jsx(r.code,{children:"--color-primary"}),`
resolves on `,e.jsx(r.code,{children:":root"}),"); write ",e.jsx(r.code,{children:"--primary: …; --color-primary: hsl(var(--primary));"}),` together. The
hover direction works the same way: `,e.jsx(r.code,{children:"--primary-hover-mix"}),` on a subtree has no effect, and a nested
`,e.jsx(r.code,{children:".dark"}),` keeps the page's direction. To give a subtree another direction, set
`,e.jsx(r.code,{children:"--color-primary-hover-mix"})," on it (for example ",e.jsx(r.code,{children:"black"})," for a white-text brand under a ",e.jsx(r.code,{children:"createTheme()"}),`
dark mode that lightens).`]}),`
`,e.jsxs(r.p,{children:["For a whole theme on part of the page, call ",e.jsx(r.code,{children:"applyTheme(theme, el)"})," (or ",e.jsx(r.code,{children:"applyDarkTheme(theme, el)"}),`)
on that element. On an element inside `,e.jsx(r.code,{children:"<body>"})," (an app's ",e.jsx(r.code,{children:"#root"}),`, a tenant section) it writes the
theme's tokens and also `,e.jsx(r.code,{children:"el"}),`'s
`,e.jsx(r.code,{children:"--color-primary"}),", ",e.jsx(r.code,{children:"--color-primary-foreground"})," and ",e.jsx(r.code,{children:"--color-primary-hover-mix"}),` as literal colors in
its inline style, so the primary buttons inside paint the theme's primary and hover in the theme's
own direction (black unless the theme has `,e.jsx(r.code,{children:"primary-hover-mix"}),`; the default ink still lightens) —
whatever the page's theme, a theme file's `,e.jsx(r.code,{children:".dark"})," rules or ",e.jsx(r.code,{children:"el"}),`'s own classes say. No CSS of your own
is needed. Applying another theme to `,e.jsx(r.code,{children:"el"}),` replaces all three; remove those inline properties (or the
`,e.jsx(r.code,{children:"style"})," attribute) to take the theme off. Only these three change: every other token (",e.jsx(r.code,{children:"ring"}),`,
`,e.jsx(r.code,{children:"input"}),", ",e.jsx(r.code,{children:"link"}),", background, borders, ",e.jsx(r.code,{children:"secondary"}),` …) keeps the page's value — links and the current
navigation item (`,e.jsx(r.code,{children:"text-link"}),") inside keep the page's link color — and portals mounted on ",e.jsx(r.code,{children:"<body>"}),`
(Modal, Popover, Toast) are outside the subtree and keep the page's primary and hover. On `,e.jsx(r.code,{children:"<html>"}),`
and on `,e.jsx(r.code,{children:"<body>"}),` itself it writes the theme's tokens only, as in v0.24: apply a whole-page theme to
`,e.jsx(r.code,{children:"<html>"})," and a subtree theme to an element inside ",e.jsx(r.code,{children:"<body>"}),`. Without JavaScript, write the same three
as literal colors in a rule on the subtree:`]}),`
`,e.jsx(r.pre,{children:e.jsx(r.code,{className:"language-css",children:`/* the violet preset, light mode */
.tenant {
  --color-primary: hsl(250 100% 65%);
  --color-primary-foreground: hsl(0 0% 100%);
  --color-primary-hover-mix: hsl(0 0% 0%);
}
`})}),`
`,e.jsxs(r.p,{children:["Literals, not ",e.jsx(r.code,{children:"hsl(var(--primary))"}),": then neither the order of the stylesheets nor a ",e.jsx(r.code,{children:".dark"}),` rule
matching the subtree can change them.`]}),`
`,e.jsx(r.h2,{id:"interaction-signals",children:"Interaction Signals"}),`
`,e.jsx(r.p,{children:`Focus, hover, the current page, links and selection look the same in every theme; only their colors
follow the tokens.`}),`
`,e.jsxs(r.ul,{children:[`
`,e.jsxs(r.li,{children:[e.jsx(r.strong,{children:"Focus"})," is a 2px, solid, opaque outline in ",e.jsx(r.code,{children:"--ring"}),", shown on keyboard focus (",e.jsx(r.code,{children:":focus-visible"}),`)
only — 2px clear of buttons and checkboxes, flush with inputs and packed items. In custom
components write `,e.jsx(r.code,{children:"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"}),`,
never `,e.jsx(r.code,{children:"outline-none"})," or a translucent ",e.jsx(r.code,{children:"ring-ring/40"}),"."]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.strong,{children:"Primary hover"})," is the fill 12% darker (",e.jsx(r.code,{children:"--color-primary-hover"}),`). The default theme in light mode
is the one exception: its ink primary would barely change, so it lightens instead, wherever the
primary actually painted is that ink. A `,e.jsx(r.code,{children:"createTheme()"}),` theme lightens in a mode where its text
would drop below 4.5:1 on the darker shade (`,e.jsx(r.code,{children:"primary-hover-mix"}),`); that direction resolves on
`,e.jsx(r.code,{children:":root"})," as ",e.jsx(r.code,{children:"--color-primary-hover-mix"}),", so a nested ",e.jsx(r.code,{children:".dark"}),` keeps the page's hover. A brand color set on
`,e.jsx(r.code,{children:"--color-primary"})," of an element inside ",e.jsx(r.code,{children:"<body>"}),` gets its own hover for everything inside it. The
ink exception and the subtree hover need a browser with style queries on custom properties
(verified in Chromium and WebKit); browsers without them use the hover computed on `,e.jsx(r.code,{children:":root"}),". Override ",e.jsx(r.code,{children:"--color-primary-hover"})," on ",e.jsx(r.code,{children:":root"}),`
(everywhere), on `,e.jsx(r.code,{children:"<body>"}),` (everything inside it) or on a subtree (that subtree only). On the default
ink only, an override equal to the default darkening,
`,e.jsx(r.code,{children:"color-mix(in oklab, var(--color-primary) 88%, black)"}),`, cannot be told apart from the default and
stays lightened; use a different value (a concrete color or another percentage).`]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.strong,{children:"The current page"})," in ",e.jsx(r.code,{children:"Sidebar"}),", the ",e.jsx(r.code,{children:"AdminLayout"})," rail and ",e.jsx(r.code,{children:"Navbar"}),` is marked by a 2px
`,e.jsx(r.code,{children:"--primary"})," bar, and the selected ",e.jsx(r.code,{children:"Tree"})," row by a 2px ",e.jsx(r.code,{children:"--accent-foreground"})," bar on its ",e.jsx(r.code,{children:"accent"}),`
fill. Text links (`,e.jsx(r.code,{children:'variant="link"'}),") are underlined at rest."]}),`
`,e.jsxs(r.li,{children:[e.jsx(r.code,{children:"--ring"})," is for focus only; do not use it to mark selection or the current page."]}),`
`]}),`
`,e.jsxs(r.p,{children:[e.jsx(r.code,{children:"DESIGN.md"})," has the full rules."]})]})}function j(n={}){const{wrapper:r}={...d(),...n.components};return r?e.jsx(r,{...n,children:e.jsx(s,{...n})}):s(n)}export{j as default};
