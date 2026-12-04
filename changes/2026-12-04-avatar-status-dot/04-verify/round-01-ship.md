# 04 Verify round 01：Avatar 裁掉自己的 StatusDot

verdict: SHIP

based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build。
- 日期：2026-12-04
- 沒有修改產品程式碼、既有測試或任何 AC。突變只暫時改工作樹，逐一以 `git checkout` 還原；結束時 `git status --short` 只多出三個 change 的 `04-verify/`。
- 驗收檔在 `04-verify/acceptance/`，截圖在 `04-verify/evidence/`。

## 被驗證的版本

| 項目         | 值                                                                                       |
| ------------ | ---------------------------------------------------------------------------------------- |
| Commit       | `c871b9a`（分支 `fix/datatable-menu-avatar-dot`，未 push）；本 change 的實作在 `23a4034` |
| 基底         | `origin/main` `8de6c96`                                                                  |
| 對照 tarball | npmjs 的 `@arkite-ui/core@0.23.1`，shasum 前 12 碼 `eb74cdc382fb`                        |
| 本機環境     | macOS arm64、Chromium（Playwright，vitest `style-browser` project）、vitest 4.1.2        |

## 裁決

**SHIP（可進閘門 B）。** 五條 AC 全部通過，沒有 FIX。有一項建議在發版前處理、但不擋 SHIP 的觀察（O-1：changeset 少寫一項 consumer 看得到的 DOM 結構變化），由閘門 B 決定要不要補。

## 1. 逐條 AC

執行：

```bash
npm pack @arkite-ui/core@0.23.1 && tar -xzf arkite-ui-core-0.23.1.tgz   # 得到 package/
changes/2026-12-04-avatar-status-dot/04-verify/acceptance/run-acceptance.sh <package 目錄>
# Test Files 1 passed (1) / Tests 514 passed (514)
```

測試（`acceptance/verify-avatar.style.test.tsx`）在真實 Chromium、真實樣式表下執行。像素檢查的做法：把 `Avatar` 放在洋紅色底的區塊上，區塊把 `--color-background`（圓點外圈 `ring-background` 的顏色）設成純藍，對區塊截圖後逐點讀色。這樣外圈、頭像本身的 `bg-muted` 與頁面底色三者不會混淆。測試矩陣是 3 個 variant × 6 個 size × 4 種內容（圖片、`fallback` 縮寫、沒有 `fallback` 也沒有 `alt` 的「?」、圖片載入失敗後的縮寫），四種 status 輪流出現，共 72 種組合。

| AC    | 結果 | 證據                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | 「AC-01 [property]: the status dot and its ring are painted whole (pixels)」72 種組合窮舉：圓點寬高等於 6／8／10／10／12／12px，`right`、`bottom` 與根元素相等；圓心與圓周內側每 10 度一點（36 點）都是圓點的顏色；2px 外圈的中線每 10 度一點（36 點）都是外圈色；外圈的像素面積在理論環面積的 0.8 到 1.2 倍之間。對照組：0.23.1 的 `Avatar` 跑同一個檢查，外圈面積不到理論值的 0.6 倍。實作者的 `Avatar.style.test.tsx` 也通過                           |
| AC-02 | PASS | 「AC-02: the root box keeps its size」72 種組合：24／32／40／48／64／80px，寬高相等                                                                                                                                                                                                                                                                                                                                                                       |
| AC-03 | PASS | 「AC-03: image and initials are still clipped to the shape (pixels)」：circle 6 個 size，四個角是頁面底色、圓內是圖片、圖片像素面積為 πr² 的 0.93 到 1.07 倍；rounded 6 個 size（把 `--radius-lg` 設成 12px，預設主題的 2px 在像素上看不出來），角落是頁面底色、圓角圓心處是圖片；square 6 個 size，方框內每一個像素都是圖片；`className="rounded-none"` 與 `className="rounded-[20px]"` 的裁切形狀跟著根元素走；縮寫在 18 種組合下離方框中心不超過 0.5px |
| AC-04 | PASS | 「AC-04: AvatarGroup overlap, child size and the +N counter are unchanged」3 種 spacing × 6 個 size：重疊量 12／8／4px、子項寬高與垂直位置、`max={3}` 配 5 個子項時顯示「+2」、計數元素的 class 與方框，並與 0.23.1 的 `AvatarGroup` 逐項相同                                                                                                                                                                                                             |
| AC-05 | PASS | build 後 `dist/index.d.ts` 的 `AvatarProps`、`AvatarGroupProps`、`AvatarSize`、`AvatarVariant` 與 `Avatar`／`AvatarGroup` 的宣告，和 0.23.1 的 `dist/index.d.ts` 逐字相同（`Avatar` 的 ref 仍是 `HTMLImageElement`）；`pnpm build` 後 `git status --short` 為空（`api-report.txt` 無差異）                                                                                                                                                                |

