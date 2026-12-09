# 02 Plan：AdminLayout 版面契約

revision: 4
based_on_design_revision: 4

所有路徑相對於 repo 根目錄。不引用行號，以 symbol 定位。測試檔命名沿用 repo 慣例：`*.test.tsx`（`unit`）、`*.keyboard.test.tsx`（`keyboard-browser`）、`*.style.test.tsx`（`style-browser`，唯一載入真實 stylesheet 的 project，所有版面 AC 放這裡）。

## Baseline（實作者開工前記錄於 `03-build.md`）

在工作分支（自整合分支 `feat/0.26` 開分支時的 HEAD）跑一次並記錄：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser`、`pnpm vitest run --project style-browser`、`pnpm vitest run --project storybook`、`pnpm build`、`pnpm verify:treeshake`。計時型測試若列為既有失敗，依 change-lifecycle 附原驗收數值。另在該 HEAD 擷取基準（以下「base」對 Build 而言指此 commit；Proposal 的 `335d9b8` 是撰寫規格時的 base）：`AdminLayout` 各 variant 的 `<aside>` `innerHTML`（去除 `useId` id，AC-23）、main className（AC-14）、`PageHeader` 非 sticky 的 `outerHTML`（AC-40）、`BulkActionBar` 在 1280×800 與 375×700 的 rect（AC-56）、`Table`／`DataTable` 布林 `stickyHeader` 的 DOM 快照（AC-67）、`api-report.txt`（AC-70）。

## 切片

### S1 — `AdminLayout` 外殼：context、受控收合、main 變數

- **檔案與 symbol**
  - `src/components/admin-layout/admin-layout-context.ts`（新，內部）：`AdminLayoutStateContext`、`AdminLayoutContextValue`、`StickyHeaderRegistration`（Design 3.1）。**本 slice 第一個 commit 只放這個檔案**（契約 commit），S3 從它開分支。
  - `src/components/admin-layout/use-layout-metrics.ts`（新，內部）：`useLayoutMetrics`、isomorphic layout effect（Design 3.4；revision 4：inset 取 main 可視區邊緣，佔寬捲軸由 CDP project 守門，見 S1 測試）。
  - `src/components/admin-layout/AdminLayout.tsx`：`AdminNavVisibilityContext`、`AdminLayoutContext` alias（`@deprecated`）、`AdminNavGroup.visibleWhen` 型別；`AdminLayoutProps` 新增 `sidebarCollapsed`／`defaultSidebarCollapsed`／`onSidebarCollapsedChange`；`AdminLayoutState`、`useAdminLayout`；`AdminLayout` 內的收合狀態與 `request`（Design 3.2）、Provider、root／main／bottomNav 的 ref、sticky 頁首註冊表與 `--arkite-sticky-top` 寫入（Design 3.5 的 `AdminLayout` 端）、main 的 `scroll-padding-top` class；`<Sidebar>` 改為受控；`SidebarBrand` 的拒絕清除 effect（Design 3.2 焦點移交）。
  - 測試：`AdminLayout.test.tsx` 新增（AC-01 到 AC-11、AC-14、AC-15、AC-17、AC-18）；新 `src/components/admin-layout/AdminLayout.style.test.tsx`（AC-12、AC-13、AC-16、I-3）；新 `AdminLayout.keyboard.test.tsx`（AC-10 的真實焦點；revision 4：以 `vitest/browser` 的 `userEvent` 或 CDP Input 驅動，不用 `@testing-library/user-event`）；佔寬捲軸下的 AC-16／AC-53 由 `04-verify/cdp/` 的 CDP project 守門，S1 回修時移入正式測試或接上 CI（revision 4）；新 `src/components/admin-layout/admin-layout.types.test.ts`（AC-19）。
  - Story：`src/stories/layout/AdminLayout.stories.tsx` 新增 `ControlledCollapse`（受控＋`localStorage` 示範）。
- **相依**：無。
- **完成定義**：AC-01 到 AC-19 綠；既有 `AdminLayout.test.tsx`、`Sidebar.test.tsx` 不改即通過；`verify:treeshake` 不變。
- **Rollout／rollback**：隨合併 release；revert 本 slice commits（S3 依賴它，S3 需一併 revert 或改為不讀 context）。
- **可並行**：與 S2、S4、S5 並行。

### S2 — 側欄 `sidebarHeader` slot、導覽項說明與提示

- **檔案與 symbol**
  - `src/components/admin-layout/nav-hint.tsx`（新，內部）：popup 狀態機、定位、portal、觸發 props、`NavHintProvider`／`useNavHint`（Design 3.7）。
  - `src/components/admin-layout/AdminLayout.tsx`：`AdminNavItem.description`、`AdminNavGroup.description`、`AdminLayoutSidebarHeaderState`、`AdminLayoutProps.sidebarHeader`、`classNames.sidebarHeader`；slot 容器（classic 在 `SidebarBrand` 與 `SidebarContent` 之間、rail 在品牌 `div` 與捲動區之間，Design 3.6）；`NavItemContent`／`SidebarRenderedLink`／classic 項目 map／rail 項目 map 的說明元素、`aria-describedby`（含 `cloneElement` 與 `mergeDescribedBy`）、觸發 props。
  - `src/utils/field-a11y.ts`：只 import `mergeDescribedBy`，不修改。
  - 測試：新 `nav-hint.test.tsx`（fake timers 狀態機，AC-29、AC-31、AC-32、AC-36、AC-37）；`AdminLayout.test.tsx` 新增（AC-20、AC-22 到 AC-28、AC-33（revision 4：含收合時的預設登出項目）、AC-34、AC-38；AC-28 用 fast-check）；`AdminLayout.style.test.tsx` 新增（AC-20、AC-21 的捲動、AC-29 與 AC-35 的位置）；`AdminLayout.keyboard.test.tsx` 新增（AC-30）。
  - Story：`AdminLayout.stories.tsx` 新增 `SidebarHeaderSlot`（classic、rail、收合時 render function 換成圖示鈕）、`NavDescriptions`（play：Tab 到項目、斷言 popup 出現）。
- **相依**：無程式相依。與 S1 同改 `AdminLayout.tsx` 與 `AdminLayout.stories.tsx`，合併規則見「檔案重疊」。
- **完成定義**：AC-20 到 AC-39 綠；`verify:treeshake` 快照不變（AC-39）；storybook axe 通過、`a11y-overrides.test.ts` 不改。
- **Rollout／rollback**：revert 本 slice commits；不影響其他 slice。
- **可並行**：與 S1、S3、S4、S5 並行。

### S3 — `PageHeader` sticky

- **檔案與 symbol**
  - `src/components/page-header/PageHeader.tsx`：`PageHeaderProps.sticky`；sticky class（Design 3.5；revision 3：`top` 為 `calc(-1 * var(--arkite-main-padding-top, 0px))`，不是 `top-0`，AC-41、AC-45、AC-47 依此驗收）；`useContext(AdminLayoutStateContext)`、註冊與 `ResizeObserver`、合併 ref；`warnUsage('PageHeader', 'multiple-sticky', …)` 由 `AdminLayout` 端發出（S1 的註冊表），此處不另發。
  - 測試：`PageHeader.test.tsx` 新增（AC-40、AC-49、AC-50、AC-51）；新 `PageHeader.style.test.tsx`（AC-41 到 AC-48）；新 `PageHeader.keyboard.test.tsx`（AC-46 的 Shift+Tab）。
  - Story：`src/stories/layout/PageHeader.stories.tsx` 新增 `Sticky`（獨立頁面捲動，示範 `AdminLayout` 外的行為）。
- **相依**：從 S1 的契約 commit 開分支（需要 `admin-layout-context.ts`）。AC-41 到 AC-47、AC-49 需要 S1 的變數寫入與註冊表：**開發可並行，完成定義在 rebase 到 S1 合併後驗收**。
- **完成定義**：AC-40 到 AC-51 綠；`PageHeader` 的建置模組不含 `AdminLayout.tsx`（I-8 的 import graph 檢查）。
- **Rollout／rollback**：revert 本 slice commits。
- **可並行**：與 S2、S4、S5 並行；在 S1 之後合併。

### S4 — `BulkActionBar` 在 `AdminLayout` 內的位置

- **檔案與 symbol**
  - `src/components/bulk-action-bar/BulkActionBar.tsx`：`BulkActionBar` 根元素的定位 class（Design 3.8）；JSDoc 補一句「在 `AdminLayout` 內以內容區置中、避開 `bottomNav`」。
  - 測試：`BulkActionBar.test.tsx` 新增（AC-58、`cn` 輸出中 consumer `bottom-20` 勝出）；新 `BulkActionBar.style.test.tsx`（AC-53 到 AC-57）。
- **相依**：AC-56 到 AC-58 可在 base 上完成；AC-53 到 AC-55 需要 S1 的 `--arkite-layout-inset-*`：**開發可並行（測試可先手動在祖先設變數），完成定義在 rebase 到 S1 合併後驗收**。
- **完成定義**：AC-53 到 AC-58 綠。
- **Rollout／rollback**：revert 本 slice commits（只有一個元件檔）。
- **可並行**：與 S1、S2、S3、S5 並行；在 S1 之後合併。

### S5 — `Table`／`DataTable` 的 `stickyHeader="page"`

- **檔案與 symbol**
  - `src/components/table/Table.tsx`：`TableProps.stickyHeader` 型別與 JSDoc；`Table` 的 `'page'` 分支（wrapper 不設 overflow、不走 ScrollFade、不套 `maxHeight`／`h-full`）、`data-sticky-header` 值、兩個新警告、`sticky-without-height` 只檢查 `true`；`TableHeader` 的 `[table[data-sticky-header][data-sticky-header=page]_&]:top-[calc(var(--arkite-sticky-top,0px)-var(--arkite-main-padding-top,0px))]`（Design 3.9 revision 3；C-S5 @`d9e28bc` 的 `top-[var(--arkite-sticky-top,0px)]` 需改成此公式，AC-60、AC-62 才成立）。
  - `src/components/data-table/DataTable.tsx`：**只改** `DataTableProps.stickyHeader` 的型別與 JSDoc；`<Table …>` 呼叫不動（值原樣傳下）。
  - 測試：`Table.test.tsx` 新增（AC-60 的屬性與 class、AC-64 到 AC-67、AC-69 的屬性丟棄與警告）；新 `src/components/table/Table.style.test.tsx`（AC-60 computed、AC-62）；`DataTable.test.tsx` 新增（AC-63 的 testid 與傳遞）；`DataTable.style.test.tsx` 新增（AC-63 幾何）；新 `src/components/table/table.types.test.ts`（AC-68；不與 S1 的型別測試共用檔案，避免跨 slice 重疊）。
- **相依**：AC-60、AC-62 到 AC-69 可在 base 上完成（在 `AdminLayout` 內的 AC-62 需要 main 是捲動容器，base 已是）；AC-61 需要 S1＋S3：**在 S1、S3 合併後驗收**。
- **完成定義**：AC-60 到 AC-69 綠；布林模式的既有 `Table`／`DataTable` 測試不改即通過。
- **Rollout／rollback**：revert 本 slice commits；`DataTable.tsx` 只有型別差異，revert 不與 change B 衝突。
- **可並行**：與 S1 到 S4 並行。

### S6 — 文件、整合 story、生成檔、changeset

- **檔案與 symbol**
  - `DESIGN.md`：「Layout variables」新節、Composition rules 新列、API conventions 的 `x`／`onXChange`／`defaultX` 例子、元件選型表提示說明（AC-72）。
  - `src/stories/layout/PageHeader.stories.tsx`：`StickyInAdminLayout`（`AdminLayout`＋`Tabs` 包住 sticky 頁首＋`DataTable stickyHeader="page"`＋`BulkActionBar`，AC-73）。
  - `src/stories/docs/Accessibility.mdx`：「Enforced by CI」兩列（AC-74）。
  - `.changeset/<名稱>.md`（`minor`，AC-75）；`MIGRATION.md` 新節（AC-76）。
  - 生成：`api-report.txt`（`api-surface.test.ts` 更新流程）、`llms.txt`、`llms-full.txt`（`pnpm build`），不手改（AC-70、AC-71）。
  - 新增 import graph 檢查（I-8）：放在既有 `scripts/verify-tree-shaking.mjs` 的延伸或新 `src/bundle-graph.test.ts`，由實作者決定，須在 CI 執行。
- **相依**：S1 到 S5 全部合併後。
- **完成定義**：AC-70 到 AC-78 綠；全部 project、`lint`、`typecheck`、`build`、`verify:treeshake`、`verify-changesets` 通過。
- **Rollout／rollback**：本 change 不建 `05-release.md`；發版併入另外的合併 release。rollback 為 revert 整個 change 的 merge commits 並重新產生生成檔。
- **可並行**：否（最後一片）。

## 建議順序

```text
S1(契約 commit) ─┬─ S1 其餘 ──────────────┐
                 └─ S3 ──(rebase on S1)────┤
