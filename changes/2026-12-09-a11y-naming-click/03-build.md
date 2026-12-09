# 03 Build：無障礙第一批修正（對話框命名、互動後代點擊、展開／收合 ARIA）

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，整合分支 `fix/a11y-naming-click`（base `55e3160`＝閘門 A 規格 commit，其父為 main `54af28f`／0.25.0）
- 工作樹：S1 到 S4 各在獨立 git worktree 開發（分支 `fix/a11y-s1` 到 `fix/a11y-s4`），以 `--no-ff` 合併回整合分支；S5 在整合分支上直接做（無其他 agent 同時使用）
- 未 push；commit 訊息以 `Refs: #21`／`#22` 標注

## 進度

| 切片 | 狀態 | Commit                                                | 合併      | 備註                                                                                   |
| ---- | ---- | ----------------------------------------------------- | --------- | -------------------------------------------------------------------------------------- |
| S1   | 完成 | `cca8b25`、`a1317cf`、`06f47c3`、`a707ee7`、`9d869d5` | `d5c239b` | 對話框屬性路由、`ConfirmDialog` alertdialog、`SheetSelect` 命名、開啟狀態 story、smoke |
| S2   | 完成 | `b569f26`（helper）、`51626c7`                        | `afc41f6` | `isInteractiveTarget`、`DataTable` 點擊過濾與展開鈕 ARIA                               |
| S3   | 完成 | `7026703`、`77112b7`                                  | `94d746f` | 自 `b569f26` 開；`Card`、`Tree`、`FileUpload` 點擊過濾，`DESIGN.md`（AC-38）           |
| S4   | 完成 | `2bc2da9`、`593d271`                                  | `fe1a26f` | `SidebarToggle`／`AdminLayout` ARIA 與焦點移交、`CollapsibleSection`                   |
| S5   | 完成 | `5e892e2`                                             | —         | changeset、`MIGRATION.md`、`Accessibility.mdx`、`llms-full.txt` 重產                   |

合併順序：S1 → S2 → S4 → S3（`git log` 可見）。各 slice 的檔案依 Plan「檔案重疊」表互不重疊，合併無衝突。

## 開工前 baseline

於 `55e3160`（工作樹乾淨）。

| 指令                                         | 結果                                                                                                                                                                                                                                                                  |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                | 通過                                                                                                                                                                                                                                                                  |
| `pnpm test`（`unit`）                        | 1717 通過、15 略過（略過的是需要 `dist` 的測試）                                                                                                                                                                                                                      |
| `pnpm vitest run --project keyboard-browser` | 74 通過                                                                                                                                                                                                                                                               |
| `pnpm vitest run --project style-browser`    | 687 通過                                                                                                                                                                                                                                                              |
| `pnpm vitest run --project storybook`        | **7 個既有失敗**（與 0.25.0 change 記錄的同一組）：`DataTable` 的 Compact + rowClassName、cellStyle heatmap；`Table` 的 Frozen Columns；`WideTable` 三個 story；`ScrollFade` 的 Full Bleed。axe `color-contrast`／`scrollable-region-focusable`，不在本 change 的元件 |

CI 範圍：`.gitlab-ci.yml` 只跑 `unit` 與 `keyboard-browser`／`style-browser`，不跑 `storybook` project。CI 跑的 project 在 baseline 沒有既有失敗。

## 合併後檢查（`94d746f`，S1 到 S4 合併完成）

| 指令                                | 結果              |
| ----------------------------------- | ----------------- |
| `pnpm lint`、`pnpm typecheck`       | 通過              |
| `pnpm test`（`unit`）               | 114 檔、1779 通過 |
| `keyboard-browser`＋`style-browser` | 27 檔、766 通過   |

## 收尾檢查（`5e892e2`）