目視：`evidence/avatar-contact-sheet.png`，上排是 0.23.1、下排是本次 build，同一組 variant、size 與 status。上排圓形頭像的圓點只剩一小角，下排整顆可見且有外圈。

## 2. 與 0.23.1 的行為比對

同一支測試把 npm 上 0.23.1 的 `dist/index.js` 與原始碼的 `Avatar` 並排渲染後比對。

| 項目                              | 結果                                                                                                                                                                                                                                                                                                  |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DOM 與 computed 尺寸（72 種組合） | 根元素的標籤、class（扣掉 `overflow-hidden`）、16 個 computed 屬性（`display`、`position`、寬高、圓角、背景色、`vertical-align` 等）、`<img>` 的屬性與方框、縮寫的文字與方框與字體、圓點的屬性與方框與 `box-shadow`：全部相同                                                                         |
| `className`、`style`、`ref` 轉發  | `className` 到根元素；`style`、`id`、`title`、`data-*`、`loading`、`width` 與 `ref` 到 `<img>`：兩版相同。顯示縮寫時（沒有 `src`，或圖片載入失敗）`ref.current` 是 `null`：兩版相同                                                                                                                   |
| 圖片載入失敗的 fallback           | `src` 失效時改顯示縮寫，`fallback` 優先於 `alt`：兩版相同                                                                                                                                                                                                                                             |
| `alt` 與無障礙名稱                | 有圖片時 `role="img"` 的名稱來自 `alt`，圓點是 `role="status"`、名稱為 status；顯示縮寫時沒有 `role="img"`（`alt` 只用來產生縮寫）：兩版相同                                                                                                                                                          |
| 沒有 status 時的像素              | 54 種組合（不含載入失敗）逐像素比對，差異只在邊緣的反鋸齒（每張不超過周長 1.5 倍的像素數，單一色頻差不超過 48）                                                                                                                                                                                       |
| 大張非正方形照片（600×240）       | 18 種組合：方框、`<img>` 方框、`object-cover` 的裁切位置與像素都與 0.23.1 相同                                                                                                                                                                                                                        |
| 在排版中的位置                    | 5 種擺法（段落內的行內元素、`flex items-baseline`、`flex items-center`、`inline-block` 包裝、表格儲存格）× 6 個 size × 3 種內容 × 有無 status，共 180 種：頭像相對容器的位置與容器高度都與 0.23.1 相同。這一項是針對「根元素拿掉 `overflow: hidden` 可能改變 inline-flex 的基線」的疑慮，實測沒有變化 |

## 3. 突變

AC-01 標 `[property]`。每個突變只改 `src/components/avatar/Avatar.tsx`，跑完即還原。「實作者」是 `pnpm vitest run --project style-browser src/components/avatar src/theme/radius.style.test.tsx`（90 個測試）；「驗證者」是本目錄的 `run-acceptance.sh`（突變當時為 494 個測試）。

| 編號 | 突變                                                 | 實作者測試    | 驗證者測試     |
| ---- | ---------------------------------------------------- | ------------- | -------------- |
| A1   | 根元素加回 `overflow-hidden`                         | 紅（36 失敗） | 紅（84 失敗）  |
| A2   | 根元素改用 `clip-path` 裁成圓形（不經過 `overflow`） | 紅（36 失敗） | 紅（206 失敗） |
| A3   | 內層 `<span>` 拿掉 `rounded-[inherit]`               | 紅（2 失敗）  | 紅（25 失敗）  |
| A4   | 內層 `<span>` 拿掉 `overflow-hidden`                 | 紅（1 失敗）  | 紅（25 失敗）  |
| A5   | 圓點往內移 2px（`right-0.5 bottom-0.5`）             | 紅（18 失敗） | 紅（144 失敗） |
| A6   | 圓點拿掉 `ring-2`                                    | **綠**        | 紅（144 失敗） |
| A7   | 把 `StatusDot` 移進內層 `<span>`                     | 紅（36 失敗） | 綠（等價突變） |
| A8   | 內層 `<span>` 拿掉 `h-full w-full`                   | 紅（1 失敗）  | 紅（110 失敗） |
| A9   | 根元素拿掉 `relative`                                | 紅（18 失敗） | 紅（145 失敗） |

- 每個會改變行為的突變都至少被一個測試抓到。
- A7 是等價突變：圓點是 `position: absolute`，它的包含區塊是有 `relative` 的根元素，而內層 `<span>` 沒有定位，所以 `<span>` 的 `overflow: hidden` 裁不到圓點，像素與修正後完全相同。驗證者的像素測試因此不紅是正確的；實作者的測試會紅，是因為它斷言「圓點沒有任何 `overflow` 不是 `visible` 的祖先」，這個條件比「整顆可見」嚴格。
- A2 顯示實作者的斷言 (b)（`elementFromPoint` 取樣）能獨立抓到不經過 `overflow` 的裁切，補上了 `03-build.md` 寫的「(b) 是否會獨立轉紅沒有另外確認」。
- A6 只被驗證者的測試抓到，見觀察 O-2。

