# Plan：Storybook axe 既有失敗清理

## 現況（main `54af28f`，`pnpm vitest run --project storybook`：434 個測試中 7 個失敗）

| Story                              | 規則                                                          | 原因                                                                                                                         |
| ---------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| DataTable `Compact + rowClassName` | color-contrast                                                | 停用列用 `opacity-60`，內文降到 4.39、badge 降到 3.26                                                                        |
| DataTable `cellStyle heatmap`      | color-contrast                                                | alpha 0.88／0.94 的格子上深色文字只有 3.97／3.59                                                                             |
| Table `Frozen Columns`             | scrollable-region-focusable                                   | 捲動 wrapper 沒有 `tabIndex`；元件已提供 `wrapperProps`，story 沒示範                                                        |
| ScrollFade `Full Bleed`            | scrollable-region-focusable                                   | 內容是不可聚焦的 Badge，捲動區本身也不可聚焦                                                                                 |
| WideTable 三個 story               | color-contrast（38 個）＋ scrollable-region-focusable（2 個） | 金額用 solid 色 `text-success`（2.78），違反 DESIGN.md「solid 色只給 `bg-{status}`」；`minWidth` 表格的捲動 wrapper 不可聚焦 |

## 修改（只動 story）

- `src/stories/data-display/DataTable.stories.tsx`：停用列改用 `text-muted-foreground`；heatmap alpha 乘以 0.75（最深 0.705，原本 0.72 的格子就已通過）。
- `src/stories/data-display/Table.stories.tsx`：`Frozen Columns` 示範 `wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': … }}`。
- `src/stories/layout/ScrollFade.stories.tsx`：`Full Bleed` 的捲動區加 `tabIndex={0}`、`role="region"`、`aria-label`。
- `src/stories/data-display/WideTable.stories.tsx`：金額改用 `text-{success,destructive}-soft-foreground`。

## 驗收條件

| AC    | 現行行為                                             | 預期行為                                                                                                                           | 不得改變的行為           |
| ----- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| AC-01 | `Compact + rowClassName` 有 color-contrast 違規      | WHEN 跑 storybook project THE SYSTEM SHALL 對該 story 回報 0 個 axe 違規                                                           | 停用列仍有視覺區隔       |
| AC-02 | `cellStyle heatmap` 有 color-contrast 違規           | 同上，0 違規                                                                                                                       | 格子底色仍隨數值連續變化 |
| AC-03 | `Frozen Columns` 有 scrollable-region-focusable 違規 | 同上，0 違規                                                                                                                       | 凍結欄行為與版面不變     |
| AC-04 | `Full Bleed` 有 scrollable-region-focusable 違規     | 同上，0 違規                                                                                                                       | 滿版邊距與淡出效果不變   |
| AC-05 | WideTable 三個 story 有 color-contrast 違規          | WideTable 三個 story 沒有 color-contrast 違規                                                                                      | 正負值仍以綠／紅區分     |
| AC-06 | —                                                    | `src/components/**`、`api-report.txt`、`a11y-overrides.test.ts` 的 EXPECTED 都不變；unit、keyboard-browser、style-browser 照樣全過 | —                        |

## 延後項（Wilson，2026-12-09 裁決：採建議 1）

WideTable `Wide table (minWidth + pinned)` 與 `With a card header` 的 scrollable-region-focusable 不在本 change 修：`DataTable` 設了 `minWidth` 就會水平捲動，但沒有像 `Table` 那樣的 `wrapperProps`，consumer 無法讓捲動區可鍵盤聚焦，鍵盤使用者實際上捲不動。這是元件缺口，解法是 `DataTable` 新增 `wrapperProps`（轉傳給捲動 wrapper，與 `Table` 一致），屬公開 API 變更，歸第二批（Full）change；屆時 story 一併示範，這 2 個失敗才會消失。被否決：DataTable 在 `minWidth` 時自動加 `tabIndex`（改行為、多一個 Tab 停點）、加 a11y override（只是隱藏問題）。

## 驗證（orchestrator，`580cdf5`）

- `pnpm vitest run --project storybook` 跑四個 story 檔：30 個測試中 28 個通過，失敗只剩上述 2 個延後項（只有 scrollable-region-focusable，color-contrast 0 個）。AC-01 到 AC-05 達成。
- AC-06：`git diff --stat main` 只有 4 個 story 檔與本 change 文件；unit 1717 通過／15 skipped（與 base 相同）；keyboard-browser＋style-browser 761 通過；lint、typecheck 乾淨。
