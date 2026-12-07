# 04 Verify round-04：Hover 訊號

verdict: FIX

- 被驗證 commit：`f48db27`（分支 `feat/hover-signals`，本機、未 push；S9 `979b5ed`、規格 rev 5 `126463d`）；比較基準為 round-01 的凍結基準 `fixtures/v024-{chromium,webkit}.json`（`c77bf1b` = v0.24.0 src，本輪未重產）
- 驗證者：獨立對抗驗證者（未參與實作）。依據 Proposal／Design／Plan revision 5 的 AC-01 到 AC-40
- 日期：2026-12-07。瀏覽器：Playwright 1.58.2 的 Chromium headless shell 與快取中的 WebKit `webkit-2359`（非沙盒、`commit` 等待條件，同 round-01–03）
- 驗收腳本：`04-verify/acceptance/`；本輪結果 `acceptance/results/r04-*`；截圖與對照頁 `04-verify/evidence/index.html` 的 Round-04 節

## 結論

40 條 AC 依 AC 文字全部有獨立證據 PASS。round-03 的 FIX-4 已修好：rev 4 四行寫法寫在 el inline，或主題檔規則排在後面且 el 帶 `.dark` 時，`applyDarkTheme(violet, el)` 的白字都是 **6.17**（round-03 為 3.73），兩個引擎相同（AC-39）。`compare.mjs` 兩個引擎 49／49、exit 0；全套檢查全綠；11 個定向突變全部被抓。

但驗證者自設的對抗情境找到 **FIX-5（中）**：`applyTheme(theme, document.body)`／`applyDarkTheme(theme, document.body)`。`<body>` 不是 `<html>`，所以 rev 5 在它的 inline 寫三個字面值，主要按鈕改畫主題的填色；可是樣式表的 hover 機制從不重新宣告 `<body>`，hover 仍是頁面的。結果是填色和 hover 對不上：最差情況黑字對 hover **1.21**、白字 **3.17**、**2.99**。rev 4 和 0.24.0 在同樣呼叫下填色和 hover 都維持頁面的值，對比沒問題，所以這是 rev 5 新產生的退化。

## 先行確認：`src` 自 de84fbb 起的變更

`git diff --stat de84fbb f48db27 -- src`：

```text
 src/stories/docs/ThemeSystem.mdx        |  29 ++--
 src/theme/__fixtures__/theme-matrix.tsx |   6 +-
 src/theme/apply-theme.test.ts           |  85 ++++++++++
 src/theme/apply-theme.ts                |  32 +++-
 src/theme/presets.ts                    |  12 +-
 src/theme/primary-hover.style.test.tsx  | 289 ++++++++++++++++++++++----------
```

`src/styles/index.css`、`create-theme.ts`、`theme-file.ts`、`contrast.ts`、元件與 CLI 都沒有差異。`presets.ts` 只改 JSDoc，`theme-matrix.tsx` 只改註解。產品邏輯的改動只有 `apply-theme.ts`：`applyTokens()` 在 `element !== element.ownerDocument.documentElement` 時呼叫新的 `applySubtreePrimary()`，寫入三個字面值。所以以下結論沿用 round-02／03：AC-10 效能、AC-11 Next 路徑、AC-35 4096 窮舉、AC-13/14/16/18–29 的 unit 證據。凡是牽涉 `applyTheme()` 的瀏覽器情境，本輪全部重跑。

## 做法

1. **套件與 consumer**：`f48db27` 乾淨工作樹 `pnpm install --frozen-lockfile`（lockfile 未改）、`pnpm build`、`pnpm pack`（session scratch）；`build.mjs` 重建 round-01 的 consumer app（`@tailwindcss/vite` 加 Vite production build，不壓縮／esbuild／lightningcss，產物是 Tailwind 編出的真 CSS）。
2. **`hover20.mjs` 依 rev 5 修改**（期望值仍由 `dist/theme.js` 的主題物件依 AC 文字算出，不讀頁面變數）：
   - AC-06 拿掉 rev 5 刪除的「`applyTheme(violet, 子容器)` 仍為墨色」情境；
   - AC-17 加元素版：具名情境、4 組主題／模式切換（inline 三值逐字等於最後一個主題該模式、後代等於直接套用）、移除 el 的 `style` 屬性 6 例（後代等於 `<body>` 直接子元素）、`<html>` 不論省略 element 或傳 `documentElement` 都沒有任何 inline `--color-*`；
   - AC-36 改為「el 內跟主題、el 外與 `#root` 內 el 外仍為頁面」；AC-37 (b)、AC-38 不寫任何 CSS，並檢查 E 的 inline 三值；
   - 新增 **AC-39**（27 例：(a) 四行預先寫在 E inline × 五個 preset dark；(b) E 帶 `.dark`、`themeToCSS()` 主題規則排在後 × 有／無 `.tenant` 四行規則 × 五個 preset；(c) 純 CSS 三個字面值 × 12 個主題模式）、**AC-40**（5 個具名巢狀情境；F 為 E 內含 `deep` 與 `btn` 的元素）；
   - 新增 **ADV39**（驗證者自設）：el = `<body>`（3 頁 × 3 主題）、el = `#root`（4）、portal、`html .dark` 高特異度主題規則、consumer 套用後手動改 el 的 `--primary`（記錄）。
