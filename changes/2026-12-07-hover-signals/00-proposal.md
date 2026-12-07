# 00 Proposal：Hover 訊號

revision: 2

- 來源：GitHub issue #20、#13、#9、#17（`foson-co/arkite-ui`）；#20 是 0.24.0 閘門 B 裁決「0.24.0 之後優先處理」的已知限制 F-4。
- 套件：`@arkite-ui/core`，分支 `feat/a11y-0.25`，base `main` `1b6b106`（0.24.0）。
- 分級：Full path（公開視覺契約、公開型別、`createTheme()` 輸出、consumer 需重新產生主題檔）。
- 相依：`2026-12-04-interaction-signals`（hover 機制的現行實作與其 AC-11 到 AC-18、AC-34）、`2026-12-04-default-theme-soot`（松煙預設主題、AC-19 `createTheme()` 穩定承諾）。
- 數字的算法：對比與亮度比用 `src/theme/contrast.ts` 同一套 WCAG 2.1 公式；`color-mix(in oklab, …)` 依 `mixLuminance()` 重算；瀏覽器量測用 Playwright 1.58.2 的 Chromium 145.0.7632.6 與快取中的 WebKit（回報 26.0，Playwright 自建 trunk，不等於出貨的 Safari）。量測方法與原始數字在附錄 A。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                        | 受影響下游                                                  |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1        | 2026-12-07 | 初版                                                                                                                                                                                                                                                                                                                                                                        | —                                                           |
| 2        | 2026-12-07 | **閘門 A 通過（Wilson）**：D1–D16 採建議值（D1 = B，#20 完整修），唯一改動是 #9 由 G1 改為 **G3**：`gradient` variant 標為 deprecated，0.25.0 起外觀與行為等同 `primary`，dev mode 印一次棄用警告，1.0 移除；consumer 替換另行授權。改寫 D12、D13、#9 三欄表、AC-25 到 AC-28、AC-30 (f)、AC-32 (e)、坑 11（不適用）、新增坑 13；第 2.4、6、7 節與附錄 A.4 對應調整；Q2 已答 | Design I-9、第 6 節、8.1、8.2、8.5、9.1；Plan S4、readiness |

## 1. 需求理解

### 使用情境

1. **#20 子樹品牌色。** 一個 app 在 `#root`（或某個區塊）設 `--color-primary: #2563eb`，其餘沿用預設主題。0.24.0 下，這個子樹裡主要按鈕的 hover 是品牌藍「提亮 12%」，白字只剩 3.83:1；同樣的設定在 0.23.x 是墨色的 hover。多租戶後台（不同租戶區塊用不同品牌色）、嵌入式 widget、Storybook 的主題切換都會這樣寫。
2. **#17 `createTheme()` 品牌主題的 dark mode。** ark-crm（`#2563eb`）與 mutant-go（`#4263EB`）用 `createTheme()` 產生主題。dark mode 下主色變亮、前景改成黑字，hover 往黑混 12% 讓黑字對比掉到 4.04 與 4.41。8192 個主色裡 1187 個低於 4.5:1。
3. **#13 次要按鈕。** `secondary` 按鈕的 hover 是 `bg-secondary/80`，在白底上與常態幾乎沒有差別（亮度比 1.01 到 1.08）；`outline`／`ghost` 的 hover 是 `bg-secondary`，在 light 主題對頁面只有 1.06 到 1.16。使用者移上去看不出它是可點的。
4. **#9 gradient。** `Button`／`CopyButton` 的 `gradient` variant 寫死紫色 `#635bff → #7b73ff`，不跟主題；hover 用 `opacity-90`，白字由 4.70 掉到 3.97（較亮的一端 3.66 → 3.17，常態就未達 AA）。

### 為什麼有價值

Arkite 的付費 consumer 都是後台產品，按鈕是最常被操作的元件。hover 是「這裡可以點」的主要訊號；hover 讓文字掉到 AA 以下，是 0.24.0 才修過的 #27 同類問題，客戶的無障礙稽核會直接點名。#17 影響的正是兩個實際上線的品牌（ark-crm、mutant-go）的 dark mode。#20 讓「品牌色只能設在 `:root`」這個限制解除，多租戶後台可以分區換色而不踩到 AA。

### 期望結果

- 任何主色（預設、preset、`createTheme()`、子樹品牌色）下，主要按鈕 hover 的文字對比 ≥ 4.5:1。
- 子樹自己的 `--color-primary` 得到由該色算出的 hover。
- 三種次要按鈕的 hover 在五個 preset 的 light 與 dark 都看得出來。
- `gradient` variant 標為棄用，外觀與行為等同 `primary`（含 hover 與對比保證），不再寫死紫色、hover 不降低對比。

### 明確不在本 change（non-goals）

- **子樹只設 `--primary`（HSL 三個值）不會換色**：`@theme` 的 `--color-primary: hsl(var(--primary))` 在 `:root` 解析後才繼承（松煙 round-01 O-1，既有限制），所以子樹只改 `--primary` 時填色本身就不變。本 change 讓 hover 跟著「實際畫出的填色」走，不處理 O-1。#20 的「（or `--primary`）」在這個前提下的意思是：子樹同時設 `--primary` 與 `--color-primary: hsl(var(--primary))` 時會跟著走（AC-01 的情境之一）。
- 選單、清單、Combobox 選項、`PageHeader`、`TenantSwitcher` 等其他 `hover:bg-secondary` 的樣式（屬 B change #10 的鍵盤高亮議題）。
- `--color-destructive-hover`、`link` variant、focus 外框（B change）。
- `gradient-primary`、`gradient-accent`、`gradient-mesh` 三個公開 utility：不改、**不標棄用**，文件標為品牌固定的裝飾 utility（D13 的理由：ark-harvest 的 `web/src/App.tsx` 直接用 `gradient-mesh`；CSS utility 沒有發 dev 警告的管道；它們不搭配文字使用，元件庫不對它們做對比承諾；0.25.0 起元件庫自己不再使用它們）。
- consumer 把 `variant="gradient"` 替換成預設按鈕（ark-crm 16 檔 22 處、ark-harvest 1 處展示）：屬對外動作，發版後另行授權，不在本 change 實作範圍。
- 主色接近純黑時「加深後看不出 hover」的回饋問題（例如 `#000` 的亮度比 1.00）；#17 只處理對比。
- Shadow DOM 內的 hover 重算（與 0.24.0 相同：shadow tree 內沿用 host 的值）。
- 已棄用的 JS Tailwind preset（`@arkite-ui/core/tailwind`）沒有 `primary-hover` 系列 token，本 change 也不補（D change／後續）。

## 2. 現況與落差

### 2.1 現行實作