S2 ────────────────────────────────────────┼─ S6
S4 ──(rebase on S1)────────────────────────┤
S5 ──(AC-61 待 S1、S3)──────────────────────┘
```

五個 worktree 可同時開：S1、S2、S4、S5 從整合分支 `feat/0.26` 開；S3 等 S1 契約 commit 推上去後從它開。跨 change 的合併順序（協調者決定）：A → storybook 清理 → D → **C（本 change）** → B；B 的 `DataTable` slice 在本 change 的 S5 合併後 rebase，本 change 開工時 `feat/0.26` 應已含 A、storybook 清理與 D。本 change 內的合併順序：S1 → S3 → S4 → S2 → S5 → S6（S2 晚於 S1 以便在 S2 解 `AdminLayout.tsx` 的衝突；S5 晚於 S3 以便驗 AC-61）。每個 slice 合併前 rebase 到最新整合分支並重跑自己的完成定義。

## 檔案重疊

**本 change 內**

| 檔案                                                                                        | 涉及的 slice                 | 處理                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/admin-layout/AdminLayout.tsx`                                               | S1、S2                       | 區段分工：S1 改型別 `AdminLayoutContext`、`AdminLayoutProps` 的收合三個 props、`SidebarBrand`、`AdminLayout` 函式開頭（狀態、Provider、ref）與 main／根元素／`<Sidebar>`；S2 改 `AdminNavItem`、`AdminNavGroup`（除 `visibleWhen`）、`AdminLayoutProps` 的 `sidebarHeader`／`classNames`、`NavItemContent`、`SidebarRenderedLink`、兩個項目 map 與 slot 容器。預期衝突只在 `AdminLayoutProps` 與解構參數列，兩邊都保留；S2 在 S1 之後合併並負責解衝突 |
| `src/components/admin-layout/AdminLayout.test.tsx`、`.style.test.tsx`、`.keyboard.test.tsx` | S1 建立、S2 追加             | S2 以新的 `describe` 區塊追加，不改 S1 的區塊；若 S2 先開檔，S1 合併後 S2 rebase 合成一份                                                                                                                                                                                                                                                                                                                                                             |
| `src/stories/layout/AdminLayout.stories.tsx`                                                | S1、S2                       | 各自追加 export，不改既有 story                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `src/components/admin-layout/admin-layout-context.ts`                                       | S1 建立、S3 import           | S3 不修改此檔；契約需要調整時回 Design 修訂並在 S1 改                                                                                                                                                                                                                                                                                                                                                                                                 |
| `src/stories/layout/PageHeader.stories.tsx`                                                 | S3、S6                       | S3 加 `Sticky`，S6 加 `StickyInAdminLayout`；S6 在最後                                                                                                                                                                                                                                                                                                                                                                                                |
| `DESIGN.md`、`MIGRATION.md`、`.changeset/`、`Accessibility.mdx`、生成檔                     | S6 only                      | 各 slice 在 `03-build.md` 留下要寫的內容，S6 匯整                                                                                                                                                                                                                                                                                                                                                                                                     |
| `Table.tsx`／`DataTable.tsx`、`BulkActionBar.tsx`、`PageHeader.tsx`                         | 各自單一 slice（S5、S4、S3） | —                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

