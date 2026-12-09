# 01 Design：AdminLayout 版面契約

revision: 4
based_on_proposal_revision: 4

本檔依 Proposal 的建議選項（D1 到 D20 全採建議值）撰寫。閘門 A 若改選，回到對應小節修訂；D14、D15 若被切掉，刪除 3.8、3.9 與相關不變量與測試，其餘不受影響。

## 1. 現行架構

```text
AdminLayout (div.flex.h-screen)                       ← 根元素：本 change 寫 --arkite-layout-inset-*
├ aside（rail）或 Sidebar(collapsible, defaultCollapsed=false)
│   └ SidebarContext{collapsed,setCollapsed} ＋ SidebarIdContext   ← 只包住 <aside>
│      ├ SidebarBrand（SidebarHeader，h-14；收合焦點移交 pendingFocus）
│      ├ ← 本 change：sidebarHeader slot 容器
│      ├ SidebarContent（flex-1 overflow-auto）→ SidebarGroup → SidebarItem／renderLink
│      └ SidebarFooter
├ div.flex.flex-1.flex-col.overflow-hidden
│   ├ Navbar(sticky)       ← 在捲動容器外，sticky 沒有作用也不需要（D17）
│   ├ subNav
│   └ main.flex-1.overflow-auto.p-6   ← 唯一捲動容器：本 change 寫 --arkite-main-padding-*、--arkite-sticky-top
│        └ children（頁面：PageHeader、Table、BulkActionBar…）
├ nav（bottomNav，fixed bottom-0 z-40 md:hidden）
└ ToastContainer
```

收合狀態今天只存在於 `SidebarContext`，main 區讀不到。本 change 把狀態提升到 `AdminLayout`，經新的內部 context 給整個外殼（含 main 區與所有 slot），再以受控方式傳給 `Sidebar`。

## 2. 不變量

- **I-1 變數為真**：任何時刻，若 `--arkite-main-padding-*` 已設定，其值等於 main 該側的 computed padding；`--arkite-layout-inset-*` 等於 main 左右緣到 viewport 邊緣的距離與可見 bottomNav 的高度；`--arkite-sticky-top` 等於目前作用中的 sticky 頁首 border-box 高度（AC-12、AC-13、AC-16、AC-44）。「任何時刻」指 `ResizeObserver` callback 執行後；callback 之間的短暫落差不算違反。
- **I-2 未設定即不存在**：沒有提供者（`AdminLayout` 外、沒有 sticky 頁首、沒有 `ResizeObserver`、SSR）時，變數**不設定**，絕不寫 `0px` 之類的佔位值；consumer 一律以 `var(--x, 0px)` 取後備（AC-15、AC-17、AC-18、AC-48）。
- **I-3 量測不經 React state**：量測結果以 `element.style.setProperty` 直接寫 DOM，捲動、resize、側欄 transition 不觸發任何 React render（R2）。
- **I-4 收合狀態單一來源**：`useAdminLayout().sidebarCollapsed`、classic `Sidebar` 的渲染狀態、受控時的 `sidebarCollapsed` prop 三者在每次 commit 後相等；`onSidebarCollapsedChange` 被呼叫 ⇔ 請求值與目前值不同（AC-04 到 AC-11）。
- **I-5 焦點移交只屬於造成改變的那一次按壓**：只有「按下時焦點在被按的鈕上」且「該次請求造成的狀態改變已 commit」時才移交焦點；請求被拒絕（受控 prop 未改）時，待移交標記在下一次 commit 清除（AC-10）。
- **I-6 說明參照完整、名稱不變**：每個 `aria-describedby` token 都指向存在的元素；說明元素帶 `hidden`；本 change 不改變任何導覽項的 accessible name（AC-25 到 AC-28、AC-34、AC-38）。
- **I-7 提示只是視覺補充**：文件中最多一個 popup；popup `aria-hidden="true"`、不可聚焦、不是 `<aside>` 的後代；popup 的每一行內容同時以項目的 accessible name（label）或 accessible description（description）提供給輔助科技（AC-29 到 AC-37）。
- **I-8 不新增 peer、不擴大 chunk**：`AdminLayout` 不 import 任何 optional peer；`PageHeader` 只 import 內部的 `admin-layout-context.ts`（只含 `createContext` 與型別），不 import `AdminLayout.tsx`；`Table`、`DataTable`、`BulkActionBar` 只讀 CSS 變數，不 import `admin-layout/` 下任何模組（AC-39、AC-71）。
- **I-9 不用新功能就看不到差異**：`AdminLayout` 不傳新 props 時，DOM 與 class 與 base 相同（新增的只有 inline style 上的 CSS 變數，與 main 上設定 `scroll-padding-top` 的一個 class）；`PageHeader` 非 sticky、`Table` 的 `stickyHeader` 為布林、`BulkActionBar` 在 `AdminLayout` 外時，DOM、class 與幾何都與 base 相同（AC-14、AC-23、AC-40、AC-56、AC-58、AC-67）。
- **I-10 層級順序**：表格 sticky thead（10）< 表格內選單（20）< sticky 頁首（30）< navbar／bottomNav（40）< `BulkActionBar`、對話框、提示 popup（50）（AC-47、AC-60）。

