# 04 Verify round-03：Hover 訊號

verdict: FIX

- 被驗證 commit：`16559cd`（分支 `feat/hover-signals`，本機、未 push；S8 `78d786a`、O-1 `633305c`、O-3 `f020025`，規格 `37647e4`）；比較基準 `c77bf1b`（`src/styles/index.css` 與 `v0.24.0` 相同）與 round-01 的凍結基準 `fixtures/v024-{chromium,webkit}.json`（本輪未重產）
- 驗證者：獨立對抗驗證者（未參與實作）。依據 Proposal／Design／Plan revision 4 的 AC-01 到 AC-38
- 日期：2026-12-07。瀏覽器：Playwright 1.58.2 的 Chromium headless shell 與快取中的 WebKit `webkit-2359`（同 round-01／02）
- 驗收腳本：`04-verify/acceptance/`；本輪結果 `acceptance/results/r03-*`；截圖與對照頁 `04-verify/evidence/index.html` 的 Round-03 節

## 結論

38 條 AC 依 AC 文字全部有獨立證據 PASS。round-02 的 FIX-3 已修好：rev 4 的四行寫法在 AC-38 的 27 個情境兩個引擎全過，rev 3 寫法與「只加 fallback」寫法在同一支腳本上重現 round-02 的失敗（腳本有鑑別力）。`compare.mjs` 兩個引擎 50／50、exit 0；全套檢查全綠。

但驗證者自設的對抗情境找到 **FIX-4（低～中，文件）**：同一份四行寫法，在兩種照文件就可能寫出的用法下，仍讓 preset 子樹繼承頁面的往白，violet 白字 **3.73**（與 FIX-3 (b) 同一數字）：

1. 四行寫成 el 的 **inline style**（React `style` prop）——`DESIGN.md` 與 AI 讀的 `llms-full.txt` 只寫「writes four lines on `el`」，沒有 CSS 區塊，也沒說必須是樣式表規則；
2. 四行寫成規則，但 el 帶 **`dark` class**（AC-38 (c) 自己就這樣做），而頁面主題是 `themeToCSS()`／`theme apply` 產生的**規則**、且排在寫法之後——主題檔的 `.dark { --primary-hover-mix: 0 0% 100% }` 直接命中 el，蓋過 `initial`。

兩者都不在 AC-38 的具名情境內（AC-38 指定「不分層、在 `styles.css` 之後的規則」與 `applyDarkTheme()` 套在 `<html>` 的頁面），所以 AC-38 依文字 PASS；問題在文件沒寫出寫法的前提。產品碼不需要改。

## 先行確認：`src` 自 2a75735 起的變更

`git diff --stat 2a75735 16559cd -- src`：

```text
 src/stories/docs/ThemeSystem.mdx                   |  18 +-
 src/stories/primitives/HoverSignals.stories.tsx    |  20 +-
 src/stories/primitives/HoverSignals.style.test.tsx |  18 ++
 src/theme/presets.ts                               |   7 +
 src/theme/primary-hover.style.test.tsx             | 207 ++++++++++++++++++++-
```

`presets.ts` 的 7 行全是 `ThemeTokens['primary-hover-mix']` 的 JSDoc 註解；`src/styles/index.css`、`create-theme.ts`、`apply-theme.ts` 沒有任何差異。實作者的說法屬實，所以 round-02 對 AC-10、AC-11（五條建置路徑）、AC-13、AC-14、AC-16、AC-18–29、AC-31 與 AC-35 4096 窮舉的結論沿用；本輪重跑 Vite 不壓縮路徑上的所有瀏覽器情境（AC-01–09、15、17、35–38）、凍結基準比對、全套檢查，並對文件、story 與 AC-38 做新驗證。

## 做法

