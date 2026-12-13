import{j as e}from"./jsx-runtime-DSKd13jk.js";import{B as T}from"./Button-B6F2axdk.js";import{T as o,a as c,b as d,c as l,d as m,e as r}from"./Table-D_BahyXC.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./use-slot-styles-CVGEnyce.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./LocaleProvider-DH0RxYug.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./ScrollFade-B6Hf_to3.js";const S={title:"Data Display/Table/Sticky",component:o,parameters:{layout:"padded"}},b=Array.from({length:30},(a,i)=>({id:i+1,name:`User ${i+1}`,email:`user${i+1}@example.com`,role:["Admin","Editor","Viewer"][i%3],department:["Engineering","Design","Marketing","Sales"][i%4],status:["Active","Inactive"][i%2]})),s={render:()=>e.jsx("div",{className:"rounded-md border",children:e.jsxs(o,{stickyHeader:!0,maxHeight:"400px",wrapperProps:{tabIndex:0,role:"region","aria-label":"Sticky header table"},children:[e.jsx(c,{children:e.jsxs(d,{children:[e.jsx(l,{children:"ID"}),e.jsx(l,{children:"Name"}),e.jsx(l,{children:"Email"}),e.jsx(l,{children:"Role"}),e.jsx(l,{children:"Department"}),e.jsx(l,{children:"Status"})]})}),e.jsx(m,{children:b.map(a=>e.jsxs(d,{children:[e.jsx(r,{children:a.id}),e.jsx(r,{children:a.name}),e.jsx(r,{children:a.email}),e.jsx(r,{children:a.role}),e.jsx(r,{children:a.department}),e.jsx(r,{children:a.status})]},a.id))})]})})},n={render:()=>e.jsx("div",{className:"max-w-[600px] rounded-md border",children:e.jsxs(o,{minWidth:900,wrapperProps:{tabIndex:0,role:"region","aria-label":"Table with sticky action column"},children:[e.jsx(c,{children:e.jsxs(d,{children:[e.jsx(l,{children:"ID"}),e.jsx(l,{className:"min-w-[200px]",children:"Name"}),e.jsx(l,{className:"min-w-[250px]",children:"Email"}),e.jsx(l,{className:"min-w-[120px]",children:"Role"}),e.jsx(l,{className:"min-w-[150px]",children:"Department"}),e.jsx(l,{stickyAction:!0,children:"Actions"})]})}),e.jsx(m,{children:b.slice(0,10).map(a=>e.jsxs(d,{children:[e.jsx(r,{children:a.id}),e.jsx(r,{children:a.name}),e.jsx(r,{children:a.email}),e.jsx(r,{children:a.role}),e.jsx(r,{children:a.department}),e.jsx(r,{stickyAction:!0,children:e.jsx(T,{size:"sm",variant:"ghost",children:"Edit"})})]},a.id))})]})})},t={name:"Sticky Header + Action Column",render:()=>e.jsx("div",{className:"max-w-[600px] rounded-md border",children:e.jsxs(o,{stickyHeader:!0,maxHeight:"400px",minWidth:900,wrapperProps:{tabIndex:0,role:"region","aria-label":"Table with sticky header and action column"},children:[e.jsx(c,{children:e.jsxs(d,{children:[e.jsx(l,{children:"ID"}),e.jsx(l,{className:"min-w-[200px]",children:"Name"}),e.jsx(l,{className:"min-w-[250px]",children:"Email"}),e.jsx(l,{className:"min-w-[120px]",children:"Role"}),e.jsx(l,{className:"min-w-[150px]",children:"Department"}),e.jsx(l,{stickyAction:!0,children:"Actions"})]})}),e.jsx(m,{children:b.map(a=>e.jsxs(d,{children:[e.jsx(r,{children:a.id}),e.jsx(r,{children:a.name}),e.jsx(r,{children:a.email}),e.jsx(r,{children:a.role}),e.jsx(r,{children:a.department}),e.jsx(r,{stickyAction:!0,children:e.jsx(T,{size:"sm",variant:"ghost",children:"Edit"})})]},a.id))})]})})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div className="rounded-md border">
      <Table stickyHeader maxHeight="400px" wrapperProps={{
      tabIndex: 0,
      role: 'region',
      'aria-label': 'Sticky header table'
    }}>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(row => <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.email}</TableCell>
              <TableCell>{row.role}</TableCell>
              <TableCell>{row.department}</TableCell>
              <TableCell>{row.status}</TableCell>
            </TableRow>)}
        </TableBody>
      </Table>
    </div>
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <div className="max-w-[600px] rounded-md border">
      <Table minWidth={900} wrapperProps={{
      tabIndex: 0,
      role: 'region',
      'aria-label': 'Table with sticky action column'
    }}>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead className="min-w-[200px]">Name</TableHead>
            <TableHead className="min-w-[250px]">Email</TableHead>
            <TableHead className="min-w-[120px]">Role</TableHead>
            <TableHead className="min-w-[150px]">Department</TableHead>
            <TableHead stickyAction>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.slice(0, 10).map(row => <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.email}</TableCell>
              <TableCell>{row.role}</TableCell>
              <TableCell>{row.department}</TableCell>
              <TableCell stickyAction>
                <Button size="sm" variant="ghost">
                  Edit
                </Button>
              </TableCell>
            </TableRow>)}
        </TableBody>
      </Table>
    </div>
}`,...n.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  name: 'Sticky Header + Action Column',
  render: () => <div className="max-w-[600px] rounded-md border">
      <Table stickyHeader maxHeight="400px" minWidth={900} wrapperProps={{
      tabIndex: 0,
      role: 'region',
      'aria-label': 'Table with sticky header and action column'
    }}>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead className="min-w-[200px]">Name</TableHead>
            <TableHead className="min-w-[250px]">Email</TableHead>
            <TableHead className="min-w-[120px]">Role</TableHead>
            <TableHead className="min-w-[150px]">Department</TableHead>
            <TableHead stickyAction>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(row => <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.email}</TableCell>
              <TableCell>{row.role}</TableCell>
              <TableCell>{row.department}</TableCell>
              <TableCell stickyAction>
                <Button size="sm" variant="ghost">
                  Edit
                </Button>
              </TableCell>
            </TableRow>)}
        </TableBody>
      </Table>
    </div>
}`,...t.parameters?.docs?.source}}};const v=["StickyHeader","StickyActionColumn","StickyHeaderAndAction"];export{n as StickyActionColumn,s as StickyHeader,t as StickyHeaderAndAction,v as __namedExportsOrder,S as default};
