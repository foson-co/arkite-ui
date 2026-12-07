# 04 Verify round-05：Hover 訊號

verdict: SHIP

- 被驗證 commit：`04a91a9`（分支 `feat/hover-signals`，本機、未 push；S10 `b38409a`、規格 rev 6 `0ea9eb2`）；比較基準為 round-01 的凍結基準 `fixtures/v024-{chromium,webkit}.json`（`c77bf1b` = v0.24.0 src，本輪未重產）
- 驗證者：獨立對抗驗證者（未參與實作）。依據 Proposal／Design／Plan revision 6 的 AC-01 到 AC-41
- 日期：2026-12-07。瀏覽器：Playwright 1.58.2 的 Chromium headless shell 與快取中的 WebKit `webkit-2359`（非沙盒、`commit` 等待條件，同 round-01–04）
- 驗收腳本：`04-verify/acceptance/`；本輪結果 `acceptance/results/r05-*`；截圖與對照頁 `04-verify/evidence/index.html` 的 Round-05 節

## 結論

41 條 AC 依 AC 文字都有獨立證據，全部 PASS。round-04 的 FIX-5 已修好：`applyTheme(theme, document.body)`／`applyDarkTheme(theme, document.body)` 不再寫入 `--color-*`。在 3 種頁面 × 7 個主題 × 2 種模式的 42 例中，`#root` 內的所有量測值都和同一頁不呼叫時逐字相同，兩個引擎結果一致。round-04 最差的黑字 1.21，在同一個呼叫下回到頁面值 11.10（AC-41）。`compare.mjs` 兩個引擎都是 49／49、exit 0；全套檢查全綠。8 個程式突變與 3 個文件突變全部被測試抓到。對抗情境（iframe、`<body>` 被替換、`<body>` 當 shadow host、SSR 後 `<body>` 已有 inline 樣式、先 body 再 `#root`）沒有找到違反 AC 或 Proposal 承諾的行為。

## 先行確認：`src` 自 3b883ab 起的變更

`git diff --stat 3b883ab 04a91a9 -- src`：`apply-theme.ts`（+28／−8，其中邏輯只有 2 行）、`apply-theme.test.ts`、`primary-hover.style.test.tsx`、`presets.ts`（只改 JSDoc）、`ThemeSystem.mdx`。產品邏輯的唯一改動：

```ts
const { documentElement, body } = element.ownerDocument
if (element !== documentElement && element !== body) {
  applySubtreePrimary(element, tokens)
}
```

`index.css`、`create-theme.ts`、`theme-file.ts`、`contrast.ts`、元件與 CLI 都沒有差異。因此 AC-10 效能、AC-11 的 Next 路徑、AC-35 4096 窮舉，以及 AC-13/14/16/18–27/29/31 的 unit 證據沿用前輪；其餘牽涉 `applyTheme()` 的瀏覽器情境本輪全部重跑。

## 做法

1. **套件與 consumer**：在 `04a91a9` 的乾淨工作樹執行 `pnpm install --frozen-lockfile`（lockfile 未改）、`pnpm build`、`pnpm pack`（放 session scratch），再用 `build.mjs` 重建拋棄式 consumer app（`@tailwindcss/vite` 加 Vite production build；CSS 分不壓縮、esbuild、lightningcss 三種）。
2. **`hover20.mjs` 依 rev 6 修改**：
   - **新增 AC-41**：42 例加上 3 個同頁參照情境。每例檢查 `<body>` 的 inline 沒有任何 `--color-*`、主題 token 逐字照寫（`bodyTokens` 逐鍵比對 `themeOf(n)[mode]`）、`<html>` 沒有 `--color-*`；`sameRaw` 比對**所有**量測鍵，包含新加的常態 `color`（`:restfg`）、真指標 hover 的 `background-color` 與 `color`、全部 `bg-primary-hover` 位置（portal 也在內），都要與同頁不呼叫逐字相同；另檢查前景對 hover ≥ 4.5。
   - **ADV39 `el=<body>` 9 例**改用 AC-41 的期望（與同頁不呼叫相同），新增 3 個參照情境。
   - 第一次跑時發現驗證者腳本的缺陷：對比檢查只在 `s.expect` 存在時才會執行，所以 AC-41 情境原本沒有算對比。補上 `expect: {}` 後重跑，下文數字都是重跑後的結果。