3. **`r04-apply.test.ts`**（unit，jsdom）：AC-17 具名情境；`[property]`（fast-check 200 組 1–6 次隨機主題／模式序列，結束時 inline 三值與 `--primary-hover-mix` 恰為最後一次）；`<html>` 不寫 `--color-*`；iframe 的 `<html>`（另一個 document）不寫、iframe 內元素會寫；AC-38 的 7 個主題 × 2 模式 inline 三值。
4. **`r03-docs.test.ts` 依 rev 5 改寫**（同檔名，以免 `r01-run.sh` 漏跑）：rev 4 版斷言「四行寫法存在」，rev 5 下本來就該失敗。改寫後的斷言更嚴格，不是放寬：五份文件都不含 `--primary-hover-mix: initial`、rev 3 行或 `hsl(var(--primary-foreground))` 寫法；四份文件都寫到 AC-30 (g) 要求的每一點；兩個可複製的 CSS 區塊與兩處行內 `.tenant` 範例，三個宣告逐字等於 `themePresets.violet.light` 的值（不是只比對字串存在）。
5. **`r04-body.mjs`**：FIX-5 的最小重現與對照組；**`r04-shots.mjs`**：AC-34 四個 story 以預設 globals 重截，另有 AC-38／AC-39／FIX-5 截圖。
6. **突變**：`r04-mutate.py`（改 repo 的 `src`，跑實作者 unit、實作者 style-browser 與驗證者 unit，結束後逐位元組還原）與 `r04-mutate-browser.sh`（改拋棄式 app 內打包的 `dist/*.js`，重跑 hover20 的 rev 5 情境）。

## 逐條 AC

