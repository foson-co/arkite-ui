# 02 Plan：無障礙其餘缺陷

revision: 2
based_on_design_revision: 2

所有路徑相對於 repo 根目錄。不引用行號，以 symbol 定位。

## Baseline（實作者開工前記錄於 `03-build.md`）

在工作分支（自 `335d9b8`）跑一次並記錄：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser`、`pnpm vitest run --project style-browser`、`pnpm vitest run --project storybook`、`pnpm build`。計時型測試若列為既有失敗，依 change-lifecycle 附原驗收數值。另在 `335d9b8` 擷取基準：`Alert`、`Toast`、`ToastContainer`、`AnimatedToastContainer`、`TenantSwitcher`（trigger、選項）、`DatePicker`／`DateRangePicker`（彈出層、月份文字、trigger）、`LoadingOverlay`、`FilterBarGroup` 各元素的 `className` 字串（AC-04、AC-09、AC-28、AC-34、AC-39、AC-51、AC-54），以及 `PopoverContent` 未命名時的屬性集合（AC-56）。

## 切片

### S1 — Live region 與關閉鈕在地化（`Alert`、`Toast`、`AnimatedToast`）

- **檔案與 symbol**
  - `src/components/alert/Alert.tsx`：`Alert` 的 role 計算（Design 3.1，維持在 `{...props}` 之前）；**不改關閉鈕**（revision 2，D2 移到 change B）；`AlertProps` 的 JSDoc 一句（不改型別）。
  - `src/components/toast/Toast.tsx`：`Toast` 的 role、關閉鈕 `sr-only` 改 `locale.toast.close`（新增 `useLocale()`）；`ToastContainer` 根元素 live 屬性（Design 3.2）。
  - `src/components/motion/AnimatedToast.tsx`：`AnimatedToastItem` 的 role；`AnimatedToastContainer` 根元素 live 屬性。
  - 新 `src/components/i18n-literals.test.ts`：在地化守門（Design 3.8），含 `Alert.tsx`「Dismiss」的暫時例外（pending change B）。
  - 測試：`Alert.test.tsx`（AC-01、AC-02、AC-04）、`Toast.test.tsx`（AC-05 到 AC-09）、`src/components/motion/Motion.test.tsx`（AC-06 到 AC-08 的 motion 部分）、`src/theme/elevation.style.test.tsx`（`Toast` 查詢改 `status`，AC-09）。`src/theme/focus-composite.style.test.tsx` 不改（AC-64）。
  - Story：`src/stories/feedback/Toast.stories.tsx`、`AnimatedToast.stories.tsx` 加 play（Design 3.9）；`Alert.stories.tsx` 不需 play（初始即渲染）。
- **相依**：無。
- **完成定義**：AC-01、AC-02、AC-04 到 AC-11 綠（AC-03 removed）。
- **Rollout／rollback**：隨與第一批合併的 minor；revert 本 slice commits。
- **可並行**：可與 S2、S3、S4 並行（不共用檔案）。

### S2 — 彈出層語意（`CommandDialog`、`TenantSwitcher`）

- **檔案與 symbol**
  - `src/components/command-palette/CommandPalette.tsx`：`CommandDialog` 的 `aria-modal`、`previouslyFocused` 記錄與還原、對話框元素 `onKeyDown` 的 Tab 限制（Design 3.4）。`Command`、`CommandInput` 等其他 export 不動。
  - `src/components/tenant-switcher/TenantSwitcher.tsx`：`TenantSwitcher` 的 `panelId`、`triggerRef`、trigger 屬性、面板 `onKeyDown`（Escape）、搜尋框 `aria-label`、選項 `aria-current`、`handleSelect` 後聚焦（Design 3.5）。
  - 測試：`CommandPalette.test.tsx`（AC-22、AC-23）、`CommandPalette.keyboard.test.tsx`（AC-20、AC-21，並加入 `keyboard-browser`）、`TenantSwitcher.test.tsx`（AC-24 到 AC-28）、新 `src/components/tenant-switcher/TenantSwitcher.keyboard.test.tsx`（AC-27，`unit`＋`keyboard-browser`）。
  - Story：`src/stories/overlay/CommandPalette.stories.tsx` 的 `Dialog`、`src/stories/navigation/TenantSwitcher.stories.tsx` 的 `WithSelected` 加 play（AC-29）。
- **相依**：無。
- **完成定義**：AC-20 到 AC-29 綠；`a11y-overrides.test.ts` 不改即通過。
- **Rollout／rollback**：同 S1。
- **可並行**：可與 S1、S3、S4 並行。

### S3 — 日期選擇器（`DatePicker`、`DateRangePicker`）

- **檔案與 symbol**
  - 新 `src/components/date-picker/label-text.ts`（內部，不由 `index.ts` 匯出）：讀 `input.labels` 文字並排除 `aria-hidden` 子孫的小函式（Design 3.6）。
  - `src/components/date-picker/DatePicker.tsx`：`DatePicker` 的 `dialogId`、`nameSpanId`、欄位名稱來源決定（layout effect）、彈出層 `id`／`aria-labelledby`、隱藏 span、日曆鈕 `aria-haspopup`／`aria-expanded`／`aria-controls`。
  - `src/components/date-picker/DateRangePicker.tsx`：`renderCalendar` 的月份 span id；input variant 的隱藏名稱 span、彈出層 `role`／`id`／`aria-labelledby`、兩顆日曆鈕的 `id`／`aria-labelledby`／狀態屬性；`renderDualMonthCalendar` 彈出層 `role`／`id`／`aria-label`；calendar variant trigger 狀態屬性。
  - 測試：`DatePicker.test.tsx`（AC-30 到 AC-33）、`DatePicker.keyboard.test.tsx`（既有不改，AC-34）、`DateRangePicker.test.tsx`（AC-35 到 AC-39）、新 `label-text.test.ts`（AC-31、AC-33 的 helper 部分）；AC-33 的 `offsetHeight` 斷言放 `style-browser`（可放在新 `DatePicker.style.test.tsx`）。
  - Story：`src/stories/form/DatePicker.stories.tsx`（新增或改一個含 `FormField` 標籤的 story）、`DateRangePicker.stories.tsx`（`Default` 與 `CalendarRange`）加 play（AC-40）。
- **相依**：無。
- **完成定義**：AC-30 到 AC-40 綠。
- **Rollout／rollback**：同 S1。
- **可並行**：可與 S1、S2、S4 並行。`DatePicker.tsx` 與 `DateRangePicker.tsx` 同在本 slice，不拆（兩者共用「比照」的命名規則，拆開容易各寫一套）。

### S4 — 可見標籤接到名稱（`LoadingOverlay`、`FilterBarGroup`、`PopoverContent` 文件）

- **檔案與 symbol**
  - `src/components/loading-overlay/LoadingOverlay.tsx`：`LoadingOverlay` 的 `labelId`、`Spinner` 的 `aria-labelledby`、`<p>` 的 id（Design 3.7）。`Spinner.tsx` 不改。
  - `src/components/filter-bar/FilterBar.tsx`：`FilterBarGroup` 的 `labelId`、`aria-labelledby` 條件、`span` id。其他 `FilterBar*` export 不動。
  - `src/components/popover/Popover.tsx`：只改 `PopoverContent` 的 JSDoc。
  - 測試：`LoadingOverlay.test.tsx`（AC-50、AC-51）、`FilterBar.test.tsx`（AC-52 到 AC-54）、`Popover.test.tsx`（AC-56）。
  - Story：`src/stories/overlay/Popover.stories.tsx` 每個 `PopoverContent` 加命名，並有一個 story 加 play（AC-55）；`src/stories/feedback/LoadingOverlay.stories.tsx`、`src/stories/data-display/FilterBar.stories.tsx` 視需要補一個 ReactNode 標籤範例（不強制）。
- **相依**：無。
- **完成定義**：AC-50 到 AC-54、AC-56 綠；AC-55 中 JSDoc 與 story 的部分完成（`DESIGN.md` 那一句由 S5 寫入）。
- **Rollout／rollback**：同 S1。
- **可並行**：可與 S1、S2、S3 並行。

### S5 — 文件、生成檔、changeset

- **檔案**：`.changeset/a11y-remaining.md`（新，`minor`，AC-62）、`MIGRATION.md`（v0.25.x → v0.26.0 一節補充，AC-63）、`src/stories/docs/Accessibility.mdx`（「Enforced by CI」兩列，AC-63）、`DESIGN.md`（`Alert` live role 指引一句、overlay 列的 `Popover` 命名一句，AC-55）、`llms.txt`／`llms-full.txt`（`pnpm build` 重新產生，AC-61）。
- **相依**：S1 到 S4 都合併後。各 slice 在 `03-build.md` 留下要寫進 changeset／MIGRATION 的條目，S5 匯整。
- **完成定義**：AC-55（`DESIGN.md` 部分）、AC-60 到 AC-65 綠；全部 project、lint、typecheck、build 通過。
- **Rollout／rollback**：與第一批同一次 minor 發版（D18）；何時發版不在本 change 決定。本 change 不寫 `05-release.md`，合併發版時另行處理。
- **可並行**：否（收尾）。

## 建議順序

```text
S1 ──┐
S2 ──┤
S3 ──┼── S5
S4 ──┘
```

四個 worktree 可同時從 `335d9b8`（或第一批合併後的 main，見下方「base」）開；彼此沒有共用檔案，合併順序不限，S5 最後。

**base**：第一批（`fix/a11y-naming-click`）仍在 verifying。若第一批在本 change 開工前合併，四個 slice 改從合併後的 main 開；本 change 的檔案與第一批沒有交集（第一批改的是 `Modal`／`Drawer`／`Motion` 對話框、`ConfirmDialog`、`SheetSelect`、`DataTable`、`Card`、`Tree`、`FileUpload`、`Sidebar`、`AdminLayout`、`CollapsibleSection`），只有 `MIGRATION.md`、`Accessibility.mdx`、`DESIGN.md`、`llms*.txt` 與第一批的 S5 重疊，由本 change 的 S5 在第一批之後套上。注意 `src/components/motion/` 目錄第一批改過 `AnimatedModal.tsx`／`AnimatedDrawer.tsx`，本 change 只改同目錄的 `AnimatedToast.tsx`，不同檔案。

## 檔案重疊

**本 change 內**

| 檔案                                                                                             | 涉及的 slice | 處理                                                                                                                                    |
| ------------------------------------------------------------------------------------------------ | ------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/motion/Motion.test.tsx`                                                          | S1 only      | 只加 `AnimatedToast` 的案例；第一批已改過此檔，以最新 base 為準                                                                         |
| `src/theme/elevation.style.test.tsx`                                                             | S1 only      | 只改 AC-09 指定的 `elevation.style.test.tsx` 查詢；`focus-composite.style.test.tsx` 不改                                                |
| `src/components/i18n-literals.test.ts`                                                           | S1 建立      | 掃描全部元件；S2 到 S4 不得新增英文字面值 a11y 字串，否則 S1 合併後會紅                                                                 |
| `DESIGN.md`                                                                                      | S5 only      | S1（`Alert` 指引）、S4（`Popover`）要寫的句子記在 `03-build.md`，由 S5 統一寫入                                                         |
| `src/stories/docs/Accessibility.mdx`、`MIGRATION.md`、`.changeset/`、`llms.txt`、`llms-full.txt` | S5 only      | —                                                                                                                                       |
| 其餘元件檔                                                                                       | 各自唯一     | S1：alert／toast／motion/AnimatedToast；S2：command-palette／tenant-switcher；S3：date-picker；S4：loading-overlay／filter-bar／popover |

