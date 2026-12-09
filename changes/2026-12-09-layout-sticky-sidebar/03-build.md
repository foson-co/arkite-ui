# 03 Build：AdminLayout 版面契約

based_on_proposal_revision: 4
based_on_design_revision: 4
based_on_plan_revision: 4

- Repository：`arkite-ui`，整合分支 `feat/0.26`（已含 change A、storybook 清理與 change D）
- 每個 slice 在獨立 git worktree 開發，以 `--no-ff` 合併回整合分支；未 push
- 本檔由 S6 匯整；S1 到 S5 的內容依 orchestrator 提供的紀錄寫入

## 進度

| 切片     | 狀態 | 分支（起點）                       | Commit                                                                     | 合併            | AC             |
| -------- | ---- | ---------------------------------- | -------------------------------------------------------------------------- | --------------- | -------------- |
| S1       | 完成 | `feat/c-s1`（`f7eee5f`）           | `9d9a564`（只含 context 契約）、`22c5773`、`977c43e`、`d218650`、`ead496f` | `4a81a49`       | AC-01 到 AC-19 |
| S3       | 完成 | `feat/c-s3`（`9d9a564`）           | `453aebb`、`52b8930`、`bc1e4d9`                                            | `c4e2fcc`       | AC-40 到 AC-51 |
| S4       | 完成 | `feat/c-s4`                        | `2bfc282`                                                                  | `e249d01`       | AC-53 到 AC-58 |
| S2       | 完成 | `feat/c-s2`（rebase 到 `e249d01`） | `cf6b012`、`90d3f0a`、`e47f0df`（原為 `76d3b3b`、`f272234`、`83d139b`）    | `8137d42`       | AC-20 到 AC-39 |
| S5       | 完成 | `feat/c-s5`（rebase 到 `2478a14`） | `35edf46`、`90d263e`、`06a8b1d`                                            | `3bf2fae`       | AC-60 到 AC-69 |
| Design 3 | 完成 | —                                  | `2b6d7ac`                                                                  | `2478a14`       | —              |
| S6       | 完成 | `feat/c-s6`（`635bacf`）           | 見 `git log 635bacf..feat/c-s6`                                            | 待 orchestrator | AC-70 到 AC-78 |

合併順序：`f7eee5f` 為 base；S1、S3、S4 合併至 `e249d01`；S2、S5 合併至 `3bf2fae`。整合期間的其他修正：`f5a3a57`（treeshake 探針以 `role=status` 找成功 toast，change D 的改變）、`ee64ae4`（change D 的在地化守門）。

## Baseline

- 各 slice：fast-check 驗收測試在機器高負載下 timeout 是 change A 既有問題，已由 A 以 `9ec4096` 修正，不是本 change 的回歸。
- S6 開工前於 `635bacf`（工作樹乾淨）：

| 指令                          | 結果                                                                                                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck` | 通過                                                                                                                                                                          |
| `pnpm build`                  | 通過；`llms.txt`、`llms-full.txt` 與提交版本相同                                                                                                                              |
| `pnpm test`（`unit`）         | 129 檔，2 失敗：`api-surface.test.ts`（`api-report.txt` 待 S6 重產，預期）、`a11y-naming-click.structure.test.tsx`（S5 的 thead class，見「整合調整」）；2070 通過、1 skipped |

## 實作決策與偏離

S1 到 S5（各 slice 回報）：

1. **S1**：Provider 包住 `const shell`；受控拒絕時以計數 state 加 `{ target, from }` 清除待移交焦點；`requestCollapsed` 以 ref 做成穩定 callback；sticky 頁首註冊表放在 `AdminLayout` 的 ref，第二個註冊時 `warnUsage('PageHeader', 'multiple-sticky')`；`<Sidebar>` 改為受控。
2. **S1 注意**：jsdom 的 `renderToString` 會印 `useLayoutEffect` 警告，真 Node SSR 不會；驗證者做 SSR 測試時用 `// @vitest-environment node`。
3. **S3**：`useContext` 一律呼叫；沒有 `ResizeObserver` 時不註冊；main ref 掛上前的第一次 `setHeight` 會被丟掉，`ResizeObserver` callback 在首次繪製前的下一個 frame 補上。依 Design rev 3 公式實作（`PageHeader.tsx` 以 `-top-[var(--arkite-main-padding-top,0px)]` 表示 `calc(-1 * …)`，等價；其註解仍寫「pending revision 3」，屬產品程式碼，S6 不改，交 Verify 時順手更正）。
4. **S4**：無偏離。
5. **S2**：提示狀態以 `createNavHintController` 加 `useSyncExternalStore` 實作，不用 `NavHintProvider` context（避免整個版面重新 render）；內部元件 `ClassicNavItem`、`RailNavItem`、`ClassicSidebarHeaderSlot`；單元測試以 stub 模擬 jsdom 的 `:focus-visible`，真實判斷在 `keyboard-browser`。bundle 增加約 1.36 KB。
6. **S5**：以重複 attribute 選擇器提高具體度（R12）；布林模式的 `data-sticky-header` 為 `"true"`。
7. **Design rev 3**：Build C-S5 發現 sticky 範圍以捲動容器 padding 內縮，屬契約修正，只回退到 Design（`2b6d7ac`）。