| AC    | 結果 | 摘要（Chromium 與 WebKit 結果相同，除非註明）                                                                                                                                                                                   |
| ----- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | 33／33；esbuild、lightningcss 產物 33／33                                                                                                                                                                                       |
| AC-02 | PASS | 44／44                                                                                                                                                                                                                          |
| AC-03 | PASS | 1／1                                                                                                                                                                                                                            |
| AC-04 | PASS | 2／2，8-bit `[59, 55, 52]`                                                                                                                                                                                                      |
| AC-05 | PASS | `compare.mjs` 兩引擎 49／49、exit 0（round-03 為 50；少的 1 例就是 rev 5 自 AC-06 刪除的子容器情境）；#20 情境 70／70 與 v0.24.0 不同（比對有鑑別力）                                                                           |
| AC-06 | PASS | 2／2（樣式表、`applyTheme(defaultTheme)` 寫在 `<html>`），與凍結基準逐字相同；esbuild／lightningcss 2／2                                                                                                                        |
| AC-07 | PASS | 5／5；壓縮產物 5／5                                                                                                                                                                                                             |
| AC-08 | PASS | `index.css` 未動；`r02-stylesheet.test.ts` 重跑通過                                                                                                                                                                             |
| AC-09 | PASS | 1／1                                                                                                                                                                                                                            |
| AC-10 | PASS | 沿用 round-02（`index.css` 未動）：2.05／2.03，預算 6                                                                                                                                                                           |
| AC-11 | PASS | 不壓縮、esbuild、lightningcss 三條路徑重跑 113／113（含 AC-36–40）；Next 路徑沿用 round-02                                                                                                                                      |
| AC-12 | PASS | AC-01–09、AC-35–40 兩引擎皆過；AC-35 4096 窮舉沿用                                                                                                                                                                              |
| AC-13 | PASS | 沿用（`create-theme.ts`、`contrast.ts` 未動）；`pnpm test` 全綠                                                                                                                                                                 |
| AC-14 | PASS | 同上                                                                                                                                                                                                                            |
| AC-15 | PASS | 6／6；light 與凍結基準相同                                                                                                                                                                                                      |
| AC-16 | PASS | 沿用；style-browser 全綠                                                                                                                                                                                                        |
| AC-17 | PASS | 16／16：`<html>` 版 3 例、元素版具名情境（inline 恰為 violet dark 三值、無 `--primary-hover-mix`、後代等於直接套用）、4 組切換、移除 `style` 6 例、`<html>` 兩種呼叫都沒有 `--color-*`；unit `[property]` 200 組、iframe        |
| AC-18 | PASS | 沿用；`interaction-baseline.style.test.tsx` 全綠                                                                                                                                                                                |
| AC-19 | PASS | 沿用（CLI、`createTheme` 未動）                                                                                                                                                                                                 |
| AC-20 | PASS | 沿用（元件與樣式表未動）                                                                                                                                                                                                        |
| AC-21 | PASS | 同上                                                                                                                                                                                                                            |
| AC-22 | PASS | 同上                                                                                                                                                                                                                            |
| AC-23 | PASS | 同上                                                                                                                                                                                                                            |
| AC-24 | PASS | 同上                                                                                                                                                                                                                            |
| AC-25 | PASS | 同上                                                                                                                                                                                                                            |
| AC-26 | PASS | 同上                                                                                                                                                                                                                            |
| AC-27 | PASS | 同上                                                                                                                                                                                                                            |
| AC-28 | PASS | 重 build 後 `dist` 378 檔 sha256 與前一次 build 相同；`api-report.txt` 對 `c77bf1b` 只多選用 key                                                                                                                                |
| AC-29 | PASS | 沿用                                                                                                                                                                                                                            |
| AC-30 | PASS | `r03-docs.test.ts`（rev 5）通過：沒有四行寫法；寫明三個字面值、無 key 時為黑、不需要自己的 CSS、覆蓋、移除、其他 `--color-*` 沿用頁面、子樹上的 `--primary-hover-mix` 沒有作用；`.tenant` 範例的值等於 violet light。另見 FIX-5 |
| AC-31 | PASS | F-4 斷言已改為 AC-01 行為                                                                                                                                                                                                       |
| AC-32 | PASS | MIGRATION 第 7 項列出相對 0.24.0 的改變；可複製的 CSS 區塊恰為三個字面宣告，值正確；沒有 `initial` 寫法                                                                                                                         |
| AC-33 | PASS | lint、typecheck、`pnpm test`（105 檔 1598）、style-browser（17 檔 627）、keyboard-browser（7 檔 74）、build、format:check、verify-changesets（Failed 0、Warned 3）全部 exit 0                                                   |
| AC-34 | PASS | 預設 globals 重截四個 story（`evidence/r04-hover-signals-*.png`）：#20 列常態 5.17、hover 6.83，真指標 hover 與靜態欄相同。觀感待 Wilson 目視                                                                                   |
| AC-35 | PASS | 具名 8／8，compare 的 `.dark` 位置 12 例與凍結基準相同；4096 窮舉沿用                                                                                                                                                           |
| AC-36 | PASS | 4／4：el 外（`<body>` 直接子元素、`#root` 內 el 外）是頁面值；el 內 10 個位置等於 `color-mix(in oklab, hsl(P) 88%, hsl(K))`，前景為 `hsl(F)` 且 ≥ 4.5                                                                           |
| AC-37 | PASS | 24／24；(b) 不寫 CSS：等於 `color-mix(in oklab, hsl(221 83% 61%) 88%, white)`；IF 句 6 例                                                                                                                                       |
| AC-38 | PASS | 27／27（E 不寫任何 CSS）：inline 三值逐字正確；E 內 10 個位置逐字等於期望、alpha 1、前景為 `hsl(F)` 且 ≥ 4.5；violet (b) 6.17                                                                                                   |
| AC-39 | PASS | 27／27：(a) inline 四行 × 5、(b) E.dark＋主題規則在後 × 有／無規則 × 5、(c) 純 CSS 字面值 × 12；violet 6.17（round-03 為 3.73）                                                                                                 |
| AC-40 | PASS | 5／5：F 內等於 T2，E 內 F 外等於 T1；violet dark 不繼承 T1 的往白；default light 在 F 內提亮                                                                                                                                    |

## FIX-5：`applyTheme(theme, document.body)` 換了填色，hover 卻沒換

