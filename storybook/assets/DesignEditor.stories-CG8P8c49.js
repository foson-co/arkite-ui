import{j as e}from"./jsx-runtime-DSKd13jk.js";import{c as K,b as Y,a as L,h as B}from"./create-theme-C9vquUDf.js";import{p as C,c as P,s as _,a as S,b as q,d as Z,e as ee,T as D}from"./ThemeProvider-Da9NEXcN.js";import{r as w}from"./iframe-DctACU0w.js";import{L as te}from"./LocaleProvider-DH0RxYug.js";import{z as ae}from"./zh-tw-Bn9NZQoa.js";import{S as F}from"./Slider-B8uYUVg5.js";import{S as re}from"./SearchInput-DUlwQnIv.js";import{C as oe}from"./Combobox-BGeQo56S.js";import{N as se}from"./NumberInput-CIqt6k_h.js";import{D as ne}from"./DatePicker-M9cgLKXU.js";import{T as ie}from"./TagInput-P_1NHTuX.js";import{T as le}from"./Textarea-B8oeYTQ8.js";import{P as ce}from"./PinInput-Cq3Veh29.js";import{T as de,a as me,b as M,c as J}from"./Tabs-CFzdNQ_l.js";import{S as ue}from"./Select-C0nPDv3f.js";import{T as pe,a as ge,b as z,c as U,d as be,e as W}from"./Table-D_BahyXC.js";import{B as j}from"./Button-B6F2axdk.js";import{S as he}from"./SegmentedControl-P0w33uPh.js";import{I as xe}from"./Input-DCBFMZKm.js";import"./theme-scope-Du1xxXKd.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./search-B-fKVmGl.js";import"./createLucideIcon-DD7P4Qyv.js";import"./loader-circle-BKJFPFiu.js";import"./x-B08VmkAG.js";import"./chunk-WJJGPMRB-CpIVqRWh.js";import"./index-DbPw_wTa.js";import"./index-Dv_6tYfF.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./Combination-BpQl_C3t.js";import"./index-yCMPpL_J.js";import"./label-text-DrOP6Rm9.js";import"./use-has-label-Dzeuy3dD.js";import"./field-a11y-l0mwovqb.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./chevron-down-DJuhRBXB.js";import"./overlay-D-7RcibC.js";import"./chunk-H3I2CDXJ-CvbmC0Fp.js";import"./use-grid-keyboard-B8P3IsBF.js";import"./choice-navigation-CmoPy2p4.js";import"./use-date-text-sX-tIf8y.js";import"./link-text-BXR0pmmz.js";import"./chevron-left-74Zq7npz.js";import"./chevron-right-CT8TXDbO.js";import"./ScrollFade-B6Hf_to3.js";import"./use-slot-styles-CVGEnyce.js";import"./Spinner-Dg53Yj6u.js";const I=a=>({$type:"number",$value:a});function $(a){const r=a.map(o=>Math.max(0,Math.min(1,o))),n="#"+r.map(o=>Math.round(o*255).toString(16).padStart(2,"0")).join("");return{$type:"color",$value:{colorSpace:"srgb",components:r,alpha:1,hex:n}}}function G(a){return[1,3,5].map(r=>parseInt(a.slice(r,r+2),16)/255)}function R(a,r,n=16){const o=C(a);if(!Number.isFinite(n)||n<=0)throw Error("Invalid font size");const l=_(K(o.brand),o.semantic)[r],p={...l,link:l.link??l.primary,"primary-hover-mix":l["primary-hover-mix"]??"0 0% 0%"},c={};for(const[s,i]of Object.entries(p))if(s==="radius"){const m=parseFloat(i)*(i.endsWith("em")?n:1);if(!Number.isFinite(m))throw Error("Invalid radius");c.radius=I(m)}else c[s]=$(Y(i));return{brand:Object.fromEntries(q(o.brand.primary).map(s=>[s.step,$(G(s.color))])),semantic:c,controls:Object.fromEntries(P.map(s=>[s,I(S(s,o.density,o.controls))]))}}function g(a){if(!a||typeof a!="object"||Array.isArray(a))throw Error("Invalid token group");return a}function O(a){const r=g(a),n=g(r.$value),o=n.components;if(r.$type!=="color"||n.colorSpace!=="srgb"||n.alpha!==void 0&&n.alpha!==1||!Array.isArray(o)||o.length!==3||!o.every(l=>typeof l=="number"&&Number.isFinite(l)&&l>=0&&l<=1))throw Error("Expected opaque sRGB");return o}function V(a){const r=g(a);if(r.$type!=="number"||typeof r.$value!="number"||!Number.isFinite(r.$value)||r.$value<0)throw Error("Invalid dimension");return r.$value}function fe([a,r,n]){const o=Math.max(a,r,n),l=Math.min(a,r,n),p=o-l,c=(o+l)/2,s=p===0?0:60*(o===a?(r-n)/p:o===r?(n-a)/p+2:(a-r)/p+4),i=p===0?0:p/(1-Math.abs(2*c-1)),m=h=>Number(h.toFixed(5));return m((s+360)%360)+" "+m(i*100)+"% "+m(c*100)+"%"}function Q(a,r,n){const o=g(a),l=C(r),p=g(o.controls),c=g(o.semantic),s=R(l,n),i=g(o.brand),m=$(O(i[500])).$value.hex,h={...l,brand:{...l.brand,primary:m}},x=R(h,n).brand;for(const[d,b]of Object.entries(i))if(!d.startsWith("$")&&$(O(b)).$value.hex!==x[d]?.$value.hex)throw Error("Custom ramps require a matching seed");const v={};for(const[d,b]of Object.entries(c))if(!d.startsWith("$")){if(!Object.prototype.hasOwnProperty.call(s.semantic,d))throw Error("Unknown semantic color");v[d]=d==="radius"?V(b)+"px":fe(O(b))}if(!v.primary||!v.background||!v.foreground)throw Error("Incomplete semantic palette");for(const[d,b]of Object.entries(p)){if(d.startsWith("$"))continue;const y=P.find(T=>T===d);if(!y)throw Error("Unknown control");const k=V(b);k!==s.controls[y].$value&&(h.controls[y]=k)}return C({...h,semantic:{...l.semantic,[n]:v}})}function ve(a,r){const n=g(a),o=s=>{const i=g(s);if(i.type!=="color"||typeof i.value!="string"||!/^#[0-9a-f]{6}$/i.test(i.value))throw Error("Expected a resolved hex color");return $(G(i.value))},l=Object.fromEntries(Object.entries(g(n.brand)).map(([s,i])=>[s,o(i)])),p=Object.fromEntries(Object.entries(g(n.controls)).map(([s,i])=>{const m=g(i);if(m.type!=="sizing"||typeof m.value!="string"||!/^\d+px$/.test(m.value))throw Error("Expected a pixel size");return[s,I(parseInt(m.value,10))]}));let c=r;for(const s of["light","dark"]){const{radius:i,...m}=g(n[s]),h=g(i);if(h.type!=="borderRadius"||typeof h.value!="string")throw Error("Expected a radius");const x=Object.fromEntries(Object.entries(m).map(([v,d])=>[v,o(d)]));c=Q({brand:l,controls:p,semantic:x},c,s),c=C({...c,semantic:{...c.semantic,[s]:{...c.semantic?.[s],radius:h.value}}})}return c}const yt={title:"Foundation/Design Editor",parameters:{layout:"padded"}},ye={version:1,brand:{primary:"#3655c9",radius:"8px"},controls:{},density:"standard"};function A(a,r){const n=document.createElement("a"),o=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:"application/json"}));n.href=o,n.download=a,n.click(),setTimeout(()=>URL.revokeObjectURL(o),1e3)}function E(){const[a,r]=w.useState(ye),[n,o]=w.useState(""),[l,p]=w.useState(!1),{brand:c,density:s,controls:i}=a,[m,h]=w.useState(["Design"]),[x,v]=w.useState("button"),d=l?"dark":"light",b=_(K(c),a.semantic),y=b[d],k=L(B(y.primary),B(y["primary-foreground"])),T=["light","dark"].flatMap(t=>[["background","foreground"],["card","card-foreground"],["muted","muted-foreground"],["primary","primary-foreground"],["secondary","secondary-foreground"],["destructive","destructive-foreground"]].map(([u,f])=>{const N=b[t];return{mode:t,bg:u,fg:f,contrast:L(B(N[u]),B(N[f]))}})),H=t=>r({...a,semantic:void 0,brand:{...c,primary:t}}),X=`import { ThemeProvider, createTheme, Button } from '@arkite-ui/core'

const brand = createTheme(${JSON.stringify(c,null,2)})

export function Example() {
  return (
    <ThemeProvider theme={brand} mode="${l?"dark":"light"}" density="${s}" controls={${JSON.stringify(i)}}${a.semantic?" semantic={"+JSON.stringify(a.semantic)+"}":""}>
      <Button>Save</Button>
    </ThemeProvider>
  )
}`;return e.jsx(te,{locale:ae,children:e.jsxs("main",{className:"mx-auto grid max-w-6xl gap-6",children:[e.jsxs("header",{children:[e.jsx("p",{className:"text-muted-foreground text-xs font-semibold tracking-widest",children:"ARKITE UI / FOUNDATION"}),e.jsx("h1",{className:"text-2xl font-semibold",children:"主題編輯器"})]}),e.jsxs("details",{className:"rounded-lg border p-4",children:[e.jsxs("summary",{className:"cursor-pointer py-3",children:["雙模式文字對比 · ",T.filter(t=>t.contrast<4.5).length," / ",T.length," ","組低於 4.5"]}),e.jsx("ul",{className:"grid gap-2 sm:grid-cols-2",children:T.map(({mode:t,bg:u,fg:f,contrast:N})=>e.jsxs("li",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{"aria-hidden":"true",className:"rounded border p-2",style:{backgroundColor:"hsl("+b[t][u]+")",color:"hsl("+b[t][f]+")"},children:"Aa"}),t," · ",u," · ",N.toFixed(2)," ",N<4.5?"需檢查":"達標"]},t+u))})]}),e.jsxs("div",{className:"flex flex-wrap gap-5",children:[e.jsxs("div",{className:"grid min-w-0 flex-1 content-start gap-4 rounded-lg border p-4",style:{flexBasis:240},children:[e.jsx("div",{className:"flex flex-wrap gap-2","aria-label":"品牌色範例",children:["#3655c9","#006f67","#773bb2","#b03525"].map(t=>e.jsx("button",{type:"button","aria-label":"套用 "+t,"aria-pressed":c.primary===t,className:"h-8 w-8 rounded-full border-2",style:{backgroundColor:t},onClick:()=>H(t)},t))}),e.jsxs("label",{children:["品牌色"," ",e.jsx("input",{type:"color",value:c.primary.replace(/^#(.)(.)(.)$/,"#$1$1$2$2$3$3"),onChange:t=>H(t.target.value)})]}),e.jsxs("label",{children:["密度",e.jsx("select",{className:"bg-background block w-full rounded-md border p-2",value:s,onChange:t=>r({...a,density:t.target.value}),children:Object.entries(Z).map(([t,u])=>e.jsxs("option",{value:t,children:[t," · ",u,"px"]},t))})]}),e.jsxs("label",{children:["元件尺寸",e.jsx("select",{className:"bg-background block w-full rounded-md border p-2",value:x,onChange:t=>v(t.target.value),children:P.map(t=>e.jsxs("option",{value:t,children:[t," · ",S(t,s,i),"px"]},t))})]}),e.jsxs("label",{className:"grid gap-1",htmlFor:"editor-control-height",children:[x," · ",S(x,s,i),"px",e.jsx(F,{id:"editor-control-height","aria-valuetext":S(x,s,i)+"px",min:28,max:x==="textarea"?240:96,value:S(x,s,i),onChange:t=>r({...a,controls:{...i,[x]:t.target.valueAsNumber}})})]}),e.jsxs("label",{htmlFor:"editor-radius",children:["圓角",e.jsx(F,{id:"editor-radius",min:0,max:32,value:parseFloat(y.radius)*(y.radius.endsWith("em")?16:1),onChange:t=>{const u=t.target.value+"px";r({...a,brand:{...c,radius:u},semantic:{light:{...a.semantic?.light,radius:u},dark:{...a.semantic?.dark,radius:u}}})}})]}),e.jsx(j,{variant:"outline",onClick:()=>r({...a,controls:{}}),children:"還原密度預設"}),e.jsxs("label",{className:"grid gap-2 text-sm",children:["匯入 Arkite、Tokens Studio 或 Figma 模式",e.jsx("input",{className:"max-w-full min-w-0",type:"file",accept:".json",onChange:async t=>{const u=t.currentTarget.files?.[0];if(t.currentTarget.value="",!!u)try{if(u.size>65536)throw Error();const f=JSON.parse(await u.text());r(f?.version===1?C(f):f?.light&&f?.dark?ve(f,a):Q(f,a,d)),o("")}catch{o("設定格式錯誤或超過 64 KiB，已保留原主題。")}}})]}),e.jsxs("p",{className:"text-muted-foreground text-sm",children:["Figma 色彩套用於目前的",l?"深色":"淺色","模式。尺寸與品牌色階共用。切換品牌會重設語意色。"]}),e.jsxs(j,{variant:"outline",onClick:()=>A("arkite."+d+".tokens.json",R(a,d)),children:["匯出 Figma · ",d]}),n&&e.jsx("p",{role:"alert",children:n}),e.jsx(j,{onClick:()=>A("arkite.design.json",a),children:"匯出 Arkite 設定"}),e.jsx(j,{variant:"outline",onClick:()=>A("arkite.tokens.json",ee(a)),children:"匯出 Tokens Studio JSON"})]}),e.jsxs("div",{className:"grid min-w-0 flex-1 content-start gap-4",style:{flexBasis:480},children:[e.jsx("div",{className:"flex overflow-hidden rounded-lg",children:q(c.primary).map(t=>e.jsx("span",{className:"min-w-0 flex-1 py-4 text-center text-xs",title:t.color+" · "+t.contrast.toFixed(2)+":1",style:{background:t.color,color:t.foreground},children:t.step},t.step))}),e.jsxs(D,{theme:b,mode:l?"dark":"light",controls:i,density:s,className:"grid min-w-0 gap-4 rounded-lg border p-4",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[e.jsx("h2",{className:"font-semibold",children:"成員管理"}),e.jsxs(j,{variant:"outline",onClick:()=>p(!l),children:[l?"淺色":"深色","預覽"]})]}),e.jsxs("p",{role:"status",className:"text-sm",children:["主按鈕文字對比 ",k.toFixed(2),":1 ·"," ",k>=4.5?"通過 AA":"未達 AA，請調整配色"]}),e.jsx(he,{"aria-label":"狀態",defaultValue:"enabled",options:[{value:"enabled",label:"啟用"},{value:"all",label:"全部"}]}),e.jsx(re,{"aria-label":"搜尋成員",placeholder:"搜尋姓名或信箱"}),e.jsx(xe,{"aria-label":"電子郵件",leftAddon:"@",placeholder:"alex@example.com",classNames:{leading:"font-semibold"}}),e.jsx(oe,{"aria-label":"角色",placeholder:"選擇角色",options:[{value:"owner",label:"管理員"},{value:"editor",label:"編輯者"}],fullWidth:!0}),e.jsxs("div",{className:"grid min-w-0 gap-3",children:[e.jsx(se,{"aria-label":"名額",defaultValue:5}),e.jsx(ne,{"aria-label":"加入日期"}),e.jsx(ie,{"aria-label":"標籤",value:m,onChange:h}),e.jsx(le,{"aria-label":"成員備註",placeholder:"成員備註"}),e.jsx(F,{"aria-label":"通知頻率",defaultValue:50}),e.jsx("div",{className:"overflow-auto",children:e.jsx(ce,{length:4})}),e.jsxs(de,{defaultValue:"members",children:[e.jsxs(me,{"aria-label":"資料分類",children:[e.jsx(M,{value:"members",children:"成員"}),e.jsx(M,{value:"groups",children:"群組"})]}),e.jsx(J,{value:"members",children:"所有成員"}),e.jsx(J,{value:"groups",children:"所有群組"})]})]}),e.jsx(ue,{"aria-label":"部門",options:[{label:"所有部門",value:"all"},{label:"設計",value:"design"}]}),e.jsxs(pe,{children:[e.jsx(ge,{children:e.jsxs(z,{children:[e.jsx(U,{children:"成員"}),e.jsx(U,{children:"權限"})]})}),e.jsx(be,{children:e.jsxs(z,{children:[e.jsx(W,{children:"Alex Chen"}),e.jsx(W,{children:"管理員"})]})})]}),e.jsxs("div",{className:"flex flex-wrap gap-3",children:[e.jsx(j,{children:"新增成員"}),e.jsx(j,{size:"icon","aria-label":"更多",variant:"outline",children:"⋯"}),e.jsx(D,{density:"compact",children:e.jsx(j,{variant:"secondary",children:"緊湊工具列"})})]})]}),e.jsx("h2",{className:"font-semibold",children:"React / TypeScript"}),e.jsx("pre",{tabIndex:0,role:"region","aria-label":"React 使用範例",className:"bg-muted overflow-auto rounded-lg p-4 text-xs",dir:"ltr",children:e.jsx("code",{children:X})})]})]})]})})}E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`function Studio() {
  const [settings, set] = useState(initial);
  const [error, setError] = useState('');
  const [dark, toggle] = useState(false);
  const {
    brand,
    density,
    controls
  } = settings;
  const [tags, setTags] = useState(['Design']);
  const [k, choose] = useState<(typeof controlNames)[number]>('button');
  const mode = dark ? 'dark' : 'light';
  const theme = semanticTheme(createTheme(brand), settings.semantic);
  const active = theme[mode];
  const ratio = contrastRatio(hslLuminance(active.primary), hslLuminance(active['primary-foreground']));
  const review = (['light', 'dark'] as const).flatMap(mode => ([['background', 'foreground'], ['card', 'card-foreground'], ['muted', 'muted-foreground'], ['primary', 'primary-foreground'], ['secondary', 'secondary-foreground'], ['destructive', 'destructive-foreground']] as const).map(([bg, fg]) => {
    const palette = theme[mode];
    return {
      mode,
      bg,
      fg,
      contrast: contrastRatio(hslLuminance(palette[bg]), hslLuminance(palette[fg]))
    };
  }));
  const changeBrand = (primary: string) => set({
    ...settings,
    semantic: undefined,
    brand: {
      ...brand,
      primary
    }
  });
  const snippet = \`import { ThemeProvider, createTheme, Button } from '@arkite-ui/core'

const brand = createTheme(\${JSON.stringify(brand, null, 2)})

export function Example() {
  return (
    <ThemeProvider theme={brand} mode="\${dark ? 'dark' : 'light'}" density="\${density}" controls={\${JSON.stringify(controls)}}\${settings.semantic ? ' semantic={' + JSON.stringify(settings.semantic) + '}' : ''}>
      <Button>Save</Button>
    </ThemeProvider>
  )
}\`;
  return <LocaleProvider locale={zhTW}>
      <main className="mx-auto grid max-w-6xl gap-6">
        <header>
          <p className="text-muted-foreground text-xs font-semibold tracking-widest">
            ARKITE UI / FOUNDATION
          </p>
          <h1 className="text-2xl font-semibold">主題編輯器</h1>
        </header>
        <details className="rounded-lg border p-4">
          <summary className="cursor-pointer py-3">
            雙模式文字對比 · {review.filter(r => r.contrast < 4.5).length} / {review.length}{' '}
            組低於 4.5
          </summary>
          <ul className="grid gap-2 sm:grid-cols-2">
            {review.map(({
            mode,
            bg,
            fg,
            contrast
          }) => <li key={mode + bg} className="flex flex-wrap items-center gap-2">
                <span aria-hidden="true" className="rounded border p-2" style={{
              backgroundColor: 'hsl(' + theme[mode][bg] + ')',
              color: 'hsl(' + theme[mode][fg] + ')'
            }}>
                  Aa
                </span>
                {mode} · {bg} · {contrast.toFixed(2)} {contrast < 4.5 ? '需檢查' : '達標'}
              </li>)}
          </ul>
        </details>
        <div className="flex flex-wrap gap-5">
          <div className="grid min-w-0 flex-1 content-start gap-4 rounded-lg border p-4" style={{
          flexBasis: 240
        }}>
            <div className="flex flex-wrap gap-2" aria-label="品牌色範例">
              {['#3655c9', '#006f67', '#773bb2', '#b03525'].map(hex => <button key={hex} type="button" aria-label={'套用 ' + hex} aria-pressed={brand.primary === hex} className="h-8 w-8 rounded-full border-2" style={{
              backgroundColor: hex
            }} onClick={() => changeBrand(hex)} />)}
            </div>
            <label>
              品牌色{' '}
              <input type="color" value={brand.primary.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3')} onChange={e => changeBrand(e.target.value)} />
            </label>
            <label>
              密度
              <select className="bg-background block w-full rounded-md border p-2" value={density} onChange={e => set({
              ...settings,
              density: e.target.value as DesignFile['density']
            })}>
                {Object.entries(controlHeights).map(([k, h]) => <option key={k} value={k}>
                    {k} · {h}px
                  </option>)}
              </select>
            </label>
            <label>
              元件尺寸
              <select className="bg-background block w-full rounded-md border p-2" value={k} onChange={e => choose(e.target.value as typeof k)}>
                {controlNames.map(name => <option value={name} key={name}>
                    {name} · {controlHeight(name, density, controls)}px
                  </option>)}
              </select>
            </label>
            <label className="grid gap-1" htmlFor="editor-control-height">
              {k} · {controlHeight(k, density, controls)}px
              <Slider id="editor-control-height" aria-valuetext={controlHeight(k, density, controls) + 'px'} min={28} max={k === 'textarea' ? 240 : 96} value={controlHeight(k, density, controls)} onChange={e => set({
              ...settings,
              controls: {
                ...controls,
                [k]: e.target.valueAsNumber
              }
            })} />
            </label>
            <label htmlFor="editor-radius">
              圓角
              <Slider id="editor-radius" min={0} max={32} value={parseFloat(active.radius) * (active.radius.endsWith('em') ? 16 : 1)} onChange={e => {
              const radius = e.target.value + 'px';
              set({
                ...settings,
                brand: {
                  ...brand,
                  radius
                },
                semantic: {
                  light: {
                    ...settings.semantic?.light,
                    radius
                  },
                  dark: {
                    ...settings.semantic?.dark,
                    radius
                  }
                }
              });
            }} />
            </label>
            <Button variant="outline" onClick={() => set({
            ...settings,
            controls: {}
          })}>
              還原密度預設
            </Button>
            <label className="grid gap-2 text-sm">
              匯入 Arkite、Tokens Studio 或 Figma 模式
              <input className="max-w-full min-w-0" type="file" accept=".json" onChange={async e => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (!file) return;
              try {
                if (file.size > 65536) throw Error();
                const json = JSON.parse(await file.text());
                set(json?.version === 1 ? parseDesignFile(json) : json?.light && json?.dark ? importDesignTokens(json, settings) : importFigmaMode(json, settings, mode));
                setError('');
              } catch {
                setError('設定格式錯誤或超過 64 KiB，已保留原主題。');
              }
            }} />
            </label>
            <p className="text-muted-foreground text-sm">
              Figma 色彩套用於目前的{dark ? '深色' : '淺色'}
              模式。尺寸與品牌色階共用。切換品牌會重設語意色。
            </p>
            <Button variant="outline" onClick={() => download('arkite.' + mode + '.tokens.json', exportFigmaMode(settings, mode))}>
              匯出 Figma · {mode}
            </Button>
            {error && <p role="alert">{error}</p>}
            <Button onClick={() => download('arkite.design.json', settings)}>
              匯出 Arkite 設定
            </Button>
            <Button variant="outline" onClick={() => download('arkite.tokens.json', designTokens(settings))}>
              匯出 Tokens Studio JSON
            </Button>
          </div>
          <div className="grid min-w-0 flex-1 content-start gap-4" style={{
          flexBasis: 480
        }}>
            <div className="flex overflow-hidden rounded-lg">
              {brandScale(brand.primary).map(s => <span key={s.step} className="min-w-0 flex-1 py-4 text-center text-xs" title={s.color + ' · ' + s.contrast.toFixed(2) + ':1'} style={{
              background: s.color,
              color: s.foreground
            }}>
                  {s.step}
                </span>)}
            </div>
            <ThemeProvider theme={theme} mode={dark ? 'dark' : 'light'} controls={controls} density={density} className="grid min-w-0 gap-4 rounded-lg border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">成員管理</h2>
                <Button variant="outline" onClick={() => toggle(!dark)}>
                  {dark ? '淺色' : '深色'}預覽
                </Button>
              </div>
              <p role="status" className="text-sm">
                主按鈕文字對比 {ratio.toFixed(2)}:1 ·{' '}
                {ratio >= 4.5 ? '通過 AA' : '未達 AA，請調整配色'}
              </p>
              <SegmentedControl aria-label="狀態" defaultValue="enabled" options={[{
              value: 'enabled',
              label: '啟用'
            }, {
              value: 'all',
              label: '全部'
            }]} />
              <SearchInput aria-label="搜尋成員" placeholder="搜尋姓名或信箱" />
              <Input aria-label="電子郵件" leftAddon="@" placeholder="alex@example.com" classNames={{
              leading: 'font-semibold'
            }} />
              <Combobox aria-label="角色" placeholder="選擇角色" options={[{
              value: 'owner',
              label: '管理員'
            }, {
              value: 'editor',
              label: '編輯者'
            }]} fullWidth />
              <div className="grid min-w-0 gap-3">
                <NumberInput aria-label="名額" defaultValue={5} />
                <DatePicker aria-label="加入日期" />
                <TagInput aria-label="標籤" value={tags} onChange={setTags} />
                <Textarea aria-label="成員備註" placeholder="成員備註" />
                <Slider aria-label="通知頻率" defaultValue={50} />
                <div className="overflow-auto">
                  <PinInput length={4} />
                </div>
                <Tabs defaultValue="members">
                  <TabsList aria-label="資料分類">
                    <TabsTrigger value="members">成員</TabsTrigger>
                    <TabsTrigger value="groups">群組</TabsTrigger>
                  </TabsList>
                  <TabsContent value="members">所有成員</TabsContent>
                  <TabsContent value="groups">所有群組</TabsContent>
                </Tabs>
              </div>
              <Select aria-label="部門" options={[{
              label: '所有部門',
              value: 'all'
            }, {
              label: '設計',
              value: 'design'
            }]} />
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>成員</TableHead>
                    <TableHead>權限</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Alex Chen</TableCell>
                    <TableCell>管理員</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <div className="flex flex-wrap gap-3">
                <Button>新增成員</Button>
                <Button size="icon" aria-label="更多" variant="outline">
                  ⋯
                </Button>
                <ThemeProvider density="compact">
                  <Button variant="secondary">緊湊工具列</Button>
                </ThemeProvider>
              </div>
            </ThemeProvider>
            <h2 className="font-semibold">React / TypeScript</h2>
            <pre
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Allow keyboard scrolling even without interactive children.
          tabIndex={0} role="region" aria-label="React 使用範例" className="bg-muted overflow-auto rounded-lg p-4 text-xs" dir="ltr">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </main>
    </LocaleProvider>;
}`,...E.parameters?.docs?.source}}};const jt=["Studio"];export{E as Studio,jt as __namedExportsOrder,yt as default};
