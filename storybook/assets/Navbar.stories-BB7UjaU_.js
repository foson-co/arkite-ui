import{j as a}from"./jsx-runtime-g8mjEmdK.js";import{N as o,a as c,b as i,c as r,d as e,e as v,f as m}from"./Navbar-BSYerHUp.js";import{A as d}from"./Avatar-Bbh9Aill.js";import{B as b}from"./Button-CUs-L48M.js";import"./iframe-bkjjx13o.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./current-marker-CwWbu46D.js";import"./focus-DYWBdD-A.js";import"./StatusDot-h1m7a6OT.js";import"./link-text-BXR0pmmz.js";import"./Spinner-BuHQ09pR.js";import"./LocaleProvider-BsL2sYBE.js";const A={title:"Navigation/Navbar",component:o,parameters:{layout:"fullscreen"}},t={render:()=>a.jsxs(o,{children:[a.jsx(c,{name:"Arkite"}),a.jsxs(i,{children:[a.jsx(e,{active:!0,children:"Dashboard"}),a.jsx(e,{children:"Projects"}),a.jsx(e,{children:"Settings"})]}),a.jsx(v,{}),a.jsx(i,{align:"right",children:a.jsx(r,{children:a.jsx(d,{size:"sm",fallback:"WC",status:"online"})})})]})},n={render:()=>a.jsxs(o,{children:[a.jsx(c,{name:"Arkite"}),a.jsxs(i,{children:[a.jsx(r,{children:a.jsx(e,{href:"#dashboard",children:"Dashboard"})}),a.jsx(r,{active:!0,children:a.jsx(e,{href:"#projects",active:!0,children:"Projects"})}),a.jsx(r,{children:a.jsx(e,{href:"#settings",children:"Settings"})})]})]})},s={render:()=>a.jsxs(o,{bordered:!0,children:[a.jsx(c,{name:"Admin Panel"}),a.jsx(v,{}),a.jsxs(i,{align:"right",children:[a.jsx(r,{children:a.jsx(b,{size:"sm",variant:"outline",children:"Docs"})}),a.jsx(m,{}),a.jsx(r,{children:a.jsx(b,{size:"sm",variant:"primary",children:"Sign In"})})]})]})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <Navbar>
      <NavbarBrand name="Arkite" />
      <NavbarContent>
        <NavbarLink active>Dashboard</NavbarLink>
        <NavbarLink>Projects</NavbarLink>
        <NavbarLink>Settings</NavbarLink>
      </NavbarContent>
      <NavbarSpacer />
      <NavbarContent align="right">
        <NavbarItem>
          <Avatar size="sm" fallback="WC" status="online" />
        </NavbarItem>
      </NavbarContent>
    </Navbar>
}`,...t.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <Navbar>
      <NavbarBrand name="Arkite" />
      <NavbarContent>
        <NavbarItem>
          <NavbarLink href="#dashboard">Dashboard</NavbarLink>
        </NavbarItem>
        <NavbarItem active>
          <NavbarLink href="#projects" active>
            Projects
          </NavbarLink>
        </NavbarItem>
        <NavbarItem>
          <NavbarLink href="#settings">Settings</NavbarLink>
        </NavbarItem>
      </NavbarContent>
    </Navbar>
}`,...n.parameters?.docs?.source},description:{story:"The current page carries a 2px bar on the Navbar's bottom edge, tab style,\nover the bottom border. Items in a `NavbarContent` fill the Navbar's height\nfor this, so the whole height of a link is clickable. An active `NavbarItem`\naround an active `NavbarLink` draws one bar, not two.",...n.parameters?.docs?.description}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <Navbar bordered>
      <NavbarBrand name="Admin Panel" />
      <NavbarSpacer />
      <NavbarContent align="right">
        <NavbarItem>
          <Button size="sm" variant="outline">
            Docs
          </Button>
        </NavbarItem>
        <NavbarDivider />
        <NavbarItem>
          <Button size="sm" variant="primary">
            Sign In
          </Button>
        </NavbarItem>
      </NavbarContent>
    </Navbar>
}`,...s.parameters?.docs?.source}}};const S=["Default","CurrentPage","WithActions"];export{n as CurrentPage,t as Default,s as WithActions,S as __namedExportsOrder,A as default};