3. **`r03-docs.test.ts` 依 rev 6 改寫**（同檔名）：round-04 斷言 rev 5 的措辭（「other than `<html>`」「other `--color-*` keep the page」），在 rev 6 下有 8 個紅，屬預期。改寫後的斷言比原本更嚴：四份文件都要寫到 (g) 的 rev 6 每一點，包括「`<body>` 內的元素」與 `#root`、「`<html>`／`<body>` 只寫主題 token、與 0.24.0 相同」、「portal（Modal、Popover、Toast）不在子樹內、維持頁面的主色與 hover」、「只換三個值，`ring`、`input`、背景、邊框、`secondary` 沿用頁面」，並且**不得**再出現 rev 5 的「`<html>` 以外的元素」範圍；MIGRATION 第 7 項的標題與影響範圍逐字比對；changeset 要寫明 inside `<body>`，以及 `<html>`／`<body>` 不變。
4. **`r05-body.test.ts`**（unit，jsdom；`r01-run.sh` 已納入 `r05-*`）：AC-41 的 14 個主題模式 × `<body>`；AC-17 `[property]`（fast-check 200 組 1–6 次的隨機序列，`<body>` 永遠不殘留 `--color-*`，原始 key 依最後一次套用）；iframe 的 `<html>`、`<body>` 與 iframe 內的元素；對抗情境：先 body 再 `#root`、替換掉的 `<body>`、`<body>` 當 shadow host、SSR 後 `<body>` 已有 inline 樣式、未掛上文件的 `<body>` 元素。
5. **`r05-adv.mjs`**（瀏覽器，兩個引擎）：A 用父頁的模組呼叫 `applyDarkTheme(T, iframe.contentDocument.body)`，以及 iframe 的 `#root`；B 換掉 `<body>`（子節點搬過去）；C SSR 後 `<body>` 已有 `--primary`／`--primary-hover-mix`；D 先 body 再 `#root`；E 記錄 `text-primary` 在子樹主題內讀到的值。
6. **`r04-body.mjs`**：加上「no call (page)」列；body 呼叫的每一列都要等於它，否則 exit 1。**`r05-shots.mjs`**：AC-34 四個 story 的截圖、AC-41 的 body 呼叫與 `#root` 對照組、AC-38。
7. **突變**：`r05-mutate.py` 直接改 repo 的 `src`／文件，跑實作者 unit、實作者 style-browser 與驗證者 unit，結束後逐位元組還原；`r05-mutate-browser.sh` 改拋棄式 app 內打包的 `dist/*.js`，重跑 hover20 的 AC-17／38／41／ADV39 與 r05-adv。

## 逐條 AC

