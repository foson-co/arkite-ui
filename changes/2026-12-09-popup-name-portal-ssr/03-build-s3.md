# 03 Build — S3：文件、生成檔、changeset、bundle 量測

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- 在整合分支 `feat/0.27` 上做（起點 `f621a41`：已合入本 change 的 S1 `2cbf6a9`、S2 `e4f9568`，以及 bundle-budget、0.27-structure S1 到 S3）。主工作目錄、沒有其他 agent 同時執行；未 push、未 merge
- 與 0.27-structure 的 S4 同一輪；兩者共用 `MIGRATION.md` 的 `## v0.26.x → v0.27.0` 小節與同一個文件 commit

## Commit

| SHA       | 內容                                                                                                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `721ee55` | `DESIGN.md` 的 `keepMounted` 規則加一句（render 期間不碰 `document`／`window`、portal 只在 `useIsClient` 為 true 後呼叫、守門測試 `src/components/portal-ssr.guard.test.ts`）；`MIGRATION.md`；`Accessibility.mdx`；`llms-full.txt` 重產 |
| `f65a8f5` | `Accessibility.mdx` 修正：`"<field name> …"` 被 MDX 當成 JSX，Storybook 無法索引（所有 vitest project 起不來）；改成文字敘述                                                                                                             |
| `4eb4984` | `.changeset/popup-name-portal-ssr.md`（minor）                                                                                                                                                                                           |
| 本檔      | 本紀錄與 README status                                                                                                                                                                                                                   |

## Baseline

見 `changes/2026-12-09-0.27-structure/03-build-s4.md`（同一個起點、同一輪）：lint、typecheck、build 通過；`verify-tree-shaking` 只有 `export-sizes` 快照過期（bundle-budget 的整合事項，已重產）。

## 實作

- **`.changeset/popup-name-portal-ssr.md`**（AC-42）：minor（D7）。calendar 彈出層名稱改為「<欄位名稱> Select date range」、以舊名稱查詢**有欄位名稱**的彈出層的測試要改（沒有欄位名稱者不變）；`Modal`／`ConfirmDialog`／`DeleteConfirmDialog`／`AnimatedModal`／`AnimatedDrawer` 伺服器端不再丟錯、伺服器端不輸出對話框、hydration 後才出現、可移除 `ssr: false` 類 workaround；純 client 端時序不變。
- **`MIGRATION.md`**（AC-43）：`## v0.26.x → v0.27.0` 第二個 `###`「缺陷修正」：兩列變更表＋「需要你處理或確認的情況」；v0.25.x → v0.26.0 第 8 列 calendar 名稱加註「0.27.0 起帶欄位名稱，見 v0.26.x → v0.27.0」。
- **`src/stories/docs/Accessibility.mdx`**（AC-43）：Enforced by CI 表的 Popups 列，calendar variant 改為「欄位名稱 + Select date range」（沒有名稱時只有 Select date range）；新增一列「Dialogs render on the server without errors」，執行方式寫 node 環境 `renderToString`＋jsdom `hydrateRoot` 測試與 `portal-ssr.guard.test.ts`。
- **`DESIGN.md`**（AC-43）：API conventions 的 `keepMounted` 一條加上規則與守門測試名稱。
- **生成檔**（AC-40、AC-41）：`pnpm build` 重產 `llms-full.txt`（只有 `DESIGN.md` 的改動）；`api-report.txt`、`bundle-isolation.txt` 沒有因本 change 而變（`api-report.txt` 對 `e58f2fc` 的差異全屬 0.27-structure 的 `CardLink`／`badge`）。

## 實作層決策

1. **遷移表的影響元件不列 `Drawer`**：Proposal 2.2 查證 `Drawer` 以 `isVisible` state 擋住，0.26.x 本來就不丟錯；表格註明「`Drawer` 原本就不丟錯」。`DESIGN.md` 與 `Accessibility.mdx` 描述的是保證（含 `Drawer`），所以列入。
2. **不寫「SSR 快照要更新」**：0.26.x 中沒丟錯的組合（關閉、或 `Drawer`）伺服器端本來就輸出空字串，快照不會變。
3. **`Accessibility.mdx` 不能寫 `<field name>`**：MDX 會把它當 JSX 解析（第一次全套回歸時所有 vitest project 因 Storybook 索引失敗而起不來，`f65a8f5` 修正）。`MIGRATION.md`、changeset 是純 markdown，不受影響。