1. **套件與 consumer**：`16559cd` 乾淨工作樹 `pnpm install --frozen-lockfile`、`pnpm build`、`pnpm pack`；`c77bf1b` 以 `git archive` 匯出到 session scratch、安裝、建置、打包。`build.mjs` 重建 round-01 的 consumer app（`@tailwindcss/vite` 加 Vite production build，產物是 Tailwind 編出的真 CSS）。
2. **`hover20.mjs` 擴充（rev 4）**：
   - 新增 `--recipe rev4|rev3|fbonly`（預設 rev4），DOC 情境與 AC-37 (b) 用所選寫法；
   - **AC-38**（27 例）：(a) 預設頁 × 五個 preset × light／dark；(b) `<html class="dark">` 加 `applyDarkTheme(createTheme('#2563eb'))` × 五個 preset dark；(c) 三種頁面 × `#2563eb`／`#4263EB` × light／dark（dark 時 E 另加 `dark` class）。期望值由**驗證 commit 的 `dist/theme.js` 主題物件**依 AC 文字算出 `color-mix(in oklab, hsl(P) 88%, m)`（m：有 key 為 `hsl(key)`，沒有為黑，P 為墨色時為白），不讀頁面上的變數。E（`.section`）內 11 個位置都比：深層後代、巢狀容器、E 內的巢狀 `.dark`、`.dark` 本身畫 hover 的元素、`.dark > .dark` 與其深層後代、三顆真指標 hover 的 primary `Button`；另檢查 alpha 為 1、按鈕前景等於 T 該模式的 `primary-foreground`、前景對 hover ≥ 4.5；
   - **ADV38**（25 例，驗證者自設）：E 帶 `.dark` 的 preset dark（10）、子樹內再一個重新解析的子樹（4）、頁面主題以 `themeToCSS()` 規則套用且 E 帶 `.dark`（寫法在前／在後 × violet／ocean，4）、子樹主題用 `themeToCSS(T, '.section')` 而非 `applyTheme`（2）、light 就往白的 `createTheme('#07e')`（2）、E 先套帶 key 主題再換 preset（1）、四行寫成 inline style（2）。
3. **`r03-docs.test.ts`**（unit，經 `r01-run.sh` 複製進 `src/__verify_r01__/` 執行後刪除）：從 `DESIGN.md`、`MIGRATION.md`、`ThemeSystem.mdx`、`llms-full.txt` 抽出每一處寫法，逐字比對 AC-38 四行；兩份文件的 `.tenant { … }` CSS 區塊可直接解析成同樣四行；`initial` 的用途有說明；不再有 rev 3 無 fallback 寫法；changeset 帶 `initial` 與 fallback 行。
4. **`r03-ink.mjs`**：`:root { --primary: 24deg 10% 13% }`，在 v0.24.0 與候選版、兩個引擎量真指標 hover。
5. **`r03-shots.mjs`**：AC-34 的四個 story 以預設 globals 重截，量 #20 列；AC-38 與 FIX-4 截圖。
6. **`r03-mutate.py`**：定向突變（見下節）。

## 逐條 AC