**與 change B（`Combobox` 命名、`DataTable` 展開、`Steps`、`CollapsibleSection`、`headingLevel`）**

| 檔案                                                                                           | 重疊性質                                                                                                                                                                           | 處理                                                                                                                       |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 元件檔                                                                                         | **無直接重疊**。`Combobox.tsx` 直接用 `PopoverPrimitive`，不經 `Popover.tsx`；本 change 只改 `Popover.tsx` 的 JSDoc                                                                | 若 change B 決定新增 `PopoverTitle` 之類的匯出，會改 `Popover.tsx`，以後合併者為準 rebase                                  |
| `src/locale/types.ts`、`en.ts`、`zh-tw.ts`、`api-report.txt`、`src/components/alert/Alert.tsx` | 本 change 不改 locale 檔與 `api-report.txt`。change B 新增 `alert.dismiss` 並改 `Alert.tsx` 關閉鈕；本 change S1 改 `Alert.tsx` 的 role（不同段落）                                | 後合併者 rebase；change B 合併時同時刪除 `i18n-literals.test.ts` 允許清單中的 `Alert` 例外（否則該測試以「過期例外」失敗） |
| `DESIGN.md`、`Accessibility.mdx`、`MIGRATION.md`、`llms*.txt`                                  | 文件共用                                                                                                                                                                           | 後合併者 rebase；`llms*.txt` 以重新產生解衝突，不手改                                                                      |
| `src/components/i18n-literals.test.ts`                                                         | change B 新增的 a11y 字串若寫死英文會讓此測試紅                                                                                                                                    | change B 的 a11y 字串一律走 locale（本來就是規範）                                                                         |
| Q3、Q4 的建議項                                                                                | `DateRangePicker` calendar trigger 命名、`TenantSwitcher` trigger 命名、`ErrorBoundary` 文字若併入 change B，會改 `DateRangePicker.tsx`、`TenantSwitcher.tsx`、`ErrorBoundary.tsx` | change B 以本 change 合併後的 main 為 base                                                                                 |

