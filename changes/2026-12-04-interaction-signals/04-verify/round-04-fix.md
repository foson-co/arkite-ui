# 04 Verify round-04：互動訊號（revision 5／F-3／#18 複驗）

verdict: FIX

- 被驗證 commit：`a5e7f51`（分支 `feat/interaction-signals`，本機、未 push）；基底 `origin/main`＝`59db6bf`；前一輪 `a3ce252`（`round-03-fix.md`）
- 驗證者：獨立對抗驗證者（未參與實作）。範圍是 revision 5：`08768e7`（機制、常駐測試）、`8ee0f6a`（文件、規格）、`a5e7f51`（建置紀錄）
- 日期：2026-12-06
- 瀏覽器：Playwright 1.58.2 的 Chromium 145。另外用本機快取的 Playwright WebKit（revision 2359，回報版本 26.0）跑了一部分矩陣，沒有下載任何瀏覽器
- 沒有沿用開發者的 `r05-proto.mjs`、`r05-mutate.py` 與 `results/r05-*`。本輪的新腳本：
  - `acceptance/r04-hover.mjs`：從 round-01 的 `hover.mjs` 複製，改成 revision 5 的判準，並加入 consumer CSS 情境
  - `acceptance/r04-next-real.mjs`：真的跑 `next build`
  - `acceptance/r04-mutate.py`
- 重跑的舊腳本：`r03-remedy.mjs`、`shadow-iframe.mjs`
- 結果：`acceptance/results/r04-*`
- `a71f8b3..a5e7f51` 的產品碼只動了 `src/styles/index.css`；從 `ff703aa`（round-02 最後一次整輪重跑）算起也一樣。新增的宣告只有：
  - 一個 `@property`
  - `body` 上的一個自訂屬性
  - `@container` 多一個條件

  這些都不影響靜止畫面與 focus。所以 **AC-33 的靜態擷取、focus 與 signals 掃描本輪不重跑**，沿用 round-02 的結果。佐證：本輪 656 列 hover 矩陣中，靜止填色（`rest`）沒有任何一列與基準不同。

## 結論

revision 5 的機制在所有被要求的情境都成立：

- 品牌色直接寫在 `--color-primary`（`:root`、`@theme`、`@layer base`、`styles.css` 之前、`html`），五條建置路徑都加深，結果與松煙基準逐值相同。五條路徑含真的 `next build`，Chromium 與 WebKit 都驗過。
- 預設 light 仍是 `[59,55,52]`，白字 11.10。
- 各 preset、dark、巢狀 `.dark`、portal、Shadow DOM、iframe，以及 `applyTheme`、`themeToCSS`、`createTheme`、CLI、`violet.css`、11 個 hex，全部逐字等於基準。
- 模擬不支援 style query 時，328 列全部等於基準。
- 閘門全過。

**FIX 1 項（F-4）**：品牌色寫在 `<body>` 的**子元素**上（例如 `#root`、`#__next` 或 app 外層的包裝元素，也就是 `body > *`）時，預設 light 下 hover 會把品牌色提亮，白字只剩 3.83:1，數字與 F-3 相同。松煙基準在同樣寫法下是墨色加深（16.32）。revision 5 的設計不變量 I-12 與文件寫的是「品牌色直接設在 `--color-primary` 一律加深、與之前逐字相同」，沒有限定位置，所以這個說法與實測不符。

## 1. hover 對抗矩陣（`r04-hover.mjs`，新 tarball）

**作法**：

- 在 `a5e7f51` 上執行 `pnpm build` 與 `pnpm pack`，產生新的 tarball。執行完後工作樹乾淨。
- 松煙基準用 `origin/main` 的 tarball。它的 `src/styles/index.css` 與 `git show origin/main:` 逐字相同。
- 建置路徑：Vite（不壓縮、esbuild、lightningcss），以及 `@tailwindcss/postcss` 4.3.3 加 Next 15.5.23 的 cssnano-simple（`next-css.cjs`）。
- 量測：滑鼠真的移到按鈕上，`hovered` 全部為 true。