**與其他 change**

| 檔案                                                                             | 本 change                                                   | change B（#22 後半、#25）                                                  | change D（Alert／Toast／CommandPalette／DatePicker／TenantSwitcher） | 處理                                                                                                                                                                               |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/data-table/DataTable.tsx`                                        | S5：只改 `DataTableProps.stickyHeader` 型別與 JSDoc         | 受控展開、`expandOnRowClick`、`wrapperProps` 相關，可能改 `<Table …>` 呼叫 | —                                                                    | 本 change 刻意不動 `<Table …>` 呼叫。後合併的一方 rebase；若 B 把 `wrapperProps` 改成可由 consumer 傳入，須保留 `stickyHeader` truthy 時的 `data-testid`（AC-63），由 B 的作者確認 |
| `src/components/table/Table.tsx`                                                 | S5：`stickyHeader` 型別、`'page'` 分支、`TableHeader` class | 若 B 改 wrapper 的 props 合併（`wrapperProps`）會動同一段 return           | —                                                                    | 同上；衝突集中在 `Table` 的 wrapper return，以「`'page'` 時不加 overflow／不走 ScrollFade」為不可退讓點                                                                            |
| `DataTable.test.tsx`、`DataTable.style.test.tsx`                                 | S5 追加                                                     | B 追加                                                                     | —                                                                    | 各自新 `describe` 區塊，append 衝突                                                                                                                                                |
| `DESIGN.md`、`MIGRATION.md`、`.changeset/`、`src/stories/docs/Accessibility.mdx` | S6                                                          | 有                                                                         | 有                                                                   | 文字段落各自獨立；後合併者 rebase 時保留全部段落                                                                                                                                   |
| `api-report.txt`、`llms.txt`、`llms-full.txt`、`bundle-isolation.txt`            | S6 重新產生                                                 | 重新產生                                                                   | 重新產生                                                             | **不手動解衝突**：rebase 後重跑產生流程                                                                                                                                            |
| `src/components/tenant-switcher/`、`src/components/toast/`                       | 不改，story 也不使用                                        | —                                                                          | D 修改                                                               | 無重疊。`AdminLayout` 仍渲染 `ToastContainer`，本 change 不動它                                                                                                                    |
| `src/components/admin-layout/AdminLayout.tsx`、`src/components/sidebar/*`        | S1、S2                                                      | —                                                                          | 不預期                                                               | 若 D 需要改 `AdminLayout`（例如 Toast 位置），以本 change 合併後的 main 為 base                                                                                                    |