**與 change C（`AdminLayout`、`PageHeader`、`Sidebar`、`BulkActionBar`、`Table` sticky）**

| 檔案                                                                         | 重疊性質                                                                                                                                                                     | 處理                                                                                     |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 元件檔                                                                       | **無直接重疊**。`AdminLayout.tsx` 只 import 並渲染 `ToastContainer`，本 change 不改 `AdminLayout.tsx`                                                                        | —                                                                                        |
| `AdminLayout` 的測試                                                         | 行為相依：S1 之後 `AdminLayout` 內的 Toast 容器帶 `aria-live`、成功 toast 為 `status`。change C 若在 `AdminLayout` 測試中以 `getByRole('alert')` 找成功 toast 會在合併後失敗 | change C 的測試以 `status`／`alert` 依 variant 查詢，或以本 change 合併後的 main 為 base |
| `DESIGN.md`、`Accessibility.mdx`、`MIGRATION.md`、`llms*.txt`、`.changeset/` | 文件共用                                                                                                                                                                     | 同上                                                                                     |
| `src/components/i18n-literals.test.ts`                                       | 同 change B                                                                                                                                                                  | 同 change B                                                                              |

## Readiness check

**每條 AC 對應的 slice**

| AC                              | Slice                                               |
| ------------------------------- | --------------------------------------------------- |
| AC-01 到 AC-11（AC-03 removed） | S1                                                  |
| AC-20 到 AC-29                  | S2                                                  |
| AC-30 到 AC-40                  | S3                                                  |
| AC-50 到 AC-56                  | S4（AC-55 的 `DESIGN.md` 部分在 S5）                |
| AC-60 到 AC-65                  | S5（AC-60、AC-61、AC-65 每個 slice 也必須維持綠燈） |

