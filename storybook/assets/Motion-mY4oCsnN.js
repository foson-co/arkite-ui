import{j as e}from"./jsx-runtime-DgecpEhr.js";import{u as i,M as s}from"./blocks-BDPsqiAB.js";import"./iframe-DIm8VxNC.js";import"./preload-helper-PPVm8Dsz.js";import"./index-Dg5YT6hJ.js";import"./index-CJCXX_Jh.js";import"./index-C5e27e_H.js";function t(o){const n={a:"a",code:"code",h1:"h1",h2:"h2",li:"li",p:"p",pre:"pre",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...i(),...o.components};return e.jsxs(e.Fragment,{children:[e.jsx(s,{title:"Extensions/Motion/Overview"}),`
`,e.jsx(n.h1,{id:"motion",children:"Motion"}),`
`,e.jsx(n.p,{children:"Use Motion when a transition helps users follow a change of context. Keep the default Core controls for screens that need no extra animation."}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Task"}),e.jsx(n.th,{children:"Core"}),e.jsx(n.th,{children:"Motion"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Confirm a decision"}),e.jsx(n.td,{children:"Modal"}),e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/docs/feedback-animatedmodal--docs",children:"AnimatedModal"})})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Edit beside a list"}),e.jsx(n.td,{children:"Drawer"}),e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/docs/feedback-animateddrawer--docs",children:"AnimatedDrawer"})})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:"Report an outcome"}),e.jsx(n.td,{children:"ToastContainer"}),e.jsx(n.td,{children:e.jsx(n.a,{href:"?path=/docs/feedback-animatedtoast--docs",children:"AnimatedToastContainer"})})]})]})]}),`
`,e.jsx(n.h2,{id:"choose-an-entry",children:"Choose an entry"}),`
`,e.jsxs(n.p,{children:["The new ",e.jsx(n.code,{children:"@arkite-ui/motion"})," package is available in the local build. Use the Core, Hooks and Motion tarballs from the same build. The published Core 0.28.0 lacks the extension entry. Existing applications can keep ",e.jsx(n.code,{children:"@arkite-ui/core/motion"})," without installing the new packages."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { AnimatedDrawer, AnimatedToastContainer } from '@arkite-ui/motion'
`})}),`
`,e.jsxs(n.p,{children:["Use one entry per application to avoid bundling the animation components twice. For a CSS transition that only needs the motion preference, import ",e.jsx(n.code,{children:"useReducedMotion"})," from ",e.jsx(n.code,{children:"@arkite-ui/hooks"})," or the updated Core root."]}),`
`,e.jsx(n.h2,{id:"add-motion-to-an-existing-core-project",children:"Add Motion to an existing Core project"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-bash",children:`pnpm add framer-motion
`})}),`
`,e.jsx(n.p,{children:"Import the animated component in the route that needs it. The Core locale provider supplies the translated controls."}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Button, useDisclosure } from '@arkite-ui/core'
import { AnimatedModal } from '@arkite-ui/core/motion'

export function ReportDetails() {
  const panel = useDisclosure()
  return (
    <>
      <Button onClick={panel.open}>Report details</Button>
      <AnimatedModal open={panel.opened} onClose={panel.close} title="Report details">
        <p>The latest report includes all approved entries.</p>
        <Button onClick={panel.close}>Done</Button>
      </AnimatedModal>
    </>
  )
}
`})}),`
`,e.jsx(n.h2,{id:"keep-behavior-consistent",children:"Keep behavior consistent"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:["Mount one notification container. To animate existing notifications, replace ",e.jsx(n.code,{children:"ToastContainer"})," with ",e.jsx(n.code,{children:"AnimatedToastContainer"}),". Core's ",e.jsx(n.code,{children:"toast()"})," and the Motion entry's ",e.jsx(n.code,{children:"useAnimatedToast()"})," share the same queue."]}),`
`,e.jsxs(n.li,{children:["Keep ",e.jsx(n.code,{children:"LocaleProvider"})," above the animated surface. The modal and drawer restore focus when closed."]}),`
`,e.jsxs(n.li,{children:["The animated components respect reduced motion. Use ",e.jsx(n.code,{children:"useReducedMotion"})," from the Motion entry when adding a custom transition. Keep actions available without waiting for animation completion."]}),`
`]}),`
`,e.jsx(n.h2,{id:"interactive-examples",children:"Interactive examples"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.a,{href:"?path=/story/extensions-motion-playground--presence",children:"Presence"})," compares eight Transition presets, separate enter and exit timings and the instant path."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.a,{href:"?path=/story/extensions-motion-playground--dashboard",children:"Dashboard"})," combines FloatingIndicator, RollingNumber, Collapse and Spoiler."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.a,{href:"?path=/story/extensions-motion-playground--workflow",children:"Workflow"})," lets you reorder sections by handle or button, change pages, and add or remove preview rows."]}),`
`]}),`
`,e.jsxs(n.p,{children:["Use ",e.jsx(n.code,{children:"motionTokens.duration"})," and ",e.jsx(n.code,{children:"motionTiming('standard')"})," from ",e.jsx(n.code,{children:"@arkite-ui/core/tokens"})," to share the timing scale. Component duration props take milliseconds. The system's reduced motion preference overrides the animation duration."]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Collapse, Transition } from '@arkite-ui/core'

<Collapse expanded={expanded} keepMounted>
  <div className="p-4">Advanced filters</div>
</Collapse>

<Transition mounted={opened} transition="fade-up" duration={200} exitDuration={150}>
  {(style) => <div style={style}>Summary</div>}
</Transition>
`})}),`
`,e.jsxs(n.p,{children:["For a custom layout, spread ",e.jsx(n.code,{children:"useCollapse({ expanded, axis: 'horizontal' }).collapseProps"})," on an unpadded div. Render the div while the hook's ",e.jsx(n.code,{children:"mounted"})," flag is true. Use Spoiler only for prose. Keep focusable controls in Collapse."]}),`
`,e.jsx(n.h2,{id:"optional-motion-components",children:"Optional Motion components"}),`
`,e.jsx(n.p,{children:"AnimatedList, AnimatedReorder and AnimatedPage are exclusive to the standalone package. Keep item keys stable across sorting and insertions. Provide translated button labels and move announcements. Keep navigation and page focus in your application."}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { AnimatedReorder } from '@arkite-ui/motion'

<AnimatedReorder
  items={sections}
  getKey={(section) => section.id}
  onReorder={setSections}
  labels={{
    up: (section) => 'Move ' + section.title + ' up',
    down: (section) => 'Move ' + section.title + ' down',
    moved: (section, position, total) => section.title + ' moved to ' + position + ' of ' + total,
  }}
>
  {(section) => section.title}
</AnimatedReorder>
`})}),`
`,e.jsxs(n.p,{children:["Set ",e.jsx(n.code,{children:"motionOptions={{ duration: 150, easing: 'enter' }}"})," on any animated component. Toast lifetime remains independent of animation speed."]})]})}function m(o={}){const{wrapper:n}={...i(),...o.components};return n?e.jsx(n,{...o,children:e.jsx(t,{...o})}):t(o)}export{m as default};