## 3. 契約

### 3.1 內部 context 與公開 hook（S1）

新檔 `src/components/admin-layout/admin-layout-context.ts`（內部，`admin-layout/index.ts` 不匯出此檔）：

```ts
interface StickyHeaderRegistration {
  setHeight(px: number): void
  unregister(): void
}

interface AdminLayoutContextValue {
  mainRef: RefObject<HTMLElement | null>
  sidebarCollapsed: boolean
  setSidebarCollapsed(collapsed: boolean): void
  registerStickyHeader(): StickyHeaderRegistration
}

export const AdminLayoutStateContext = createContext<AdminLayoutContextValue | null>(null)
```

公開（由 `AdminLayout.tsx` 匯出）：

```ts
export interface AdminLayoutState {
  /** The `<main>` element — the layout's only scroll container. */
  mainRef: RefObject<HTMLElement | null>
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
}
export function useAdminLayout(): AdminLayoutState | null
```

- `useAdminLayout()` 讀 `AdminLayoutStateContext`，`null` 時回 `null`；否則回傳只含三個鍵的物件（不外露 `registerStickyHeader`），以 `useMemo` 依 `sidebarCollapsed` 穩定化。
- Provider 包住 `AdminLayout` 根元素的全部內容（側欄、navbar、subNav、main、bottomNav），所以所有 slot 都讀得到（AC-02）。
- 巢狀 `AdminLayout`：內層 Provider 覆蓋外層，內層頁面拿到內層的 main。
- `admin-layout-context.ts` 只 import `react`，讓 `PageHeader` 可以 import 它而不把 `AdminLayout` 拉進 chunk（I-8）。

型別改名（D13）：

```ts
export interface AdminNavVisibilityContext {
  currentPath: string
  hasPermission?: (permissions: string[]) => boolean
}
/** @deprecated Renamed to `AdminNavVisibilityContext`; removed in v1.0. */
export type AdminLayoutContext = AdminNavVisibilityContext
```

`AdminNavGroup.visibleWhen?: (context: AdminNavVisibilityContext) => boolean`。型別 alias 沒有 runtime 存在，不呼叫 `warnDeprecated`。

### 3.2 收合狀態（S1）

```text
props: sidebarCollapsed?（受控）, defaultSidebarCollapsed = false, onSidebarCollapsedChange?
state: uncontrolled（初值 defaultSidebarCollapsed）
collapsed = sidebarCollapsed ?? uncontrolled

request(next):
  if next === collapsed: return                     ← I-4：不呼叫 callback
  if sidebarCollapsed === undefined: uncontrolled = next
  onSidebarCollapsedChange?.(next)
```

- `<Sidebar collapsible collapsed={collapsed} onCollapsedChange={request}>`。`Sidebar` 在受控時仍會呼叫自己的 `setUncontrolledCollapsed`，但 `collapsed` prop 永遠優先，不影響行為。
- `SidebarToggle`、`SidebarBrand` 的品牌展開鈕透過 `useSidebar().setCollapsed` 走到 `request`；`useAdminLayout().setSidebarCollapsed` 直接是 `request`（AC-08）。
- rail：不渲染 `Sidebar`，`collapsed` 只是保存的值（AC-11）。

**焦點移交（I-5，改 `SidebarBrand`）**：保留第一批的 `pendingFocus` ref 與「按下時焦點在鈕上才記錄」規則，另外在**每次 commit** 的 effect（不帶 deps）檢查：若 `pendingFocus` 有值但 `collapsed` 與記錄時的值相同（代表請求被拒絕），清掉 `pendingFocus`。`collapsed` 真的改變的 effect 照舊移交焦點。這樣受控 consumer 拒絕改變時焦點留在原鈕，之後 prop 驅動的改變也不會搬動焦點（AC-10）。

### 3.3 CSS 變數契約（D16）

| 變數                                                      | 寫入者                                | 所在元素 | 值                                                                                                                  | 何時不存在                                 |
| --------------------------------------------------------- | ------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `--arkite-main-padding-top`／`-right`／`-bottom`／`-left` | `AdminLayout`                         | main     | main 該側 computed padding，px                                                                                      | `AdminLayout` 外、無 `ResizeObserver`、SSR |
| `--arkite-sticky-top`                                     | `AdminLayout`（由 `PageHeader` 回報） | main     | 作用中 sticky 頁首的 border-box 高度，px                                                                            | 上述情況，以及沒有 sticky 頁首時           |
| `--arkite-layout-inset-left`／`-right`                    | `AdminLayout`                         | 根元素   | main **可視區**（padding box 扣掉佔寬的垂直捲軸）左緣到 viewport 左緣、可視區右緣到 viewport 右緣，px（revision 4） | 同第一列                                   |
| `--arkite-layout-inset-bottom`                            | `AdminLayout`                         | 根元素   | 可見 bottomNav 的高度（含 safe-area padding），px；沒有或隱藏時 `0px`                                               | 同第一列                                   |

