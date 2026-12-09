# 02 Plan：0.27 結構性無障礙修正

revision: 2
based_on_design_revision: 2

所有路徑相對於 repo 根目錄。不引用行號，以 symbol 定位。

## Baseline（實作者開工前記錄於 `03-build.md`）

整合 base：自 main `e58f2fc`（v0.26.0）開整合分支 `feat/0.27-structure`；S1、S2、S3 各自從它開 worktree 分支（`feat/0.27-s1`、`feat/0.27-s2`、`feat/0.27-s3`），完成後以 `--no-ff` 合併回整合分支，S4 在整合分支上做。若平行的預算 change 先合併進 main，整合分支先 rebase 再開 slice。

在整合分支跑一次並記錄：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser`、`pnpm vitest run --project style-browser`、`pnpm vitest run --project storybook`、`pnpm build`、`pnpm verify:treeshake`（`full` 基準 75,619）、`pnpm ci:react19`。計時型測試若列為既有失敗，依 change-lifecycle 附原驗收數值。

另擷取基準（去除 `useId` 產生的 id，三種格式都正規化）：沒有 `onClick` 的 `Card`（含 `CardHeader`／`CardContent`／`CardFooter`）`outerHTML`（AC-15）；`TabsTrigger` 有無 `icon`／`disabled` 的 `outerHTML`（AC-55）；`Tree` 被選取列與一般列的 class（AC-38）。

## 切片

每個 slice 從型別、實作、測試到 story 自成一條。S1、S2、S3 互不相依、可平行；S4 在三者合併後。

### S1 — `Card`：`CardLink` 與代理點擊

- **檔案與 symbol**
  - `src/components/card/Card.tsx`：新增 `CardLinkProps`、`CardLink`、模組常數 `CARD_LINK_CLASS`；`Card` 根元素的 click 處理（`onClick` 路徑前的 dev 檢查、無 `onClick` 時的 `proxyToCardLink`）、`className` 加 `has-[.arkite-card-link]` 三組 class 與 `focusRingCardLink`；`Card` JSDoc 的選用規則（Design 3.1，AC-61 的元件部分）。
  - `src/utils/focus.ts`：新增 `focusRingCardLink`。
  - `src/utils/interactive-target.ts`：`INTERACTIVE_SELECTOR` 的註解改為「tests and the Card dev check」（不改值）。
  - `src/theme/focus-source.test.ts`：`OUTLINE_ON_WRAPPER` 新增 `card/Card.tsx`；`src/theme/__fixtures__/focus-source-scan.ts` 的 helper 名單加 `focusRingCardLink`。
  - 測試：`src/components/card/CardLink.test.tsx`（新，AC-01 到 AC-05、AC-10 到 AC-12、AC-14、AC-16）；`src/components/card/CardLink.keyboard.test.tsx`（新，AC-06 與 Chromium 名稱）；`src/components/card/Card.style.test.tsx`（追加 AC-07、AC-08）；`Card.test.tsx` 只追加 AC-15 的 `outerHTML` 基準比對，既有區塊不改（AC-13）。
  - Story：`src/stories/layout/Card.stories.tsx` 新增 `LinkCard`（AC-09）；既有 `Interactive` 不改。
- **相依**：無。
- **預算上限**：`full` 邊際 ≤ 400 gzip bytes（估 +323）。
- **完成定義**：AC-01 到 AC-16 綠；`card/click-filtering.acceptance.test.tsx` 的 Card 區塊與 `tree/click-filtering.acceptance.keyboard.test.tsx` 的 AC-32 不改即通過；`api-report.txt` 以 `pnpm build` 重產後只多 `CardLink`、`CardLinkProps`；`verify:treeshake` 通過且邊際值寫入 `03-build.md`。revision 2（使用者 2026-12-09 核准）：`Card.test.tsx`「has no shadow by default」依 Design 3.1 的 AC-15 例外收窄為略過 `has-[.arkite-card-link…]` class（獨立 commit `b9193c1`），不算違反「既有斷言不改」。
- **Rollout／rollback**：隨 0.27.0；revert 本 slice commits 即回到 v0.26.0 的 Card（`CardLink` 匯出消失，僅影響已採用的 consumer）。
- **可並行**：與 S2、S3 並行。與 S2 都會碰 `focus-source.test.ts` 與 `focus-source-scan.ts`（見檔案重疊）。

### S2 — `Tree`：APG Tree View

順序固定為三個 commit：

1. **量測工具**：`src/test-commands.ax.ts` 的 `getAXName` 回傳加 `properties`（Design 8；revision 2 起為 opt-in `{ properties: true }`）；`src/test-commands.ax.keyboard.test.tsx` 追加一條：靜態 `treeitem` 的 `level`／`checked`／`expanded` 讀得到（重現 Proposal 2.6 的 spike）。
2. **結構與鍵盤**：`src/components/tree/Tree.tsx`——`renderNodes` 改兩段（`rows`）、`activeKey` state 與 `tabStopKey` 推導、`TreeNodeRow` 的 `tabIndex`／`aria-level`／`aria-setsize`／`aria-posinset`／`aria-selected`／`aria-checked`、`onFocus`、`onKeyDown` 狀態機（Design 3.2 表）；`TreeCheckbox` 改 `aria-hidden` 的 `span`；展開鈕改 `aria-hidden` 的 `span`；移除 `TreeNodeRow` 內的 `useLocale`。
3. **清理與文件內嵌**：`src/utils/focus.ts` 移除 `focusRingOnAccent`；`src/theme/__fixtures__/focus-source-scan.ts` 名單移除它；`src/locale/types.ts` 的 `tree` 欄位 JSDoc（AC-41）。

- **測試改寫清單**（改寫的斷言逐條在 commit 訊息列出「舊斷言 → 新斷言 → 對應 AC」，其餘斷言不得改）：

  | 檔案                                                                   | 改寫                                                                                                                                                                                                                                                                                                                                              | 不得改                                              |
  | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
  | `src/components/tree/Tree.test.tsx`                                    | 以 `getAllByRole('checkbox')`／`getByRole('checkbox', …)` 找勾選框的案例改為點勾選框視覺元素（`treeitem` 內的 `aria-hidden` span）並斷言 `treeitem` 的 `aria-checked`；以 `getByRole('button', …)` 找展開鈕者同理；「Enter on a focused checkbox」改為 AC-26／AC-27；斷言未選節點 `aria-selected="false"` 處改為「沒有 `aria-selected`」（AC-31） | 連動結果、受控／非受控、棄用別名、選取 marker class |
  | `src/components/tree/Tree.keyboard.test.tsx`                           | 「Space on a focused checkbox」改為「Space on a focused treeitem in checkable mode」（AC-27）                                                                                                                                                                                                                                                     | 「Enter on the focused tree item still selects it」 |
  | `src/components/card/click-filtering.acceptance.test.tsx`（Tree 區塊） | AC-33（0.26.0）兩條改為對 `treeitem` 的 Enter（選取）／Space（勾選）；AC-35（0.26.0）中「item Space selects」在勾選模式改為勾選、`getByRole('checkbox'／'button')` 改點視覺元素                                                                                                                                                                   | 0.26.0 AC-34 整條；Card 與 FileUpload 區塊          |
  | `src/components/tree/click-filtering.acceptance.keyboard.test.tsx`     | 檔內 Tree 勾選框案例（以 `role="checkbox"` 聚焦者）改為 `treeitem`                                                                                                                                                                                                                                                                                | AC-34（label 內按鈕 Enter）、AC-23、AC-32、AC-36    |
  | `src/theme/focus-composite.style.test.tsx`                             | 「Tree checkbox」改為勾選模式 `treeitem` 的外框；「a pointer click on a Tree checkbox draws no frame」改為點勾選框視覺元素後 `treeitem` 沒有 `:focus-visible` 外框                                                                                                                                                                                | 「Tree row and DataTable sort button」              |
  | `src/theme/link-selected.style.test.tsx`（Tree 區塊）                  | 只在斷言 `aria-selected="false"` 處改為「沒有 `aria-selected`」；revision 2（使用者 2026-12-09 核准）：「have no bar — at rest, hovered, or focused」的焦點取得改為先 `tabTo` 停點、再以真實 `{ArrowDown}` 移到非選取列（AC-20 後 Tab 到不了非停點列），bar／陰影／邊框斷言不變                                                                   | 選取列 bar、對比量測                                |

- **新測試**：`src/components/tree/Tree.apg.test.tsx`（`unit`，AC-20、AC-22 到 AC-33、AC-35 到 AC-38、AC-41，含 AC-21／AC-30 的 fast-check 大 `numRuns`）；`src/components/tree/Tree.apg.keyboard.test.tsx`（`keyboard-browser`，真實輸入的焦點落點、AC-21 小 `numRuns`、AC-34、AC-36，Chromium `level`／`checked`／名稱）；`Tree` 外框 AC-40 放在 `focus-composite.style.test.tsx`。
- **Story**：`src/stories/data-display/Tree.stories.tsx` 新增 `KeyboardNavigation`（AC-39）；既有四個 story 不改程式。
- **相依**：無（commit 2 依 commit 1）。
- **預算上限**：`full` 邊際 ≤ 700 gzip bytes（估 +603，扣除移除項）。
- **完成定義**：AC-20 到 AC-41 綠；上表「不得改」欄的斷言原樣通過；`api-report.txt` 無差異；`verify:treeshake` 通過且邊際值寫入 `03-build.md`。
- **Rollout／rollback**：隨 0.27.0；revert 本 slice commits 回到 v0.26.0 的 Tree（測試改寫一併 revert）。
- **可並行**：與 S1、S3 並行。

### S3 — `TabsTrigger` badge

- **檔案與 symbol**
  - `src/components/tabs/Tabs.tsx`：`TabsTriggerProps` 新增 `badge`、`badgeLabel`（JSDoc，Design 3.4）；`TabsTrigger` 解構 `badge`、`badgeLabel`、`aria-describedby`，渲染 badge `span` 與 `hidden` 的 label `span`，`aria-describedby` 放在 `{...props}` 之後；import `mergeDescribedBy`（`src/utils/field-a11y.ts`）。
  - 測試：`src/components/tabs/Tabs.test.tsx` 新 `describe('TabsTrigger badge')`（AC-50 到 AC-55 的 DOM 部分、AC-55 基準比對）；`src/components/tabs/Tabs.keyboard.test.tsx`（新，AC-50 到 AC-52 的 Chromium 名稱與描述，`getAXName`——只用既有的 `name`／`description` 欄位，不依賴 S2 的擴充）。
  - Story：`src/stories/navigation/Tabs.stories.tsx` 新增 `WithBadges`（AC-56）。
- **相依**：無。
- **預算上限**：`full` 邊際 ≤ 180 gzip bytes（估 +141）。
- **完成定義**：AC-50 到 AC-56 綠；`Tabs.test.tsx` 既有斷言不改即通過；`api-report.txt` 只多 `TabsTriggerProps` 兩個欄位；`verify:treeshake` 通過且邊際值寫入 `03-build.md`。
- **Rollout／rollback**：隨 0.27.0；revert 本 slice commits。
- **可並行**：與 S1、S2 並行。

### S4 — 文件、生成檔、changeset、預算總結

- **檔案**：`DESIGN.md`（AC-60：選型表「Whole card/row clickable」、「Clickable containers」、focus 一節的 `CardLink` 與 `Tree` 展開鈕段落、`Tree` 鍵盤、`Tabs` badge）；`MIGRATION.md` 新增 `## v0.26.x → v0.27.0`（AC-64）；`.changeset/<name>.md`（minor，AC-63）；`src/stories/docs/Accessibility.mdx` 若有 Card／Tree 鍵盤描述則同步；`api-report.txt`、`llms.txt`、`llms-full.txt` 以 `pnpm build` 重產（不手改，AC-62）；`bundle-isolation.txt` 應不變（AC-65，若有差異即為缺陷，回到對應 slice）。
- **相依**：S1、S2、S3 合併後。
- **完成定義**：AC-60 到 AC-66 綠；`03-build.md` 記錄 `full` 最終值與三片邊際值；`/Users/wilson/ai-memory/shared/bin/check-changes changes/` 無錯誤。
- **Rollout／rollback**：隨 0.27.0；文件 revert 不影響程式。

