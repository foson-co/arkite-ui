# 04 Verify round-01：Hover 訊號

verdict: FIX

- 被驗證 commit：`2425b90`（分支 `feat/hover-signals`，本機、未 push）；比較基準 `c77bf1b`（規格 commit，`src/` 與 `v0.24.0`、`1b6b106` 逐字相同，已以 `git diff --stat v0.24.0 c77bf1b -- src` 確認為空）
- 驗證者：獨立對抗驗證者（未參與實作）。依據 Proposal revision 2 的 AC-01 到 AC-34、Design revision 2 的 I-1 到 I-12 與 8.5 突變建議
- 日期：2026-12-07。瀏覽器：Playwright 1.58.2 的 Chromium（headless shell）與快取中的 WebKit `webkit-2359`（回報 Safari 26.0，以 `executablePath` 指定；Playwright 1.58.2 要的 `webkit-2248` 沒有安裝，與實作者 S0、前一 change 相同）
- 驗收腳本：`04-verify/acceptance/`（自寫，不重用實作者的 harness 與測試）；結果 `acceptance/results/`；v0.24.0 凍結基準 `acceptance/fixtures/v024-{chromium,webkit}.json`；截圖與對照頁 `04-verify/evidence/index.html`；逐條狀態 `04-verify/ac-status.json`

## 結論

34 條 AC 中 32 條有獨立證據 PASS；**AC-15 FAIL**、**AC-34 未達**。

- **FIX-1（高，影響 AC-15 與 #17 的 AA 承諾，屬 #20 × #17 的交互）**：以 CSS 規則套用 `createTheme()` 主題（`themeToCSS()`、`themeFileToCSS()`，也就是 consumer 提交的 `arkite-ui theme apply` 輸出）時，亮色頁面裡的巢狀 `.dark` 子樹中，主要按鈕的 hover 被**提亮**：`#2563eb` 白字由 v0.24.0 的 6.84:1 掉到 **4.08:1**，`#4263EB` 由 6.54 掉到 **3.90:1**。4096 個三位色碼中 339 個輸入有同樣的 AA 退化。
- **FIX-2（低，影響 AC-34 的交付物）**：Storybook「Foundation/Hover Signals」的 `DefaultDark` story 在 Storybook 預設狀態下畫的是 light 主題（全域 decorator 寫在 `<html>` 的 inline `applyTheme(default light)` 蓋過 `.dark`）。閘門 B 的「預設 dark」截圖若直接開這個 story，看到的不是 dark。

其餘：#20 的情境在 Chromium 與 WebKit、五條建置路徑全部成立；沒有子樹品牌色的 41 個情境（AC-05）與 0.24.0 凍結基準逐字相同；AC-10 效能比值中位數 2.56（未壓縮）與 2.23（lightningcss），預算 6；AC-13 窮舉 4,096＋5 個輸入，最低 4.501；17 個定向突變全部被抓到。

## 做法

1. **套件與 consumer**：`2425b90` 乾淨工作樹 `pnpm build`、`pnpm pack`（候選版）；`c77bf1b` 以 `git archive` 匯出到 repository 外、`pnpm install --frozen-lockfile`、`pnpm build`、`pnpm pack`（基準）。兩個 tarball 各自解開到拋棄式 consumer（`acceptance/lib.mjs`、`build.mjs`），以 `@tailwindcss/vite` 加 Vite production build 建置六種 consumer CSS（只引入 `styles.css`、加 `violet.css`、`@theme { --color-primary }`、同上加 `--primary`、品牌色檔案在 `styles.css` 之前、同上加 `--primary`）。
2. **#20 情境（`acceptance/hover20.mjs`，91 個帶斷言的情境＋20 個 AC-16 記錄情境）**：頁面（`harness/main.jsx`）有六個量測位置（`<body>` 直接子元素本身、portal 後代、`.section` 內深層後代、巢狀容器內、巢狀 `.dark` 內、`#root` 內但 `.section` 外）與四個 primary `Button`（深層、portal、巢狀 `.dark`、自帶 inline 品牌色）。讀 `bg-primary-hover` 的 computed `background-color`，按鈕以真指標 hover；預期值是在同一頁、同一個父元素下解析 AC 寫的運算式（例如 `color-mix(in oklab, C 88%, black)`）得到的 computed 字串，**逐字比對**，另記 8-bit。
3. **AC-05 凍結基準**：同一支 `hover20.mjs` 以 `--tag base` 跑在 `c77bf1b` 的建置上，輸出存成 `fixtures/v024-*.json`（只在基準建置產生一次，未再改）；`compare.mjs` 逐情境、逐位置比對候選版 raw 值與凍結基準。
4. **按鈕矩陣（`buttons.mjs`、`buttons-check.mjs`）**：20 個主題模式（5 preset × 2、`createTheme()` 五個具名主色 × 2）× `Button`／`CopyButton` × 7 variant × 4 size × 常態／disabled／loading，每顆按鈕讀常態與真指標 hover（滑鼠移到中心，disabled 也 hover）的 20 項 computed 屬性；另有 `PageHeader` 返回鈕、`TenantSwitcher` 觸發鈕、`Combobox` 選項（AC-24）。v0.24.0 基準同樣跑一次比對。
5. **單元層（`r01-theme.test.ts`、`r01-deprecate.test.tsx`、`r01-ac16.test.ts`，以 `r01-run.sh` 暫時複製到 `src/__verify_r01__/` 在 `unit` project 執行後刪除）**：AC-13 窮舉並以獨立重寫的 oklab 公式交叉驗算；AC-14 以 `fast-check`（3,000 組隨機 `accent`／`radius`／`name`）；樣式表原始碼斷言；棄用警告。
6. **效能（`perf.mjs`）**、**Next 路徑（`next-ac11.mjs`）**、**CLI（`ac19-cli.sh`）**、**截圖（`shots.mjs`）**、**突變（`r01-mutate.py`、`mut-browser.mjs`）** 見各節。

