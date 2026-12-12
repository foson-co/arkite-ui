import{j as t}from"./jsx-runtime-reCDfXhB.js";import{r as s}from"./iframe-Bp0uo_EZ.js";import{P as U,b as W,c as b,a as se,u as ae,d as X,e as le,D as ce,f as de,h as pe}from"./index-DURopTr0.js";import{A as ue,R as fe,c as K,C as he,a as me}from"./index-v42_8xnt.js";import{c as Te}from"./cn-C8nBGPD0.js";import{B as j}from"./Button-fb555DDo.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BJ_EbxDP.js";import"./index-CQMOA9_a.js";import"./focus-DYWBdD-A.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BbdQ2M8w.js";import"./LocaleProvider-Be5HqNGs.js";var ge=Object.freeze({position:"absolute",border:0,width:1,height:1,padding:0,margin:-1,overflow:"hidden",clip:"rect(0, 0, 0, 0)",whiteSpace:"nowrap",wordWrap:"normal"}),xe="VisuallyHidden",J=s.forwardRef((e,n)=>t.jsx(U.span,{...e,ref:n,style:{...ge,...e.style}}));J.displayName=xe;var ve=J,[H]=de("Tooltip",[K]),z=K(),Q="TooltipProvider",Ce=700,M="tooltip.open",[ye,G]=H(Q),Z=e=>{const{__scopeTooltip:n,delayDuration:o=Ce,skipDelayDuration:r=300,disableHoverableContent:i=!1,children:c}=e,l=s.useRef(!0),h=s.useRef(!1),a=s.useRef(0);return s.useEffect(()=>{const u=a.current;return()=>window.clearTimeout(u)},[]),t.jsx(ye,{scope:n,isOpenDelayedRef:l,delayDuration:o,onOpen:s.useCallback(()=>{window.clearTimeout(a.current),l.current=!1},[]),onClose:s.useCallback(()=>{window.clearTimeout(a.current),a.current=window.setTimeout(()=>l.current=!0,r)},[r]),isPointerInTransitRef:h,onPointerInTransitChange:s.useCallback(u=>{h.current=u},[]),disableHoverableContent:i,children:c})};Z.displayName=Q;var D="Tooltip",[je,A]=H(D),ee=e=>{const{__scopeTooltip:n,children:o,open:r,defaultOpen:i,onOpenChange:c,disableHoverableContent:l,delayDuration:h}=e,a=G(D,e.__scopeTooltip),u=z(n),[d,f]=s.useState(null),m=se(),p=s.useRef(0),g=l??a.disableHoverableContent,y=h??a.delayDuration,v=s.useRef(!1),[_,w]=ae({prop:r,defaultProp:i??!1,onChange:$=>{$?(a.onOpen(),document.dispatchEvent(new CustomEvent(M))):a.onClose(),c?.($)},caller:D}),E=s.useMemo(()=>_?v.current?"delayed-open":"instant-open":"closed",[_]),N=s.useCallback(()=>{window.clearTimeout(p.current),p.current=0,v.current=!1,w(!0)},[w]),O=s.useCallback(()=>{window.clearTimeout(p.current),p.current=0,w(!1)},[w]),Y=s.useCallback(()=>{window.clearTimeout(p.current),p.current=window.setTimeout(()=>{v.current=!0,w(!0),p.current=0},y)},[y,w]);return s.useEffect(()=>()=>{p.current&&(window.clearTimeout(p.current),p.current=0)},[]),t.jsx(fe,{...u,children:t.jsx(je,{scope:n,contentId:m,open:_,stateAttribute:E,trigger:d,onTriggerChange:f,onTriggerEnter:s.useCallback(()=>{a.isOpenDelayedRef.current?Y():N()},[a.isOpenDelayedRef,Y,N]),onTriggerLeave:s.useCallback(()=>{g?O():(window.clearTimeout(p.current),p.current=0)},[O,g]),onOpen:N,onClose:O,disableHoverableContent:g,children:o})})};ee.displayName=D;var V="TooltipTrigger",te=s.forwardRef((e,n)=>{const{__scopeTooltip:o,...r}=e,i=A(V,o),c=G(V,o),l=z(o),h=s.useRef(null),a=W(n,h,i.onTriggerChange),u=s.useRef(!1),d=s.useRef(!1),f=s.useCallback(()=>u.current=!1,[]);return s.useEffect(()=>()=>document.removeEventListener("pointerup",f),[f]),t.jsx(ue,{asChild:!0,...l,children:t.jsx(U.button,{"aria-describedby":i.open?i.contentId:void 0,"data-state":i.stateAttribute,...r,ref:a,onPointerMove:b(e.onPointerMove,m=>{m.pointerType!=="touch"&&!d.current&&!c.isPointerInTransitRef.current&&(i.onTriggerEnter(),d.current=!0)}),onPointerLeave:b(e.onPointerLeave,()=>{i.onTriggerLeave(),d.current=!1}),onPointerDown:b(e.onPointerDown,()=>{i.open&&i.onClose(),u.current=!0,document.addEventListener("pointerup",f,{once:!0})}),onFocus:b(e.onFocus,()=>{u.current||i.onOpen()}),onBlur:b(e.onBlur,i.onClose),onClick:b(e.onClick,i.onClose)})})});te.displayName=V;var F="TooltipPortal",[we,_e]=H(F,{forceMount:void 0}),oe=e=>{const{__scopeTooltip:n,forceMount:o,children:r,container:i}=e,c=A(F,n);return t.jsx(we,{scope:n,forceMount:o,children:t.jsx(X,{present:o||c.open,children:t.jsx(le,{asChild:!0,container:i,children:r})})})};oe.displayName=F;var R="TooltipContent",ne=s.forwardRef((e,n)=>{const o=_e(R,e.__scopeTooltip),{forceMount:r=o.forceMount,side:i="top",...c}=e,l=A(R,e.__scopeTooltip);return t.jsx(X,{present:r||l.open,children:l.disableHoverableContent?t.jsx(re,{side:i,...c,ref:n}):t.jsx(be,{side:i,...c,ref:n})})}),be=s.forwardRef((e,n)=>{const o=A(R,e.__scopeTooltip),r=G(R,e.__scopeTooltip),i=s.useRef(null),c=W(n,i),[l,h]=s.useState(null),{trigger:a,onClose:u}=o,d=i.current,{onPointerInTransitChange:f}=r,m=s.useCallback(()=>{h(null),f(!1)},[f]),p=s.useCallback((g,y)=>{const v=g.currentTarget,_={x:g.clientX,y:g.clientY},w=Oe(_,v.getBoundingClientRect()),E=De(_,w),N=Se(y.getBoundingClientRect()),O=Be([...E,...N]);h(O),f(!0)},[f]);return s.useEffect(()=>()=>m(),[m]),s.useEffect(()=>{if(a&&d){const g=v=>p(v,d),y=v=>p(v,a);return a.addEventListener("pointerleave",g),d.addEventListener("pointerleave",y),()=>{a.removeEventListener("pointerleave",g),d.removeEventListener("pointerleave",y)}}},[a,d,p,m]),s.useEffect(()=>{if(l){const g=y=>{const v=y.target,_={x:y.clientX,y:y.clientY},w=a?.contains(v)||d?.contains(v),E=!Ae(_,l);w?m():E&&(m(),u())};return document.addEventListener("pointermove",g),()=>document.removeEventListener("pointermove",g)}},[a,d,l,u,m]),t.jsx(re,{...e,ref:c})}),[Pe,Re]=H(D,{isInside:!1}),Ee=pe("TooltipContent"),re=s.forwardRef((e,n)=>{const{__scopeTooltip:o,children:r,"aria-label":i,onEscapeKeyDown:c,onPointerDownOutside:l,...h}=e,a=A(R,o),u=z(o),{onClose:d}=a;return s.useEffect(()=>(document.addEventListener(M,d),()=>document.removeEventListener(M,d)),[d]),s.useEffect(()=>{if(a.trigger){const f=m=>{m.target?.contains(a.trigger)&&d()};return window.addEventListener("scroll",f,{capture:!0}),()=>window.removeEventListener("scroll",f,{capture:!0})}},[a.trigger,d]),t.jsx(ce,{asChild:!0,disableOutsidePointerEvents:!1,onEscapeKeyDown:c,onPointerDownOutside:l,onFocusOutside:f=>f.preventDefault(),onDismiss:d,children:t.jsxs(he,{"data-state":a.stateAttribute,...u,...h,ref:n,style:{...h.style,"--radix-tooltip-content-transform-origin":"var(--radix-popper-transform-origin)","--radix-tooltip-content-available-width":"var(--radix-popper-available-width)","--radix-tooltip-content-available-height":"var(--radix-popper-available-height)","--radix-tooltip-trigger-width":"var(--radix-popper-anchor-width)","--radix-tooltip-trigger-height":"var(--radix-popper-anchor-height)"},children:[t.jsx(Ee,{children:r}),t.jsx(Pe,{scope:o,isInside:!0,children:t.jsx(ve,{id:a.contentId,role:"tooltip",children:i||r})})]})})});ne.displayName=R;var ie="TooltipArrow",Ne=s.forwardRef((e,n)=>{const{__scopeTooltip:o,...r}=e,i=z(o);return Re(ie,o).isInside?null:t.jsx(me,{...i,...r,ref:n})});Ne.displayName=ie;function Oe(e,n){const o=Math.abs(n.top-e.y),r=Math.abs(n.bottom-e.y),i=Math.abs(n.right-e.x),c=Math.abs(n.left-e.x);switch(Math.min(o,r,i,c)){case c:return"left";case i:return"right";case o:return"top";case r:return"bottom";default:throw new Error("unreachable")}}function De(e,n,o=5){const r=[];switch(n){case"top":r.push({x:e.x-o,y:e.y+o},{x:e.x+o,y:e.y+o});break;case"bottom":r.push({x:e.x-o,y:e.y-o},{x:e.x+o,y:e.y-o});break;case"left":r.push({x:e.x+o,y:e.y-o},{x:e.x+o,y:e.y+o});break;case"right":r.push({x:e.x-o,y:e.y-o},{x:e.x-o,y:e.y+o});break}return r}function Se(e){const{top:n,right:o,bottom:r,left:i}=e;return[{x:i,y:n},{x:o,y:n},{x:o,y:r},{x:i,y:r}]}function Ae(e,n){const{x:o,y:r}=e;let i=!1;for(let c=0,l=n.length-1;c<n.length;l=c++){const h=n[c],a=n[l],u=h.x,d=h.y,f=a.x,m=a.y;d>r!=m>r&&o<(f-u)*(r-d)/(m-d)+u&&(i=!i)}return i}function Be(e){const n=e.slice();return n.sort((o,r)=>o.x<r.x?-1:o.x>r.x?1:o.y<r.y?-1:o.y>r.y?1:0),Le(n)}function Le(e){if(e.length<=1)return e.slice();const n=[];for(let r=0;r<e.length;r++){const i=e[r];for(;n.length>=2;){const c=n[n.length-1],l=n[n.length-2];if((c.x-l.x)*(i.y-l.y)>=(c.y-l.y)*(i.x-l.x))n.pop();else break}n.push(i)}n.pop();const o=[];for(let r=e.length-1;r>=0;r--){const i=e[r];for(;o.length>=2;){const c=o[o.length-1],l=o[o.length-2];if((c.x-l.x)*(i.y-l.y)>=(c.y-l.y)*(i.x-l.x))o.pop();else break}o.push(i)}return o.pop(),n.length===1&&o.length===1&&n[0].x===o[0].x&&n[0].y===o[0].y?n:n.concat(o)}var Ie=Z,ke=ee,He=te,ze=oe,Me=ne;const q=Ie,C=ke,x=He,T=s.forwardRef(({className:e,sideOffset:n=4,children:o,...r},i)=>t.jsx(ze,{children:t.jsx(Me,{ref:i,sideOffset:n,className:Te("bg-foreground z-50 overflow-hidden rounded-md px-3 py-1.5","text-background text-xs shadow-md","animate-in fade-in-0 zoom-in-95","data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95","data-[side=bottom]:slide-in-from-top-2","data-[side=left]:slide-in-from-right-2","data-[side=right]:slide-in-from-left-2","data-[side=top]:slide-in-from-bottom-2",e),...r,children:o})}));T.displayName="TooltipContent";function S({content:e,side:n="top",delayDuration:o=200,className:r,children:i}){return t.jsxs(C,{delayDuration:o,children:[t.jsx(x,{asChild:!0,children:i}),t.jsx(T,{side:n,className:r,children:e})]})}try{S.displayName="SimpleTooltip",S.__docgenInfo={description:"Convenient wrapper that adds a tooltip to any child element on hover.",displayName:"SimpleTooltip",props:{content:{defaultValue:null,description:"Tooltip text",name:"content",required:!0,type:{name:"ReactNode"}},side:{defaultValue:{value:"top"},description:"Side to show tooltip",name:"side",required:!1,type:{name:"enum",value:[{value:'"left"'},{value:'"right"'},{value:'"top"'},{value:'"bottom"'}]}},delayDuration:{defaultValue:{value:"200"},description:"Delay before showing (ms)",name:"delayDuration",required:!1,type:{name:"number"}},className:{defaultValue:null,description:"Additional class name applied to the tooltip content",name:"className",required:!1,type:{name:"string"}}}}}catch{}try{q.displayName="TooltipProvider",q.__docgenInfo={description:"",displayName:"TooltipProvider",props:{}}}catch{}try{C.displayName="Tooltip",C.__docgenInfo={description:"",displayName:"Tooltip",props:{}}}catch{}try{x.displayName="TooltipTrigger",x.__docgenInfo={description:"",displayName:"TooltipTrigger",props:{asChild:{defaultValue:null,description:"",name:"asChild",required:!1,type:{name:"boolean"}}}}}catch{}try{T.displayName="TooltipContent",T.__docgenInfo={description:"Styled tooltip content panel with enter/exit animations.",displayName:"TooltipContent",props:{asChild:{defaultValue:null,description:"",name:"asChild",required:!1,type:{name:"boolean"}}}}}catch{}const et={component:S,subcomponents:{TooltipTrigger:x,TooltipContent:T},title:"Overlay/Tooltip",decorators:[e=>t.jsx(q,{children:t.jsx(e,{})})]},B=()=>t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",children:"Hover me"})}),t.jsx(T,{children:t.jsx("p",{children:"This is a tooltip"})})]}),L=()=>t.jsxs("div",{className:"flex gap-4",children:[t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Top"})}),t.jsx(T,{side:"top",children:"Top tooltip"})]}),t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Right"})}),t.jsx(T,{side:"right",children:"Right tooltip"})]}),t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Bottom"})}),t.jsx(T,{side:"bottom",children:"Bottom tooltip"})]}),t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Left"})}),t.jsx(T,{side:"left",children:"Left tooltip"})]})]}),I=()=>t.jsxs("div",{className:"flex gap-4",children:[t.jsx(S,{content:"Save your changes",children:t.jsx(j,{children:"Save"})}),t.jsx(S,{content:"Delete this item",side:"bottom",children:t.jsx(j,{variant:"destructive",children:"Delete"})})]}),k=()=>t.jsxs("div",{className:"flex gap-8",children:[t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Default (4px)"})}),t.jsx(T,{sideOffset:4,children:"sideOffset: 4"})]}),t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Relaxed (10px)"})}),t.jsx(T,{sideOffset:10,children:"sideOffset: 10"})]})]}),P=()=>t.jsxs("div",{className:"flex w-full justify-between px-0",children:[t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Left edge"})}),t.jsx(T,{side:"left",collisionPadding:8,children:"Auto-flips when clipped"})]}),t.jsxs(C,{children:[t.jsx(x,{asChild:!0,children:t.jsx(j,{variant:"outline",size:"sm",children:"Right edge"})}),t.jsx(T,{side:"right",collisionPadding:8,children:"Auto-flips when clipped"})]})]});P.parameters={layout:"padded"};B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`() => <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="outline">Hover me</Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>This is a tooltip</p>
    </TooltipContent>
  </Tooltip>`,...B.parameters?.docs?.source}}};L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`() => <div className="flex gap-4">
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Top
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">Top tooltip</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Right
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">Right tooltip</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Bottom
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Bottom tooltip</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Left
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">Left tooltip</TooltipContent>
    </Tooltip>
  </div>`,...L.parameters?.docs?.source}}};I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`() => <div className="flex gap-4">
    <SimpleTooltip content="Save your changes">
      <Button>Save</Button>
    </SimpleTooltip>
    <SimpleTooltip content="Delete this item" side="bottom">
      <Button variant="destructive">Delete</Button>
    </SimpleTooltip>
  </div>`,...I.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`() => <div className="flex gap-8">
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Default (4px)
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={4}>sideOffset: 4</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Relaxed (10px)
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={10}>sideOffset: 10</TooltipContent>
    </Tooltip>
  </div>`,...k.parameters?.docs?.source}}};P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`() => <div className="flex w-full justify-between px-0">
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Left edge
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left" collisionPadding={8}>
        Auto-flips when clipped
      </TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="sm">
          Right edge
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right" collisionPadding={8}>
        Auto-flips when clipped
      </TooltipContent>
    </Tooltip>
  </div>`,...P.parameters?.docs?.source},description:{story:"Radix auto-flips when hitting viewport edges",...P.parameters?.docs?.description}}};const tt=["Default","Positions","Simple","CustomOffset","BoundaryAware"];export{P as BoundaryAware,k as CustomOffset,B as Default,L as Positions,I as Simple,tt as __namedExportsOrder,et as default};