## 建議順序

```text
feat/0.27-structure (e58f2fc)
├── S1 (feat/0.27-s1) ─┐
├── S2 (feat/0.27-s2) ─┼── --no-ff 合併（任意順序；建議 S3 → S1 → S2，由小到大，衝突最少的先進）
└── S3 (feat/0.27-s3) ─┘
                         └── S4（整合分支）→ Gate B
```

每片合併後在整合分支跑一次 `pnpm verify:treeshake` 並記錄累計值；累計超過 77,000 或任一片超過上限時停下回報（Proposal D21），不繼續合併下一片。

## 檔案重疊

| 檔案                                                                      | S1                          | S2                                     | S3     | S4       | 處理                                                                                  |
| ------------------------------------------------------------------------- | --------------------------- | -------------------------------------- | ------ | -------- | ------------------------------------------------------------------------------------- |
| `src/components/card/Card.tsx`                                            | 改                          | —                                      | —      | —        | 無重疊                                                                                |
| `src/components/card/click-filtering.acceptance.test.tsx`                 | 不改（Card 區塊不得改）     | 改 Tree 區塊                           | —      | —        | 不同 `describe` 區塊；S2 不得碰 Card／FileUpload 區塊                                 |
| `src/components/tree/click-filtering.acceptance.keyboard.test.tsx`        | 不改（AC-32 不得改）        | 改 Tree 勾選框案例                     | —      | —        | 同上                                                                                  |
| `src/utils/focus.ts`                                                      | 新增 `focusRingCardLink`    | 移除 `focusRingOnAccent`               | —      | —        | 不同 export；後合併者 rebase 時保留兩者的改動                                         |
| `src/theme/__fixtures__/focus-source-scan.ts`                             | 名單加一項                  | 名單減一項                             | —      | —        | 同一陣列的不同元素；後合併者手動解衝突                                                |
| `src/theme/focus-source.test.ts`                                          | `OUTLINE_ON_WRAPPER` 加一筆 | 不改（若掃描結果變動，回報而非加例外） | —      | —        | AC-66：Tree 不得新增例外                                                              |
| `src/theme/focus-composite.style.test.tsx`                                | 不改                        | 改 Tree 案例                           | —      | —        | 無重疊                                                                                |
| `src/test-commands.ax.ts`                                                 | 只呼叫                      | 擴充回傳                               | 只呼叫 | —        | 擴充向後相容；S1、S3 只用 `role`／`name`／`description`                               |
| `src/components/tabs/Tabs.tsx`                                            | —                           | —                                      | 改     | —        | 無重疊                                                                                |
| `src/locale/types.ts`                                                     | —                           | JSDoc                                  | —      | —        | 無重疊                                                                                |
| `DESIGN.md`、`MIGRATION.md`、`.changeset/`、`api-report.txt`、`llms*.txt` | —                           | —                                      | —      | 改／重產 | 只由 S4 改；S1、S3 的 `api-report.txt` 差異在各自分支重產以驗證，合併時以 S4 重產為準 |
| `scripts/verify-tree-shaking.mjs`                                         | —                           | —                                      | —      | —        | 本 change 不改；平行預算 change 若改它，與本 change 無衝突                            |