| 項目                  | 位置                                                                                                                                                                                                           | 現況                                                                                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 主要按鈕 hover token  | `src/styles/index.css` `@theme` 的 `--color-primary-hover`                                                                                                                                                     | `color-mix(in oklab, var(--color-primary) 88%, black)`，宣告在 `:root, :host`，`var()` 在 `:root` 就代換完再繼承                                                            |
| 預設主題 light 的例外 | `src/styles/index.css` `@layer base` 的 `@container style(--primary: 24 10% 13%) and style(--arkite-primary-probe: hsl(var(--primary))) and style(--arkite-primary-hover-probe: …black))`，覆寫寫在 `body > *` | 條件只在 `<body>` 評估；覆寫值 `color-mix(in oklab, var(--color-primary) 88%, white)` 在 `body > *` 上用**該元素自己的** `--color-primary` 代換                             |
| TS 複本               | `src/theme/contrast.ts` `HOVER_MIX`、`primaryHoverLightens()`、`hoverLuminance()`、`mixLuminance()`                                                                                                            | 「主色恰為松煙 light 值 → 往白，其餘往黑」                                                                                                                                  |
| 主題產生              | `src/theme/create-theme.ts` `createTheme()`                                                                                                                                                                    | 以 `violetTheme` 為底，只換 `primary`、`primary-foreground`（`pickForeground()`，只看常態色）、`accent`、`accent-foreground`、`ring`、`radius`；dark 主色是 light 的明度 +8 |
| 主題套用              | `src/theme/apply-theme.ts` `applyTheme()`／`applyDarkTheme()`／`themeToCSS()`；`src/theme/theme-file.ts` `themeFileToCSS()`                                                                                    | 只寫 `ThemeTokens` 有的 key；`applyTokens()` 只 `setProperty`，不移除舊值                                                                                                   |
| 型別                  | `src/theme/presets.ts` `ThemeTokens`                                                                                                                                                                           | 36 個必填 key，全是 HSL 三值字串（`radius` 除外）                                                                                                                           |
| 穩定承諾              | `src/theme/create-theme.test.ts`「createTheme is stable … (vs v0.23.1)」、`src/theme/__fixtures__/create-theme-0.23.1.ts`（凍結）                                                                              | 任意合法輸入的輸出與 0.23.1 深度相等，`themeFileToCSS()` 逐字相等（松煙 AC-19）                                                                                             |
| 次要按鈕              | `src/components/button/Button.tsx` `variantStyles`；`src/components/copy-button/CopyButton.tsx` `buttonVariantStyles`（複本）                                                                                  | `secondary: hover:bg-secondary/80`；`outline`、`ghost`：`hover:bg-secondary hover:text-secondary-foreground`                                                                |
| gradient              | 同上兩檔的 `gradient: 'gradient-primary text-white hover:opacity-90 shadow-sm'`；`src/styles/index.css` `@utility gradient-primary`                                                                            | `linear-gradient(135deg, #635bff 0%, #7b73ff 100%)`                                                                                                                         |
| 已知限制的常駐測試    | `src/theme/primary-hover.style.test.tsx` `describe('known limitation (F-4) …')`                                                                                                                                | 斷言 `#root { --color-primary: #2563eb }` 的 hover 是品牌色提亮、白字 < 4.5                                                                                                 |
| 行為基準              | `src/theme/interaction-baseline.style.test.tsx` + `__fixtures__/interaction-baseline.json`                                                                                                                     | 凍結五個 preset 與 `#2563eb`、`#4263EB` 品牌主題 light／dark 的主要按鈕 hover                                                                                               |
| 文件                  | `DESIGN.md`（Core token 表、Contrast、Interaction signals → Hover、Theming）、`src/stories/docs/ThemeSystem.mdx`、`MIGRATION.md` v0.23.x → v0.24.0                                                             | 寫明品牌色只支援 `:root`／`html`；`<body>` 上的 hover 覆寫在預設 light 會被蓋掉                                                                                             |

### 2.2 四個 issue 的落差

**#20。** 條件只在 `<body>` 評估，看不到子元素上的品牌色；覆寫又在 `body > *` 用該元素自己的主色算提亮。所以 `#root` 的品牌色被提亮（3.83:1）。更深一層的品牌色（例如 `.section`）則會繼承 `#root` 上「已經代換成墨色」的提亮值，hover 是墨色、與藍色填色不相干。**非預設主題也一樣**：`--color-primary-hover` 在 `:root` 就代換完，子樹品牌色的 hover 一律是 `:root` 主色的加深，從來不跟子樹的色。

**#17。** `pickForeground()` 只保證前景對**常態色** ≥ 4.58；hover 往黑混後，黑字的對比下降。1187／8192 主色低於 4.5:1（最低 3.44，`#854` dark）。這些主色兩種前景都不行：黑字對加深色不到 4.5，白字對常態色本來就不到 4.5（黑字被選中就代表白字較差），所以「換前景」無解，只能改 hover 方向（附錄 A.2）。

**#13。** `secondary/80` 是把 `secondary` 以 80% 不透明疊在底色上，白底上是**往白**變淡，與常態的亮度比 1.012 到 1.080。`outline`／`ghost` 的 hover 底色 `secondary` 對頁面在五個 light preset 只有 1.06 到 1.16（附錄 A.3）。

**#9。** 寫死的 `#7b73ff` 白字 3.66，常態就不到 AA；`opacity-90` 讓 hover 再往底色淡。

### 2.3 naive 假設會踩的坑

**坑 1：「把 `body > *` 改成 `*` 就好」。** 覆寫值在每個元素用自己的 `--color-primary` 代換，可以讓 hover 跟子樹走；但無條件的 `*` 規則會蓋掉 consumer 寫在 `:root` 的 `--color-primary-hover`（前一 change AC-16），也會讓「提亮」套到子樹品牌色上（就是 #20 本身）。需要「看父元素的狀態決定自己」的條件，見 Design 第 3 節。

**坑 2：style query 看的是父元素，不是自己。** 沒有容器名稱的 `@container style(...)` 以最近的祖先為容器（所有元素都是 style container），也就是父元素。所以「設品牌色的那個元素自己」的 hover 方向是由它的父元素決定的。spike 證實：品牌色設在 `#root` 時，`#root` 的**後代**正確；若品牌色設在按鈕本身（例如 `<Button style={{'--color-primary': …}}>`），該按鈕的方向仍取自父元素，預設 light 下會是品牌色提亮。這是本方案剩下的限制（AC-09，以常駐測試鎖定，文件要求把品牌色設在外層元素）。

**坑 3：「子樹只設 `--primary` 也該換 hover」。** 子樹只設 `--primary` 時填色不變（O-1）。hover 若跟著 `--primary` 走，就會出現墨色填色配藍色 hover。本 change 的不變量是「hover 由實際畫出的填色算出」（Design I-1）。

**坑 4：用 `--primary` 字面判斷「是不是墨色」在逐元素版本會讓巢狀 `.dark` 退化。** 0.24.0 的條件同時看 `--primary: 24 10% 13%` 與畫出的主色。逐元素評估時，巢狀 `.dark` 元素的 `--primary` 是 dark 值、填色仍是墨色（O-1），其後代會改成加深（亮度比 1.07）。改用私有參考值 `--arkite-ink` 比對畫出的主色，巢狀 `.dark` 維持 0.24.0 的提亮（D3；spike 已驗證，附錄 A.1）。字面的 `hsl(24 10% 13%)` 不能直接寫進查詢：Tailwind optimize 與 lightningcss 會改寫成 `#24201e`（前一 change 附錄 A.5）。

**坑 5：逐元素重算有效能成本。** 每個元素都要評估 container style query。spike 在 20,000 個元素的頁面切換 `.dark`，整頁 restyle 中位數由約 9 ms（無機制）／10 ms（0.24.0 機制）變成 26 到 46 ms（約 2.9 到 5.2 倍）。只加探針不加查詢時是 10 ms，成本在查詢本身（附錄 A.1）。需要預算（D2）與退路（D1 的方案 A）。

**坑 6：「#17 換一個前景就好」。** 見 2.2，1187 個主色兩種前景都不行。

**坑 7：「讓主題帶一個 hover 方向變數」會重演前一 change 的坑 4。** 只寫 `ThemeTokens` 既有 key 的路徑（舊版產生並提交的 `arkite-theme.css`、consumer 手寫的 `:root { --primary: … }`、`applyTheme(violetTheme)`）不會帶新變數。所以新變數的**預設值必須是現行的「往黑」**，只有 `createTheme()` 判定需要時才寫「往白」；不可以讓樣式表預設往白（violet 白字會掉到 4.03）。

