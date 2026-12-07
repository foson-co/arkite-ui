# 04 Verify round-02：Hover 訊號

verdict: FIX

- 被驗證 commit：`2a75735`（分支 `feat/hover-signals`，本機、未 push；S6 `94c5e87`、S7 `397a6f5`）；比較基準 `c77bf1b`（`src/styles/index.css` 與 `v0.24.0` 逐位元組相同，本輪再以 `cmp` 確認）
- 驗證者：獨立對抗驗證者（未參與實作）。依據 Proposal／Design／Plan revision 3 的 AC-01 到 AC-37、I-1 到 I-13
- 日期：2026-12-07。瀏覽器：Playwright 1.58.2 的 Chromium headless shell 與快取中的 WebKit `webkit-2359`（回報 Safari 26.0，以 `executablePath` 指定，與 round-01 相同）
- 驗收腳本：`04-verify/acceptance/`（沿用 round-01 並擴充，見「做法」）；結果 `acceptance/results/r02-*`；凍結基準仍是 round-01 在 `c77bf1b` 產生一次的 `fixtures/v024-{chromium,webkit}.json`（本輪未重產）；截圖與對照頁 `04-verify/evidence/index.html` 的 Round-02 節

## 結論

37 條 AC 依 AC 文字全部有獨立證據 PASS；round-01 的 FIX-1、FIX-2 都已修好（`compare.mjs` 兩個引擎 50／50、exit 0；`DefaultDark` 在預設 globals 下確實是 dark）。

但有一個 **FIX-3（中，文件／規格層）**：rev 3 新寫進 `DESIGN.md`、`ThemeSystem.mdx`、`MIGRATION.md` 的「子樹整套重新解析主題」寫法 `--color-primary-hover-mix: hsl(var(--primary-hover-mix))`，套用的主題沒有 `primary-hover-mix` 時（五個 preset 全部、以及 `createTheme()` 的 3001／4096 個輸入）會失效：

- 頁面上沒有任何 `--primary-hover-mix`（預設主題、preset 頁面）時，子樹裡主要按鈕的 hover 是 **`rgba(0, 0, 0, 0)`**，按鈕底色在 hover 時整個消失，白字落在頁面底色上；
- 頁面是 `createTheme('#2563eb')` dark（`<html>` 上為往白）時，`applyDarkTheme(violetTheme, el)` 子樹繼承頁面的往白，violet 被提亮，白字 **3.73:1**。

這個寫法是 Proposal D19 拍板、AC-30 (g)／AC-32 (g)／AC-37 指定的字面，實作照 AC 寫，所以 AC-30、AC-32 依文字仍判 PASS；問題在規格本身，回退層級見 FIX-3。

其餘：AC-35 的 4096 窮舉 0 差異；AC-10 比值 2.05／2.03（預算 6）；五條建置路徑的 `--color-primary-hover-mix` 都未被改寫；實作者列的 4 個突變加驗證者 5 個全部被抓到。

## 做法

1. **套件與 consumer**：`2a75735` 乾淨工作樹 `pnpm build`、`pnpm pack`（tarball 的 `src/styles/index.css` 與 `HEAD` 以 `cmp` 確認相同）；`c77bf1b` 以 `git archive` 匯出到 session scratch、`pnpm install --frozen-lockfile`、`pnpm build`、`pnpm pack`。`build.mjs` 重建 round-01 的六種 consumer CSS（候選版另含 esbuild、lightningcss 壓縮）。
2. **`hover20.mjs` 擴充（rev 3）**：
   - harness 在 `.section` 內加第二個 `.dark` 子樹：`.dark` 元素本身畫 `bg-primary-hover`（`dk0`）、四層深的後代（`dk1`）、`.dark` 內再巢狀的 `.dark`（`dk2`）與其深層後代（`dk3`）、一顆放在 `.dark > .dark` 裡的 primary `Button`（`btnDk2`，真指標 hover）。新位置加在 round-01 位置之後，凍結基準只以 round-01 的 key 比對。
   - AC-02 的 m 依 rev 3 改取 `<html>` 的 `--primary-hover-mix`；`applyDarkTheme(createTheme('#2563eb'))` 由 extra 改為正式情境（三色）；另加 `themeToCSS(#2563eb)` light／dark、`themeFileToCSS(#4263EB)` light，以及 Design I-13 的「品牌色設在巢狀 `.dark` 之內、主題以 CSS 規則套用」兩例。
   - 新增 AC-35（三種套用 × 兩色具名，`.dark` 子樹所有位置與兩顆真指標按鈕逐字等於 `<body>` 直接子元素，Chromium 另比 AC 寫的字串；另加 `<body class="dark">` 兩例）、AC-36（4 例）、AC-37（(a)、(b)、16 個性質例：4 種頁面 × M 為 hex／`rgb()`／`hsl()`／`white`、C 隨機；IF 句 6 例，所有位置與「不設」逐字相同）。
   - 對抗情境 `DOC`（3 例）：文件的整套重新解析寫法配沒有 `primary-hover-mix` 的主題（FIX-3）。
