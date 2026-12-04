# 02 Plan：Avatar 裁掉自己的 StatusDot

revision: 1

來源：公開 issue foson-co/arkite-ui#7「Avatar clips its StatusDot」。Fast path，本檔同時記錄問題、範圍與 AC。

## 問題與現況證據

`src/components/avatar/Avatar.tsx` 的根元素同時有 `overflow-hidden` 與形狀圓角（預設 `rounded-full`），`StatusDot` 以 `absolute right-0 bottom-0` 渲染在根元素內。圓點在方框的右下角，而圓形的右下角在形狀之外，所以圓點大半被裁掉。`rounded` 會被 `rounded-lg` 的圓角裁到一部分；`square` 不會裁到圓點本體，但圓點外圈的 `ring-2` 會被裁掉。

## 範圍

- 裁切移到內層：新增一個包住圖片或縮寫的元素負責 `overflow-hidden`，圓角以 `inherit` 跟隨根元素；根元素不再裁切，圓點留在根元素內。
- 回歸測試：真瀏覽器，涵蓋 6 個 size 乘 3 個 variant。

不做：不改圓點的位置、尺寸與 `ring`；不改 `Avatar` 的 props、`ref` 指向（仍是 `<img>`）與尺寸；不改 `AvatarGroup`；不改 `StatusDot`；不動 hover、focus 樣式。

## 驗收條件

| ID    | 現行行為                                                          | 預期行為                                                                                                                                                                                          | 不得改變的行為                                                                                           |
| ----- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| AC-01 | 有 `status` 的 `Avatar`，圓點被根元素的 overflow 與圓角裁掉一部分 | WHEN `Avatar` 帶 `status` 渲染（任一 `size`、任一 `variant`，顯示圖片或縮寫）THE SYSTEM SHALL 讓圓點整顆可見：圓點沒有任何會裁切內容的祖先，且圓點的圓心與邊緣各點命中的都是圓點本身 `[property]` | 圓點仍貼齊根元素方框的右下角（`right`、`bottom` 與根元素相等）                                           |
| AC-02 | —                                                                 | —                                                                                                                                                                                                 | 根元素的方框尺寸：`xs` 24、`sm` 32、`md` 40、`lg` 48、`xl` 64、`2xl` 80（px，寬高相等），各 variant 皆同 |
| AC-03 | —                                                                 | —                                                                                                                                                                                                 | 圖片與縮寫仍被裁成 variant 的形狀（圓形時圖片的方角不繪出）；縮寫仍在方框中央                            |
| AC-04 | —                                                                 | —                                                                                                                                                                                                 | `AvatarGroup` 的重疊量：`tight` 12px、`normal` 8px、`loose` 4px；子項尺寸與垂直位置不變                  |
| AC-05 | —                                                                 | —                                                                                                                                                                                                 | `AvatarProps`、`AvatarGroupProps` 與 `ref` 型別不變；`api-report.txt` 無差異                             |

AC-01 標 `[property]`：對 size 與 variant 的全部組合成立。組合是有限的 18 種乘 2 種內容，以窮舉取代隨機產生。

## 切片 S1（唯一）

- **檔案與 symbol**：`src/components/avatar/Avatar.tsx`（`Avatar` 的 render：根元素 class 與新增的內層 `<span>`）；新增 `src/components/avatar/Avatar.style.test.tsx`（`style-browser` project）；`.changeset/avatar-status-dot.md`。
- **Migration／生成檔／consumer 影響**：無 migration。`api-report.txt`、`llms.txt`、`llms-full.txt` 預期無差異。Consumer 影響：根元素不再有 `overflow: hidden`；透過 `className` 樣式化根元素且依賴它裁切自訂內容的 consumer 需自行加 `overflow-hidden`（寫入 changeset）。根元素的直接子元素從「圖片或縮寫」變成「內層 `<span>`」，以 DOM 結構選取的 consumer 樣式或測試可能受影響。
- **測試**：`Avatar.style.test.tsx` 對應 AC-01 到 AC-04；`pnpm build` 後 `api-report.txt` 無差異對應 AC-05；既有 `Avatar.test.tsx` 與 `src/theme/radius.style.test.tsx` 不修改且須維持綠燈。
- **完成定義**：AC-01 到 AC-05 都有對應證據；拿掉修正時 AC-01 的測試轉紅。
- **Rollout／rollback**：隨下一次 patch 發版；rollback 為 revert 單一 commit。
- **並行**：與 `2026-12-04-datatable-menu-surface` 互不相干，可並行。

## Readiness check

- 每條 AC 都對應 S1，S1 的完成定義引用 AC-01 到 AC-05。
- 沒有 Design 文件（Fast path）；無契約、schema、權限或資安觸發點。
- 與 producer 規範無衝突：不改 token、不改公開 API。
