# 02 Plan：無障礙第一批修正

revision: 1
based_on_design_revision: 1

所有路徑相對於 repo 根目錄。不引用行號，以 symbol 定位。

## Baseline（實作者開工前記錄於 `03-build.md`）

在工作分支（自 `54af28f`）跑一次並記錄：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser`、`pnpm vitest run --project style-browser`、`pnpm vitest run --project storybook`、`pnpm build`。計時型測試若列為既有失敗，依 change-lifecycle 附原驗收數值。另在 `54af28f` 擷取基準：對話框家族有 `title`／有關閉鈕時的 header `outerHTML`（去除 `useId` id，AC-13）、`ConfirmDialog` 標題／說明／圖示容器的 `className`（AC-05）、S4 各元件的 `className`（AC-56）。

## 切片

### S1 — 對話框命名（`Modal` 家族、`ConfirmDialog`、`SheetSelect`、開啟狀態 story）

- **檔案與 symbol**
  - `src/components/modal/Modal.tsx`：`Modal` 解構四個語意屬性、對話框元素的屬性計算、header 條件（Design 3.1）；JSDoc 一句。
  - `src/components/drawer/Drawer.tsx`：`Drawer`，同上。
  - `src/components/motion/AnimatedModal.tsx`：`AnimatedModal`，同上。
  - `src/components/motion/AnimatedDrawer.tsx`：`AnimatedDrawer`，同上。
  - `src/components/confirm-dialog/ConfirmDialog.tsx`：`ConfirmDialog` 的 `useId`、傳給 `Modal` 的 `role`／`aria-labelledby`／`aria-describedby`、`<h3>`／`<p>` 的 id。
  - `src/components/sheet-select/SheetSelect.tsx`：`SheetSelect` 的 `headingId`、`<Drawer>` 與 listbox 的命名（Design 3.1）。
  - 測試：`ConfirmDialog.test.tsx`（AC-01 到 AC-05）、`Modal.test.tsx`／`Drawer.test.tsx`／`Motion.test.tsx`（既有不改，AC-13）、新 `src/components/modal/dialog-naming.test.tsx`（四元件參數化與 property，AC-06 到 AC-12；放在 `modal/` 下由實作者決定，須在 `unit` project 內）、`SheetSelect.test.tsx`（AC-14 到 AC-16）、AC-18 的 `composeStories` 測試（可放在同一新檔）。
  - Story：`src/stories/feedback/{Modal,Drawer,AnimatedModal,AnimatedDrawer,ConfirmDialog}.stories.tsx`、`src/stories/form/SheetSelect.stories.tsx` 各加 play（Design 3.5）；不加 `parameters.a11y`。
- **相依**：無。`Modal` 的屬性路由必須先於 `ConfirmDialog`（同 slice 內第一個 commit）；`SheetSelect` 依賴 `Drawer` 的路由，排在 `Drawer` 之後。
- **完成定義**：AC-01 到 AC-18 綠；`a11y-overrides.test.ts` 不改即通過。
- **Rollout／rollback**：隨下一個 minor；revert 本 slice commits。
- **可並行**：可與 S2、S4 並行（不共用檔案；S3 也不共用）。

### S2 — `isInteractiveTarget` 與 `DataTable`（點擊過濾＋展開鈕 ARIA）

`DataTable.tsx` 同時有 #22 的點擊過濾與展開鈕 ARIA，兩者放同一 slice，避免兩個 worktree 改同一段 JSX。

- **檔案與 symbol**
  - `src/utils/interactive-target.ts`（新，內部）：`isInteractiveTarget`、`INTERACTIVE_SELECTOR`。
  - `src/utils/interactive-target.test.ts`（新）：AC-27。
  - `src/components/data-table/DataTable.tsx`：`DataTable` 內 body `TableRow` 的 `onClick`；展開鈕的 `aria-expanded`／`aria-controls`；展開列 `TableRow` 的 id；`useId` 的 `tableId`。`onKeyDown` 不改。
  - 測試：`DataTable.test.tsx`（AC-20 到 AC-22、AC-24 到 AC-26）、`DataTable.keyboard.test.tsx`（AC-23 新增「`<tr>` 無 `role`」斷言，既有不改）。
- **相依**：無。helper 與其測試是本 slice 的第一個 commit，S3 依賴這個 commit。
- **完成定義**：AC-20 到 AC-27 綠；`DataTable.style.test.tsx` 不改即通過。
- **Rollout／rollback**：隨下一個 minor；revert。S3 已合併時，先 revert S3 再 revert S2（S3 import helper）。
- **可並行**：與 S1、S4 並行。

### S3 — `Card`、`Tree`、`FileUpload` 的點擊與鍵盤

- **檔案與 symbol**
  - `src/components/card/Card.tsx`：`Card` 的 `onClick` 包裝（Design 3.3）。
  - `src/components/tree/Tree.tsx`：`TreeNodeRow` 的 `onClick`（helper）與 `onKeyDown`（target 檢查）。
  - `src/components/file-upload/FileUpload.tsx`：`FileUpload` 拖放區的 `onClick`（helper）與 `onKeyDown`（target 檢查）。`FileUploadButton`、隱藏 input 不動。
  - 測試：`Card.test.tsx`（AC-30 到 AC-32；改寫「Click bubbling … consumer's stopPropagation」註解，斷言不改）、`Tree.test.tsx`＋新 `Tree.keyboard.test.tsx`（AC-33 到 AC-35）、`FileUpload.test.tsx`＋鍵盤案例放進 `keyboard-browser` 可跑的檔案（AC-36、AC-37）。
  - 文件：`DESIGN.md` component selection 表「Whole card/row clickable」一列及相關說明（AC-38）。這一列同時描述 S2 的 `DataTable`，由本 slice 統一改寫。
- **相依**：S2 的 helper commit（以 rebase 到含該 commit 的分支，或 cherry-pick 該 commit 開工）。
- **完成定義**：AC-30 到 AC-38 綠；`Card.style.test.tsx`、a11y-semantics 留下的 `FileUpload` 既有測試不改即通過。
- **Rollout／rollback**：隨下一個 minor；revert。
- **可並行**：helper commit 存在後，可與 S1、S2 其餘部分、S4 並行。

### S4 — 展開／收合控制項的 ARIA 與 `AdminLayout` 焦點移交

- **檔案與 symbol**
  - `src/components/sidebar/Sidebar.tsx`：`Sidebar`（`sidebarId`、`<aside id>`、新的內部 `SidebarIdContext`，不由 `sidebar/index.ts` 匯出）、`SidebarToggle`（`aria-expanded`、`aria-controls`）。`SidebarContextValue`、`useSidebar` 不動。
  - `src/components/admin-layout/AdminLayout.tsx`：`SidebarBrand`（品牌展開鈕的 `aria-label`／`aria-expanded`／`aria-controls`、兩個 ref、`pendingFocus` 焦點移交）。`SidebarIdContext` 從 `sidebar/Sidebar.tsx` 以內部 named export 取得（不經 `sidebar/index.ts`）。
  - `src/components/collapsible-section/CollapsibleSection.tsx`：`CollapsibleSection` 的 `contentId`、`aria-controls`。
  - 測試：`Sidebar.test.tsx`（AC-50、AC-51、AC-56）、`AdminLayout.test.tsx`（AC-52、AC-53）、新 `AdminLayout.keyboard.test.tsx`（AC-54）、`CollapsibleSection.test.tsx`（AC-55）。
- **相依**：無。
- **完成定義**：AC-50 到 AC-56 綠；`src/theme/current-marker.style.test.tsx`、`focus-composite.style.test.tsx` 中側欄相關既有案例不改即通過。
- **Rollout／rollback**：隨下一個 minor；revert。
- **可並行**：與 S1、S2、S3 並行。

### S5 — 文件、生成檔、changeset

- **檔案**：`.changeset/<name>.md`（minor，AC-62）、`MIGRATION.md`（新一節，AC-63）、`src/stories/docs/Accessibility.mdx`（「Enforced by CI」表兩列，AC-63）、`llms.txt`／`llms-full.txt`（`pnpm build` 產生，AC-61）、`api-report.txt`／`bundle-isolation.txt`（應不變，AC-60、AC-61）。
- **相依**：S1 到 S4 完成。
- **完成定義**：AC-60 到 AC-64 綠；全部 project、lint、typecheck、build 綠；`check-changes` 0 錯誤。
- **Rollout／rollback**：隨下一個 minor（D18：發版時機不在本 change 決定）；文件 revert 即可。

## 建議順序

```text
S1 ───────────────────────┐
S2(helper commit) ─┬─ S2 其餘 ─┤
                   └─ S3 ──────┼─ S5