3. **`compare.mjs`**：沿用 round-01 的 50 個「與 v0.24.0 相同」情境；另把 AC-15／AC-35 light 情境裡**每一個** `.dark` 位置（`nestedDark`、`dk0`–`dk3`、`bodyChild`、兩顆按鈕）與凍結基準的巢狀 `.dark` 值逐字比對。
4. **`r02-ac35-sweep.mjs`**（AC-35 窮舉，Chromium）：4096 個三位 hex 以 `themeFileToCSS()` 套用，量 5 個 `.dark` 位置與指標停住的 `.dark > .dark` 按鈕，與 `<body>` 直接子元素比；前景對比以 computed `oklab()` 字串量化前的亮度（驗證者自己寫的 oklab → sRGB 轉換）與 8-bit 兩種都記錄。
5. **單元層**：`r02-stylesheet.test.ts`（依 rev 3 AC-08 文字新寫，6 項）；`r01-theme.test.ts` 的 I-5 名稱比對改為 `(?<![\w-])--primary-hover-mix\s*:`（round-01 的寫法會誤中 rev 3 的 `--color-primary-hover-mix`）；`r01-run.sh` 一併複製 `r02-*.test.ts`。四檔 77 項全過。
6. **其他沿用**：`buttons.mjs`／`buttons-check.mjs`（AC-20–25、29）、`perf.mjs`（AC-10）、`next-ac11.mjs`（加 AC-35 `.dark > .dark` 情境與產物 `--color-primary-hover-mix` 檢查）、新 `r02-ac11-css.mjs`（Vite 三條路徑產物）、`ac19-cli.sh`、`ac33.sh`、新 `r02-shots.mjs`（AC-34）、新 `r02-mutate.py`。
7. `fix1-impact.test.ts` 是 round-01 對 rev 2 機制的模型（以 dark 的 mix 混 light 填色），rev 3 機制已不成立，本輪以瀏覽器窮舉（第 4 點）取代，未再執行。

## 逐條 AC