**坑 8：`applyTheme()` 不移除舊值。** 執行期切換主題（`applyTheme(createTheme('#2563eb'))` dark → `applyDarkTheme(violetTheme)`）時，若新主題沒有 `primary-hover-mix`，舊的「往白」會殘留在 `<html>` 的 inline style，violet 被提亮到 3.72:1。`applyTokens()` 必須在主題沒有該 key 時移除它（D7、AC-17）。同理 `themeToCSS()` 只要任一模式有 key，兩個區塊都要寫（否則 `:root` 的往白會漏進 dark：`.dark` 與 `:root` 是同一個 `<html>` 元素）。

**坑 9：`createTheme()` 的穩定承諾。** 松煙 AC-19 與凍結的 `create-theme-0.23.1.ts` 要求「任意輸入、輸出與 0.23.1 深度相等」。#17 必然打破這個承諾（至少多一個 key）。D8 收窄為「不需要提亮的輸入維持深度相等；需要的只多一個 key、其他 key 不變」。1095／4096 個輸入（26.7%）受影響（附錄 A.2）。

**坑 10：`interaction-baseline.json` 凍結了 `#2563eb`、`#4263EB` 的 dark hover。** #17 會故意改變這兩筆，基準測試要把它們列為刻意的差異，不可重產 fixture（該檔的註解禁止在 change 分支上重產）。

**坑 11：gradient 的中間點。**（rev 2：G3 不再有漸層，本坑不適用，保留紀錄）漸層的端點都達標不代表中間每一點都達標。只有兩端是同一色往黑（或往白）混時，oklab 內插的每個 channel 單調變化，亮度才在兩端之間。

**坑 12：`CopyButton` 有一份 `Button` 樣式的複本。** `src/components/copy-button/CopyButton.tsx` 的 `buttonVariantStyles` 不是 import 來的，改 `Button` 時要一起改（AC-24、AC-28）。

**坑 13（rev 2）：棄用 union 成員的驗證位置。** 元件庫已有前例：`src/components/alert/Alert.tsx` 在 `AlertVariant` 的 `'error'` 成員前寫 `/** @deprecated … */`，元件內呼叫 `src/utils/deprecate.ts` 的 `warnDeprecated()`（production 不印、同一 key 只印一次，測試用 `__resetWarnings()` 重置）。`api-report.txt` 不展開 union（只有 `type ButtonVariant = ButtonVariant`），所以「型別仍含 `'gradient'` 且帶 `@deprecated`」要在建置後的 `dist/index.d.ts` 驗證（現況第 62 行 `type ButtonVariant = … | 'gradient' | …`；Alert 的 `@deprecated` 註解在 `dist/index.d.ts` 有保留）。`CopyButton` 的 `variant` 型別就是 `ButtonVariant`，一起帶到棄用標記，警告要另外在 `CopyButton` 呼叫。

### 2.4 Consumer 影響面

| Consumer 寫法                                                                      | 本 change 之後                                                                                                                                 |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 只引入 `styles.css`（預設主題）                                                    | primary hover 不變；`secondary`／`outline`／`ghost` hover 變明顯；`variant="gradient"` 外觀改為與 `primary` 相同（墨色）並在 dev mode 警告一次 |
| 品牌色在 `:root`／`html`（`--primary`、`createTheme()`、直接設 `--color-primary`） | primary hover 不變，除了 `createTheme()` 的 1095 個受影響輸入在需要的模式改為提亮（ark-crm、mutant-go 的 dark）                                |
| 以 `arkite-ui theme apply` 產生並提交的 `arkite-theme.css`                         | **要重跑 `theme apply`** 才拿得到 #17 的修正；不重跑時維持現狀（往黑），不會更糟                                                               |
| 品牌色在 `<body>` 以下的元素                                                       | 後代的 hover 改為該色加深（#20）；預設 light 的 `#2563eb` 由 3.83 變 6.44                                                                      |
| 在 `<body>` 上覆寫 `--color-primary-hover`                                         | 預設 light 下由「被蓋掉」改為**勝出**（D4）                                                                                                    |
| 自己用 `gradient-primary`／`gradient-accent`／`gradient-mesh` utility              | 不變（不標棄用）                                                                                                                               |
| 使用 `variant="gradient"`（任何主題）                                              | 外觀與行為等同 `primary`；dev mode 主控台警告一次；1.0 移除前改用預設 variant（省略 `variant` 或 `variant="primary"`）                         |
| 自己用 `bg-secondary/80` 當 hover                                                  | 不變（只改元件）                                                                                                                               |

## 3. 範圍決策（閘門 A 要拍板的）