- 值的格式為 `${number}px`，數字取量測值，不四捨五入到整數（避免 0.5px 累積誤差）。
- 只在值改變時呼叫 `setProperty`。
- main 的 class 加上 `scroll-padding-top: var(--arkite-sticky-top, 0px)`（以內部 class 實作，例如 `scroll-pt-[var(--arkite-sticky-top,0px)]`）。這是 main 唯一的 class 變更；AC-14 的比對基準即「base className 加上這一個 class」。
- consumer 只讀。`DESIGN.md`「Layout variables」寫明：設定這些變數不會改變版面，只會讓讀它們的元件錯位。

### 3.4 量測（S1）

`AdminLayout` 內部 hook `useLayoutMetrics(rootRef, mainRef, bottomNavRef)`：

- 以 isomorphic layout effect（`typeof window === 'undefined' ? useEffect : useLayoutEffect`）在 client 首次繪製前量一次並寫入（R1）。
- `ResizeObserver` 觀察 main 與 bottomNav（若有）；另監聽 `window` 的 `resize`（viewport 改變但 main 尺寸恰好不變時仍要更新 inset）。
- padding：`getComputedStyle(main)` 的 `paddingTop/Right/Bottom/Left`。padding 改變會改變 main 的 content box，`ResizeObserver` 一定觸發。
- inset（revision 4）：`rect = main.getBoundingClientRect()`；left = `rect.left + main.clientLeft`；right = `document.documentElement.clientWidth − (rect.left + main.clientLeft + main.clientWidth)`。兩者都取 main 的**可視區**邊緣：`clientLeft` 含左邊框（RTL 時 Chromium 把垂直捲軸放左側，也計入 `clientLeft`），`clientWidth` 不含捲軸，所以佔寬的垂直捲軸不會被算進 main 的置中範圍。rev 3 以前 right 用 `rect.right`（border box，含捲軸），在傳統捲軸平台讓 `BulkActionBar` 偏離可視區中心「捲軸寬 ÷ 2」（Verify round-01 FIX-2：15px 捲軸時 bar 中心 759.99、可視區中心 752.5）。main 沒有邊框，LTR 下 left 的值與 rev 3 相同。捲軸出現或消失會改變 `clientWidth` 但不一定改變 main 的 border box，所以 `ResizeObserver` 改觀察 main 的 content box（預設）即可涵蓋；另保留 `window` `resize` 監聽。
- inset 的 CI 盲點（revision 4）：repo 的 Playwright project 以 `--hide-scrollbars` 執行，捲軸不佔寬，`style-browser` 量不到這個差異。回歸守門是驗證者的 CDP project（`changes/2026-12-09-layout-sticky-sidebar/04-verify/cdp/accname-and-scrollbar.cdp.test.tsx`，拿掉 `--hide-scrollbars` 並以 `::-webkit-scrollbar` 模擬 15px 捲軸）；Build 須把它移入正式測試 project 或在 CI 執行，不得只依賴隱藏捲軸的量測。
- bottom inset：bottom = bottomNav 的 `getBoundingClientRect().height`（`display: none` 時為 0）。
- 沒有 `ResizeObserver` 時整個 hook 不做事（AC-17）。
- unmount 時 disconnect；元素隨之移除，不必清變數。

### 3.5 sticky 頁首（S3）

`PageHeader` 新增 `sticky?: boolean`（預設 `false`）。`sticky` 為 `false` 時走原本的程式路徑，不讀 context、不建 observer（I-9）。

`sticky` 時根元素的 class（以 `cn` 接在既有 `space-y-1` 之後、consumer `className` 之前）：

```text
sticky top-[calc(-1*var(--arkite-main-padding-top,0px))] z-30 bg-background border-b pb-4
-mt-[var(--arkite-main-padding-top,0px)]  pt-[var(--arkite-main-padding-top,0px)]
-ml-[var(--arkite-main-padding-left,0px)] pl-[var(--arkite-main-padding-left,0px)]
-mr-[var(--arkite-main-padding-right,0px)] pr-[var(--arkite-main-padding-right,0px)]
```