S6：

8. **I-8 import graph 檢查放進 `scripts/verify-tree-shaking.mjs` 的 `isolation` scenario**（CI `treeshake` job 已執行它），不另開 `src/bundle-graph.test.ts`：沿用同一次「每個 export 一個 entry」的 bundle，從 tsup 在 dist chunk 留下的 `// src/…` 區段註解取得每個模組的原始檔，斷言 `PageHeader`、`Table`、`DataTable`、`BulkActionBar` 的 static closure 不含 `src/components/admin-layout/` 下的檔案（`PageHeader` 只允許 `admin-layout-context.ts`）。附 positive control：`AdminLayout` 的 closure 必須找到 `AdminLayout.tsx`，否則判失敗，避免註解格式改變後檢查空轉。結果標為 `I-8`。
9. **整合 story `StickyInAdminLayout`** 放在 `PageHeader.stories.tsx`：`AdminLayout` 內 `Tabs` 根包住 sticky `PageHeader`（tabs 列在 `children`）與 `TabsContent`，表格 `DataTable stickyHeader="page" selectable`，預選兩列讓 `BulkActionBar` 出現；play 只確認 main 上出現 `--arkite-sticky-top`（smoke，不是驗收測試）。沒有加任何 a11y override。
10. **`DESIGN.md`**：新增「Layout variables」一節（放在 Composition rules 之後）；Composition rules 新增三列（sticky 頁首、`stickyHeader="page"`、導覽項說明），對應 dev 警告 `PageHeader.multiple-sticky`、`Table` 的 `page-sticky-with-height`／`page-sticky-with-min-width`／`page-sticky-with-focusable-wrapper`、`AdminLayout.description-not-attached`；元件選型表改「Page title + actions」列並新增兩列（導覽項說明、側欄上方 slot）；API conventions 例子加入 `AdminLayout sidebarCollapsed`。新列讓 prettier 重排 Composition rules 表的欄寬（內容只多三列）。元件選型表既有「App frame」列的 `classic|rail` 管線字元會切壞表格，屬既有問題，未動以免整表重排。
11. **`MIGRATION.md`**：在既有 `v0.25.x → v0.26.0` 標題下追加小節（不重複標題），附 #23、#24 改寫前後範例。
12. **`Accessibility.mdx`**：「Enforced by CI」新增兩列，執行方式寫 `style-browser`／`keyboard-browser` 版面與鍵盤測試、單元測試。

## 整合調整（S6，orchestrator 要求）

- **`src/a11y-naming-click.structure.test.tsx`**（change A 的「不得改變」fixture 測試，對照 0.25.0）在整合分支失敗：S5 依 Design 3.9 在每個 `TableHeader` 加了一個 class `[table[data-sticky-header][data-sticky-header=page]_&]:top-[calc(var(--arkite-sticky-top,0px)-var(--arkite-main-padding-top,0px))]`。這個 class 只在 `data-sticky-header=page` 時作用，是本 change 的預期改變。處理：**不重產 fixture**，測試新增 `ALLOWED_DELTAS` 允許清單，每筆標明 `change`、`ac`、`component`、`received`（現在的確切文字）與 `baseline`（0.25.0 在該處的文字，純新增為空字串）；比對前把每筆 `received` 換回 `baseline`，其餘結構仍對 0.25.0 守住。仿在地化守門測試加 stale 檢查：某筆的 `received` 不再出現就失敗（已以突變確認會失敗）。本 change 只加一筆（`2026-12-09-layout-sticky-sidebar`、AC-60、`DataTable.expanded`）；change B 的 `ConfirmDialog` 標題 h3 → h2 由 B-S6 以同樣方式各加一筆。fixture `src/__fixtures__/a11y-naming-click-structure-0.25.0.json` 未改。
- 附帶說明：Design I-9 寫「`Table` 的 `stickyHeader` 為布林時 DOM、class 與 base 相同」，實際上 thead 多了上面這個 class（所有模式都有，只在 `'page'` 生效）。行為與幾何不變；驗證者評估 AC-67 時請以此為準，若需要嚴格 class 相同則回 Design。