| #   | 決策點                                                                                                                                                                                                                                           | 建議                                                                                                                                                                                                                                                                                                                                                                            | 理由                                                                                                                                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | #20 的做法：**B 逐元素重算**（每個元素依父元素的狀態，由自己的 `--color-primary` 重算 hover）／**A 只修 AA**（`body > *` 的提亮改用 `<body>` 的墨色計算，子樹品牌色得到墨色提亮的 hover，11.10:1，但顏色與填色不符）／**C 維持不支援，只改文件** | **B**；若 S0 量測超出 D2 預算，**預先同意退回 A**，不再回閘門 A                                                                                                                                                                                                                                                                                                                 | B 才符合 #20 的 Expected，spike 已在 Chromium 與 WebKit 驗證 11 個情境正確（附錄 A.1）。A 零效能成本、修掉 AA 但不解決「hover 跟子樹走」。C 留著 AA 失敗                                          |
| D2  | B 的效能預算                                                                                                                                                                                                                                     | 20,000 個元素的 fixture、Chromium，切換 `<html>` 的 `dark` class 的整頁 restyle 中位數（21 次取中位數、3 輪再取中位數）**≤ 同一輪無 hover 機制頁面的 6 倍**                                                                                                                                                                                                                     | spike 2.9 到 5.2 倍；實際後台頁面多在 2,000 到 5,000 個元素，增加約 3 到 8 ms。只在整頁 restyle 時付出，指標 hover 單一元素不受影響                                                               |
| D3  | 判斷「畫出的是墨色」的方式                                                                                                                                                                                                                       | 私有參考值 `--arkite-ink: 24 10% 13%`（`:root`），查詢比對 `hsl(var(--arkite-ink))`；不再看 `--primary` 字面                                                                                                                                                                                                                                                                    | 逐元素評估時保留 0.24.0 的巢狀 `.dark`、`applyTheme(violet, 子容器)` 行為（坑 4）。`hsl(var(...))` 不會被建置工具改寫；S0 要在五條建置路徑確認 `--arkite-ink` 的值不被改寫                        |
| D4  | `<body>` 上的 `--color-primary-hover` 覆寫                                                                                                                                                                                                       | 接受改為勝出（B 的自然結果），更新文件                                                                                                                                                                                                                                                                                                                                          | 與 `:root`、`#root` 的覆寫一致，移除一個文件化的陷阱                                                                                                                                              |
| D5  | #17 的做法                                                                                                                                                                                                                                       | 新增**選用**主題 token `primary-hover-mix`（HSL 三值，hover 混入的顏色；樣式表預設 `0 0% 0%`）。`--color-primary-hover` 改為 `color-mix(in oklab, var(--color-primary) 88%, hsl(var(--primary-hover-mix, 0 0% 0%)))`                                                                                                                                                            | 換前景無解（坑 6）；方向必須由知道前景的地方（`createTheme()`）決定。HSL 三值與其他 token 格式一致，`var()` 的 fallback 讓沒有這個 key 的主題維持往黑（坑 7）。不依賴 style query，所有瀏覽器生效 |
| D6  | 方向規則                                                                                                                                                                                                                                         | 每個模式：先試往黑；`primary-foreground` 對往黑的 hover < 4.5 時改往白                                                                                                                                                                                                                                                                                                          | 只改壞掉的 1187 個模式；往白後最低 5.68:1、亮度比最低 1.162（附錄 A.2）。「黑字一律往白」會讓淺色品牌（L 接近 1）的 hover 看不出來                                                                |
| D7  | key 的輸出與移除                                                                                                                                                                                                                                 | `createTheme()` 只在至少一個模式需要往白時輸出，**兩個模式都帶**（不需要的模式值 `0 0% 0%`）；`applyTheme()`／`applyDarkTheme()` 在主題沒有該 key 時從目標元素移除 `--primary-hover-mix`；`themeToCSS()` 照主題的 key 原樣輸出                                                                                                                                                  | 坑 8。presets 不帶 key                                                                                                                                                                            |
| D8  | 松煙 AC-19（`createTheme()` 與 0.23.1 深度相等）收窄                                                                                                                                                                                             | 改為：D6 判定不需要往白的輸入（3001／4096）維持深度相等、`themeFileToCSS()` 逐字相等；其餘輸入只多出 `primary-hover-mix`，其他 key 全部相等                                                                                                                                                                                                                                     | 坑 9。這是跨 change 的契約變更，需 Wilson 同意                                                                                                                                                    |
| D9  | #13 的做法                                                                                                                                                                                                                                       | 新 token `--color-secondary-hover: color-mix(in oklab, var(--color-secondary) 90%, var(--color-foreground))`；`secondary` 的 hover 用它；`outline`、`ghost` 的 hover 底色也改用它（文字仍是 `secondary-foreground`）                                                                                                                                                            | 「往前景色混」在 light 是加深、在 dark 是提亮，一條公式兩種模式都對。10% 時三種 variant 都過門檻、`secondary-foreground` 最低 4.77（forest light）；15% 會讓 forest light 掉到 4.28（附錄 A.3）   |
| D10 | #13 的門檻                                                                                                                                                                                                                                       | `secondary`：hover 對常態亮度比 ≥ 1.2；`outline`／`ghost`：hover 底色對 `background` 與 `card` 都 ≥ 1.3；`secondary-foreground` 對 hover 底色 ≥ 4.5                                                                                                                                                                                                                             | 前一 change 以 1.3 作為預設 light primary hover 的門檻；`secondary` 是由淺灰到稍深的灰，1.2 已明顯（現況 1.01 到 1.08）。實測最低 1.220／1.31                                                     |
| D11 | #13 的範圍                                                                                                                                                                                                                                       | 只改 `Button`、`CopyButton` 的 `secondary`、`outline`、`ghost`                                                                                                                                                                                                                                                                                                                  | 其他 `hover:bg-secondary` 是選單與清單的高亮，屬 B change #10                                                                                                                                     |
| D12 | #9 的方向：G1 跟主題走的漸層／G2 保留紫色、加深色標／**G3 標 deprecated**                                                                                                                                                                        | **G3**（閘門 A 裁決，rev 2；原建議 G1）                                                                                                                                                                                                                                                                                                                                         | 寫死紫色與松煙設計相衝突；G3 直接等同 `primary`，自動繼承本 change 的 primary hover 與 AC-13 的對比保證，不必維護第二套漸層樣式；consumer 用量可控（ark-crm 22 處、ark-harvest 1 處）             |
| D13 | G3 的內容                                                                                                                                                                                                                                        | `variant="gradient"` 的 class 與 `primary` 逐字相同；`ButtonVariant` 的 `'gradient'` 成員保留並加 `@deprecated`（說明改用 `primary`、1.0 移除）；`Button` 與 `CopyButton` 在 `variant === 'gradient'` 時以 `warnDeprecated()` 印一次警告（production 不印）；`gradient-primary`、`gradient-accent`、`gradient-mesh` 三個 utility 不改、不標棄用，文件標為品牌固定的裝飾 utility | 沿用 Alert `'error'` 的棄用前例（坑 13）。utility 不棄用的理由見 non-goals：有 consumer 直接使用、CSS 無警告管道、無文字對比承諾                                                                  |
| D14 | 前一 change 的 AC 被取代的部分                                                                                                                                                                                                                   | 同意：interaction-signals AC-11／AC-12 的 rev 5 範圍註記（`<body>` 子元素不在範圍）由本 change AC-01 到 AC-03 取代；AC-13 的範圍由本 change AC-13 擴大；AC-16 中「`<body>` 上的覆寫被蓋掉」由 AC-07 取代；AC-17 的「`@theme` 宣告與松煙基準逐字相同」由 AC-08 取代；AC-18 由 AC-16 取代；AC-34 中 `#2563eb`／`#4263EB` 的 dark 不再逐字相同（AC-18）                            | 都是為了修 #17、#20 必須動到的地方                                                                                                                                                                |
| D15 | 版本                                                                                                                                                                                                                                             | 0.25.0（minor），與 B、C、D 同批                                                                                                                                                                                                                                                                                                                                                | 新增 token 與選用型別 key、可見的樣式改變                                                                                                                                                         |
| D16 | 已知限制的處理                                                                                                                                                                                                                                   | 「品牌色設在繪製 hover 的元素自己身上」以常駐測試鎖定並寫進文件（AC-09）；F-4 的常駐測試翻轉為正確行為（AC-31）                                                                                                                                                                                                                                                                 | 坑 2；常駐測試確保之後有人修掉時是刻意的                                                                                                                                                          |

## 4. 驗收條件

### 用語

- **墨色**：松煙 light 的主色 `hsl(24 10% 13%)`，8-bit `rgb(36, 32, 30)`。
- **加深（C, m）**：`color-mix(in oklab, C 88%, m)`，m 為 `hsl(var(--primary-hover-mix, 0 0% 0%))` 在該處的值，沒有設定時是黑；**提亮（C）**：`color-mix(in oklab, C 88%, white)`。
- **相同**：computed 字串逐字相同；註明「±1」者為 8-bit sRGB 每個 channel 相差 ≤ 1。
- **四個量測位置**：`<body>` 的直接子元素、深層後代、巢狀容器內、模擬 portal 的 `<body>` 直接子元素（沿用前一 change 的 harness `src/theme/primary-hover.style.test.tsx`）。
- **支援 style query 的瀏覽器**：本 change 的瀏覽器測試在 Playwright 的 Chromium 與 WebKit 都要跑；Firefox 未實測（與 0.24.0 相同，寫入第 6 節）。
- **0.24.0 基準**：以 tag `v0.24.0` 的 `src/styles/index.css` 在同一 harness 量到的值。

### 各 issue 的三欄對照（Bug 類）

| Issue | 現行行為                                                                                                                                             | 預期行為                                                                             | 不得改變的行為（回歸測試）                                                                                        |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| #20   | 預設 light 下 `#root` 品牌色的 hover 是品牌色提亮（`#2563eb` 3.83:1）；更深的子樹品牌色、以及非預設主題下的子樹品牌色，hover 是 `:root` 主色的 hover | 子樹品牌色的後代，hover 是該色加深；白字 ≥ 4.5                                       | 不設子樹品牌色的所有 0.24.0 情境（AC-05、AC-06）；`:root` 覆寫勝出（AC-07）；不支援 style query 時的退回（AC-08） |
| #17   | `createTheme()` 1187／8192 個模式的 hover 文字 < 4.5（最低 3.44）                                                                                    | 所有模式 ≥ 4.5                                                                       | 不需要往白的輸入與 0.23.1 深度相等（AC-14）；preset 的 hover 與 0.24.0 相同（AC-18）                              |
| #13   | `secondary` hover 亮度比 1.01–1.08；`outline`／`ghost` 對頁面 1.06–1.40                                                                              | 達 D10 門檻                                                                          | 三種 variant 的常態樣式、其他元件的 `hover:bg-secondary`（AC-24）                                                 |
| #9    | 寫死紫色；常態較亮端 3.66、hover 3.97／3.17                                                                                                          | `gradient` 標為棄用，外觀與行為等同 `primary`（hover 對比 ≥ 4.5）；dev mode 警告一次 | 三個 gradient utility 逐字不變（AC-27）；`ButtonVariant` 仍接受 `'gradient'`，既有程式碼可編譯（AC-28）           |