- 用 class 不用 inline style：consumer 的 `className`（`cn` 以 tailwind-merge 合併）與 `style` 都能覆寫（AC-50）。這些是讀變數的 arbitrary value，屬元件內部實作，與既有 `w-[72px]`、`pb-[env(safe-area-inset-bottom)]` 同類；`DESIGN.md` hard rule 4 針對的是 consumer 的魔術數字。
- 幾何：負 margin 把頁首的 margin box 拉到 main 的 padding 邊緣（頂端與左右），同值 padding 讓內容回到原位，所以靜止時標題位置與非 sticky 相同（AC-42）。**sticky 範圍會以捲動容器的 padding 內縮**（revision 3；Chromium 實測，`padding: 24px` 的容器內 `top: 0` 黏在容器頂端下方 24px），所以 `top` 取 main top padding 的負值，頁首黏在 main 的頂端邊緣。頁首一開始就在那個位置（負 margin），捲動時不跳動。`AdminLayout` 外變數不存在，負 margin 與補回的 padding 都是 0（AC-48）。
- 高度與兩個衍生值的關係（revision 3）：`--arkite-sticky-top` 仍是頁首 border-box 高度 H（自 main 頂端邊緣量起，頁首覆蓋 `[main.top, main.top + H]`）。`scroll-padding-top` 自捲動容器邊緣起算，所以 `scroll-padding-top: var(--arkite-sticky-top, 0px)` 不變。要黏在頁首正下方的元素，其 sticky `top` 自 padding 內縮後的位置起算，所以是 `top: calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))`。實測：main `padding: 24px`、H = 81px 時，`top: calc(81px - 24px)` 的元素黏在 81px（等於頁首底緣）、`scroll-padding-top: 81px` 時 `scrollIntoView({ block: "start" })` 的目標落在 81px。
- 量測與回報：`useContext(AdminLayoutStateContext)` 不為 `null` 時，在 layout effect 呼叫 `registerStickyHeader()`，以 `ResizeObserver` 觀察自己（`borderBoxSize[0].blockSize`，沒有則用 `getBoundingClientRect().height`），回報 `setHeight`；cleanup 呼叫 `unregister()`。forwarded ref 與內部 ref 以合併 ref 處理（AC-50）。
- `AdminLayout` 端：以 ref 保存註冊陣列（依註冊順序）；作用中的是第一個；第二個註冊時 `warnUsage('PageHeader', 'multiple-sticky', …)`（AC-49）。作用中者回報高度時寫 `--arkite-sticky-top`；陣列變空時 `removeProperty`。註冊與回報不經 React state（I-3）。
- 不在 `AdminLayout` 內時不寫任何變數、不發警告（D10、AC-48）。

### 3.6 `sidebarHeader` slot（S2）

```ts
export interface AdminLayoutSidebarHeaderState { collapsed: boolean; variant: 'classic' | 'rail' }
sidebarHeader?: ReactNode | ((state: AdminLayoutSidebarHeaderState) => ReactNode)
classNames.sidebarHeader?: string
```

- 解析：函式就以目前 `{ collapsed, variant }` 呼叫（rail 的 `collapsed` 一律 `false`）；結果為 `null`／`undefined`／`false` 時不渲染容器（AC-23）。
- classic：容器放在 `SidebarBrand` 與 `SidebarContent` 之間，class 為 `border-b px-2 py-2`＋`classNames.sidebarHeader`。classic 的容器渲染在 `Sidebar` 內，收合狀態取自 `useSidebar()`。
- rail：容器放在品牌 `div` 與導覽捲動區之間，class 相同。
- 容器是一般 `div`，不加 role 或 landmark；它在 `<aside>` 內。

### 3.7 導覽項說明與提示（S2）

新檔 `src/components/admin-layout/nav-hint.tsx`（內部）。由 `AdminLayout` 擁有**唯一**一個 popup 狀態（I-7），項目透過內部 context 取得觸發 props。

**說明元素**：有 `description` 的項目，以 `useId()` 產生 id，在項目元素**內部**渲染 `<span id={id} hidden>{description}</span>`：

- `SidebarItem` 路徑：放在傳給 `SidebarItem` 的 children 最後；`aria-describedby={id}` 以 prop 傳給 `SidebarItem`（它把其餘 props spread 到 `<button>`）。
- `renderLink` 路徑：放在傳給 `renderLink` 的 `children` 最後；`aria-describedby` 以 `cloneElement` 加在回傳元素上，與 consumer 既有值以 `mergeDescribedBy(consumer, id)` 合併（D6、AC-26）。回傳值不是單一非 Fragment 元素時原樣渲染並 `warnUsage('AdminLayout', 'description-not-attached', …)`（AC-27）。
- rail：同上，放在群組按鈕或 renderLink 元素內。
- 放在內部而不放在兄弟位置：`SidebarGroup` 的 `space-y-1` 以 `:not(:last-child)` 加 margin，多一個兄弟元素會改變最後一項的間距。`hidden` 內容不計入 accessible name，所以名稱不變（I-6）。

**觸發 props**（`onPointerEnter`、`onPointerLeave`、`onFocus`、`onBlur`、`onKeyDown`）：

- `SidebarItem` 與 rail `<button>`：直接當 props 傳入（`AdminLayout` 原本沒有傳這些事件）。
- `renderLink`：掛在 `AdminLayout` 已經包在外面的 `<div key=…>` 上；React 的 focus 與 keydown 事件會冒泡到它。
- 何時啟用：classic 展開且有 `description`；classic 收合的所有非 disabled 項目，**含 `AdminLayout` 自己渲染的 footer 動作（沒有 `sidebarFooter` 時的預設登出 `SidebarItem`，提示文字為 `locale.adminLayout.logout`）**（revision 4）；consumer 的 `sidebarFooter` 內容不掛；rail 的所有群組項目（D5）。未啟用的項目不掛任何 props。