第一批 `2026-12-09-a11y-naming-click`（verifying）改過 `Sidebar.tsx`、`AdminLayout.tsx`、`DataTable.tsx`；本 change 以 `335d9b8` 為 base，已包含它。若第一批在 Gate B 回修這些檔案，本 change 各 slice rebase。

## Readiness check

**每條 AC 對應的 slice**

| AC             | Slice                                                                   |
| -------------- | ----------------------------------------------------------------------- |
| AC-01 到 AC-19 | S1                                                                      |
| AC-20 到 AC-39 | S2                                                                      |
| AC-40 到 AC-51 | S3（AC-41 到 AC-47、AC-49 在 S1 合併後驗收）                            |
| AC-53 到 AC-58 | S4（AC-53 到 AC-55 在 S1 合併後驗收）                                   |
| AC-60 到 AC-69 | S5（AC-61 在 S1、S3 合併後驗收）                                        |
| AC-70 到 AC-78 | S6（AC-71、AC-77 在每個 slice 也必須維持綠燈；AC-39 與 AC-71 同一檢查） |

共 76 條 AC（S1：19、S2：20、S3：12、S4：6、S5：10、S6：9）。AC-52、AC-59 為分組間保留的空號，從未使用；AC-69 於 revision 2 啟用（原為空號，不是回收已刪除的 ID）。每個 slice 的完成定義都引用了 AC ID（見各 slice）。