| AC    | 結果 | 摘要（Chromium／WebKit 皆同，除非註明）                                                                                                                                                                                                                                                                                                   |
| ----- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | 33 情境，E 的每個後代（含新增的 `.dark` 子樹位置）逐字等於同頁 `加深(C, 黑)`；`#2563eb` 白字 6.44                                                                                                                                                                                                                                         |
| AC-02 | PASS | 44 情境（m＝`<html>` 的 `--primary-hover-mix`）：12 主題模式 × 3 色、`applyDarkTheme(createTheme('#2563eb'))` 三色（m＝白）、CSS 規則套用的品牌主題 3 例、I-13 兩例（巢狀 `.dark` 內的品牌色往 `:root` 的方向加深）                                                                                                                       |
| AC-03 | PASS | 三範圍各自加深，portal＝`#2563eb` 加深                                                                                                                                                                                                                                                                                                    |
| AC-04 | PASS | 後代逐字提亮，8-bit `[59, 55, 52]`                                                                                                                                                                                                                                                                                                        |
| AC-05 | PASS | `compare.mjs` 50／50 與凍結基準逐字相同，exit 0（`results/r02-compare-*.txt`）                                                                                                                                                                                                                                                            |
| AC-06 | PASS | 3 情境全位置（含 `.dark > .dark`）逐字提亮，白字 11.10、亮度比 1.37                                                                                                                                                                                                                                                                       |
| AC-07 | PASS | 5 情境全過                                                                                                                                                                                                                                                                                                                                |
| AC-08 | PASS | `r02-stylesheet.test.ts`：`--color-primary-hover-mix` 恰一次、祖先鏈恰為 `[":root"]`、值逐字；`var(--primary-hover-mix` 全檔恰一次；`@theme` 與兩條 `@container`（查詢與重新宣告）讀 `var(--color-primary-hover-mix)`；不宣告 `--primary-hover-mix`；其他 `--color-primary-hover` 宣告都在 `@container style(` 內；無 `from`、`if(`       |
| AC-09 | PASS | 按鈕自帶品牌色時 hover 逐字等於 `提亮(#2563eb)`                                                                                                                                                                                                                                                                                           |
| AC-10 | PASS | 未壓縮 **2.05**（2.05／2.02／2.05）、lightningcss **2.029**（2.03／2.029／2.02），預算 6。原始數字見下節                                                                                                                                                                                                                                  |
| AC-11 | PASS | Vite 不壓縮、esbuild、lightningcss（AC-01／04／06／07／35 共 49 情境）與 Next 15.5.23＋`@tailwindcss/postcss` 4.3.3（8 情境，含 AC-35 `#2563eb` `.dark > .dark`）兩個引擎全過；四種產物都是 2 條 `@container style(`、2 個 `@property`、`--arkite-ink` 為 `24 10% 13%`、`--color-primary-hover-mix:hsl(var(--primary-hover-mix,0 0% 0%))` |
| AC-12 | PASS | AC-01 到 AC-09 與 AC-35 到 AC-37 的瀏覽器情境兩個引擎都過；4096 窮舉跑 Chromium                                                                                                                                                                                                                                                           |
| AC-13 | PASS | 4096＋5 輸入、8202 模式 ≥ 4.5（最低 4.501）；S6／S7 未動 `create-theme.ts`、`contrast.ts` 邏輯                                                                                                                                                                                                                                            |
| AC-14 | PASS | (a)–(d) 窮舉＋`fast-check` 3000 組                                                                                                                                                                                                                                                                                                        |
| AC-15 | PASS | dark 六情境逐字提亮、黑字 6.63／7.18；light 六情境與凍結基準逐字相同，**含巢狀 `.dark`、`.dark` 本身、深層、`.dark > .dark` 與兩顆按鈕**（round-01 FAIL 已解除）                                                                                                                                                                          |
| AC-16 | PASS | 20 主題模式 × 兩引擎，`hoverLuminance()` 與瀏覽器差 ≤ 0.005                                                                                                                                                                                                                                                                               |
| AC-17 | PASS | 三路徑 inline 無 `--primary-hover-mix`，hover 與直接套 violet 逐字相同                                                                                                                                                                                                                                                                    |
| AC-18 | PASS | 凍結 fixture 逐位元組相同、preset 無 key、`interaction-baseline.style.test.tsx` 全綠                                                                                                                                                                                                                                                      |
| AC-19 | PASS | CLI 實跑：`#2563eb` 只多兩行；`#10b981` 與 `c77bf1b` 逐字相同                                                                                                                                                                                                                                                                             |
| AC-20 | PASS | 亮度比最低 1.213、文字 4.776                                                                                                                                                                                                                                                                                                              |
| AC-21 | PASS | 對 background 1.307、對 card 1.332、文字 4.776                                                                                                                                                                                                                                                                                            |
| AC-22 | PASS | opacity 1、alpha 1                                                                                                                                                                                                                                                                                                                        |
| AC-23 | PASS | 同頁運算式相同、`:root` 覆寫兩種皆跟著變                                                                                                                                                                                                                                                                                                  |
| AC-24 | PASS | 與 v0.24.0 逐字相同                                                                                                                                                                                                                                                                                                                       |
| AC-25 | PASS | 16,800 項屬性 gradient 與 primary 逐字相同                                                                                                                                                                                                                                                                                                |
| AC-26 | PASS | 警告各恰一次、production 不印                                                                                                                                                                                                                                                                                                             |
| AC-27 | PASS | 三個 utility 與 `c77bf1b` 逐字相同                                                                                                                                                                                                                                                                                                        |
| AC-28 | PASS | `dist/index.d.ts` 的 `@deprecated` 緊接 `'gradient'`；`api-report.txt` 與 `54d8cca` 相同                                                                                                                                                                                                                                                  |
| AC-29 | PASS | destructive、link 與 v0.24.0 逐字相同                                                                                                                                                                                                                                                                                                     |
| AC-30 | PASS | (a)–(g) 文字俱在、不再推薦子樹設 `--primary-hover-mix`、`llms-full.txt` 重產無差異。**但 (g) 指定的整套重新解析寫法本身有 FIX-3 的缺陷**                                                                                                                                                                                                  |
| AC-31 | PASS | 無 F-4 提亮斷言                                                                                                                                                                                                                                                                                                                           |
| AC-32 | PASS | (a)–(g) 俱在；(g) 的第二段 CSS 即 FIX-3 的寫法                                                                                                                                                                                                                                                                                            |
| AC-33 | PASS | lint、typecheck、`pnpm test`（105 檔 1592）、style-browser（17 檔 560）、keyboard-browser（7 檔 74）、build、verify-changesets（Passed 6、Warned 3）全部 exit 0；build 後 `src` 與產物無差異。`format:check` 第一次只因驗證者自己重寫的 `results/ac16-*.json` 失敗，格式化後重跑通過                                                      |
| AC-34 | PASS | 預設 globals 重截四個 story（`evidence/r02-hover-signals-*.png`）；截圖前記錄 `DefaultDark`：`<html class="dark">`、`--primary: 40 15% 94%`、外框 `rgb(22, 20, 19)`；對照頁已更新。觀感待 Wilson 目視                                                                                                                                     |
| AC-35 | PASS | 具名 6 例（＋`<body class="dark">` 2 例）所有 `.dark` 位置與真指標按鈕逐字等於 `<body>` 直接子元素，Chromium 為 `oklab(0.479475 -0.0239316 -0.188001)`／`oklab(0.490831 -0.00583595 -0.182643)`，白字 6.84／6.54，兩引擎與各自凍結基準逐字相同；4096 窮舉 0 差異，前景量化前最低 4.5014（`#e57`）                                         |
| AC-36 | PASS | 4 例：el 每個後代＝`<body>` 子元素；violet 白字 6.76                                                                                                                                                                                                                                                                                      |
| AC-37 | PASS | (a) 白字 7.42（不設時 4.41）；(b) 等於 `color-mix(in oklab, hsl(221 83% 61%) 88%, white)`、黑字 6.63；性質 16 例；IF 句 6 例逐字不變                                                                                                                                                                                                      |