| AC    | 結果 | 摘要（除非註明，Chromium 與 WebKit 結果相同）                                                                                                                                                                                                                                                          |
| ----- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS | 33／33；esbuild、lightningcss 產物 33／33                                                                                                                                                                                                                                                              |
| AC-02 | PASS | 44／44                                                                                                                                                                                                                                                                                                 |
| AC-03 | PASS | 1／1                                                                                                                                                                                                                                                                                                   |
| AC-04 | PASS | 2／2，8-bit `[59, 55, 52]`                                                                                                                                                                                                                                                                             |
| AC-05 | PASS | `compare.mjs` 兩個引擎 49／49、exit 0；#20 情境 70／70 與 v0.24.0 不同（比對有鑑別力）                                                                                                                                                                                                                 |
| AC-06 | PASS | 2／2，與凍結基準逐字相同                                                                                                                                                                                                                                                                               |
| AC-07 | PASS | 5／5；壓縮產物 5／5                                                                                                                                                                                                                                                                                    |
| AC-08 | PASS | `index.css` 未動；`r02-stylesheet.test.ts` 重跑通過                                                                                                                                                                                                                                                    |
| AC-09 | PASS | 1／1                                                                                                                                                                                                                                                                                                   |
| AC-10 | PASS | 沿用 round-02（`index.css` 未動）                                                                                                                                                                                                                                                                      |
| AC-11 | PASS | 不壓縮、esbuild、lightningcss 三條路徑各 291／292（含 AC-36–41；唯一的失敗是舊的 ADV38 紀錄）；Next 路徑沿用 round-02                                                                                                                                                                                  |
| AC-12 | PASS | AC-01–09、AC-35–41 兩個引擎都通過；AC-41 為 42／42 × 2                                                                                                                                                                                                                                                 |
| AC-13 | PASS | 沿用；`pnpm test` 全綠                                                                                                                                                                                                                                                                                 |
| AC-14 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-15 | PASS | 6／6；light 與凍結基準相同                                                                                                                                                                                                                                                                             |
| AC-16 | PASS | 沿用；style-browser 全綠                                                                                                                                                                                                                                                                               |
| AC-17 | PASS | hover20 16／16；`<body>`：unit 14 例加上 `[property]` 200 組；iframe 的 `<html>`／`<body>` 不寫，iframe 內元素寫三值（unit 與瀏覽器 A 都驗過）；`r04-apply` `[property]` 200 組仍綠                                                                                                                    |
| AC-18 | PASS | 沿用；`interaction-baseline.style.test.tsx` 全綠                                                                                                                                                                                                                                                       |
| AC-19 | PASS | 沿用（CLI、`createTheme` 未動）                                                                                                                                                                                                                                                                        |
| AC-20 | PASS | 沿用（元件與樣式表未動）                                                                                                                                                                                                                                                                               |
| AC-21 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-22 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-23 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-24 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-25 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-26 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-27 | PASS | 同上                                                                                                                                                                                                                                                                                                   |
| AC-28 | PASS | 兩次 build 的 `dist` 378 檔 sha256 相同；build 後 `src`、`llms-full.txt`、`api-report.txt` 沒有差異                                                                                                                                                                                                    |
| AC-29 | PASS | 沿用                                                                                                                                                                                                                                                                                                   |
| AC-30 | PASS | `r03-docs.test.ts`（rev 6）通過：`DESIGN.md`、`ThemeSystem.mdx`、`llms-full.txt` 寫到 (g) 的 rev 6 每一點；rev 5 的範圍措辭已移除                                                                                                                                                                      |
| AC-31 | PASS | 沿用                                                                                                                                                                                                                                                                                                   |
| AC-32 | PASS | MIGRATION 第 7 項改為「`<body>` 內的元素」、影響範圍為「`<html>`（預設）或 `<body>` 時行為不變」；處理清單有 portal 與其他 token 的範圍說明；CSS 區塊值正確                                                                                                                                            |
| AC-33 | PASS | lint、typecheck、`pnpm test`（105 檔 1599）、style-browser（17 檔 669）、keyboard-browser（7 檔 74）、build、format:check、verify-changesets（Failed 0、Warned 3）全部 exit 0                                                                                                                          |
| AC-34 | PASS | 預設 globals 重截四個 story：#20 列常態 5.17、hover 6.83，真指標 hover 與靜態欄相同。觀感待 Wilson 目視                                                                                                                                                                                                |
| AC-35 | PASS | 具名 8／8；`.dark` 位置 12 例與凍結基準相同；4096 窮舉沿用                                                                                                                                                                                                                                             |
| AC-36 | PASS | 4／4                                                                                                                                                                                                                                                                                                   |
| AC-37 | PASS | 24／24                                                                                                                                                                                                                                                                                                 |
| AC-38 | PASS | 27／27                                                                                                                                                                                                                                                                                                 |
| AC-39 | PASS | 27／27                                                                                                                                                                                                                                                                                                 |
| AC-40 | PASS | 5／5                                                                                                                                                                                                                                                                                                   |
| AC-41 | PASS | **42／42 × 2 個引擎**（三種 CSS 產物都通過）：`<body>` 沒有 `--color-*`、token 照寫；全部量測鍵與同頁不呼叫逐字相同；前景對 hover 最小值：預設頁 11.10、violet 頁 6.76、往白頁面 6.63。`r04-body.mjs` 六列 body 呼叫全部「= page: yes」（round-04 為 1.21／3.17／2.99）；`r05-adv.mjs` 兩個引擎 14／14 |