**位置**：`src/theme/apply-theme.ts` `applyTokens()` 的 `if (element !== element.ownerDocument.documentElement)`。`<body>` 會進這個分支；Design D20「`<body>` 不是 `<html>`，會寫」這句是有意的決策，實作者的 `apply-theme.test.ts`「also on `<body>`, which is not `<html>`」也鎖住它，但只斷言寫入的值，沒有量 hover。問題的另一半在 `src/styles/index.css` 第 345 行：「`<body>` itself is never re-declared（它的容器是 `<html>`）」。`body *` 的元素拿 `<body>` 當容器查詢：`<body>` 的 hover 探針是從 `:root` 繼承來的頁面 hover，`<body>` 的 `--color-primary` 卻已經是主題的字面值。兩者不相符，條件被當成「consumer 覆寫」而不成立，整頁就沿用頁面的 hover。

**違反**：

- Proposal 期望結果：「任何主色（預設、preset、`createTheme()`、子樹品牌色）下，主要按鈕 hover 的文字對比 ≥ 4.5:1」。
- rev 5 文件的承諾：`DESIGN.md` Hover 一節（AC-30 (g) 的文字）寫「On an element other than `<html>` … everything inside `el` then paints the theme's primary and hovers in the theme's own direction, whatever the page's theme …」；`MIGRATION.md` 第 7 項（「套在 `<html>` 以外的元素時，連同子樹的主色一起換」）、`ThemeSystem.mdx`、changeset 的說法相同，`<body>` 都在範圍內。`DESIGN.md` Theming 一節從 0.24.0 起有一句「On `<body>` itself a `--color-primary` changes the fill but not the hover」，但它講的是 consumer 自己設品牌色。它沒有說 `applyTheme(theme, document.body)` 會替你寫 `--color-primary`；另外三份文件也沒有這句。
- 跟 rev 4／0.24.0 比是退化：同樣的呼叫在當時只寫原始 token，`<body>` 的填色與 hover 都維持頁面值，對比合格。

AC-36／38／39／40 的情境限定「`<body>` 的後代」或「`<body>` 內的子容器」，所以這些 AC 依字面成立；FIX-5 違反的是 Proposal 期望結果和文件承諾，不是某條 AC 的字面。

**重現**（`acceptance/r04-body.mjs`，兩個引擎數字相同，`results/r04-fix5-body.txt`；按鈕為 `#root` 內的 primary `Button`）：

```text
$ node r04-body.mjs --work <w> --engine chromium     （webkit 相同）
default light page | applyDarkTheme(createTheme #2563eb, body) | rest [73,125,238] hover [29,26,23] fg [0,0,0]       | fg/rest 5.45 fg/hover 1.21
default light page | applyDarkTheme(violet, body)             | rest [115,87,255] hover [29,26,23] fg [255,255,255]  | fg/rest 4.63 fg/hover 17.32
lightening dark page | applyDarkTheme(violet, body)           | rest [115,87,255] hover [94,142,242] fg [255,255,255] | fg/rest 4.63 fg/hover 3.17
lightening dark page | applyTheme(defaultTheme, body)         | rest [36,32,30] hover [94,142,242] fg [249,248,246]   | fg/rest 15.22 fg/hover 2.99
control: applyDarkTheme(violet, #root)（兩頁）                 | rest [115,87,255] hover [96,72,215]                   | fg/hover 6.17
control: applyDarkTheme(violet, body) 再刪掉三個字面值（= rev 4） | 預設頁 fg/hover 11.10；往白頁 6.63
```

`hover20.mjs` 的 ADV39 `el=<body>` 9 例中有 6 例失敗，兩個引擎相同（`results/r04-hover20-cand-*.txt`）。另外 3 例通過，只是因為頁面 hover 剛好等於主題 hover。同組的 el = `#root` 4 例全部通過，可見問題只出在 `<body>` 本身。截圖：`evidence/r04-fix5-body-*-{rest,hover}.png`（黑字壓在墨色上）。

**最小重現**：頁面引入 `styles.css`（預設主題、`<html>` 不帶 class），執行 `applyDarkTheme(createTheme({ primary: '#2563eb' }), document.body)`，`#root` 裡放 `<Button>Save</Button>`。常態是藍底黑字（5.45）；指標移上去，hover 變成墨色加深 `rgb(29, 26, 23)`，黑字 1.21。

**嚴重度**：中。`applyTheme(theme, document.body)` 是「整頁換主題但不想碰 `<html>`」或「body 當 app 根節點」時很自然的寫法；rev 5 文件說 `<html>` 以外的元素都適用，結果對比低於 AA，而 rev 4 下同一呼叫沒有問題。

