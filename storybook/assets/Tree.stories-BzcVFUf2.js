import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as x}from"./iframe-DctACU0w.js";import{U as v}from"./users-BuRxcwZK.js";import{c as w}from"./createLucideIcon-DD7P4Qyv.js";import{F as c}from"./file-BbL2lriu.js";import{T as o}from"./Tree-C83q41ft.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./current-marker-CwWbu46D.js";import"./focus-CTs3iFPq.js";import"./interactive-target-qDYM_qCm.js";import"./chevron-right-CT8TXDbO.js";import"./check-02WLFxo5.js";import"./minus-CjwxndxK.js";const p=w("FolderOpen",[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",key:"usdka0"}]]);const S=w("Settings",[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",key:"1qme2f"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);const f=w("Shield",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}]]),{expect:r,userEvent:i,within:N}=__STORYBOOK_MODULE_TEST__,I={title:"Data Display/Tree",component:o,parameters:{layout:"padded"}},k=[{key:"src",label:"src",icon:e.jsx(p,{className:"text-muted-foreground h-4 w-4"}),children:[{key:"components",label:"components",icon:e.jsx(p,{className:"text-muted-foreground h-4 w-4"}),children:[{key:"button",label:"Button.tsx",icon:e.jsx(c,{className:"text-muted-foreground h-4 w-4"})},{key:"input",label:"Input.tsx",icon:e.jsx(c,{className:"text-muted-foreground h-4 w-4"})},{key:"modal",label:"Modal.tsx",icon:e.jsx(c,{className:"text-muted-foreground h-4 w-4"})}]},{key:"utils",label:"utils",icon:e.jsx(p,{className:"text-muted-foreground h-4 w-4"}),children:[{key:"cn",label:"cn.ts",icon:e.jsx(c,{className:"text-muted-foreground h-4 w-4"})}]},{key:"index",label:"index.ts",icon:e.jsx(c,{className:"text-muted-foreground h-4 w-4"})}]},{key:"package",label:"package.json",icon:e.jsx(c,{className:"text-muted-foreground h-4 w-4"})},{key:"readme",label:"README.md",icon:e.jsx(c,{className:"text-muted-foreground h-4 w-4"})}],l=()=>e.jsx("div",{className:"w-80 max-w-[calc(100vw-2rem)]",children:e.jsx(o,{data:k,defaultExpandedKeys:["src","components"]})}),m=()=>{const[a,t]=x.useState("button");return e.jsxs("div",{className:"w-80 max-w-[calc(100vw-2rem)]",children:[e.jsx(o,{data:k,defaultExpandedKeys:["src","components"],selectedKey:a,onSelect:s=>t(s)}),e.jsxs("p",{className:"text-muted-foreground mt-3 text-xs",children:["Selected: ",a??"none"]})]})},y=[{key:"admin",label:"Admin",icon:e.jsx(f,{className:"h-4 w-4"}),children:[{key:"users",label:"User Management",icon:e.jsx(v,{className:"h-4 w-4"}),children:[{key:"users-read",label:"View users"},{key:"users-write",label:"Edit users"},{key:"users-delete",label:"Delete users"}]},{key:"settings",label:"Settings",icon:e.jsx(S,{className:"h-4 w-4"}),children:[{key:"settings-read",label:"View settings"},{key:"settings-write",label:"Edit settings"}]}]}],u=()=>{const[a,t]=x.useState(["users-read"]);return e.jsxs("div",{className:"w-80 max-w-[calc(100vw-2rem)]",children:[e.jsx(o,{data:y,checkable:!0,checkedKeys:a,onSelectionChange:t,defaultExpandedKeys:["admin","users","settings"]}),e.jsxs("p",{className:"text-muted-foreground mt-3 text-xs",children:["Checked: ",a.length>0?a.join(", "):"none"]})]})},j=[{key:"root",label:"Root",children:[{key:"enabled",label:"Enabled node"},{key:"disabled",label:"Disabled node",disabled:!0},{key:"another",label:"Another enabled node"}]}],h=()=>e.jsx("div",{className:"w-80 max-w-[calc(100vw-2rem)]",children:e.jsx(o,{data:j,defaultExpandedKeys:["root"]})}),d={render:function(){const[t,s]=x.useState([]),[n,b]=x.useState();return e.jsxs("div",{className:"w-80 max-w-[calc(100vw-2rem)]",children:[e.jsx(o,{"aria-label":"Permissions",data:y,checkable:!0,checkedKeys:t,onSelectionChange:s,selectedKey:n,onSelect:g=>b(g)}),e.jsxs("p",{className:"text-muted-foreground mt-3 text-xs",children:["Checked: ",t.length>0?t.join(", "):"none"," · Selected:"," ",n??"none"]})]})},play:async({canvasElement:a})=>{const t=N(a),s=t.getByRole("treeitem",{name:"Admin"});await i.click(t.getByText("Admin")),await r(s).toHaveFocus(),await r(s).toHaveAttribute("tabindex","0"),await i.keyboard("{ArrowRight}"),await r(s).toHaveAttribute("aria-expanded","true"),await i.keyboard("{ArrowRight}");const n=t.getByRole("treeitem",{name:"User Management"});await r(n).toHaveFocus(),await r(n).toHaveAttribute("aria-level","2"),await i.keyboard(" "),await r(n).toHaveAttribute("aria-checked","true"),await r(s).toHaveAttribute("aria-checked","mixed"),await r(t.getByText(/Checked: users/)).toBeInTheDocument()}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`() => <div className="w-80 max-w-[calc(100vw-2rem)]">
    <Tree data={fileTree} defaultExpandedKeys={['src', 'components']} />
  </div>`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`() => {
  const [selected, setSelected] = useState<string | undefined>('button');
  return <div className="w-80 max-w-[calc(100vw-2rem)]">
      <Tree data={fileTree} defaultExpandedKeys={['src', 'components']} selectedKey={selected} onSelect={key => setSelected(key)} />
      <p className="text-muted-foreground mt-3 text-xs">Selected: {selected ?? 'none'}</p>
    </div>;
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`() => {
  const [checked, setChecked] = useState<string[]>(['users-read']);
  return <div className="w-80 max-w-[calc(100vw-2rem)]">
      <Tree data={permissionTree} checkable checkedKeys={checked} onSelectionChange={setChecked} defaultExpandedKeys={['admin', 'users', 'settings']} />
      <p className="text-muted-foreground mt-3 text-xs">
        Checked: {checked.length > 0 ? checked.join(', ') : 'none'}
      </p>
    </div>;
}`,...u.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`() => <div className="w-80 max-w-[calc(100vw-2rem)]">
    <Tree data={withDisabled} defaultExpandedKeys={['root']} />
  </div>`,...h.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: function KeyboardNavigationStory() {
    const [checked, setChecked] = useState<string[]>([]);
    const [selected, setSelected] = useState<string>();
    return <div className="w-80 max-w-[calc(100vw-2rem)]">
        <Tree aria-label="Permissions" data={permissionTree} checkable checkedKeys={checked} onSelectionChange={setChecked} selectedKey={selected} onSelect={key => setSelected(key)} />
        <p className="text-muted-foreground mt-3 text-xs">
          Checked: {checked.length > 0 ? checked.join(', ') : 'none'} · Selected:{' '}
          {selected ?? 'none'}
        </p>
      </div>;
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const admin = canvas.getByRole('treeitem', {
      name: 'Admin'
    });
    await userEvent.click(canvas.getByText('Admin'));
    await expect(admin).toHaveFocus();
    await expect(admin).toHaveAttribute('tabindex', '0');
    // ArrowRight expands, then moves to the first child.
    await userEvent.keyboard('{ArrowRight}');
    await expect(admin).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowRight}');
    const users = canvas.getByRole('treeitem', {
      name: 'User Management'
    });
    await expect(users).toHaveFocus();
    await expect(users).toHaveAttribute('aria-level', '2');
    // Space checks the focused item and everything under it.
    await userEvent.keyboard(' ');
    await expect(users).toHaveAttribute('aria-checked', 'true');
    await expect(admin).toHaveAttribute('aria-checked', 'mixed');
    await expect(canvas.getByText(/Checked: users/)).toBeInTheDocument();
  }
}`,...d.parameters?.docs?.source},description:{story:`WAI-ARIA tree view keyboard model: the tree is one Tab stop; ArrowDown and
ArrowUp move between visible items, ArrowRight expands then enters,
ArrowLeft collapses then goes to the parent, Home and End jump to the ends.
With \`checkable\`, Space toggles the check and Enter selects.`,...d.parameters?.docs?.description}}};const V=["Default","WithSelection","Checkable","DisabledNodes","KeyboardNavigation"];export{u as Checkable,l as Default,h as DisabledNodes,d as KeyboardNavigation,m as WithSelection,V as __namedExportsOrder,I as default};
