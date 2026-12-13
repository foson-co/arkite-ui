import{j as e}from"./jsx-runtime-DSKd13jk.js";import{S as t}from"./ScrollFade-B6Hf_to3.js";import{B as n}from"./Button-B6F2axdk.js";import{B as i}from"./Badge-BVp6gm-v.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";const y={title:"Layout/ScrollFade",component:t,parameters:{layout:"padded",docs:{description:{component:"`ScrollFade` marks a horizontally scrollable strip as scrollable. The fade\nshows only on the side where content is actually hidden, so a row that fits\nlooks untouched."}}}},l=["總覽","技術面","籌碼面","財報","月營收","法人動向","融資融券","同業比較","事件與新聞","量化評分","回測"],s={render:()=>e.jsx("div",{className:"max-w-[420px] rounded-lg border p-2",children:e.jsx(t,{scrollClassName:"pb-1",children:e.jsx("div",{className:"flex w-max gap-1",children:l.map((a,d)=>e.jsx(n,{variant:d===0?"primary":"ghost",size:"sm",className:"rounded-full whitespace-nowrap",children:a},a))})})})},r={render:()=>e.jsxs("div",{className:"max-w-[420px] rounded-lg border px-6 py-4",children:[e.jsx("p",{className:"text-muted-foreground mb-3 text-sm",children:"Padded content sits at 24px."}),e.jsx(t,{className:"-mx-6",scrollClassName:"px-6",tabIndex:0,role:"region","aria-label":"Sections",children:e.jsx("div",{className:"flex w-max gap-2",children:l.map(a=>e.jsx(i,{variant:"secondary",className:"whitespace-nowrap",children:a},a))})})]})},o={render:()=>e.jsx("div",{className:"max-w-[420px] rounded-lg border p-2",children:e.jsx(t,{children:e.jsx("div",{className:"flex gap-1",children:l.slice(0,3).map(a=>e.jsx(n,{variant:"ghost",size:"sm",className:"rounded-full",children:a},a))})})})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div className="max-w-[420px] rounded-lg border p-2">
      <ScrollFade scrollClassName="pb-1">
        <div className="flex w-max gap-1">
          {SECTIONS.map((s, i) => <Button key={s} variant={i === 0 ? 'primary' : 'ghost'} size="sm" className="rounded-full whitespace-nowrap">
              {s}
            </Button>)}
        </div>
      </ScrollFade>
    </div>
}`,...s.parameters?.docs?.source},description:{story:"Sub-navigation that outgrows narrow viewports — the common case.",...s.parameters?.docs?.description}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <div className="max-w-[420px] rounded-lg border px-6 py-4">
      <p className="text-muted-foreground mb-3 text-sm">Padded content sits at 24px.</p>
      <ScrollFade className="-mx-6" scrollClassName="px-6"
    // Badges are not focusable, so the scroll region itself must be
    tabIndex={0} role="region" aria-label="Sections">
        <div className="flex w-max gap-2">
          {SECTIONS.map(s => <Badge key={s} variant="secondary" className="whitespace-nowrap">
              {s}
            </Badge>)}
        </div>
      </ScrollFade>
    </div>
}`,...r.parameters?.docs?.source},description:{story:"Bleeding the scroll area past the container padding: the negative margin goes\non the outer box (`className`) and the padding on the scrolling element\n(`scrollClassName`), so the fades stay aligned with the visible edges.",...r.parameters?.docs?.description}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <div className="max-w-[420px] rounded-lg border p-2">
      <ScrollFade>
        <div className="flex gap-1">
          {SECTIONS.slice(0, 3).map(s => <Button key={s} variant="ghost" size="sm" className="rounded-full">
              {s}
            </Button>)}
        </div>
      </ScrollFade>
    </div>
}`,...o.parameters?.docs?.source},description:{story:"Content that fits gets no fade at all.",...o.parameters?.docs?.description}}};const j=["PillRow","FullBleed","NoOverflow"];export{r as FullBleed,o as NoOverflow,s as PillRow,j as __namedExportsOrder,y as default};