**回退層級**：Design（D20 明寫 `<body>` 要寫入，與 Design 3.2「`<body>` 本身不被重新宣告」互相矛盾），可能還要補 AC。解法方向供參考，不是規定：(a) 把 `<body>` 當作 `<html>`，不寫 `--color-*`，並在文件寫明 `applyTheme(theme, body)` 維持 0.24.0 行為、整頁主題請套在 `<html>`；(b) 在 `<body>` 上另寫 `--color-primary-hover` 的字面混色（墨色要提亮），讓 `body *` 的條件成立。這要另外確認 AC-07 的覆寫語意與墨色例外；(c) 文件明列 `<body>` 為例外，並在 dev mode 警告。不管選哪個，都建議補一條 AC：el = `<body>` 時，hover 對比 ≥ 4.5，或行為與 0.24.0 相同。

> 停止條件提醒（change-lifecycle「停止條件」）：本輪是 Gate B 第 4 輪 FIX，而且同屬「子樹整套換主題」機制：round-02 FIX-3、round-03 FIX-4，rev 5 改由 `applyTheme()` 寫字面值之後又出現 FIX-5，符合「同一機制修了 2 次又出現新問題」。好消息是 rev 5 已把 round-03 的兩個情境與純 CSS 寫法徹底修好，FIX-5 只出在 `<body>` 這一個邊界。協調者應先停下評估。「收窄後接受」只能用在不影響產品行為的發現；FIX-5 會讓對比低於 AA，若要收窄，須至少在文件與程式擇一處理 `<body>`。

## 突變（`results/r04-mutations.txt`、`results/r04-mutations-browser.txt`）

| ID  | 突變（`src/theme/apply-theme.ts`／打包的 `dist/*.js`） | 抓到的測試                                              | 結果   |
| --- | ------------------------------------------------------ | ------------------------------------------------------- | ------ |
| M1  | 拿掉元素分支（不寫字面值）                             | 實作者 unit 5 紅、實作者 style 51 紅、驗證者 unit 19 紅 | CAUGHT |
| M2  | `<html>` 判斷反轉                                      | 實作者 unit 6、style 51、驗證者 20                      | CAUGHT |
| M3  | 方向忽略 key（一律黑）                                 | 實作者 unit 1、style 12、驗證者 3                       | CAUGHT |
| M4a | 只寫兩個值（少 `--color-primary-hover-mix`）           | 實作者 unit 4、style 33、驗證者 19                      | CAUGHT |
| M4b | 只寫兩個值（少 `--color-primary-foreground`）          | 實作者 unit 4、style 30、驗證者 19                      | CAUGHT |
| M5  | 三個值改成 `hsl(var(--primary))` 系列                  | 實作者 unit 5、style 23、驗證者 19                      | CAUGHT |
| M6  | 判斷改用全域 `document.documentElement`（iframe）      | **只有**驗證者 unit 1 紅（iframe 情境）；實作者兩套全綠 | CAUGHT |
| D1  | MIGRATION.md CSS 區塊 violet 主色改錯                  | 驗證者 `r03-docs` 1 紅                                  | CAUGHT |
| D2  | ThemeSystem.mdx 區塊放回 `initial` 行                  | 驗證者 `r03-docs` 2 紅                                  | CAUGHT |
| D3  | DESIGN.md 刪掉「No CSS of your own is needed.」        | 驗證者 `r03-docs` 1 紅                                  | CAUGHT |
| B1  | （瀏覽器）拿掉元素分支                                 | hover20：AC-36 0/4、AC-38 0/27、AC-39 12/27、AC-40 0/5  | CAUGHT |
| B2  | （瀏覽器）`<html>` 判斷反轉                            | AC-17 2/16、AC-38 0/27、AC-40 0/5                       | CAUGHT |
| B3  | （瀏覽器）方向忽略 key                                 | AC-17 11/16、AC-36 2/4、AC-38 21/27、AC-40 2/5          | CAUGHT |
| B4  | （瀏覽器）只寫兩個值                                   | AC-38 0/27、AC-39 12/27、AC-40 2/5                      | CAUGHT |
| B5  | （瀏覽器）填色改 `hsl(var(--primary))`                 | AC-17 8/16、AC-38 0/27、AC-39 12/27                     | CAUGHT |

