import{j as e}from"./jsx-runtime-DSKd13jk.js";import{c as d}from"./createLucideIcon-DD7P4Qyv.js";import{C as m}from"./chart-line-CcLoWYow.js";import{S as i,e as o,f as l,a as c,b as t,g as a,c as b}from"./Sidebar-dd_PV9aq.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./current-marker-CwWbu46D.js";import"./LocaleProvider-DH0RxYug.js";import"./chevron-right-CT8TXDbO.js";import"./chevron-left-74Zq7npz.js";const p=d("FolderKanban",[["path",{d:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z",key:"1fr9dc"}],["path",{d:"M8 10v4",key:"tgpxqk"}],["path",{d:"M12 10v2",key:"hh53o1"}],["path",{d:"M16 10v6",key:"1d6xys"}]]);const h=d("LayoutDashboard",[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1",key:"10lvy0"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1",key:"16une8"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1",key:"1hutg5"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1",key:"ldoo1y"}]]),M={title:"Navigation/Sidebar",component:i,parameters:{layout:"fullscreen"},argTypes:{collapsible:{control:"boolean"},defaultCollapsed:{control:"boolean"}},args:{collapsible:!0,defaultCollapsed:!1}},n={render:s=>e.jsxs("div",{className:"flex h-[500px]",children:[e.jsxs(i,{...s,children:[e.jsx(o,{children:e.jsx("span",{className:"px-2 text-sm font-semibold",children:"Arkite"})}),e.jsxs(c,{children:[e.jsxs(t,{label:"Main",children:[e.jsx(a,{active:!0,children:"Dashboard"}),e.jsx(a,{children:"Projects"}),e.jsx(a,{children:"Analytics"})]}),e.jsxs(t,{label:"Settings",children:[e.jsx(a,{children:"General"}),e.jsx(a,{children:"Team"}),e.jsx(a,{disabled:!0,children:"Billing"})]})]}),e.jsx(b,{children:e.jsx(l,{})})]}),e.jsx("div",{className:"bg-muted min-w-0 flex-1 p-2 [overflow-wrap:anywhere] sm:p-6",children:e.jsx("p",{className:"text-muted-foreground",children:"Main content area"})})]})},r={args:{defaultCollapsed:!0},render:s=>e.jsxs("div",{className:"flex h-[400px]",children:[e.jsxs(i,{...s,children:[e.jsx(o,{children:e.jsx(l,{})}),e.jsx(c,{children:e.jsxs(t,{label:"Main",children:[e.jsx(a,{icon:e.jsx(h,{className:"h-4 w-4"}),"aria-label":"Dashboard",children:"Dashboard"}),e.jsx(a,{icon:e.jsx(p,{className:"h-4 w-4"}),"aria-label":"Projects",active:!0,children:"Projects"}),e.jsx(a,{icon:e.jsx(m,{className:"h-4 w-4"}),"aria-label":"Analytics",children:"Analytics"})]})})]}),e.jsx("div",{className:"bg-muted min-w-0 flex-1 p-2 [overflow-wrap:anywhere] sm:p-6",children:e.jsx("p",{className:"text-muted-foreground",children:"Main content area"})})]})};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: args => <div className="flex h-[500px]">
      <Sidebar {...args}>
        <SidebarHeader>
          <span className="px-2 text-sm font-semibold">Arkite</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Main">
            <SidebarItem active>Dashboard</SidebarItem>
            <SidebarItem>Projects</SidebarItem>
            <SidebarItem>Analytics</SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Settings">
            <SidebarItem>General</SidebarItem>
            <SidebarItem>Team</SidebarItem>
            <SidebarItem disabled>Billing</SidebarItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarToggle />
        </SidebarFooter>
      </Sidebar>
      <div className="bg-muted min-w-0 flex-1 p-2 [overflow-wrap:anywhere] sm:p-6">
        <p className="text-muted-foreground">Main content area</p>
      </div>
    </div>
}`,...n.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    defaultCollapsed: true
  },
  render: args => <div className="flex h-[400px]">
      <Sidebar {...args}>
        <SidebarHeader>
          <SidebarToggle />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Main">
            <SidebarItem icon={<LayoutDashboard className="h-4 w-4" />} aria-label="Dashboard">
              Dashboard
            </SidebarItem>
            <SidebarItem icon={<FolderKanban className="h-4 w-4" />} aria-label="Projects" active>
              Projects
            </SidebarItem>
            <SidebarItem icon={<LineChart className="h-4 w-4" />} aria-label="Analytics">
              Analytics
            </SidebarItem>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <div className="bg-muted min-w-0 flex-1 p-2 [overflow-wrap:anywhere] sm:p-6">
        <p className="text-muted-foreground">Main content area</p>
      </div>
    </div>
}`,...r.parameters?.docs?.source},description:{story:'The current page carries a 2px bar on its start edge and `aria-current="page"`,\nnext to the tint — also when the sidebar is collapsed to icons.',...r.parameters?.docs?.description}}};const k=["Default","CurrentPage"];export{r as CurrentPage,n as Default,k as __namedExportsOrder,M as default};