### A. 子樹品牌色的 primary hover（#20）

- **AC-01** `[property]` WHEN 預設主題 light，consumer 在 `<body>` 的某個後代元素 E 上設定 `--color-primary: C`（C 至少涵蓋 `#2563eb`、`#10b981`、`#635bff`、`#dc2626`；寫法涵蓋 `#root { … }`、更深的 `.section { … }`，以及 `.scope { --primary: 221 83% 53%; --color-primary: hsl(var(--primary)); }`）WHILE 瀏覽器支援自訂屬性的 style query THE SYSTEM SHALL 使 E 的每一個後代（不含 E 自己）上 `bg-primary-hover` 的 computed 值與 `加深(C, 黑)` 在同一頁解析出的值相同，且把真指標移到 E 內的 `primary` `Button` 上時 computed `background-color` 相同；`#2563eb` 時 `primary-foreground` 對 hover 色 ≥ 4.5（預期 6.44）。
- **AC-02** `[property]` WHEN 主題是 default dark、`applyTheme()` 套用的 violet／neutral／ocean／forest（light 與 dark）、`violet.css`（light 與 dark）、`applyTheme(createTheme({ primary: '#4263EB' }))` 的 light，且 consumer 在 `<body>` 的後代 E 上設 `--color-primary: #10b981` WHILE 瀏覽器支援自訂屬性的 style query THE SYSTEM SHALL 使 E 的每一個後代上 `bg-primary-hover` 的 computed 值等於 `加深(#10b981, m)`，m 為該主題在 E 處的 `--primary-hover-mix`（沒有設定時為黑）。
- **AC-03** WHEN `:root` 設 `--color-primary: #2563eb`、`#root` 設 `#10b981`、`#root` 內的 `.section` 設 `#dc2626` THE SYSTEM SHALL 使三個範圍的後代各自得到自己顏色的加深，而 `#root` 之外的 `<body>` 子元素（portal 位置）得到 `#2563eb` 的加深。
- **AC-04** WHEN 預設主題 light，子樹 E 設 `--color-primary: hsl(24 10% 13%)`（寫在不經壓縮的 `<style>`）THE SYSTEM SHALL 使 E 的後代 hover 等於提亮（墨色），8-bit `[59, 55, 52]` ±1。
- **AC-05** `[property]` WHEN 情境是前一 change AC-11 列出的全部情境（預設 dark；`violet.css`、`applyTheme()`／`applyDarkTheme()`、`themeToCSS()`、`themeFileToCSS()` 套用 violet、neutral、ocean、forest 與 `createTheme({ primary })` 的 `#10b981`、`#635bff`，light 與 dark；上述主題下的巢狀 `.dark`；預設主題下品牌色直接設在 `:root`／`@theme`／`@layer base` 的 `:root`／`styles.css` 之前的檔案／`html` 的 `--color-primary`，不論是否同時設 `--primary`）且沒有子樹品牌色 THE SYSTEM SHALL 使四個量測位置的 `bg-primary-hover` 與主要按鈕 hover 的 computed `background-color` 與 0.24.0 基準相同。（`createTheme()` 的 `#2563eb`、`#4263EB` 由 AC-15、AC-18 規範。）
- **AC-06** WHEN 預設主題 light 且沒有子樹品牌色 THE SYSTEM SHALL 使四個量測位置的 `bg-primary-hover` 為提亮（墨色），8-bit `[59, 55, 52]` ±1，主要按鈕 hover 色對常態亮度比 ≥ 1.3、`primary-foreground` 對 hover ≥ 4.5；預設 light 下的巢狀 `.dark` 子樹、`applyTheme(violetTheme, 子容器)` 的子樹（填色仍是墨色）內同樣是提亮；`applyTheme(defaultTheme)` 寫在 `<html>` 時同樣成立。
- **AC-07** WHEN consumer 以不分層、在 `styles.css` 之後的規則覆寫 `--color-primary-hover`（值 `rgb(200, 30, 30)`）THE SYSTEM SHALL 依覆寫位置：寫在 `:root` 時全頁所有元素用 consumer 的值（含預設主題 light 與子樹品牌色之下）；寫在 `<body>` 時 `<body>` 的所有後代用 consumer 的值（**含預設主題 light，0.24.0 是被蓋掉**）；寫在 `#root` 時 `#root` 的子樹用 consumer 的值、`#root` 以外不受影響。前一 change AC-16 的唯一排除照舊：畫出的主色是墨色且覆寫值與元件庫預設加深式同色時，無法分辨，維持提亮。
- **AC-08** IF 瀏覽器不支援自訂屬性的 style query THEN THE SYSTEM SHALL 使每個元素的 `--color-primary-hover` 等於 `:root` 上解析出的 `加深(:root 的主色, m)`（子樹品牌色得到 `:root` 主色的 hover，與 0.24.0 退回行為相同）。以原始碼斷言：`src/styles/index.css` 中對 `--color-primary-hover` 的宣告，除 `@theme` 的那一處以外，都在 `@container style(...)` 區塊之內；原始碼不含 relative color 語法（`from`）與 `if(`。
- **AC-09**（已知限制，常駐測試鎖定）WHEN 預設主題 light，`--color-primary: #2563eb` 設在繪製 `bg-primary-hover` 的元素自己身上（例如 `primary` `Button` 的 inline style），而它的父元素畫出的是墨色 THE SYSTEM SHALL 使該元素的 hover 為 `#2563eb` 的提亮（hover 方向取自父元素）；`DESIGN.md` 的 Theming 一節寫明品牌色要設在外層元素、不要設在按鈕本身。
- **AC-10**（D2 預算）WHEN 在 Chromium 以 20,000 個後代元素的固定 fixture（Design 8.4）切換 `<html>` 的 `dark` class 21 次、量每次到強制 layout 為止的時間 THE SYSTEM SHALL 使含本 change 樣式表的中位數 ≤ 同一輪、移除 hover 機制區塊的樣式表的中位數 × 6（3 輪各自計算、取比值的中位數），並把三輪的原始數字記錄在 Verify。
- **AC-11** WHEN 以前一 change AC-46 的五條建置路徑（`@tailwindcss/vite` 加 Vite production build，`cssMinify` 為不壓縮、esbuild、lightningcss；`@tailwindcss/postcss` 4.3.x 加 Next 的 CSS 壓縮）建置引用本套件 `styles.css` 的 consumer app THE SYSTEM SHALL 在每一條路徑的產物上 AC-01、AC-04、AC-06、AC-07 成立，產物仍含 hover 機制的 `@container` 條件與 `@property` 規則，且 `--arkite-ink` 的值仍為 `24 10% 13%`（可有空白差異，不可被改成其他色碼）。
- **AC-12** WHEN 執行 AC-01 到 AC-09 的瀏覽器測試 THE SYSTEM SHALL 在 Playwright 的 Chromium 與 WebKit 兩個引擎都通過。

### B. `createTheme()` 的 hover 對比（#17）