瀏覽器突變時以 `--only AC-17,AC-36,…,AC-40` 執行，沒有帶上 `*-ref` 參照情境，所以 AC-17／AC-37 的 `sameAs` 檢查在每個突變下都會因為缺參照多出約 6–8 個假紅。上表只列 AC-36／38／39／40 等不靠參照的真實失敗，它們足以判定每個突變都被抓到。M1–M6、D1–D3 結束後 `git diff -- src DESIGN.md MIGRATION.md` 為空。

## 程式碼審查

- `applySubtreePrimary()` 寫的三個值與 AC-38 的字串格式一致（`hsl(<值>)`，無 key 時 `hsl(0 0% 0%)`）。`<html>` 用 `ownerDocument.documentElement` 判斷，iframe 也正確（驗證者 unit 已驗）。`removeProperty('--primary-hover-mix')` 仍保留，D7 不變。
- 實作者 `apply-theme.test.ts` 的元素版 5 項與 `primary-hover.style.test.tsx` 的 AC-38／39／40 情境涵蓋了 M1–M5；`RE_RESOLVE` 四行保留下來，作為 AC-39 (a)(b) 的回歸輸入，用法合理。
- `<body>` 的測試只斷言寫入值、沒有量 hover，所以沒能發現 FIX-5（見上）。

## 觀察（不擋 SHIP）

- **O-11**：實作者測試沒有 iframe 情境。Design 寫明「判斷用 `ownerDocument.documentElement`，所以 iframe 內的 `<html>` 同樣不寫」，但突變 M6（改用全域 `document`）只有驗證者的 `r04-apply.test.ts` 抓得到。建議把 iframe 那一項併入實作者測試。
- **O-12**：子樹主題不會傳到 portal（Modal、Popover、Toast 掛在 `<body>` 下）。這是既有行為：原始 token 本來就傳不到；本輪 `ADV39 portal` 2 例確認 portal 維持頁面 hover，與頁面一致、對比沒問題。`DESIGN.md` 在子樹品牌色一段有寫「portals mounted on `<body>` keep the page's hover」，但 `applyTheme(theme, el)` 那一段沒寫，租戶區塊裡開的 Modal 會是頁面主色。建議在同一段補一句。
- **O-13**：`applyTheme(theme, el)` 之後，consumer 若在 el 上手動改 `--primary`，填色不會跟著變（字面值；`ADV39 consumer sets --primary` 記錄：仍為 violet，hover 正確）。這和文件「literals」的說法一致；0.24.0 的填色本來也不跟子樹的 `--primary` 走。
- **O-14**：`themeToCSS(theme, '.tenant')`（SSR 最自然的子樹寫法）仍只輸出原始 token，不輸出三個 `--color-primary*`，所以子樹主色不會變。文件要求不用 JS 時手寫三個字面值，沒有承諾 `themeToCSS` 有對等行為，因此列觀察。round-03 的 O-8（rev 4 寫法配 `themeToCSS(T, '.section')`）隨著四行寫法移出文件已不適用；`ADV38` 那 1 例失敗是舊寫法的記錄，與 rev 5 無關。
- **O-15**：沒有量測把 `applyTheme(theme, el)` 套在 primary `Button` 本身的情況。依 AC-09 的機制推測，方向取自父元素，墨色頁面上會被提亮，與文件「品牌色設在外層元素」的既有限制相同。
- 沿用 round-02 的 O-6（`#399` 8-bit 4.494，與本 change 無關）。

## 既有測試回歸

無。`pnpm test` 105 檔 1598、style-browser 17 檔 627（round-03 為 596，增加的都是實作者 rev 5 測試）、keyboard-browser 7 檔 74，全綠；驗證者 `r01-run.sh` 6 檔 120，全綠；`compare.mjs` 兩引擎 exit 0。

## 未驗證範圍

- AC-10 效能、AC-11 的 Next 路徑、AC-35 4096 窮舉本輪沒有重跑：`index.css` 與 round-02 驗證的 `2a75735` 相同，沿用 round-02 結果。
- 沒有測 Firefox（AC 不要求）；WebKit 是 Playwright 自建的 `webkit-2359`，不等於出貨的 Safari。
- AC-34 的觀感需 Wilson 目視。
- SSR／hydration 前後呼叫 `applyTheme(theme, el)` 的互動沒有實測（React 只 diff 自己管的 style key，依推論不會清掉 inline 三值）。

## 清理

session scratch 裡的 consumer app、tarball、Storybook 靜態建置都不在 repository 內；`src/__verify_r01__/` 由 `r01-run.sh` 的 trap 刪除；`git diff -- src` 為空；README status 未改。