鑑別力：同一支 `hover20.mjs` 跑在 v0.24.0 上，AC-01（33）、AC-02（37）、AC-03、AC-09 的情境全部失敗，AC-07 的 `<body>` 覆寫失敗，`buttons-check.mjs` 對 v0.24.0 報 AC-20／21／22／23／25 共 2,872 項失敗（`results/hover20-v024-*.txt`、`results/buttons-v024-discrimination.txt`），腳本不是空轉。

## 逐條 AC

| AC    | 結果     | 摘要（Chromium／WebKit 皆同，除非註明）                                                                                                                                                                                                                                                                                                                                                                            |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS     | 4 個具名色 × `#root`／`.section`，加 12 個固定種子的隨機色 × 2，加 `.scope { --primary; --color-primary: hsl(var(--primary)) }`：33 個情境，E 的每個後代（含巢狀 `.dark`）逐字等於同頁的 `加深(C, 黑)`，真指標 hover 的按鈕也相同；E 以外（portal、`<body>` 子元素、`.section` 情境下的 `#root` 其餘部分）是墨色提亮。`#2563eb` 白字 6.44                                                                          |
| AC-02 | PASS     | 預設 dark、`violet.css` 兩模式、`applyTheme()`／`applyDarkTheme()` 的 violet／neutral／ocean／forest 兩模式、`applyTheme(createTheme('#4263EB'))` light，各配 `#10b981` 與兩個隨機色：36 個情境逐字等於 `加深(C, m)`（m 取 E 處的 `--primary-hover-mix`）。另加 `applyDarkTheme(createTheme('#2563eb'))`：子樹 `#10b981` 取到 m = 白，亦相符                                                                       |
| AC-03 | PASS     | `.section` 後代＝加深紅、`#root` 其餘＝加深綠、portal 與 `<body>` 子元素＝加深藍                                                                                                                                                                                                                                                                                                                                   |
| AC-04 | PASS     | `#root`／`.section` 設 `hsl(24 10% 13%)`：後代逐字等於提亮，8-bit `[59, 55, 52]`                                                                                                                                                                                                                                                                                                                                   |
| AC-05 | PASS     | 41 個情境（預設 dark；`violet.css` 兩模式；violet／neutral／ocean／forest／`#10b981`／`#635bff` × `applyTheme`／`applyDarkTheme`／`themeToCSS` 兩模式；`themeFileToCSS` 兩色兩模式；預設主題下品牌色在 `:root`／`@layer base :root`／`html`（各有無 `--primary`）、`@theme`（有無 `--primary`）、`styles.css` 之前的檔案（有無 `--primary`）），六個位置＋四顆按鈕的常態與 hover，與凍結基準**逐字相同**，兩個引擎 |
| AC-06 | PASS     | 樣式表、`applyTheme(defaultTheme)` 寫在 `<html>`、`applyTheme(violetTheme, .section)`：全部位置（含巢狀 `.dark`）逐字等於提亮、`[59, 55, 52]`，白字 11.10，亮度比 1.37；亦與凍結基準逐字相同                                                                                                                                                                                                                       |
| AC-07 | PASS     | `rgb(200, 30, 30)`：`:root`（含 `#root` 品牌色之下、含 `violet.css`）全頁勝出；`<body>` 上勝出（v0.24.0 此情境失敗）；`#root` 上只影響 `#root` 子樹，portal 維持提亮                                                                                                                                                                                                                                               |
| AC-08 | PASS     | 原始碼斷言：去掉註解後逐層追蹤區塊，`--color-primary-hover` 的宣告共 3 處，`@theme` 1 處，其餘 2 處的祖先鏈都含 `@container style(`；不含 relative color 的 `from` 與 `if(`                                                                                                                                                                                                                                        |
| AC-09 | PASS     | `<Button style={{'--color-primary': '#2563eb'}}>` 在預設 light：hover 逐字等於 `提亮(#2563eb)`；`DESIGN.md` Hover 有「Set the brand on a wrapper, not on the button」                                                                                                                                                                                                                                              |
| AC-10 | PASS     | 比值中位數：未壓縮 2.56（三輪 2.561／2.495／2.712），lightningcss 2.23（2.091／2.233／2.948）。原始數字見下節                                                                                                                                                                                                                                                                                                      |
| AC-11 | PASS     | 五條路徑：Vite 不壓縮（91 情境）、esbuild、lightningcss（各 43 情境：AC-01／04／06／07）兩個引擎全過；Next 15.5.29＋`@tailwindcss/postcss` 4.3.5 的 `next build`／`next start`：產物含 2 條 `@container style(`、2 個 `@property --arkite-*`、`--arkite-ink:24 10% 13%`，7 個情境兩個引擎全過                                                                                                                      |
| AC-12 | PASS     | AC-01 到 AC-09 的 91 個情境在 Chromium 與 WebKit 都通過（WebKit 是 `webkit-2359`，見未驗證範圍）                                                                                                                                                                                                                                                                                                                   |
| AC-13 | PASS     | 4,096＋5 個輸入、8,202 個模式全部 ≥ 4.5，最低 4.501（`#075` dark）；獨立 oklab 公式與 `hoverLuminance()`（含墨色例外）交叉驗算亦全 ≥ 4.5。受影響 1,098（含 3 個具名色；4,096 中 1,095：兩模式 92、只 light 518、只 dark 485，與 Proposal 附錄 A.2 一致）。對照：0.23.1 基準同一掃描 1,187 個模式失敗                                                                                                               |
| AC-14 | PASS     | (a)(b)(c)(d) 在 4,101 個輸入窮舉，另 `fast-check` 3,000 組隨機 `accent`／`radius`／`name`；(a) 的判定與獨立 oklab 公式一致（4.5 ± 0.005 以外無分歧）                                                                                                                                                                                                                                                               |
| AC-15 | **FAIL** | dark：`applyDarkTheme`、`themeToCSS`、`themeFileToCSS` × 兩色，所有位置與按鈕 hover 逐字等於提亮，黑字對 hover 6.63（`#2563eb`）、7.18（`#4263EB`）✔。light：`applyTheme` 與凍結基準逐字相同 ✔，但 **`themeToCSS()`／`themeFileToCSS()` 的巢狀 `.dark` 位置與 v0.24.0 不同，且掉到 AA 以下（FIX-1）**                                                                                                              |
| AC-16 | PASS     | 5 preset × 2 模式＋5 個具名主色 × 2 模式，瀏覽器畫出的 hover 亮度與 `hoverLuminance(primary, mix)` 差 ≤ 0.005，兩個引擎（`r01-ac16.test.ts`）                                                                                                                                                                                                                                                                      |
| AC-17 | PASS     | `<html>`：`applyDarkTheme(createTheme('#2563eb'))` → `applyDarkTheme(violetTheme)`；元素：`applyTheme(…, el)` → `applyTheme(violetTheme, el)`：inline 無 `--primary-hover-mix`，按鈕 hover 與直接套 violet 逐字相同。另加元素 dark 版本（`createTheme('#2563eb')` dark 真的往白）亦成立                                                                                                                            |
| AC-18 | PASS     | `interaction-baseline.json`、`create-theme-0.23.1.ts`、`baseline-0.23.1.json` 與 `c77bf1b` 逐位元組相同；`interaction-baseline.style.test.tsx` 只白名單 `#2563eb dark`、`#4263EB dark` 兩列（且斷言它們「確實不同」）；`style-browser` 全綠；五個 preset 兩模式都沒有 key                                                                                                                                          |
| AC-19 | PASS     | 用兩個版本的 CLI 實跑：`#2563eb` 的輸出只多兩行（`:root` 第 7 行 `0 0% 0%`、`.dark` 第 47 行 `0 0% 100%`）；`#10b981` 與 `c77bf1b` 的 CLI 輸出逐字相同（`results/ac19.txt`）；`theme-file.ts` 未改                                                                                                                                                                                                                 |
| AC-20 | PASS     | 20 個主題模式 × 兩元件 × 4 size：亮度比最低 1.213、`secondary-foreground` 對 hover 最低 4.78                                                                                                                                                                                                                                                                                                                       |
| AC-21 | PASS     | outline／ghost hover 底對 `background` 最低 1.307、對 `card` 最低 1.332，hover 文字最低 4.78                                                                                                                                                                                                                                                                                                                       |
| AC-22 | PASS     | 三種 variant 的 hover：`opacity` 1、底色 alpha 1（兩元件、4 size、20 模式）                                                                                                                                                                                                                                                                                                                                        |
| AC-23 | PASS     | `var(--color-secondary-hover)` 在 20 個模式都等於同頁解析的 `color-mix(…90%, var(--color-foreground))`；`:root` 覆寫 `--color-secondary-hover: rgb(1, 2, 3)` 與 `--secondary` 時三種 variant 的 hover 跟著變；`bg-secondary-hover` 可用（harness 直接使用）                                                                                                                                                        |
| AC-24 | PASS     | 五 preset 兩模式：secondary／outline／ghost 的常態（兩元件、4 size、3 狀態）與 `PageHeader`／`TenantSwitcher`／`Combobox` 選項的常態與 hover，`background-color`、`color`、四邊 `border-color` 與 v0.24.0 逐字相同                                                                                                                                                                                                 |
| AC-25 | PASS     | 20 個主題模式 × 兩元件 × 4 size × 常態／disabled／loading（CopyButton 無 loading）× 常態與真指標 hover：16,800 項屬性比對，gradient 與 primary 全部逐字相同；gradient hover 文字 ≥ 4.5                                                                                                                                                                                                                             |
| AC-26 | PASS     | 多顆 gradient `Button` 反覆 rerender＋另一個 root：`[arkite-ui] Button:` 恰一次、含兩個字串；`CopyButton` 恰一次、與 Button 各自計數；`NODE_ENV=production` 不印；其他六個 variant 不印                                                                                                                                                                                                                            |
| AC-27 | PASS     | 三個 `@utility` 區塊與 `c77bf1b` 逐字相同、無 deprecat 字樣；`DESIGN.md` Hover 段寫明品牌固定裝飾、不跟主題、無對比保證、元件不再使用                                                                                                                                                                                                                                                                              |
| AC-28 | PASS     | `dist/index.d.ts`：`\| 'gradient'` 前緊接含 `@deprecated`、`'primary'`、`v1.0` 的 JSDoc；`api-report.txt` 對 `c77bf1b` 只多 `primary-hover-mix?: string \| undefined` 一行、`ButtonVariant` 行不變；兩檔無 `gradient-primary`／`text-white`／`opacity-90`／`bg-secondary/80`；七個 variant 兩檔 class 相同；README `Button` 列標示 deprecated                                                                      |
| AC-29 | PASS     | destructive 與 link 的常態與 hover 全部 20 項屬性與 v0.24.0 逐字相同（五 preset 兩模式、兩元件、4 size、3 狀態）；`--color-destructive-hover` 宣告逐字相同                                                                                                                                                                                                                                                         |
| AC-30 | PASS     | `DESIGN.md` token 表兩列、Hover (a)–(f)、Theming 不再寫「只支援 `:root`／`html`」；`ThemeSystem.mdx` 對應段落一致；`pnpm build` 後 `llms-full.txt` 無差異                                                                                                                                                                                                                                                          |
| AC-31 | PASS     | `primary-hover.style.test.tsx` 已無「`#root` 品牌色提亮、白字 < 4.5」斷言，改為 `#root { --color-primary: #2563eb }` 後代加深、白字 ≥ 4.5                                                                                                                                                                                                                                                                          |
| AC-32 | PASS     | `MIGRATION.md`「v0.24.x → v0.25.0」(a)–(f) 俱在，含 `className="gradient-primary text-white"` 與自行確認對比                                                                                                                                                                                                                                                                                                       |
| AC-33 | PASS     | lint、typecheck、`pnpm test`（105 檔 1,591）、style-browser（16 檔 539）、keyboard-browser（7 檔 74）、build、format:check、verify-changesets 全部 exit 0；build 後工作樹無差異；minor changeset 涵蓋四個 issue                                                                                                                                                                                                    |
| AC-34 | 未達     | 截圖已重截（`evidence/index.html`），待 Wilson 目視；但對照頁的 `DefaultDark` story 在 Storybook 預設狀態下畫成 light（FIX-2）。對照頁另附以 `globals=mode:dark` 截的正確 dark 圖                                                                                                                                                                                                                                  |

