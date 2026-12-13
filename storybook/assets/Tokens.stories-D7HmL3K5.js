import{j as e}from"./jsx-runtime-DSKd13jk.js";import{T as A}from"./Table-D_BahyXC.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./focus-CTs3iFPq.js";import"./ScrollFade-B6Hf_to3.js";import"./LocaleProvider-DH0RxYug.js";const r={white:"#ffffff",black:"#000000",gray:{50:"#f9fafb",100:"#f3f4f6",200:"#e5e7eb",300:"#d1d5db",400:"#9ca3af",500:"#6b7280",600:"#4b5563",700:"#374151",800:"#1f2937",900:"#111827",950:"#030712"},green:{50:"#f0fdf4",100:"#dcfce7",200:"#bbf7d0",300:"#86efac",400:"#4ade80",500:"#22c55e",600:"#16a34a",700:"#15803d",800:"#166534",900:"#14532d",950:"#052e16"},blue:{50:"#eff6ff",100:"#dbeafe",200:"#bfdbfe",300:"#93c5fd",400:"#60a5fa",500:"#3b82f6",600:"#2563eb",700:"#1d4ed8",800:"#1e40af",900:"#1e3a8a",950:"#172554"},red:{50:"#fef2f2",100:"#fee2e2",200:"#fecaca",300:"#fca5a5",400:"#f87171",500:"#ef4444",600:"#dc2626",700:"#b91c1c",800:"#991b1b",900:"#7f1d1d",950:"#450a0a"},amber:{50:"#fffbeb",100:"#fef3c7",200:"#fde68a",300:"#fcd34d",400:"#fbbf24",500:"#f59e0b",600:"#d97706",700:"#b45309",800:"#92400e",900:"#78350f",950:"#451a03"},purple:{50:"#faf5ff",100:"#f3e8ff",200:"#e9d5ff",300:"#d8b4fe",400:"#c084fc",500:"#a855f7",600:"#9333ea",700:"#7e22ce",800:"#6b21a8",900:"#581c87",950:"#3b0764"},teal:{50:"#f0fdfa",100:"#ccfbf1",200:"#99f6e4",300:"#5eead4",400:"#2dd4bf",500:"#14b8a6",600:"#0d9488",700:"#0f766e",800:"#115e59",900:"#134e4a",950:"#042f2e"}},z={background:r.white,foreground:r.gray[900],card:r.white,cardForeground:r.gray[900],muted:r.gray[100],mutedForeground:r.gray[600],primary:r.purple[600],primaryForeground:r.white,secondary:r.gray[100],secondaryForeground:r.gray[700],accent:r.teal[500],accentForeground:r.gray[900],success:r.green[600],successForeground:r.gray[900],warning:r.amber[500],warningForeground:r.gray[900],danger:r.red[600],dangerForeground:r.white,info:r.blue[600],infoForeground:r.white,successSoft:r.green[50],successSoftForeground:r.green[800],successBorder:r.green[200],warningSoft:r.amber[50],warningSoftForeground:r.amber[800],warningBorder:r.amber[200],dangerSoft:r.red[50],dangerSoftForeground:r.red[800],dangerBorder:r.red[200],infoSoft:r.blue[50],infoSoftForeground:r.blue[800],infoBorder:r.blue[200],border:r.gray[200],input:r.gray[200],ring:r.purple[600]},C={background:r.gray[950],foreground:r.gray[50],card:r.gray[900],cardForeground:r.gray[50],muted:r.gray[800],mutedForeground:r.gray[400],primary:r.purple[500],primaryForeground:r.gray[950],secondary:r.gray[800],secondaryForeground:r.gray[100],accent:r.teal[400],accentForeground:r.gray[950],success:r.green[500],successForeground:r.gray[950],warning:r.amber[400],warningForeground:r.gray[950],danger:r.red[500],dangerForeground:r.gray[950],info:r.blue[500],infoForeground:r.gray[950],successSoft:r.green[950],successSoftForeground:r.green[200],successBorder:r.green[900],warningSoft:r.amber[950],warningSoftForeground:r.amber[200],warningBorder:r.amber[900],dangerSoft:r.red[950],dangerSoftForeground:r.red[200],dangerBorder:r.red[900],infoSoft:r.blue[950],infoSoftForeground:r.blue[200],infoBorder:r.blue[900],border:r.gray[800],input:r.gray[800],ring:r.purple[500]},b={light:z,dark:C},T={0:0,px:1,.5:2,1:4,1.5:6,2:8,2.5:10,3:12,3.5:14,4:16,5:20,6:24,7:28,8:32,9:36,10:40,11:44,12:48,14:56,16:64,20:80,24:96,28:112,32:128},R={none:0,sm:2,md:6,lg:8,xl:12,"2xl":16,"3xl":24,full:9999},P={xs:12,sm:14,base:16,lg:18,xl:20,"2xl":24,"3xl":30,"4xl":36,"5xl":48},W={none:1,tight:1.25,snug:1.375,normal:1.5,relaxed:1.625,loose:2},B={normal:"400",medium:"500",semibold:"600",bold:"700"},V={title:"Foundation/Design Tokens",parameters:{layout:"fullscreen",docs:{description:{component:"Visual review surface for `@arkite-ui/core/tokens`. Use this page to validate color choices, contrast ratios, and scale values before approving the token system."}},a11y:{config:{rules:[{id:"color-contrast",enabled:!1}]}}}};function I(t){const n=t.replace("#","");return[parseInt(n.slice(0,2),16),parseInt(n.slice(2,4),16),parseInt(n.slice(4,6),16)]}function k(t){const[n,o,i]=I(t).map(a=>{const s=a/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)});return .2126*n+.7152*o+.0722*i}function j(t,n){const o=k(t),i=k(n),[a,s]=o>i?[o,i]:[i,o];return(a+.05)/(s+.05)}function w(t){return t>=7?{grade:"AAA",color:"#15803d"}:t>=4.5?{grade:"AA",color:"#15803d"}:t>=3?{grade:"AA Large",color:"#b45309"}:{grade:"FAIL",color:"#dc2626"}}function d({title:t,subtitle:n,children:o}){return e.jsxs("section",{style:{marginBottom:48},children:[e.jsx("h2",{style:{fontSize:20,fontWeight:600,marginBottom:4,color:"#111827"},children:t}),n&&e.jsx("p",{style:{fontSize:14,color:"#6b7280",marginBottom:16},children:n}),o]})}function l({children:t}){return e.jsx("div",{style:{padding:32,background:"#fafafa",minHeight:"100vh",fontFamily:"system-ui, -apple-system, sans-serif"},children:t})}const S=[{label:"primary",bg:"primary",fg:"primaryForeground"},{label:"secondary",bg:"secondary",fg:"secondaryForeground"},{label:"accent",bg:"accent",fg:"accentForeground"},{label:"success",bg:"success",fg:"successForeground"},{label:"warning",bg:"warning",fg:"warningForeground"},{label:"danger",bg:"danger",fg:"dangerForeground"},{label:"info",bg:"info",fg:"infoForeground"}],v=[{label:"background / foreground",bg:"background",fg:"foreground"},{label:"card / cardForeground",bg:"card",fg:"cardForeground"},{label:"muted / mutedForeground",bg:"muted",fg:"mutedForeground"}];function L({pair:t,scheme:n}){const o=b[n],i=o[t.bg],a=o[t.fg],s=j(a,i),c=w(s);return e.jsxs("div",{style:{border:"1px solid #e5e7eb",borderRadius:8,overflow:"hidden",background:"#fff"},children:[e.jsxs("div",{style:{background:i,color:a,padding:"20px 16px",minHeight:80,display:"flex",flexDirection:"column",justifyContent:"space-between"},children:[e.jsx("div",{style:{fontWeight:600,fontSize:16},children:t.label}),e.jsx("div",{style:{fontSize:12},children:"The quick brown fox jumps over the lazy dog"})]}),e.jsxs("div",{style:{padding:"8px 12px",background:"#fff",borderTop:"1px solid #f3f4f6",display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:11,fontFamily:"ui-monospace, monospace",color:"#6b7280"},children:[e.jsxs("div",{children:[e.jsxs("div",{children:["bg ",i]}),e.jsxs("div",{children:["fg ",a]})]}),e.jsxs("div",{style:{background:c.color,color:"#fff",padding:"4px 8px",borderRadius:4,fontWeight:600,fontSize:11},title:`${s.toFixed(2)}:1 contrast ratio`,children:[c.grade," · ",s.toFixed(2)]})]})]})}function x({scheme:t,pairs:n}){return e.jsxs("div",{children:[e.jsx("h3",{style:{fontSize:13,fontWeight:600,textTransform:"uppercase",letterSpacing:.5,color:"#6b7280",marginBottom:12},children:t}),e.jsx("div",{style:{display:"grid",gridTemplateColumns:"1fr",gap:12},children:n.map(o=>e.jsx(L,{pair:o,scheme:t},`${t}-${o.label}`))})]})}function F({scheme:t}){const n=b[t];return e.jsxs("div",{style:{background:n.background,padding:20,borderRadius:8,border:`1px solid ${n.border}`},children:[e.jsxs("div",{style:{fontSize:12,color:n.mutedForeground,marginBottom:8},children:[t," · form surfaces"]}),e.jsxs("div",{style:{display:"flex",gap:8,flexWrap:"wrap"},children:[e.jsx("div",{style:{background:n.background,color:n.foreground,border:`1px solid ${n.input}`,borderRadius:6,padding:"8px 12px",fontSize:14},children:"Input field"}),e.jsx("div",{style:{background:n.background,color:n.foreground,border:`2px solid ${n.ring}`,borderRadius:6,padding:"8px 12px",fontSize:14},children:"Focused (ring)"}),e.jsx("div",{style:{color:n.mutedForeground,padding:"8px 12px",fontSize:14},children:"Muted helper text"})]})]})}function _({name:t,scale:n}){const o=["50","100","200","300","400","500","600","700","800","900","950"];return e.jsxs("div",{style:{marginBottom:12},children:[e.jsx("div",{style:{fontSize:12,fontWeight:600,marginBottom:4,color:"#374151"},children:t}),e.jsx("div",{style:{display:"flex",gap:4,flexWrap:"wrap"},children:o.map(i=>{const a=n[i],c=j(a,"#ffffff")>=3?"#fff":"#111";return e.jsxs("div",{style:{background:a,color:c,padding:8,fontSize:10,fontFamily:"ui-monospace, monospace",width:64,textAlign:"center",borderRadius:4},title:a,children:[e.jsx("div",{style:{fontWeight:600},children:i}),e.jsx("div",{style:{opacity:.85,marginTop:2},children:a.replace("#","")})]},i)})})]})}const g=()=>e.jsx(l,{children:e.jsx(d,{title:"Status colors — light vs dark",subtitle:"Each swatch shows background + foreground pair with WCAG 2.1 contrast ratio. AA = 4.5 ✓, AA Large = 3.0 (large text only), AAA = 7.0.",children:e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 320px), 1fr))",gap:24},children:[e.jsx(x,{scheme:"light",pairs:S}),e.jsx(x,{scheme:"dark",pairs:S})]})})}),f=()=>e.jsxs(l,{children:[e.jsx(d,{title:"Surface colors — light vs dark",subtitle:"Background, card, and muted pairs. Watch out: muted/mutedForeground on small body text needs 4.5:1 ratio.",children:e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 320px), 1fr))",gap:24},children:[e.jsx(x,{scheme:"light",pairs:v}),e.jsx(x,{scheme:"dark",pairs:v})]})}),e.jsx(d,{title:"Form & focus tokens",subtitle:"Input borders, focus ring, helper text density.",children:e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 320px), 1fr))",gap:24},children:[e.jsx(F,{scheme:"light"}),e.jsx(F,{scheme:"dark"})]})})]}),p=()=>e.jsx(l,{children:e.jsx(d,{title:"Primitive color scales",subtitle:"Reference only — these are the building blocks. Always prefer semantic tokens in product code.",children:["gray","green","blue","red","amber","purple","teal"].map(t=>e.jsx(_,{name:t,scale:r[t]},t))})}),u=()=>e.jsx(l,{children:e.jsx(d,{title:"Spacing scale",subtitle:"Tailwind 4px base unit. Numeric values work directly in React Native StyleSheet.",children:e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:6},children:Object.entries(T).map(([t,n])=>e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:16,fontSize:13},children:[e.jsxs("div",{style:{width:60,fontFamily:"ui-monospace, monospace",color:"#6b7280",textAlign:"right"},children:["spacing[",t,"]"]}),e.jsxs("div",{style:{width:60,fontFamily:"ui-monospace, monospace",color:"#374151"},children:[n,"px"]}),e.jsx("div",{style:{background:"#9333ea",height:16,width:n}})]},t))})})}),m=()=>e.jsx(l,{children:e.jsx(d,{title:"Border radius scale",children:e.jsx("div",{style:{display:"flex",gap:16,flexWrap:"wrap"},children:Object.entries(R).map(([t,n])=>e.jsxs("div",{style:{textAlign:"center"},children:[e.jsx("div",{style:{background:"#9333ea",width:96,height:96,borderRadius:n,marginBottom:8}}),e.jsxs("div",{style:{fontFamily:"ui-monospace, monospace",fontSize:12,color:"#374151"},children:["radius.",t]}),e.jsxs("div",{style:{fontSize:11,color:"#6b7280"},children:[n,"px"]})]},t))})})}),h=()=>e.jsxs(l,{children:[e.jsx(d,{title:"Font sizes",children:e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:12},children:Object.entries(P).map(([t,n])=>e.jsxs("div",{style:{display:"flex",alignItems:"baseline",gap:16},children:[e.jsxs("div",{style:{width:100,fontFamily:"ui-monospace, monospace",fontSize:12,color:"#6b7280",textAlign:"right"},children:["fontSize.",t]}),e.jsxs("div",{style:{width:60,fontSize:12,color:"#374151",fontFamily:"ui-monospace, monospace"},children:[n,"px"]}),e.jsx("div",{style:{fontSize:n,color:"#111827",lineHeight:1.2},children:"The quick brown fox"})]},t))})}),e.jsx(d,{title:"Line heights",subtitle:"Unitless multipliers. Multiply by font size to get pixel value.",children:Object.entries(W).map(([t,n])=>e.jsxs("div",{style:{border:"1px solid #e5e7eb",borderRadius:6,padding:12,marginBottom:8,background:"#fff"},children:[e.jsxs("div",{style:{fontSize:11,color:"#6b7280",marginBottom:4,fontFamily:"ui-monospace, monospace"},children:["lineHeight.",t," = ",n]}),e.jsx("div",{style:{fontSize:14,lineHeight:n,color:"#111827"},children:"The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump."})]},t))}),e.jsx(d,{title:"Font weights",children:e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:8},children:Object.entries(B).map(([t,n])=>e.jsxs("div",{style:{display:"flex",alignItems:"baseline",gap:16},children:[e.jsxs("div",{style:{width:140,fontFamily:"ui-monospace, monospace",fontSize:12,color:"#6b7280",textAlign:"right"},children:["fontWeight.",t]}),e.jsxs("div",{style:{fontSize:18,fontWeight:n,color:"#111827"},children:["The quick brown fox (",n,")"]})]},t))})})]});function D(){const t=[];for(const n of["light","dark"])for(const o of[...S,...v]){const i=b[n][o.fg],a=b[n][o.bg],s=j(i,a);t.push({scheme:n,label:o.label,fg:i,bg:a,ratio:s,grade:w(s)})}return t.sort((n,o)=>n.ratio-o.ratio)}const y=()=>{const t=D(),n=t.filter(o=>o.grade.grade==="FAIL"||o.grade.grade==="AA Large");return e.jsx(l,{children:e.jsx(d,{title:"Contrast audit",subtitle:`All semantic foreground/background pairs of @arkite-ui/core/tokens (the hex tokens for non-DOM targets), sorted by WCAG 2.1 contrast ratio (lowest first). This page does not read CSS variables: it reflects neither the default CSS theme nor your overrides. ${n.length} pair${n.length===1?"":"s"} need attention.`,children:e.jsxs(A,{wrapperProps:{role:"region","aria-label":"Contrast results",tabIndex:0,onKeyDown(o){if(o.target!==o.currentTarget||o.defaultPrevented||o.nativeEvent.isComposing||o.altKey||o.ctrlKey||o.metaKey||o.shiftKey)return;const i=o.currentTarget;if(!(i.scrollWidth<=i.clientWidth)){switch(o.key){case"Home":i.scrollLeft=0;break;case"End":i.scrollLeft=i.scrollWidth;break;case"ArrowLeft":i.scrollLeft-=40;break;case"ArrowRight":i.scrollLeft+=40;break;default:return}o.preventDefault()}}},style:{width:"100%",borderCollapse:"collapse",fontSize:13},children:[e.jsx("thead",{children:e.jsxs("tr",{style:{background:"#f3f4f6",textAlign:"left"},children:[e.jsx("th",{style:{padding:8},children:"Scheme"}),e.jsx("th",{style:{padding:8},children:"Pair"}),e.jsx("th",{style:{padding:8},children:"FG"}),e.jsx("th",{style:{padding:8},children:"BG"}),e.jsx("th",{style:{padding:8},children:"Ratio"}),e.jsx("th",{style:{padding:8},children:"Grade"}),e.jsx("th",{style:{padding:8},children:"Sample"})]})}),e.jsx("tbody",{children:t.map((o,i)=>e.jsxs("tr",{style:{borderBottom:"1px solid #e5e7eb"},children:[e.jsx("td",{style:{padding:8,fontFamily:"ui-monospace, monospace",color:"#6b7280"},children:o.scheme}),e.jsx("td",{style:{padding:8},children:o.label}),e.jsx("td",{style:{padding:8,fontFamily:"ui-monospace, monospace",fontSize:11,color:"#6b7280"},children:o.fg}),e.jsx("td",{style:{padding:8,fontFamily:"ui-monospace, monospace",fontSize:11,color:"#6b7280"},children:o.bg}),e.jsx("td",{style:{padding:8,fontFamily:"ui-monospace, monospace",fontWeight:600},children:o.ratio.toFixed(2)}),e.jsx("td",{style:{padding:8},children:e.jsx("span",{style:{background:o.grade.color,color:"#fff",padding:"3px 8px",borderRadius:4,fontSize:11,fontWeight:600},children:o.grade.grade})}),e.jsx("td",{style:{padding:8},children:e.jsx("span",{style:{background:o.bg,color:o.fg,padding:"4px 10px",borderRadius:4,fontSize:12},children:"Sample text"})})]},i))})]})})})};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`() => <PageFrame>
    <Section title="Status colors — light vs dark" subtitle="Each swatch shows background + foreground pair with WCAG 2.1 contrast ratio. AA = 4.5 ✓, AA Large = 3.0 (large text only), AAA = 7.0.">
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
      gap: 24
    }}>
        <SchemeColumn scheme="light" pairs={STATUS_PAIRS} />
        <SchemeColumn scheme="dark" pairs={STATUS_PAIRS} />
      </div>
    </Section>
  </PageFrame>`,...g.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`() => <PageFrame>
    <Section title="Surface colors — light vs dark" subtitle="Background, card, and muted pairs. Watch out: muted/mutedForeground on small body text needs 4.5:1 ratio.">
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
      gap: 24
    }}>
        <SchemeColumn scheme="light" pairs={SURFACE_PAIRS} />
        <SchemeColumn scheme="dark" pairs={SURFACE_PAIRS} />
      </div>
    </Section>

    <Section title="Form & focus tokens" subtitle="Input borders, focus ring, helper text density.">
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
      gap: 24
    }}>
        <FormTokens scheme="light" />
        <FormTokens scheme="dark" />
      </div>
    </Section>
  </PageFrame>`,...f.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`() => <PageFrame>
    <Section title="Primitive color scales" subtitle="Reference only — these are the building blocks. Always prefer semantic tokens in product code.">
      {(['gray', 'green', 'blue', 'red', 'amber', 'purple', 'teal'] as const).map(name => <PrimitiveRow key={name} name={name} scale={primitives[name]} />)}
    </Section>
  </PageFrame>`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`() => <PageFrame>
    <Section title="Spacing scale" subtitle="Tailwind 4px base unit. Numeric values work directly in React Native StyleSheet.">
      <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }}>
        {Object.entries(spacing).map(([key, value]) => <div key={key} style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        fontSize: 13
      }}>
            <div style={{
          width: 60,
          fontFamily: 'ui-monospace, monospace',
          color: '#6b7280',
          textAlign: 'right'
        }}>
              spacing[{key}]
            </div>
            <div style={{
          width: 60,
          fontFamily: 'ui-monospace, monospace',
          color: '#374151'
        }}>
              {value}px
            </div>
            <div style={{
          background: '#9333ea',
          height: 16,
          width: value
        }} />
          </div>)}
      </div>
    </Section>
  </PageFrame>`,...u.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`() => <PageFrame>
    <Section title="Border radius scale">
      <div style={{
      display: 'flex',
      gap: 16,
      flexWrap: 'wrap'
    }}>
        {Object.entries(radius).map(([key, value]) => <div key={key} style={{
        textAlign: 'center'
      }}>
            <div style={{
          background: '#9333ea',
          width: 96,
          height: 96,
          borderRadius: value,
          marginBottom: 8
        }} />
            <div style={{
          fontFamily: 'ui-monospace, monospace',
          fontSize: 12,
          color: '#374151'
        }}>
              radius.{key}
            </div>
            <div style={{
          fontSize: 11,
          color: '#6b7280'
        }}>{value}px</div>
          </div>)}
      </div>
    </Section>
  </PageFrame>`,...m.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`() => <PageFrame>
    <Section title="Font sizes">
      <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }}>
        {Object.entries(fontSize).map(([key, value]) => <div key={key} style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 16
      }}>
            <div style={{
          width: 100,
          fontFamily: 'ui-monospace, monospace',
          fontSize: 12,
          color: '#6b7280',
          textAlign: 'right'
        }}>
              fontSize.{key}
            </div>
            <div style={{
          width: 60,
          fontSize: 12,
          color: '#374151',
          fontFamily: 'ui-monospace, monospace'
        }}>
              {value}px
            </div>
            <div style={{
          fontSize: value,
          color: '#111827',
          lineHeight: 1.2
        }}>
              The quick brown fox
            </div>
          </div>)}
      </div>
    </Section>

    <Section title="Line heights" subtitle="Unitless multipliers. Multiply by font size to get pixel value.">
      {Object.entries(lineHeight).map(([key, value]) => <div key={key} style={{
      border: '1px solid #e5e7eb',
      borderRadius: 6,
      padding: 12,
      marginBottom: 8,
      background: '#fff'
    }}>
          <div style={{
        fontSize: 11,
        color: '#6b7280',
        marginBottom: 4,
        fontFamily: 'ui-monospace, monospace'
      }}>
            lineHeight.{key} = {value}
          </div>
          <div style={{
        fontSize: 14,
        lineHeight: value,
        color: '#111827'
      }}>
            The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.
            How vexingly quick daft zebras jump.
          </div>
        </div>)}
    </Section>

    <Section title="Font weights">
      <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }}>
        {Object.entries(fontWeight).map(([key, value]) => <div key={key} style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 16
      }}>
            <div style={{
          width: 140,
          fontFamily: 'ui-monospace, monospace',
          fontSize: 12,
          color: '#6b7280',
          textAlign: 'right'
        }}>
              fontWeight.{key}
            </div>
            <div style={{
          fontSize: 18,
          fontWeight: value as React.CSSProperties['fontWeight'],
          color: '#111827'
        }}>
              The quick brown fox ({value})
            </div>
          </div>)}
      </div>
    </Section>
  </PageFrame>`,...h.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`() => {
  const rows = buildContrastRows();
  const fails = rows.filter(r => r.grade.grade === 'FAIL' || r.grade.grade === 'AA Large');
  return <PageFrame>
      <Section title="Contrast audit" subtitle={\`All semantic foreground/background pairs of @arkite-ui/core/tokens (the hex tokens for non-DOM targets), sorted by WCAG 2.1 contrast ratio (lowest first). This page does not read CSS variables: it reflects neither the default CSS theme nor your overrides. \${fails.length} pair\${fails.length === 1 ? '' : 's'} need attention.\`}>
        <Table wrapperProps={{
        role: 'region',
        'aria-label': 'Contrast results',
        tabIndex: 0,
        onKeyDown(event) {
          if (event.target !== event.currentTarget || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const region = event.currentTarget;
          if (region.scrollWidth <= region.clientWidth) return;
          switch (event.key) {
            case 'Home':
              region.scrollLeft = 0;
              break;
            case 'End':
              region.scrollLeft = region.scrollWidth;
              break;
            case 'ArrowLeft':
              region.scrollLeft -= 40;
              break;
            case 'ArrowRight':
              region.scrollLeft += 40;
              break;
            default:
              return;
          }
          event.preventDefault();
        }
      }} style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: 13
      }}>
          <thead>
            <tr style={{
            background: '#f3f4f6',
            textAlign: 'left'
          }}>
              <th style={{
              padding: 8
            }}>Scheme</th>
              <th style={{
              padding: 8
            }}>Pair</th>
              <th style={{
              padding: 8
            }}>FG</th>
              <th style={{
              padding: 8
            }}>BG</th>
              <th style={{
              padding: 8
            }}>Ratio</th>
              <th style={{
              padding: 8
            }}>Grade</th>
              <th style={{
              padding: 8
            }}>Sample</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => <tr key={i} style={{
            borderBottom: '1px solid #e5e7eb'
          }}>
                <td style={{
              padding: 8,
              fontFamily: 'ui-monospace, monospace',
              color: '#6b7280'
            }}>
                  {row.scheme}
                </td>
                <td style={{
              padding: 8
            }}>{row.label}</td>
                <td style={{
              padding: 8,
              fontFamily: 'ui-monospace, monospace',
              fontSize: 11,
              color: '#6b7280'
            }}>
                  {row.fg}
                </td>
                <td style={{
              padding: 8,
              fontFamily: 'ui-monospace, monospace',
              fontSize: 11,
              color: '#6b7280'
            }}>
                  {row.bg}
                </td>
                <td style={{
              padding: 8,
              fontFamily: 'ui-monospace, monospace',
              fontWeight: 600
            }}>
                  {row.ratio.toFixed(2)}
                </td>
                <td style={{
              padding: 8
            }}>
                  <span style={{
                background: row.grade.color,
                color: '#fff',
                padding: '3px 8px',
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 600
              }}>
                    {row.grade.grade}
                  </span>
                </td>
                <td style={{
              padding: 8
            }}>
                  <span style={{
                background: row.bg,
                color: row.fg,
                padding: '4px 10px',
                borderRadius: 4,
                fontSize: 12
              }}>
                    Sample text
                  </span>
                </td>
              </tr>)}
          </tbody>
        </Table>
      </Section>
    </PageFrame>;
}`,...y.parameters?.docs?.source}}};const J=["SemanticColors_Status","SemanticColors_Surfaces","Primitives_AllScales","Scales_Spacing","Scales_Radius","Scales_Typography","ContrastAudit"];export{y as ContrastAudit,p as Primitives_AllScales,m as Scales_Radius,u as Scales_Spacing,h as Scales_Typography,g as SemanticColors_Status,f as SemanticColors_Surfaces,J as __namedExportsOrder,V as default};