- **AC-13** `[property]` WHEN 以任意三位 hex（4096 個，窮舉）與 `#2563eb`、`#4263EB`、`#10b981`、`#635bff`、`#885544` 呼叫 `createTheme({ primary })` THE SYSTEM SHALL 使 light 與 dark 兩個模式的 `primary-foreground` 對 hover 色（依該模式的 `primary-hover-mix`，沒有則為黑，以 `src/theme/contrast.ts` 計算）的對比都 ≥ 4.5。
- **AC-14** `[property]` WHEN 呼叫 `createTheme()`（輸入同 AC-13，另以隨機 `accent`、`radius`、`name` 組合抽樣）THE SYSTEM SHALL 滿足：(a) 某模式往黑的 hover 讓 `primary-foreground` 對比 < 4.5 時，該模式 `primary-hover-mix` 為 `0 0% 100%`；(b) 至少一個模式為 `0 0% 100%` 時，另一模式也帶 `primary-hover-mix`，值為 `0 0% 100%` 或 `0 0% 0%`（依 (a)）；(c) 兩個模式都不需要往白時，回傳值與 `create-theme-0.23.1.ts` 的 `createThemeBaseline()` 深度相等，`themeFileToCSS()` 與 `themeFileToCSSBaseline()` 逐字相等；(d) 任何輸入下，除 `primary-hover-mix` 以外的每個 key 都與 `createThemeBaseline()` 相等。
- **AC-15** WHEN 以 `applyTheme()`／`applyDarkTheme()`、`themeToCSS()`、`themeFileToCSS()` 四種方式套用 `createTheme({ primary: '#2563eb' })` 與 `createTheme({ primary: '#4263EB' })` THE SYSTEM SHALL 在瀏覽器中：dark 模式主要按鈕 hover 的 computed 色等於該主色的提亮，`primary-foreground` 對它 ≥ 4.5（預期 6.62、7.17）；light 模式與 0.24.0 基準相同。
- **AC-16** `[property]` WHEN 以 `src/theme/contrast.ts` 計算某主題模式的 hover 亮度 THE SYSTEM SHALL 採該模式 `primary-hover-mix` 指定的方向（墨色恆為往白），且與瀏覽器在對應主題下解析出的 `--color-primary-hover` 亮度相差 ≤ 0.005（取樣：五個 preset 兩個模式、AC-13 的五個具名主色兩個模式）。
- **AC-17** WHEN 先 `applyDarkTheme(createTheme({ primary: '#2563eb' }))`（寫在 `<html>`）再 `applyDarkTheme(violetTheme)`，或先 `applyTheme(createTheme({ primary: '#2563eb' }), el)` 再 `applyTheme(violetTheme, el)` THE SYSTEM SHALL 使目標元素的 inline style 不含 `--primary-hover-mix`，且主要按鈕 hover 的 computed 色與直接套用 violet 時相同。
- **AC-18** WHEN 主題是五個 preset 的任一個（light、dark）或 `createTheme()` 的 `#2563eb`／`#4263EB` 的 light THE SYSTEM SHALL 使 `interaction-baseline.style.test.tsx` 量到的主要按鈕常態與 hover 的 computed 值與 `interaction-baseline.json` 相同；`#2563eb`、`#4263EB` 的 dark 兩筆列為刻意差異，改以 AC-15 驗證。五個 preset 物件都不含 `primary-hover-mix`。
- **AC-19** WHEN 以 `arkite-ui theme apply` 處理 `{ "primary": "#2563eb" }` 的 `arkite.theme.json` THE SYSTEM SHALL 使輸出的 `:root` 區塊含 `--primary-hover-mix: 0 0% 0%;`、`.dark` 區塊含 `--primary-hover-mix: 0 0% 100%;`；處理 `{ "primary": "#10b981" }` 時輸出與 0.23.1 逐字相同；`parseThemeFile()` 接受的 key 不變。

### C. 次要按鈕的 hover（#13）

- **AC-20** `[property]` WHEN 主題是五個 preset 的任一個（light、dark）或 `createTheme()` 的 AC-13 五個具名主色（light、dark），指標移到 `variant="secondary"` 的 `Button` 或 `CopyButton` 上 THE SYSTEM SHALL 使 hover 的 computed `background-color` 對常態的亮度比 ≥ 1.2，且 `secondary-foreground` 對 hover 底色 ≥ 4.5。
- **AC-21** `[property]` WHEN 同 AC-20 的主題，指標移到 `variant="outline"` 或 `variant="ghost"` 的 `Button`／`CopyButton` 上 THE SYSTEM SHALL 使 hover 底色對 `background` 與對 `card` 的亮度比都 ≥ 1.3，且 hover 時的 computed `color`（`secondary-foreground`）對 hover 底色 ≥ 4.5。
- **AC-22** WHEN 指標移到 `secondary`、`outline`、`ghost` 的 `Button`／`CopyButton` 上 THE SYSTEM SHALL 使 computed `opacity` 為 1、hover 的 `background-color` alpha 為 1。
- **AC-23** WHEN 讀取 `--color-secondary-hover` THE SYSTEM SHALL 使它等於 `color-mix(in oklab, var(--color-secondary) 90%, var(--color-foreground))` 在 `:root` 解析的值；`bg-secondary-hover` utility 可用；consumer 在 `:root`（不分層、`styles.css` 之後）覆寫 `--color-secondary-hover` 或 `--secondary` 時，三種 variant 的 hover 跟著改變。
- **AC-24** WHEN 渲染 `secondary`、`outline`、`ghost` 的 `Button`／`CopyButton` 的常態，以及 `PageHeader`、`TenantSwitcher`、`Combobox` 的 `hover:bg-secondary` 項目的 hover THE SYSTEM SHALL 使 computed `background-color`、`color`、`border-color` 與 0.24.0 基準相同（五個 preset，light 與 dark）。

### D. gradient variant（#9；rev 2 依 G3 改寫）

- **AC-25** `[property]`（rev 2 改寫）WHEN 渲染 `variant="gradient"` 與 `variant="primary"` 的 `Button`，以及兩者的 `CopyButton`，主題為五個 preset（light、dark）或 `createTheme()` 的 AC-13 五個具名主色（light、dark），`size` 為 `sm`、`md`、`lg`、`icon`，在常態、指標 hover、`disabled`、`loading` 四種狀態下 THE SYSTEM SHALL 使 gradient 的 computed `background-color`、`background-image`、`color`、`opacity`、`box-shadow`、`border-*`、`outline-*` 與同條件下的 `primary` 逐項相同；因此 hover 時文字對 hover 底色 ≥ 4.5（由 AC-13 與 preset 防線保證）。
- **AC-26**（rev 2 改寫）WHEN 在非 production（`process.env.NODE_ENV !== 'production'`）下，同一頁面先後渲染多個 `variant="gradient"` 的 `Button` 並重新渲染數次 THE SYSTEM SHALL 使 `console.warn` 以 `[arkite-ui] Button:` 開頭、提到 `variant="gradient"` 與 `variant="primary"` 的訊息恰好印一次；`CopyButton` 同理、以 `[arkite-ui] CopyButton:` 開頭恰好一次；IF `NODE_ENV` 為 `production` THEN THE SYSTEM SHALL 不印任何警告；渲染其他六個 variant 時不印。
- **AC-27**（rev 2 措辭調整）WHEN 讀取建置後的 `styles.css` THE SYSTEM SHALL 使 `gradient-primary`、`gradient-accent`、`gradient-mesh` 三個 utility 的宣告與 0.24.0 逐字相同，且不帶棄用標記；`DESIGN.md` 寫明它們是品牌固定的裝飾 utility，不跟主題、不保證文字對比，`Button` 已不使用它們。
- **AC-28**（rev 2 改寫）WHEN 執行 `pnpm build` 後讀取 `dist/index.d.ts` THE SYSTEM SHALL 使 `ButtonVariant` 仍含 `'gradient'`，其前方緊接含 `@deprecated` 的 JSDoc（說明改用 `'primary'`、1.0 移除）；`api-report.txt` 中 `ButtonVariant` 那一行不變；`Button.tsx` 與 `CopyButton.tsx` 不再含 `gradient-primary`、`text-white`、`opacity-90`、`bg-secondary/80`，且兩檔七個 variant 的 class 字串相同、`gradient` 與 `primary` 的字串相同；`README.md` 元件表的 `Button` 列標示 `gradient` 已棄用。