| AC    | 結果 | 摘要（Chromium／WebKit 皆同，除非註明）                                                                                                                                                                                                                                                                                                                |
| ----- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS | 33／33 重跑                                                                                                                                                                                                                                                                                                                                            |
| AC-02 | PASS | 44／44 重跑                                                                                                                                                                                                                                                                                                                                            |
| AC-03 | PASS | 重跑通過                                                                                                                                                                                                                                                                                                                                               |
| AC-04 | PASS | 重跑通過，8-bit `[59, 55, 52]`                                                                                                                                                                                                                                                                                                                         |
| AC-05 | PASS | `compare.mjs` 50／50 與凍結基準逐字相同，兩引擎 exit 0（`results/r03-compare-*.txt`）                                                                                                                                                                                                                                                                  |
| AC-06 | PASS | 3／3 重跑，並含於 compare                                                                                                                                                                                                                                                                                                                              |
| AC-07 | PASS | 5／5 重跑                                                                                                                                                                                                                                                                                                                                              |
| AC-08 | PASS | `index.css` 未動；`r02-stylesheet.test.ts` 重跑通過（`r01-run.sh` 5 檔 93 項）                                                                                                                                                                                                                                                                         |
| AC-09 | PASS | 重跑通過                                                                                                                                                                                                                                                                                                                                               |
| AC-10 | PASS | 沿用 round-02（`index.css` 未動）：未壓縮 2.05、lightningcss 2.03，預算 6                                                                                                                                                                                                                                                                              |
| AC-11 | PASS | 沿用 round-02（`index.css` 未動）；本輪 Vite 不壓縮路徑全部重跑                                                                                                                                                                                                                                                                                        |
| AC-12 | PASS | AC-01–09、AC-35–38 瀏覽器情境兩引擎皆過；4096 窮舉沿用 round-02                                                                                                                                                                                                                                                                                        |
| AC-13 | PASS | 沿用（`create-theme.ts`、`contrast.ts` 未動）；`pnpm test` 全綠                                                                                                                                                                                                                                                                                        |
| AC-14 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-15 | PASS | 6／6 重跑；light 與凍結基準相同（含每個 `.dark` 位置）                                                                                                                                                                                                                                                                                                 |
| AC-16 | PASS | 沿用；style-browser 全綠                                                                                                                                                                                                                                                                                                                               |
| AC-17 | PASS | 3／3 重跑                                                                                                                                                                                                                                                                                                                                              |
| AC-18 | PASS | 沿用；`interaction-baseline.style.test.tsx` 在 style-browser 全綠                                                                                                                                                                                                                                                                                      |
| AC-19 | PASS | 沿用（CLI、`createTheme` 未動）                                                                                                                                                                                                                                                                                                                        |
| AC-20 | PASS | 沿用（元件與樣式表未動）                                                                                                                                                                                                                                                                                                                               |
| AC-21 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-22 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-23 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-24 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-25 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-26 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-27 | PASS | 同上                                                                                                                                                                                                                                                                                                                                                   |
| AC-28 | PASS | 沿用；重 build 後 `dist` 113 檔 sha256 與前一次 build 相同                                                                                                                                                                                                                                                                                             |
| AC-29 | PASS | 沿用                                                                                                                                                                                                                                                                                                                                                   |
| AC-30 | PASS | `r03-docs.test.ts`：`DESIGN.md`、`ThemeSystem.mdx`、`llms-full.txt` 的寫法逐字等於 AC-38 四行，說明 `initial` 擋住繼承、fallback 讓它加深、有 key 時 inline 勝出；rev 3 寫法已不存在；`llms-full.txt` 重產無差異。但見 FIX-4                                                                                                                           |
| AC-31 | PASS | 沿用                                                                                                                                                                                                                                                                                                                                                   |
| AC-32 | PASS | `MIGRATION.md` v0.24.x → v0.25.0 有可直接複製的 `.tenant { … }` 區塊，逐字等於四行，並說明 `initial` 必要的理由與少了 fallback 的後果。墨色另寫法的說明經瀏覽器確認（見追加項）。但見 FIX-4                                                                                                                                                            |
| AC-33 | PASS | lint、typecheck、`pnpm test`（105 檔 1592）、style-browser（17 檔 596）、keyboard-browser（7 檔 74）、build、verify-changesets（Passed 6、Warned 3、Failed 0）、format:check 全部 exit 0。format:check 第一次只因驗證者自己的兩個新檔失敗，格式化後重跑通過                                                                                            |
| AC-34 | PASS | 預設 globals 重截四個 story（`evidence/r03-hover-signals-*.png`）；對照頁已更新。觀感待 Wilson 目視                                                                                                                                                                                                                                                    |
| AC-35 | PASS | 具名 8／8 重跑，compare 的 `.dark` 位置 12 例與凍結基準相同；4096 窮舉沿用 round-02                                                                                                                                                                                                                                                                    |
| AC-36 | PASS | 4／4 重跑                                                                                                                                                                                                                                                                                                                                              |
| AC-37 | PASS | 24／24 重跑；(b) 改用 rev 4 寫法：等於 `color-mix(in oklab, hsl(221 83% 61%) 88%, white)`、黑字 6.63；IF 句 6 例逐字不變                                                                                                                                                                                                                               |
| AC-38 | PASS | 27／27 兩引擎。(a) 10 例：preset light 白字 5.99–14.79、default light 提亮 11.10、dark 10.78／6.17／11.86／5.16／6.68；(b) 5 例，violet 白字 **6.17**（rev 3 為 3.73）；(c) 12 例：`#2563eb` light 6.84／dark 6.63、`#4263EB` light 6.54／dark 7.18。E 內 11 個位置逐字等於期望、alpha 1、前景等於 T 的 `primary-foreground`。反例兩引擎都重現（見下） |

### AC-38 的鑑別力（`results/r03-doc-recipes.txt`）