## FIX-3：文件的「子樹整套重新解析主題」寫法，配沒有 `primary-hover-mix` 的主題時，hover 變透明或提亮

**位置**：`DESIGN.md` Interaction signals → Hover 的「A subtree that needs another direction…」一點與 Theming 段；`src/stories/docs/ThemeSystem.mdx` 第 241–246 行；`MIGRATION.md` v0.24.x → v0.25.0 第二段 CSS（`.tenant { --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix)); }`）。來源是 Proposal D19／AC-30 (g)／AC-32 (g)／AC-37 的字面。

**為什麼會壞**：`applyTheme(theme, el)` 在主題沒有 `primary-hover-mix` 時會從 el **移除** `--primary-hover-mix`（D7／AC-17）。於是 el 上的 `hsl(var(--primary-hover-mix))` 取的是祖先的值：

1. 祖先都沒有（預設主題、preset 頁面）：`var()` 沒有 fallback，`--color-primary-hover-mix` 在 el 上變成 guaranteed-invalid，el 後代逐元素重新宣告的 `color-mix(…, var(--color-primary-hover-mix))` 也無效，`bg-primary-hover` 變成透明。
2. `<html>` 上是往白（`createTheme()` 的提亮模式）：el 繼承往白，preset 的白字填色被提亮。

文件寫的是「A subtree that re-resolves a whole theme — `applyTheme(theme, el)` plus … — writes `--color-primary-hover-mix: hsl(var(--primary-hover-mix))` there too」，沒有限定主題要帶這個 key；最常見的多租戶寫法（不同區塊套不同 preset）照做就會踩到。Proposal 的期望結果「任何主色（預設、preset、`createTheme()`、子樹品牌色）下，主要按鈕 hover 的文字對比 ≥ 4.5」因此不成立。

**重現**（`acceptance/hover20.mjs` 的 `DOC` 情境；兩個引擎相同，`results/r02-hover20-cand-*.txt`）：