**狀態機**（單一 popup）：

```text
idle ──pointerenter(mouse/pen，非 touch)──▶ pending ──300ms──▶ open
idle ──focus 且 anchor.matches(':focus-visible')──▶ open（立即）
pending ──pointerleave──▶ idle
open ──pointerleave（anchor）──▶ closing ──100ms──▶ idle
closing ──pointerenter（popup 或 anchor）──▶ open
open ──blur──▶ idle
open ──Escape──▶ dismissed（不 preventDefault／stopPropagation）
dismissed ──blur 或 pointerleave──▶ idle
open／pending ──捲動（window capture）、resize、collapsed 改變、anchor unmount──▶ idle
另一個 anchor 觸發 open ──▶ 前一個直接關閉（最多一個）
```

- **定位**：開啟時讀 anchor 的 `getBoundingClientRect()`；LTR：`left = rect.right + 8`、垂直置中於 anchor；`getComputedStyle(anchor).direction === 'rtl'` 時改放左側。popup 渲染後在 layout effect 量自己的高度，把 `top` 夾在 `[8, innerHeight − height − 8]`（AC-35）。`position: fixed`。
- **外觀**：沿用 `TooltipContent` 的視覺 class（`bg-foreground text-background z-50 rounded-md px-3 py-1.5 text-xs shadow-md`），第一行 label 用 `font-medium`（收合／rail 時才有），第二行 description。
- **portal**：`createPortal` 到 `document.body`；`aria-hidden="true"`；沒有 `tabIndex`；`onPointerEnter`／`onPointerLeave` 參與 hover 規則。
- **SSR**：popup 只在 client 事件後存在，SSR 不渲染。

### 3.8 `BulkActionBar` 定位（S4）

根元素的定位 class 由

```text
fixed bottom-6 left-1/2 z-50 -translate-x-1/2
```

改為

```text
fixed z-50 mx-auto w-max
left-[var(--arkite-layout-inset-left,0px)] right-[var(--arkite-layout-inset-right,0px)]
bottom-[calc(var(--arkite-layout-inset-bottom,0px)+1.5rem)]
```

- `fixed` 元素同時設 `left`、`right`、`width: max-content` 與 `margin-inline: auto` 時，在 `[left, viewport − right]` 範圍內水平置中。`AdminLayout` 外兩個變數不存在、皆取 0，範圍是整個 viewport，`bottom` 為 1.5rem，與 base 的幾何相同（AC-56）。
- 用 class：consumer 的 `bottom-20` 與 `bottom-[calc(…)]` 在 tailwind-merge 中同屬 `bottom` 群組，consumer 勝出（AC-57）。
- 進場動畫 class 不變。原本 `-translate-x-1/2` 與 `slide-in-from-bottom-4` 共用 `translate`，移除前者不影響動畫終點。
- `BulkActionBar` 不 import `AdminLayout`，只讀變數（I-8）。

### 3.9 `Table`／`DataTable` 的 `stickyHeader="page"`（S5）

- 型別：`stickyHeader?: boolean | 'page'`（`TableProps`、`DataTableProps`）。
- `<table data-sticky-header>`：`true` 時為 `"true"`（與 base 相同：`data-*` 屬性的布林值 React 渲染為字串 `"true"`），`'page'` 時為 `"page"`（revision 3 更正：rev 2 誤寫為空字串）。
- `TableHeader`：既有的 `[table[data-sticky-header]_&]:…top-0` 保留給布林模式；新增 `[table[data-sticky-header][data-sticky-header=page]_&]:top-[calc(var(--arkite-sticky-top,0px)-var(--arkite-main-padding-top,0px))]`（revision 3）。公式見 3.5：thead 要黏在頁首底緣（H），sticky 範圍已內縮 main 的 top padding，所以扣掉它；`AdminLayout` 內沒有 sticky 頁首時為 `-24px`，即黏在 main 頂端邊緣；`AdminLayout` 外兩變數不存在，為 `0px`。選擇器**重複 attribute** 才夠具體（見 R12）。
- wrapper：`'page'` 時不加 `overflow-auto`、不走 ScrollFade 分支、不套 `maxHeight` 與 `fillHeight` 的 `h-full`；仍保留 `relative w-full`、`focusRingTight`、`wrapperClassName`、`wrapperProps`、`data-scroll-container`。
- 警告：`'page'`＋（`maxHeight` 或 `fillHeight`）→ `page-sticky-with-height`；`'page'`＋`minWidth` → `page-sticky-with-min-width`（AC-64、AC-65）。`DataTable` 有 `pinned` 欄而沒有 `minWidth` 時，既有的 pinned 警告照舊；有 `minWidth` 時由 `Table` 發 `page-sticky-with-min-width`。`sticky-without-height` 只在 `stickyHeader === true` 時檢查（AC-66）。
- `wrapperProps` 的焦點屬性（AC-69，revision 2）：`'page'` 時從 `wrapperProps` 取出 `tabIndex`、`role`、`aria-label`、`aria-labelledby` 丟棄不套用，任一存在就 `warnUsage('Table', 'page-sticky-with-focusable-wrapper', …)`；其餘屬性照常 spread。布林模式不變。change B 的 `DataTable` 在 `'page'` 時本來就不轉傳這四個屬性並自行警告，所以經 `DataTable` 時 `Table` 不會再看到它們，不會重複警告。
- `DataTable`：`stickyHeader` 原樣傳給 `Table`；`maxHeight={fillHeight ? undefined : maxHeight}` 的既有邏輯不變（由 `Table` 在 `'page'` 時忽略）；`wrapperProps` 的 `data-testid` 條件維持 truthy（AC-63）。