S4 ───────────────────────┘
```

四個 worktree 可同時開：S1、S2、S4 從 `54af28f` 開；S3 等 S2 第一個 commit 推上去後，從那個 commit 開。

## 檔案重疊

**本 change 內**

| 檔案                                                                | 涉及的 slice       | 處理                                                                                                    |
| ------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------- |
| `src/components/data-table/DataTable.tsx`                           | S2 only            | 點擊過濾與展開 ARIA 刻意併在 S2，避免同段 JSX 兩邊改                                                    |
| `src/utils/interactive-target.ts`                                   | S2 建立、S3 import | S3 不修改此檔；若 S3 發現選擇器需要調整，回 Design 修訂並在 S2 改                                       |
| `src/components/drawer/Drawer.tsx`                                  | S1 only            | `SheetSelect` 只用 `Drawer` 的新行為，不改 `Drawer.tsx` 以外的 Drawer 程式                              |
| `DESIGN.md`                                                         | S3（AC-38）        | S2 不改 `DESIGN.md`；S1、S4 若要在 `DESIGN.md` 補一句，交給 S5 統一處理，避免多個 worktree 改同一份文件 |
| `src/stories/docs/Accessibility.mdx`、`MIGRATION.md`、`.changeset/` | S5 only            | 各 slice 在 `03-build.md` 留下要寫的內容，S5 匯整                                                       |
| `src/components/sidebar/Sidebar.tsx`、`AdminLayout.tsx`             | S4 only            | —                                                                                                       |

**與其他 change**：目前 `changes/` 下沒有進行中的 change（其餘皆 `complete`／`deployed`）。第二批（另開）會改 `DataTable.tsx`、`CollapsibleSection.tsx`、`Modal.tsx`、`ConfirmDialog.tsx`、`Combobox.tsx`，應以本批合併後的 main 為 base（Proposal R8）。

## Readiness check

**每條 AC 對應的 slice**

| AC             | Slice                                                 |
| -------------- | ----------------------------------------------------- |
| AC-01 到 AC-18 | S1                                                    |
| AC-20 到 AC-27 | S2                                                    |
| AC-30 到 AC-38 | S3                                                    |
| AC-50 到 AC-56 | S4                                                    |
| AC-60 到 AC-64 | S5（AC-60、AC-61、AC-64 在每個 slice 也必須維持綠燈） |

共 47 條 AC（S1：18、S2：8、S3：9、S4：7、S5：5）。每個 slice 的完成定義都引用了 AC ID（見各 slice）。

**Design 不變量的測試策略**：I-1（fast-check＋例舉，S1）、I-2、I-3（參數化例舉＋fast-check，S1）、I-4（fast-check 元素集合＋portal 例舉，S2、S3）、I-5（`unit`＋`keyboard-browser` 鍵盤測試，S2、S3）、I-6（helper 對參考實作的 fast-check，S2）、I-7、I-8（`aria-controls` 存在性與雙實例 id，S2、S4）、I-9（`api-surface.test.ts`、`Object.keys(useSidebar())`、helper 不匯出，S2、S4、S5）。全部有對應測試（Design 第 8 節），並附突變建議。

**與 producer 規範的衝突檢查**

- 安全：無觸發（Proposal 第 5 節）。
- 公開 API：不新增匯出、不改型別、不新增 locale 鍵；`api-report.txt` 與 `bundle-isolation.txt` 不變（AC-60、AC-61）。新增的 `interactive-target.ts` 與 `SidebarIdContext` 為內部，不經 `src/index.ts` 或元件 `index.ts` 匯出，與既有 `field-a11y.ts`、`sidebar-item-parts.tsx` 同一慣例。
- 設計契約（`DESIGN.md`）：「Whole card/row clickable」仍指向 `Card onClick`／`DataTable onRowClick`，只補行為說明（AC-38）；`ConfirmDialog` 仍是確認情境的唯一推薦元件；不新增 focus 樣式，`focus-source.test.ts` 例外表不變（AC-64）。
- Storybook a11y 守門：不新增 override（AC-17），符合 `a11y-overrides.test.ts`「新 override 須經 change design 決定」的規則。
- 元件庫邊界（shared memory `library-boundaries.md`）：不引入路由、權限或業務邏輯。
- 生成檔：`llms.txt`、`api-report.txt`、`bundle-isolation.txt` 由生成流程產生，不手改。
- 尚未解決：Proposal 的 D2、D5、D7、D10、D16（Q1 到 Q5）需閘門 A 裁決。裁決與建議不同時，回修 Proposal／Design 後重做本檢查；特別是 D7 選 (a) 時本 change 升 Full，需加 `Combobox` slice、改寫 AC-60，並補 Release 文件。
