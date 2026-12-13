import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as i,M as o}from"./blocks-CCs1sD02.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function s(t){const n={a:"a",code:"code",h1:"h1",h2:"h2",li:"li",ol:"ol",p:"p",pre:"pre",...i(),...t.components};return e.jsxs(e.Fragment,{children:[e.jsx(o,{title:"Developer Tools"}),`
`,e.jsx(n.h1,{id:"build-and-verify-a-page",children:"Build and verify a page"}),`
`,e.jsxs(n.ol,{children:[`
`,e.jsxs(n.li,{children:["Follow ",e.jsx(n.a,{href:"?path=/docs/getting-started--docs",children:"Getting Started"})," once. For an existing app, keep current imports and choose only the sections you need."]}),`
`,e.jsxs(n.li,{children:["Run the installed CLI in your project. Inspect ",e.jsx(n.code,{children:"registry.json"})," for each entry's ",e.jsx(n.code,{children:"when"})," and ",e.jsx(n.code,{children:"notWhen"})," fields."]}),`
`,e.jsx(n.li,{children:"Edit the copied TSX, replace fixtures, translate labels and connect callbacks. Existing copies stay under your control."}),`
`,e.jsxs(n.li,{children:["Use Storybook's Theme and Mode controls, keyboard navigation and ",e.jsx(n.a,{href:"?path=/docs/accessibility--docs",children:"manual checks"})," before shipping."]}),`
`]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`npx arkite-ui add
npx arkite-ui add selectable-list --name ProjectPicker
npx arkite-ui add trend-summary --out src/widgets/TrendSummary.tsx
npx arkite-ui add server-side-table
`})}),`
`,e.jsxs(n.p,{children:["Blocks default to ",e.jsx(n.code,{children:"src/components"})," and recipes to ",e.jsx(n.code,{children:"src/pages"}),". Choose another path to preserve edits. The CLI requires explicit ",e.jsx(n.code,{children:"--force"})," to overwrite a file."]}),`
`,e.jsx(n.h2,{id:"give-a-coding-agent-the-installed-contract",children:"Give a coding agent the installed contract"}),`
`,e.jsxs(n.p,{children:["Start with ",e.jsx(n.code,{children:"node_modules/@arkite-ui/core/llms.txt"}),". Use ",e.jsx(n.code,{children:"llms-full.txt"})," for exact signatures, ",e.jsx(n.code,{children:"DESIGN.md"})," for composition and interaction decisions, and ",e.jsx(n.code,{children:"registry.json"})," for source files. Match the installed package version throughout."]})]})}function x(t={}){const{wrapper:n}={...i(),...t.components};return n?e.jsx(n,{...t,children:e.jsx(s,{...t})}):s(t)}export{x as default};
