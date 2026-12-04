# 02 Plan：DataTable 欄位選單背景透明

revision: 1

來源：公開 issue foson-co/arkite-ui#5「DataTable column menu has a transparent background」。Fast path，本檔同時記錄問題、範圍與 AC。

## 問題與現況證據

`src/components/data-table/DataTable.tsx` 有兩個自繪的浮層：欄位顯示選單（`columnToggle`）與欄位篩選選單（`Column.filterable`）。兩者的容器都寫 `bg-popover`，但 `src/styles/index.css` 的 `@theme` 沒有 `--color-popover`，Tailwind 不會為這個 class 產生任何規則。容器的 computed `background-color` 是 `rgba(0, 0, 0, 0)`，底下的表格文字從選項之間透出來。

其他浮層元件的表面慣例：`Popover`、`DropdownMenu`（含 sub content）用 `bg-card text-card-foreground`，`Combobox` 用 `bg-card`。

## 範圍

- 兩個選單容器改用既有的 `card`／`card-foreground`。
- 全庫掃描是否還有其他引用未定義色彩的 utility，有就一併修。
- 回歸測試：真瀏覽器 computed style，加一條原始碼掃描。

不做：不新增 `popover` token；不改選單的位置、尺寸、圓角、陰影、邊線；不動 hover、focus、選中樣式（另一個 change 在做）；不把自繪選單改成 `DropdownMenu`；不改公開 API。

## 驗收條件

| ID    | 現行行為                                                              | 預期行為                                                                                                                                                                                                       | 不得改變的行為                                                                                                                        |
| ----- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | 開啟欄位顯示選單，容器 computed `background-color` 為透明             | WHEN 使用者開啟欄位顯示選單 THE SYSTEM SHALL 讓選單容器的 computed `background-color` 不透明（alpha 為 1），且等於 `--card` 解析出的顏色                                                                       | 選單的選項、勾選狀態與切換欄位顯示的行為（既有 `DataTable.test.tsx`）                                                                 |
| AC-02 | 開啟欄位篩選選單，容器 computed `background-color` 為透明             | WHEN 使用者開啟任一欄的篩選選單 THE SYSTEM SHALL 讓選單容器的 computed `background-color` 不透明（alpha 為 1），且等於 `--card` 解析出的顏色                                                                   | 篩選選項、勾選與篩選結果（既有 `DataTable.test.tsx`、`.keyboard.test.tsx`）                                                           |
| AC-03 | `src` 內有色彩 utility 引用主題未定義的顏色，build 與 lint 都不會報錯 | WHEN 對 `src` 內非測試的 `.ts`／`.tsx` 檔掃描色彩類 utility THE SYSTEM SHALL 讓每一個都能由 `src/styles/index.css` 編譯出規則；IF 有任何一個編譯不出規則 THEN THE SYSTEM SHALL 讓測試失敗並列出 utility 與檔案 | 無（新增的檢查）                                                                                                                      |
| AC-04 | —                                                                     | —                                                                                                                                                                                                              | `@theme` 的色彩 token 清單不增不減；`api-report.txt` 無差異；選單的定位、`z-20`、`min-w-[10rem]`、圓角、邊線、陰影與 hover class 不變 |

AC-01、AC-02 的選單文字色：容器同時加 `text-card-foreground`（與 `Popover`、`DropdownMenu` 同一組配對），表面色與文字色才會在任何主題下成對。篩選選單位於表頭儲存格內，原本繼承表頭的文字色，修正後是 `card-foreground`。

## 切片 S1（唯一）

- **檔案與 symbol**：`src/components/data-table/DataTable.tsx`（`DataTable` 內兩個選單容器的 `className`）；新增 `src/components/data-table/DataTable.style.test.tsx`（`style-browser` project）、`src/styles/color-utilities.test.ts`（`unit` project，node 環境）；`.changeset/datatable-menu-surface.md`。
- **順序**：先寫掃描確認全庫範圍，再改 class，再補測試。
- **Migration／生成檔／consumer 影響**：無 migration。`api-report.txt`、`llms.txt`、`llms-full.txt` 預期無差異。Consumer 升版後選單有背景，不需改程式。
- **測試**：`DataTable.style.test.tsx` 對應 AC-01、AC-02；`color-utilities.test.ts` 對應 AC-03；`pnpm build` 後 `git status` 乾淨加既有測試全綠對應 AC-04。
- **完成定義**：AC-01 到 AC-04 都有對應證據；拿掉修正時 AC-01 到 AC-03 的測試轉紅。
- **Rollout／rollback**：隨下一次 patch 發版；rollback 為 revert 單一 commit。
- **並行**：與 `2026-12-04-avatar-status-dot` 互不相干，可並行。

## Readiness check

- 每條 AC 都對應 S1，S1 的完成定義引用 AC-01 到 AC-04。
- 沒有 Design 文件（Fast path）；無契約、schema、權限或資安觸發點。
- 與 producer 規範無衝突：不新增 token，沿用既有浮層的表面慣例。
