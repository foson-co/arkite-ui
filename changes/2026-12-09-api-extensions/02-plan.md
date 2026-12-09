# 02 Plan：第二批公開 API 擴充

revision: 4
based_on_design_revision: 4

所有路徑相對於 repo 根目錄。不引用行號，以 symbol 定位。

## Baseline（實作者開工前記錄於 `03-build.md`）

整合 base：所有 slice 從整合分支 `feat/0.26` 開分支（含批次 A、storybook axe 清理 `580cdf5`、四份規格），合併順序 A → storybook 清理 → D → C → B。下文寫「自 `335d9b8`」者，revision 2 起一律改讀為「自 `feat/0.26`（C、D 合併前的狀態）」；基準擷取仍以 `335d9b8` 的元件程式為準（storybook 清理只改 story）。

在工作分支跑一次並記錄：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser`、`pnpm vitest run --project style-browser`、`pnpm vitest run --project storybook`、`pnpm build`、`pnpm verify:treeshake`。計時型測試若列為既有失敗，依 change-lifecycle 附原驗收數值。`storybook` 的既有失敗在 `feat/0.26` 上應只剩 `WideTable` 的兩個 `scrollable-region-focusable`（`580cdf5` 已修其餘）；本 change 完成後須為 0（AC-86）。

另在 `335d9b8` 擷取基準（去除 `useId` 產生的 id）：`DataTable` 數種 props 組合的 `outerHTML`（AC-06）；`Steps` 在 `currentStep` 0、1、n 的圓點／標籤／連接線 class（AC-21）；`Timeline` 無互動項目的 `outerHTML`（AC-33）；`CollapsibleSection` 標題與說明 class（AC-43）；`EmptyState`、`Alert`、`ConfirmDialog` 標題 class（AC-60 到 AC-62）；`api-report.txt`（AC-80）。

## 切片

每個 slice 從型別、實作、測試到 story 自成一條，可在獨立 worktree 開發後以 `--no-ff` 合併回整合分支（沿用第一批的作法）。

### S1 — `DataTable`：受控展開、列點擊展開、`keepMounted`、`wrapperProps`、`WideTable` story

- **檔案與 symbol**
  - `src/components/data-table/DataTable.tsx`：`DataTableProps`（六個新 props 與 JSDoc，AC-19）；`DataTable` 內「Expand helpers」（`isExpandControlled`、`uncontrolledExpandedRows`、`updateExpanded`、`toggleExpand`）、body `TableRow` 的 `onClick`／`onKeyDown`／`tabIndex`／`className`（`rowActivatable`、`activateRow`）、展開鈕 `aria-controls`、展開列的渲染條件與 `hidden`、`<Table wrapperProps>` 合併與 `'page'` 分支（Design 3.1、D30）。
  - 測試：`DataTable.test.tsx`（AC-01 到 AC-15、AC-96；新 `describe` 區塊）、`DataTable.keyboard.test.tsx`（AC-09、AC-10）；AC-16 放在 `style-browser` 可跑的檔案（rev 4）。
  - Story：`src/stories/data-display/WideTable.stories.tsx`（只加兩個 story 的 `wrapperProps` 與註解，`money()` 不動，AC-17）；`src/stories/data-display/DataTable.stories.tsx`（`ControlledExpansion`、`ExpandOnRowClick`，AC-18）。
- **相依**：change C 的 S5（`stickyHeader` 型別含 `'page'`）先合併（D30）。C 未就緒時可先在 `335d9b8` 上完成 AC-96 以外的部分，最後一個 commit 在 rebase 到 C S5 之後補 `'page'` 分支與 AC-96。
- **完成定義**：AC-01 到 AC-19、AC-96 綠；`DataTable.style.test.tsx` 既有斷言不改即通過；`api-report.txt` 已以 `-u` 重產並只含 `DataTableProps` 的差異。
- **Rollout／rollback**：隨 0.26.0；revert 本 slice commits（`WideTable` 兩個 story 回到 `scrollable-region-focusable` 失敗）。
- **可並行**：與 S2、S3、S4a、S5 並行。

### S2 — `Steps`、`Timeline`、`item-action` helper、`steps` locale

- **檔案與 symbol**
  - `src/utils/item-action.tsx`（新，內部）：`renderItemAction`、`withItemAttrs`（Design 3.3）；`src/utils/item-action.test.tsx`（新）。
  - `src/components/steps/Steps.tsx`：`StepsStatus`、`StepItem`、`StepsProps`、`Steps`（`<ol>`／`<li>`、`eff`、dot／connector 對照、`aria-current`、狀態文字、`hint`、`warnUsage`）；`steps/index.ts` 不變（匯出名稱不變）。
  - `src/components/timeline/Timeline.tsx`：`TimelineItem`、`TimelineProps`、`Timeline`（title 經 helper、date／description id）。
  - `src/locale/types.ts`、`en.ts`、`zh-tw.ts`：`steps` namespace，插在 `sheetSelect` 之後（Design 3.7）；`src/locale/locale.test.tsx`（AC-35）。
  - 測試：`Steps.test.tsx`（AC-20 到 AC-31）、`Timeline.test.tsx`（AC-32、AC-33）、Enter／Space 案例放進 `keyboard-browser` 可跑的新檔 `Steps.keyboard.test.tsx`。
  - Story：`src/stories/data-display/Steps.stories.tsx`（`PerStepStatus`、`ClickableSteps`）、`Timeline.stories.tsx`（`ClickableItems`），AC-34。
- **相依**：無。
- **完成定義**：AC-20 到 AC-35 綠；`focus-source.test.ts` 不改即通過（AC-85 的本 slice 部分）。
- **Rollout／rollback**：隨 0.26.0；revert。
- **可並行**：與 S1、S3、S4a、S5 並行。locale 三檔與 S4b 同檔不同段（Design 3.7 插入位置），合併時預期無衝突。

### S3 — `keepMounted` 家族、`CollapsibleSection` 標題與說明、`TabsContent` 別名

- **檔案與 symbol**
  - `src/utils/use-has-mounted.ts`（新，內部）：`useHasMounted`。
  - `src/components/modal/Modal.tsx`：`ModalProps.keepMounted`、`Modal` 的渲染條件與 `hidden`。
  - `src/components/drawer/Drawer.tsx`：`DrawerProps.keepMounted`、`Drawer`。
  - `src/components/motion/AnimatedModal.tsx`、`AnimatedDrawer.tsx`：`keepMounted` 路徑（不經 `AnimatePresence`）。
  - `src/components/collapsible-section/CollapsibleSection.tsx`：`keepMounted`、`headingLevel`、`descId`、按鈕內容標籤（Design 3.5）。
  - `src/components/tabs/Tabs.tsx`：`TabsContentProps.keepMounted`、`forceMount` 的 `@deprecated` 與 `warnDeprecated`。
  - 測試：`Modal.test.tsx`、`Modal.keyboard.test.tsx`、`Drawer.test.tsx`、`Motion.test.tsx`、`CollapsibleSection.test.tsx`、`Tabs.test.tsx` 新增區塊；新 `src/components/modal/keep-mounted.test.tsx`（AC-46 的 fast-check 與 AC-47 的 SSR）；`style-browser` 新檔 `keep-mounted.style.test.tsx`（R5 computed display、AC-42 bounding box）。
  - Story：`src/stories/layout/CollapsibleSection.stories.tsx`（`KeepMounted`）、`src/stories/feedback/Drawer.stories.tsx`（`KeepMounted`，play 沿用第一批 `src/stories/play-open-dialog.ts`），AC-50。
- **相依**：無。
- **完成定義**：AC-40 到 AC-50 綠；第一批的 `dialog-routing.test.tsx` 不改即通過。
- **Rollout／rollback**：隨 0.26.0；revert。
- **可並行**：與 S1、S2、S4a、S5 並行。`Tabs.tsx` 與 change C 的重疊見下表。

### S4a — `EmptyState`、`ConfirmDialog` 標題層級

- **檔案與 symbol**：`src/components/empty-state/EmptyState.tsx`（`EmptyStateProps.headingLevel`、`EmptyState`）；`src/components/confirm-dialog/ConfirmDialog.tsx`（`<h3>` → `<h2>`）；`EmptyState.test.tsx`、`ConfirmDialog.test.tsx`（AC-60、AC-62；AC-63 的 `EmptyState`／`ConfirmDialog` 部分）。
- **相依**：無。
- **完成定義**：AC-60、AC-62 綠；第一批的 `ConfirmDialog` 測試除標籤名稱外不改即通過。
- **Rollout／rollback**：隨 0.26.0；revert。
- **可並行**：與 S1、S2、S3、S5 並行。

### S4b — `Alert` 標題層級與 `alert.dismiss`、`ErrorBoundary` 備援文字

- **檔案與 symbol**：`src/components/alert/Alert.tsx`（`AlertProps.headingLevel`、標題元素、關閉鈕文字改 `locale.alert.dismiss`）；`src/components/error-boundary/ErrorBoundary.tsx`（`DefaultErrorFallback`）；`src/locale/types.ts`、`en.ts`、`zh-tw.ts`（`emptyState.unexpectedError`、`alert` namespace 插在 `toast` 之後）；`Alert.test.tsx`、`ErrorBoundary.test.tsx`；change D 的 `src/components/i18n-literals.test.ts`（涵蓋範圍；移除 D 為 `Alert`「Dismiss」或 `ErrorBoundary` 留的待處理例外，AC-66）。英文名稱仍是「Dismiss」，`focus-composite.style.test.tsx` 不必改。
- **相依**：**change D 合併後**（`Alert.tsx` 的 role、`i18n-literals.test.ts` 由 D 建立或修改）。D28 已於閘門 A 確認。
- **完成定義**：AC-61、AC-64、AC-65、AC-66 綠；AC-63 的 `Alert` 部分；change D 的 `Alert` 其他測試（role）不改即通過。
- **Rollout／rollback**：隨 0.26.0；revert（`Alert` 關閉鈕回到寫死的「Dismiss」）。
- **可並行**：D 合併後與其他 slice 並行；與 S2 同改 locale 三檔不同段。

### S5 — `Combobox` 命名、`getAXName` 量測工具、`trigger-naming` helper

revision 3：spike 已完成（Design 3.6.1），S5 在分支 `feat/b-s5` 依 revision 3 繼續。

- **commit 順序與檔案**
  1. **`getAXName` browser command**（第一個 commit，AC-97）：新 `src/test-commands.ax.ts`；`vitest.config.ts` 的 `keyboard-browser`、`style-browser` 兩個 project 的 `browser.commands` 註冊；`vitest.shims.d.ts` 型別；自我檢核測試 `src/test-commands.ax.keyboard.test.tsx`。其他 change 的 builder／verifier 可重用。
  2. **helper commit**（S7 依賴這個 commit）：`src/components/date-picker/label-text.ts`（與測試）移到 `src/utils/label-text.ts`，參數型別放寬、行為不變，`DatePicker.tsx` 只改 import；新 `src/utils/trigger-naming.ts`（`resolveTriggerNaming`，含 Design 3.6 的 `popupName`／`fieldName`）與 `src/utils/trigger-naming.test.ts`。
  3. `src/components/combobox/Combobox.tsx`：`ComboboxProps`（五個 props）、trigger 屬性、`PopoverPrimitive.Content` 的 `aria-labelledby` 與隱藏名稱 span（開啟時 `useLayoutEffect` 讀 `labelText`）、搜尋 `input` 的 `aria-label`、option `aria-selected`。
  - 測試：`Combobox.test.tsx`（AC-70 到 AC-77）、`Combobox.keyboard.test.tsx`（AC-78，Chromium 名稱只用 `getAXName`）。
  - Story：`src/stories/overlay/Combobox.stories.tsx`（`WithLabel`、`Open`），AC-79。
- **相依**：無（base `feat/0.26`，已含 change D 的 `label-text.ts`）。
- **完成定義**：AC-70 到 AC-79、AC-97 綠；`DatePicker.test.tsx`、`DatePicker.keyboard.test.tsx`、`label-text` 測試在搬家後不改內容即通過。
- **Rollout／rollback**：隨 0.26.0；revert（S7 已合併時先 revert S7；commit 1 可單獨保留）。
- **可並行**：與 S1、S2、S3、S4a 並行。

### S7 — `DateRangePicker`（calendar variant）與 `TenantSwitcher` 的 trigger 命名

- **檔案與 symbol**：`src/components/date-picker/DateRangePicker.tsx`（calendar variant 的解構、trigger 屬性、範圍文字 `span` 的 `valueId`；input variant 不動）；`src/components/tenant-switcher/TenantSwitcher.tsx`（`rest` 解構、trigger 屬性、租戶名稱元素的 `valueId`）；`DateRangePicker.test.tsx`、`TenantSwitcher.test.tsx`（AC-90 到 AC-95）。
- **相依**：**change D 合併後**（同一段 trigger JSX，D 的 D8、D9、D13）；S5 的 helper commit（S5 第 2 個 commit，含 `getAXName`）。AC-90、AC-92 的 Chromium 名稱以 `getAXName` 驗證。
- **完成定義**：AC-90 到 AC-95 綠；change D 新增的兩元件測試與 story 不改即通過。
- **Rollout／rollback**：隨 0.26.0；revert。
- **可並行**：D 合併且 S5 helper commit 存在後，與其他 slice 並行。

### S6 — 文件、生成檔、changeset

- **檔案**：`DESIGN.md`（AC-83：`Card onClick`、`keepMounted` 與 `headingLevel` 慣例、`FormControl` 清單、值域例外、Selected 的 `Steps`）；`MIGRATION.md`（`v0.25.x → v0.26.0` 下的本 change 小節，AC-84）；`.changeset/api-extensions.md`（minor，AC-82）；`api-report.txt` 最終重產（AC-80）；`llms.txt`／`llms-full.txt`（`pnpm build` 產生，AC-81）；`bundle-isolation.txt`（應不變）。
- **相依**：S1 到 S5、S7 合併後。
- **完成定義**：AC-80 到 AC-86 綠；全部 project、lint、typecheck、build、`verify:treeshake`、`verify-changesets` 綠；`check-changes` 0 錯誤。
- **Rollout／rollback**：隨 0.26.0（與批次 A、C、D 一起；不建 `05-release.md`）；文件 revert 即可。

## 建議順序

```text
335d9b8 ─┬─ S2 ──────────────────────────────────────────┐
         ├─ S3 ──────────────────────────────────────────┤
         ├─ S4a ─────────────────────────────────────────┤
         ├─ S5(getAXName → helper commit) ─┬─ S5 其餘 ───┤
         │                             │                  │
 C S5 合併 ── S1（rebase 到 C S5 之後）──────────────────┤
 D 合併 ──┬─ S4b ────────────────────────────────────────┤
          └─ S7（需 S5 第 2 個 commit）───────────────────┴─ S6