## 4. Failure semantics

| 情況                                                                                   | 行為                                                                              |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 沒有 `ResizeObserver`（jsdom、極舊瀏覽器）                                             | 不量測、不寫變數；sticky 頁首仍以後備 0 黏在頂端，只是不延伸到 main 邊緣（AC-17） |
| SSR                                                                                    | 不寫變數、不渲染 popup；hydration 後 layout effect 補上（AC-18、AC-51，R1）       |
| `renderLink` 回傳非單一元素且有 `description`                                          | 原樣渲染，dev 警告一次（AC-27）                                                   |
| sticky 頁首在矮父元素或 `overflow` 容器內                                              | CSS 規則下不黏，元件不偵測（R6）                                                  |
| 同一 `AdminLayout` 兩個 sticky 頁首                                                    | 第一個生效，dev 警告一次（AC-49）                                                 |
| 受控收合被 consumer 拒絕                                                               | 狀態不變，焦點不移交，待移交標記清除（AC-10）                                     |
| popup 的 anchor 在顯示中被卸載                                                         | popup 關閉並移除（AC-36）                                                         |
| `'page'` 與 `maxHeight`／`fillHeight`／`minWidth` 並用                                 | `'page'` 優先，dev 警告（AC-64、AC-65）                                           |
| `'page'` 與 `wrapperProps` 的 `tabIndex`／`role`／`aria-label`／`aria-labelledby` 並用 | 這四個屬性不套用，dev 警告（AC-69）                                               |
| consumer 自己設定 `--arkite-*`                                                         | 下一次量測時被覆寫；`DESIGN.md` 寫明只讀                                          |

## 5. Schema／migration／相容性

- 無資料層。
- 公開 API 只新增，無移除；`AdminLayoutContext` 留 alias（D13）。`api-report.txt` 的預期差異列在 AC-70。
- 不新增 locale 鍵（popup 文字來自 consumer 的 label／description）。
- `MIGRATION.md`：#23 的 DOM 量測改成 `PageHeader sticky`，側邊 rail 以 `style={{ position: "sticky", top: "calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))" }}` 接在頁首下方（或在 consumer 端以 `useAdminLayout().mainRef` 取捲動容器）；#24 的 portal 改成 `sidebarHeader`、`SimpleTooltip` 包裝改成 `description`；勿同時保留 `SimpleTooltip` 與 `description`（會出現兩個提示）。

## 6. 授權邊界

無。元件庫不涉及身分、權限或租戶；`hasPermission` 與 `visibleWhen` 的語意不變。

## 7. 被否決方案

| 方案                                                               | 否決理由                                                                                       |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| main padding 改由 `--arkite-main-padding` 驅動＋`mainPadding` prop | `classNames.main` 覆寫時變數失準；要 consumer 設變數就得寫 arbitrary property（坑 2）          |
| `AdminLayout` 的 `mainRef` prop                                    | 只有 `AdminLayout` 的擁有者拿得到，頁面元件拿不到；hook 涵蓋兩者                               |
| 高度變數寫在 `PageHeader` 自己或其父元素                           | 自己：兄弟元素讀不到。父元素：改寫 consumer 擁有的 DOM                                         |
| 以 IntersectionObserver 偵測「已黏住」再顯示框線                   | 多一組 observer 與 sentinel 元素；頁首起始時就在黏住的位置，永遠是黏住狀態，偵測意義不大（D7） |
| `SimpleTooltip`／Radix Tooltip                                     | optional peer 與 `TooltipProvider` 依賴（坑 4）                                                |
| popup 以 `absolute` 放在側欄內                                     | 被捲動區裁切（坑 5）                                                                           |
| popup 帶 `role="tooltip"` 並作為 `aria-describedby` 目標           | 隱藏時不存在，參照懸空（坑 6）                                                                 |
| 在 `renderLink` 參數加 `aria-describedby`／事件                    | 下游 renderLink 只解構三個欄位，會被無聲丟掉（坑 7）                                           |
| `BulkActionBar` portal 到 `AdminLayout` 提供的覆蓋層               | 改變 DOM 位置與 Tab 順序；inset 變數方案不動 DOM                                               |
| `BulkActionBar` 以 inline style 定位                               | consumer `className` 無法覆寫（坑 13）                                                         |
| `stickyHeader` 加 `stickyTop` offset prop                          | wrapper 是 scrollport，offset 沒有意義（坑 1）                                                 |
| `'page'` 模式以 `overflow-x: clip` 保留表格寬度                    | 寬表格的右側欄位被裁掉、無法捲到，比溢出到 main 更糟                                           |