判準依 revision 5 的 AC-11 與 AC-12：

- 只有同時符合兩個條件時才允許提亮，否則必須與基準逐字相同：
  - `<body>` 的 `--primary` 恰為 `24 10% 13%`
  - `<body>` 對 `var(--color-primary)` 畫出的顏色等於 `hsl(24 10% 13%)`。這是在頁面內另放一個元素解析出來的，不讀元件庫的探針
- 允許提亮的列必須是 `[59,55,52]`，每個 channel 相差 ≤ 1，亮度比 ≥ 1.3，白字 ≥ 4.5。

| 項目                                       | 結果                                                                                                                                                                                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 列數                                       | 164 個情境×模式 × 4 條路徑＝656 列，**每個情境四條路徑逐值相同**                                                                                                                                                                             |
| 與基準不同的列                             | 只有 default light 本身及其等價寫法（見下）、`bodyHover`（文件已寫）、`:root` 覆寫預設加深式（已知限制），以及 **F-4 的兩個情境**                                                                                                            |
| 預設 light                                 | `[59,55,52]`，亮度比 1.37，白字 11.10，四條路徑相同。`applyTheme(defaultTheme)` 寫在 `<html>` 或 `<body>`、`themeToCSS(default)`、`#root { --primary: <品牌> }`（填色仍是墨色）的結果都相同                                                  |
| 會提亮的墨色等價寫法                       | `--color-primary` 寫成 `hsl(24 10% 13%)`、`24deg`、逗號、`hsla(… / 1)`、`hsl(var(--primary))`：都提亮（實際畫出的就是墨色，AC-12 適用）                                                                                                      |
| preset／dark／runtime                      | 4 個 preset × `applyTheme`／`themeToCSS`、`violet.css`、`applyTheme(violet, body)`、`<body class="dark">`、11 個 hex × `createTheme`／`themeFileToCSS`，light 與 dark：**逐字相同**                                                          |
| 品牌色在 `--color-primary`（執行期注入）   | `#2563eb`、`hsl(221 83% 53%)`、`oklch(0.55 0.2 260)`、`color-mix(in oklab, #2563eb 60%, white)`、`hsl(24 10% 14%)`、`hsl(24 11% 13%)`、`oklch(0.25 0.012 50)`、`#24201d`、`#24201e`、`#231f1d`、`rgb(36 32 29)`，light 與 dark：**逐字相同** |
| 位置變化                                   | `@layer theme`、`@layer base`、樣式表之前、`html`；同時設 `--primary` 的三種：**逐字相同**。`body`：墨色加深，與基準相同（O-16 依舊，見觀察）                                                                                                |
| `--primary` 是墨色、`--color-primary` 不是 | `:root { --primary: 24 10% 13%; --color-primary: #2563eb }`，以及 `--primary` 寫在 `@layer base`：**加深，逐字相同**                                                                                                                         |
| `--color-primary` 是墨色、`--primary` 不是 | `--primary: 221 83% 53%` 或 `24deg 10% 13%`：加深，逐字相同（條件一不成立）                                                                                                                                                                  |
| `--primary` 寫法怪異但畫出墨色             | `24deg 10% 13%`、`24.0 10.0% 13.0%`：維持加深（條件一以文字比對，屬安全方向，設計如此）                                                                                                                                                      |
| AC-15                                      | 所有列的 hover opacity 都是 1。只有 consumer 自己寫的半透明主色 `hsl(var(--primary) / 0.99)` 的 alpha 小於 1，基準也一樣                                                                                                                     |

判準本身有兩個誤報，都不是缺陷：

- `--color-primary: #24201e`：Chromium 的 computed 字串與墨色同為 `rgb(36, 32, 30)`，但 `<color>` 以浮點比較，所以視為品牌色而加深，結果與基準逐字相同。
- `hsl(var(--primary) / 0.99)` 的 alpha 小於 1：如上，是 consumer 自己的寫法。

結果：`results/r04-hover-chromium.rows.json`。