**與平行預算 change**：可能同改 `DESIGN.md` 的預算段落（第 285 行附近 "whole library stays under 77 kB"）。S4 不改該段落；若預算 change 調了 LIMITS，S4 的 AC-65 改讀為「≤ 新上限」，並在 `03-build.md` 記錄。

## Readiness check

**每條 AC 對應的 slice**

| AC             | Slice                                                         |
| -------------- | ------------------------------------------------------------- |
| AC-01 到 AC-16 | S1                                                            |
| AC-20 到 AC-41 | S2                                                            |
| AC-50 到 AC-56 | S3                                                            |
| AC-60 到 AC-66 | S4（AC-65、AC-66 的預算與既有測試在 S1 到 S3 也必須維持綠燈） |

共 52 條 AC（S1：16、S2：22、S3：7、S4：7）。每個 slice 的完成定義都引用了 AC ID（見各 slice）。

**Design 不變量的測試策略**

| 不變量 | 測試                                                                                                                           | Slice    |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ | -------- |
| I-1    | 例舉：修飾鍵、選取文字、portal、內層按鈕、主要動作本身（click 計數）；突變：拿掉各個 guard                                     | S1       |
| I-2    | 既有 Card 測試不改＋`outerHTML` 基準比對                                                                                       | S1       |
| I-3    | fast-check 操作序列（`unit` 大量、`keyboard-browser` 真實焦點少量）                                                            | S2       |
| I-4    | fast-check 參考模型（隨機樹與展開集合）＋Chromium `level`                                                                      | S2       |
| I-5    | 例舉每個按鍵 × 節點型態（Design 3.2 表逐列）；fast-check 參考模型比對焦點與 `onExpandChange` 呼叫次數                          | S2       |
| I-6    | 例舉：Space 與點勾選框的 `onSelectionChange` 參數相同；fast-check：`aria-checked` 對 `getCheckState`                           | S2       |
| I-7    | 每個 Tree 測試渲染後掃 `treeitem` 內 Tree 自己的元素（排除 label 子樹）不符合 `INTERACTIVE_SELECTOR`；axe `nested-interactive` | S2       |
| I-8    | Chromium 名稱／描述（CDP）＋DOM 的 `aria-describedby` 順序                                                                     | S3       |
| I-9    | `outerHTML` 基準比對（`Card`、`TabsTrigger`）                                                                                  | S1、S3   |
| I-10   | 每片與合併後的 `verify:treeshake`；`bundle-isolation.txt` 不變                                                                 | S1 到 S4 |