## FIX-1：CSS 規則套用的 `createTheme()` 主題，巢狀 `.dark` 內的主要按鈕 hover 掉到 AA 以下

**位置**：`src/styles/index.css` 機制區塊兩條 `@container` 規則內，每個元素重新宣告 `--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, hsl(var(--primary-hover-mix, 0 0% 0%)))`。`var(--color-primary)` 在 `:root` 已代換完、繼承下來的是頁面的填色；但 `var(--primary-hover-mix)` 是在**每個元素自己**解析。`themeToCSS()`／`themeFileToCSS()` 會輸出 `.dark { --primary-hover-mix: 0 0% 100%; … }`，這條規則同樣命中頁面裡的巢狀 `.dark` 元素，於是巢狀 `.dark` 的後代把 **light 的填色**往 **dark 模式的方向**（白）混。填色與前景（`--color-primary-foreground` 也在 `:root` 代換）都是 light 的，hover 卻用了 dark 的方向。v0.24.0 沒有逐元素重算，`--color-primary-hover` 在 `:root` 一次決定，不受巢狀 `.dark` 影響。

**為什麼算 AC 失敗**：AC-05 把巢狀 `.dark` 列為必驗情境並把 `#2563eb`、`#4263EB` 交給 AC-15；AC-15 要求這兩色以 `themeToCSS()`、`themeFileToCSS()` 套用時「light 模式與 0.24.0 基準相同」，四個量測位置含「巢狀容器內」。實測該位置不同，而且是 AA 退化，違反 Proposal「任何主色下主要按鈕 hover 的文字對比 ≥ 4.5」。實作者的「every other theme」測試只對 `themeToCSS(violet)`（沒有 key）驗了巢狀 `.dark`，沒有涵蓋會輸出 key 的品牌主題。