### E. 不得改變、文件、發版

- **AC-29** WHEN 指標移到 `destructive` 的 `Button` 上，或渲染 `link` variant THE SYSTEM SHALL 使其 computed 樣式與 0.24.0 基準相同（五個 preset，light 與 dark）；`--color-destructive-hover` 的宣告與 0.24.0 逐字相同。
- **AC-30** WHEN 閱讀 `DESIGN.md` THE SYSTEM SHALL 滿足：Core token 表列出 `secondary-hover` 與 `primary-hover-mix`；Hover 一節寫明 (a) 子樹 `--color-primary` 的 hover 由該色算出、支援 style query 的瀏覽器才生效、不支援時用 `:root` 的 hover，(b) 品牌色要設在外層元素（AC-09），(c) `<body>`、`:root`、子樹的覆寫都勝出，(d) `createTheme()` 主題在前景對加深色不足 4.5 的模式改為提亮，(e) 三種次要按鈕用 `secondary-hover`，(f)（rev 2）`gradient` variant 已棄用、外觀等同 `primary`、1.0 移除，替換方式是省略 `variant` 或改為 `variant="primary"`，以及三個 gradient utility 是品牌固定的裝飾 utility；Theming 一節不再寫「品牌色只支援 `:root`／`html`」；`src/stories/docs/ThemeSystem.mdx` 對應段落一致；`llms-full.txt` 由生成流程重產。
- **AC-31** WHEN 執行 `src/theme/primary-hover.style.test.tsx` THE SYSTEM SHALL 不再有斷言「`#root` 品牌色的 hover 是提亮、白字 < 4.5」的測試，改為斷言 AC-01 的行為。
- **AC-32** WHEN 閱讀 `MIGRATION.md` THE SYSTEM SHALL 有「v0.24.x → v0.25.0」段落，內容含：(a) 已提交的 `arkite-theme.css` 要重跑 `arkite-ui theme apply` 才拿到 #17 的修正，不重跑維持舊行為；(b) `ThemeTokens` 新增選用 key `primary-hover-mix`，自建 preset 不需要改；(c) 子樹品牌色支援與 AC-09 的限制；(d) `<body>` 上的 hover 覆寫改為勝出；(e) 次要按鈕的外觀改變與還原寫法（以 `className` 覆寫）；(f)（rev 2）`variant="gradient"` 已棄用：0.25.0 起等同 `primary`、dev mode 警告一次、1.0 移除，替換方式（省略 `variant` 或 `variant="primary"`，行為不變），需要舊紫色漸層外觀者改寫 `className="gradient-primary text-white"` 並自行確認對比。
- **AC-33** WHEN 執行 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project style-browser`、`pnpm vitest run --project keyboard-browser`、`pnpm build`、`pnpm format:check`、`pnpm verify-changesets` THE SYSTEM SHALL 全部通過；`api-report.txt` 的差異只有 `ThemeTokens` 的選用 key；有一個 minor changeset 說明四個 issue。
- **AC-34**（閘門 B 人工目視）WHEN 開啟 Storybook 的對照頁（四個 issue 各一列：預設 light、預設 dark、violet、`createTheme('#2563eb')` dark；常態與 hover 並排）THE SYSTEM SHALL 提供截圖給 Wilson 目視確認 hover 看得出來且觀感可接受。

## 5. 資安觸發標注

無。本 change 只改 CSS token、元件 class 與主題產生函式的輸出：不涉及認證／token（§3）、資源存取控制（§2.1）、CI 憑證（十三）、CSRF（十四）、上傳／webhook（十五）、AI/LLM（十六）。`primary-hover-mix` 由 `createTheme()` 產生或 consumer 自己寫在 CSS，不接受使用者輸入。

## 6. 風險與未決

| 風險                          | 說明                                                                                                 | 處理                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 效能                          | 逐元素查詢讓整頁 restyle 變 2.9 到 5.2 倍（坑 5）                                                    | D2 預算、AC-10；超出則退回方案 A（D1 預先同意）                                        |
| 瀏覽器                        | Firefox 151 起支援自訂屬性 style query，未實測；WebKit 用的是 Playwright 自建 trunk                  | 與 0.24.0 相同的已知限制；不支援時退回 `:root` 的 hover（AC-08），不會比 0.24.0 差     |
| 子樹內的 `createTheme()` 方向 | `:root` 是 `createTheme('#2563eb')` dark（往白），子樹又設白字品牌色時，子樹沿用往白，白字可能 < 4.5 | 文件寫明子樹品牌色要一併設 `--primary-hover-mix`（或 `--primary-foreground`）；不列 AC |
| 已提交的主題檔                | 不重跑 `theme apply` 拿不到 #17 修正                                                                 | MIGRATION（AC-32）；發版後通知 ark-crm、mutant-go                                      |
| 跨 change 契約                | 收窄松煙 AC-19、取代前一 change 數條 AC                                                              | D8、D14 需 Wilson 同意                                                                 |
| 與 B 的衝突                   | B 可能改 `--secondary`、preset `primary`、`ThemeTokens`                                              | Design 第 9 節；本 change 的 AC 都寫成門檻與性質，B 只需重跑                           |
| 視覺改變                      | `variant="gradient"` 由紫色漸層變成 `primary`（預設主題為墨色）；`outline`／`ghost` hover 變深       | AC-34 目視；MIGRATION 寫還原寫法                                                       |

## 7. 待問清單（需要 Wilson 回答）

- **Q1** 目前有沒有 consumer 實際把品牌色設在子樹（多租戶分區、嵌入 widget）？若沒有，D1 的方案 A（零效能成本）也許就夠，B 可以等真的有需求再做。我的建議仍是 B，因為 #20 的 Expected 明確要求 scoped theming。
- **Q2**（rev 2 已答）ark-crm 16 檔 22 處、ark-harvest 1 處展示；閘門 A 裁決 G3，替換另行授權。
- **Q3** 是否同意發版後要求 ark-crm、mutant-go 重跑 `arkite-ui theme apply`（或由我們開 MR）？

## 附錄 A：量測

### A.1 #20 逐元素機制的 spike（2026-12-07，拋棄式頁面，不在 repository）

**做法。** 手寫最小頁面，不經 Tailwind：`:root` 宣告 `--primary`、`--color-primary: hsl(var(--primary))`、`--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, hsl(var(--primary-hover-mix, 0 0% 0%)))`、`--arkite-ink: 24 10% 13%`；註冊兩個 `<color>` 探針；`body, body *` 設探針；兩條 `@container` 規則寫在 `body *`（Design 3.2 的形狀）。量四個位置的 computed `background-color: var(--color-primary-hover)`。Chromium 145.0.7632.6 與 WebKit 26.0 結果相同（小數點後第 5 位內）。

| 情境                                                 | portal       | `#root` 的深層後代         | 巢狀 `.dark` 內 | 判讀                                     |
| ---------------------------------------------------- | ------------ | -------------------------- | --------------- | ---------------------------------------- |
| 預設 light                                           | 提亮 L 0.339 | 提亮                       | 提亮            | 與 0.24.0 相同                           |
| `#root { --color-primary: #2563eb }`                 | 提亮         | **加深 L 0.481**（藍）     | 提亮            | 修好 #20（0.24.0 是 L 0.601 的藍色提亮） |
| `<html class="dark">`                                | 加深 L 0.842 | 同                         | 同              | 與 0.24.0 相同                           |
| `:root` 覆寫 `rgb(200,30,30)`                        | 覆寫值       | 覆寫值                     | 覆寫值          | AC-07                                    |
| `#root` 覆寫                                         | 提亮         | 覆寫值                     | 提亮            | AC-07                                    |
| `body` 覆寫                                          | 覆寫值       | 覆寫值                     | 覆寫值          | D4 的新行為                              |
| `:root` 品牌藍                                       | 加深藍       | 加深藍                     | 加深藍          | 與 0.24.0 相同                           |
| `:root` 藍、`#root` 綠                               | 加深藍       | **加深綠 L 0.612**         | 加深藍          | AC-03                                    |
| `:root { --primary: violet }`                        | 加深 violet  | 同                         | 同              | 與 0.24.0 相同                           |
| `--primary-hover-mix: 0 0% 100%`（createTheme dark） | 提亮 L 0.660 | 同                         | 同              | #17 的 token 生效                        |
| 品牌色設在元素自己身上                               | —            | 該元素：**提亮藍 L 0.601** | —               | 坑 2 的限制（AC-09）                     |