## 8. 測試策略

| 對象                          | Project                                                    | 作法                                                                                                                                                                                                                                                                                                                                                                                                       | AC／不變量                      |
| ----------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `useAdminLayout` 與 slot 涵蓋 | `unit`                                                     | 參數化 slot × variant；`renderHook` 在 `AdminLayout` 外                                                                                                                                                                                                                                                                                                                                                    | AC-01 到 AC-03                  |
| 收合狀態                      | `unit`                                                     | 例舉（受控／非受控／hook setter）＋ fast-check：隨機操作序列，對照一個參考狀態機，檢查 I-4 的兩個條件                                                                                                                                                                                                                                                                                                      | AC-04 到 AC-09、AC-11，I-4      |
| 焦點移交                      | `unit`＋`keyboard-browser`                                 | 受控接受／拒絕兩種；拒絕後以 prop 改變，斷言 `document.activeElement` 不變。**凡斷言「點擊或按鍵之後焦點在哪」，一律以真實輸入驅動**（`vitest/browser` 的 `userEvent`，或 CDP `Input.dispatchMouseEvent`／`Input.dispatchKeyEvent`），不得用 `@testing-library/user-event`：後者以 script 派送事件，capture 與 bubble 之間不會跑 microtask，測不到 Verify round-01 FIX-1 那類時序缺陷（O-2）（revision 4） | AC-10，I-5                      |
| 變數量測                      | `style-browser`                                            | 讀 `style.getPropertyValue` 對照 `getComputedStyle` 與 `getBoundingClientRect`；以 `page.setViewportSize` 跨 breakpoint；等側欄 `transitionend`                                                                                                                                                                                                                                                            | AC-12、AC-13、AC-15、AC-16，I-1 |
| 量測不觸發 render             | `style-browser`                                            | 以 `useAdminLayout` consumer 的 render 計數，在 resize 與側欄 transition 期間斷言計數不變（收合那一次除外）                                                                                                                                                                                                                                                                                                | I-3                             |
| 無 RO、SSR                    | `unit`                                                     | 刪除 `globalThis.ResizeObserver`；`renderToString`＋`hydrateRoot`，攔 `console.error`                                                                                                                                                                                                                                                                                                                      | AC-17、AC-18、AC-51，I-2        |
| 型別                          | `unit`（type test）                                        | `expectTypeOf`：alias 可互相指派、`visibleWhen` 參數型別、`stickyHeader` 聯集                                                                                                                                                                                                                                                                                                                              | AC-19、AC-68                    |
| slot                          | `unit`＋`style-browser`                                    | DOM 順序、函式參數紀錄、`innerHTML` 對 base 快照（去 id）；版面測試捲動導覽區                                                                                                                                                                                                                                                                                                                              | AC-20 到 AC-24，I-9             |
| 說明                          | `unit`                                                     | 例舉＋fast-check 產生導覽設定，檢查每個 `aria-describedby` token 可解析、`hidden`、id 唯一、accessible name 不變（以 Testing Library 的 `getByRole(…, { name })`／`toHaveAccessibleDescription` 對照 base）                                                                                                                                                                                                | AC-25 到 AC-28、AC-34，I-6      |
| popup                         | `unit`（fake timers）＋`keyboard-browser`＋`style-browser` | 狀態機逐轉換測試；`:focus-visible` 只能在真瀏覽器驗（Tab vs click）；位置與夾擠在 `style-browser`                                                                                                                                                                                                                                                                                                          | AC-29 到 AC-37，I-7             |
| 不得改變                      | `unit`                                                     | 既有 `AdminLayout.test.tsx`、`Sidebar.test.tsx` 不改即通過；renderLink 參數鍵快照                                                                                                                                                                                                                                                                                                                          | AC-38，I-9                      |
| bundle                        | CI `verify:treeshake`                                      | 快照不變；另加一個 import graph 檢查：`PageHeader`、`Table`、`DataTable`、`BulkActionBar` 的建置模組不含 `AdminLayout` 模組                                                                                                                                                                                                                                                                                | AC-39、AC-71，I-8               |
| sticky 頁首幾何               | `style-browser`                                            | main 內放 3000px 內容；捲動後比較 rect；`classNames.main` 三種；高度改變後 `requestAnimationFrame` 再讀                                                                                                                                                                                                                                                                                                    | AC-41 到 AC-45、AC-47、AC-48    |
| 焦點不被遮住                  | `style-browser`＋`keyboard-browser`                        | `scrollIntoView` 與 Shift+Tab                                                                                                                                                                                                                                                                                                                                                                              | AC-46                           |
| 多個 sticky 頁首、ref、style  | `unit`＋`style-browser`                                    | `warnUsage` spy（每測試前 `__resetWarnings()`）                                                                                                                                                                                                                                                                                                                                                            | AC-49、AC-50                    |
| `BulkActionBar`               | `style-browser`                                            | 量 rect 中心與底部；`AdminLayout` 內外；375px＋bottomNav；佔寬捲軸情境由 CDP project 守門（3.4）（revision 4）                                                                                                                                                                                                                                                                                             | AC-53 到 AC-57                  |
| `Table`／`DataTable` `'page'` | `unit`＋`style-browser`                                    | computed overflow、thead `top`；在 `AdminLayout`＋sticky 頁首中捲動比較 rect；警告 spy；布林模式對 base 快照                                                                                                                                                                                                                                                                                               | AC-60 到 AC-67、AC-69，I-9      |
| 層級                          | `style-browser`                                            | `elementFromPoint` 於重疊點                                                                                                                                                                                                                                                                                                                                                                                | AC-47，I-10                     |
| 文件、story                   | `storybook`、`unit`                                        | story play；`a11y-overrides.test.ts`；`api-surface.test.ts`；`registry.test.ts`；`focus-source.test.ts`                                                                                                                                                                                                                                                                                                    | AC-70 到 AC-78                  |