**證據**（`results/ac05-compare-*.txt`，兩個引擎相同）：

```text
$ node hover20.mjs --work <w> --tag cand --engine chromium --out cand.json
$ node compare.mjs fixtures/v024-chromium.json cand.json      # exit 1
DIFF AC-15 themeToCSS(#2563eb) light     [{"k":"nestedDark","v024":"oklab(0.479475 -0.0239316 -0.188001)","cand":"oklab(0.599474 -0.0239262 -0.187998)"},{"k":"btnDark",…同…}]
DIFF AC-15 themeFileToCSS(#2563eb) light […同上…]
DIFF AC-15 themeToCSS(#4263EB) light     [{"k":"nestedDark","v024":"oklab(0.490831 -0.00583595 -0.182643)","cand":"oklab(0.61083 -0.00583048 -0.182641)"},…]
DIFF AC-15 themeFileToCSS(#4263EB) light […同上…]
chromium: 46/50 v0.24.0-identical scenarios match the frozen fixture; …
```

換算 8-bit 與白字對比（按鈕 computed `color` 為 `rgb(255, 255, 255)`）：`#2563eb` v0.24.0 `[28, 82, 198]` 6.84 → 候選版 `[63, 120, 239]` **4.08**；`#4263EB` `[54, 83, 198]` 6.54 → `[85, 121, 240]` **3.90**。截圖：`evidence/fix1-nested-dark-2563eb-*-hover.png`。

