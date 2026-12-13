import{j as t}from"./jsx-runtime-DSKd13jk.js";import{C as o}from"./Container-DV5qhhMV.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./responsive-Bk6lvVUl.js";import"./cn-C8nBGPD0.js";const l={title:"Layout/Container",component:o,argTypes:{size:{control:"select",options:["sm","md","lg","xl","2xl","full"]},centered:{control:"boolean"},padded:{control:"boolean"}},args:{size:"xl",centered:!0,padded:!0},parameters:{layout:"fullscreen"}},r={render:e=>t.jsx(o,{...e,children:t.jsx("div",{className:"bg-muted rounded-lg p-8 text-center",children:t.jsxs("p",{className:"text-muted-foreground",children:["Container content (size:"," ",typeof e.size=="object"?JSON.stringify(e.size):e.size,")"]})})})},s={render:()=>t.jsx("div",{className:"space-y-4",children:["sm","md","lg","xl","2xl"].map(e=>t.jsx(o,{size:e,children:t.jsx("div",{className:"bg-muted text-muted-foreground rounded-sm p-4 text-center text-sm",children:e})},e))})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: args => <Container {...args}>
      <div className="bg-muted rounded-lg p-8 text-center">
        <p className="text-muted-foreground">
          Container content (size:{' '}
          {typeof args.size === 'object' ? JSON.stringify(args.size) : args.size})
        </p>
      </div>
    </Container>
}`,...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      {(['sm', 'md', 'lg', 'xl', '2xl'] as const).map(size => <Container key={size} size={size}>
          <div className="bg-muted text-muted-foreground rounded-sm p-4 text-center text-sm">
            {size}
          </div>
        </Container>)}
    </div>
}`,...s.parameters?.docs?.source}}};const p=["Default","AllSizes"];export{s as AllSizes,r as Default,p as __namedExportsOrder,l as default};