## Bundle（AC-45）

量測方式：暫時 git worktree 在 `717a747`（`src/` 與 v0.26.0 相同）跑 `tsup`，與 `feat/0.27` 的 `pnpm build` 產物比對；找出含各元件定義的 chunk，`gzip -c`（預設等級）與 `gzip -9c`。量完已移除 worktree。

| chunk                             | 基準 raw／gz／gz-9   | 整合後 raw／gz／gz-9 | 增量 gz（gz-9）  | 上限         |
| --------------------------------- | -------------------- | -------------------- | ---------------- | ------------ |
| `DateRangePicker`                 | 48,456／7,960／7,842 | 49,711／8,221／8,106 | **+261**（+264） | ≤ 500，過    |
| `Modal`                           | 7,286／2,232／2,220  | 7,439／2,264／2,254  | **+32**（+34）   | ≤ 300，過    |
| `AnimatedModal`＋`AnimatedDrawer` | 21,737／4,372／4,346 | 21,990／4,422／4,402 | **+50**（+56）   | ≤ 300，過    |
| `ConfirmDialog`                   | 4,504／1,471／1,466  | 4,504／1,469／1,464  | −2               | —            |
| `use-is-client`（新共用 chunk）   | —                    | 361／255／255        | +255             | Plan 估 ~150 |

`DateRangePicker` chunk 的 +261 B gz 高於 Plan 估計（+0.15 KB），在 0.5 KB 上限內，與 S1 紀錄的 +262 一致（gzip 版本差 1 B）。`label-text` 沒有新增共用 chunk（同 chunk 的 `DatePicker` 已引入）。`use-is-client` chunk 比 S2 紀錄的 237 B 多 18 B：S2 用另一台 gzip 量測的 level 9，raw 相同（361）。

逐 export 尺寸（bundle-budget 的 `bundle-sizes.txt`，`61144bc`）：`DatePicker`／`DateRangePicker` +166、`Modal` 系 +58 到 +67、`ConfirmDialog`／`DeleteConfirmDialog` +58／+59，都在容差內。

## 全套回歸

與 0.27-structure S4 同一輪，結果見 `changes/2026-12-09-0.27-structure/03-build-s4.md`「全套回歸」：lint、typecheck、`unit`、`keyboard-browser`、`style-browser`、`storybook`、`pnpm ci:react19`（三個 job）、`verify:treeshake`、`verify-changesets`、`check-changes` 全部通過。Plan S2 提醒的計時型 property 測試（`popup-naming` AC-38、`layout-contract` AC-09、`DataTable` AC-20）在機器空閒時 React 18 與 19 都一次通過。

## 收斂比對（AC-40 到 AC-45）

| AC    | 狀態   | 證據                                                                                                             |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------------- |
| AC-40 | 已實作 | `api-surface.test.ts` 通過；`api-report.txt` 沒有本 change 的差異（`useIsClient` 不匯出）                        |
| AC-41 | 已實作 | `verify:treeshake` PASS；`bundle-isolation.txt` 對 `e58f2fc` 無差異；`pnpm build` 後 `llms*.txt` 與提交版本一致  |
| AC-42 | 已實作 | `.changeset/popup-name-portal-ssr.md` minor；`verify-changesets` 見全套回歸                                      |
| AC-43 | 已實作 | `MIGRATION.md`、v0.26.0 第 8 列加註、`Accessibility.mdx` 兩處、`DESIGN.md` `keepMounted` 一句                    |
| AC-44 | 已實作 | `focus-source.test.ts`、`a11y-overrides.test.ts`、`i18n-literals.test.ts` 本 change 未改且全套通過（見全套回歸） |
| AC-45 | 已實作 | 上表                                                                                                             |
