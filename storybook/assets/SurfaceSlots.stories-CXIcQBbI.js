import{j as e}from"./jsx-runtime-DSKd13jk.js";import{r as c}from"./iframe-DctACU0w.js";import{T as w}from"./ThemeProvider-Da9NEXcN.js";import{D as f,a as j,b as g,c as v,d as T}from"./DropdownMenu-a6jwLkJj.js";import{P as N,a as B,b as D}from"./Popover-DFEMITYA.js";import{C as M,a as y,b as S,c as R,d as x}from"./CommandPalette-BihDbgcr.js";import{B as a}from"./Button-B6F2axdk.js";import{C as k,a as P,b as I}from"./Card-DMTaMAkY.js";import{B as H}from"./Badge-BVp6gm-v.js";import{C as A}from"./ContextMenu-Cr1jJHvA.js";import{T as E,a as L,b as n,c as h,d as F,e as r}from"./Table-D_BahyXC.js";import{A as _}from"./Alert-BnrgknGD.js";import{D as O}from"./Drawer-BAeDeuWo.js";import{M as q}from"./Modal-DDtnNXIP.js";import"./preload-helper-PPVm8Dsz.js";import"./theme-scope-Du1xxXKd.js";import"./create-theme-C9vquUDf.js";import"./use-slot-styles-CVGEnyce.js";import"./cn-C8nBGPD0.js";import"./index-Dv_6tYfF.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./Combination-BpQl_C3t.js";import"./index-yCMPpL_J.js";import"./focus-CTs3iFPq.js";import"./index-DbPw_wTa.js";import"./chunk-LKZDIHNF-BWEZgMO2.js";import"./search-B-fKVmGl.js";import"./createLucideIcon-DD7P4Qyv.js";import"./LocaleProvider-DH0RxYug.js";import"./link-text-BXR0pmmz.js";import"./Spinner-Dg53Yj6u.js";import"./surface-D5X8fOAs.js";import"./interactive-target-qDYM_qCm.js";import"./item-action-tJfgV-eJ.js";import"./field-a11y-l0mwovqb.js";import"./chunk-V47574VX-Bq9XUAil.js";import"./chunk-2WL6PED4-DwTdhkWR.js";import"./use-isomorphic-layout-effect-D00YI6qC.js";import"./ScrollFade-B6Hf_to3.js";import"./circle-alert-CBa_ngBZ.js";import"./triangle-alert-CBncPY6H.js";import"./info-BQ578g8T.js";import"./x-B08VmkAG.js";import"./use-overlay-viewport-DUq5_fch.js";import"./overlay-D-7RcibC.js";import"./dialog-validation-DPVl29CZ.js";import"./chunk-TH2R4CN3-Coh-LXQV.js";import"./use-has-mounted-Bq1yuX_A.js";import"./position-styles-Dp-b4AzT.js";import"./use-is-client-CaZ78-3i.js";const _e={title:"Foundation/Surface Slots",parameters:{layout:"padded"}},C={header:"bg-muted/50",title:"text-base font-semibold",body:"space-y-3",footer:"bg-muted/30",close:"rounded-full"},i={root:"min-h-11 rounded-lg"};function d(){const[m,s]=c.useState(null),[t,b]=c.useState(!1),[l,p]=c.useState(!0),o=()=>s(null),u=e.jsx(T,{classNames:i,onSelect:()=>s("details"),children:"檢視明細"});return e.jsxs(w,{className:"mx-auto max-w-xl",children:[e.jsxs("main",{className:"grid min-w-0 gap-4",children:[e.jsxs("header",{className:"flex flex-wrap items-center justify-between gap-3",children:[e.jsx("h1",{className:"text-xl font-semibold",children:"月結報表"}),e.jsx(a,{variant:"outline",onClick:()=>s("commands"),children:"搜尋操作"})]}),e.jsxs(k,{classNames:{root:"min-w-0 overflow-hidden rounded-xl"},children:[e.jsx(P,{headingLevel:2,title:"十一月銷售",description:"台北門市",classNames:{root:"flex-wrap",title:"text-base",action:"self-center"},action:e.jsx(H,{classNames:{root:"rounded-full px-3"},children:t?"已核准":"待審核"})}),e.jsxs(I,{className:"space-y-4",children:[e.jsx(A,{label:"報表明細",menu:u,classNames:{root:"rounded-lg",content:"rounded-xl p-2"},children:e.jsxs(E,{classNames:{wrapper:"rounded-lg border",root:"tabular-nums"},compact:!0,children:[e.jsx(L,{children:e.jsxs(n,{children:[e.jsx(h,{children:"項目"}),e.jsx(h,{align:"right",children:"金額（元）"})]})}),e.jsxs(F,{children:[e.jsxs(n,{children:[e.jsx(r,{children:"銷售額"}),e.jsx(r,{numeric:!0,children:"48,000"})]}),l&&e.jsxs(n,{children:[e.jsx(r,{children:"稅額"}),e.jsx(r,{numeric:!0,children:"2,400"})]}),e.jsxs(n,{children:[e.jsx(r,{children:"合計"}),e.jsx(r,{numeric:!0,children:l?"50,400":"48,000"})]})]})]})}),e.jsxs("div",{className:"flex flex-wrap gap-3",children:[e.jsxs(f,{children:[e.jsx(j,{asChild:!0,children:e.jsx(a,{variant:"outline",children:"更多操作"})}),e.jsxs(g,{align:"start",classNames:{root:"rounded-xl p-2"},children:[u,e.jsx(v,{checked:l,onCheckedChange:p,classNames:{...i,indicator:"text-foreground"},children:"含稅顯示"})]})]}),e.jsxs(N,{children:[e.jsx(B,{asChild:!0,children:e.jsx(a,{variant:"ghost",children:"計算方式"})}),e.jsx(D,{"aria-label":"計算方式",showArrow:!0,collisionPadding:12,classNames:{root:"w-60 rounded-xl",arrow:"fill-card"},children:"稅額為銷售額的 5%。顯示設定只影響表格合計。"})]}),e.jsx(a,{onClick:()=>s("approve"),disabled:t,children:"核准報表"})]})]})]}),e.jsx(_,{variant:t?"success":"info",title:t?"已完成審核":"操作提示",classNames:{root:"rounded-xl",body:"leading-relaxed"},children:t?"本月報表已核准。":"開啟「更多操作」查看明細，或在表格按 Shift + F10。"})]}),e.jsxs(O,{open:m==="details",onClose:o,title:"銷售明細",classNames:C,footer:e.jsx(a,{onClick:o,children:"完成"}),children:[e.jsx("p",{children:"門市銷售 36,000 元"}),e.jsx("p",{children:"線上訂單 12,000 元"})]}),e.jsx(q,{open:m==="approve",onClose:o,title:"確認核准",classNames:C,styles:{root:{borderRadius:16}},footer:e.jsxs(e.Fragment,{children:[e.jsx(a,{variant:"outline",onClick:o,children:"取消"}),e.jsx(a,{onClick:()=>{b(!0),o()},children:"確認"})]}),children:"核准十一月含稅總額 50,400 元？"}),e.jsxs(M,{open:m==="commands",onClose:o,classNames:{root:"px-3",content:"rounded-xl"},children:[e.jsx(y,{"aria-label":"搜尋操作",placeholder:"輸入操作名稱",classNames:{wrapper:"bg-muted/50",icon:"opacity-80"}}),e.jsxs(S,{children:[e.jsx(R,{children:"找不到操作"}),e.jsx(x,{classNames:i,onSelect:()=>s("details"),children:"檢視明細"}),e.jsx(x,{classNames:i,onSelect:()=>{p(!l),o()},children:l?"隱藏稅額":"顯示稅額"})]})]})]})}d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`function ReportReview() {
  const [panel, show] = useState<'details' | 'approve' | 'commands' | null>(null);
  const [approved, approve] = useState(false);
  const [tax, include] = useState(true);
  const close = () => show(null);
  const details = <DropdownMenuItem classNames={menu} onSelect={() => show('details')}>
      檢視明細
    </DropdownMenuItem>;
  return <ThemeProvider className="mx-auto max-w-xl">
      <main className="grid min-w-0 gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold">月結報表</h1>
          <Button variant="outline" onClick={() => show('commands')}>
            搜尋操作
          </Button>
        </header>
        <Card classNames={{
        root: 'min-w-0 overflow-hidden rounded-xl'
      }}>
          <CardHeader headingLevel={2} title="十一月銷售" description="台北門市" classNames={{
          root: 'flex-wrap',
          title: 'text-base',
          action: 'self-center'
        }} action={<Badge classNames={{
          root: 'rounded-full px-3'
        }}>
                {approved ? '已核准' : '待審核'}
              </Badge>} />
          <CardContent className="space-y-4">
            <ContextMenu label="報表明細" menu={details} classNames={{
            root: 'rounded-lg',
            content: 'rounded-xl p-2'
          }}>
              <Table classNames={{
              wrapper: 'rounded-lg border',
              root: 'tabular-nums'
            }} compact>
                <TableHeader>
                  <TableRow>
                    <TableHead>項目</TableHead>
                    <TableHead align="right">金額（元）</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>銷售額</TableCell>
                    <TableCell numeric>48,000</TableCell>
                  </TableRow>
                  {tax && <TableRow>
                      <TableCell>稅額</TableCell>
                      <TableCell numeric>2,400</TableCell>
                    </TableRow>}
                  <TableRow>
                    <TableCell>合計</TableCell>
                    <TableCell numeric>{tax ? '50,400' : '48,000'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </ContextMenu>
            <div className="flex flex-wrap gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">更多操作</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" classNames={{
                root: 'rounded-xl p-2'
              }}>
                  {details}
                  <DropdownMenuCheckboxItem checked={tax} onCheckedChange={include} classNames={{
                  ...menu,
                  indicator: 'text-foreground'
                }}>
                    含稅顯示
                  </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost">計算方式</Button>
                </PopoverTrigger>
                <PopoverContent aria-label="計算方式" showArrow collisionPadding={12} classNames={{
                root: 'w-60 rounded-xl',
                arrow: 'fill-card'
              }}>
                  稅額為銷售額的 5%。顯示設定只影響表格合計。
                </PopoverContent>
              </Popover>
              <Button onClick={() => show('approve')} disabled={approved}>
                核准報表
              </Button>
            </div>
          </CardContent>
        </Card>
        <Alert variant={approved ? 'success' : 'info'} title={approved ? '已完成審核' : '操作提示'} classNames={{
        root: 'rounded-xl',
        body: 'leading-relaxed'
      }}>
          {approved ? '本月報表已核准。' : '開啟「更多操作」查看明細，或在表格按 Shift + F10。'}
        </Alert>
      </main>
      <Drawer open={panel === 'details'} onClose={close} title="銷售明細" classNames={panels} footer={<Button onClick={close}>完成</Button>}>
        <p>門市銷售 36,000 元</p>
        <p>線上訂單 12,000 元</p>
      </Drawer>
      <Modal open={panel === 'approve'} onClose={close} title="確認核准" classNames={panels} styles={{
      root: {
        borderRadius: 16
      }
    }} footer={<>
            <Button variant="outline" onClick={close}>
              取消
            </Button>
            <Button onClick={() => {
        approve(true);
        close();
      }}>
              確認
            </Button>
          </>}>
        核准十一月含稅總額 50,400 元？
      </Modal>
      <CommandDialog open={panel === 'commands'} onClose={close} classNames={{
      root: 'px-3',
      content: 'rounded-xl'
    }}>
        <CommandInput aria-label="搜尋操作" placeholder="輸入操作名稱" classNames={{
        wrapper: 'bg-muted/50',
        icon: 'opacity-80'
      }} />
        <CommandList>
          <CommandEmpty>找不到操作</CommandEmpty>
          <CommandItem classNames={menu} onSelect={() => show('details')}>
            檢視明細
          </CommandItem>
          <CommandItem classNames={menu} onSelect={() => {
          include(!tax);
          close();
        }}>
            {tax ? '隱藏稅額' : '顯示稅額'}
          </CommandItem>
        </CommandList>
      </CommandDialog>
    </ThemeProvider>;
}`,...d.parameters?.docs?.source}}};const Oe=["ReportReview"];export{d as ReportReview,Oe as __namedExportsOrder,_e as default};
