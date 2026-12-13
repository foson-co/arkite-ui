import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as a}from"./iframe-DctACU0w.js";import{F as i,b as j,a as S,c as F,d as u}from"./FilterBar-DivA3GpD.js";import{S as l}from"./Select-C0nPDv3f.js";import{B as o}from"./Button-B6F2axdk.js";import{B}from"./Badge-BVp6gm-v.js";import{S as m}from"./SegmentedControl-P0w33uPh.js";import"./preload-helper-PPVm8Dsz.js";import"./cn-C8nBGPD0.js";import"./focus-CTs3iFPq.js";import"./toolbar-context-CsfufTe7.js";import"./LocaleProvider-DH0RxYug.js";import"./theme-scope-Du1xxXKd.js";import"./field-a11y-l0mwovqb.js";import"./chevron-down-DJuhRBXB.js";import"./createLucideIcon-DD7P4Qyv.js";import"./use-slot-styles-CVGEnyce.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./choice-navigation-CmoPy2p4.js";import"./use-form-reset-BeXFcDU7.js";import"./chunk-2WL6PED4-DwTdhkWR.js";const K={title:"Data Display/FilterBar",component:i,parameters:{layout:"padded"}},h={render:()=>e.jsxs(i,{children:[e.jsx(j,{placeholder:"Search orders..."}),e.jsxs(S,{children:[e.jsxs(l,{size:"sm","aria-label":"Filter by status",children:[e.jsx("option",{value:"",children:"All Status"}),e.jsx("option",{value:"active",children:"Active"}),e.jsx("option",{value:"pending",children:"Pending"}),e.jsx("option",{value:"completed",children:"Completed"})]}),e.jsxs(l,{size:"sm","aria-label":"Filter by type",children:[e.jsx("option",{value:"",children:"All Types"}),e.jsx("option",{value:"standard",children:"Standard"}),e.jsx("option",{value:"express",children:"Express"})]})]}),e.jsxs(F,{children:[e.jsx(o,{size:"sm",variant:"outline",children:"Export"}),e.jsx(o,{size:"sm",children:"Add Order"})]})]})},v={render:()=>e.jsxs(i,{children:[e.jsx(j,{placeholder:"Search users..."}),e.jsx(F,{children:e.jsx(o,{size:"sm",children:"Invite User"})})]})};function A(){const[r,c]=a.useState(""),[t,p]=a.useState(""),d=r!==""||t!=="";return e.jsxs("div",{className:"space-y-3",children:[e.jsxs(i,{children:[e.jsx(j,{placeholder:"Search products...",value:t,onChange:p}),e.jsxs(S,{children:[e.jsxs(l,{size:"sm",value:r,onChange:b=>c(b.target.value),"aria-label":"Filter by status",children:[e.jsx("option",{value:"",children:"All Status"}),e.jsx("option",{value:"in-stock",children:"In Stock"}),e.jsx("option",{value:"low-stock",children:"Low Stock"}),e.jsx("option",{value:"out-of-stock",children:"Out of Stock"})]}),d&&e.jsx(o,{size:"sm",variant:"ghost",onClick:()=>{c(""),p("")},children:"Clear filters"})]}),e.jsx(F,{children:e.jsx(o,{size:"sm",children:"Add Product"})})]}),d&&e.jsxs("div",{className:"text-muted-foreground flex items-center gap-2 text-sm",children:["Active filters:",t&&e.jsxs(B,{variant:"secondary",size:"sm",children:["Search: ",t]}),r&&e.jsxs(B,{variant:"secondary",size:"sm",children:["Status: ",r]})]})]})}const x={render:()=>e.jsx(A,{})},g={name:"Filters without Search",render:()=>e.jsxs(i,{children:[e.jsxs(S,{children:[e.jsxs(l,{size:"sm","aria-label":"Filter by department",children:[e.jsx("option",{value:"",children:"Department"}),e.jsx("option",{value:"engineering",children:"Engineering"}),e.jsx("option",{value:"design",children:"Design"}),e.jsx("option",{value:"marketing",children:"Marketing"})]}),e.jsxs(l,{size:"sm","aria-label":"Filter by role",children:[e.jsx("option",{value:"",children:"Role"}),e.jsx("option",{value:"admin",children:"Admin"}),e.jsx("option",{value:"editor",children:"Editor"}),e.jsx("option",{value:"viewer",children:"Viewer"})]})]}),e.jsx(F,{children:e.jsx(o,{size:"sm",variant:"outline",children:"Export CSV"})})]})},s={render:function(){const[c,t]=a.useState("7d"),[p,d]=a.useState("all"),[b,w]=a.useState("up"),[y,z]=a.useState("50");return e.jsx(i,{children:e.jsxs(S,{children:[e.jsx(u,{label:"Period",children:e.jsx(m,{size:"sm",value:c,onChange:t,options:[{value:"1d",label:"1D"},{value:"7d",label:"7D"},{value:"30d",label:"30D"},{value:"90d",label:"90D"}]})}),e.jsx(u,{label:"Segment",children:e.jsx(m,{size:"sm",value:p,onChange:d,options:[{value:"all",label:"All"},{value:"smb",label:"SMB"},{value:"ent",label:"Enterprise"}]})}),e.jsx(u,{label:"Trend",children:e.jsx(m,{size:"sm",value:b,onChange:w,options:[{value:"up",label:"Growing ↑"},{value:"down",label:"Shrinking ↓"}]})}),e.jsx(u,{label:"Rows",children:e.jsx(m,{size:"sm",value:y,onChange:z,options:[{value:"20",label:"20"},{value:"50",label:"50"},{value:"100",label:"100"}]})})]})})}},n={...s,name:"Preset groups (narrow viewport)",decorators:[r=>e.jsx("div",{className:"w-[320px] max-w-[calc(100vw-2rem)] rounded-lg border p-3",children:e.jsx(r,{})})]};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <FilterBar>
      <FilterBarSearch placeholder="Search orders..." />
      <FilterBarFilters>
        <Select size="sm" aria-label="Filter by status">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </Select>
        <Select size="sm" aria-label="Filter by type">
          <option value="">All Types</option>
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </Select>
      </FilterBarFilters>
      <FilterBarActions>
        <Button size="sm" variant="outline">
          Export
        </Button>
        <Button size="sm">Add Order</Button>
      </FilterBarActions>
    </FilterBar>
}`,...h.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <FilterBar>
      <FilterBarSearch placeholder="Search users..." />
      <FilterBarActions>
        <Button size="sm">Invite User</Button>
      </FilterBarActions>
    </FilterBar>
}`,...v.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => <ActiveFiltersDemo />
}`,...x.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  name: 'Filters without Search',
  render: () => <FilterBar>
      <FilterBarFilters>
        <Select size="sm" aria-label="Filter by department">
          <option value="">Department</option>
          <option value="engineering">Engineering</option>
          <option value="design">Design</option>
          <option value="marketing">Marketing</option>
        </Select>
        <Select size="sm" aria-label="Filter by role">
          <option value="">Role</option>
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="viewer">Viewer</option>
        </Select>
      </FilterBarFilters>
      <FilterBarActions>
        <Button size="sm" variant="outline">
          Export CSV
        </Button>
      </FilterBarActions>
    </FilterBar>
}`,...g.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: function PresetGroupsStory() {
    const [period, setPeriod] = useState('7d');
    const [segment, setSegment] = useState('all');
    const [direction, setDirection] = useState('up');
    const [rows, setRows] = useState('50');
    return <FilterBar>
        <FilterBarFilters>
          <FilterBarGroup label="Period">
            <SegmentedControl size="sm" value={period} onChange={setPeriod} options={[{
            value: '1d',
            label: '1D'
          }, {
            value: '7d',
            label: '7D'
          }, {
            value: '30d',
            label: '30D'
          }, {
            value: '90d',
            label: '90D'
          }]} />
          </FilterBarGroup>
          <FilterBarGroup label="Segment">
            <SegmentedControl size="sm" value={segment} onChange={setSegment} options={[{
            value: 'all',
            label: 'All'
          }, {
            value: 'smb',
            label: 'SMB'
          }, {
            value: 'ent',
            label: 'Enterprise'
          }]} />
          </FilterBarGroup>
          <FilterBarGroup label="Trend">
            <SegmentedControl size="sm" value={direction} onChange={setDirection} options={[{
            value: 'up',
            label: 'Growing ↑'
          }, {
            value: 'down',
            label: 'Shrinking ↓'
          }]} />
          </FilterBarGroup>
          <FilterBarGroup label="Rows">
            <SegmentedControl size="sm" value={rows} onChange={setRows} options={[{
            value: '20',
            label: '20'
          }, {
            value: '50',
            label: '50'
          }, {
            value: '100',
            label: '100'
          }]} />
          </FilterBarGroup>
        </FilterBarFilters>
      </FilterBar>;
  }
}`,...s.parameters?.docs?.source},description:{story:`Preset toggles rather than dropdowns — the shape reporting and analytics
pages need, and the one a bare \`FilterSelect\` can't express because its
\`label\` only prefixes the "all" option.

Every group is a \`FilterBarGroup\`, so each carries a visible label, an
accessible name, and wrapping. Narrow the viewport and the groups fold onto
new lines instead of pushing the page sideways.`,...s.parameters?.docs?.description}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  ...PresetGroups,
  name: 'Preset groups (narrow viewport)',
  decorators: [StoryFn => <div className="w-[320px] max-w-[calc(100vw-2rem)] rounded-lg border p-3">
        <StoryFn />
      </div>]
}`,...n.parameters?.docs?.source},description:{story:`The same bar at phone width. Groups wrap; nothing overflows. A hand-rolled
label + non-wrapping flex row is what puts a horizontal scrollbar on the
whole page here.`,...n.parameters?.docs?.description}}};const X=["Default","SearchOnly","WithActiveFilters","FiltersOnly","PresetGroups","PresetGroupsNarrow"];export{h as Default,g as FiltersOnly,s as PresetGroups,n as PresetGroupsNarrow,v as SearchOnly,x as WithActiveFilters,X as __namedExportsOrder,K as default};
