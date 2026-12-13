import{j as e}from"./jsx-runtime-DSKd13jk.js";import{T as o,a as c,b as n,c as l,d,e as a,h as j,i as u}from"./Table-D_BahyXC.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./cn-C8nBGPD0.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./focus-CTs3iFPq.js";import"./ScrollFade-B6Hf_to3.js";import"./LocaleProvider-DH0RxYug.js";const E={title:"Data Display/Table",component:o,argTypes:{variant:{control:"select",options:["default","striped"]},compact:{control:"boolean"},bordered:{control:"boolean"},hoverable:{control:"boolean"}},parameters:{layout:"padded"}},s={render:r=>e.jsxs(o,{...r,children:[e.jsx(c,{children:e.jsxs(n,{children:[e.jsx(l,{children:"Name"}),e.jsx(l,{children:"Email"}),e.jsx(l,{children:"Role"})]})}),e.jsxs(d,{children:[e.jsxs(n,{children:[e.jsx(a,{children:"Alice Chen"}),e.jsx(a,{children:"alice@example.com"}),e.jsx(a,{children:"Admin"})]}),e.jsxs(n,{children:[e.jsx(a,{children:"Bob Smith"}),e.jsx(a,{children:"bob@example.com"}),e.jsx(a,{children:"Editor"})]}),e.jsxs(n,{children:[e.jsx(a,{children:"Carol Wu"}),e.jsx(a,{children:"carol@example.com"}),e.jsx(a,{children:"Viewer"})]})]})]})},t={...s,args:{variant:"striped"}},b={...s,args:{compact:!0}},T={render:()=>e.jsxs(o,{compact:!0,children:[e.jsx(c,{children:e.jsxs(n,{children:[e.jsx(l,{children:"Ticker"}),e.jsx(l,{align:"center",children:"Exchange"}),e.jsx(l,{align:"right",children:"Market Cap"}),e.jsx(l,{align:"right",children:"Change"})]})}),e.jsx(d,{children:[["AAPL","NASDAQ","3.4T","+1.24"],["MSFT","NASDAQ","3.1T","-0.38"],["2330","TWSE","22.0T","+12.50"]].map(([r,h,x,i])=>e.jsxs(n,{children:[e.jsx(a,{className:"font-medium",children:r}),e.jsx(a,{align:"center",children:h}),e.jsx(a,{numeric:!0,children:x}),e.jsx(a,{numeric:!0,children:i})]},r))})]})},m={render:()=>e.jsxs("div",{className:"space-y-6",children:[e.jsxs(o,{children:[e.jsx(c,{children:e.jsxs(n,{children:[e.jsx(l,{children:"Name"}),e.jsx(l,{children:"Email"}),e.jsx(l,{children:"Role"})]})}),e.jsx(d,{children:e.jsx(j,{})})]}),e.jsxs(o,{children:[e.jsx(c,{children:e.jsxs(n,{children:[e.jsx(l,{children:"Name"}),e.jsx(l,{children:"Email"}),e.jsx(l,{children:"Role"})]})}),e.jsx(d,{children:e.jsx(u,{})})]})]})},p={render:()=>e.jsx("div",{className:"max-w-xl",children:e.jsxs(o,{compact:!0,wrapperProps:{tabIndex:0,role:"region","aria-label":"Stock quotes"},children:[e.jsx(c,{children:e.jsxs(n,{children:[e.jsx(l,{stickyLead:!0,children:"Ticker"}),["Open","High","Low","Close","Volume","MA5","MA20","RSI"].map(r=>e.jsx(l,{align:"right",className:"min-w-24",children:r},r)),e.jsx(l,{stickyAction:!0,children:"Actions"})]})}),e.jsx(d,{children:["AAPL","MSFT","NVDA"].map((r,h)=>e.jsxs(n,{children:[e.jsx(a,{stickyLead:!0,className:"font-medium",children:r}),Array.from({length:8},(x,i)=>e.jsx(a,{numeric:!0,children:(100+h*7+i*3.14).toFixed(2)},i)),e.jsx(a,{stickyAction:!0,children:"…"})]},r))})]})})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: args => <Table {...args}>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Alice Chen</TableCell>
          <TableCell>alice@example.com</TableCell>
          <TableCell>Admin</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Bob Smith</TableCell>
          <TableCell>bob@example.com</TableCell>
          <TableCell>Editor</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Carol Wu</TableCell>
          <TableCell>carol@example.com</TableCell>
          <TableCell>Viewer</TableCell>
        </TableRow>
      </TableBody>
    </Table>
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  ...Default,
  args: {
    variant: 'striped'
  }
}`,...t.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  ...Default,
  args: {
    compact: true
  }
}`,...b.parameters?.docs?.source}}};T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => <Table compact>
      <TableHeader>
        <TableRow>
          <TableHead>Ticker</TableHead>
          <TableHead align="center">Exchange</TableHead>
          <TableHead align="right">Market Cap</TableHead>
          <TableHead align="right">Change</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[['AAPL', 'NASDAQ', '3.4T', '+1.24'], ['MSFT', 'NASDAQ', '3.1T', '-0.38'], ['2330', 'TWSE', '22.0T', '+12.50']].map(([t, ex, cap, chg]) => <TableRow key={t}>
            <TableCell className="font-medium">{t}</TableCell>
            <TableCell align="center">{ex}</TableCell>
            <TableCell numeric>{cap}</TableCell>
            <TableCell numeric>{chg}</TableCell>
          </TableRow>)}
      </TableBody>
    </Table>
}`,...T.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <div className="space-y-6">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* colSpan is measured from the header row automatically */}
          <TableEmpty />
        </TableBody>
      </Table>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableLoading />
        </TableBody>
      </Table>
    </div>
}`,...m.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="max-w-xl">
      <Table compact
    // A scroll region must be keyboard-reachable (axe scrollable-region-focusable)
    wrapperProps={{
      tabIndex: 0,
      role: 'region',
      'aria-label': 'Stock quotes'
    }}>
        <TableHeader>
          <TableRow>
            <TableHead stickyLead>Ticker</TableHead>
            {['Open', 'High', 'Low', 'Close', 'Volume', 'MA5', 'MA20', 'RSI'].map(h => <TableHead key={h} align="right" className="min-w-24">
                {h}
              </TableHead>)}
            <TableHead stickyAction>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {['AAPL', 'MSFT', 'NVDA'].map((t, r) => <TableRow key={t}>
              <TableCell stickyLead className="font-medium">
                {t}
              </TableCell>
              {Array.from({
            length: 8
          }, (_, i) => <TableCell key={i} numeric>
                  {(100 + r * 7 + i * 3.14).toFixed(2)}
                </TableCell>)}
              <TableCell stickyAction>…</TableCell>
            </TableRow>)}
        </TableBody>
      </Table>
    </div>
}`,...p.parameters?.docs?.source}}};const f=["Default","Striped","Compact","AlignedAndNumeric","EmptyAndLoadingRows","FrozenColumns"];export{T as AlignedAndNumeric,b as Compact,s as Default,m as EmptyAndLoadingRows,p as FrozenColumns,t as Striped,f as __namedExportsOrder,E as default};
