import{j as r}from"./jsx-runtime-g8mjEmdK.js";import{r as c}from"./iframe-bkjjx13o.js";import{c as u}from"./cn-C8nBGPD0.js";import"./preload-helper-PPVm8Dsz.js";const p={sm:"max-w-screen-sm",md:"max-w-screen-md",lg:"max-w-screen-lg",xl:"max-w-screen-xl","2xl":"max-w-screen-2xl",full:"max-w-full"},a=c.forwardRef(({className:e,size:n="xl",centered:l=!0,padded:d=!0,children:o,...i},m)=>r.jsx("div",{ref:m,className:u("w-full",p[n],l&&"mx-auto",d&&"px-4 sm:px-6 lg:px-8",e),...i,children:o}));a.displayName="Container";try{a.displayName="Container",a.__docgenInfo={description:"Responsive container with configurable max-width and padding.",displayName:"Container",props:{size:{defaultValue:{value:"xl"},description:"Maximum width",name:"size",required:!1,type:{name:"enum",value:[{value:'"sm"'},{value:'"md"'},{value:'"lg"'},{value:'"xl"'},{value:'"2xl"'},{value:'"full"'}]}},centered:{defaultValue:{value:"true"},description:"Center content horizontally",name:"centered",required:!1,type:{name:"boolean"}},padded:{defaultValue:{value:"true"},description:"Add horizontal padding",name:"padded",required:!1,type:{name:"boolean"}}}}}catch{}const y={title:"Layout/Container",component:a,argTypes:{size:{control:"select",options:["sm","md","lg","xl","2xl","full"]},centered:{control:"boolean"},padded:{control:"boolean"}},args:{size:"xl",centered:!0,padded:!0},parameters:{layout:"fullscreen"}},t={render:e=>r.jsx(a,{...e,children:r.jsx("div",{className:"bg-muted rounded-lg p-8 text-center",children:r.jsxs("p",{className:"text-muted-foreground",children:["Container content (size: ",e.size,")"]})})})},s={render:()=>r.jsx("div",{className:"space-y-4",children:["sm","md","lg","xl","2xl"].map(e=>r.jsx(a,{size:e,children:r.jsx("div",{className:"bg-muted text-muted-foreground rounded-sm p-4 text-center text-sm",children:e})},e))})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: args => <Container {...args}>
      <div className="bg-muted rounded-lg p-8 text-center">
        <p className="text-muted-foreground">Container content (size: {args.size})</p>
      </div>
    </Container>
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-4">
      {(['sm', 'md', 'lg', 'xl', '2xl'] as const).map(size => <Container key={size} size={size}>
          <div className="bg-muted text-muted-foreground rounded-sm p-4 text-center text-sm">
            {size}
          </div>
        </Container>)}
    </div>
}`,...s.parameters?.docs?.source}}};const z=["Default","AllSizes"];export{s as AllSizes,t as Default,z as __namedExportsOrder,y as default};