**與 producer 規範的衝突檢查**

- 安全：無觸發（Proposal 第 5 節）。`CardLink` 的 `href` 經既有 `renderItemAction` 輸出，與 `Steps`／`Timeline` 相同。
- 公開 API：新增 `CardLink`、`CardLinkProps`、`TabsTriggerProps.badge`／`badgeLabel`；沒有移除或改名；列於 AC-62 與 changeset（AC-63），符合「public API 變更須附 changeset」。內部 helper（`focusRingCardLink`、`INTERACTIVE_SELECTOR`、`mergeDescribedBy`）不經任何 `index.ts` 匯出，與既有慣例相同；移除的 `focusRingOnAccent` 是內部 helper，不在 `api-report.txt`。
- `DESIGN.md` API conventions：`renderLink({ href, children, className, active })` 簽名不變（`CardLink` 不傳 `active`，與 `Timeline` 相同）；布林 props 不加 `is` 前綴；`TreeProps` 不新增 props（D23）。
- `DESIGN.md`「dev 警告不查 parent DOM」：`CardLink` 的 outside-card 警告讀 React context（`CardSurfaceContext`）；Card 的 nested-interactive 警告查的是**自己的子樹**（`e.currentTarget.querySelector`），不是 parent DOM，且只在 dev、只在第一次 click。
- 設計契約：外框只用 `src/utils/focus.ts` 的 recipe；新增的 `OUTLINE_ON_WRAPPER` 一筆是 Gate A 決策（D4、Q4）；`Tree` 不新增例外（AC-66）。狀態色、間距不變。
- Storybook a11y 守門：不新增 override（AC-09、AC-39、AC-56、AC-66）。
- 元件庫邊界（shared memory `library-boundaries.md`）：不引入路由或業務邏輯；`href` 原樣輸出、導覽交給 consumer 的 `renderLink`。路由 tabs 延後（D20），避免為無 consumer 證據的情境擴大 API。
- 生成檔：`api-report.txt`、`llms*.txt`、`bundle-isolation.txt` 由生成流程產生，不手改。
- 預算：`LIMITS.full` 不改（D21）；每片設上限並記錄實測。
- 驗證工具：Chromium 名稱與狀態一律以 CDP 斷言；焦點落點一律以 `vitest/browser` 真實輸入；`keyboard-browser` 維持 `fileParallelism: false`；合併前跑 `pnpm ci:react19`（shared memory `development-and-compatibility.md`）。
- 未解決項目：Proposal Q1 到 Q9 待閘門 A；Q1 若選 stretched link，S1 的 Design 3.1 與 AC-02 到 AC-08 需改寫（revision 2），S2、S3 不受影響。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                      |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                      |
| 2        | 2026-12-09 | 隨 Design revision 2（使用者 2026-12-09 核准）：S1 完成定義加註 AC-15 例外（`b9193c1`）；S2 改寫清單 `link-selected.style.test.tsx` 補列焦點取得方式；S2 commit 1 的 `getAXName` `properties` 改為 opt-in |