**F-4 的兩個情境**（四條路徑相同）：

| consumer CSS                                             | 候選版 hover                                 | 松煙基準                     |
| -------------------------------------------------------- | -------------------------------------------- | ---------------------------- |
| `#root { --color-primary: #2563eb }`（`body > *`）       | **品牌色提亮 `[64,120,240]`，白字 3.83**     | 墨色加深 `[29,26,23]`，16.32 |
| `[data-acc-page] { --color-primary: #2563eb }`（更下層） | 墨色提亮 `[59,55,52]`，11.10（填色是品牌色） | 墨色加深，16.32              |

## 2. 真的跑 `next build`（`r04-next-real.mjs`）

- 作法：把 `smoke/next` 複製到 repo 之外，把 tarball 解開作為 `@arkite-ui/core`，跑 Next 15.5.23 的 `next build` 與 `next start`。量測對象是頁面上的 "Open modal" 主要按鈕，滑鼠真的移上去。
- 候選版的 CSS 產物保留了三個條件和兩個 `@property`。
- 結果：`results/r04-next-real.json`。

| `globals.css` 追加                                   | 候選版 light                  | 松煙 light     | dark（兩者） |
| ---------------------------------------------------- | ----------------------------- | -------------- | ------------ |
| （無）                                               | 提亮 `[59,55,52]`，11.10      | 加深 16.32     | 相同         |
| `@theme { --color-primary: #2563eb }`                | 加深 `[29,82,198]`，6.44      | 相同           | 相同         |
| `@layer base { :root { --color-primary: #2563eb } }` | 加深 6.44                     | 相同           | 相同         |
| `:root { --color-primary: #2563eb }`                 | 加深 6.44                     | 相同           | 相同         |
| `:root { --primary: 221 83% 53% }`                   | 加深 `[28,82,198]`，6.44      | 相同           | 相同         |
| **`body > * { --color-primary: #2563eb }`**          | **提亮 `[64,120,240]`，3.83** | 墨色加深 16.32 | 相同         |

## 3. `r03-remedy.mjs` 全部列重跑（consumer CSS 編進建置）

- 規模：48 個案例，四條路徑，212 列，`hovered` 全部為 true，每個案例四條路徑逐值相同。
- 與基準的比對：松煙基準有兩個來源。一個是本次同一支腳本的 soot 列；另一個是 round-03 的 `r03-rows-soot-all.json`，用來補 `adv/*` 與 `ac16/*`（`origin/main` 沒有變動）。
- 結果：`results/r04-remedy-rows.json`。

結果如下：

- **只有 4 個案例與基準不同**：
  - `ac16/none`：預設 light，AC-12，設計如此
  - `ac16/body-rgb`：文件已寫明會被蓋掉
  - `ac16/root-default-formula` 與 `ac16/root-default-formula-88.0`：已知限制，縮小後仍在
- 其餘 44 個案例逐值相同，包括：
  - 六個品牌色的 `repro-root-only`、`remedy-*`、`primary-only`
  - round-03 的三個 F-3 列 `adv/both-in-@theme`、`adv/@layer-base`、`adv/before-styles`：加深 `[29,82,198]`，6.44
  - `adv/on-html`、`adv/soot-channels-literal`：加深
  - `ac16/brand-root+default-formula`：由 revision 4 的提亮改為加深 6.44
- **O-16 重看**：`adv/on-body`（`body { --color-primary; --primary }`）是墨色加深 `[29,26,23]`，16.32，與基準相同。主色探針雖然設在 `<body>` 上，也沒有讓它提亮；條件二確實讀到了 `<body>` 上的品牌色。

## 4. 對新條件的對抗

