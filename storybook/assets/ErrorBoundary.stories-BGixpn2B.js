import{j as r}from"./jsx-runtime-DSKd13jk.js";import{r as c}from"./iframe-DctACU0w.js";import{E as n}from"./ErrorBoundary-DexB2KKR.js";import{B as a}from"./Button-B6F2axdk.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./LocaleProvider-DH0RxYug.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const j={title:"Feedback/ErrorBoundary",component:n};function l(){const[t,s]=c.useState(!1);if(t)throw new Error("Something went wrong in the component!");return r.jsxs("div",{className:"space-y-2 rounded-lg border p-6 text-center",children:[r.jsx("p",{className:"text-muted-foreground text-sm",children:"This is a normal component. Click the button to trigger an error."}),r.jsx(a,{variant:"destructive",onClick:()=>s(!0),children:"Trigger Error"})]})}const e=()=>r.jsx(n,{children:r.jsx(l,{})}),o=()=>r.jsx(n,{fallback:({error:t,reset:s})=>r.jsxs("div",{className:"space-y-2 rounded-lg border border-yellow-300 bg-yellow-50 p-6 text-center",children:[r.jsx("p",{className:"font-semibold text-yellow-800",children:"Oops!"}),r.jsx("p",{className:"text-sm text-yellow-700",children:t.message}),r.jsx(a,{variant:"outline",onClick:s,children:"Retry"})]}),children:r.jsx(l,{})});e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`() => <ErrorBoundary>
    <BuggyComponent />
  </ErrorBoundary>`,...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`() => <ErrorBoundary fallback={({
  error,
  reset
}) => <div className="space-y-2 rounded-lg border border-yellow-300 bg-yellow-50 p-6 text-center">
        <p className="font-semibold text-yellow-800">Oops!</p>
        <p className="text-sm text-yellow-700">{error.message}</p>
        <Button variant="outline" onClick={reset}>
          Retry
        </Button>
      </div>}>
    <BuggyComponent />
  </ErrorBoundary>`,...o.parameters?.docs?.source}}};const B=["Default","CustomFallback"];export{o as CustomFallback,e as Default,B as __namedExportsOrder,j as default};
