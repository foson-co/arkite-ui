import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as t,M as r}from"./blocks-CCs1sD02.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function s(i){const n={blockquote:"blockquote",code:"code",h1:"h1",h2:"h2",h3:"h3",p:"p",pre:"pre",strong:"strong",...t(),...i.components};return e.jsxs(e.Fragment,{children:[e.jsx(r,{title:"Getting Started"}),`
`,e.jsx(n.h1,{id:"getting-started",children:"Getting Started"}),`
`,e.jsxs(n.blockquote,{children:[`
`,e.jsxs(n.p,{children:["This Storybook includes workspace previews. Use matching local builds for preview features. DataTable and DataGrid live in ",e.jsx(n.code,{children:"@arkite-ui/datagrid"})," and require ",e.jsx(n.code,{children:"@arkite-ui/datagrid/styles.css"})," after Core styles."]}),`
`]}),`
`,e.jsx(n.h2,{id:"installation",children:"Installation"}),`
`,e.jsx(n.h3,{id:"recommended-one-shot-setup",children:"Recommended: one-shot setup"}),`
`,e.jsx(n.p,{children:"Installs the package and its required peer dependencies, then writes the Tailwind v4 theme CSS and a theme setup helper:"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`npx @arkite-ui/core init
`})}),`
`,e.jsx(n.p,{children:"Two more commands complete a new project. Run them when you reach the matching step — the brand, then the first page:"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:"npx arkite-ui theme apply    # arkite.theme.json → CSS variables (see Theme System)\nnpx arkite-ui add            # list blocks and whole-page recipes; `add <name>` copies one in\n"})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.code,{children:"add"})," matters more than it looks. Picking a component is the easy half; knowing which ones go together, who owns which piece of state, and which pairings break is the half that costs time. Each recipe is a tested answer to one page shape — install it and edit, rather than assembling from scratch."]}),`
`,e.jsx(n.h3,{id:"manual-install",children:"Manual install"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`pnpm add @arkite-ui/core
`})}),`
`,e.jsx(n.h3,{id:"peer-dependencies",children:"Peer Dependencies"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`pnpm add react react-dom tailwindcss zustand lucide-react
`})}),`
`,e.jsx(n.p,{children:"Optional (for animated components):"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`pnpm add framer-motion
`})}),`
`,e.jsx(n.h2,{id:"setup",children:"Setup"}),`
`,e.jsx(n.h3,{id:"1-import-css",children:"1. Import CSS"}),`
`,e.jsxs(n.p,{children:["In your app's entry point (e.g. ",e.jsx(n.code,{children:"main.tsx"})," or ",e.jsx(n.code,{children:"layout.tsx"}),"):"]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import '@arkite-ui/core/styles.css'
`})}),`
`,e.jsx(n.p,{children:"This includes all theme tokens, base styles, and utility classes."}),`
`,e.jsx(n.h3,{id:"2-tailwind-css-v4",children:"2. Tailwind CSS v4"}),`
`,e.jsxs(n.p,{children:["Arkite UI uses ",e.jsx(n.strong,{children:"Tailwind CSS v4"}),". Your project's CSS file should import Tailwind:"]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-css",children:`@import "tailwindcss";
@import "@arkite-ui/core/styles.css";
`})}),`
`,e.jsx(n.h3,{id:"3-use-components",children:"3. Use Components"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Button, Input, Badge } from '@arkite-ui/core'
import { DataTable } from '@arkite-ui/datagrid'

function App() {
  return (
    <Button variant="primary" onClick={() => alert('Hello!')}>
      Click me
    </Button>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"tooltipprovider",children:"TooltipProvider"}),`
`,e.jsxs(n.p,{children:["If you use any Tooltip components, wrap your app with ",e.jsx(n.code,{children:"TooltipProvider"}),":"]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { TooltipProvider } from '@arkite-ui/core'

function App() {
  return (
    <TooltipProvider>
      {/* your app */}
    </TooltipProvider>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"local-development-npm-link",children:"Local Development (npm link)"}),`
`,e.jsx(n.p,{children:"For consuming projects during local development:"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`# In arkite-ui directory
pnpm link

# In your project
pnpm link @arkite-ui/core
`})})]})}function m(i={}){const{wrapper:n}={...t(),...i.components};return n?e.jsx(n,{...i,children:e.jsx(s,{...i})}):s(i)}export{m as default};