```text
$ node hover20.mjs --work <w> --tag cand --engine chromium --only DOC
cand chromium none: 0/3 checked scenarios pass {"DOC":{"pass":0,"fail":3}}
  FAIL DOC re-resolve recipe: default page / applyTheme(violet, E)
       [{"pos":"deep","want":"oklab(0.495396 0.0474097 -0.213945)","got":"rgba(0, 0, 0, 0)"}, …nested, btn 同]
  FAIL DOC re-resolve recipe: applyTheme(neutral) page / applyTheme(ocean, E)
       [{"pos":"deep","want":"oklab(0.500273 -0.0412474 -0.166035)","got":"rgba(0, 0, 0, 0)"}, …]
  FAIL DOC re-resolve recipe: dark createTheme #2563eb page / applyDarkTheme(violet, E)
       [{"pos":"deep","want":"oklab(0.513722 0.0501144 -0.202412)","got":"oklab(0.633721 0.0501198 -0.202409)"}, …,
        {"pos":"contrast","got":3.73}]
```

前兩例按鈕常態為 `rgb(106, 77, 255)`／`rgb(0, 115, 230)`、文字 `rgb(255, 255, 255)`，hover 時 `background-color: rgba(0, 0, 0, 0)`（腳本記錄的對比 21 是透明色換算成黑的假值；實際是白字落在白色頁面上）。截圖：`evidence/r02-fix3-recipe-violet-rest.png`、`r02-fix3-recipe-violet-hover.png`（hover 時按鈕消失）。

**最小重現**：任一頁面引入 `styles.css`（不套其他主題），加上 `<style>.tenant { --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix)); }</style>`，對 `<div class="tenant">` 執行 `applyTheme(themePresets.violet, el)`，在裡面放 `<Button>`，指標移上去：底色消失。

**嚴重度**：中。套件程式碼照 AC 運作，沒有既有寫法受影響（0.25.0 尚未發佈）；但這是 rev 3 新增、文件主動推薦給 consumer 的寫法，照做的結果是主要按鈕 hover 消失或掉到 AA 以下。

**回退層級**：規格錯誤（D19 的寫法、AC-30 (g)／AC-32 (g)／AC-37 的字面），依回退規則回到 Proposal／Design 修正寫法與 AC，再改三份文件。修正方向供參考、不是規定，我也未逐一實測：寫法改成有 fallback 的 `hsl(var(--primary-hover-mix, 0 0% 0%))` 可修第 1 種情形，但第 2 種情形（el 繼承頁面的往白）仍在；要兩種都對，寫法還要擋住繼承（例如子樹同時寫 `--primary-hover-mix: initial`，主題有 key 時 inline 值仍勝出），或限定這個寫法只適用帶 key 的 `createTheme()` 主題、preset 子樹改用別的寫法。新 AC 應涵蓋「preset 子樹」與「頁面往白時的 preset 子樹」兩種情形。

## 實作者的實作層決策

1. **S6-1：窮舉的 AA 用量化前亮度（`oklabLuminance()`）**：合理。AC-13 的 4.5 以 `contrast.ts` 定義，AC-35 的「≥ 4.5」比的是同一個保證；我以自己寫的 oklab 轉換重跑：量化前最低 4.5014（`#e57`），8-bit 只有 `#399` 4.494。`#399` 是 light 往黑、沒有 key 的輸入（`contrast.ts` 算 4.5145），頂層、v0.24.0 與 0.23.x 都是同一個值，與 FIX-1 無關。列為觀察 O-6。
2. **S6-2：未新增 0.24.0 fixture**：合理。AC-35 的兩個字串就是 round-01 凍結基準的值；本輪 `compare.mjs` 直接把 AC-35 情境每個 `.dark` 位置對凍結基準比，兩個引擎都相同。
3. **只靠原始碼斷言守住的兩個突變**：
   - 「宣告移到 `@theme`」（R4）：瀏覽器行為確實相同（Tailwind 輸出到 `:root, :host`，同一元素），只能靠原始碼斷言，合理。
   - 「兩條查詢的加深式改回讀原始 token」（R2）：實作者說「行為相同」，**不正確**。品牌色設在巢狀 `.dark` **之內**、主題以 CSS 規則套用（`themeFileToCSS(#2563eb)` light）時，該突變讓品牌色子樹拿到頁面的 hover，而不是品牌色的加深（我的 I-13 情境抓到：`dk1` 期望 `oklab(0.612363 …)`，突變後 `oklab(0.479475 …)`）。這不是 FIX：產品碼是對的，突變也有原始碼斷言（實作者 4 紅、我 2 紅）與我的瀏覽器測試抓到。列為觀察 O-7，建議實作者的 style 測試補這一例。