```

可同時開的 worktree：S2、S3、S4a、S5 自 `335d9b8`；S1 自 C S5 合併後的分支（或先自 `335d9b8` 開，見 S1 相依）；S4b、S7 自 D 合併後的分支。

**生成檔規則**：每個 slice 以 `pnpm vitest run src/api-surface.test.ts -u` 重產 `api-report.txt` 並提交（否則該 slice 的 `unit` 不綠）；合併衝突時不手動合併，合併後重跑 `-u`。`llms.txt`／`llms-full.txt` 只在 S6 重產，slice 不提交。

## 檔案重疊

**本 change 內**

| 檔案                                                                            | 涉及的 slice                                                | 處理                                                                                                                                 |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `src/components/data-table/DataTable.tsx`                                       | S1 only                                                     | 受控展開、列點擊、`keepMounted`、`wrapperProps` 都在 S1，避免同段 JSX 兩邊改                                                         |
| `src/locale/types.ts`、`en.ts`、`zh-tw.ts`                                      | S2（`steps`）、S4b（`emptyState.unexpectedError`、`alert`） | 不同插入位置（Design 3.7）；衝突時兩段都保留                                                                                         |
| `src/utils/trigger-naming.ts`                                                   | S5 建立、S7 import                                          | S7 不修改；需要調整時回 Design 並在 S5 改                                                                                            |
| `src/test-commands.ax.ts`、`vitest.config.ts`、`vitest.shims.d.ts`              | S5 commit 1 建立／修改                                      | 其他 slice 只呼叫 `getAXName`，不改這三檔；其他 change 若同時改 `vitest.config.ts` 的 `browser.commands`，後合併者保留兩邊的 command |
| `src/utils/label-text.ts`（自 `date-picker/` 搬來）、`DatePicker.tsx` 的 import | S5 commit 2                                                 | change D 已合併；搬家不改行為，`DatePicker` 只改 import 一行                                                                         |
| `src/utils/item-action.tsx`                                                     | S2 only                                                     | `Timeline` 與 `Steps` 同 slice                                                                                                       |
| `src/components/collapsible-section/CollapsibleSection.tsx`                     | S3 only                                                     | `keepMounted`、`headingLevel`、說明都在 S3                                                                                           |
| `api-report.txt`                                                                | 每個 slice 重產、S6 最終                                    | 合併後重跑 `-u`                                                                                                                      |
| `DESIGN.md`、`MIGRATION.md`、`.changeset/`、`llms*.txt`                         | S6 only                                                     | 各 slice 在 `03-build.md` 留下要寫的內容，S6 匯整                                                                                    |

**與 change C（`2026-12-09-layout-sticky-sidebar`，`spec/layout-sticky-sidebar` @ `ce3da14`）**

| 檔案                                                                                           | C                                                   | 本 change                                        | 處理                                                                                         |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `src/components/data-table/DataTable.tsx`                                                      | S5：只改 `DataTableProps.stickyHeader` 型別與 JSDoc | S1：props、展開、列、`<Table>` 呼叫              | **C S5 先合併**，S1 rebase（D30）；S1 保留 truthy `stickyHeader` 的 `data-testid`（C AC-63） |
| `src/components/table/Table.tsx`                                                               | S5：`'page'` 分支、wrapper return                   | 不改                                             | 本 change 不動；建議 C 在 `Table` 也對 `'page'`＋`wrapperProps.tabIndex` 警告（D30）         |
| `DataTable.test.tsx`、`DataTable.style.test.tsx`、`DataTable.keyboard.test.tsx`                | S5 追加                                             | S1 追加                                          | 各自新 `describe` 區塊，append 衝突時兩段保留                                                |
| `src/components/tabs/Tabs.tsx`                                                                 | 版面相關（C 的範圍清單）                            | S3：`TabsContent` 的 `keepMounted`／`forceMount` | 改動在 `TabsContentProps`／`TabsContent`，C 若只改 `TabsList`／版面則不同段；後合併者 rebase |
| `src/stories/data-display/WideTable.stories.tsx`、`DataTable.stories.tsx`                      | 未列（C 的整合 story 在 `PageHeader.stories.tsx`）  | S1                                               | 無重疊                                                                                       |
| `AdminLayout.tsx`、`PageHeader.tsx`、`Sidebar.tsx`、`BulkActionBar.tsx`                        | 有                                                  | 不改（`withAriaCurrent` 不搬，Proposal 3.1）     | 無重疊                                                                                       |
| `DESIGN.md`、`MIGRATION.md`、`.changeset/`、`api-report.txt`、`llms*.txt`、`Accessibility.mdx` | S6                                                  | S6（`Accessibility.mdx` 不改）                   | 段落各自獨立；後合併者保留全部段落；生成檔重產                                               |

**與 change D（`2026-12-09-a11y-remaining`，`spec/a11y-remaining` @ `5b00142`）**

| 檔案                                                                                           | D                                               | 本 change                                     | 處理                                           |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| `src/components/alert/Alert.tsx`                                                               | role（關閉鈕不動，revision 2）                  | S4b：`headingLevel`、關閉鈕改 `alert.dismiss` | **D 先合併**，S4b 以其為 base                  |
| `src/components/date-picker/DateRangePicker.tsx`                                               | 彈出層 role／名稱、日曆鈕與 trigger 的 `aria-*` | S7：calendar variant trigger 屬性落點         | **D 先合併**，S7 以其為 base                   |
| `src/components/tenant-switcher/TenantSwitcher.tsx`                                            | disclosure、Escape、焦點、`aria-current`        | S7：trigger 屬性落點                          | **D 先合併**，S7 以其為 base                   |
| `src/components/i18n-literals.test.ts`                                                         | 新建（可能為 `Alert`「Dismiss」留待處理例外）   | S4b：擴大涵蓋範圍、移除該例外（AC-66）        | D 先合併                                       |
| `focus-composite.style.test.tsx`（`Alert` 關閉鈕名稱兩處）                                     | 不改（revision 2）                              | 不改（英文仍為「Dismiss」）                   | 無重疊                                         |
| `DateRangePicker.test.tsx`、`TenantSwitcher.test.tsx`、兩者的 story                            | 追加                                            | S7 追加測試（story 不改）                     | D 先合併                                       |
| `Toast`、`CommandPalette`、`DatePicker`、`LoadingOverlay`、`FilterBar`、`Popover`              | 有                                              | 不改                                          | 無重疊                                         |
| `src/locale/*`                                                                                 | 不改（D 為 Standard，不新增鍵）                 | S2、S4b                                       | 無重疊                                         |
| `DESIGN.md`、`MIGRATION.md`、`.changeset/`、`Accessibility.mdx`、`api-report.txt`、`llms*.txt` | 有                                              | S6                                            | 段落各自獨立；後合併者保留全部段落；生成檔重產 |

**與 storybook axe 清理（`fix/storybook-axe-baseline` `580cdf5`）**：它改過 `WideTable.stories.tsx`（金額 class）與 `DataTable.stories.tsx`（Compact、heatmap），S1 也改這兩檔（`wrapperProps`、新 story）。清理先合併進 `feat/0.26`，S1 以其為 base，不同段落。

**與第一批**：本 change 以 `335d9b8` 為 base。第一批 Gate B 若回修 `DataTable.tsx`、`CollapsibleSection.tsx`、`ConfirmDialog.tsx`、對話框家族，對應 slice rebase（Proposal R11）。

## Readiness check

**每條 AC 對應的 slice**

| AC                         | Slice                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| AC-01 到 AC-19、AC-96      | S1                                                                                                              |
| AC-20 到 AC-35             | S2                                                                                                              |
| AC-40 到 AC-50             | S3                                                                                                              |
| AC-60、AC-62               | S4a                                                                                                             |
| AC-61、AC-64、AC-65、AC-66 | S4b                                                                                                             |
| AC-63                      | S3（`CollapsibleSection`）、S4a（`EmptyState`、`ConfirmDialog`）、S4b（`Alert`）各寫自己的型別斷言；S6 確認整條 |
| AC-70 到 AC-79、AC-97      | S5                                                                                                              |
| AC-90 到 AC-95             | S7                                                                                                              |
| AC-80 到 AC-86             | S6（AC-80、AC-81、AC-85、AC-86 在每個 slice 也必須維持綠燈）                                                    |

共 78 條 AC（S1：20、S2：16、S3：11、S4a：2、S4b：4、AC-63 跨 slice：1、S5：11、S7：6、S6：7）。每個 slice 的完成定義都引用了 AC ID（見各 slice）。

**Design 不變量的測試策略**：I-1（例舉＋fast-check 參考模型，S1）、I-2（例舉含 portal、`keyboard-browser`，S1）、I-3（fast-check `aria-controls` 可解析與雙表 id，S1、S3）、I-4（mount 計數探針 fast-check、`hidden` 與 Tab、`style-browser` computed display，S1、S3）、I-5（既有測試不改＋`outerHTML` 基準，各 slice）、I-6（`renderToString`＋hydrate，S3）、I-7（fast-check 以 `eff` 參考實作，S2）、I-8（accessible name／description 例舉與 `renderLink` 變體，S2）、I-9（例舉＋fast-check＋Chromium 名稱一律經 CDP `getAXName`，S5、S7）、I-10（`api-surface.test.ts`、helper 不匯出的 grep、`verify:treeshake`，各 slice＋S6）。Design 第 8 節另列突變建議。

**與 producer 規範的衝突檢查**

- 安全：無觸發（Proposal 第 5 節）。
- 公開 API：新增 props、擴大 `StepsStatus`、新 locale 鍵、`Steps` ref 型別變更（D10）、`TabsContent.forceMount` 棄用；全部列在 AC-80 與 changeset（AC-82），符合 `CONTRIBUTING.md`「public API 變更須附 changeset」。沒有移除或改名匯出。內部 helper（`item-action.tsx`、`trigger-naming.ts`、`use-has-mounted.ts`）不經任何 `index.ts` 匯出，與既有 `field-a11y.ts`、`interactive-target.ts` 同慣例。
- `DESIGN.md` API conventions：`renderLink({ href, children, className, active })` 簽名不變（D12、D14）；布林 props 不加 `is` 前綴（`keepMounted`、`expandOnRowClick`）；語意狀態值不使用 `error`（D9），`Steps` 進度軸列入值域例外（AC-83）。**有意識的偏離**：`onExpandChange` 不符合 `x`／`onXChange` 三件組的字面（應為 `onExpandedRowsChange`），理由是與 `Tree` 的 `onExpandChange` 一致（D1），閘門 A 確認。
- `DESIGN.md`「dev 警告不查 parent DOM」：本 change 的警告（`expand-on-row-click-without-expandable`、`multiple-current`、`wrapper-focus-without-scroll`、`forceMount` 棄用）只看 props。
- 設計契約：狀態色只用 solid 成對 token（`bg-warning text-warning-foreground` 等）；`WideTable` story 改掉 `text-success` 當文字色（D5）；focus 一律用既有 `focusRing`／`focusRingInset`，`focus-source.test.ts` 例外表不變（AC-85）。
- Storybook a11y 守門：不新增 override（AC-17、AC-34、AC-50、AC-79、AC-86）。
- 元件庫邊界（shared memory `library-boundaries.md`）：不引入路由、權限或業務邏輯；`href` 原樣輸出、導覽交給 consumer 的 `renderLink`。
- 生成檔：`api-report.txt`、`llms*.txt`、`bundle-isolation.txt` 由生成流程產生，不手改。
- 跨 change：整合順序 A → storybook 清理 → D → C → B；B 內 C S5 → S1、D → S4b／S7。D28 已確認，change D 不動 `Alert` 關閉鈕。
- 閘門 A：已通過（revision 2），Q1 到 Q12 全照建議。S5 spike 已完成（revision 3）：trigger 自我參照成立，彈出內容名稱改用隱藏 `title` span，CDP 實測通過（Design 3.6.1）。本檢查於 revision 3 重做：新增的 AC-97 對應 S5，AC-76、AC-78 仍對應 S5，AC-90、AC-92 仍對應 S7；測試工具（`src/test-commands.ax.ts`）與既有 `src/test-commands.style.ts` 同慣例，不進套件，不影響公開 API；沒有未解決項目。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                     |
| -------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                                     |
| 2        | 2026-12-09 | 閘門 A 通過；base 改為 `feat/0.26` 與整合順序；S1 的 `WideTable` 只加 `wrapperProps`；S4b 不改 D 的測試期望值、改為移除 D 的待處理例外；與 storybook 清理的檔案重疊                                                                      |
| 3        | 2026-12-09 | S5 spike 結果回寫：S5 改為三個 commit（`getAXName` CDP 量測工具 → `label-text` 搬家＋`trigger-naming` helper → `Combobox`），在 `feat/b-s5` 繼續；S7 依賴第 2 個 commit；檔案重疊表加測試工具與 `label-text`；readiness 重做（78 條 AC） |
| 4        | 2026-12-09 | 隨 Design revision 4：S1 的 AC-16 測試改列 `style-browser`；S5／S7 的 `trigger-naming` 含 `hasLabel`（已於 `a20b544` 實作），切片與相依不變                                                                                              |
