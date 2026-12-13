import{j as e}from"./jsx-runtime-DSKd13jk.js";import{S as a,H as c}from"./Stack-BLm8EJT5.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./spacing-DYhnN04V.js";import"./responsive-Bk6lvVUl.js";import"./cn-C8nBGPD0.js";const r=({children:n})=>e.jsx("div",{className:"bg-primary/10 border-primary/20 rounded-sm border px-4 py-2 text-sm",children:n}),B={title:"Layout/Stack",component:a,argTypes:{direction:{control:"select",options:["row","column"]},spacing:{control:"select",options:["none","xs","sm","md","lg","xl"]},align:{control:"select",options:["start","center","end","stretch","baseline"]},justify:{control:"select",options:["start","center","end","between","around","evenly"]}},args:{direction:"column",spacing:"md"}},t={render:n=>e.jsxs(a,{...n,children:[e.jsx(r,{children:"Item 1"}),e.jsx(r,{children:"Item 2"}),e.jsx(r,{children:"Item 3"})]})},o={render:()=>e.jsxs(c,{spacing:"md",children:[e.jsx(r,{children:"Item 1"}),e.jsx(r,{children:"Item 2"}),e.jsx(r,{children:"Item 3"})]})},s={render:()=>e.jsxs(c,{justify:"between",fullWidth:!0,children:[e.jsx(r,{children:"Left"}),e.jsx(r,{children:"Right"})]}),parameters:{layout:"padded"}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: args => <Stack {...args}>
      <Box>Item 1</Box>
      <Box>Item 2</Box>
      <Box>Item 3</Box>
    </Stack>
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <HStack spacing="md">
      <Box>Item 1</Box>
      <Box>Item 2</Box>
      <Box>Item 3</Box>
    </HStack>
}`,...o.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <HStack justify="between" fullWidth>
      <Box>Left</Box>
      <Box>Right</Box>
    </HStack>,
  parameters: {
    layout: 'padded'
  }
}`,...s.parameters?.docs?.source}}};const j=["Vertical","Horizontal","SpaceBetween"];export{o as Horizontal,s as SpaceBetween,t as Vertical,j as __namedExportsOrder,B as default};