| 問題                                                                                    | 結果                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 非墨色的品牌色還能觸發提亮嗎？                                                          | **能：品牌色寫在 `<body>` 的子元素上（F-4）**。寫在 `:root`、`html`、`body`、各層、樣式表之前都不會                                                                                                                      |
| `--color-primary` 等於墨色但 `--primary` 不同                                           | 加深（條件一不成立），與基準相同                                                                                                                                                                                         |
| `--primary` 恰為 `24 10% 13%`、`--color-primary` 是別的顏色                             | 加深，與基準相同（執行期注入、建置進 CSS、`@layer base`、真的 `next build`）                                                                                                                                             |
| `--primary` 寫在後代元素                                                                | 寫在 `#root`：填色仍是墨色（`--color-primary` 在 `:root` 解析），hover 是墨色提亮。這屬於 AC-12 的範圍，與 Design 3.2「填色與 hover 一致」相符                                                                           |
| `color-mix`、`oklch`、`hsl` 形式的品牌色                                                | 都加深，與基準逐字相同（見第 1 節）                                                                                                                                                                                      |
| `style()` 裡的 `var()` 經過壓縮器還在嗎？                                               | 五條路徑（含真的 `next build`）都原樣保留 `style(--arkite-primary-probe: hsl(var(--primary)))`；esbuild、lightningcss 只去掉冒號後的空白。`@property` 兩個都在，`body{--arkite-primary-probe:var(--color-primary)}` 也在 |
| 探針設在 `body`，與 `applyTheme(..., body)` 的互動                                      | `applyTheme(violet, body)`：逐字等於基準。`applyTheme(defaultTheme, body)`：提亮 `[59,55,52]`（實際畫出的是墨色，符合 AC-12）                                                                                            |
| AC-16（revision 5）                                                                     | `:root` 覆寫 `#1d4ed8`、`rgb(200,30,30)`、85% 式，以及提亮式本身：consumer 的值勝出。品牌色＋預設加深式：加深 6.44，與基準相同。墨色＋預設加深式（88%、88.0%）：提亮，是 AC-16 唯一排除的情況                            |
| Shadow DOM、iframe（`shadow-iframe.mjs`）                                               | 5 個案例中有 4 個逐字相同；`iframe-default` 本身就是預設 light，會提亮。結果：`results/r04-shadow-iframe.json`                                                                                                           |
| 不支援 style query（建置後把 `@container style(` 改成無效前綴；不壓縮與 Next 兩條路徑） | 2 × 164 列，**0 列與基準不同**。結果：`results/r04-hover-no-style-query.summary.json`                                                                                                                                    |

### WebKit（Playwright WebKit 26.0，不壓縮與 lightningcss，328 列）

- 跑法：用 `--engine webkit`，`WEBKIT_EXE` 指向本機 `ms-playwright/webkit-2359/pw_run.sh`。
- `style()` 裡的 `var()` 會以 container 解析，註冊的 `<color>` 以顏色比較。預設 light 提亮 `[59,55,52]`。
- 所有品牌色、preset、dark 都與基準逐字相同。F-4 在 WebKit 也一樣是 `[64,120,240]`、3.83。
- **唯一與 Chromium 不同的列**：`--color-primary: #24201e` 在 WebKit 會提亮，得到 `[58,54,52]`、11.26。原因是 WebKit 以 8-bit 存 `hsl()`，`hsl(24 10% 13%)` 本身就是 `#24201e`，所以畫出的確實是墨色，符合 AC-11、AC-12 的字面。同理，consumer 寫 `--color-primary: hsl(24 10% 13%)` 經 lightningcss 改寫成 `#24201e` 後，WebKit 會提亮、Chromium 會加深。兩種結果都是安全的，記為觀察 O-17。
- 結果：`results/r04-hover-webkit.rows.json`。

## 5. 突變（`r04-mutate.py`，自寫；每次跑 `style-browser` 的 `src/theme/` 共 433 個，加上 unit 的樣式表測試；每次以 `git checkout --` 還原，結束時 `git status -- src` 為空）

結果：`results/r04-mutations.json`、`results/r04-mutations-extra.json`。

