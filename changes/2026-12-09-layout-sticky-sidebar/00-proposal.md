# 00 Proposal：AdminLayout 版面契約（#23、#24）

revision: 2

來源：公開 issue foson-co/arkite-ui#23（`PageHeader` 沒有 sticky 模式，也拿不到 `AdminLayout` 的捲動容器與間距）、#24（側欄品牌與導覽之間沒有 slot；導覽項沒有說明）。稽核時發現同一版面的相關缺口（側欄收合狀態無法受控、main 區讀不到收合狀態、`BulkActionBar` 不避開側欄與 `bottomNav`、表格 sticky 表頭無法黏在頁首下方、收合側欄的標籤沒有視覺提示），一併列入並各附證據；每一項都有閘門 A 可以切掉的獨立決策。base：`335d9b8`（第一批無障礙修正 `changes/2026-12-09-a11y-naming-click/`，含 `SidebarIdContext` 與收合焦點移交）。

#24 的追問（2026-12-09 05:19 UTC）已於 06:15 UTC 得到回覆：不需要 mobile drawer，`sidebarHeader` 涵蓋 classic 與 rail 即可；說明一律走 `aria-describedby`，視覺提示偏好內建輕量 popup，render prop 可作為自訂樣式的逃生口（2.6、D1、D4、Q7）。

## 1. 需求理解

### 1.1 使用情境

- **#23 頁首黏頂**：清單頁與詳情頁的 `PageHeader`（標題、動作鈕，常常下面還有一列 tabs）在內容捲動時要留在 main 區頂端，使用者捲到第 200 列時仍看得到「新增」「匯出」與目前在哪個 tab。下游現在用約 100 行 DOM 量測做：`closest('main')` 找捲動容器、`ResizeObserver` 加 `IntersectionObserver` 觀察、把 main 的 padding 寫死成 `-mx-6 -mt-6`、`-top-9` 對齊，再把量到的高度寫進 CSS 變數給側邊的 rail 用。`AdminLayout` 改一次 padding 就壞。
- **#24 側欄 slot**：後台選單項目多，使用者要在品牌下方放一個「篩選選單」輸入框。下游現在用 `classNames.sidebar` 找到 `<aside>`，再 `querySelector` 加 `insertBefore` 把元件塞進去。同一個 slot 也能放 `TenantSwitcher`（目前只能放在 `navbarLeft`）。
- **#24 導覽項說明**：每個選單項目要有一句說明（例如「門市：管理門市資料與營業時間」），以提示呈現，側欄收合時也要讀得到。下游現在在 `renderLink` 回傳的連結外面包 `SimpleTooltip`。
- **側欄收合狀態（稽核）**：使用者收合側欄後重新整理，側欄又展開了：`AdminLayout` 寫死 `defaultCollapsed={false}`，consumer 無法存回偏好。頁面內的元件（例如全螢幕編輯模式要收起側欄）也拿不到、改不了收合狀態：`useSidebar()` 只在 `<aside>` 子樹內有效，main 區呼叫會 throw。
- **批次操作列（稽核）**：在清單頁勾選幾列，`BulkActionBar` 出現在**整個視窗**的正中間，不是內容區正中間，側欄展開時看起來偏右。手機版用 `bottomNav` 時，操作列直接疊在底部導覽列上，把中間的導覽按鈕蓋住。
- **表格表頭（稽核）**：頁首黏住之後，長表格的欄名列往上捲就被頁首蓋掉，使用者看不到欄名。

### 1.2 為什麼有價值

`AdminLayout` 是 ark-crm 三個後台、ark-museum、ark-finance、`arkite-admin-starter` 共用的外殼（2.7）。上面三個下游 workaround 都依賴內部 DOM 結構與寫死的間距，元件庫任何 markup 調整都會讓它們無聲壞掉，這正是 `DESIGN.md` 的 `classNames` 說明要避免的寫法。把能力做進元件庫，下游可以刪掉 workaround，之後的 `AdminLayout` 調整也不會再弄壞它們。

無障礙面：收合側欄的導覽項目目前只剩圖示，視覺使用者看不到名稱（標籤是 `sr-only`）；rail 的標籤被截斷也沒有完整名稱可看。黏住的頁首若不處理，鍵盤使用者 Shift+Tab 回到上方元素時，焦點會落在頁首後面看不到（WCAG 2.2 的 2.4.11 Focus Not Obscured）。導覽說明若只做成滑鼠提示，螢幕閱讀器與鍵盤使用者讀不到。這些都在本 change 的 AC 內。

### 1.3 期望結果

- `PageHeader` 有 `sticky` 模式，連同下方的 tabs 列一起黏在 main 區頂端；它的高度以 CSS 變數公開，其他 sticky 元素（側邊 rail、表格表頭）可以接在下面。
- `AdminLayout` 公開 main 捲動容器（`useAdminLayout().mainRef`）與實際 padding（CSS 變數），consumer 不必查 DOM、不必寫死間距。
- `AdminLayout` 有 `sidebarHeader` slot（classic 與 rail），導覽項有 `description`，以無障礙的提示呈現；收合側欄與 rail 的項目在 hover／鍵盤焦點時顯示標籤提示。
- 側欄收合可以受控，main 區也讀得到、改得了。
- `BulkActionBar` 在 `AdminLayout` 內以 main 區置中，並停在 `bottomNav` 上方。
- `Table`／`DataTable` 的表頭可以黏在 sticky 頁首正下方。

## 2. 現況與落差

### 2.1 `AdminLayout` 的 main 區與狀態

| 現況                                                                                                                                                                                                                                  | 證據                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| main 是 `<main className="flex-1 overflow-auto p-6">`（有 `bottomNav` 時加 `max-md:pb-24`，可被 `classNames.main` 覆寫）。沒有 ref、沒有 context、沒有 CSS 變數；padding 只存在於 class 字串                                          | `src/components/admin-layout/AdminLayout.tsx`，`AdminLayout` return 內的 `<main>`                     |
| main 是唯一的捲動容器：外層欄是 `flex flex-1 flex-col overflow-hidden`，根元素 `flex h-screen`。navbar 與 `subNav` 在 main 外面，所以頁面內的 sticky 元素黏的是 main                                                                  | 同上，根 `<div>` 與「Main Content」欄                                                                 |
| 沒有 `useAdminLayout` 或任何 `AdminLayout` 的 React context。`AdminLayoutContext` 是 **plain object 型別**（`{ currentPath, hasPermission }`），只用於 `AdminNavGroup.visibleWhen` 的參數                                             | 同檔 `AdminLayoutContext`、`AdminNavGroup.visibleWhen`；`api-report.txt` 的 `type AdminLayoutContext` |
| classic 側欄是非受控：`<Sidebar collapsible defaultCollapsed={false}>`，`AdminLayoutProps` 沒有 `sidebarCollapsed`／`defaultSidebarCollapsed`／`onSidebarCollapsedChange`。`Sidebar` 本身支援受控（`collapsed`／`onCollapsedChange`） | 同檔 `<Sidebar …>`；`src/components/sidebar/Sidebar.tsx`，`SidebarProps`                              |
| 收合狀態在 `Sidebar` 內的 `SidebarContext`，只包住 `<aside>`；`useSidebar()` 在 context 外 throw（`'useSidebar must be used within a Sidebar'`）。main 區（children）不在這個 context 內                                              | `Sidebar.tsx`，`useSidebar`、`Sidebar` 的 Provider 位置                                               |
| 第一批的焦點移交：`SidebarBrand` 以 `pendingFocus` ref 記住「按下的鈕有焦點」，在 `collapsed` 改變的 effect 裡移交焦點。受控時若 consumer 不接受改變，`pendingFocus` 會一直留著，下一次別處觸發的收合會意外搬動焦點                   | `AdminLayout.tsx`，`SidebarBrand` 的 `pendingFocus`、`useEffect([collapsed])`                         |
| 元件庫目前**沒有任何元件在 runtime 寫 CSS 變數**；`--arkite-*` 前綴已被 `src/styles/index.css` 的 `--arkite-ink` 用作「不是 token，不要設定」的內部屬性                                                                               | `src/styles/index.css` 中 `--arkite-ink` 的註解；`src/components` 內無 `style.setProperty`            |

### 2.2 `PageHeader`

| 現況                                                                                                                                                              | 證據                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `PageHeader` 根元素是 `<div className="space-y-1">`，沒有 sticky、背景、z-index。`children` 渲染在標題列之後、同一個根元素內，所以 tabs 列可以放在 `children`     | `src/components/page-header/PageHeader.tsx`，`PageHeader`                                                                         |
| 要黏在 main 頂端又跟頁面內容對齊，必須知道 main 的 padding（負 margin 拉到 main 邊緣、再補回 padding），這正是下游寫死 `-mx-6 -mt-6` 的原因                       | #23 issue 內文                                                                                                                    |
| 層級：`Table` sticky 表頭 `z-10`；`DataTable` 欄位／篩選選單 `z-20`；`Navbar` sticky 與 `bottomNav` `z-40`；`BulkActionBar`、對話框 `z-50`。z-30 目前沒有元件使用 | `Table.tsx` `TableHeader`；`DataTable.tsx` 選單 `absolute … z-20`；`Navbar.tsx`；`AdminLayout.tsx` bottomNav；`BulkActionBar.tsx` |

