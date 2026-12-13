import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as c}from"./iframe-DctACU0w.js";import{R as a,a as p}from"./Radio-CBU7QjHj.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./field-a11y-l0mwovqb.js";const R={title:"Form/Radio",component:a,parameters:{layout:"centered"}},r=[{value:"free",label:"Free",description:"Basic features for personal use"},{value:"pro",label:"Pro",description:"Advanced features for professionals"},{value:"team",label:"Team",description:"Collaboration for small teams"}],s=()=>e.jsx(a,{name:"plan",options:r,defaultValue:"pro"}),o=()=>{const[u,m]=c.useState("free");return e.jsxs("div",{children:[e.jsx(a,{name:"plan-controlled",options:r,value:u,onChange:m}),e.jsxs("p",{className:"text-muted-foreground mt-3 text-xs",children:["Selected: ",u]})]})},l=()=>e.jsx(a,{name:"size",orientation:"horizontal",options:[{value:"sm",label:"Small"},{value:"md",label:"Medium"},{value:"lg",label:"Large"}],defaultValue:"md"}),t=()=>e.jsxs("div",{className:"flex flex-col gap-4",children:[e.jsx(p,{name:"sizes",value:"sm",size:"sm",label:"Small radio",defaultChecked:!0}),e.jsx(p,{name:"sizes",value:"md",size:"md",label:"Medium radio"}),e.jsx(p,{name:"sizes",value:"lg",size:"lg",label:"Large radio"})]}),i=()=>e.jsx(a,{name:"plan-error",options:r,defaultValue:"free",error:!0,errorMessage:"Please choose a valid plan"}),n=()=>e.jsx(a,{name:"plan-disabled",options:r,defaultValue:"pro",disabled:!0}),d=()=>e.jsx(a,{name:"plan-partial",options:[...r,{value:"enterprise",label:"Enterprise",description:"Contact sales",disabled:!0}],defaultValue:"team"});s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:'() => <RadioGroup name="plan" options={planOptions} defaultValue="pro" />',...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`() => {
  const [value, setValue] = useState('free');
  return <div>
      <RadioGroup name="plan-controlled" options={planOptions} value={value} onChange={setValue} />
      <p className="text-muted-foreground mt-3 text-xs">Selected: {value}</p>
    </div>;
}`,...o.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`() => <RadioGroup name="size" orientation="horizontal" options={[{
  value: 'sm',
  label: 'Small'
}, {
  value: 'md',
  label: 'Medium'
}, {
  value: 'lg',
  label: 'Large'
}]} defaultValue="md" />`,...l.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`() => <div className="flex flex-col gap-4">
    <Radio name="sizes" value="sm" size="sm" label="Small radio" defaultChecked />
    <Radio name="sizes" value="md" size="md" label="Medium radio" />
    <Radio name="sizes" value="lg" size="lg" label="Large radio" />
  </div>`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:'() => <RadioGroup name="plan-error" options={planOptions} defaultValue="free" error errorMessage="Please choose a valid plan" />',...i.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:'() => <RadioGroup name="plan-disabled" options={planOptions} defaultValue="pro" disabled />',...n.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`() => <RadioGroup name="plan-partial" options={[...planOptions, {
  value: 'enterprise',
  label: 'Enterprise',
  description: 'Contact sales',
  disabled: true
}]} defaultValue="team" />`,...d.parameters?.docs?.source}}};const h=["Default","Controlled","Horizontal","Sizes","Error","Disabled","WithDisabledOption"];export{o as Controlled,s as Default,n as Disabled,i as Error,l as Horizontal,t as Sizes,d as WithDisabledOption,h as __namedExportsOrder,R as default};
