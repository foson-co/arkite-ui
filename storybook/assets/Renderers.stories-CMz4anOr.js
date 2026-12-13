import{j as t}from"./jsx-runtime-DSKd13jk.js";import{r as i}from"./iframe-DctACU0w.js";import{L as u}from"./cartesian-C1Ygcm7c.js";import{H as h,S as v}from"./advanced-Byv8n42N.js";import{B as l}from"./Button-B6F2axdk.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./interaction-CqleOP36.js";import"./utils-DqSDWZNA.js";import"./LocaleProvider-DH0RxYug.js";import"./index-BBv7z3y5.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";const A={title:"Extensions/Renderers",parameters:{layout:"padded"}},m=Array.from({length:3e3},(s,e)=>({name:"Observation "+e,x:e/30,y:30+Math.cos(e/70)*20+Math.sin(e/7)*5})),x=Array.from({length:120},(s,e)=>({x:"H"+e%12,y:"R"+Math.floor(e/12),value:Math.round(100*Math.abs(Math.sin(e/13)))})),g=[{name:"Start",x:0,y:0},{name:"Middle",x:50,y:50},{name:"End",x:100,y:100}];function r(){const[s,e]=i.useState("auto"),[n,p]=i.useState(!0),[d,c]=i.useState(null);return t.jsxs("div",{className:"space-y-4",children:[t.jsxs("div",{className:"flex flex-wrap gap-2",children:[["auto","svg","canvas","webgl"].map(a=>t.jsx(l,{variant:"outline","aria-pressed":s===a,onClick:()=>e(a),children:a},a)),t.jsx(l,{onClick:()=>{p(!n),c(null)},children:n?"Show three points":"Show dense series"})]}),t.jsx(v,{title:"Observations",format:{maximumFractionDigits:2},description:"Focus the plot and use the arrow keys to read X and Y. Page Down jumps by 10%. End reaches the last point. Press Enter to select.",renderer:s,data:n?m:g,selectedKey:d,onSelectionChange:c,withToolbar:!0,withBrush:!0,exportFormats:["png","svg"]}),t.jsxs("p",{role:"status",children:["Selected · ",d??"None"]})]})}function o(){return t.jsxs("div",{className:"space-y-6",children:[t.jsx(u,{title:"Load",data:m,dataKey:"name",series:[{name:"y"}],renderer:"canvas",crosshair:!0,withToolbar:!0,exportFormats:["png"]}),t.jsx(h,{title:"Activity",renderer:"canvas",data:x,withToolbar:!0,exportFormats:["png"]})]})}r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`function EngineComparison() {
  const [mode, setMode] = useState<ChartRenderMode>('auto');
  const [dense, setDense] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  return <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['auto', 'svg', 'canvas', 'webgl'] as const).map(name => <Button key={name} variant="outline" aria-pressed={mode === name} onClick={() => setMode(name)}>
            {name}
          </Button>)}
        <Button onClick={() => {
        setDense(!dense);
        setSelected(null);
      }}>
          {dense ? 'Show three points' : 'Show dense series'}
        </Button>
      </div>
      <ScatterChart title="Observations" format={{
      maximumFractionDigits: 2
    }} description="Focus the plot and use the arrow keys to read X and Y. Page Down jumps by 10%. End reaches the last point. Press Enter to select." renderer={mode} data={dense ? observations : marks} selectedKey={selected} onSelectionChange={setSelected} withToolbar withBrush exportFormats={['png', 'svg']} />
      <p role="status">Selected · {selected ?? 'None'}</p>
    </div>;
}`,...r.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`function CanvasViews() {
  return <div className="space-y-6">
      <LineChart title="Load" data={observations} dataKey="name" series={[{
      name: 'y'
    }]} renderer="canvas" crosshair withToolbar exportFormats={['png']} />
      <Heatmap title="Activity" renderer="canvas" data={cells} withToolbar exportFormats={['png']} />
    </div>;
}`,...o.parameters?.docs?.source}}};const H=["EngineComparison","CanvasViews"];export{o as CanvasViews,r as EngineComparison,H as __namedExportsOrder,A as default};
