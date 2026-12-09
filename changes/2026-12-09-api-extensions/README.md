# 第二批：公開 API 擴充（DataTable 受控展開、Steps 狀態、keepMounted、headingLevel、Combobox 命名）

```yaml
title: 第二批公開 API 擴充（#22 後半、#25：DataTable 受控展開／列點擊展開／wrapperProps、Steps 逐步狀態與可點、Timeline 可點、keepMounted、headingLevel、Combobox 命名）
status: proposed
revision: 1
lifecycle: full
owner: arkite-ui
depends_on: ['2026-12-09-a11y-naming-click']
related_issues: ['foson-co/arkite-ui#22', 'foson-co/arkite-ui#25']
implementation_commits: []
```

狀態：**等待閘門 A**。base：`fix/a11y-naming-click` 的 `335d9b8`（第一批已實作、驗證中，尚未合併到 main）。規格分支 `spec/api-extensions`。

Full path 的理由：本 change 在 shared package `@arkite-ui/core` 新增公開 props（`DataTableProps`、`StepItem`、`StepsProps`、`TimelineItem`、`TimelineProps`、`CollapsibleSectionProps`、對話框家族四個 Props、`TabsContentProps`、`EmptyStateProps`、`AlertProps`、`ComboboxProps`）、改變 `DateRangePicker`／`TenantSwitcher` 的屬性落點、擴大一個匯出的 union（`StepsStatus`）、新增 locale 鍵（`steps`、`alert` namespace 與 `emptyState.unexpectedError`），並依 D10 改變 `Steps` 根元素與 ref 型別。`api-report.txt` 會有差異（Proposal AC-80 逐項列出）。

**閘門 A 待決（建議值見 Proposal 第 3 節與第 7 節）**：

- D6：保持掛載統一叫 `keepMounted`，`TabsContent` 的 `forceMount` 改為棄用別名。
- D10：`Steps` 根元素改成 `<ol>`，ref 型別由 `HTMLDivElement` 改為 `HTMLOListElement`。
- D19：`ConfirmDialog` 標題由 `<h3>` 改成 `<h2>`，不加 `headingLevel`。
- D5：`WideTable` story 的漲跌數字改用合格對比的寫法，三個 `WideTable` story 一起轉綠。
- D8：`DataTable` 的 `keepMounted` 為 eager，對目前頁的每一列都呼叫 `renderExpandedRow`。
- D18：`Alert` 的 `headingLevel` 留在本 change（與 change D 同檔）。
- D22：`Combobox` 多選時 `aria-selected` 改為反映選取狀態（屬缺陷修正，因同檔納入）。
- D23、D24：`Card` 的 stretched link 與 `Tree` 的勾選框結構／roving tabindex 延到後續 change。
- D26：`DateRangePicker`（calendar variant）與 `TenantSwitcher` 的 `id`／`aria-*` 改落在 trigger，命名規則同 `Combobox`（change D 移交）。
- D27、D28：新增 locale 鍵 `emptyState.unexpectedError`（`ErrorBoundary`）與 `alert.dismiss`（`Alert` 關閉鈕，取代 change D 擬用的 `toast.close`）。
- D30：`wrapperProps` 與 change C 的 `stickyHeader="page"`：保留內部 `data-testid`；`page` 時不轉傳 `tabIndex`／`role`／`aria-label(ledby)` 並警告；C 的 S5 先合併。

合併順序（Plan）：S1 在 change C 的 S5 之後；S4b、S7 在 change D 之後；S7 另需 S5 的 helper commit。

**Release**：本 change 不建 `05-release.md`。批次 A（第一批 `2026-12-09-a11y-naming-click`）到 D 合併成一次 minor（預計 0.26.0）發布，發版紀錄由另一份 release 文件統一處理；本 change 只負責 changeset 與 `MIGRATION.md` 小節（AC-82、AC-84）。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                                          |
| -------- | ---------------- | ---------- | ------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 1 | 現況與落差（含本機 consumer 盤點與 storybook 實測）、D1 到 D30、AC-01 到 AC-96（共 77 條）、待問 Q1 到 Q12    |
| Design   | `01-design.md`   | revision 1 | 各元件契約、`keepMounted` 語意、`Combobox` 命名演算法、不變量 I-1 到 I-10、failure semantics、測試策略        |
| Plan     | `02-plan.md`     | revision 1 | S1、S2、S3、S4a、S4b、S5、S6、S7 垂直切片（可平行 worktree）、檔案重疊表（含與 change C、D）、readiness check |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
