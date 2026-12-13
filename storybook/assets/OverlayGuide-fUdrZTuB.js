import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as d,M as l}from"./blocks-CCs1sD02.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function i(r){const n={code:"code",h1:"h1",h2:"h2",li:"li",p:"p",pre:"pre",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...d(),...r.components};return e.jsxs(e.Fragment,{children:[e.jsx(l,{title:"Guides/Overlay Components"}),`
`,e.jsx(n.h1,{id:"overlay-components--drawer-vs-modal-vs-confirmdialog",children:"Overlay Components — Drawer vs Modal vs ConfirmDialog"}),`
`,e.jsx(n.p,{children:"Arkite UI 提供多種 overlay 元件，各有適合的使用場景。以下是推薦的選用原則。"}),`
`,e.jsx(n.h2,{id:"一覽表",children:"一覽表"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"元件"}),e.jsx(n.th,{children:"適用場景"}),e.jsx(n.th,{children:"位置"}),e.jsx(n.th,{children:"關閉方式"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.strong,{children:"Drawer"})}),e.jsx(n.td,{children:"表單編輯、Detail Panel、多步驟流程"}),e.jsx(n.td,{children:"側邊滑入（預設右側）"}),e.jsx(n.td,{children:"Backdrop / Escape / 關閉按鈕"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.strong,{children:"Modal"})}),e.jsx(n.td,{children:"輕量資訊展示、確認操作、簡短表單"}),e.jsx(n.td,{children:"畫面正中央"}),e.jsx(n.td,{children:"Backdrop / Escape / 關閉按鈕"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.strong,{children:"ConfirmDialog"})}),e.jsx(n.td,{children:"操作確認（刪除、送出、變更）"}),e.jsx(n.td,{children:"畫面正中央（小尺寸）"}),e.jsx(n.td,{children:"取消 / 確認按鈕"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.strong,{children:"DeleteConfirmDialog"})}),e.jsx(n.td,{children:"刪除確認（ConfirmDialog preset）"}),e.jsx(n.td,{children:"畫面正中央（小尺寸）"}),e.jsx(n.td,{children:"取消 / 刪除按鈕"})]})]})]}),`
`,e.jsx(n.h2,{id:"何時用-drawer",children:"何時用 Drawer"}),`
`,e.jsxs(n.p,{children:["適合",e.jsx(n.strong,{children:"內容較多、需要捲動、或需要同時參照主畫面"}),"的場景："]}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsx(n.li,{children:"建立 / 編輯表單（e.g. 新增用戶、編輯設定）"}),`
`,e.jsx(n.li,{children:"Detail panel（e.g. 點擊列表項目查看詳情）"}),`
`,e.jsx(n.li,{children:"多欄位篩選面板"}),`
`,e.jsx(n.li,{children:"設定側欄"}),`
`]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Drawer } from '@arkite-ui/core'

<Drawer
  open={open}
  onClose={() => setOpen(false)}
  title="Edit User"
  size="lg"
  footer={
    <>
      <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={handleSave}>Save</Button>
    </>
  }
>
  <form>...</form>
</Drawer>
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.strong,{children:"尺寸建議："})," 簡單表單用 ",e.jsx(n.code,{children:"md"}),"（320px），複雜表單用 ",e.jsx(n.code,{children:"lg"}),"（384px）或 ",e.jsx(n.code,{children:"xl"}),"（480px）。"]}),`
`,e.jsx(n.h2,{id:"何時用-modal",children:"何時用 Modal"}),`
`,e.jsxs(n.p,{children:["適合",e.jsx(n.strong,{children:"需要用戶專注處理、內容不多"}),"的場景："]}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsx(n.li,{children:"確認訊息（非破壞性）"}),`
`,e.jsx(n.li,{children:"簡短表單（1-3 個欄位）"}),`
`,e.jsx(n.li,{children:"資訊展示（預覽、說明）"}),`
`,e.jsx(n.li,{children:"選擇器（從列表中選取項目）"}),`
`]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Modal } from '@arkite-ui/core'

<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Invite Member"
  size="sm"
  footer={
    <>
      <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={handleInvite}>Send Invite</Button>
    </>
  }
>
  <Input placeholder="Email address" />
</Modal>
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.strong,{children:"尺寸建議："})," 確認類用 ",e.jsx(n.code,{children:"sm"}),"，表單類用 ",e.jsx(n.code,{children:"md"}),"，內容展示用 ",e.jsx(n.code,{children:"lg"}),"。"]}),`
`,e.jsx(n.h2,{id:"何時用-confirmdialog",children:"何時用 ConfirmDialog"}),`
`,e.jsxs(n.p,{children:["適合",e.jsx(n.strong,{children:"需要用戶明確確認的操作"}),"，特別是有副作用的動作："]}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:["刪除資料 → 用 ",e.jsx(n.code,{children:'variant="destructive"'})," 或直接用 ",e.jsx(n.code,{children:"DeleteConfirmDialog"})]}),`
`,e.jsxs(n.li,{children:["變更狀態（停用帳號、發佈上線）→ 用 ",e.jsx(n.code,{children:'variant="warning"'})]}),`
`,e.jsxs(n.li,{children:["一般確認（匯出、送出）→ 用 ",e.jsx(n.code,{children:'variant="default"'})]}),`
`]}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { DeleteConfirmDialog } from '@arkite-ui/core'

<DeleteConfirmDialog
  open={open}
  onClose={() => setOpen(false)}
  itemName="this webhook"
  onConfirm={handleDelete}
  loading={isDeleting}
/>
`})}),`
`,e.jsxs(n.p,{children:[e.jsx(n.strong,{children:"不要"}),"用 Drawer 做刪除確認 — ConfirmDialog 提供更明確的視覺語義（圖示 + 顏色 + 雙按鈕）。"]}),`
`,e.jsx(n.h2,{id:"animated-版本",children:"Animated 版本"}),`
`,e.jsxs(n.p,{children:["如果專案已安裝 ",e.jsx(n.code,{children:"framer-motion"}),"，可改用動畫版本獲得更流暢的過場："]}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"CSS 版本"}),e.jsx(n.th,{children:"Framer Motion 版本"}),e.jsx(n.th,{children:"差異"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"Drawer"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"AnimatedDrawer"})}),e.jsxs(n.td,{children:["滑入動畫更流暢，自動偵測 ",e.jsx(n.code,{children:"prefers-reduced-motion"})]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"Modal"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"AnimatedModal"})}),e.jsxs(n.td,{children:["縮放 + 淡入動畫，自動偵測 ",e.jsx(n.code,{children:"prefers-reduced-motion"})]})]})]})]}),`
`,e.jsx(n.p,{children:"Props 完全相同，可直接替換 import："}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// 替換前
// import { Drawer } from '@arkite-ui/core'

// 替換後
import { AnimatedDrawer as Drawer } from '@arkite-ui/motion'
`})}),`
`,e.jsx(n.h2,{id:"選擇決策樹",children:"選擇決策樹"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{children:`需要 overlay 嗎？
├─ 內容多 / 需捲動 / 參照主畫面 → Drawer
├─ 破壞性操作確認 → DeleteConfirmDialog
├─ 非破壞性操作確認 → ConfirmDialog
└─ 輕量內容 / 簡短表單 → Modal
`})}),`
`,e.jsx(n.h2,{id:"子元件",children:"子元件"}),`
`,e.jsx(n.p,{children:"Drawer 和 Modal 都提供子元件，適合需要自訂 layout 的情況："}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// 使用 title/footer props（推薦，簡單場景）
<Drawer title="Edit" footer={<Button>Save</Button>}>
  <p>Content</p>
</Drawer>

// 使用子元件（需要自訂 layout）
;<Drawer open={open} onClose={onClose}>
  <DrawerHeader>Custom header</DrawerHeader>
  <DrawerBody>Scrollable content</DrawerBody>
  <DrawerFooter>Custom footer</DrawerFooter>
</Drawer>
`})})]})}function j(r={}){const{wrapper:n}={...d(),...r.components};return n?e.jsx(n,{...r,children:e.jsx(i,{...r})}):i(r)}export{j as default};