### 2.3 側欄 slot、導覽項說明與提示

| 現況                                                                                                                                                                                                                                                          | 證據                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| classic：`<aside>` 內依序是 `SidebarBrand`（`SidebarHeader`，h-14）、`SidebarContent`（`flex-1 overflow-auto`）、`SidebarFooter`。rail：品牌 `div`（h-14）、導覽捲動區（`flex-1 overflow-x-hidden overflow-y-auto`）、footer。兩者都沒有品牌與導覽之間的 slot | `AdminLayout.tsx`，`SidebarBrand` 與 rail 分支                                                                                            |
| `AdminNavItem` 沒有 `description`；`AdminNavGroup` 也沒有                                                                                                                                                                                                     | 同檔 `AdminNavItem`、`AdminNavGroup`                                                                                                      |
| classic 收合時，項目標籤以 `sr-only` 保留（是名稱來源），**沒有任何視覺提示**；只看得到圖示，沒有圖示的項目（例如預設的登出）什麼都看不到                                                                                                                     | `src/components/sidebar/sidebar-item-parts.tsx`，`SidebarItemContent`；`AdminLayout.tsx` `SidebarFooter` 的登出 `SidebarItem` 沒有 `icon` |
| rail 標籤是 `w-full truncate text-xs`，在 72px 寬內，中文四字以上常被截斷，沒有提示可看完整名稱                                                                                                                                                               | `AdminLayout.tsx` rail 分支的 `itemContent`                                                                                               |
| `renderLink` 的參數只有 `{ href, children, className, active }`；下游的 renderLink 都只解構這幾個欄位（2.7）。`aria-current` 是用 `withAriaCurrent` 以 `cloneElement` 加在回傳元素上                                                                          | 同檔 `AdminLayoutProps.renderLink`、`withAriaCurrent`                                                                                     |
| `SimpleTooltip` 依賴 optional peer `@radix-ui/react-tooltip`，而且需要 consumer 在上層掛 `TooltipProvider`（它自己不含）。`AdminLayout` 目前不拉任何 optional peer，`bundle-isolation.txt` 沒有它的行，CI（`scripts/verify-tree-shaking.mjs`）守住這件事      | `src/components/tooltip/Tooltip.tsx` `SimpleTooltip`；`bundle-isolation.txt`；`DESIGN.md`「Imports and load budget」                      |
| 側欄的兩個捲動區（classic `SidebarContent` 的 `overflow-auto`、rail 的 `overflow-x-hidden`）會裁掉任何以 `absolute` 定位、超出側欄寬度的提示                                                                                                                  | 同上兩處 className                                                                                                                        |

### 2.4 `BulkActionBar`、`Table`／`DataTable`、`Navbar`、`Tabs`

| 現況                                                                                                                                                                                                                                      | 證據                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `BulkActionBar` 是 `fixed bottom-6 left-1/2 z-50 -translate-x-1/2`：以 viewport 置中、距底 24px，不知道側欄寬度與 `bottomNav`。`bottomNav` 是 `fixed bottom-0 z-40`，手機上操作列（z-50）疊在它上面                                       | `src/components/bulk-action-bar/BulkActionBar.tsx`；`AdminLayout.tsx` bottomNav `<nav>`                           |
| `Table` 的捲動 wrapper **永遠**有 overflow：非 ScrollFade 時 `overflow-auto`，ScrollFade 時 `overflow-x-auto`（y 軸隨之計算為 auto）。所以 wrapper 永遠是 thead 最近的 scrollport，`stickyHeader` 只能黏在 wrapper 內，不可能黏在 main 上 | `src/components/table/Table.tsx`，`Table` 的 `scrollClass` 與 return；`src/components/scroll-fade/ScrollFade.tsx` |
| thead 的 sticky 是 `[table[data-sticky-header]_&]:sticky … top-0 z-10`，`top` 寫死 0                                                                                                                                                      | `Table.tsx`，`TableHeader`                                                                                        |
| `DataTable` 把 `stickyHeader`、`maxHeight`、`fillHeight` 原樣傳給 `Table`，`stickyHeader` 時 `wrapperProps={{ 'data-testid': 'sticky-scroll-container' }}`                                                                                | `src/components/data-table/DataTable.tsx`，`<Table …>` 呼叫                                                       |
| `Navbar` 的 `sticky` 在 `AdminLayout` 內沒有作用，但也**不需要**：navbar 在 main 外面，main 才是捲動容器，navbar 本來就不會捲走                                                                                                           | `src/components/navbar/Navbar.tsx` `sticky && 'sticky top-0 z-40'`；`AdminLayout.tsx` 欄結構                      |
| `TabsTrigger` 沒有 `badge` prop（`children` 可以放 `Badge`），也沒有 `href`／`renderLink`（沒有「路由 tabs」）                                                                                                                            | `src/components/tabs/Tabs.tsx`，`TabsTriggerProps`                                                                |

### 2.5 測試為什麼沒抓到

`AdminLayout.test.tsx`、`PageHeader.test.tsx`、`BulkActionBar.test.tsx` 都在 jsdom 的 `unit` project，沒有版面：sticky、捲動、`fixed` 定位、元素是否互相遮住，jsdom 都算不出來。repo 已有 `style-browser`、`keyboard-browser` 兩個 Playwright project（例如 `DataTable.style.test.tsx`），本 change 的版面類 AC 都放在那裡驗。

### 2.6 #24 留言狀態

2026-12-09 05:19 UTC 在 #24 問了兩點：(1)「mobile drawer」是 consumer 自己的 drawer，還是要 `AdminLayout` 提供；(2) `description` 以 `aria-describedby` 必給，視覺提示用 render prop 或內建輕量 popup、不用 `SimpleTooltip`，可不可以。06:15 UTC 回報者回覆：(1) 原文用詞不精確，他們沒有自己的 drawer、也不需要 `AdminLayout` 提供，classic 與 rail 的 `sidebarHeader` 就涵蓋他們的情境，**不需要另開 issue**；(2) 同意說明一律以 `aria-describedby` 提供，視覺提示**偏好內建輕量 hover／focus popup**（讓 `AdminLayout` 不依賴 Radix peer，且同一機制給收合側欄的標籤提示正是他們需要的），render prop 也可接受，作為自訂樣式的逃生口。本 change 據此定案 D1、D4；render prop 是否一併提供列為 Q7。

### 2.7 本機 consumer 盤點

以 `grep` 搜尋本機 checkout（排除 `node_modules`、`.claude/worktrees`、`dist`）：