`hover20.mjs --only DOC`（round-02 FIX-3 的三個情境）換寫法跑：

```text
== recipe=rev3   chromium: 0/3 pass  （default／neutral 頁 got rgba(0, 0, 0, 0)；lightening 頁 got oklab(0.633721 …) 提亮）
== recipe=rev3   webkit:   0/3 pass  （同上，oklab(0.633738 …)）
== recipe=fbonly chromium: 2/3 pass  （lightening 頁仍提亮）
== recipe=fbonly webkit:   2/3 pass
== recipe=rev4   chromium: 3/3 pass
== recipe=rev4   webkit:   3/3 pass
```

與 AC-38 反例描述一致：rev 3 寫法在 (a) 透明、(b) 提亮；只加 fallback 在 (b) 仍提亮。

## 追加項

1. **墨色另寫法由加深改提亮**（`633305c`，`results/r03-ink.txt`）：`:root { --primary: 24deg 10% 13% }` 的真指標 hover，v0.24.0（`c77bf1b`）為加深 `oklab(0.219177 …)`、前景 16.32；候選版為提亮 `oklab(0.339176 …)`、前景 11.10；字面 `24 10% 13%` 兩版都是提亮 11.10。兩引擎相同。`MIGRATION.md`「兩個方向的白字都過 AA（提亮 11.10:1）」與 `DESIGN.md` 的描述正確。
2. **Story #20 列**（`f020025`，`results/r03-shots.txt`）：四個 story 以預設 globals 開啟，#20 列 `Save` 常態白字 5.17、真指標 hover 6.83，與靜態「hover」欄逐字相同；DefaultDark 為 `class="dark"`、`--primary: 40 15% 94%`。round-02 觀察 O-3 已處理。實作者另加的 `HoverSignals.style.test.tsx` 四例也在 style-browser 全綠。

## FIX-4：四行寫法的兩個未寫明的前提——寫成 inline style，或主題檔規則排在寫法之後且 el 帶 `.dark`

**位置**：`DESIGN.md` Interaction signals → Hover 第 102 行（「writes four lines on `el`: `…`」，沒有 CSS 區塊）與 Theming 第 249 行；`llms-full.txt` 對應段（重產自 DESIGN.md）；`src/stories/docs/ThemeSystem.mdx` 與 `MIGRATION.md` 的 `.tenant { … }` 段落；`.changeset/hover-signals.md`。

**為什麼會壞**：

1. **Inline**：`initial` 要靠 `applyTheme()` 寫的 inline `--primary-hover-mix` 勝過它（文件自己的說法），前提是 `initial` 不在 inline。若四行寫進 el 的 `style`（React 的 `style={{ '--primary-hover-mix': 'initial', … }}` 是最直接的寫法），主題沒有 key 時 `applyTheme()` 的 `removeProperty('--primary-hover-mix')` 會把 inline 的 `initial` 一起刪掉，el 回到繼承頁面的方向——正是 FIX-3 (b)。
2. **主題檔的 `.dark` 規則**：`themeToCSS()`／`themeFileToCSS()`／`theme apply` 輸出的 `.dark { … --primary-hover-mix: 0 0% 100% }` 與 `.tenant { --primary-hover-mix: initial }` 同為一個 class 的特異度。el 帶 `dark` class（深色租戶區塊需要 `dark:` variant 時很自然；AC-38 (c) 也這樣做）且主題檔排在寫法之後時，`.dark` 規則直接命中 el，`initial` 被蓋掉，preset 被提亮。寫法排在主題檔之後則正確。

`DESIGN.md` 第 101 行特別提醒過「主題檔的 `.dark { --primary-hover-mix }` 也會命中頁面裡的深色側欄」，但四行寫法把方向重新讀回 el 自己的 raw token，對帶 `.dark` 的 el 又把這個坑打開了，文件沒有提。

**重現**（`acceptance/hover20.mjs` 的 ADV38 情境；兩個引擎相同，`results/r03-hover20-cand-{chromium,webkit}.txt`）：