共 44 條有效 AC（S1：10、S2：10、S3：11、S4：7、S5：6；AC-03 removed；AC-12 到 AC-19、AC-41 到 AC-49、AC-57 到 AC-59 未使用）。每個 slice 的完成定義都引用了 AC ID（見各 slice）。

**Design 不變量的測試策略**：I-1（fast-check variant × role，S1）、I-2（同一節點參照相等，S1）、I-3（關閉鈕名稱三種 locale＋在地化守門測試與突變，S1）、I-4（`aria-labelledby`／`aria-controls` token 存在性的 fast-check，S2、S3、S4）、I-5（`keyboard-browser` Tab 循環，S2）、I-6（`activeElement` 斷言，含外點不搶焦點與 `Modal` 內 Escape，S2）、I-7（命名來源優先序例舉＋fast-check，S3、S4）、I-8（雙實例 id 唯一，S2、S3）、I-9（`api-surface.test.ts`、`bundle-isolation.txt`、helper 不匯出，各 slice＋S5）。全部有對應測試（Design 第 8 節），並附突變建議與兩項人工驗證（R2、R3）。

**與 producer 規範的衝突檢查**

- 安全：無觸發（Proposal 第 5 節）。
- 公開 API：不新增匯出、不改型別、不新增 locale 鍵；`api-report.txt` 與 `bundle-isolation.txt` 不變（AC-60、AC-61）。新增的 `label-text.ts`、`i18n-literals.test.ts` 為內部，與 `field-a11y.ts`、`interactive-target.ts` 同一慣例。`alert.dismiss` 鍵由 change B 新增（revision 2），本 change 維持 Standard。
- Locale 契約（`src/locale/types.ts` 開頭註解「Every default string a component renders … resolves through this object」）：本 change 修掉兩處違反（`Alert`、`Toast`），並以守門測試防止再犯；不衝突。
- 設計契約（`DESIGN.md`）：overlay 列仍推薦 `Popover` 作為錨定面板，只補命名說明；`CommandDialog`、`TenantSwitcher` 不改視覺；不新增 focus 樣式，`focus-source.test.ts` 例外表不變（AC-64）。
- Storybook a11y 守門：不新增 override（AC-65），`overlay/CommandPalette.stories.tsx#default` 既有項目保留。
- 元件庫邊界（shared memory `library-boundaries.md`）：`TenantSwitcher` 仍只呈現 consumer 傳入的資料，不引入租戶權限邏輯。
- 生成檔：`llms.txt`、`api-report.txt`、`bundle-isolation.txt` 由生成流程產生，不手改。
- 閘門 A 已通過（Wilson，2026-12-09：「都照建議處理」）：Q1 接受 `status`、Q5 納入焦點處理、Q3／Q4 移到 change B。協調裁決：`Alert` 關閉鈕在地化（D2）移到 change B。無未決項。