## 4. 程式碼審查

沒有 FIX 級發現。看過的點：

- 內層 `<span>` 的 `h-full w-full` 以根元素的固定寬高解析；`rounded-[inherit]` 會跟著根元素的圓角（含 `className` 覆寫，已實測）。
- `bg-muted` 留在根元素，透明背景的圖片後面仍是 `muted`，與 0.23.1 相同（像素比對涵蓋不透明圖片）。
- 圓點外圈是 `box-shadow`，不佔版面，也不會讓父層多出捲軸；`AvatarGroup` 的方框與重疊量實測不變。
- `AdminLayout`、`Skeleton` 等內部使用處沒有另外加測試；既有的 unit、keyboard、style 測試全綠。

## 5. 觀察（不擋 SHIP）

- **O-1（建議發版前補）：changeset 少寫一項 consumer 看得到的變化。** `.changeset/avatar-status-dot.md` 寫了根元素不再有 `overflow: hidden`，這一點正確。沒寫的是 DOM 結構：0.23.1 的 `<img>`（或縮寫的 `<span>`）是根元素的直接子元素，現在中間多了一層 `<span>`。`02-plan.md` 的切片 S1 自己列了這項影響（「以 DOM 結構選取的 consumer 樣式或測試可能受影響」），但沒有寫進 changeset。證據：`verify-avatar.style.test.tsx`「the root no longer clips, and its direct child is a wrapper span」——0.23.1 的 `getByRole('img').parentElement` 是根元素，現在不是；`root.querySelector(':scope > img')` 現在是 `null`。受影響的寫法例如 consumer 的 `.my-avatar > img { … }`，或測試裡用 `img.parentElement` 取根元素（本 repo 的 `src/theme/radius.style.test.tsx` 就是這樣寫，只是剛好因為圓角是 `inherit` 而量到相同的值）。建議在 changeset 加一句說明。changeset 其餘敘述（尺寸、props、`AvatarGroup` 重疊不變；圖片與縮寫仍被裁切）都與實測相符。
- **O-2：實作者的回歸測試沒有保護外圈。** 拿掉 `ring-2`（A6）時 `Avatar.style.test.tsx` 仍全綠。外圈不在 AC-01 的文字內（Plan 把「不改 ring」放在不做的範圍），所以不列 FIX；驗證者的像素測試有涵蓋，但它在 `changes/` 下，不會在 CI 跑。
- **O-3：外圈顏色是 `background`。** 修正前，外圈落在頭像形狀以外的部分會被裁掉；現在整圈都畫出來。頭像放在不是 `background` 色的表面上時（例如預設 dark 的 `card` 是 `24 7% 11%`，`background` 是 `24 8% 8%`），圓點外側會看到一圈 `background` 色。這是外圈本來的設計（Plan 不改 ring），只是現在看得到了；沒有另外做像素量測。
- **O-4**：`AvatarGroup` 內帶 status 的頭像，圓點會被下一個重疊的頭像蓋住一部分（`03-build.md` 已列，修正前後相同）。

## 6. 共通閘門（於 `c871b9a`）

| 指令                                                                 | 結果                                                                                                 |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                   | 通過                                                                                                 |
| `pnpm test`                                                          | 通過：102 個檔、1494 個測試                                                                          |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：15 個檔、206 個測試                                                                            |
| `pnpm build`                                                         | 通過；之後 `git status --short` 為空（`api-report.txt`、`llms*.txt`、`bundle-isolation.txt` 無差異） |
| `pnpm verify:treeshake`、`pnpm size`                                 | 通過                                                                                                 |
| `pnpm verify-changesets`                                             | 0 失敗、3 個與本 change 無關的警告                                                                   |
| `check-changes changes/`                                             | 錯誤 0                                                                                               |
| `npm pack --dry-run`                                                 | 不含 `changes/`（同分支另一個 change 的 F-1 與本 change 無關）                                       |

公開門面：changeset 沒有私有連結或秘密值。資安觸發：Plan 標「無」，審查 diff 後同意。

## 7. 未驗證

- 只在 Chromium；Firefox、Safari 沒有驗。
- 裝置像素比只測 1；2x 螢幕下的反鋸齒沒有驗。
- 沒有在 Storybook 或實際 consumer 專案裡目視，只有測試頁的截圖。
- 帶透明度的圖片、動畫 GIF、`srcSet` 沒有測。
- 分支未 push，MR pipeline 沒有跑。