```text
$ node hover20.mjs --work <w> --tag cand --engine chromium --only ADV38
cand chromium none: 21/25 checked scenarios pass {"ADV38":{"pass":21,"fail":4}}
  FAIL ADV38 themeToCSS(createTheme #2563eb) dark page, theme-after-recipe / E.dark violet dark
       [{"pos":"deep","want":"oklab(0.513722 0.0501144 -0.202412)","got":"oklab(0.633721 0.0501198 -0.202409)"}, …全部 11 個位置, contrast 3.73]
  FAIL ADV38 themeToCSS(createTheme #2563eb) dark page, theme-after-recipe / E.dark ocean dark   （提亮；黑字 8.26，對比沒掉但方向錯）
  FAIL ADV38 recipe inline on E, lightening page / violet dark
       [{"pos":"deep","want":"oklab(0.513722 0.0501144 -0.202412)","got":"oklab(0.633721 0.0501198 -0.202409)"}, …, contrast 3.73]
  FAIL ADV38 themeToCSS(createTheme #07e, '.section') theme-before-recipe (light key white)   （見觀察 O-8，黑字 3.68）
```

同組的對照：寫法排在主題檔**之後**（`theme-before-recipe`）的兩例、四行寫成規則但 el 不帶 `.dark` 的 (b) 五例、inline 寫法配帶 key 的 `createTheme('#2563eb')` 都通過。截圖 `evidence/r03-trap-inline-recipe-violet-dark-{rest,hover}.png`、`r03-trap-theme-file-after-recipe-violet-dark-{rest,hover}.png`（`results/r03-shots.txt`：兩者 hover `oklab(0.633721 …)`、白字 3.73）。

**最小重現**：

- Inline：頁面引入 `styles.css`，`<html class="dark">`，`applyDarkTheme(createTheme({ primary: '#2563eb' }))`；`el.style.cssText = '--primary-hover-mix: initial; --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));'`；`applyDarkTheme(themePresets.violet, el)`；el 裡放 `<Button>`，指標移上去：violet 被提亮，白字 3.73。
- 主題檔：同一頁改用 `<style>.tenant { 四行 }</style>` 之後再放 `<style>${themeToCSS(createTheme({ primary: '#2563eb' }))}</style>`，`<div class="tenant dark">`，`applyDarkTheme(themePresets.violet, el)`：同上 3.73。兩個 `<style>` 對調順序則為加深、6.17。

**嚴重度**：低～中。產品碼正確，AC-38 依字面成立，0.25.0 尚未發佈；但這是文件主動推薦、round-02 才修過的寫法，照 `DESIGN.md`／`llms-full.txt` 的字面（「on `el`」）寫成 inline，或在常見的「主題檔＋深色租戶區塊」配置下，主要按鈕 hover 掉到 AA 以下，與 FIX-3 同一種後果。

**回退層級**：文件（Plan S8 的文件部分），不需要改 AC-38 的情境或產品碼；若要以 AC 鎖住，屬 AC-30 (g)／AC-32 (g) 的補充，交協調者判斷是否回 Proposal。修正方向供參考、不是規定：三份文件與 changeset 寫明「四行寫在樣式表規則裡，不要寫進 el 的 inline style／React `style`」與「規則排在主題 CSS（`arkite-theme.css`、`themeToCSS()` 輸出）之後，或用比 `.dark` 高的選擇器（例如 `.tenant.tenant`）」，並把 `DESIGN.md` 的單行寫法改為 CSS 區塊；補 ADV38 的前兩類為回歸測試。

> 停止條件提醒（change-lifecycle「停止條件」）：本輪是 Gate B 第 3 輪仍為 FIX。發現數量與嚴重度逐輪下降（round-01：契約錯誤＋story bug；round-02：文件推薦寫法在主流情境壞；round-03：同一寫法在兩種未寫明前提的用法下壞，修正只需文件），協調者可評估「繼續修正」或「收窄後接受」。

## 突變（`acceptance/r03-mutate.py`，`results/r03-mutations.txt`）