| ID  | 突變                                                          | style 失敗 | unit 失敗 | 判讀                                                                                                                                                                                                              |
| --- | ------------------------------------------------------------- | ---------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N1  | 條件二改成跟 `var(--color-primary)` 比（恆成立）              | 10         | 1         | F-3 的 10 個新測試都擋下                                                                                                                                                                                          |
| N2  | 探針改設在 `body > *`（container 看不到）                     | 5          | 1         | 預設 light 的提亮測試、AC-18 都擋下                                                                                                                                                                               |
| N3  | 探針不設值                                                    | 5          | 1         | 同 N2                                                                                                                                                                                                             |
| N3b | 探針不設值、`initial-value` 改成墨色（條件二恆成立）          | 10         | 1         | 同 N1                                                                                                                                                                                                             |
| N4  | `inherits: false`                                             | 0          | 1         | 等價突變：只在 container 本身查詢，行為相同；由原始碼測試鎖定                                                                                                                                                     |
| N5  | 拿掉 `@property --arkite-primary-probe`（改成文字比對）       | 0          | 1         | 只有原始碼測試擋下。另外在 lightningcss 與 Next 的建置產物上直接拿掉它，跑完整矩陣：只有三種墨色等價寫法（`24deg`、逗號、`hsla`）不再提亮，屬安全方向；品牌色、preset、dark 都不變。與 builder 的 M7、O-13 同一類 |
| N6  | 提亮式改用 `hsl(var(--primary))`，不用 `var(--color-primary)` | 0          | 1         | 在所有常駐案例中都是等價突變，因為 `body > *` 的兩者都是墨色。**只有 F-4 的情境才分得出來**：沒有任何常駐測試把品牌色寫在 `<body>` 子元素上                                                                       |
| N7  | 拿掉條件一（只留條件二、三）                                  | 64         | 1         | 擋下（`interaction-baseline` 各主題）                                                                                                                                                                             |
| N8  | 條件二取反                                                    | 15         | 0         | 擋下（F-3 測試加上預設 light）                                                                                                                                                                                    |
| N9  | 探針改成 `hsl(var(--primary))`（＝revision 4）                | 10         | 1         | F-3 測試擋下                                                                                                                                                                                                      |
| T1  | 測試：「在樣式表之前」不再 prepend                            | 0          | 0         | 單獨做時存活，因為 revision 5 不論先後都加深。**N9＋T1** 時，`with --primary too, before the library stylesheet` 由失敗變通過（10 → 9），可見 prepend 確實有作用                                                  |
| T2  | 測試：「品牌色」換成墨色本身                                  | 10         | 0         | 擋下：`expectBaseline` 不是空斷言                                                                                                                                                                                 |

- builder 回報的弱點 M5 到 M7（O-13）：我這邊 N4、N5 存活，同樣只有原始碼測試守著。行為上的影響已在建置產物上量過，只限墨色的同色異寫，而且是安全方向。我認為不必再補常駐測試，維持觀察。
- **N6 存活不是測試寫錯，而是 F-4 的情境沒有被測到**。F-4 修完後，若要以常駐測試鎖定，最便宜的做法是在 `primary-hover.style.test.tsx` 加一個 `#root { --color-primary: #2563eb }`（或任一個 `body > *` 元素）的案例，依修正方向斷言 `expectBaseline`，或斷言文件寫的行為。

## 6. 文件誠實（AC-38 到 AC-40）