## 突變（`results/r05-mutations.txt`、`results/r05-mutations-browser.txt`）

| ID  | 突變                                           | 抓到的測試                                                                   | 結果   |
| --- | ---------------------------------------------- | ---------------------------------------------------------------------------- | ------ |
| N1  | 拿掉 `<body>` 排除（= rev 5）                  | 實作者 unit 2、實作者 style 42、驗證者 unit 21                               | CAUGHT |
| N2  | 改用全域 `document` 判斷                       | 實作者 unit 1（iframe）、驗證者 unit 2；**實作者 style 全綠**                | CAUGHT |
| N3  | `<html>` 判斷反轉                              | 實作者 unit 6、style 51、驗證者 26                                           | CAUGHT |
| N4  | `<body>` 判斷反轉                              | 實作者 unit 6、style 93、驗證者 41                                           | CAUGHT |
| D4  | DESIGN.md 刪掉 portal 一句                     | 驗證者 `r03-docs` 1                                                          | CAUGHT |
| D5  | MIGRATION 第 7 項改回「`<html>` 以外的元素」   | 驗證者 `r03-docs` 2                                                          | CAUGHT |
| D6  | ThemeSystem.mdx 刪掉「and on `<body>` itself」 | 驗證者 `r03-docs` 1                                                          | CAUGHT |
| B6  | （瀏覽器）拿掉 `<body>` 排除                   | AC-41 0／42、ADV39 7／16；r05-adv 9 紅                                       | CAUGHT |
| B7  | （瀏覽器）改用全域 `document`                  | hover20 全綠（主頁面只有一個 document）；**r05-adv A 的 3 例 iframe 情境紅** | CAUGHT |
| B8  | （瀏覽器）`<html>` 判斷反轉                    | AC-17 5／16、AC-38 0／27、AC-41 14／42                                       | CAUGHT |
| B9  | （瀏覽器）`<body>` 判斷反轉                    | AC-38 0／27、AC-41 0／42、ADV39 0／16                                        | CAUGHT |

結束後 `git diff -- src DESIGN.md MIGRATION.md` 為空（腳本最後一行輸出 `(empty)`）。

## 程式碼審查

- 判斷式本身正確：`ownerDocument` 只解構一次，`documentElement` 與 `body` 都取自元素所屬的文件，iframe 的情況正確（unit 與瀏覽器 A 都驗過）。`document.body` 為 `null` 的文件，例如 `<head>` 內的 script 執行時：`element !== null` 成立，會照常寫入，不會拋錯；`applyTheme(t, null)` 會因 `element ?? document.documentElement` 落回 `<html>`。
- `<body>` 被替換時，新的 `<body>` 由 `ownerDocument.body` 動態取得，所以排除對它同樣有效（瀏覽器 B 兩個引擎通過）。舊的 `<body>` 一旦脫離文件就被當成一般元素，會寫入三個值；但它不在頁面上，不會畫出任何東西。
- `applySubtreePrimary()` 沒有變動；`removeProperty('--primary-hover-mix')` 對 `<body>` 照常執行（D7）。在 `[property]` 序列下，原始 key 都會跟著最後一次套用。
- 實作者新增的 style 測試（42 例）每例都在同一次 render 中讀取呼叫前後的值，這種寫法排除了 render 差異。驗證者另外以 Tailwind 編譯的 consumer 真 CSS 和**全部**量測鍵（包含 portal）做獨立比對，結果一致。