| ID  | 突變                                                            | 抓到的測試                                                          | 結果   |
| --- | --------------------------------------------------------------- | ------------------------------------------------------------------- | ------ |
| T1  | 實作者 style 測試的寫法拿掉 `--primary-hover-mix: initial`      | `primary-hover.style.test.tsx` 5 紅（AC-38 (b) 等）                 | CAUGHT |
| T2  | 同一寫法拿掉 fallback（保留 `initial`）                         | `primary-hover.style.test.tsx` 14 紅（AC-38 (a) 等）                | CAUGHT |
| R2  | 把 O-7 的 R2 放回：兩條 `@container` 查詢的加深式讀 raw token   | 實作者 unit 4 紅；style 2 紅（新增的 O-7「巢狀 `.dark` 內品牌色」） | CAUGHT |
| D1  | `DESIGN.md` 寫法拿掉 `initial`                                  | `r03-docs.test.ts` 1 紅                                             | CAUGHT |
| D2  | `MIGRATION.md` CSS 區塊拿掉 fallback                            | `r03-docs.test.ts` 3 紅                                             | CAUGHT |
| D3  | `ThemeSystem.mdx` CSS 區塊刪掉 `initial` 那一行                 | `r03-docs.test.ts` 2 紅                                             | CAUGHT |
| D4  | `llms-full.txt` 寫法改回 rev 3                                  | `r03-docs.test.ts` 2 紅                                             | CAUGHT |
| —   | 瀏覽器層：寫法改 rev 3／只加 fallback（`hover20.mjs --recipe`） | DOC 0／3、2／3（見上）                                              | CAUGHT |

每個突變都在 `finally` 逐位元組還原；結束時 `git diff -- src DESIGN.md MIGRATION.md llms-full.txt` 為空。T1、T2、R2 由實作者的測試抓到，round-02 觀察 O-7 已處理。

## 程式碼審查

- `src` 只有註解、story、測試與 mdx；`presets.ts` JSDoc 與 DESIGN.md 寫法一致。story 的 `brandWrapper` 同時設填色、前景與方向，符合文件對子樹品牌色的建議。
- 實作者新增的 `a subtree re-resolving a whole theme (FIX-3)` 測試以 `ThemeCase` 的 token 算期望值、檢查 alpha、真指標 hover、前景 ≥ 4.5，並記錄兩個反例；涵蓋 AC-38 (a)(b)(c) 全部情境。實作者測試的寫法是測試檔內的常數，與文件沒有連動（觀察 O-9）。

## 觀察（不擋 SHIP）

- **O-8**：子樹主題若不用 `applyTheme(theme, el)`，而用 `themeToCSS(theme, '.tenant')`（SSR 的自然寫法），帶 key 的主題（例如 `createTheme('#07e')` light 為往白）在主題規則排在四行寫法**之前**時，`initial` 蓋掉主題的 key，改為加深，黑字 3.68（`ADV38 themeToCSS(createTheme #07e, '.section') theme-before-recipe`）。文件把寫法限定在 `applyTheme()`／`applyDarkTheme()`，所以列觀察；FIX-4 修文件時可一併寫明「主題以規則套在子樹時，四行寫法要排在主題規則之前」。
- **O-9**：沒有任何實作者測試把文件的寫法與 `primary-hover.style.test.tsx` 的 `RE_RESOLVE` 綁在一起；文件改壞（D1–D4）只有驗證者的 `r03-docs.test.ts` 抓得到。
- **O-10**：changeset 只寫兩行（`initial` 與 fallback 的方向行）並以「next to its other `--color-*`」帶過、指向 MIGRATION.md；不是可直接複製的四行，但沒有錯誤寫法。
- 沿用 round-02 的 O-6（`#399` 8-bit 4.494，與本 change 無關）。

## 既有測試回歸

無。`pnpm test` 105 檔 1592、style-browser 17 檔 596（round-02 為 560，新增的是實作者的 AC-38／O-7／O-3 測試）、keyboard-browser 7 檔 74 全綠；驗證者 `r01-run.sh` 5 檔 93 全綠；`compare.mjs` 兩引擎 exit 0。

## 未驗證範圍

- AC-11 的 esbuild／lightningcss／Next 路徑、AC-10 效能、AC-35 4096 窮舉本輪未重跑：`index.css` 與 round-02 驗證的 `2a75735` 相同，沿用 round-02 結果。
- Firefox 未測（AC 不要求）。
- AC-34 的觀感需 Wilson 目視。

## 清理

session scratch 的 consumer app、`c77bf1b` 匯出、Storybook 靜態建置與 tarball 不在 repository 內；`src/__verify_r01__/` 由 `r01-run.sh` 的 trap 刪除；`git diff -- src` 為空；README status 未改。