| 敘述                                                                                                                                                      | 實測                                                                 | 結果                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------- |
| 預設 light 提亮 12%，亮度比 1.07 → 1.37，白字 11.10                                                                                                       | 1.37，11.10                                                          | 相符                    |
| changeset：每個品牌色，不論設在 `--primary`、`createTheme()`，或直接設在 `--color-primary`（`:root`、`@theme`、`@layer base`），都維持加深                | 列出的三個位置在五條路徑都成立                                       | 相符（有限定位置）      |
| changeset "Worth knowing"：直接設 Tailwind 的 `--color-primary` 也可以，hover 和以前一樣加深                                                              | 前一條已限定位置；這句本身沒有限定                                   | 大致相符（見 F-4 建議） |
| **MIGRATION 第 17 列**：所有品牌色（不論設在 `--primary`、`createTheme()` 或直接設 `--color-primary`）都與之前逐字相同                                    | 寫在 `body > *` 時是 3.83 對 16.32；寫在更下層時是墨色提亮對墨色加深 | **不符（F-4）**         |
| **DESIGN.md 第 91 行**："Anywhere else — … a brand color set straight on `--color-primary` … — the hover darkens as before."                              | 同上                                                                 | **不符（F-4）**         |
| DESIGN.md 第 239 行、MIGRATION 第 220 行、`ThemeSystem.mdx` 第 227 行：直接設 `--color-primary`「例如」`@theme`／`:root` 也可以，hover 和其他主題一樣加深 | 例子本身成立；但「例如」讓人以為寫在任何地方都可以                   | 不精確（F-4）           |
| 墨色加上與預設加深式同色的覆寫仍提亮；品牌色加上預設加深式就是加深                                                                                        | 88%、88.0% 提亮；品牌色加深 6.44                                     | 相符                    |
| `:root` 覆寫在每個主題都勝出；寫在 `<body>` 會被蓋掉；寫在更下層仍勝出                                                                                    | 相符                                                                 | 相符                    |

- revision 4 的補救文字已全部移除。在 `changes/` 以外以 `git grep` 搜尋 "same color's HSL"、「同一個顏色的 HSL」、"only --color-primary"、"known limitation (#18)"、"is not detected in the default light theme"，都沒有結果。
- 外部連結：自 `origin/main` 以來新增的文字中，只有 `github.com/foson-co/arkite-ui/issues/16`、`/17`、`/18`。#18 目前仍是 OPEN；changeset 寫的是 "This fixes #18"，合併後才會關閉。
- `pnpm build` 之後工作樹乾淨：`llms-full.txt`、`llms.txt` 無變動，只剩開工前就有的 `README.md` 修改，以及本輪新增的未追蹤驗證檔。
- `api-report.txt`、`package.json`、`src/index.ts` 自 `origin/main` 以來沒有差異；`src/api-surface.test.ts` 的 12 個測試通過。

## 7. 規格

- README、Proposal、Design、Plan 都是 revision 5。`based_on_*` 都已更新：
  - Design：`based_on_proposal_revision: 5`
  - Plan：`based_on_design_revision: 5`，內文也改成「依 Proposal 與 Design revision 5」，O-15 已修
  - Build：三個 `based_on_*` 都是 5
- `check-changes changes/`：錯誤 0。
- 修訂後的 AC 有沒有暗中放寬：
  - **AC-16**：排除範圍從「任何主色、與預設加深式同色」縮小為「只限預設墨色」，要求變嚴。
  - **AC-11**：觸發條件多了一個 OR（實際畫出的主色不是墨色），要求逐字等於基準的情境變多，也是變嚴。
  - **AC-12**：前提多了「實際畫出的主色就是墨色」，形式上變窄。但被排除的情況剛好由新版 AC-11 要求等於基準，兩條互補，沒有留下空隙。
  - 結論：沒有放寬。
- AC-46 引用 AC-11、AC-12、AC-16 的方式不變。
- **規格本身的缺口（屬 F-4）**：
  - Design I-12、第 5 節第 7 點、第 6 節「consumer 把品牌色直接設在 `--color-primary`」一列，都寫「不論寫在哪一層／一律加深」，沒有限定是文件層級。
  - AC-11 的條件只看 `<body>`，所以 `body > *` 上的品牌色落在 AC-11 之外；AC-12 的 `[59,55,52]` 也不適用（實測是 `[64,120,240]`）。
  - 換句話說，這個情況沒有任何 AC 明確規範，只有 I-12 的不變量與文件在描述它，而兩者都與實測不符。

## FIX

### F-4：品牌色寫在 `<body>` 的子元素上，預設 light 會把品牌色提亮（白字 3.83）；I-12 與文件卻寫「直接設 `--color-primary` 一律加深、與之前逐字相同」