## 突變（`acceptance/r02-mutate.py`，`results/r02-mutations.txt`）

原始碼突變改 repo 的 `src` 後跑指定測試、`finally` 以原位元組寫回並斷言相同；CSS 的瀏覽器突變只改拋棄式 app 內解開的 tarball（`mut-browser.mjs`，每個突變獨立工作目錄），另在同一個 app 上跑 AC-35 窮舉。結束時 `git diff -- src` 為空。

| ID  | 突變                                                                   | 實作者 unit／style | 驗證者 unit | 驗證者瀏覽器                                                                                         |
| --- | ---------------------------------------------------------------------- | ------------------ | ----------- | ---------------------------------------------------------------------------------------------------- |
| R1  | [實作者 1] 規則 1 的重新宣告改回讀 `hsl(var(--primary-hover-mix, …))`  | 2／9 紅            | 2 紅        | 32 個 AC 情境紅（最終版 hover20：AC-02 4、AC-35 6、AC-36 1、AC-37 21）；窮舉 1003 差異、854 低於 4.5 |
| R2  | [實作者 2] 兩條查詢的加深式讀原始 token                                | 4／0 紅            | 2 紅        | 原 130 情境 0 紅；加 I-13 兩例後 2 紅                                                                |
| R3  | [實作者 3] 刪除 `:root` 的 `--color-primary-hover-mix`                 | 1／—               | 2 紅        | 117 情境紅（hover 透明）                                                                             |
| R4  | [實作者 4] 宣告移到 `@theme`                                           | 1／0 紅            | 1 紅        | （行為相同，未跑）                                                                                   |
| R5  | [自加] 在 `.dark` 再解析一次（`:root, .dark`）                         | 1／5 紅            | 1 紅        | 29 個 AC 情境紅（AC-02 4、AC-35 4、AC-36 1、AC-37 20）；窮舉 1003 差異                               |
| R6  | [自加] 每個元素自己解析（`:root, body *`）                             | 1／9 紅            | 1 紅        | 32 個 AC 情境紅（AC-02 4、AC-35 6、AC-36 1、AC-37 21）；窮舉 1003 差異                               |
| R7  | [自加] fallback 方向改白                                               | 1／—               | 1 紅        | 69 情境紅（AC-01 33、AC-02 33…）                                                                     |
| R8  | [自加] `@theme` 的 hover 忽略 mix（純黑）                              | 1／—               | 1 紅        | 15 情境紅（AC-15 6、AC-02 4…）                                                                       |
| S7  | [實作者 S7] story 的 `theme === null` 改回只切 class（修正前的 FIX-2） | story 2 紅         | —           | （story 由 `r02-shots.mjs` 記錄的 `<html>` 狀態另證）                                                |

9 項全部被至少一個測試抓到。R1、R5、R6 的情境數取自加入 I-13 與 `DOC` 情境後的最終版 `hover20.mjs`（`results/r02-mutations.txt` 末三行）；其餘為突變當下的版本（130／132 情境）。

## AC-10 原始數字

Design 8.4 fixture（2,000 `div` × 10 `span.bg-primary-hover`，`<body>` 內 22,001 個元素），Chromium headless shell，每輪每變體新頁、暖身後切換 `<html>.dark` 21 次。`ctrl`＝同一份 `styles.css` 刪除機制區塊（`perf.mjs` 的切法自機制註解到其 `@layer base` 結尾，rev 3 起包含 `:root` 的 `--color-primary-hover-mix`）。

| 建置         | 輪  | ctrl（ms） | cand（ms） | v024（ms） | cand／ctrl | v024／ctrl |
| ------------ | --- | ---------- | ---------- | ---------- | ---------- | ---------- |
| 未壓縮       | 1   | 19.9       | 40.8       | 20.7       | 2.05       | 1.04       |
| 未壓縮       | 2   | 20.3       | 41.0       | 20.8       | 2.02       | 1.025      |
| 未壓縮       | 3   | 20.1       | 41.2       | 20.3       | 2.05       | 1.01       |
| lightningcss | 1   | 20.0       | 40.6       | 20.4       | 2.03       | 1.02       |
| lightningcss | 2   | 20.4       | 41.4       | 20.0       | 2.029      | 0.98       |
| lightningcss | 3   | 20.1       | 40.6       | 20.2       | 2.02       | 1.005      |