**影響面**（`acceptance/fix1-impact.test.ts`，預期失敗；以 `contrast.ts` 對每個 `createTheme()` 輸入模擬「light 填色＋light 前景＋dark 的 mix」）：

```text
FIX-1 regressions: 339; e.g. #05f 7.32 -> 4.35, #06b 7.39 -> 4.41, #06c 7.27 -> 4.34, #06d 6.99 -> 4.17, #06e 6.56 -> 3.92; still failing (not a regression): 518
AssertionError: expected [ '#05f 7.32 -> 4.35', …(338) ] to deeply equal []
```

即「只有 dark 需要往白」的 485 個輸入中，339 個在巢狀 `.dark` 內由 AA 變成低於 AA。ark-crm 用的正是 `#2563eb` 且以 `theme apply` 產生主題檔；若頁面有 `.dark` 的區塊（例如深色側欄）裡放主要按鈕就會踩到。

**最小重現**：任一頁面引入 `styles.css`，`<style>` 放入 `themeFileToCSS({ primary: '#2563eb' })` 的輸出，`<html>` 不加 `dark`，在 `<div class="dark">` 裡放 `<Button>`，指標移上去：hover 為 `oklab(0.5995 -0.0239 -0.188)`，白字 4.08:1。

**同一根因的鄰近情形（未列 AC，供修正時一併考慮）**：`applyTheme(violetTheme)` 的頁面中以 `applyDarkTheme(createTheme('#2563eb'), el)` 套在某個子容器上，子容器的 inline `--primary-hover-mix: 0 0% 100%` 會讓頁面的 violet 填色（白字）被提亮。