### 實作者「文件不寫『連結沿用頁面』」的說法：正確

`src/utils/link-text.ts` 的 `linkText = 'text-primary underline …'`，`link` variant 讀的是 `--color-primary`，而本分支的 `index.css` 沒有任何連結色 token。`r05-adv.mjs` E 實測：`applyTheme(violet, .section)` 之後，子樹內的 `text-primary` 是 `rgb(106, 77, 255)`（等於 violet primary；WebKit 為 `rgb(106, 76, 255)`），子樹外維持頁面值。因此在本分支，連結**會**跟著子樹主題變；文件若寫「連結沿用頁面」反而是錯的。AC-30 (g)／32 (g) 的 rev 6 清單是「`ring`、`input`、背景、邊框、`secondary` 等」，沒有要求寫連結，所以不構成缺口。整合 contrast-focus 時依 Design 9.2 C-10 補寫即可。

## 觀察（不擋 SHIP）

- **O-16**：突變 N2／B7（改用全域 `document` 判斷）只有 iframe 情境抓得到。實作者的 unit iframe 例抓到 1 個；實作者的 style-browser 與 hover20 全綠，因為主頁面只有一個 document。O-11 已處理：iframe 例已併入實作者 unit，所以這不是缺口，只是提醒這個不變量只靠那一例守住。
- **O-17**：SSR 或 consumer 先在 `<body>` inline 寫了 `--color-primary`，`applyTheme(T, body)` 不會移除它（`r05-body.test.ts` 有記錄）。這與 0.24.0 相同；AC-41 的「`<body>` 的 inline style 不含任何 `--color-*`」是以本函式不寫入來理解，前提是頁面本來沒有。
- **O-18**：`<body>` 當 shadow host 時排除照常生效；shadow root 內的元素（`ownerDocument` 是主文件、本身不是 `<body>`）會寫三值（unit 已記錄）。shadow tree 內樣式表的 hover 規則是否作用不在本 change 範圍，沒有在瀏覽器量測。
- **O-19**：驗證者 round-04 的 `hover20.mjs`，對沒有 `expect` 的 `sameAs` 情境不會算對比；本輪已修正（見做法 2），前輪結論不受影響，因為前輪的 ADV39／AC-17 都帶有 `expect`。
- 沿用：O-13（el 上手改 `--primary` 時填色不跟著變，符合「字面值」文件）、O-14（`themeToCSS(theme, '.tenant')` 不輸出三個 `--color-primary*`）、O-15（套在 primary `Button` 本身沒有量測）、O-6（`#399` 4.494，與本 change 無關）。`ADV38` 的 1 例失敗是 rev 4 寫法的舊 O-8 紀錄，與 rev 6 無關。

## 既有測試回歸

無。`pnpm test` 105 檔 1599、style-browser 17 檔 669（round-04 為 627，多出的 42 例是實作者的 AC-41）、keyboard-browser 7 檔 74，全綠；驗證者 `r01-run.sh` 7 檔 158，全綠；`compare.mjs` 兩個引擎 exit 0。

## 未驗證範圍

- AC-10 效能、AC-11 的 Next 路徑、AC-35 4096 窮舉本輪沒有重跑：`index.css` 未動，沿用 round-02 的結果。
- 沒有測 Firefox（AC 不要求）；WebKit 是 Playwright 自建的 `webkit-2359`，不等於出貨的 Safari。
- AC-34 的觀感需 Wilson 目視。
- React hydration 與 `applyTheme(theme, body)` 的互動沒有實測。React 不管理 `<body>` 的 style，依推論不受影響。

## 清理

session scratch 裡的 consumer app、tarball、Storybook 靜態建置都不在 repository 內；`src/__verify_r01__/` 由 `r01-run.sh` 的 trap 刪除；`git diff -- src` 為空；README status 未改。
