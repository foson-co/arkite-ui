import{j as e}from"./jsx-runtime-DSKd13jk.js";import{u as l,M as r}from"./blocks-CCs1sD02.js";import"./iframe-DctACU0w.js";import"./preload-helper-PPVm8Dsz.js";import"./index-CqoA7Wcv.js";import"./index-BNml5J0u.js";import"./index-BBv7z3y5.js";function s(d){const n={code:"code",h1:"h1",h2:"h2",h3:"h3",p:"p",pre:"pre",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",...l(),...d.components};return e.jsxs(e.Fragment,{children:[e.jsx(r,{title:"Guides/Skeleton Loading"}),`
`,e.jsx(n.h1,{id:"skeleton-loading--預設變體與使用指南",children:"Skeleton Loading — 預設變體與使用指南"}),`
`,e.jsxs(n.p,{children:["Arkite UI 除了基礎 ",e.jsx(n.code,{children:"Skeleton"})," 元件外，還提供 4 個預設變體，可以快速搭建常見的 loading 骨架。"]}),`
`,e.jsx(n.h2,{id:"元件總覽",children:"元件總覽"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"元件"}),e.jsx(n.th,{children:"用途"}),e.jsx(n.th,{children:"關鍵 Props"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"Skeleton"})}),e.jsx(n.td,{children:"基礎佔位元素"}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"variant"}),", ",e.jsx(n.code,{children:"animation"}),", ",e.jsx(n.code,{children:"width"}),", ",e.jsx(n.code,{children:"height"})]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"SkeletonText"})}),e.jsx(n.td,{children:"多行文字"}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"lines"}),", ",e.jsx(n.code,{children:"spacing"})]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"SkeletonAvatar"})}),e.jsx(n.td,{children:"圓形頭像"}),e.jsx(n.td,{children:e.jsx(n.code,{children:"size"})})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"SkeletonCard"})}),e.jsx(n.td,{children:"卡片佈局"}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"showImage"}),", ",e.jsx(n.code,{children:"showAvatar"}),", ",e.jsx(n.code,{children:"lines"})]})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"SkeletonTable"})}),e.jsx(n.td,{children:"表格佈局"}),e.jsxs(n.td,{children:[e.jsx(n.code,{children:"rows"}),", ",e.jsx(n.code,{children:"columns"})]})]})]})]}),`
`,e.jsx(n.h2,{id:"skeleton基礎",children:"Skeleton（基礎）"}),`
`,e.jsx(n.p,{children:"最底層的佔位元件，所有變體都基於它。"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { Skeleton } from '@arkite-ui/core'

// 自訂尺寸
<Skeleton width={200} height={16} />

// 圓形（頭像）
;<Skeleton variant="circular" width={40} height={40} />

// 圓角
;<Skeleton variant="rounded" width="100%" height={120} />

// 文字行
;<Skeleton variant="text" width="80%" />
`})}),`
`,e.jsx(n.h3,{id:"variant",children:"variant"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"值"}),e.jsx(n.th,{children:"樣式"}),e.jsx(n.th,{children:"適用場景"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"default"'})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"rounded-md"})}),e.jsx(n.td,{children:"通用佔位"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"circular"'})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"rounded-full"})}),e.jsx(n.td,{children:"頭像、圖示"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"rounded"'})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"rounded-lg"})}),e.jsx(n.td,{children:"卡片、圖片"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"text"'})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"rounded-sm h-4"})}),e.jsx(n.td,{children:"單行文字"})]})]})]}),`
`,e.jsx(n.h3,{id:"animation",children:"animation"}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"值"}),e.jsx(n.th,{children:"效果"}),e.jsx(n.th,{children:"建議使用場景"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"pulse"'})}),e.jsx(n.td,{children:"透明度閃爍（預設）"}),e.jsx(n.td,{children:"一般場景"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"wave"'})}),e.jsx(n.td,{children:"光暈掃過效果"}),e.jsx(n.td,{children:"需要更明顯的載入提示"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"none"'})}),e.jsx(n.td,{children:"無動畫"}),e.jsx(n.td,{children:"靜態佔位、測試"})]})]})]}),`
`,e.jsx(n.h2,{id:"skeletontext",children:"SkeletonText"}),`
`,e.jsx(n.p,{children:"模擬多行文字段落，最後一行自動縮短至 60%。"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { SkeletonText } from '@arkite-ui/core'

// 預設 3 行
<SkeletonText />

// 自訂行數和間距
;<SkeletonText lines={5} spacing="lg" />
`})}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Prop"}),e.jsx(n.th,{children:"預設值"}),e.jsx(n.th,{children:"說明"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"lines"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"3"})}),e.jsx(n.td,{children:"文字行數"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"spacing"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:'"md"'})}),e.jsxs(n.td,{children:["行距：",e.jsx(n.code,{children:'"sm"'})," (4px) / ",e.jsx(n.code,{children:'"md"'})," (8px) / ",e.jsx(n.code,{children:'"lg"'})," (12px)"]})]})]})]}),`
`,e.jsx(n.h3,{id:"before--after",children:"Before / After"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Before — 手刻
<div className="space-y-2">
  <Skeleton className="h-4 w-full" />
  <Skeleton className="h-4 w-full" />
  <Skeleton className="h-4 w-3/5" />
</div>

// After — 一行搞定
;<SkeletonText lines={3} />
`})}),`
`,e.jsx(n.h2,{id:"skeletonavatar",children:"SkeletonAvatar"}),`
`,e.jsx(n.p,{children:"圓形頭像佔位。"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { SkeletonAvatar } from '@arkite-ui/core'

<SkeletonAvatar size="sm" />  // 32×32
;<SkeletonAvatar size="md" />  // 40×40（預設）
;<SkeletonAvatar size="lg" />  // 48×48
;<SkeletonAvatar size="xl" />  // 64×64
`})}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"size"}),e.jsx(n.th,{children:"尺寸"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"sm"'})}),e.jsx(n.td,{children:"32px (h-8 w-8)"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"md"'})}),e.jsx(n.td,{children:"40px (h-10 w-10)"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"lg"'})}),e.jsx(n.td,{children:"48px (h-12 w-12)"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:'"xl"'})}),e.jsx(n.td,{children:"64px (h-16 w-16)"})]})]})]}),`
`,e.jsx(n.h3,{id:"before--after-1",children:"Before / After"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Before
<Skeleton className="h-10 w-10 rounded-full" />

// After
;<SkeletonAvatar />
`})}),`
`,e.jsx(n.h2,{id:"skeletoncard",children:"SkeletonCard"}),`
`,e.jsx(n.p,{children:"卡片骨架，含可選的圖片區和頭像。"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { SkeletonCard } from '@arkite-ui/core'

// 帶圖片的卡片
<SkeletonCard />

// 不帶圖片、帶頭像
;<SkeletonCard showImage={false} showAvatar lines={2} />

// 純文字卡片
;<SkeletonCard showImage={false} lines={4} />
`})}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Prop"}),e.jsx(n.th,{children:"預設值"}),e.jsx(n.th,{children:"說明"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"showImage"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"true"})}),e.jsx(n.td,{children:"顯示圖片佔位區"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"showAvatar"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"false"})}),e.jsx(n.td,{children:"顯示圓形頭像"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"lines"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"3"})}),e.jsx(n.td,{children:"文字行數"})]})]})]}),`
`,e.jsx(n.h3,{id:"before--after-2",children:"Before / After"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Before — 手刻整張卡片
<div className="rounded-lg border bg-card p-4 space-y-4">
  <Skeleton className="h-40 w-full rounded-md" />
  <div className="space-y-2">
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-3/5" />
  </div>
</div>

// After
;<SkeletonCard />
`})}),`
`,e.jsx(n.h2,{id:"skeletontable",children:"SkeletonTable"}),`
`,e.jsx(n.p,{children:"表格骨架，含 header 和資料列。"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { SkeletonTable } from '@arkite-ui/core'

// 預設 5 行 4 欄
<SkeletonTable />

// 自訂行列數
;<SkeletonTable rows={10} columns={6} />
`})}),`
`,e.jsxs(n.table,{children:[e.jsx(n.thead,{children:e.jsxs(n.tr,{children:[e.jsx(n.th,{children:"Prop"}),e.jsx(n.th,{children:"預設值"}),e.jsx(n.th,{children:"說明"})]})}),e.jsxs(n.tbody,{children:[e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"rows"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"5"})}),e.jsx(n.td,{children:"資料列數（不含 header）"})]}),e.jsxs(n.tr,{children:[e.jsx(n.td,{children:e.jsx(n.code,{children:"columns"})}),e.jsx(n.td,{children:e.jsx(n.code,{children:"4"})}),e.jsx(n.td,{children:"欄數"})]})]})]}),`
`,e.jsx(n.h3,{id:"before--after-3",children:"Before / After"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`// Before — 手刻表格骨架
<div className="space-y-3">
  <div className="flex gap-4">
    <Skeleton className="h-4 flex-1" />
    <Skeleton className="h-4 flex-1" />
    <Skeleton className="h-4 flex-1" />
  </div>
  {Array.from({ length: 5 }).map((_, i) => (
    <div key={i} className="flex gap-4">
      <Skeleton className="h-4 flex-1" />
      <Skeleton className="h-4 flex-1" />
      <Skeleton className="h-4 flex-1" />
    </div>
  ))}
</div>

// After
;<SkeletonTable rows={5} columns={3} />
`})}),`
`,e.jsx(n.h2,{id:"實戰組合範例",children:"實戰組合範例"}),`
`,e.jsx(n.h3,{id:"列表頁-loading-state",children:"列表頁 Loading State"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { SkeletonTable, Skeleton } from '@arkite-ui/core'

function UsersPageSkeleton() {
  return (
    <div className="space-y-4">
      {/* FilterBar 區域 */}
      <div className="flex gap-3">
        <Skeleton width={240} height={36} />
        <Skeleton width={120} height={36} />
        <Skeleton width={120} height={36} />
      </div>
      {/* 表格 */}
      <SkeletonTable rows={8} columns={5} />
    </div>
  )
}
`})}),`
`,e.jsx(n.h3,{id:"detail-panel-loading-state",children:"Detail Panel Loading State"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { SkeletonAvatar, SkeletonText, Skeleton } from '@arkite-ui/core'

function UserDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <SkeletonAvatar size="xl" />
        <div className="space-y-2">
          <Skeleton width={160} height={20} />
          <Skeleton width={200} height={14} />
        </div>
      </div>
      <SkeletonText lines={4} />
    </div>
  )
}
`})}),`
`,e.jsx(n.h3,{id:"卡片網格-loading-state",children:"卡片網格 Loading State"}),`
`,e.jsx(n.pre,{children:e.jsx(n.code,{className:"language-tsx",children:`import { SkeletonCard } from '@arkite-ui/core'

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonCard key={i} showAvatar lines={2} />
      ))}
    </div>
  )
}
`})})]})}function j(d={}){const{wrapper:n}={...l(),...d.components};return n?e.jsx(n,{...d,children:e.jsx(s,{...d})}):s(d)}export{j as default};