**修正方向（給 Build/Design 參考，不是規定）**：重新宣告時，mix 的方向應取「填色所在處」的值而不是元素自己的值，例如在 `@theme`／`:root` 把方向代換成一個繼承的值，或比照填色用註冊屬性在 `:root` 定住；需同時決定 Proposal 第 6 節「子樹品牌色一併設 `--primary-hover-mix`」的補救寫法是否仍成立（這是行為決策，可能要回到 Design）。修正後 `compare.mjs` 兩個引擎應為 50／50、`fix1-impact.test.ts` 應轉綠。

## FIX-2：`DefaultDark` story 在 Storybook 預設狀態下是 light

**位置**：`src/stories/primitives/HoverSignals.stories.tsx` `useThemeOnPage()`：`theme === null` 時只切 `.dark` class，不處理 `.storybook/preview.ts` 全域 decorator 已寫在 `<html>` 的 inline token（預設 `mode: light` → `applyTheme(defaultTheme)` 的 light 值）。inline 的 `--primary: 24 10% 13%` 等蓋過 `.dark` 規則，畫面維持 light。

**證據**（`acceptance/fix2-story.mjs`，`results/fix2-story.txt`）：

```text
default-dark (default globals) {"htmlClass":"dark","inlinePrimary":"24 10% 13%","wrapperBg":"rgb(255, 255, 255)"}
default-dark mode:dark         {"htmlClass":"dark","inlinePrimary":"40 15% 94%","wrapperBg":"rgb(22, 20, 19)"}
brand-dark (default globals)   {"htmlClass":"dark","inlinePrimary":"221 83% 61%","wrapperBg":"rgb(20, 24, 31)"}
```

`evidence/hover-signals-default-dark.png` 是直接開該 story 的畫面（light）。實作者 03-build 所述的四張截圖若同樣以 story id 直接截，「預設 dark」那張也會是 light。嚴重度低（不影響套件），但 AC-34 的對照頁就是交付物；修法例如 `theme === null` 時改用 `applyDarkTheme(defaultTheme)`／`applyTheme(defaultTheme)`。

## 突變（Design 8.5 的七項＋自加）

每項只在本機暫改、跑完以 finally 寫回原內容；CSS／dist 的瀏覽器突變只改拋棄式 app 內解開的 tarball（`mut-browser.mjs`），不碰 `src`。全部結束後 `git diff -- src` 為空（`results/mutations.txt` 最末行）。