**Design 不變量的測試策略**：I-1（`style-browser` 量測對照，S1、S3）、I-2（無 RO／SSR／`AdminLayout` 外，S1、S3）、I-3（render 計數，S1）、I-4（fast-check 操作序列對參考狀態機，S1）、I-5（受控拒絕後 prop 驅動，S1）、I-6（fast-check 導覽設定＋accessible name 對照 base，S2）、I-7（狀態機逐轉換＋單一 popup，S2）、I-8（`verify:treeshake` 快照＋import graph 檢查，S2、S3、S6）、I-9（各 slice 的 base 快照比對）、I-10（`elementFromPoint`，S3、S5）。全部有對應測試（Design 第 8 節），並附突變建議。

**與 producer 規範的衝突檢查**

- 安全：無觸發（Proposal 第 5 節）。
- 公開 API：只新增；`AdminLayoutContext` 以 deprecated alias 保留，v1.0 移除，與既有 `gradient` 的 deprecated 政策一致。`api-report.txt` 的預期差異逐項列在 AC-70，`minor` changeset（AC-75）。新增內部檔（`admin-layout-context.ts`、`use-layout-metrics.ts`、`nav-hint.tsx`）不經 `admin-layout/index.ts` 或 `src/index.ts` 匯出，與既有 `sidebar-id-context.ts`、`sidebar-item-parts.tsx` 同一慣例。
- `DESIGN.md` hard rule 4（不用 arbitrary value）：本 change 在元件內部使用讀 CSS 變數的 arbitrary value（`-mt-[var(…)]`、`bottom-[calc(…)]`、`top-[var(…)]`），與既有的 `w-[72px]`、`pb-[env(safe-area-inset-bottom)]` 同類；規則針對 consumer 的魔術數字，不衝突。consumer 文件中的讀法以 `var(--x, 0px)` 示範，`DESIGN.md` 的「Layout variables」一節要寫明 consumer 端怎麼在不違反 rule 4 的前提下讀變數（以 `style` 屬性或自己的 CSS，而非 arbitrary class），S6 撰寫時遵守。
- `DESIGN.md`「dev 警告讀 React context、不查 parent DOM」：`multiple-sticky` 經 context 註冊表判斷；`description-not-attached` 檢查 `renderLink` 回傳值；`page-sticky-*` 只看 props。都不查 DOM。sticky 在矮父元素內失效這類只能查 DOM 才知道的情況，不做警告（R6）。
- `DESIGN.md` API conventions：受控三件組命名 `sidebarCollapsed`／`onSidebarCollapsedChange`／`defaultSidebarCollapsed` 符合 `x`／`onXChange`／`defaultX`；`renderLink({ href, children, className, active })` 簽名不變；額外區域以 `classNames.sidebarHeader` 提供。
- 載入預算：不新增 optional peer，`bundle-isolation.txt` 不變（AC-39、AC-71）；`PageHeader`、`Table`、`BulkActionBar` 不把 `AdminLayout` 拉進 chunk（I-8）。
- Storybook a11y 守門：不新增 override（AC-73）。
- 元件庫邊界（shared memory `library-boundaries.md`）：不引入路由、權限或業務邏輯；`sidebarHeader` 是 slot，篩選邏輯留在 consumer。
- 生成檔：`llms.txt`、`api-report.txt`、`bundle-isolation.txt` 由生成流程產生，不手改。
- Full lifecycle 的 Release：依指示本目錄不建 `05-release.md`，發版由另外的合併 release 紀錄負責；本 change 完成狀態最多到 `complete`，`deployed` 由合併 release 的紀錄證明。
- 閘門 A 已裁決（2026-12-09，全採建議值）：Q1 到 Q7 無待決項目；D14（S4）、D15（S5）納入，D11 公開 setter，Q7 不做 render prop。AC-69 的規則與 change B D30 一致（`DataTable` 不轉傳、`Table` 不套用，兩邊各自警告，經 `DataTable` 時不重複）。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                        | 受影響下游 |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1        | 2026-12-09 | 初版                                                                                                                                        | —          |
| 2        | 2026-12-09 | 閘門 A 通過；依 Design revision 2 把 AC-69 併入 S5；base 改為整合分支 `feat/0.26`，記錄跨 change 合併順序（A → storybook 清理 → D → C → B） | —          |
| 3        | 2026-12-09 | 依 Design revision 3：S3 頁首 `top`、S5 thead `top` 公式與選擇器；切片、相依、AC 對應不變                                                   | —          |
| 4        | 2026-12-09 | 依 Design revision 4：S1 的 inset 量測與捲軸守門、焦點測試改用真實輸入；S2 的 AC-33 涵蓋預設登出。切片與 AC 對應不變                        | —          |
