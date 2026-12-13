import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as i}from"./iframe-DctACU0w.js";import{F,a as j}from"./FileUpload-CwGYqWKP.js";import{F as D}from"./FileTrigger-C3JbPBfZ.js";import{B}from"./Button-B6F2axdk.js";import"./preload-helper-PPVm8Dsz.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./interactive-target-qDYM_qCm.js";import"./field-a11y-l0mwovqb.js";import"./LocaleProvider-DH0RxYug.js";import"./file-BbL2lriu.js";import"./createLucideIcon-DD7P4Qyv.js";import"./x-B08VmkAG.js";import"./file-text-DapytfSf.js";import"./image-x75pbjWk.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const{expect:h,userEvent:N,within:E}=__STORYBOOK_MODULE_TEST__,ee={title:"Form/FileUpload",component:F,argTypes:{multiple:{control:"boolean"},showFileList:{control:"boolean"}},args:{accept:"image/*",maxSize:5*1024*1024}},l={decorators:[r=>e.jsx("div",{className:"w-96 max-w-[calc(100vw-2rem)]",children:r()})]},m={args:{multiple:!0,maxFiles:5},decorators:[r=>e.jsx("div",{className:"w-96 max-w-[calc(100vw-2rem)]",children:r()})]},d={render:()=>e.jsx(j,{accept:"image/*",children:"Upload Image"})},p={args:{disabled:!0},decorators:[r=>e.jsx("div",{className:"w-96 max-w-[calc(100vw-2rem)]",children:r()})]},u={args:{maxSize:1024,onError:r=>alert(r)},decorators:[r=>e.jsx("div",{className:"w-96 max-w-[calc(100vw-2rem)]",children:r()})]},x={args:{multiple:!0,maxFiles:2,onError:r=>alert(r)},decorators:[r=>e.jsx("div",{className:"w-96 max-w-[calc(100vw-2rem)]",children:r()})]},T=()=>{const[r,t]=i.useState(null);return e.jsxs("div",{className:"flex items-center gap-4",children:[e.jsx(D,{accept:"image/*",onChange:([a])=>t(a.name),children:e.jsx("button",{type:"button",className:"border-muted-foreground/40 text-muted-foreground hover:border-muted-foreground flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed text-xs",children:r?"✓":"照片"})}),e.jsx("p",{className:"text-muted-foreground text-sm",children:r?`Picked: ${r}`:"Click the avatar to pick an image — no dropzone chrome, no wrapper element."})]})},v={render:()=>e.jsx(T,{})},g={render:()=>e.jsx(k,{})},w={render:()=>e.jsx(R,{})};function R(){const[r,t]=i.useState([]),[a,c]=i.useState("");return e.jsxs("div",{className:"grid max-w-sm gap-2",children:[e.jsx("p",{id:"import-title",className:"text-sm font-medium",children:"Import spreadsheet"}),e.jsx(F,{variant:"field","aria-labelledby":"import-title","aria-describedby":"import-formats",accept:".csv,.xlsx,.xls",value:r,onChange:t,onError:c}),e.jsx("p",{id:"import-formats",className:"text-muted-foreground text-xs",children:"CSV, XLSX, or XLS"}),a&&e.jsx("p",{role:"alert",className:"text-destructive text-sm",children:a})]})}function k(){const[r,t]=i.useState([]);return e.jsx(F,{showDropzone:!1,multiple:!0,accept:".pdf",value:r,onChange:t})}const f={render:()=>e.jsx(C,{}),play:async({canvasElement:r})=>{const t=E(r),a=new DataTransfer;a.items.add(new File(["pdf"],"invoice.pdf",{type:"application/pdf"})),a.items.add(new File(["notes"],"notes.txt",{type:"text/plain"})),t.getByRole("button",{name:"Upload files"}).dispatchEvent(new DragEvent("drop",{bubbles:!0,cancelable:!0,dataTransfer:a})),await h(t.queryByText("invoice.pdf")).toBeNull(),await N.click(await t.findByRole("button",{name:"Review dropped files (2)"})),await h(t.getByText("invoice.pdf")).toBeVisible(),await h(t.getByRole("alert")).toHaveTextContent("notes.txt must be a PDF.")}};function C(){const[r,t]=i.useState([]),[a,c]=i.useState([]),[S,b]=i.useState([]);function y(s){const n=s.filter(o=>/\.pdf$/i.test(o.name));t(o=>[...o,...n]),b(s.filter(o=>!n.includes(o)))}return e.jsxs("div",{className:"max-w-md space-y-3",children:[e.jsx(F,{multiple:!0,value:r,onChange:t,onFilesSelected:(s,n)=>{n==="picker"?y(s):c(o=>[...o,...s])}}),a.length>0&&e.jsxs(B,{onClick:()=>{y(a),c([])},children:["Review dropped files (",a.length,")"]}),S.length>0&&e.jsx("div",{role:"alert",className:"text-destructive text-sm",children:e.jsx("ul",{children:S.map((s,n)=>e.jsxs("li",{children:[s.name," must be a PDF."]},`${s.name}-${n}`))})})]})}l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  decorators: [Story => <div className="w-96 max-w-[calc(100vw-2rem)]">{Story()}</div>]
}`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    multiple: true,
    maxFiles: 5
  },
  decorators: [Story => <div className="w-96 max-w-[calc(100vw-2rem)]">{Story()}</div>]
}`,...m.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <FileUploadButton accept="image/*">Upload Image</FileUploadButton>
}`,...d.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  },
  decorators: [Story => <div className="w-96 max-w-[calc(100vw-2rem)]">{Story()}</div>]
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    maxSize: 1024,
    // 1KB — easy to trigger error
    onError: (error: string) => alert(error)
  },
  decorators: [Story => <div className="w-96 max-w-[calc(100vw-2rem)]">{Story()}</div>]
}`,...u.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    multiple: true,
    maxFiles: 2,
    onError: (error: string) => alert(error)
  },
  decorators: [Story => <div className="w-96 max-w-[calc(100vw-2rem)]">{Story()}</div>]
}`,...x.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <FileTriggerDemo />
}`,...v.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => <PickerWithFileListDemo />
}`,...g.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  render: () => <ImportFileFieldDemo />
}`,...w.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => <ReviewDroppedFilesDemo />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const files = new DataTransfer();
    files.items.add(new File(['pdf'], 'invoice.pdf', {
      type: 'application/pdf'
    }));
    files.items.add(new File(['notes'], 'notes.txt', {
      type: 'text/plain'
    }));
    canvas.getByRole('button', {
      name: 'Upload files'
    }).dispatchEvent(new DragEvent('drop', {
      bubbles: true,
      cancelable: true,
      dataTransfer: files
    }));
    await expect(canvas.queryByText('invoice.pdf')).toBeNull();
    await userEvent.click(await canvas.findByRole('button', {
      name: 'Review dropped files (2)'
    }));
    await expect(canvas.getByText('invoice.pdf')).toBeVisible();
    await expect(canvas.getByRole('alert')).toHaveTextContent('notes.txt must be a PDF.');
  }
}`,...f.parameters?.docs?.source}}};const re=["Default","MultipleFiles","ButtonVariant","Disabled","WithErrorCallback","SmallMaxFiles","HeadlessTrigger","PickerWithFileList","ImportFileField","ReviewDroppedFiles"];export{d as ButtonVariant,l as Default,p as Disabled,v as HeadlessTrigger,w as ImportFileField,m as MultipleFiles,g as PickerWithFileList,f as ReviewDroppedFiles,x as SmallMaxFiles,u as WithErrorCallback,re as __namedExportsOrder,ee as default};