| ID  | 突變                                                 | 抓到的測試                                                         |
| --- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| M1  | 兩條查詢改回 `body > *`                              | 實作者 style 4 紅；驗證者瀏覽器 AC-01 33／33、AC-03 紅             |
| M2  | 移除規則 1 的守門 G                                  | 實作者 style 9 紅；驗證者 AC-07 5／5 紅                            |
| M2b | 移除提亮規則的守門 G                                 | 實作者 style 5 紅；驗證者 AC-07 4／5 紅                            |
| M3  | D6 的 4.5 改 4.4                                     | 實作者 unit 2 紅；驗證者 unit 8 紅（AC-13、AC-14）                 |
| M4  | `applyTokens()` 不移除 key                           | 實作者 unit 1 紅；驗證者瀏覽器 AC-17 3／3 紅（驗證者 unit 無此項） |
| M5  | `secondary-hover` 90% → 97%                          | 實作者 unit 1 紅；驗證者 unit 1 紅；驗證者按鈕矩陣 AC-20 160 項紅  |
| M6  | Button `gradient` 少 `hover:bg-primary-hover`        | 實作者 unit 2 紅；驗證者 unit 2 紅                                 |
| M6b | CopyButton 同上                                      | 實作者 unit 1 紅；驗證者 unit 2 紅                                 |
| M7  | 拿掉 Button 的 `warnDeprecated()`                    | 實作者 1 紅；驗證者 2 紅                                           |
| M7b | 拿掉 CopyButton 的 `warnDeprecated()`                | 實作者 1 紅；驗證者 1 紅                                           |
| M7c | Button 改成每次 render 直接 `console.warn`（無去重） | 實作者 2 紅；驗證者 2 紅                                           |
| M8  | 墨色比對改回 `hsl(var(--primary))`（0.24.0 寫法）    | 實作者 style 60 紅；驗證者 AC-06 3／3、AC-01 1 紅                  |
| M9  | `createTheme()` 只在需要的模式寫 key                 | 實作者 unit 5 紅；驗證者 unit 8 紅（AC-14 (b)）                    |
| M10 | `--arkite-ink` 漂成 `24 10% 14%`                     | 實作者 unit 1、style 10 紅；驗證者 AC-04、AC-06 全紅               |
| M11 | 重新宣告的加深式忽略 mix（純黑）                     | 實作者 style 10 紅；驗證者 AC-15 dark 6／6、AC-02 1 紅             |
| M12 | `hoverLuminance()` 忽略 mix                          | 實作者 unit 2 紅；驗證者 unit 7 紅（AC-16）                        |
| M13 | CopyButton `secondary` 留 `hover:bg-secondary/80`    | 實作者 unit 1 紅；驗證者 unit 2 紅                                 |

17 項全部被抓到，沒有 FIX 級的測試缺口。註：FIX-1 是實作行為缺陷，現有兩方測試在 FIX-1 修正前都不會因它轉紅（驗證者的 `compare.mjs` 會）。

## AC-10 原始數字

Design 8.4 fixture（2,000 個 `div` × 10 個 `span.bg-primary-hover`，頁面 `<body>` 內 22,001 個元素），Chromium headless shell；每輪每個變體開新頁，暖身 4 次後切換 `<html>.dark` 21 次，每次量到讀最後一個 `span` 的 computed `background-color` 與 `body.offsetHeight`。`ctrl`＝同一份 `styles.css` 刪除機制區塊（註解、`--arkite-ink` 的 `:root`、兩個 `@property`、探針與兩條 `@container`）；`v024`＝`c77bf1b`，僅供參考。

| 建置         | 輪  | ctrl（ms） | cand（ms） | v024（ms） | cand／ctrl | v024／ctrl |
| ------------ | --- | ---------- | ---------- | ---------- | ---------- | ---------- |
| 未壓縮       | 1   | 20.5       | 52.5       | 20.9       | 2.561      | 1.020      |
| 未壓縮       | 2   | 20.6       | 51.4       | 21.8       | 2.495      | 1.058      |
| 未壓縮       | 3   | 21.2       | 57.5       | 21.1       | 2.712      | 0.995      |
| lightningcss | 1   | 20.8       | 43.5       | 21.4       | 2.091      | 1.029      |
| lightningcss | 2   | 21.5       | 48.0       | 21.9       | 2.233      | 1.019      |
| lightningcss | 3   | 21.1       | 62.2       | 21.4       | 2.948      | 1.014      |

中位數：未壓縮 **2.561**、lightningcss **2.233**，預算 ≤ 6，PASS。第一次未壓縮的量測受同機其他工作干擾（v024／ctrl 出現 0.67，`results/ac10-none.txt`，比值 2.353），以第二次（`ac10-none-run2.txt`）為準；兩次都在預算內。與實作者 S0（2.03–2.15）同量級。

## 對抗審查

**五個偏離**