| 項目                                   | 結果                                                                                                                                                                                                                                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AdminLayout` 使用點                   | ark-crm `platform-admin`（`PlatformLayout`、`CompanyViewLayout`）、`company-admin`（`CompanyLayout`）、ark-museum `AppShell`、ark-finance `AppLayout`（rail＋`hideSidebar="mobile"`＋`bottomNav`）、`arkite-admin-starter` `app/shell.tsx`（`hideSidebar="mobile"`＋`bottomNav`、`TenantSwitcher` 在 `navbarLeft`） |
| `renderLink` 寫法                      | 五處都是 `({ href, children, className }) => <Link …>`，不讀其他欄位（新增 renderLink 參數會被無聲丟掉，見坑 7）                                                                                                                                                                                                    |
| `classNames.main`                      | 0 處                                                                                                                                                                                                                                                                                                                |
| `AdminLayoutContext` 型別名稱          | 0 處 import；ark-finance `nav-config.tsx` 以推論型別使用 `visibleWhen: (ctx) => …`                                                                                                                                                                                                                                  |
| `BulkActionBar`                        | ark-finance `AdminDataSources.tsx`（rail＋bottomNav 的 app，手機上會疊住）                                                                                                                                                                                                                                          |
| `SimpleTooltip`                        | ark-crm 3 個頁面、ark-finance 多處；ark-finance `main.tsx` 註解記錄：沒掛 `TooltipProvider` 時 `SimpleTooltip` 直接讓畫面白掉，曾有頁面因此壞掉沒人發現                                                                                                                                                             |
| `stickyHeader`                         | ark-finance 十餘處，全部搭配 `maxHeight`（內層捲動），不受 D15 影響                                                                                                                                                                                                                                                 |
| #23／#24 描述的 DOM 量測與 portal 寫法 | 本機沒有找到；issue 回報者是外部使用者                                                                                                                                                                                                                                                                              |

### 2.8 naive 假設會踩的坑

1. **「給 `stickyHeader` 加一個 `top` offset 就能黏在頁首下面」**：不行。`Table` 的 wrapper 永遠有 overflow，是 thead 最近的 scrollport；thead 黏在 wrapper 內，main 捲動時 wrapper 整個跟著捲走，offset 沒有意義。要黏在 main 上，wrapper 必須**不是**捲動容器（D15），而這代表表格不能自己橫向捲動。
2. **「把 main 的 padding 改成由 CSS 變數驅動，再公開那個變數」**：consumer 用 `classNames.main="p-0"` 或 `"px-4"` 覆寫時，class 改了 padding、變數沒改，兩者不一致，頁首就對不齊；要 consumer 改變數又得寫 arbitrary property，違反 `DESIGN.md` hard rule 4。改成**量測** main 的 computed padding 再寫入變數（D9），class 怎麼覆寫都準。
3. **「`Navbar sticky` 在 AdminLayout 裡壞了」**：navbar 在捲動容器外面，本來就不會捲走，不要「修」（D17）。
4. **「在導覽項外面包 `SimpleTooltip`」**：會讓 `AdminLayout` 拉進 optional peer（`bundle-isolation.txt` 多一行，CI 擋下），而且 consumer 沒掛 `TooltipProvider` 時整個外殼 throw、全站白畫面（2.7 ark-finance 的前例）。
5. **「提示用 `absolute` 定位在項目右邊」**：會被 `SidebarContent` 的 `overflow-auto`、rail 的 `overflow-x-hidden` 裁掉。必須 portal 到 `document.body`，以 `fixed` 座標定位（Design 3.5）。
6. **「提示元素 `role="tooltip"`，項目 `aria-describedby` 指向它」**：提示只在顯示時存在，隱藏時參照懸空、說明消失。說明必須由一個永遠在 DOM 裡的隱藏元素提供，視覺 popup 設 `aria-hidden`（D4）。
7. **「在 `renderLink` 的參數加 `aria-describedby`」**：五個下游 renderLink 都只解構 `href`／`children`／`className`，新欄位會被無聲丟掉。要沿用 `withAriaCurrent` 的作法，以 `cloneElement` 加在回傳元素上（D6）。
8. **「頁面裡用 `useSidebar()` 讀收合狀態」**：main 區不在 `SidebarContext` 內，會 throw。收合狀態要提升到 `AdminLayout`，經新的 context 給整個外殼（D11、D12）。
9. **「受控收合直接把 prop 接到 `Sidebar`」**：第一批的 `pendingFocus` 在 consumer 拒絕改變時不會清掉，之後一次無關的收合會把焦點搬走（AC-10）。
10. **「頁首黏住就好」**：黏住的頁首會蓋住鍵盤焦點（Shift+Tab 回到上方時，被聚焦的元素捲到頁首後面）。main 需要 `scroll-padding-top` 等於頁首高度（D10、AC-46）。
11. **「把高度變數寫在 `PageHeader` 自己身上」**：側邊 rail 與表格是頁首的兄弟或更遠的元素，讀不到頁首自己的變數。要寫在共同祖先 `<main>` 上（D10）。
12. **「tabs 列包在 `Tabs` 裡，`PageHeader` 放在 `Tabs` 外」**：`TabsList` 必須在 `Tabs` 根元素內，所以 `Tabs` 根要包住 `PageHeader`；sticky 元素只在**父元素**的範圍內黏住，`Tabs` 根的高度必須涵蓋整頁內容，否則捲過父元素底部就脫離。consumer 若把 `PageHeader` 包在一個矮的 `div` 或 `overflow-hidden` 的 `Card` 裡，sticky 無聲失效（D8，`DESIGN.md` 規則）。
13. **「`BulkActionBar` 改用 inline style 算位置」**：inline style 會蓋過 consumer 現在以 `className`（例如 `bottom-20`）做的覆寫。位置要用 class（D14）。
14. **「`sidebarHeader` 給一個 `ReactNode` 就夠」**：classic 收合 64px、rail 72px，放不下篩選輸入框或 `TenantSwitcher`。slot 要能依收合狀態與 variant 換內容（D2）。

## 3. 範圍決策（閘門 A 要拍板的）

| #   | 決策點                                                   | 建議                                                                                                                                                                                                                                                                                                                                       | 理由／其他選項                                                                                                                                                                                                                              |
| --- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | #24 的「mobile drawer」                                  | **不做，也不另開 issue。`sidebarHeader` 涵蓋 classic 與 rail**                                                                                                                                                                                                                                                                             | `AdminLayout` 目前沒有 drawer（只有 `hideSidebar="mobile"`＋`bottomNav`），做一個是新功能（焦點陷阱、開關鈕、路由後關閉），超出 #24 的 slot 範圍。#24 回報者已確認不需要（2.6）                                                             |
| D2  | `sidebarHeader` 的形狀與位置                             | **`ReactNode \| ((state: { collapsed: boolean; variant: 'classic' \| 'rail' }) => ReactNode)`。放在品牌區與導覽捲動區之間、不在捲動區內；外包一個 slot 容器 `div`，`classNames.sidebarHeader` 合併到它；內容為 `null`／`undefined`／`false` 時不渲染容器**                                                                                 | 坑 14；render function 符合 `DESIGN.md`「slots and render-props over configuration flags」。不放進捲動區，篩選框才不會捲走。否決：收合時自動隱藏（consumer 可能要在收合時放一個圖示鈕）                                                     |
| D3  | `description` 的型別與位置                               | **`AdminNavItem.description?: string`（classic 使用）；`AdminNavGroup.description?: string`（rail 使用，classic 忽略）**                                                                                                                                                                                                                   | rail 只渲染群組，沒有群組說明 rail 就用不到這個功能。用 `string` 不用 `ReactNode`：提示內不得有互動內容，說明也要能當純文字讀                                                                                                               |
| D4  | 提示的機制                                               | **內建輕量 popup（內部元件，不匯出、不用 Radix、不新增 peer）。說明以永遠在 DOM 的 `hidden` 元素提供，項目 `aria-describedby` 指向它；視覺 popup portal 到 `document.body`、`aria-hidden="true"`**                                                                                                                                         | #24 回報者明確偏好此方案（2.6）。坑 4 到 6。render prop（`renderNavTooltip`）讓每個 consumer 自己做一次無障礙提示，而且收合標籤提示也要 consumer 做；可在之後需要時再加。`SimpleTooltip` 被坑 4 否決                                        |
| D5  | 提示何時出現                                             | **classic 展開：只有有 `description` 的項目。classic 收合：所有非 disabled 項目（標籤，接說明）。rail：所有群組項目（標籤，接群組說明）。觸發：滑鼠 hover 300ms、鍵盤焦點（`:focus-visible`）立即；Escape 關閉；滑鼠可移到 popup 上；離開 100ms 後關閉；觸控不觸發**                                                                       | 滿足 WCAG 1.4.13（可關閉、可 hover、持續顯示）。rail 一律顯示：72px 內截斷很常見，偵測是否截斷要量 DOM，收益不值得                                                                                                                          |
| D6  | `renderLink` 項目的說明怎麼掛                            | **以 `cloneElement` 在 renderLink 回傳的單一元素上加 `aria-describedby`（consumer 自己的值在前、去重，沿用 `src/utils/field-a11y.ts` 的 `mergeDescribedBy`）；回傳 Fragment／字串／陣列／null 時原樣渲染並發一次 dev 警告。hover／focus 事件掛在 AdminLayout 已有的外包 `div` 上（React 的 focus 事件會冒泡）**                            | 坑 7，與 `withAriaCurrent` 同一套規則。React Router 與 Next.js 的 `Link` 都會把 `aria-*` 傳到 `<a>`                                                                                                                                         |
| D7  | `PageHeader sticky` 黏什麼、長什麼樣                     | **整個 `PageHeader`（含 breadcrumb、description、children 的 tabs 列）黏在捲動容器頂端（`top: 0`）。在 `AdminLayout` 內以負 margin 延伸到 main 邊緣、再以同值 padding 補回，靜止時標題位置與非 sticky 相同。sticky 時加 `bg-background`、`z-30`、底部 1px 框線與 `pb-4`（常駐，不偵測是否已黏住）**                                        | z-30 在表格表頭（10）與選單（20）之上、navbar／bottomNav（40）與對話框（50）之下。常駐框線不需要 IntersectionObserver，行為可預測。否決：只黏標題列（breadcrumb、description 捲走）要把 header 拆成兩段 DOM；「黏住後才出現陰影」可日後再加 |
| D8  | tabs 列怎麼放                                            | **沿用 `children`，不新增 slot。文件與 story 示範 `Tabs` 根包住 `PageHeader sticky`（`TabsList` 在 children）與 `TabsContent`**                                                                                                                                                                                                            | 現在就能組出來，不需新 API；坑 12 寫進 `DESIGN.md`                                                                                                                                                                                          |
| D9  | main 的 padding 怎麼公開                                 | **`AdminLayout` 以 `ResizeObserver` 觀察 `<main>`，把 computed padding 寫成 `<main>` 上的 `--arkite-main-padding-top`／`-right`／`-bottom`／`-left`（px）。`p-6` class 與 `classNames.main` 的行為不變，不新增 `mainPadding` prop**                                                                                                        | 坑 2。padding 改變會改變 content box 尺寸，`ResizeObserver` 會觸發，涵蓋 breakpoint 與 `classNames.main` 覆寫。否決：變數驅動 padding＋`mainPadding` prop（`classNames.main` 覆寫會失準）                                                   |
| D10 | 頁首高度怎麼公開                                         | **sticky `PageHeader` 經內部 context 向 `AdminLayout` 註冊，量自己的 border-box 高度，由 `AdminLayout` 寫成 `<main>` 上的 `--arkite-sticky-top`（px）；沒有 sticky 頁首時不設定。`<main>` 加 `scroll-padding-top: var(--arkite-sticky-top, 0px)`。每個 `AdminLayout` 只支援一個 sticky 頁首，第二個發 dev 警告。`AdminLayout` 外不寫變數** | 坑 10、11。寫在 consumer 擁有的父元素上太侵入；`AdminLayout` 外的 sticky 仍正常運作，只是沒有變數                                                                                                                                           |
| D11 | `useAdminLayout()`                                       | **公開 hook，回傳 `AdminLayoutState \| null`：`{ mainRef: RefObject<HTMLElement \| null>; sidebarCollapsed: boolean; setSidebarCollapsed: (collapsed: boolean) => void }`。`AdminLayout` 外回傳 `null`、不 throw**                                                                                                                         | 坑 8。回傳 `null` 讓可選擇性搭配外殼的元件（例如通用的側邊 rail）不必包 try/catch。否決：`useSidebar` 式 throw；`mainRef` prop（只有 `AdminLayout` 的擁有者拿得到，頁面拿不到）                                                             |
| D12 | 受控收合                                                 | **`AdminLayoutProps` 新增 `sidebarCollapsed`、`defaultSidebarCollapsed`（預設 `false`）、`onSidebarCollapsedChange`，依 `DESIGN.md` 的 `x`／`onXChange`／`defaultX` 慣例。狀態提升到 `AdminLayout`，以受控方式傳給 `Sidebar`。callback 只在請求值與目前值不同時呼叫。焦點移交只發生在「按下的那一次」且狀態真的改變時**                    | 坑 9。rail 不使用收合狀態（寬度固定），狀態仍保留，切回 classic 時沿用                                                                                                                                                                      |
| D13 | `AdminLayoutContext` 型別名稱                            | **改名 `AdminNavVisibilityContext`；`AdminLayoutContext` 留作 `@deprecated` type alias，v1.0 移除。新 hook 的回傳型別叫 `AdminLayoutState`**                                                                                                                                                                                               | 有了 `useAdminLayout()` 之後，名叫「AdminLayoutContext」的 plain object 型別很容易被誤認為 hook 的回傳值。本機 0 處 import 這個名稱，alias 讓外部使用者不中斷。其他選項：不改名                                                             |
| D14 | `BulkActionBar` 在 `AdminLayout` 內的位置                | **納入。`AdminLayout` 量 main 的左右邊緣與可見 `bottomNav` 高度，寫成根元素上的 `--arkite-layout-inset-left`／`-right`／`-bottom`；`BulkActionBar` 改以 class 定位：`left`／`right` 取這兩個變數（後備 0）、`w-max mx-auto` 置中、`bottom` 為 `inset-bottom + 1.5rem`。`AdminLayout` 外變數不存在，位置與現在相同**                        | 2.1 稽核發現；ark-finance 的 rail＋bottomNav 頁面會疊住。坑 13：用 class 讓 consumer `className` 照樣能覆寫。其他選項：延後另開 issue                                                                                                       |
| D15 | 表格表頭黏在 sticky 頁首下方                             | **納入。`Table`／`DataTable` 的 `stickyHeader` 型別擴為 `boolean \| 'page'`。`'page'`：wrapper 不設 overflow（不是捲動容器）、不包 ScrollFade、不套 `maxHeight`／`fillHeight`，thead `top: var(--arkite-sticky-top, 0px)`。與 `maxHeight`／`fillHeight`、`minWidth`／`pinned` 同時使用時各發一次 dev 警告**                                | 坑 1。橫向捲動與黏在外層捲動容器在 CSS 上互斥，寬表格仍應用 `maxHeight` 內層捲動。`true` 的行為完全不變。與 change B 同改 `DataTable.tsx`（02-plan 檔案重疊）。其他選項：延後                                                               |
| D16 | runtime CSS 變數的命名與語意                             | **一律 `--arkite-` 前綴、值為 px、由元件庫寫入、consumer 只讀不寫；提供者不存在時變數不設定，consumer 以 `var(--x, 0px)` 取後備。`DESIGN.md` 新增「Layout variables」一節列出全部 8 個**                                                                                                                                                   | 與既有 `--arkite-ink`「不是 token、不要設定」的語意一致，也和主題 token（無前綴）區分                                                                                                                                                       |
| D17 | `Navbar sticky` 在 `AdminLayout` 內                      | **不改**                                                                                                                                                                                                                                                                                                                                   | 坑 3                                                                                                                                                                                                                                        |
| D18 | `TabsTrigger` 的 `badge`、路由 tabs                      | **延後，不在本 change**                                                                                                                                                                                                                                                                                                                    | 兩個 issue 都沒提；`children` 已可放 `Badge`。切換頁面的「tabs」在語意上是導覽（連結＋`aria-current`），不是 `tablist`，應另設計                                                                                                            |
| D19 | 單獨使用的 `Sidebar`／`SidebarItem` 要不要也有說明與提示 | **不要。說明與提示只在 `AdminLayout` 內部實作，`SidebarItem` 公開型別不變**                                                                                                                                                                                                                                                                | 沒有需求證據；單獨組 `Sidebar` 的 consumer 可自行組合 `Tooltip`。之後若要，再把內部元件提升為公開                                                                                                                                           |
| D20 | 版本與 release                                           | **`minor` changeset，`MIGRATION.md` 加一節（可移除的 workaround、型別改名）。本 change 不建 `05-release.md`，發版與其他 change 合併成一次 release，另有紀錄**                                                                                                                                                                              | 新增公開 API、無破壞性變更，依 0.x 慣例走 minor                                                                                                                                                                                             |

### 3.1 明確不在本 change（non-goals）

- `AdminLayout` 內建手機 drawer（D1；#24 回報者確認不需要，不另開 issue）。
- 單獨使用的 `Sidebar`／`SidebarItem` 的說明與提示（D19）。
- 導覽提示的 render prop（Q7；#24 回報者表示可有可無）。
- `TabsTrigger` 的 `badge`、路由 tabs（D18）。
- `Navbar` 的 sticky 行為（D17）。
- 頁首「黏住後才出現陰影」、黏住時縮小（compact）模式（D7）。
- `Table`／`DataTable` 在 `'page'` 模式下的橫向捲動（D15，CSS 上不可能同時成立）。
- `ToastContainer` 避開側欄與 `bottomNav`（同類問題，沒有回報，之後可用同一組 `--arkite-layout-inset-*` 處理）。
- classic 收合時，沒有 `icon` 的項目（例如預設登出）看不到任何東西：收合提示會讓它在 hover／focus 時可辨識，但「靜止時看不到」本身另開 issue 或併入 change D。
- 修改 recipes（`src/stories/recipes/`、`registry.json`）：例如把 `TenantAdminShell` 的 `TenantSwitcher` 移到 `sidebarHeader`。recipe 是 consumer 會照抄的組合，等本 change 發版且 change D 修完 `TenantSwitcher` 再更新。
- **change B**（#22 後半、#25）：`DataTable` 受控展開、`expandOnRowClick`、`wrapperProps` 相關擴充、`Steps` 狀態、`CollapsibleSection` 的 `keepMounted`／標題層級。
- **change D**：`Alert`、`Toast`、`CommandPalette`、`DatePicker`、`TenantSwitcher` 的無障礙缺陷。
- 清掉 consumer repo 的 workaround（屬 consumer 工作；changeset 與 `MIGRATION.md` 註明可移除）。

## 4. 驗收條件

用語：

- **main**：`AdminLayout` 渲染的 `<main>` 元素。**main 可視區**：main 的 padding box 扣掉捲軸，左緣 `main.getBoundingClientRect().left + main.clientLeft`、寬 `main.clientWidth`。
- **sticky 頁首**：`<PageHeader sticky>`。
- **base**：commit `335d9b8`。
- **版面測試**：在 `style-browser` 或 `keyboard-browser` project（Playwright Chromium）執行，viewport 未註明時為 1280×800。「±1px」為座標容差。
- **dev 警告**：`src/utils/deprecate.ts` 的 `warnUsage(component, key, message)`；production 不發、每個 key 只發一次。

### 4.1 S1 `AdminLayout` 外殼：context、受控收合、main 變數

- **AC-01** WHEN `AdminLayout` 的 children 內的元件在 mount 後呼叫 `useAdminLayout()` THE SYSTEM SHALL 回傳非 `null` 的物件，其 `mainRef.current` 是 main 元素。
- **AC-02** FOR EACH slot（`navbarLeft`、`navbarRight`、`subNav`、`sidebarHeader`、`sidebarFooter`、`bottomNav`）× `sidebarVariant`（`classic`／`rail`）WHEN 在該 slot 內呼叫 `useAdminLayout()` THE SYSTEM SHALL 回傳同一個 main 元素（`sidebarHeader`／`sidebarFooter` 在 `hideSidebar={true}` 時不渲染，該組合略過）。
- **AC-03** WHEN 在 `AdminLayout` 外呼叫 `useAdminLayout()` THE SYSTEM SHALL 回傳 `null`，不 throw，也不呼叫 `console.warn`／`console.error`。
- **AC-04** WHEN classic、`defaultSidebarCollapsed={true}` THE SYSTEM SHALL 首次渲染即為收合（`<aside>` inline `width` 為 `64px`、品牌展開鈕存在、`SidebarToggle` 不存在）；WHEN 三個收合 props 都沒傳 THE SYSTEM SHALL 與 base 相同，首次渲染為展開（`240px`）。
- **AC-05** WHEN `sidebarCollapsed={false}`（受控）且使用者按 `SidebarToggle` THE SYSTEM SHALL 呼叫 `onSidebarCollapsedChange(true)` 恰一次，且在 prop 改變前側欄維持展開。
- **AC-06** WHEN 受控的 `sidebarCollapsed` 由 `false` 改為 `true` THE SYSTEM SHALL 渲染為收合，且不呼叫 `onSidebarCollapsedChange`。
- **AC-07** WHEN 非受控且使用者按 `SidebarToggle` 或品牌展開鈕 THE SYSTEM SHALL 切換收合狀態，並呼叫 `onSidebarCollapsedChange(新值)` 恰一次。
- **AC-08** WHEN main 內的元件呼叫 `useAdminLayout().setSidebarCollapsed(v)` THE SYSTEM SHALL 與按鈕走同一條路徑（非受控時更新狀態、呼叫 callback；受控時只呼叫 callback），且 main 內讀到的 `sidebarCollapsed` 在下一次 render 等於新狀態。
- **AC-09** `[property]` FOR ANY 非受控下的操作序列（按 `SidebarToggle`、按品牌展開鈕、`setSidebarCollapsed(true)`、`setSidebarCollapsed(false)`，任意次數與順序）THE SYSTEM SHALL 在每一步後滿足：(a) `useAdminLayout().sidebarCollapsed` 等於 classic 側欄是否為收合；(b) `onSidebarCollapsedChange` 被呼叫 ⇔ 該次請求值與請求前狀態不同，且引數等於請求值。
- **AC-10** WHEN 受控、使用者以鍵盤聚焦並按下 `SidebarToggle`、consumer 在 callback 內把 prop 改為 `true` THE SYSTEM SHALL 把焦點移到品牌展開鈕（反向同理移到 `SidebarToggle`，與第一批 D16 相同）。IF consumer 沒有更新 prop THEN THE SYSTEM SHALL 讓焦點留在 `SidebarToggle`；之後 consumer 以 prop（非按鈕）改變收合狀態時 THE SYSTEM SHALL 不移動焦點。
- **AC-11** WHEN `sidebarVariant="rail"` THE SYSTEM SHALL 不因 `sidebarCollapsed`／`defaultSidebarCollapsed` 改變 rail 的寬度與內容；`useAdminLayout().sidebarCollapsed` 回傳收合狀態值，`setSidebarCollapsed` 仍依 AC-08 運作。
- **AC-12** WHEN `AdminLayout` 在瀏覽器 mount（版面測試）THE SYSTEM SHALL 在 main 的 inline style 設定 `--arkite-main-padding-top`、`--arkite-main-padding-right`、`--arkite-main-padding-bottom`、`--arkite-main-padding-left`，各等於 main 該側 computed padding 的 px 字串（預設皆為 `24px`）。
- **AC-13** WHEN `classNames.main="p-4"` THE SYSTEM SHALL 使四個變數為 `16px`；WHEN `classNames.main="px-0"` THE SYSTEM SHALL 使 left／right 為 `0px`、top／bottom 為 `24px`；WHEN 有 `bottomNav` 且 viewport 由 1280px 寬改為 375px THE SYSTEM SHALL 使 `--arkite-main-padding-bottom` 由 `24px` 變為 `96px`（全部為版面測試）。
- **AC-14** （不得改變）WHEN 渲染 `AdminLayout` THE SYSTEM SHALL 使 main 的 className 等於 base 的 className 再加上一個設定 `scroll-padding-top: var(--arkite-sticky-top, 0px)` 的 class（base 為 `flex-1 overflow-auto p-6`，有 `bottomNav` 時加 `max-md:pb-24`，`classNames.main` 以 `cn` 合併），computed padding 與 base 相同；navbar、`subNav`、bottomNav、`<aside>` 的 DOM 與 class 與 base 相同（S2 新增的 slot 容器除外）。
- **AC-15** WHEN 沒有 sticky 頁首註冊 THE SYSTEM SHALL 不在 main 上設定 `--arkite-sticky-top`（`main.style.getPropertyValue('--arkite-sticky-top') === ''`），且 main 的 computed `scroll-padding-top` 為 `0px`。
- **AC-16** WHEN `AdminLayout` mount 於版面測試 THE SYSTEM SHALL 在根元素 inline style 設定 `--arkite-layout-inset-left`（main 左緣到 viewport 左緣）、`--arkite-layout-inset-right`（main 右緣到 viewport 右緣）、`--arkite-layout-inset-bottom`（可見 bottomNav 的 `getBoundingClientRect().height`，沒有或隱藏時 `0px`），且：1280px 寬時 classic 展開 left 為 `240px`、收合（transition 結束後）`64px`、rail `72px`、`hideSidebar={true}` 為 `0px`，right 皆為 `0px`、bottom 皆為 `0px`；375px 寬、`hideSidebar="mobile"`、有 `bottomNav` 時 left 為 `0px`、bottom 等於 bottomNav 高度且大於 0。
- **AC-17** IF 執行環境沒有 `ResizeObserver`（jsdom）THEN THE SYSTEM SHALL 不 throw，且不設定任何 `--arkite-*` 變數。
- **AC-18** WHEN 以 `renderToString` 渲染 `AdminLayout` 後以 `hydrateRoot` hydrate THE SYSTEM SHALL 不 throw、不出現 hydration mismatch 警告，且 SSR 輸出的 main 與根元素不帶 `--arkite-*` inline style。
- **AC-19** WHEN 執行型別檢查 THE SYSTEM SHALL 滿足：`AdminNavVisibilityContext` 由套件匯出，欄位與 base 的 `AdminLayoutContext` 相同；`AdminLayoutContext` 仍可 import、可互相指派，宣告帶 `@deprecated` JSDoc；`AdminNavGroup.visibleWhen` 的參數型別為 `AdminNavVisibilityContext`；以 `AdminLayoutContext` 標註參數的既有程式碼通過 typecheck（type-level 測試）。

### 4.2 S2 側欄 slot、導覽項說明與提示

- **AC-20** WHEN classic 展開、`sidebarHeader={<input aria-label="篩選選單" />}` THE SYSTEM SHALL 在 `<aside>` 內依序渲染品牌 header、slot 容器（含該 input）、導覽內容、footer；slot 容器不是導覽捲動區的後代（版面測試：導覽捲動區捲動後 input 的 rect 不變）。
- **AC-21** WHEN `sidebarVariant="rail"` 並傳入同樣的 `sidebarHeader` THE SYSTEM SHALL 在品牌區塊與導覽捲動區之間渲染 slot 容器，且不是導覽捲動區的後代。
- **AC-22** WHEN `sidebarHeader` 是函式 THE SYSTEM SHALL 以 `{ collapsed, variant }` 呼叫它：classic 展開為 `{ collapsed: false, variant: 'classic' }`、classic 收合為 `{ collapsed: true, variant: 'classic' }`、rail 為 `{ collapsed: false, variant: 'rail' }`；收合切換後以新值重新呼叫並渲染其回傳。
- **AC-23** IF `sidebarHeader` 沒有傳，或函式回傳 `null`／`undefined`／`false` THEN THE SYSTEM SHALL 不渲染 slot 容器；沒有傳時 `<aside>` 的 `innerHTML` 與 base 相同（去除 `useId` 產生的 id）。
- **AC-24** WHEN `classNames.sidebarHeader="x-test"` THE SYSTEM SHALL 把它合併到 slot 容器的 className；WHEN `hideSidebar={true}` THE SYSTEM SHALL 不渲染 slot、不呼叫 `sidebarHeader` 函式。
- **AC-25** WHEN classic 展開、某 `AdminNavItem` 有 `description="管理門市與營業時間"`（不經 `renderLink`）THE SYSTEM SHALL 使該項按鈕的 accessible name 與 base 相同、accessible description 等於「管理門市與營業時間」；沒有 `description` 的項目沒有 `aria-describedby` 屬性，文件中也沒有為它多出的說明元素。
- **AC-26** WHEN 經 `renderLink` 渲染、項目有 `description`、`renderLink` 回傳單一元素 THE SYSTEM SHALL 在該元素加上 `aria-describedby`，指向文字等於 `description` 的元素；IF 回傳元素已帶 `aria-describedby="x"` THEN THE SYSTEM SHALL 使結果為 `"x"` 加上內部 id（consumer 在前、以空白分隔、去重）。
- **AC-27** IF 項目有 `description` 而 `renderLink` 回傳 Fragment、字串、陣列或 `null` THEN THE SYSTEM SHALL 原樣渲染、不加任何屬性，並發一次 dev 警告 `warnUsage('AdminLayout', 'description-not-attached', …)`。
- **AC-28** `[property]` FOR ANY 導覽設定（群組與項目數 0 到 8、各項有無 `description`、有無 `renderLink`、`external`、`disabled`、`sidebarVariant`、收合狀態、同頁一或兩個 `AdminLayout`）THE SYSTEM SHALL 滿足：每個 `aria-describedby` token 都以 `document.getElementById` 找得到元素；說明元素帶 `hidden` 屬性；文件中所有 id 唯一。
- **AC-29** WHEN 滑鼠（`pointerType: 'mouse'`）停在 classic 展開、有 `description` 的項目上達 300ms THE SYSTEM SHALL 顯示一個 popup：是 `document.body` 的後代、帶 `aria-hidden="true"`、文字含 description、位於項目的 inline-end 側（LTR 為右側）且與項目 rect 不重疊（版面測試）；WHEN 停留未滿 300ms 就移開 THE SYSTEM SHALL 不顯示。
- **AC-30** WHEN 項目以鍵盤（Tab）取得焦點（`:focus-visible` 成立）THE SYSTEM SHALL 立即顯示 popup；WHEN 項目失焦 THE SYSTEM SHALL 隱藏 popup；WHEN 項目因滑鼠點擊取得焦點（`:focus-visible` 不成立）THE SYSTEM SHALL 不因 focus 顯示 popup（`keyboard-browser`）。
- **AC-31** WHEN popup 顯示中按 Escape THE SYSTEM SHALL 隱藏 popup、焦點留在項目上、不呼叫該事件的 `preventDefault`／`stopPropagation`；在焦點離開再回來、或滑鼠移出再移入之前 THE SYSTEM SHALL 不再顯示。
- **AC-32** WHEN 滑鼠從項目移到 popup 上 THE SYSTEM SHALL 保持顯示；WHEN 滑鼠離開項目與 popup 兩者 THE SYSTEM SHALL 在 100ms 內隱藏（WCAG 1.4.13）。
- **AC-33** WHEN classic 收合 THE SYSTEM SHALL 對每個非 disabled 項目（含 `renderLink`、`external` 項目）在 hover 或鍵盤焦點時顯示 popup，第一行為 label，有 `description` 時第二行為 description；WHEN classic 展開且項目沒有 `description` THE SYSTEM SHALL 不顯示 popup。
- **AC-34** WHEN `sidebarVariant="rail"` THE SYSTEM SHALL 對每個群組項目在 hover 或鍵盤焦點時顯示 popup，第一行為 `group.label`，有 `AdminNavGroup.description` 時第二行為它；有 `description` 時該群組按鈕（或 renderLink 元素）的 accessible description 等於它，accessible name 與 base 相同。WHEN classic THE SYSTEM SHALL 忽略 `AdminNavGroup.description`（不產生說明元素）。
- **AC-35** WHEN popup 顯示 THE SYSTEM SHALL 使 popup 不是 `<aside>` 的後代；WHEN 項目位於 viewport 底部（項目 rect.bottom 距 viewport 底 < popup 高度）THE SYSTEM SHALL 使 popup 的 rect 完全在 viewport 內（版面測試）。
- **AC-36** WHEN popup 顯示中發生側欄收合／展開、導覽捲動區捲動、項目卸載或 window resize THE SYSTEM SHALL 隱藏 popup，且文件中不留下 popup 節點；任何時刻文件中最多一個 popup。
- **AC-37** IF 指標是觸控（`pointerType: 'touch'`）THEN THE SYSTEM SHALL 不因 pointer 事件顯示 popup；WHEN 項目為 `disabled` THE SYSTEM SHALL 不顯示 popup（其說明元素與 `aria-describedby` 照常存在）。
- **AC-38** （不得改變）WHEN 使用者點擊或以鍵盤啟動項目 THE SYSTEM SHALL 與 base 相同：呼叫 `onNavigate`（`external` 為 `window.open`）、`aria-current` 規則與 `withAriaCurrent`、`renderLink` 收到的參數鍵恰為 `href`／`children`／`className`／`active`、label 與 badge 的呈現、第一批的 `aria-expanded`／`aria-controls`／收合焦點移交；`SidebarProps`、`SidebarItemProps` 型別與 `Object.keys(useSidebar())` 與 base 相同。
- **AC-39** WHEN 執行 `pnpm build && node scripts/verify-tree-shaking.mjs` THE SYSTEM SHALL 通過，`bundle-isolation.txt` 沒有 `AdminLayout` 或 `useAdminLayout` 的行。

### 4.3 S3 `PageHeader` sticky

- **AC-40** （不得改變）WHEN `sticky` 未傳或為 `false` THE SYSTEM SHALL 渲染與 base 相同的 DOM、className 與 inline style，不註冊、不寫任何 CSS 變數。
- **AC-41** WHEN sticky 頁首是 `AdminLayout` children 中第一個元素、其後內容高 3000px，main 往下捲 500px THE SYSTEM SHALL 使頁首 rect.top 等於 main rect.top（±1px），rect.left／rect.right 等於 main 可視區左右緣（±1px）（版面測試）。
- **AC-42** WHEN 捲動位置為 0 THE SYSTEM SHALL 使 sticky 頁首內 `<h1>` 的 rect.left、rect.top 與同條件下非 sticky 頁首的 `<h1>` 相同（±1px）；`classNames.main` 為預設、`"p-0"`、`"p-4"` 時都成立（版面測試）。
- **AC-43** WHEN `Tabs` 根包住 sticky 頁首（`TabsList` 在其 children）與 `TabsContent`，main 往下捲 500px THE SYSTEM SHALL 使 tablist 的 rect 位於頁首 rect 內且可見；WHEN 此時切換 tab THE SYSTEM SHALL 使頁首 rect.top 不變（版面測試）。
- **AC-44** WHEN sticky 頁首在 `AdminLayout` 內 mount THE SYSTEM SHALL 在 main 上設定 `--arkite-sticky-top`，值為頁首 border-box 高度的 px 字串（與 `getBoundingClientRect().height` 差 ≤ 1px），且 main 的 computed `scroll-padding-top` 等於該值；WHEN 頁首高度改變（加入 `description`、viewport 變窄使 actions 換行）THE SYSTEM SHALL 在下一個 animation frame 結束前更新；WHEN 頁首 unmount 或 `sticky` 改為 `false` THE SYSTEM SHALL 移除該變數（版面測試）。
- **AC-45** WHEN 頁面上另一元素以 `position: sticky; top: var(--arkite-sticky-top, 0px)` 定位，main 捲到使它黏住 THE SYSTEM SHALL 使該元素 rect.top 等於頁首 rect.bottom（±1px）（版面測試）。
- **AC-46** WHEN main 已往下捲、某元素位於頁首遮住的範圍內，對它呼叫 `scrollIntoView({ block: 'start' })` THE SYSTEM SHALL 使其 rect.top ≥ 頁首 rect.bottom − 1px；WHEN 以 Shift+Tab 讓焦點移到這樣的元素 THE SYSTEM SHALL 使其 rect.top ≥ 頁首 rect.bottom − 1px（WCAG 2.4.11；後者在 `keyboard-browser`）。
- **AC-47** WHEN `sticky` THE SYSTEM SHALL 使頁首 computed `position` 為 `sticky`、`top` 為 `0px`、`z-index` 為 `30`、背景色等於 `--color-background`（不透明）、`border-bottom-width` 為 `1px`；WHEN 頁首與 `Table` sticky thead 重疊 THE SYSTEM SHALL 使重疊點的 `document.elementFromPoint` 屬於頁首；WHEN `Modal` 開啟 THE SYSTEM SHALL 使頁首範圍內的點屬於對話框遮罩或對話框（版面測試）。
- **AC-48** WHEN sticky 頁首不在 `AdminLayout` 內（window 捲動的頁面，或 consumer 自己的 `overflow-auto` 容器）THE SYSTEM SHALL 黏在最近捲動容器頂端（`top: 0px`）、四側 margin 的 computed 值為 `0px`、不在任何元素上寫 `--arkite-*` 變數、不發 dev 警告。
- **AC-49** IF 同一 `AdminLayout` 內同時有兩個 sticky 頁首 THEN THE SYSTEM SHALL 發一次 dev 警告 `warnUsage('PageHeader', 'multiple-sticky', …)`，`--arkite-sticky-top` 跟隨先 mount 的那個；WHEN 先 mount 的那個 unmount THE SYSTEM SHALL 改由剩下的那個提供數值。
- **AC-50** （不得改變）WHEN `sticky` THE SYSTEM SHALL 使 forwarded ref 指向根 `div`、consumer `className` 以 `cn` 合併、consumer `style` 的同名屬性勝出；title、description、actions、breadcrumb、badge、`onBack` 的 DOM 與 class 與非 sticky 相同（差異只在根元素的 class 與 style）。
- **AC-51** WHEN 以 `renderToString` 渲染含 sticky 頁首的 `AdminLayout` 再 hydrate THE SYSTEM SHALL 不 throw、不出現 hydration mismatch 警告。

### 4.4 S4 `BulkActionBar` 在 `AdminLayout` 內的位置（bug：三欄）

| 現行行為                                                                                       | 預期行為                                                                                                          | 不得改變的行為                                                                                                                                         |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 以 viewport 置中、距底 24px；側欄展開時偏離內容區中心；手機有 `bottomNav` 時疊在底部導覽列上面 | 在 `AdminLayout` 內以 main 區（扣掉側欄）水平置中，停在可見 `bottomNav` 上方 24px；`AdminLayout` 外與現在完全相同 | `role="toolbar"`、`aria-label`、三個 slot、`selectedCount <= 0` 回 `null`、`z-50`、進場動畫 class、forwarded ref、consumer `className` 可覆寫 `bottom` |

- **AC-53** WHEN 在 `AdminLayout`（classic 展開、1280px 寬）內渲染 `selectedCount={3}` 的 `BulkActionBar` THE SYSTEM SHALL 使 bar rect 的水平中心等於 main 可視區的水平中心（±1px）（版面測試）。
- **AC-54** WHEN 側欄收合（transition 結束後）或 `sidebarVariant="rail"` THE SYSTEM SHALL 使 bar 水平中心等於新的 main 可視區中心（±1px）（版面測試）。
- **AC-55** WHEN viewport 375×700、`hideSidebar="mobile"`、有 `bottomNav` THE SYSTEM SHALL 使 bar rect.bottom 等於 bottomNav rect.top − 24px（±1px），兩者 rect 不重疊（版面測試）。
- **AC-56** WHEN `BulkActionBar` 不在 `AdminLayout` 內 THE SYSTEM SHALL 使 bar rect 與 base 相同：水平中心為 viewport 中心、rect.bottom 為 viewport 高度 − 24px（±1px）（版面測試）。
- **AC-57** WHEN consumer `className="bottom-20"` THE SYSTEM SHALL 使 bar rect.bottom 為 viewport 高度 − 80px（±1px），在 `AdminLayout` 內外皆然（版面測試）。
- **AC-58** （不得改變）WHEN 渲染 `BulkActionBar` THE SYSTEM SHALL 與 base 相同：`role="toolbar"`、`aria-label` 為 `locale.bulkActionBar.selected(n)`、`left`／children／`right` slot、`onClose` 鈕、`selectedCount <= 0` 時回 `null`、className 含 `z-50` 與 `animate-in fade-in slide-in-from-bottom-4 duration-200`、forwarded ref 指向根元素。

### 4.5 S5 `Table`／`DataTable` 的 `stickyHeader="page"`

- **AC-60** WHEN `<Table stickyHeader="page">` THE SYSTEM SHALL 使 `<table>` 帶 `data-sticky-header="page"`、捲動 wrapper 的 computed `overflow-x` 與 `overflow-y` 都是 `visible`、不渲染 ScrollFade、thead 的 computed `position` 為 `sticky`、`z-index` 為 `10`、`top` 等於最近祖先的 `--arkite-sticky-top`（未設定時 `0px`）（版面測試）。
- **AC-61** WHEN 在 `AdminLayout` 內、上方有 sticky 頁首、main 捲到表格頂端已在頁首下方以上的位置 THE SYSTEM SHALL 使 thead rect.top 等於頁首 rect.bottom（±1px）；WHEN 捲到表格完全離開 main 可視區 THE SYSTEM SHALL 使 thead 隨表格離開（版面測試）。
- **AC-62** WHEN 在 `AdminLayout` 內、沒有 sticky 頁首，main 捲過表格頂端 THE SYSTEM SHALL 使 thead rect.top 等於 main rect.top（±1px）（版面測試）。
- **AC-63** WHEN `<DataTable stickyHeader="page">` THE SYSTEM SHALL 滿足 AC-60 到 AC-62（`DataTable` 把值原樣傳給 `Table`），且 `data-testid="sticky-scroll-container"` 的出現條件與 base 相同（`stickyHeader` 為 truthy 時）。
- **AC-64** IF `stickyHeader="page"` 同時有 `maxHeight` 或 `fillHeight` THEN THE SYSTEM SHALL 發一次 dev 警告 `warnUsage('Table', 'page-sticky-with-height', …)`，且 wrapper 不套用 `max-height` 與 `h-full`。
- **AC-65** IF `stickyHeader="page"` 同時有 `minWidth`（`DataTable` 含有 `Column.pinned` 時亦同）THEN THE SYSTEM SHALL 發一次 dev 警告 `warnUsage('Table', 'page-sticky-with-min-width', …)`，`<table>` 仍套用 `minWidth`，不渲染 ScrollFade（即使 `scrollFade={true}`）。
- **AC-66** WHEN `stickyHeader="page"` 而沒有 `maxHeight`／`fillHeight` THE SYSTEM SHALL 不發 `sticky-without-height` 警告。
- **AC-67** （不得改變）WHEN `stickyHeader` 為 `true`、`false` 或未傳 THE SYSTEM SHALL 與 base 相同：DOM、className、`data-sticky-header` 的值、wrapper overflow、ScrollFade、`sticky-without-height` 警告；`DataTable` 的排序、篩選、選取、展開、`onRowClick` 互動後代過濾行為不變。
- **AC-69** IF `stickyHeader="page"` 且 `wrapperProps` 含 `tabIndex`、`role`、`aria-label` 或 `aria-labelledby` 任一 THEN THE SYSTEM SHALL 不把這四個屬性套用到 wrapper（wrapper 不是捲動區域，做成可聚焦的具名 region 會誤導鍵盤與螢幕閱讀器使用者），並發一次 dev 警告 `warnUsage('Table', 'page-sticky-with-focusable-wrapper', …)`；`wrapperProps` 的其他屬性（`className` 以外的 `data-*`、`style`、事件處理、`id`）照常套用。WHEN `stickyHeader` 為布林 THE SYSTEM SHALL 與 base 相同地套用這四個屬性、不發此警告。（revision 2 新增，應 change B D30：`DataTable` 在 `"page"` 時不轉傳這四個屬性並發警告，`Table` 採同一規則。）
- **AC-68** WHEN 執行型別檢查 THE SYSTEM SHALL 使 `TableProps['stickyHeader']` 與 `DataTableProps<T>['stickyHeader']` 為 `boolean | 'page' | undefined`。

### 4.6 S6 文件、生成檔、story、changeset

- **AC-70** WHEN 執行 `src/api-surface.test.ts` THE SYSTEM SHALL 使 `api-report.txt` 與 base 的差異恰為：`AdminNavItem.description`、`AdminNavGroup.description`、`AdminLayoutProps` 的 `sidebarHeader`／`sidebarCollapsed`／`defaultSidebarCollapsed`／`onSidebarCollapsedChange`／`classNames.sidebarHeader`、`AdminNavGroup.visibleWhen` 參數型別改為 `AdminNavVisibilityContext`、新增 `type AdminNavVisibilityContext`、`type AdminLayoutContext` 改為 alias、新增 `type AdminLayoutState`、`type AdminLayoutSidebarHeaderState`（`sidebarHeader` 函式的參數型別）、`value useAdminLayout`、`AdminLayout` value 簽名中的新解構參數、`PageHeaderProps.sticky`、`TableProps.stickyHeader` 與 `DataTableProps.stickyHeader` 型別擴充；其他行不變。
- **AC-71** WHEN 執行 `pnpm build` THE SYSTEM SHALL 重新產生 `llms.txt`／`llms-full.txt`，提交版本與產生結果一致（不手改）；`bundle-isolation.txt` 與 base 相同。
- **AC-72** WHEN 閱讀 `DESIGN.md` THE SYSTEM SHALL 找到：(a)「Layout variables」一節，列出 8 個變數（`--arkite-main-padding-top`／`-right`／`-bottom`／`-left`、`--arkite-sticky-top`、`--arkite-layout-inset-left`／`-right`／`-bottom`），各自的寫入者、所在元素、單位、只讀、後備寫法 `var(--x, 0px)`；(b) Composition rules 新增列：sticky 頁首每個 `AdminLayout` 一個、父元素要涵蓋整頁、不要包在 `overflow` 容器內、tabs 列放 children 且 `Tabs` 根包住頁首；頁首下方的表格用 `stickyHeader="page"`，寬表格仍用 `maxHeight`；(c) API conventions 的 `x`／`onXChange`／`defaultX` 例子加入 `AdminLayout sidebarCollapsed`；(d) 元件選型表中提示的說明：導覽項說明用 `AdminNavItem.description`，不要在 renderLink 外包 `SimpleTooltip`。
- **AC-73** WHEN 執行 `storybook` project THE SYSTEM SHALL 有並通過這些 story：`AdminLayout` 的 sidebarHeader（classic、rail、收合時的 render function）、導覽項說明（play 以鍵盤聚焦項目並斷言 popup 出現）、受控收合；`PageHeader` 的 sticky（在 `AdminLayout` 內，含 tabs 列、`DataTable stickyHeader="page"`、`BulkActionBar`）；axe 全數通過，`a11y-overrides.test.ts` 的 `EXPECTED` 不變。
- **AC-74** WHEN 閱讀 `src/stories/docs/Accessibility.mdx` THE SYSTEM SHALL 在「Enforced by CI」表找到兩列：「sticky 頁首不遮住焦點（main 的 `scroll-padding-top`）」與「導覽項說明以 `aria-describedby` 提供，收合與 rail 項目有 hover／focus 提示」，並寫出執行方式（版面測試、單元測試）。
- **AC-75** WHEN 檢查 `.changeset/` THE SYSTEM SHALL 有一個 `minor` changeset，列出：新 API（`useAdminLayout`、受控收合、`sidebarHeader`、`description`、`PageHeader sticky`、`stickyHeader="page"`）、CSS 變數契約、`BulkActionBar` 在 `AdminLayout` 內的位置改變、`AdminLayoutContext` 改名與 alias、可移除的下游 workaround（#23 的 DOM 量測、#24 的 portal 與 `SimpleTooltip` 包裝）；`pnpm verify-changesets` 通過。
- **AC-76** WHEN 閱讀 `MIGRATION.md` THE SYSTEM SHALL 找到對應一節，內容同 AC-75，並附 #23、#24 workaround 改寫前後的最小範例。
- **AC-77** WHEN 執行 `src/theme/focus-source.test.ts` THE SYSTEM SHALL 通過，例外表不新增項目（popup 不可聚焦、沒有 focus 樣式）。
- **AC-78** WHEN 執行 `src/registry.test.ts` THE SYSTEM SHALL 通過；`registry.json` 與 `src/stories/recipes/` 不變。

所有既有測試 project（`unit`、`keyboard-browser`、`style-browser`、`storybook`）、`pnpm lint`、`pnpm typecheck`、`pnpm build` 通過，是每條 AC 的前提，不另列。

## 5. 資安觸發標注

無。全部是瀏覽器端版面、ARIA 與焦點，不涉及認證／token（§3）、資源存取控制（§2.1）、CI 憑證（十三）、CSRF（十四）、上傳／webhook（十五）、AI/LLM（十六）。`description` 與 `sidebarHeader` 以 React 渲染（文字節點與元素），不使用 `dangerouslySetInnerHTML`；寫入的 CSS 變數值只來自量測得到的數字，不來自 consumer 字串。

## 6. 風險／未決

- **R1 首次繪製前沒有變數**：SSR 頁面在 hydration 前沒有 `--arkite-*`，依賴變數的 consumer 元素先以後備 0 繪製、hydration 後跳到正確位置。client 端以 layout effect 在繪製前量測與寫入，純 CSR 不跳動。sticky 頁首本身的負 margin 也靠變數，SSR 首次繪製會偏 24px 一次。
- **R2 收合狀態提升造成重新渲染**：狀態提升到 `AdminLayout` 後，每次收合 `AdminLayout` 會重新 render。`children` 是 consumer 傳入的同一個 element，React 會略過其子樹；只有呼叫 `useAdminLayout()` 的元件跟著重 render。量測寫入的變數以 `style.setProperty` 直接寫 DOM，不經 React state，捲動與 resize 不觸發 render。
- **R3 `scroll-padding-top` 與焦點捲動**：Chromium 與 Firefox 在焦點導致的捲動時採用 `scroll-padding`；Safari 的行為未在 CI 驗證。AC-46 只在 Chromium 驗；Safari 列為已知限制，寫進 `DESIGN.md`。
- **R4 側欄 transition 期間的量測**：`Sidebar` 有 `transition-all duration-300`，收合期間 main 寬度逐格改變，`ResizeObserver` 每格觸發、`BulkActionBar` 跟著平移。寫入只是設 CSS 變數，成本低；AC 以 transition 結束後的位置驗收。
- **R5 renderLink 元素不轉傳 `aria-describedby`**：consumer 自訂的 Link 若不把 `aria-*` 傳到 `<a>`，說明會掉。與 `aria-current` 同一限制，JSDoc 寫明。
- **R6 sticky 在矮父元素或 `overflow` 容器內失效**：純 CSS 行為，元件偵測不到（`DESIGN.md` 規定 dev 警告讀 React context、不查 DOM），只能靠文件與 story（坑 12）。
- **R7 一個 `AdminLayout` 只支援一個 sticky 頁首**：巢狀版面（頁面內再一層 `PageHeader sticky` 給子區塊）不支援，發 dev 警告（AC-49）。
- **R8 `'page'` 模式的寬表格**：表格溢出由 main 承接，整頁（含頁首）會跟著橫向捲動。以 dev 警告與文件導向 `maxHeight`（AC-65）。
- **R9 與 change B 的檔案重疊**：change B 會改 `DataTable.tsx`（`wrapperProps` 相關、展開），可能動到同一個 `<Table …>` 呼叫。合併順序與衝突處理見 02-plan。
- **R10 consumer 同時保留 `SimpleTooltip` 包裝與 `description`**：會出現兩個提示。`MIGRATION.md` 寫明擇一；#24 回報者已表示偏好內建 popup（2.6）。
- **舊資料相容**：無資料層。

## 7. 待問清單

| #   | 問題                                                                                                                                                                                                                     | 建議                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| Q1  | D15：`stickyHeader="page"` 納入本 change（議題外、與 change B 同改 `DataTable.tsx`），還是延後另開 issue？                                                                                                               | 納入（S5 獨立，必要時可單獨撤掉） |
| Q2  | D14：`BulkActionBar` 在 `AdminLayout` 內改以 main 區置中、避開 `bottomNav`，納入本 change 嗎？                                                                                                                           | 納入                              |
| Q3  | D5：內建 popup 已獲 #24 回報者同意；rail 的每個群組項目一律在 hover／focus 時顯示標籤提示（不偵測是否截斷），可以嗎？                                                                                                    | 可以                              |
| Q4  | D7：sticky 頁首常駐底部框線與 `pb-4`（靜止時就看得到），還是只在黏住後才出現（需要額外觀察）？                                                                                                                           | 常駐                              |
| Q5  | D11：`useAdminLayout()` 除了 `mainRef`，也公開 `sidebarCollapsed` 與 `setSidebarCollapsed` 嗎？                                                                                                                          | 公開                              |
| Q6  | D13：`AdminLayoutContext` 型別改名為 `AdminNavVisibilityContext`、舊名留 deprecated alias 到 v1.0？                                                                                                                      | 改名                              |
| Q7  | （閘門 A：不做 render prop）D4：#24 回報者表示 render prop「也可以，作為自訂樣式的逃生口」。本 change 只做內建 popup（自訂樣式先用既有 token 主題化），render prop（例如 `renderNavHint`）等有具體樣式需求再加，可以嗎？ | 本 change 不做 render prop        |

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                          | 受影響下游   |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                                                          | —            |
| 2        | 2026-12-09 | 閘門 A 通過（全採建議值）。新增 AC-69：`stickyHeader="page"` 時 `Table` 不套用 `wrapperProps` 的 `tabIndex`／`role`／`aria-label`／`aria-labelledby` 並發 dev 警告（應 change B D30 要求，與 B 的 `DataTable` 同一規則）。Q7 定案為不做 render prop。行為改變 | Design、Plan |