**突變建議**（給 Verify）：把 `request` 的「相同值不呼叫 callback」拿掉（AC-09 應失敗）；刪除拒絕時清除 `pendingFocus` 的 effect（AC-10）；把 `--arkite-sticky-top` 改寫在頁首自己身上（AC-45）；拿掉 `scroll-padding-top`（AC-46）；popup 移除 `aria-hidden`（AC-29）；把說明元素改成兄弟位置（AC-23 的間距或 `innerHTML` 快照）；`BulkActionBar` 改回 `left-1/2`（AC-53）；`'page'` 時保留 `overflow-auto`（AC-60、AC-61）。

## 9. 風險

見 Proposal 第 6 節（R1 到 R10）。Design 層新增：

- **R11 tailwind-merge 對讀變數的 arbitrary class 的分組**：`-mt-[var(…)]` 與 consumer 的 `mt-0`、`bottom-[calc(…)]` 與 `bottom-20` 必須被認成同一群組，consumer 才會勝出。實作時以單元測試鎖住 `cn()` 的輸出（AC-50、AC-57）；若 tailwind-merge 不認，改用 `@utility` 定義具名 utility 並在 `cn` 的設定中註冊，回 Design 修訂。
- **R12 `[table[data-sticky-header=page]_&]` 的具體度**（revision 3 結論）：只寫 `[table[data-sticky-header=page]_&]` 時，與布林模式的 `[table[data-sticky-header]_&]:top-0` 具體度相同（各一個 attribute selector），輸出順序不保證 `'page'` 勝出。Build C-S5（`feat/c-s5` @`d9e28bc`）改用重複 attribute 的 `[table[data-sticky-header][data-sticky-header=page]_&]:top-[…]`，多一個 attribute selector，具體度較高；以 `style-browser` 斷言 computed `top`（AC-60）鎖住。
- **R14 量測在隱藏捲軸的 CI 中看不到捲軸寬度**（revision 4）：見 3.4；以 CDP project 守門。
- **R13 sticky 範圍以捲動容器 padding 內縮**（revision 3）：Proposal 坑 15。所有「黏在 main 某個位置」的 `top` 都要扣掉 `--arkite-main-padding-top`；`scroll-padding-top` 則不用扣。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                                  | 受影響下游 |
| -------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                                                                                                                                                                                                                                                  | —          |
| 2        | 2026-12-09 | 依 Proposal revision 2：3.9 新增 `wrapperProps` 焦點屬性規則（AC-69）、Failure semantics 一列、測試策略涵蓋 AC-69                                                                                                                                                                                                                                                                                                                                     | Plan       |
| 3        | 2026-12-09 | 契約修正（產品行為不變）：sticky 範圍以捲動容器 padding 內縮。3.5 頁首 `top` 改為 `calc(-1 * var(--arkite-main-padding-top, 0px))` 並寫明 H、`scroll-padding-top`、頁首下方元素 `top` 的關係與實測值；3.9 thead `top` 改為 `calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))`、選擇器重複 attribute、更正 `data-sticky-header` 在 `true` 時為 `"true"`；5 的 MIGRATION 範例；R12 結論、新增 R13                              | Plan       |
| 4        | 2026-12-09 | Verify round-01 回修：3.3、3.4 的 inset 改為 main 可視區邊緣（left `rect.left + main.clientLeft`、right `document.documentElement.clientWidth − (rect.left + main.clientLeft + main.clientWidth)`），記錄 CI 隱藏捲軸的盲點與 CDP 守門（FIX-2）；3.7 收合提示涵蓋內建 footer 動作（O-3）；測試策略規定焦點斷言用真實輸入（O-2）；新增 R14。FIX-1 為 Build 缺陷（真實輸入下 capture 與 bubble 之間的 microtask 清掉 `pendingFocus`），契約不變，僅記錄 | Plan       |
