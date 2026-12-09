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

## 未解項（需使用者決定）

WideTable `Wide table (minWidth + pinned)` 與 `With a card header` 的 scrollable-region-focusable：`DataTable` 加了 `minWidth` 就會水平捲動，但沒有像 `Table` 那樣的 `wrapperProps`，consumer 無法讓捲動區可鍵盤聚焦。這是元件缺口，story 層修不了。選項見本 change README 後續紀錄。
