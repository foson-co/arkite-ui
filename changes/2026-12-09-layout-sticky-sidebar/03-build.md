# 03 Build：AdminLayout 版面契約

based_on_proposal_revision: 3
based_on_design_revision: 3
based_on_plan_revision: 3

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