| 指令                                               | 結果                                                                                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check` | 通過                                                                                                                                |
| `pnpm test`（`unit`）                              | 114 檔、1779 通過（含 `api-surface.test.ts`、`focus-source.test.ts`、`a11y-overrides.test.ts`；build 後 `dist` 存在，無略過）       |
| `pnpm vitest run --project keyboard-browser`       | 9 檔、79 通過（baseline 74；多出的是 S2、S3 新增的 `DataTable`／`Tree`／`FileUpload` 鍵盤測試）                                     |
| `keyboard-browser`＋`style-browser`                | 27 檔、766 通過                                                                                                                     |
| `storybook`：S1 的六個 story 檔                    | 6 檔、25 通過（`Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`、`ConfirmDialog`、`SheetSelect`，play 開啟後 axe 0 violation）  |
| `storybook`：整個 project                          | 427 通過、7 失敗——**與 baseline 同 7 個**（DataTable 2、Table 1、WideTable 3、ScrollFade 1），無新增                                |
| `pnpm build`                                       | 通過；`llms-full.txt` 依 S3 的 `DESIGN.md` 修改（`77112b7`）重產並提交；`llms.txt`、`api-report.txt` 與 `54af28f`（0.25.0）逐字相同 |
| `pnpm verify:treeshake`                            | PASS；`bundle-isolation.txt` 與 0.25.0 無差異                                                                                       |
| `pnpm verify-changesets`                           | 通過（3 個環境警告：無 `.npmrc`、有待處理 changeset、版本等於最新 tag）                                                             |
| `check-changes changes/`                           | 0 錯誤                                                                                                                              |

Plan S5 完成定義的「全部 project 綠」解讀為：CI 跑的 project（`unit`、`keyboard-browser`、`style-browser`）全綠，加上本 change 動到的六個 story 檔全綠；`storybook` project 的 7 個失敗在 `55e3160` 就存在、失敗清單相同、元件不在本 change 範圍，記為既有失敗。Proposal 4.5 末段把 `storybook` 列為每條 AC 的前提，這 7 個既有失敗是否另開處理交 orchestrator。

## 實作決策與與 Design／Plan 的偏離

1. **S1：共用 play helper `src/stories/play-open-dialog.ts`。** 六個 story 的 play 都要「點開觸發鈕、等對話框出現、等動畫結束」，抽成一個 helper：等兩個 animation frame、`getAnimations()` 完成，再輪詢 computed `transform`／`opacity` 直到穩定（framer-motion 不走 Web Animations），上限 3 秒。不是元件程式，不進 `src/index.ts`。
2. **S1：名稱優先序邏輯寫在各元件內**（`Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`），沒有抽共用函式；`aria-describedby` 合併沿用既有 `field-a11y.ts` 的 `mergeDescribedBy`。
3. **S1：smoke 測試檔名 `src/components/modal/dialog-routing.test.tsx`**，`dialog-naming.test.tsx` 這個名稱留給驗證者。S1 改動前後擷取 header／面板 HTML，與 `55e3160` 相同（只差新增的 `aria-*` 落點）。
4. **S2：** fast-check property、`Modal`／`ActionButtons` 的 portal 案例、雙表格 id 案例留給驗證者（屬驗收）。
5. **S3：** 新增 `Tree.keyboard.test.tsx`、`FileUpload.keyboard.test.tsx`（實作所需的鍵盤單元測試）；`FileUploadProps.children` 的 JSDoc 註明是展示內容。JSDoc 文字不出現在 `api-report.txt`（逐字不變）。
6. **S4：`SidebarIdContext` 放在新的內部檔 `src/components/sidebar/sidebar-id-context.ts`，不在 `Sidebar.tsx`。** `sidebar/index.ts` 是 `export *`，放在 `Sidebar.tsx` 會被匯出並進 `api-report.txt`，違反 AC-60／I-9。與 `sidebar-item-parts.tsx` 同一慣例。
7. **S4：`AdminLayout` 以 `onClickCapture` 記錄 `SidebarToggle` 按下時是否持有焦點**，因為 `SidebarToggle` 自己的 `onClick` 會收合側欄，傳 `onClick` prop 會取代它；焦點移交依方向（收合 → 移到展開鈕；展開 → 移到收合鈕）判斷，程式呼叫 `setCollapsed` 不移動焦點。
8. **S5：`Accessibility.mdx` 鍵盤列的數字「74 keyboard specs」改為 79**，反映 S2、S3 新增的鍵盤測試；同時新增 AC-63 要求的兩列。
9. **S5：`MIGRATION.md` 新節標題為 `v0.25.x → v0.26.0`。** D18 不決定發版時機，但不論單獨發或與第二批一起發，下一個 minor 都是 0.26.0；若第二批一起發，該 change 在同一標題下追加自己的小節。

## 收斂比對

| AC             | 狀態   | 說明                                                                                                                                                                                         |
| -------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 到 AC-18 | 已實作 | S1；驗收測試（`dialog-naming.test.tsx`、fast-check）交 Verify                                                                                                                                |
| AC-20 到 AC-27 | 已實作 | S2；fast-check、portal 例舉、雙表格交 Verify                                                                                                                                                 |
| AC-30 到 AC-38 | 已實作 | S3                                                                                                                                                                                           |
| AC-50 到 AC-56 | 已實作 | S4；`AdminLayout.keyboard.test.tsx` 交 Verify                                                                                                                                                |
| AC-60          | 已實作 | `api-report.txt` 與 0.25.0（`54af28f`）逐字相同；`api-surface.test.ts` 通過                                                                                                                  |
| AC-61          | 已實作 | `llms-full.txt` 由 `pnpm build` 重產並提交（差異只來自 `DESIGN.md`）；`llms.txt`、`bundle-isolation.txt` 不變                                                                                |
| AC-62          | 已實作 | `.changeset/a11y-naming-click.md`（minor）涵蓋 AC-62 列出的每一項（含 `DeleteConfirmDialog`、靠冒泡觸發外層的寫法要改、下游 workaround 可移除）；`pnpm verify-changesets` 通過               |
| AC-63          | 已實作 | `Accessibility.mdx`「Enforced by CI」新增「對話框都有名稱／有說明時有 description」與「可點容器忽略互動後代點擊」兩列，各寫執行方式；`MIGRATION.md` `v0.25.x → v0.26.0` 一節內容同 changeset |
| AC-64          | 已實作 | `focus-source.test.ts` 通過，例外表未動（本 change 不改 focus 樣式）                                                                                                                         |

沒有未實作項。

## 未驗證項（交 Verify）

- 各 slice 留給驗證者的驗收測試：`dialog-naming.test.tsx`（AC-01 到 AC-18，含 I-1 到 I-3 的 fast-check）、`isInteractiveTarget` 對參考實作的 fast-check 與 portal 例舉（I-4、I-6）、`DataTable` 雙表格 id（I-7、I-8）、`AdminLayout.keyboard.test.tsx`（AC-54 焦點移交）。
- 螢幕閱讀器實聽（`alertdialog` 名稱與說明的朗讀、焦點移交後的朗讀）不在自動化範圍。

## 範圍外發現（交 orchestrator）

- **`DESIGN.md` 仍寫已棄用的 `Card interactive onClick`。** 「Whole card/row clickable」一列（S3 只在該列後補行為說明）沿用 0.25.0 的 `interactive` 寫法；是否改寫不在本 change 範圍，未動。
- **`storybook` project 的 7 個既有失敗**（見 baseline），CI 不跑；與 0.25.0 change 記錄的清單相同。

## 風險與交接

- **第二批（另開 Full change）** 會改 `DataTable.tsx`、`CollapsibleSection.tsx`、`Modal.tsx`、`ConfirmDialog.tsx`、`Combobox.tsx`，應以本批合併後的 main 為 base（Proposal R8）。`MIGRATION.md` 若同版發布，沿用 `v0.25.x → v0.26.0` 標題追加小節。
- repo 的 pre-commit（lint-staged）用 `git stash` 備份；每次 commit 都正常還原，無殘留。

## 下一步

交 orchestrator：README 狀態維持 `implementing`，由 orchestrator 推進到 Verify。

## round-01 FIX 修正（orchestrator，2026-12-09）

- F1（AC-62）：changeset 的 clickable containers 條目補上「#22 的 capture phase 攔截／只為擋 `onRowClick` 而加的 `stopPropagation` 可以移除」；`Accessibility.mdx` keyboard specs 數字 79 → 91（驗證者新增兩個 keyboard 測試檔後實測 `keyboard-browser` 91 個）。
- 驗證者觀察 1、2 一併修（回歸測試各一條）：`Sidebar id=""` 改用 `||` 退回 `useId`，避免 `aria-controls=""`；`SheetSelect placeholder=""` 且無其他名稱時，面板與 listbox 名稱退回 locale placeholder。
- 觀察 3（iframe 內元素不被 `instanceof Element` 辨識，行為同 0.25.0）列為已知限制，與 R6（Shadow DOM）同列，不修。
