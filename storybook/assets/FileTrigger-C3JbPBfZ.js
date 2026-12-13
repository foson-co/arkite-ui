import{j as i}from"./jsx-runtime-DSKd13jk.js";import{r as l}from"./iframe-DctACU0w.js";function s({accept:r,multiple:u=!1,disabled:a=!1,onChange:d,children:t}){const o=l.useRef(null);if(!l.isValidElement(t))throw new Error("[arkite-ui] FileTrigger expects exactly one element child.");const c=t.props.onClick;return i.jsxs(i.Fragment,{children:[i.jsx("input",{"data-arkite-ui":"file-trigger",ref:o,type:"file",accept:r,multiple:u,disabled:a,tabIndex:-1,"aria-hidden":"true",className:"sr-only",onChange:e=>{const n=e.target.files;n&&n.length>0&&d(Array.from(n)),e.target.value=""}}),l.cloneElement(t,{onClick:e=>{c?.(e),!(a||e.defaultPrevented)&&o.current?.click()}})]})}try{s.displayName="FileTrigger",s.__docgenInfo={description:`Headless file-picker trigger: makes ANY element open the native file dialog,
without imposing dropzone or button chrome. Use it when the trigger is a
thumbnail, an icon, a menu item — anything \`FileUpload\` (dropzone) and
\`FileUploadButton\` (styled button) don't fit:

\`\`\`tsx
<FileTrigger accept="image/*" onChange={([file]) => setPhoto(file)}>
  <img src={photoUrl} alt="更換照片" className="h-16 w-16 rounded-full" />
</FileTrigger>
\`\`\`

The child's own \`onClick\` still runs first. The child must be focusable
itself (button, or \`tabIndex\`) for keyboard access — FileTrigger adds no
wrapper element and no styling.`,displayName:"FileTrigger",props:{accept:{defaultValue:null,description:"Accepted file types (native `accept` attribute)",name:"accept",required:!1,type:{name:"string"}},multiple:{defaultValue:{value:"false"},description:"Allow multiple files",name:"multiple",required:!1,type:{name:"boolean"}},disabled:{defaultValue:{value:"false"},description:"Disabled — the trigger renders but clicking does nothing",name:"disabled",required:!1,type:{name:"boolean"}},onChange:{defaultValue:null,description:"Called with the picked files (empty selection is ignored)",name:"onChange",required:!0,type:{name:"(files: File[]) => void"}},children:{defaultValue:null,description:"Exactly one element to use as the trigger — cloned with an `onClick` that opens the picker",name:"children",required:!0,type:{name:"ReactElement<{ onClick?: ((e: MouseEvent<Element, MouseEvent>) => void) | undefined; }, string | JSXElementConstructor<any>>"}}}}}catch{}export{s as F};