## AC-70 的預期差異註記

`api-report.txt` 會把型別 alias 展開成成員清單，所以 `type AdminLayoutContext` 一行的內容與 base 相同（仍列出 `currentPath`、`hasPermission`），看不出「改為 alias」。alias 本身以 `admin-layout.types.test.ts`（AC-19，`expectTypeOf` 互相指派）驗證。除此之外，差異與 AC-70 列舉的項目一一對應，沒有其他行改變。

## 收尾檢查（S6）

| 指令                                               | 結果                                                                                                                                                  |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check` | 通過                                                                                                                                                  |
| `pnpm build`                                       | 通過；`llms.txt`、`llms-full.txt` 依 `DESIGN.md` 重產並提交                                                                                           |
| `pnpm vitest run src/api-surface.test.ts -u`       | `api-report.txt` 重產，+30／−5 行                                                                                                                     |
| `pnpm verify:treeshake`                            | PASS。full 73,369 B（上限 77,000，95.3%）；button-only 10,843 B；lazy-route entry 11,573 B；motion 13,689 B；AC-05 211 個 export、39 組不變；I-8 通過 |
| `pnpm verify-changesets`                           | 通過（6 通過、3 個環境警告）                                                                                                                          |
| `pnpm test`（`unit`）                              | 129 檔全過：2072 通過、1 skipped（含 `api-surface`、`registry`、`focus-source`、`a11y-overrides`、`a11y-naming-click.structure`）                     |
| `keyboard-browser`                                 | 13 檔、100 通過                                                                                                                                       |
| `style-browser`                                    | 21 檔、709 通過                                                                                                                                       |
| `storybook`（`PageHeader`、`AdminLayout` stories） | 2 檔、18 通過（含 `StickyInAdminLayout` 的 axe 與 play）                                                                                              |
| `check-changes changes/`                           | 15 個 change，0 錯誤                                                                                                                                  |

## 收斂比對（S6）

| AC    | 狀態   | 說明                                                                                                                                                                                                    |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-70 | 已實作 | `api-report.txt` 重產；差異見上方註記（`type AdminLayoutContext` 行因 alias 展開不變）                                                                                                                  |
| AC-71 | 已實作 | `pnpm build` 重產 `llms.txt`（1 行）、`llms-full.txt`（`DESIGN.md` 變更）；`bundle-isolation.txt` 無差異                                                                                                |
| AC-72 | 已實作 | `DESIGN.md`：(a)「Layout variables」8 個變數、寫入者、所在元素、px、只讀、`var(--x, 0px)`、頁首下方公式與內縮說明；(b) Composition rules 三列；(c) `AdminLayout sidebarCollapsed`；(d) 選型表           |
| AC-73 | 已實作 | `AdminLayout` 的 sidebarHeader（classic、rail、收合 render function）、`NavDescriptions`（play 鍵盤聚焦）、`ControlledCollapse` 由 S1／S2 加；S6 加 `PageHeader` `StickyInAdminLayout`；未新增 override |
| AC-74 | 已實作 | `Accessibility.mdx` 兩列                                                                                                                                                                                |
| AC-75 | 已實作 | `.changeset/layout-sticky-sidebar.md`（minor）；`pnpm verify-changesets` 通過                                                                                                                           |
| AC-76 | 已實作 | `MIGRATION.md` `v0.25.x → v0.26.0` 下新小節，含 #23、#24 前後範例                                                                                                                                       |
| AC-77 | 已實作 | `focus-source.test.ts` 通過，例外表未動                                                                                                                                                                 |
| AC-78 | 已實作 | `registry.test.ts` 通過；`registry.json`、`src/stories/recipes/` 未動                                                                                                                                   |

## 範圍外發現

- `DESIGN.md` 元件選型表「App frame」列的 `sidebarVariant="classic|rail"` 未跳脫的 `|` 讓該表多出一欄（既有問題，未修）。
- `PageHeader.tsx` 註解「pending revision 3」已過時（見偏離 3）。

## 下一步

交 orchestrator 合併 `feat/c-s6` 到 `feat/0.26`；README 狀態維持 `implementing`，由 orchestrator 推進到 Verify。

## round-01 FIX 修正

依 `04-verify/round-01-fix.md`（FIX-1、FIX-2、O-3、O-6）與 Design／Plan revision 4。分支 `fix/c-round01`，起點 `d024126`（`feat/0.26`，含驗證者的驗收與證據測試），中途合併 `feat/0.26`（`905070d`，Design rev 4）；未 push。frontmatter 的 `based_on_*_revision` 已更新為 4。

| Commit    | 內容                                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------- |
| `2ef0899` | FIX-1：收合按壓改在發出請求的同一個 `onClick` 記錄；`AdminLayout.keyboard.test.tsx` 加真實輸入版本；保留驗證者證據檔      |
| `b7223d8` | 合併 `feat/0.26`（Design rev 4）                                                                                          |
| `4d08ffb` | FIX-2：inset 改量 main 可視區；`style-browser` 加不隱藏捲軸的 Chromium instance 與 `AdminLayout.scrollbar.style.test.tsx` |
| `c8b2091` | O-3：classic 收合時預設登出項目的 label 提示                                                                              |
| `e1552cc` | SSR：`Table`、`nav-hint` 改用 `useIsomorphicLayoutEffect`（移到 `src/utils`）；node 環境 `renderToString` 測試            |
| `37581cf` | O-6 與文件：`navbarStart` → `navbarLeft`（changeset、MIGRATION）；DESIGN 的 inset 定義；changeset 提到登出提示            |
| `bb73cec` | 依 DESIGN 重產 `llms-full.txt`                                                                                            |

### Baseline（`d024126`）

`pnpm lint`、`pnpm typecheck` 通過；`pnpm test` 138 檔通過、5 skip（2326 通過、48 skipped）；`keyboard-browser` 的 `src/components/admin-layout/`（含複製進來的證據檔）7 失敗：證據檔 3 條、`layout-contract.acceptance.keyboard.test.tsx` 4 條（FIX-1）。

### 實作決策

1. **FIX-1**：`SidebarBrand` 不再以 `onClickCapture` 記錄按壓，改傳 `onClick` 給 `SidebarToggle`（取代它內部只做 `setCollapsed(!collapsed)` 的 handler），在同一個 handler 內 `recordPress` 後 `setCollapsed(true)`。按壓計數 state 與收合請求因此在同一次 commit；受控拒絕時仍由計數 bump 觸發 commit，「每次 commit」的拒絕清除 effect 照舊把待移交焦點清掉（AC-10 語意不變）。收合狀態的展開鈕本來就在同一個 `onClick` 內完成兩件事，不用改。`SidebarToggle` 本身（`Sidebar.tsx`）沒有焦點移交邏輯，不受影響。
2. **AC-54 真實輸入守門**：`AdminLayout.keyboard.test.tsx` 新增 `describe.skipIf(jsdom)`「with real input」：Enter、Space 各往返一次、真實滑鼠點擊往返、受控接受、受控拒絕（真實 Enter 與點擊後以 prop 翻轉，焦點不動），全部用 `vitest/browser` 的 `userEvent`。驗證者證據檔複製為 `src/components/admin-layout/focus-handoff-real-keys.keyboard.test.tsx`，內容未改，作為永久回歸測試。
3. **FIX-2**：`use-layout-metrics.ts` 依 Design 3.4 rev 4：left = `rect.left + main.clientLeft`，right = `document.documentElement.clientWidth − (rect.left + main.clientLeft + main.clientWidth)`；公式只在這一處。`ResizeObserver` 原本就觀察 main 的 content box（捲軸出現時會變），註解補上。
4. **捲軸守門的位置（Plan S1 rev 4）**：試過兩種「在原本 `style-browser` 內」的作法都無效——只加 `::-webkit-scrollbar{width:15px}`，在 Playwright 的 `--hide-scrollbars` 下捲軸寬仍為 0；CDP `Emulation.setScrollbarsHidden(false)` 也蓋不過啟動參數。因此在 `vitest.config.ts` 的 `style-browser` project 加第二個 Chromium instance `style-browser (chromium, scrollbars)`：`ignoreDefaultArgs: ['--hide-scrollbars']`，只跑 `src/**/*.scrollbar.style.test.tsx`；原 instance 排除這些檔案，其他版面測試的寬度不受平台捲軸影響。`--project style-browser` 會一起跑兩個 instance，所以 CI 現有指令（`pnpm vitest run --project keyboard-browser --project style-browser`）不用改就會執行。測試檔再以 `main::-webkit-scrollbar{width:15px}` 讓 macOS（overlay 捲軸）也有佔寬捲軸，並斷言前提「捲軸寬 = 15」。
5. **O-3**：新內部元件 `ClassicLogoutItem`（沒有 `sidebarFooter`、有 `onLogout` 時的預設登出），收合時掛 `hint.triggerProps(token, { label: locale.adminLayout.logout })`，與 `ClassicNavItem` 相同的 release 時機；展開時不掛（沒有 description）。consumer 的 `sidebarFooter` 不掛。rail 的登出鈕文字本來就可見，AC-33 只限 classic，未動。
6. **SSR**：`useIsomorphicLayoutEffect` 移到 `src/utils/use-isomorphic-layout-effect.ts`（內部，不從 entry 匯出）。`Table` 不能 import `admin-layout/`（Design I-8），所以不從 `use-layout-metrics.ts` 匯入；`use-layout-metrics.ts` 改為 re-export（`DatePicker` 既有 import 不用動），`PageHeader` 原本自帶的一份也改用 utils。

### 證據（修正前／後與突變）

| 項目                                                                         | 修正前                                  | 修正後             |
| ---------------------------------------------------------------------------- | --------------------------------------- | ------------------ |
| 證據檔 `focus-handoff-real-keys.keyboard.test.tsx`                           | 3 失敗                                  | 3 通過             |
| `layout-contract.acceptance.keyboard.test.tsx`                               | 4 失敗                                  | 全過               |
| `AdminLayout.keyboard.test.tsx`（新真實輸入區塊，以舊 `AdminLayout.tsx` 跑） | 4 失敗（Enter、Space、點擊、受控接受）  | 14 全過            |
| 突變 M5（刪拒絕清除 effect）對新真實輸入區塊                                 | —                                       | 受控拒絕 1 條失敗  |
| CDP `-t AC-53`                                                               | 失敗（偏 7.49px）                       | 通過；CDP 全部 7/7 |
| `AdminLayout.scrollbar.style.test.tsx`（以舊 `rect.right` 公式跑）           | 4 失敗（right `0px` ≠ `15px`）          | 4 通過             |
| O-3 突變（登出項目不掛 trigger）                                             | —                                       | 新測試失敗         |
| `src/components/table/ssr.test.tsx`（以舊 `Table.tsx` 跑）                   | 2 失敗（console.error）                 | 通過               |
| `src/components/admin-layout/ssr.test.tsx`                                   | 通過（popup 在 server 本來就不 render） | 通過，僅防回歸     |

### 收尾檢查（`bb73cec`）

| 指令                                                                             | 結果                                                                                                                         |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                               | 通過                                                                                                                         |
| `pnpm test`（`unit`）                                                            | 140 檔通過、5 skip；2335 通過、53 skipped                                                                                    |
| `pnpm vitest run --project keyboard-browser --project style-browser`（同一指令） | 43 檔、950 通過（含 scrollbars instance 4 條）                                                                               |
| `storybook`（`AdminLayout`、`PageHeader` stories）                               | 2 檔、18 通過                                                                                                                |
| `pnpm vitest run --config changes/…/04-verify/cdp/vitest.cdp.config.ts`          | 7 通過                                                                                                                       |
| `pnpm verify:treeshake`                                                          | PASS。full 75,515 B（上限 77,000，98.1%；`d024126` 同機量測 75,538 B）；button-only 10,908；lazy-route 11,636；motion 13,950 |
| `pnpm verify-changesets`                                                         | 通過（3 個環境警告）                                                                                                         |

### 收斂比對（round-01）

| 項目                  | 狀態   | 說明                                                                   |
| --------------------- | ------ | ---------------------------------------------------------------------- |
| FIX-1（AC-10、AC-38） | 已實作 | 真實 Enter／Space／點擊、受控接受與拒絕全過                            |
| FIX-2（AC-16、AC-53） | 已實作 | rev 4 公式；佔寬捲軸測試在正式 `style-browser` 執行                    |
| O-3（AC-33 rev 4）    | 已實作 | 預設登出收合提示；consumer `sidebarFooter` 不掛                        |
| O-6                   | 已實作 | changeset、MIGRATION 改 `navbarLeft`                                   |
| SSR 衛生              | 已實作 | `Table`、`nav-hint` 改用 isomorphic helper；node `renderToString` 測試 |

### 範圍外／交 orchestrator

- bundle full 剩 1,485 B headroom（98.1%），主要來自其他 change 合併；本輪 −23 B。
- `vitest.config.ts` 的新 instance 屬測試設施變更，CI 指令不用改。驗證者的 CDP project 可保留作 accname 檢查；AC-53 的捲軸情境已有正式守門。

### 下一步

交 orchestrator 合併 `fix/c-round01` 到 `feat/0.26`，進入 Verify round-02。