1. **`:root { --primary: 24deg 10% 13% }` 由加深改為提亮**：可接受，不列 FIX。前一 change 的 Proposal 第 3 節把「主色寫法不同 → 維持加深」列為**已知限制**（「失敗方向安全」），不是承諾；本 change AC-05 的情境清單不含此項；Design I-1 以「父元素畫出的顏色」定義方向，直接導出提亮；兩個方向的白字都 ≥ 4.5（提亮 11.10），且提亮才看得出 hover。前一 change AC-11 的條件「`--primary` 的 computed 值不是松煙 light 主色值」字面上可解讀成字串，但 D14 已同意以本 change 的 AC 取代該條的範圍。建議（觀察 O-1）在 MIGRATION 的「沒有改的」或 changeset 補一句，因為這是可觀察的行為改變。
2. `presets.test.ts` 改為「任何寫法的墨色都提亮」：與 1 同一件事，TS 複本與 CSS 一致（AC-16 已驗）。
3. `--arkite-ink` 放獨立 `:root` 區塊：Design 只要求宣告在 `:root`；建置後五條路徑的值都是 `24 10% 13%`（AC-11）。合理。
4. Tailwind 的 sRGB fallback 變成 `hsl(var(--primary))`：建置產物確認如此（`:root` 與規則 1 的 fallback 都是 `hsl(var(--primary))`）。只在不支援 `color-mix(in lab)` 的瀏覽器生效，這些瀏覽器也不支援 style query 與 v0.24.0 的 `color-mix(in srgb …)` fallback，由「無效」變「與常態同色」，不會更差。觀察 O-2：fallback 讀的是 `--primary` 而非 `--color-primary`，對「直接設 `--color-primary`」的品牌在這類舊瀏覽器會畫成 `:root` 的 `--primary`，但同樣只影響已不受支援的瀏覽器。
5. CLI 測試補改、`--amend --no-verify` 只改訊息：CLI 輸出我以兩個版本實跑比對（AC-19）；`--no-verify` 的內容是否等同已過 hook 的版本無法事後驗證，但本輪 AC-33 的全部閘門在該 commit 上通過，結果等價。

**`applyTheme` 殘留移除**：`applyTokens()` 在主題沒有 key 時 `removeProperty`；`<html>` 與元素兩條路徑、light 與 dark 都驗過（AC-17），M4 會被抓到。

**CopyButton 複本**：七個 variant 的 class 與 Button 相同（單元比對＋瀏覽器 16,800 項 computed 比對中 CopyButton 佔一半）；M6b、M13 會被抓到。

**建置後的 `styles.css`**：套件匯出的 `./styles.css` 是 `src/styles/index.css`（沒有 `dist/styles`），tarball 內檔案與 `2425b90` 的 `src/styles/index.css` 逐字相同；三種 Vite 壓縮與 Next 產物都含兩條正確的 `@container style(…)`（含 `hsl(var(--arkite-ink))` 與帶 mix 的守門）、兩個 `@property`，`--arkite-ink` 未被改寫。

## 觀察（不擋 SHIP，無 FIX 級證據）

- **O-1**：偏離 1 是可觀察的行為改變（見上），MIGRATION「沒有改的」一句（「`:root`／`html` 層級品牌色的主要按鈕 hover」不變）未提及同色異寫的墨色改為提亮。
- **O-2**：Tailwind fallback 讀 `--primary`（見偏離 4）。
- **O-3**：對照頁 #20 列只設 `--color-primary`、沒設前景色；預設 dark 的 `primary-foreground` 是深色，所以畫面是深色字配藍底（常態與 hover 皆然）。這是 story 的示範寫法問題，不是套件缺陷；若要讓 Wilson 目視 #20 的 hover，建議 story 一併設 `--color-primary-foreground`。
- **O-4**：`createTheme('#2563eb')` dark 頁面中的子樹品牌色沿用往白（截圖可見），屬 Proposal 第 6 節已文件化的風險。
- **O-5**：AC-20 的最低亮度比 1.213 貼近 1.2 門檻（Proposal 附錄 A.3 預估最低 1.220，差異來自 8-bit 量化），B change（contrast-focus）若調整 `--secondary` 需重跑。

## 未驗證範圍

- Firefox 未測（與 Proposal 相同的已知限制）。WebKit 是 Playwright 快取中的 `webkit-2359`（回報 Safari 26.0），不是出貨的 Safari，也不是 Playwright 1.58.2 對應的 `webkit-2248`；在此環境中 WebKit 不回報 `load` 事件、頻繁關頁會使 browser 結束，腳本改為 `waitUntil: 'commit'`、輪詢 `window.__ready`、單一分頁。
- AC-34 的「觀感可接受」需 Wilson 目視。
- MR pipeline 未跑（未 push）；AC-33 只在本機執行。
- AC-27 以原始碼逐字比對驗證；consumer 實際使用三個 utility 時的編譯產物未另建頁面比對（元件已不再使用，consumer 建置不會產生它們）。

## 結束狀態

- `git diff -- src` 為空；`src/__verify_*` 已刪除；README status 未改。
- 新檔只在 `04-verify/`。