**效能**（Chromium，20,000 個 `span` 在 2,000 個 `div` 內，切換 `<html>` 的 `dark` class 21 次、每次讀 computed style 與 `offsetHeight`，取中位數）：

| 樣式表                                    | 中位數（ms）                                   |
| ----------------------------------------- | ---------------------------------------------- |
| 無 hover 機制                             | 8.7、8.8、8.9、9.1                             |
| 0.24.0 機制（`body > *`）                 | 10.0、10.0                                     |
| 只有逐元素探針，沒有查詢                  | 10.0、10.0                                     |
| 逐元素機制                                | 28.4、31.8、44.9、28.6、37.8、28.0、40.9、25.8 |
| 逐元素機制，兩條規則改為巢狀 `@container` | 34.6、29.7                                     |

比值 2.9 到 5.2 倍。另試把查詢裡的 `color-mix()` 預先放進註冊探針、查詢改比 `var(--探針)`：規則完全不生效（全部退回 `:root` 值），否決。

### A.2 #17 `createTheme()` 的 hover 方向

以 `createTheme()` 對 4096 個三位 hex 產生主題，`contrast.ts` 的 `mixLuminance()` 計算：

| 項目                                          | 數值                                                     |
| --------------------------------------------- | -------------------------------------------------------- |
| 模式總數                                      | 8192                                                     |
| 往黑後 `primary-foreground` < 4.5             | 1187（全部是黑字）                                       |
| 這 1187 個改往白後的最低對比                  | 5.68                                                     |
| 這 1187 個改往白後的最低亮度比（hover／常態） | 1.162（`#f16` dark）                                     |
| 受影響的輸入（至少一個模式需要往白）          | 1095／4096：兩模式都要 92、只有 light 518、只有 dark 485 |
| 不受影響、維持與 0.23.1 深度相等的輸入        | 3001／4096                                               |

| 主色      | 模式  | 主色 HSL     | 前景 | 往黑對比 | 往白對比 | 往白亮度比 | 往黑亮度比 |
| --------- | ----- | ------------ | ---- | -------- | -------- | ---------- | ---------- |
| `#2563eb` | light | 221 83% 53%  | 白   | 6.83     | 4.08     | 1.275      | 1.315      |
| `#2563eb` | dark  | 221 83% 61%  | 黑   | **4.04** | 6.62     | 1.212      | 1.352      |
| `#4263EB` | light | 228 81% 59%  | 白   | 6.55     | 3.92     | 1.264      | 1.322      |
| `#4263EB` | dark  | 228 81% 67%  | 黑   | **4.41** | 7.17     | 1.193      | 1.362      |
| `#10b981` | light | 160 84% 39%  | 黑   | 5.84     | 9.21     | 1.137      | 1.387      |
| `#10b981` | dark  | 160 84% 47%  | 黑   | 8.35     | 12.70    | 1.078      | 1.411      |
| `#635bff` | light | 243 100% 68% | 白   | 6.19     | 3.73     | 1.248      | 1.330      |
| `#635bff` | dark  | 243 100% 76% | 黑   | 5.00     | 8.01     | 1.166      | 1.374      |

「黑字一律往白」的話 `#10b981` dark 亮度比只剩 1.078，所以採 D6「先往黑，不夠才往白」。

### A.3 #13 次要按鈕

五個 preset（`createTheme()` 主題的 `secondary`、`secondary-foreground`、`foreground`、`background`、`card` 與 violet 相同）：

| Preset  | 模式  | 現行 `secondary` hover／常態 | 現行 `outline`／`ghost` hover 對 `background` | 往前景 10%：hover／常態 | 10%：`secondary-foreground` 對 hover | 10%：對 `background` | 10%：對 `card` | 15%：`secondary-foreground` 對 hover |
| ------- | ----- | ---------------------------- | --------------------------------------------- | ----------------------- | ------------------------------------ | -------------------- | -------------- | ------------------------------------ |
| default | light | 1.031                        | 1.16                                          | 1.245                   | 8.09                                 | 1.45                 | 1.45           | 7.21                                 |
| default | dark  | 1.064                        | 1.30                                          | 1.285                   | 9.81                                 | 1.67                 | 1.55           | 8.55                                 |
| violet  | light | 1.019                        | 1.10                                          | 1.220                   | 5.46                                 | 1.34                 | 1.34           | 4.92                                 |
| violet  | dark  | 1.055                        | 1.27                                          | 1.285                   | 9.81                                 | 1.63                 | 1.50           | 8.55                                 |
| neutral | light | 1.019                        | 1.10                                          | 1.239                   | 5.37                                 | 1.36                 | 1.36           | 4.80                                 |
| neutral | dark  | 1.067                        | 1.32                                          | 1.285                   | 9.81                                 | 1.69                 | 1.58           | 8.55                                 |
| ocean   | light | 1.014                        | 1.07                                          | 1.237                   | 5.26                                 | 1.32                 | 1.35           | 4.70                                 |
| ocean   | dark  | 1.071                        | 1.34                                          | 1.287                   | 9.60                                 | 1.72                 | 1.60           | 8.37                                 |
| forest  | light | 1.012                        | 1.06                                          | 1.231                   | 4.77                                 | 1.31                 | 1.34           | **4.28**                             |
| forest  | dark  | 1.080                        | 1.40                                          | 1.289                   | 8.94                                 | 1.80                 | 1.65           | 7.81                                 |

### A.4 #9 gradient

白字對色標：`#635bff` 4.70、`#7b73ff` 3.66；前一 change 坑 14：`hover:opacity-90` 後 3.97 與 3.17。（rev 2：G3 下 gradient 等同 `primary`，對比直接由 `primary` 的防線保證；下句是 G1 時的推論，留作紀錄。）G1 的對比由既有防線繼承：preset 的 `primary-foreground` 對 `primary` 與對 hover（`presets.test.ts`，hover 最低 5.19）、`createTheme()` 的前景對常態 ≥ 4.58（`pickForeground()`）與對 hover ≥ 4.5（本 change AC-13）。