- **位置**：
  - 機制：`src/styles/index.css` 的 `@container` 只查詢 `<body>`，而提亮式 `--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white)` 是在 `body > *` 上以該元素自己的 `--color-primary` 解析。
  - 文件：`MIGRATION.md` 第 195 行（第 17 列）、`DESIGN.md` 第 91 行，以及第 239 行、`MIGRATION.md` 第 220 行、`src/stories/docs/ThemeSystem.mdx` 第 227 行。
  - 規格：`01-design.md` I-12（第 71 行）、第 5 節第 7 點（第 244 行）、第 6 節（第 264 行）。
- **重現**：
  - 最小重現：consumer 在 `styles.css` 之後加上 `#root { --color-primary: #2563eb; }`。React 的 `#root`，或任何直接放在 `<body>` 下的 app 外層、主題包裝元素都會發生。
  - 結果：預設 light 下主要按鈕靜止時是 `[37,99,235]`，hover 變成 `[64,120,240]`，白字 3.83。`<body>` 的 `--primary` 是 `24 10% 13%`，`<body>` 畫出的主色也是墨色，所以三個條件都成立。
  - 同一份 CSS 在松煙基準的 hover 是 `[29,26,23]`，16.32。
  - 寫在更下層（不是 `body > *`）時，hover 是墨色提亮 `[59,55,52]`，基準是墨色加深，兩者不同，但對比沒有問題。
  - 證據 1，`r04-hover.mjs` 的 `css:cp-on-#root`：Chromium 四條路徑、WebKit 兩條路徑都相同。結果：`results/r04-hover-chromium.rows.json`、`r04-hover-webkit.rows.json`。
  - 證據 2，`r04-next-real.mjs` 的 `body > * { --color-primary: #2563eb }`：在真的 `next build` 上，候選版提亮 3.83，松煙為 16.32。結果：`results/r04-next-real.json`。
  - 指令：`node r04-hover.mjs --builds <work>/builds.json`；`node r04-next-real.mjs <a5e7f51 tgz> <work> cand`。
- **為什麼是 FIX**：
  - 這正是 revision 5 要消除的症狀：品牌色看得到，hover 卻悄悄提亮到 3.8:1，而且數字與 F-3 完全相同。
  - revision 5 的文件第一次告訴 consumer「直接設 `--color-primary` 也可以」。MIGRATION 第 17 列與 DESIGN 第 91 行沒有限定位置，Design I-12 與第 6 節還寫了「不論寫在哪一層」。實測推翻了這些說法。
  - 常駐測試也沒有守住這一點：突變 N6 存活。
- **建議（方向需要人裁決）**：
  - (a) **只改文件與規格**：把「直接設 `--color-primary`」限定為文件層級，也就是 `:root`／`html`、`@theme`、`@layer base`，或放在 `styles.css` 之前。另外寫明：寫在 `<body>` 以下的元素上不支援，填色會變，hover 不會跟著變；預設 light 下，`body > *` 上的品牌色會被提亮。I-12 與第 6 節要同步改，並補一個常駐測試，把這個已知行為鎖住。
  - (b) **改機制**：讓 `body > *` 的提亮不要依賴該元素自己的 `--color-primary`。注意突變 N6（改用 `hsl(var(--primary))`）會讓 `#root { --primary: 品牌 }` 變成「填色是墨色、hover 卻是提亮的品牌色」，不能直接採用。任何方案都要重跑 `r04-hover.mjs` 的 `css:*` 列。
  - 不論選哪一個，都要讓 MIGRATION、DESIGN、`ThemeSystem.mdx` 與 Design I-12 一致，並重新產生 llms。

## 全閘門（在 `a5e7f51`）

