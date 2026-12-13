import{j as r}from"./jsx-runtime-DSKd13jk.js";import{e as m,B as n,a as i,c as t,f as d,g as c,h as l,d as u}from"./Breadcrumb-DByEZWA6.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./LocaleProvider-DH0RxYug.js";import"./chevron-right-CT8TXDbO.js";import"./createLucideIcon-DD7P4Qyv.js";const P={title:"Navigation/Breadcrumb",component:m,args:{items:[{label:"Home",href:"/"},{label:"Projects",href:"/projects"},{label:"Arkite UI"}]}},e={},a={args:{showHomeIcon:!0}},s={args:{maxItems:3,items:[{label:"Home",href:"/"},{label:"Organization",href:"/org"},{label:"Projects",href:"/projects"},{label:"Arkite UI",href:"/projects/arkite"},{label:"Settings"}]}},o={render:()=>r.jsx(n,{children:r.jsxs(i,{className:"flex-wrap",children:[r.jsxs(t,{children:[r.jsx(d,{href:"#projects",children:"Projects"}),r.jsx(c,{})]}),r.jsxs(t,{children:[r.jsx(l,{}),r.jsx(c,{})]}),r.jsx(t,{children:r.jsx(u,{children:"Permissions"})})]})})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:"{}",...e.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    showHomeIcon: true
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    maxItems: 3,
    items: [{
      label: 'Home',
      href: '/'
    }, {
      label: 'Organization',
      href: '/org'
    }, {
      label: 'Projects',
      href: '/projects'
    }, {
      label: 'Arkite UI',
      href: '/projects/arkite'
    }, {
      label: 'Settings'
    }]
  }
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <BreadcrumbRoot>
      <BreadcrumbList className="flex-wrap">
        <BreadcrumbItem>
          <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
          <BreadcrumbSeparator />
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
          <BreadcrumbSeparator />
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbPage>Permissions</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </BreadcrumbRoot>
}`,...o.parameters?.docs?.source}}};const S=["Default","WithHomeIcon","Truncated","Composed"];export{o as Composed,e as Default,s as Truncated,a as WithHomeIcon,S as __namedExportsOrder,P as default};