中位數：未壓縮 **2.05**、lightningcss **2.029**，預算 ≤ 6，PASS（round-01 為 2.561／2.233，同機不同時段）。

## 對抗審查

- **機制**：`:root` 的 `--color-primary-hover-mix` 讓方向和填色、前景同在 `:root` 解析；逐元素的查詢與重新宣告都比對 `var(--color-primary-hover-mix)`，所以 consumer 在任一祖先設 `--color-primary-hover-mix` 時，每一層的守門都以該處的值比對，鏈不會斷（AC-37 性質例與 IF 句驗證）。巢狀 `.dark`、子容器 inline、`<body class="dark">` 三種同根因情形都已修（AC-35、AC-36 與 `<body class="dark">` 兩例）。
- **Shadow DOM**：新變數只宣告在 `:root`（`@theme` 是 `:root, :host`）。只把 `styles.css` 放進 shadow root、文件本身沒有時，新變數未定義；但主題 token（`--primary` 等）在 0.24.0 也只宣告在 `:root`，這種部署本來就不成立，且 Shadow DOM 在 non-goals。不列。
- **文件一致性**：`DESIGN.md`、`ThemeSystem.mdx`、`MIGRATION.md`、changeset 都描述同一套新寫法（子樹改方向設 `--color-primary-hover-mix`、`--primary-hover-mix` 在子樹無作用、巢狀 `.dark` 不改方向）；全 repo（不含 `changes/`、測試、fixture）已無「子樹設 `--primary-hover-mix`」的推薦。缺陷只有 FIX-3。
- **Story**：`useThemeOnPage()` 對 `null` 以 `defaultTheme` 依模式套用；清理邏輯不變。預設 globals 下四個 story 的 `<html>` 狀態都正確。

## 觀察（不擋 SHIP，無 FIX 級證據）

- **O-3（round-01 延續）**：對照頁 #20 列只設 `--color-primary`、沒設前景色，預設 dark 下是深色字配藍底。story 示範寫法，未處理。
- **O-6**：`createTheme('#399')` light 的 hover 以 8-bit 畫素計白字 4.494（`contrast.ts` 4.5145、量化前 ≥ 4.5014）；頂層與 v0.24.0 相同，AC-13 以 `contrast.ts` 定義，不屬本 change 的退化。
- **O-7**：見「實作層決策」3，實作者對 R2「行為相同」的判斷不正確，建議 style 測試補「巢狀 `.dark` 內的品牌色、主題以 CSS 規則套用」一例。
- **O-8**：`ThemeTokens['primary-hover-mix']` 的 JSDoc（`src/theme/presets.ts`）未提「只在 `:root` 有效」；`applyTheme(theme, el)` 寫到子容器的這個 key 已無作用。Plan 指定不改 `presets.ts`，屬文件完整性。
- **O-9**：`perf.mjs` 的 `ctrl` 變體在 rev 3 下一併刪掉 `--color-primary-hover-mix`，`ctrl` 的 `@theme` hover 因而無效；restyle 成本只差一個宣告，比值離預算很遠，不影響判定。

## 未驗證範圍

- Firefox 未測（已知限制）。WebKit 為快取中的 `webkit-2359`，非出貨 Safari，也非 Playwright 1.58.2 對應的 `webkit-2248`。
- Next 路徑本輪裝到 Next 15.5.23／`@tailwindcss/postcss` 4.3.3（smoke 的 lockfile 解析；round-01 為 15.5.29／4.3.5），仍在 AC-11 的 4.3.x 範圍。
- AC-34 的觀感需 Wilson 目視。MR pipeline 未跑（未 push）。
- FIX-3 的修正方向未實測。

## 結束狀態

- `git diff -- src` 為空；`src/__verify_r01__` 已由 `r01-run.sh` 刪除；README status 未改。
- 新檔與修改只在 `04-verify/`（驗收腳本、results、evidence、本檔、`ac-status.json`）。