| 指令                                                        | 結果                                                                                |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                               | 通過                                                                                |
| `pnpm test`                                                 | 104 個檔、1,559 個測試通過                                                          |
| `vitest --project keyboard-browser --project style-browser` | 23 個檔、597 個測試通過（round-03 是 587，revision 5 淨增 10 個）                   |
| `pnpm format:check`                                         | 產品檔通過；只有本輪新增的驗證檔需要格式化，已執行 `prettier --write`，之後重跑通過 |
| `pnpm build`                                                | 通過，工作樹乾淨                                                                    |
| `pnpm vitest run --project unit src/api-surface.test.ts`    | 12 個測試通過                                                                       |
| `pnpm size`                                                 | 965 B／1.29 kB／3.01 kB（不變）                                                     |
| `pnpm verify:treeshake`                                     | PASS：10,844／11,552／66,551／13,483（不變）                                        |
| `pnpm verify-changesets`                                    | 通過（3 個警告、0 個失敗，與上一輪相同）                                            |
| `pnpm changeset status --since=origin/main`                 | `@arkite-ui/core` minor                                                             |
| `npm pack --dry-run`                                        | 405 個檔，不含 `changes/`                                                           |
| `check-changes changes/`                                    | 錯誤 0                                                                              |

## 觀察（不擋 SHIP）

- **O-13（延續）／N4、N5**：探針的 `<color>` 註冊與 `inherits` 只有原始碼測試守著。行為影響已在建置產物上量過：只影響墨色的同色異寫，而且是安全方向。我認為不必再補常駐測試。
- **O-16（重看）**：品牌色寫在 `<body>` 上時，hover 是墨色加深，與基準相同。新的主色探針讓這個情況明確不會提亮，等於 revision 5 已處理，可以結案。
- **O-17**：在 Chromium 與 WebKit 上，consumer 寫的 `--color-primary: #24201e`，以及經壓縮器改寫成 `#24201e` 的 `hsl(24 10% 13%)`，結果不同：Chromium 加深，WebKit 提亮成墨色提亮，11.26。兩者都安全，也都符合 AC 的字面（「實際畫出的主色」依引擎的精度而定）。
- `gate-B` 證據頁 `04-verify/evidence-r02/index.html` 是 O-2／O-3 的 focus 證據，裡面沒有 hover 畫面。自 `ff703aa` 以來產品碼只改了 hover 條件，這頁仍然具代表性。
- builder 的 `03-build.md` 把 `#24201d` 稱為「墨色本身的 sRGB」，但 `hsl(24 10% 13%)` 四捨五入後最接近的 hex 是 `#24201e`。這不影響測試的結論：兩者都被當成品牌色，在 Chromium 都加深。
- round-02 的 O-11、O-12 不變；O-1、O-5 依閘門 B 延到 #18、#19。

## 未驗證範圍

1. MR pipeline、React 19 矩陣、`types:mixed-major`：分支還沒 push（AC-42）。
2. **Firefox**：本機沒有 Firefox，沒有實測。依規格推論：style query 的值應在 container 上計算，含 `var()` 替換與註冊語法的比較。
   - 若 Firefox 151 不在查詢值裡替換 `var()`，或不以 `<color>` 比較，條件二、三會不成立，預設 light 不提亮，回到基準的加深。這是安全的失敗方向，但文件寫的「Firefox 151 提亮」就不成立。
   - 不會因此讓品牌色被提亮：條件一還要求 `--primary` 恰為墨色字串。
3. **Safari 18**：只用 Playwright WebKit 26.0（revision 2359）實測過：`var()` 以 container 解析、`<color>` 比較都正常，品牌色、preset、dark 都逐字等於基準。Safari 18.x 沒有實測，推論的失敗方向同第 2 點。
4. 真的 `next build` 只跑了 light 與 dark 共 6 種 `globals.css`、12 列，以及 smoke app 的那一顆按鈕；完整矩陣是在 Next 等價路徑上跑的。
5. AC-33 靜態擷取、focus 與 signals 掃描沒有重跑（理由見開頭）；截圖的人工目視留給閘門 B。

## 需要人裁決

1. F-4 的修正方向：(a) 只改文件與規格，限定為文件層級，寫明 `<body>` 子元素不支援，並加常駐測試鎖定；或 (b) 改機制。選 (a) 的話，下一輪只需驗文件、規格與新測試，加上 `r04-hover.mjs` 的 `css:*` 列。
