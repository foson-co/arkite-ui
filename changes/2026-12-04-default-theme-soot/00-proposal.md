# 00 Proposal：預設主題改為「松煙」

revision: 2

- 來源：Wilson 於 2026-12-04 決定方向（原型候選 C「松煙」）
- 套件：`@arkite-ui/core` 0.23.1，分支 `feat/default-theme-soot`（自 `main` `4868a7c`）
- 分級：Full path（公開視覺契約的 breaking change、影響所有 consumer、需 Release 與 consumer adoption）
- 本文件的數字都可重算：對比用 `src/theme/contrast.ts` 同一套 WCAG 2.1 公式，色差用 CIEDE2000（ΔE00）

## 1. 需求理解

### 使用情境

Consumer 只寫 `@import '@arkite-ui/core/styles.css'`、不做任何主題設定時看到的後台，就是這個元件庫的「臉」。現在那張臉是靛紫主色（`250 100% 65%`）、Inter、8px 圓角、卡片帶柔和陰影。

### 為什麼有價值

- 這個組合正是目前被普遍點名的「AI 生成介面」特徵。對拿 Ark 產品後台給客戶看的人來說，預設觀感沒有辨識度，等於第一眼就被歸到同一類。
- 松煙（暖墨主色、赭色只給 focus 與資料、2px 圓角、邊線分層）與 Foson 標誌的山、山路同色系，但不是母品牌色本身（規則見 `ai-memory/shared/global/ark/brand-and-theme.md`）。
- 修在 producer 一次，沒有自訂主題的 consumer 升版就換新。

### 期望結果

1. 不做任何設定的 consumer，升到新版後得到松煙觀感，light 與 dark 都是。
2. 想留在舊觀感的 consumer 有明確、低成本的切回方式。
3. 已經有品牌主題的 consumer（`createTheme()`、`arkite.theme.json`）不會被悄悄改掉顏色。
4. 所有文字與 focus 指示的對比有回歸測試保護，不靠目視。

### 明確不在本 change（non-goals）

字體更換與 CJK 字型、密度（列高等）、空狀態與動效細節、landing 改版、MCP server。本文件第 3 節另外列出因讀現況而新增的 non-goals（D5、D12、D13、D14、D19）。

## 2. 現況與落差

### 2.1 現在有什麼

**預設主題的值存在四個地方，彼此沒有同步測試：**

| 位置                                               | 內容                                                                    | 備註                                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `src/styles/index.css` 的 `:root`／`.dark`         | 真正生效的預設值（含 `--chart-1..5`、`--status-*`、`--radius`）         | Consumer 實際吃到的                                                                 |
| `src/theme/presets.ts` 的 `defaultTheme`           | 同一組值的 TS 複本，供 `applyTheme`／`themeToCSS`／Storybook 工具列使用 | `ThemeTokens` **不含** chart、status、shadow                                        |
| `src/tailwind-preset.ts`                           | Tailwind v3 式 preset，重複了 radius 公式與 `boxShadow`                 | `@arkite-ui/core/tailwind` 匯出                                                     |
| `src/tokens/colors.ts`（`@arkite-ui/core/tokens`） | 給 React Native 等非 DOM 環境的 hex 值                                  | `primary` 是 `purple[600]`＝`#9333ea`，**現在就已經跟 CSS 預設（`#6a4dff`）不同色** |

**Theme API：**

- `src/theme/presets.ts`：`defaultTheme`、`neutralTheme`、`oceanTheme`、`forestTheme`、`themePresets`、`ThemePresetName`。
- `src/theme/create-theme.ts` 的 `createTheme()`：以 `...defaultTheme.light`／`.dark` 為底，只覆寫 `primary`、`accent`、兩者的 foreground、`ring`（寫死＝primary）、`radius`（未傳時寫死 `'0.5rem'`）。
- `src/theme/theme-file.ts`：`arkite.theme.json` 只有 `name`、`primary`、`accent`、`radius` 四個 key，經 `createTheme()` 轉成 CSS。`cli/theme.mjs` 只是呼叫它。
- `src/theme/apply-theme.ts`：`applyTheme()` 把 light token 寫成 `:root` 的 inline style；`themeToCSS()` 輸出 `:root{}` 與 `.dark{}`。

**回歸測試：**

- `src/theme/presets.test.ts`：四個 preset × light／dark 的 14 組 fg/bg ≥ 4.5:1；primary／destructive 的 hover 色 ≥ 4.5:1；以及一條 **`ring always equals primary`**。
- `src/theme/create-theme.test.ts`：12 個品牌色的 primary／accent 對比。
- `src/tokens/tokens.test.ts`：hex token 的對比，以及「語意色必須取自 primitives 色階」。
- 沒有任何測試比對 `index.css` 與 `defaultTheme` 是否一致。

**圓角：** `src/styles/index.css` 的 `@theme`：`--radius-lg: var(--radius)`、`--radius-md: calc(var(--radius) - 2px)`、`--radius-sm: calc(var(--radius) - 4px)`。元件（排除 story 與 test）用量：`rounded-md` 77、`rounded-lg` 35、`rounded-full` 29、裸 `rounded` 約 20、`rounded-sm` 12、`rounded-t-2xl` 1（`SheetSelect`）。

**陰影：** `@theme` 定義 `--shadow-xs` 到 `--shadow-2xl`。非浮層元件用到 `shadow-xs／sm` 的地方：

| 元件                                                                   | 用法                                                   | 性質                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------- |
| `Card`（`src/components/card/Card.tsx`）                               | `shadow` prop 預設 `'sm'`，同時 `bordered` 預設 `true` | 卡片層次                                                              |
| `Button`、`CopyButton` 的 `primary`／`destructive`／`gradient`         | `shadow-sm`                                            | 裝飾                                                                  |
| `Tabs`（`default` variant）、`SegmentedControl`、`ViewToggle` 的選中項 | `bg-background shadow-sm`                              | **狀態指示**：選中項白底對 `muted` 底只有約 1.1:1，靠陰影才看得出邊界 |
| `Toggle`（`Switch`）的 thumb                                           | `shadow-sm`                                            | 狀態指示                                                              |
| `Kbd`、`CommandPalette` 內的 kbd                                       | `shadow-xs`                                            | 裝飾                                                                  |
| `TenantSwitcher` trigger                                               | `border shadow-sm`                                     | 裝飾                                                                  |

浮層（`Popover`、`DropdownMenu`、`Combobox`、`DatePicker`、`Toast`、`LoadingOverlay`、`BulkActionBar`、`TenantSwitcher` 選單用 `shadow-lg`；`Tooltip` 用 `shadow-md`；`Modal`、`Drawer` 用 `shadow-xl`；`CommandPalette` 用 `shadow-2xl`）不在本次變更範圍。

**Focus 指示：** 元件裡 `ring-ring/40` 23 處、`ring-ring/30` 11 處、不透明 `ring-ring` 20 處；多數是 `ring-1`、`ring-offset-0`。輸入類元件另外有 `focus-visible:border-primary`（11 處）。

**驗證與發版：**

- CI（`.gitlab-ci.yml`）只跑 vitest 的 `unit` 與 `keyboard-browser` 兩個 project。`storybook` project（含 a11y addon）不在 CI。`keyboard-browser` 的 setup（`src/test-setup.ts`）不載入樣式。
- 沒有常駐視覺回歸。Chromatic 的接線從未真正跑過，已於 2026-08-15 移除（`ROADMAP.md` 第 70 行起、commit `2d149f3`）。`CONTRIBUTING.md` 第 194 行仍寫 CI 會跑 Chromatic，是過期敘述。
- 生成檔：`llms.txt`／`llms-full.txt` 由 `scripts/generate-llms.mjs` 產生（內嵌整份 `DESIGN.md`）；`api-report.txt` 由 `src/api-surface.test.ts -u` 產生。
- `scripts/smoke-next-e2e.mjs` 斷言 server 端 token 是 `#9333ea`（來自 `@arkite-ui/core/tokens`，不是 CSS 主題）。
- `docs/content/`（含 `theming.mdx`）在 `.gitignore` 列為本機專用，不在版本控制內，也不部署；不屬於本 change 的範圍。
- Changeset 慣例：`.changeset/*.md`，內文寫給 consumer 看，含「Downstream」段點名受影響專案（見 `CHANGELOG.md` 0.23.0、0.23.1）。`MIGRATION.md` 以版本區段由新到舊排列。

### 2.2 naive 假設會踩的坑

以下每一條都是「照字面做會出錯」的地方。前三條直接影響你在原型看到的畫面，請優先看。

**坑 1：原型裡「卡片陰影設為無」其實沒有生效。**
原型用 inline style 覆寫 `--shadow-xs`、`--shadow-sm`。但 Tailwind v4 把陰影值在 build 時內聯進 utility，執行期不讀這兩個變數。原型產物 `theme-lab/out/app.css` 裡的規則是 `.shadow-sm{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000000f), …}`，整份 CSS 沒有任何一處 `var(--shadow-sm)`。所以你看到的四個候選，卡片與主要按鈕都還帶著原本的 `shadow-sm`；「邊線分層」之所以看起來成立，是因為 `Card` 本來就有 1px 邊線，而且原型的 `StatCard` 明確傳了 `variant="bordered"`。**真正去掉陰影後的樣子你還沒看過。**
連帶結論：陰影不能靠 CSS 變數在執行期切換，「一行切回舊觀感」也無法用變數還原陰影（見 D2）。

**坑 2：`--radius: 0.125rem` 不會得到「全庫 2px」。**
照現行公式，`rounded-md` ＝ 2px − 2px ＝ **0px**（77 處，含 `Button` 的 sm／md／icon、`Input`、`Select`），`rounded-sm` ＝ −2px，被瀏覽器夾成 0px。裸 `rounded` 在 Tailwind v4 是寫死的 `0.25rem`（原型 CSS：`.rounded{border-radius:.25rem}`），不跟 `--radius` 走，所以 `Checkbox`、`Kbd`、`InlineCode`、`Skeleton` 是 **4px**。原型實際畫面是：卡片 2px、按鈕與輸入框 0px、checkbox 4px——圓角大小順序反了。`SheetSelect` 的 `rounded-t-2xl`（16px）也不受影響。見 D3。

**坑 3：原型沒涵蓋的元件很多。**
原型畫面只有訂單頁：`PageHeader`、`StatCard`、underline `Tabs`、`FilterBar`、`DataTable`、一張 `Card`、`Alert`、`Badge`。沒有任何浮層、`SegmentedControl`、pill／default `Tabs`、`Sidebar`、`Calendar`、圖表、`StatusDot`、focus 狀態、hover 狀態。下面坑 6 到坑 9 都落在沒看過的範圍。

**坑 4：`StatCard` 沒有陰影可以拿掉。**
需求描述提到「StatCard 等用到 `shadow-xs/sm` 的元件」。實際上 `src/components/stat/Stat.tsx` 的 `StatCard` 三個 variant 是 `bg-card`、`bg-card border`、`bg-muted/50`，從來沒有陰影；預設 variant 連邊線都沒有。

**坑 5：`createTheme()` 以 `defaultTheme` 為底，改預設會悄悄改掉所有品牌主題。**
`createTheme({ primary })` 的中性色、邊線、`secondary`、`muted` 全部來自 `defaultTheme`。把 `defaultTheme` 換成松煙後，mutant-go 這類在執行期呼叫 `applyTheme(createTheme({ primary: '#4263EB' }))` 的 consumer，會在升版時無預警拿到暖灰中性色配藍色主色；重跑 `theme apply` 的 consumer 也一樣。同時 `createTheme()` 的 `radius` 預設寫死 `'0.5rem'`、`ring` 寫死＝primary，跟新預設不一致。見 D6。

**坑 6：`arkite-ui init` 會把新專案改回紫色。**
`cli/init.mjs` 產生 `src/lib/theme.ts`，內容是 `createTheme({ primary: '#635bff', accent: '#00d4aa', radius: '0.5rem' })` 加上 `setupTheme()`，並指示使用者在進入點呼叫。照著 init 走的新專案，不論元件庫預設是什麼，都會是紫色、8px。見 D15。

**坑 7：赭色 `chart-1` 與琥珀色 `chart-3`、`warning` 撞色。**
原型只改了 `chart-1`。`chart-3`（`38 92% 50%`）與 `warning`、`status-away` 是同一個琥珀色。算出來：dark 模式 `chart-1`（`32 75% 55%`）對 `chart-3` 的 ΔE00 只有 **8.3**（現行調色盤最接近的一對是 14.2）；light 是 18.7。第一個資料序列在 dark 模式會跟第三個序列、也跟「警告」幾乎同色。見 D9。

**坑 8：主色變成墨色後，按鈕 hover 幾乎看不出來。**
`--color-primary-hover` 是「主色混 12% 黑」。主色是紫色時，hover 與常態的亮度比是 1.32:1；主色是暖墨（`24 10% 13%`）時只剩 **1.08:1**（現行 neutral preset 也有同樣問題，1.14:1）。文字對比沒問題（16.3:1），是 hover 回饋變弱。dark 模式主色近白，混黑後是 1.43:1，正常。見 D13。

**坑 9：赭色 focus ring 在大多數元件上是 1px、30–40% 透明度。**
`ring` token 本身對白底 4.46:1，達到非文字對比 3:1。但元件實際多用 `ring-ring/40`（23 處）或 `/30`（11 處）加 `ring-1`，合成後對白底只有 1.70:1 與 1.48:1（dark 2.18 與 1.74）。這不是本次造成的：現行紫色是 1.81 與 1.55，一樣不到 3:1。影響有二：赭色作為識別元素其實很淡；以及本 change 無法誠實宣稱「focus 指示通過 WCAG 1.4.11」，除非另外處理 class。輸入類元件有 `focus-visible:border-primary` 補強（墨色邊線對常態邊線 10.1:1，比紫色的 4.1:1 更清楚）；`Button`、`Checkbox`、`Toggle`、可點的 `Card` 只有那圈淡 ring。見 D4、D5。

**坑 10：`accent` 在元件庫裡是 hover 底色。**
`accent`（青綠 `168 80% 45%`）在 `DataTable`（欄位選單、展開鈕）與 `Tree` 被當成 `hover:bg-accent`。換成暖墨主題後，這是 chrome 上唯一的高彩度色塊，跟「彩色只留給狀態與資料」相反。原型的靜態畫面看不到 hover。見 D8。

**坑 11：`gradient-primary` 寫死紫色。**
`src/styles/index.css` 的 `@utility gradient-primary` 是 `#635bff → #7b73ff`，`gradient-mesh` 也寫死紫色 rgba。`Button`／`CopyButton` 的 `variant="gradient"` 換主題後仍是 Stripe 紫。見 D12。

**坑 12：改 shadow token 的值會波及 consumer 自己寫的 class。**
`@theme` 的 `--shadow-sm` 同時決定 consumer 程式碼裡 `className="shadow-sm"` 的結果。本機 checkout 快照中，ark-crm 自己的程式碼有 129 處 `shadow-xs／sm`、ark-finance 27 處、ark-museum 15 處。把 token 設成無，這些全部會悄悄消失，上表列為「狀態指示」的選中項也會失去邊界。見 D2。

**坑 13：預設主題不是只有 `ThemeTokens` 那些 key。**
`--chart-1..5` 與 shadow 不在 `ThemeTokens` 裡。把舊紫色留成 preset 後，`applyTheme(themePresets.<舊紫>)` 還原不了 `chart-1`，也還原不了卡片陰影。「一行切回」如果寫成這一行，是不完整的。見 D1。

**坑 14：`ring always equals primary` 是現有測試。**
松煙的 ring 是赭色、primary 是墨色，這條測試必然失敗。要刻意改寫成新的不變量，而不是刪掉了事。見 D4。

**坑 15：「主色當訊號」的地方會變成墨色。**
約 40 處用 `text-primary`、`border-primary`、`bg-primary/5`、`bg-primary/10` 表示「目前選中／作用中」：`Sidebar`／`Navbar` 的作用中項、`Button variant="link"`、`CheckboxCard` 選中、`DataTable` 選取列、`Calendar` 今天、`Steps` 目前步驟、`TenantSwitcher`。主色是墨色時，這些與一般文字、`muted` 底色的差距變小（例如 light 的 `bg-primary/5` 是 `#f4f4f4`，`muted` 是 `#f4f3f1`）。這是方向本身的結果，不是 bug，但都在原型沒涵蓋的範圍，需要在視覺證據裡逐項看過（AC-38）。

### 2.3 Consumer 現況

以下是本機 checkout 的快照（排除 `node_modules`、`.claude` worktree；括號內是當時的分支與最後 commit 日期）。不是權威來源，各 consumer 以自己的 lockfile 與主線為準。`.gitlab-ci.yml` 的註解記載 `@arkite-ui/core` 裝在艦隊 11 個前端上。

所有查到的 consumer 都宣告 `^0.23.x`。0.x 版本的 caret 範圍是 `>=0.23.x <0.24.0`，**不會自動跨到下一個 minor**，所以 minor 發版不會讓任何人在不知情下換臉（見 D16）。

| Consumer                                                                   | 主題設定方式                                                                                                                                                        | 升版後會看到什麼（依本文件建議的決策）                                                                                                             |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| arkite-admin-starter（`chore/add-tests`，2026-09-07）                      | 只 import `styles.css`，無覆寫                                                                                                                                      | 完整松煙。公開站 `starter.foson.co` 會跟著變                                                                                                       |
| ark-rendoc-web（2026-11-05）、ark-connect（2026-09-14）                    | 只 import `styles.css`；CSS 註解明寫「不覆寫任何 token」                                                                                                            | 完整松煙                                                                                                                                           |
| ark-crew（2026-09-07）、ark-forge（2026-09-28）、ark-finance（2026-10-21） | 未找到 token 覆寫或主題程式                                                                                                                                         | 完整松煙                                                                                                                                           |
| ark-shield（2026-11-28）                                                   | 有 `web/arkite.theme.json`（`#10b981`），但未找到產生出的 CSS 或覆寫，與 memory「配方未定前不跑 `theme apply`」一致                                                 | 完整松煙（目前是紫色，不是綠色）                                                                                                                   |
| ark-crm（2026-11-28）                                                      | `arkite.theme.json`（`#2563eb`）加上已提交的產生檔 `arkite-theme.css`，三個 app 都 import；該檔寫死全部 `ThemeTokens`（含冷灰中性色、`--radius: 0.5rem`、ring＝藍） | 顏色與圓角維持現狀。會變的只有：未傳 `shadow` 的 `Card` 失去陰影（280 個 `<Card>` 中 91 個明確傳了 `shadow`，不受影響）、`chart-1`／`chart-3` 的值 |
| mutant-go（2026-12-03）                                                    | `apps/play`、`apps/studio` 的 `main.tsx` 執行期呼叫 `applyTheme(createTheme({ name: 'mutantgo', primary: '#4263EB' }))`                                             | 採納 D6 時顏色與圓角維持現狀；會變的同 ark-crm。不採納 D6 時中性色會變暖灰                                                                         |
| ark-harvest（2026-11-08）                                                  | `web/src/index.css` 自帶一整份 `@theme` 與 token，未改用官方 styles（memory：遷移完成前不可整檔取代）                                                               | token 值不受影響；元件 class 的變更（`Card` 預設陰影、裸 `rounded` 改寫）會生效                                                                    |
| ark-museum（2026-11-20）                                                   | `apps/web`、`apps/field` 的 `index.css` 有 CSS 變數，另有執行期主題程式                                                                                             | 覆寫範圍未逐一核對，由該 repo 的 child change 確認                                                                                                 |

ark-crm、ark-harvest 是使用者點名的 consumer；兩者都不是「沒有自訂主題」，實際受影響面比預期小，但 `Card` 預設陰影一定會變。

### 2.4 與 MR !20 的關係

MR !20（分支 `feat/per-component-esm-split`，change `2026-11-30-per-component-esm-split`，狀態 `verifying`、四輪 SHIP、尚未合併）相對 `main` 改了 32 個檔，其中與本 change 會碰到同一個檔的有：

| 檔案                           | !20 改了什麼                                    | 本 change 會改什麼                               | 衝突程度                                                                        |
| ------------------------------ | ----------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------- |
| `DESIGN.md`                    | 新增「Imports and load budget」一節（+23 行）   | Identity、Color、radius／elevation、Theming 幾段 | 低，不同段落                                                                    |
| `llms.txt`、`llms-full.txt`    | 重新生成                                        | 重新生成                                         | 一定衝突；解法是 rebase 後重跑 `pnpm generate:llms`，不手動合併                 |
| `scripts/generate-llms.mjs`    | 改生成內容                                      | 可能要改主題相關的固定文字                       | 低                                                                              |
| `package.json`                 | scripts、size-limit、devDependencies            | `exports` 新增一個 CSS 路徑（D1）                | 低，不同區塊                                                                    |
| `README.md`、`ARCHITECTURE.md` | 各幾行                                          | Theming 段、preset 清單                          | 低                                                                              |
| `.gitlab-ci.yml`               | 新增 `treeshake` job                            | 可能新增一個瀏覽器樣式測試 project 的執行（D18） | 低                                                                              |
| `CONTRIBUTING.md`              | +59 行                                          | 不動（過期的 Chromatic 句子留給 !20 之後另修）   | 無                                                                              |
| `tsup.config.ts`               | 每元件一個 ESM 入口，`theme/index` 成為獨立入口 | 不動                                             | 無；但新增 preset 會讓 theme 模組變大，須過 !20 的 `pnpm verify:treeshake` 門檻 |
| `changes/`                     | 新增 `2026-11-30-per-component-esm-split/`      | 新增 `2026-12-04-default-theme-soot/`            | 無，不同子目錄                                                                  |

兩者都是 minor changeset。先後順序見 D16。

## 3. 範圍決策（閘門 A 要拍板的）

每列的「建議」是 Design 與 Plan 目前的假設。改判任何一項都要先修訂本文件，再修訂下游。

| #   | 決策點                                                               | 建議                                                                                                                                                                                                                                                    | 理由與其他選項                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | 現行紫色主題的去向                                                   | **保留為具名 preset `violet`**：匯出 `violetTheme`、`themePresets.violet`；另外出一個靜態檔 `@arkite-ui/core/themes/violet.css`，作為正式的「一行切回」                                                                                                 | `DESIGN.md` 已經用 violet 稱呼它，且與 neutral／ocean／forest 同為色名。CSS 檔能同時還原 `ThemeTokens`、`chart-1`、`chart-3`，支援 SSR 與 dark 模式；`applyTheme(themePresets.violet)` 只還原 light 的 `ThemeTokens`（坑 13），文件要寫明限制。其他選項：(b) 名稱用 `iris` 或 `classic`；(c) 直接移除——consumer 得自己抄 36 個變數，不建議                                                                                                                                                                         |
| D2  | 「卡片改邊線分層」怎麼落地                                           | **只改 `Card` 的預設 prop：`shadow` 由 `'sm'` 改 `'none'`；`bordered` 維持 `true`。`--shadow-*` token 的值不動。其他元件的 `shadow-xs／sm` 不動**                                                                                                       | 改 token 會波及 consumer 自己的 `shadow-sm`（坑 12）與選中項的狀態指示，而且執行期無法切換（坑 1）。改預設 prop 則明確傳 `shadow="sm"` 的呼叫點照舊（ark-crm 91 處、ark-museum 35 處）。代價：舊觀感的卡片陰影無法用主題一行還原，要逐處傳 `shadow="sm"`；這層陰影是 6% 透明度、且卡片已有邊線，差異很小。其他選項：(A) 把 `--shadow-xs／sm` 設為無——不建議；(C) 讓 `Card` 預設陰影由新的 CSS 變數驅動，使 `violet.css` 能一行還原——多一個公開 token，且 Tailwind 陰影合成需要先做 Spike。浮層陰影三個選項下都不變 |
| D3  | 2px 圓角是否全庫一致                                                 | **一致套用**：`--radius: 0.125rem`；衍生公式加下限，使 `rounded-lg／md／sm` 在松煙都是 2px；元件裡的裸 `rounded` 改成 `rounded-sm`。`rounded-full` 與 `SheetSelect` 的 `rounded-t-2xl` 不動                                                             | 需求寫的是「2px 圓角」，而原型畫面是 2px／0px／4px 混合（坑 2）。新公式在 `--radius ≥ 6px` 時與現行結果完全相同，所以 violet、ocean、forest（8px）與 neutral（6px）的 `lg／md／sm` 不變。唯一外溢：裸 `rounded` 改寫後，neutral preset 下 `Checkbox` 等由 4px 變 2px。其他選項：(b) 維持現行公式，接受按鈕與輸入框 0px、checkbox 4px（就是原型畫面）。**這一項的結果你沒看過，見待問 Q1、Q2**                                                                                                                      |
| D4  | ring 與 primary 不同色                                               | **允許預設 preset 的 ring ≠ primary**。把測試 `ring always equals primary` 改寫成兩條：五個 preset 的 ring 對 `background`、`card`、`muted`、`secondary` 都 ≥ 3:1；violet、neutral、ocean、forest 的 ring 仍＝primary                                   | `ThemeTokens` 本來就有獨立的 `ring` key，型別不用改。`createTheme()`、theme file、CLI 仍讓 ring＝primary（見 D6），不需要新增 `ring` 欄位。實算：松煙 light ring 對四種底 4.46／4.46／4.02／3.84；dark 7.35／6.82／6.04／5.64；現有四個 preset 最低是 violet dark 的 3.03，全部通過                                                                                                                                                                                                                                |
| D5  | focus 指示的實際強度（1px、30–40% 透明度）                           | **本 change 不改任何 focus class，另開 change 處理**                                                                                                                                                                                                    | 這是既有落差，不是本次造成（坑 9）。要修就得統一約 34 處 class，等於重做整個元件庫的 focus 樣式，風險與驗證面都超過一個主題變更。本 change 只保證 token 層級的非文字對比（AC-28），實測值記入 follow-up。其他選項：納入本 change 成為獨立切片——能讓赭色 ring 真的看得見，但範圍大幅擴張                                                                                                                                                                                                                            |
| D6  | `createTheme()`／theme file 以什麼為底                               | **釘在 violet（也就是 0.23.1 的 `defaultTheme`）；同樣輸入的輸出與 0.23.1 逐字相同**                                                                                                                                                                    | 品牌 consumer 不會被悄悄改色（坑 5）；ark-crm 重跑 `theme apply` 得到同一份檔案；也符合 memory「共用產品色相配方未定前不跑 `theme apply`」——品牌主題要不要改用暖灰底，是那個配方決策的事，不在這裡。其他選項：(b) 改以新預設為底——所有 `createTheme()` 使用者升版即變暖灰，且 `radius`、`ring` 的寫死值要一起重訂                                                                                                                                                                                                  |
| D7  | 狀態色（success／warning／destructive／info 的 solid、soft、border） | **維持不動**                                                                                                                                                                                                                                            | 每組 fg/bg 是自成一對、已有測試保護的 AA 組合，跨 preset 共用；搭暖中性色不影響對內對比。目視搭配放進視覺證據（AC-38）                                                                                                                                                                                                                                                                                                                                                                                             |
| D8  | `accent`                                                             | **預設主題改為暖中性**：light `40 12% 93%`／前景 `24 10% 12%`；dark `24 7% 17%`／前景 `40 15% 94%`。其他 preset 不動                                                                                                                                    | 元件庫裡 `accent` 實際是 hover 底色（坑 10）；保留青綠會讓表格選單 hover 成為畫面上最搶眼的色塊。前景對比 14.3:1 與 12.4:1。其他選項：維持青綠。**原型未涵蓋，見待問 Q3**                                                                                                                                                                                                                                                                                                                                          |
| D9  | 圖表調色盤                                                           | **`chart-1` 用赭色，但 dark 值由原型的 `32 75% 55%` 調為 `28 65% 48%`；`chart-3` 由琥珀改為橄欖（light `70 45% 38%`、dark `70 45% 55%`）；`chart-2／4／5` 不動**                                                                                        | 解決坑 7。調整後任兩色最小 ΔE00 是 light 28.8、dark 26.4（現行 13.2、14.2）；`chart-1` 對 `warning` 是 18.7／17.4。橄欖與赭色的實際觀感要在視覺證據確認，值可在 Design 微調，但 AC-30 的門檻不能放寬。其他選項：(b) 只改 `chart-1`——dark 撞色；(c) 五色整組重新設計——範圍過大                                                                                                                                                                                                                                      |
| D10 | presence 色（`status-online／offline／busy／away`）                  | **維持不動**                                                                                                                                                                                                                                            | 語意色、面積只有幾個像素；`status-offline` 是冷灰，在暖色調上差異不可察                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| D11 | 其他三個 preset 是否連帶調整                                         | **token 值不動**。`Card` 預設無陰影是元件層的改變，會跨所有 preset 生效                                                                                                                                                                                 | 只有預設主題被點名為問題。D2 選 (C) 才能讓其他 preset 保留卡片陰影。另一個外溢見 D3（neutral 下裸 `rounded` 的元件 4px → 2px）                                                                                                                                                                                                                                                                                                                                                                                     |
| D12 | `gradient-primary`／`gradient-mesh` 與 `variant="gradient"`          | **本 change 不動，另開 issue**                                                                                                                                                                                                                          | 寫死的紫色漸層是 consumer 明確選用的裝飾 variant（快照：ark-crm 22 處、ark-rendoc-web 10 處、ark-harvest 5 處相關用法）。改成跟主色走會讓墨色主題下的漸層幾乎是平的，要不要保留這個 variant 是另一個設計題                                                                                                                                                                                                                                                                                                         |
| D13 | light 模式主要按鈕的 hover 幾乎不可辨（1.08:1）                      | **本 change 接受，另開 change**                                                                                                                                                                                                                         | 現行 neutral preset 已是同樣狀況（1.14:1）。試算過改成「往白色混」可到 1.36:1，但這個方向無法只套在松煙：任何覆寫 `--primary` 的品牌 consumer 也會被套到，白字對比會掉到 AA 以下，重演 #27。安全的作法需要重新設計 hover token，超出主題變更                                                                                                                                                                                                                                                                       |
| D14 | `@arkite-ui/core/tokens`（hex，給 React Native）                     | **本 change 不動，另開 change**                                                                                                                                                                                                                         | 它現在就與 CSS 預設不同色（`#9333ea` 對 `#6a4dff`），且有「語意色必須取自 primitives 色階」的測試；要對齊松煙得先新增暖色階 primitives。連帶：Storybook 的「Design Tokens → Contrast Audit」頁稽核的是這組 hex，不會反映松煙，文件要寫清楚                                                                                                                                                                                                                                                                         |
| D15 | `arkite-ui init` 的樣板                                              | **不再寫死紫色**：產生的 `src/lib/theme.ts` 改為註解範例，CSS 樣板的註解不再以 `250 100% 65%` 當示範值                                                                                                                                                  | 否則新專案照 init 走仍是紫色（坑 6），新預設等於沒生效                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| D16 | 版本，以及與 MR !20 的先後                                           | **minor**。**!20 先合併並單獨發版；本 change rebase 之後，用下一個 minor 發出**                                                                                                                                                                         | 0.x 下 caret 不跨 minor，所有查到的 consumer 都是 `^0.23.x`，minor 是唯一不會讓人意外換臉的層級；patch 會直接流進所有 consumer，major 會變成 1.0.0。分開發版讓 consumer 可以先拿 tree-shaking 而不必同時處理視覺變更，也避免兩個 Full change 的回退綁在一起。!20 已四輪 SHIP，等待成本低。其他選項：兩者同一版                                                                                                                                                                                                     |
| D17 | 遷移文件與通知                                                       | **`MIGRATION.md` 新增一段；changeset 內文含「Breaking (visual)」與「Downstream」段，逐一點名 2.3 節的 consumer 與各自會看到的差異；各 consumer 以自己 repo 的 child change 做升版與目視確認**                                                           | 沿用 0.23.0、0.23.1 的寫法。Producer 發版與 consumer 採用是兩個狀態，分開追蹤。切回寫法見第 6 節                                                                                                                                                                                                                                                                                                                                                                                                                   |
| D18 | 驗收方式                                                             | **三層**：(1) 純運算的不變量測試（對比、色差、四處預設值同步、`createTheme` 穩定性），進 CI；(2) 真瀏覽器的 computed style 測試（圓角、陰影、token 值），進 CI；(3) 一次性的對照截圖集加逐元素 computed style 比對，存在 change 目錄，由人在閘門 B 目視 | 「好不好看」只能人看，但「2px、無陰影、切回後完全一樣」可以機器驗。常駐的截圖回歸（`toHaveScreenshot` 基準檔、字型渲染的確定性、基準更新流程）是新的基礎建設，另開 change。第 (2) 層需要一個會載入樣式的瀏覽器測試 project，可行性在 Build 第一步確認                                                                                                                                                                                                                                                              |
| D19 | landing 與 Storybook 外框                                            | **只修事實性文字**：`site/index.html` 的 preset 區塊（數量、名稱、Default 的描述與色票）。landing 自己的 `--brand: #6a4dff` 色票、Storybook manager 的紫色字標不動                                                                                      | landing 改版已明確排除。但這表示 Arkite UI 自己的識別色（紫）與元件庫預設（墨）會不一致一段時間。**見待問 Q3**                                                                                                                                                                                                                                                                                                                                                                                                     |

## 4. 驗收條件

用語：

- 「基準」指 git tag `v0.23.1` 的內容（或 npm 上的 `@arkite-ui/core@0.23.1` tarball）。
- 「預設主題」指只 import `@arkite-ui/core/styles.css`、沒有任何覆寫的狀態。
- 「對比」是 WCAG 2.1 對比值；「ΔE00」是 CIEDE2000 色差。
- 下列條件假設第 3 節的建議全數採納。

### A. 預設 token

- **AC-01** WHEN consumer 處於預設主題 THE SYSTEM SHALL 使 `:root` 下每一個附錄 A「light」欄 CSS 變數的值、以及 `.dark` 下每一個「dark」欄變數的 computed 值，與附錄 A 逐字相等；`--radius` 只在 `:root` 宣告、於 `.dark` 經繼承取得（與 0.23.1 結構相同），不在 `.dark` 重複宣告。
- **AC-02** `[property]` WHEN 比對 `themePresets.default` 與 `src/styles/index.css` THE SYSTEM SHALL 使 `ThemeTokens` 的每一個 key 在 light 與 dark 的值，與 `:root`／`.dark` 的同名變數逐字相等。
- **AC-03** WHEN consumer 處於預設主題的 light 模式 THE SYSTEM SHALL 使 `--background` 與 `--card` 都是 `0 0% 100%`（白底，不做米色底）。
- **AC-04** WHEN 比對預設主題與基準 THE SYSTEM SHALL 使以下變數逐字相同：`success`、`warning`、`destructive`、`info` 四組的 solid、foreground、soft、soft-foreground、border；`status-online／offline／busy／away`；`chart-2`、`chart-4`、`chart-5`；`--font-sans`、`--font-mono`；`--shadow-xs` 到 `--shadow-2xl` 與三個 `--shadow-sticky-*`。
- **AC-05** WHEN 檢查預設主題 light 與 dark 的 `primary`、`primary-foreground`、`secondary`、`secondary-foreground`、`accent`、`accent-foreground`、`background`、`foreground`、`card`、`card-foreground`、`muted`、`muted-foreground`、`border`、`input` THE SYSTEM SHALL 使每個值的 HSL 飽和度 ≤ 20%；且附錄 A 標為「變更」的值之中，赭色（色相 25° 到 35°、飽和度 ≥ 50%）只出現在 `ring` 與 `chart-1`（依 AC-04 不動的 `warning` 系狀態色不在此限）。
- **AC-06** WHEN 檢查 `src/styles/` 下所有 CSS 與附錄 A THE SYSTEM SHALL 不定義也不覆寫 `--color-foson-brand`，且沒有任何值換算成 hex 後等於 Foson 色票 `#85301F`、`#63261A`、`#DD5F37`、`#C8822F`。

### B. 圓角

- **AC-07** `[property]` WHEN `--radius` 為任意長度 r（0 ≤ r ≤ 32px）THE SYSTEM SHALL 使 `rounded-lg` 的計算值＝r、`rounded-md`＝max(r − 2px, min(r, 2px))、`rounded-sm`＝max(r − 4px, min(r, 2px))，三者滿足 0 ≤ sm ≤ md ≤ lg；且 r ≥ 6px 時 md 與 sm 等於基準公式的結果（r − 2px、r − 4px）。
- **AC-08** WHEN 在預設主題渲染 `Button`（`size` 為 sm、md、lg、icon）、`Input`、`Select` trigger、`Card`、`Checkbox` 的方框、`SegmentedControl` 的選項、`Kbd`、`InlineCode` THE SYSTEM SHALL 使每個元素四個角的 computed `border-radius` 都是 `2px`。
- **AC-09** WHEN 在預設主題渲染 `Avatar`（`variant="circle"`）、`Toggle` 的軌道與 thumb、`Tabs` 的 `pills` trigger、`StatusDot`、`SheetSelect` 的底部面板 THE SYSTEM SHALL 使它們的 computed `border-radius` 與基準相同（前四者為全圓，`SheetSelect` 面板上緣 16px）。
- **AC-10** WHEN 套用 `violet.css`（`--radius: 0.5rem`）後渲染 AC-08 清單 THE SYSTEM SHALL 使每個元素的 computed `border-radius` 與基準相同（例：`Button` md 為 6px、`Card` 為 8px、`Checkbox` 方框為 4px）。
- **AC-11** WHEN 讀取 `@arkite-ui/core/tailwind` preset 的 `borderRadius.lg／md／sm` THE SYSTEM SHALL 使其運算式與 `styles.css` 的 `--radius-lg／md／sm` 等價（同一個 r 得到同一個結果）。

### C. 層次

- **AC-12** WHEN 渲染未傳 `shadow` 的 `<Card>` THE SYSTEM SHALL 使其 computed `box-shadow` 為 `none`，且四邊有 1px 實線邊框、顏色為 `--border`。
- **AC-13** WHEN 渲染 `<Card shadow="sm">`、`"md"`、`"lg"` THE SYSTEM SHALL 使 computed `box-shadow` 與基準相同；`shadow="none"` 時為 `none`；`bordered={false}` 時沒有邊框。
- **AC-14** WHEN `Card` 帶 `onClick` 或 `hoverable` THE SYSTEM SHALL 仍帶有 hover 時的 `shadow-md` 樣式 class（與基準相同）。
- **AC-15** WHEN 開啟 `Popover`、`DropdownMenu`、`Combobox` 選單、`DatePicker` 面板、`Modal`、`Drawer`、`Toast`、`Tooltip`、`CommandPalette` THE SYSTEM SHALL 使浮層容器的 computed `box-shadow` 與基準相同，且不是 `none`。
- **AC-16** WHEN consumer 自己寫 `shadow-xs`、`shadow-sm`，或渲染 `Button`（`primary`、`destructive`）、`Tabs` `default` variant 的選中 trigger、`SegmentedControl` 的選中項、`ViewToggle` 的選中項、`Toggle` 的 thumb、`Kbd`、`StatCard` 的三個 variant THE SYSTEM SHALL 使 computed `box-shadow` 與基準相同。

### D. Theme API、preset、CLI

- **AC-17** WHEN 讀取 `themePresets` THE SYSTEM SHALL 提供恰好五個 key：`default`、`violet`、`neutral`、`ocean`、`forest`；`themePresets.violet` 與匯出的 `violetTheme` 是同一個物件，`name` 為 `'violet'`，light 與 dark 的每個 token 與基準的 `defaultTheme` 逐字相等。
- **AC-18** WHEN 比對 `neutralTheme`、`oceanTheme`、`forestTheme` 與基準 THE SYSTEM SHALL 使每個 token 逐字相等。
- **AC-19** `[property]` WHEN 以任意合法的 `CreateThemeOptions`（`primary` 為 3 或 6 位 hex；`accent`、`radius`、`name` 可有可無）呼叫 `createTheme()` THE SYSTEM SHALL 回傳與基準版本同樣輸入時深度相等的結果；`themeFileToCSS()` 的輸出字串逐字相等。
- **AC-20** WHEN 對內容為 `{"name":"Ark CRM","primary":"#2563eb","radius":"0.5rem"}` 的檔案執行 `arkite-ui theme apply --print` THE SYSTEM SHALL 輸出與基準版本逐字相同的 CSS。
- **AC-21** WHEN consumer 在 `styles.css` 之後 `@import '@arkite-ui/core/themes/violet.css'` THE SYSTEM SHALL 使 `:root` 與 `.dark` 下全部 `ThemeTokens` 變數、`--chart-1`、`--chart-3` 的值等於基準的預設值。
- **AC-22** `[property]` WHEN 比對 `themes/violet.css` 與 `violetTheme` THE SYSTEM SHALL 使該檔涵蓋 `ThemeTokens` 的每一個 key，且 light 與 dark 的每個值逐字相等。
- **AC-23** WHEN 檢查 `pnpm pack` 產出的 tarball THE SYSTEM SHALL 含有 `violet.css`，且 `package.json` 的 `exports` 有 `./themes/violet.css`，使安裝該 tarball 的專案能解析 `@arkite-ui/core/themes/violet.css`。
- **AC-24** WHEN 在空專案執行 `arkite-ui init` THE SYSTEM SHALL 使產生的所有檔案都不含字串 `#635bff`、`#00d4aa`、`250 100% 65%`，且 `createTheme(` 只出現在註解內。
- **AC-25** WHEN 重新產生 `api-report.txt` 並與基準比對 THE SYSTEM SHALL 只有三處差異：新增 `violetTheme`；`ThemePresetName` 多出 `"violet"`；`themePresets` 的型別多出 `violet`。其餘匯出與 Props（含 `CardProps.shadow` 的型別）不變。
- **AC-40** WHEN 開啟 Storybook THE SYSTEM SHALL 在工具列 Theme 選單列出五個 preset、初始值為 `default`；切到 `violet` 時 `:root` 的 `--primary` 為 `250 100% 65%`。

### E. 對比與可及性

- **AC-26** `[property]` WHEN 檢查五個 preset 的 light 與 dark THE SYSTEM SHALL 使 `presets.test.ts` 既有的 14 組背景／前景配對對比都 ≥ 4.5:1。
- **AC-27** WHEN 檢查預設主題的 light 與 dark THE SYSTEM SHALL 使以下文字對比都 ≥ 4.5:1：`muted-foreground` 對 `background`、`card`、`secondary`；`foreground` 對 `muted`、`secondary`；`primary`（當文字色）對 `background`、`card`、`muted`。
- **AC-28** `[property]` WHEN 檢查五個 preset 的 light 與 dark THE SYSTEM SHALL 使不透明的 `ring` 對 `background`、`card`、`muted`、`secondary` 的對比都 ≥ 3:1。
- **AC-29** WHEN 檢查 preset THE SYSTEM SHALL 使 `violet`、`neutral`、`ocean`、`forest` 的 `ring` 等於各自的 `primary`；且五個 preset 的 `primary`／`destructive` hover 色（主色在 oklab 混 12% 黑）對各自 foreground 的對比都 ≥ 4.5:1。
- **AC-30** WHEN 檢查預設主題的 light 與 dark THE SYSTEM SHALL 使 `chart-1` 到 `chart-5` 任兩色的 ΔE00 ≥ 15；`chart-1` 對 `warning`、對 `destructive` 的 ΔE00 都 ≥ 15；`chart-1` 與 `chart-3` 對 `background`、對 `card` 的對比都 ≥ 3:1。

### F. 文件、生成檔、公開門面

- **AC-31** WHEN 閱讀 `DESIGN.md` THE SYSTEM SHALL 滿足：不再把 `primary` 描述為 violet、不再把 `accent` 描述為 teal；不再出現「`--radius` (0.5rem)」與「Cards sit at `xs/sm`」；寫明預設主題的 `--radius` 是 `0.125rem`、卡片以邊線分層而陰影保留給浮層、`ring` 可與 `primary` 不同色；列出五個 preset；寫明切回 violet 的 `@import` 寫法；寫明 `createTheme()` 以 violet 的中性色為底；寫明 Contrast Audit 頁稽核的是 `@arkite-ui/core/tokens` 而非 CSS 主題。
- **AC-32** WHEN 在乾淨 checkout 執行 `pnpm build` 與 `pnpm vitest run src/api-surface.test.ts` THE SYSTEM SHALL 測試通過，且 `git status` 顯示 `llms.txt`、`llms-full.txt`、`api-report.txt` 沒有變動。
- **AC-33** WHEN 搜尋 repository（排除 `CHANGELOG.md`、`MIGRATION.md`、`changes/`、`node_modules`、建置產物）THE SYSTEM SHALL 使 `Stripe-inspired` 出現的每一行都同時含 `violet` 或 `Violet`；`README.md`、`src/stories/docs/ThemeSystem.mdx`、`src/stories/docs/ChartIntegration.mdx`、`ARCHITECTURE.md`、`site/index.html` 的 preset 區塊都列出五個 preset，且不把 `250 100% 65%` 或紫色寫成預設主題的值。
- **AC-34** WHEN 閱讀 `MIGRATION.md` THE SYSTEM SHALL 有一段對應本次版本，內容含：(a) 變更清單——主色、中性色、`ring`、`--radius`、`Card` 預設無陰影、`accent`、`chart-1`、`chart-3`；(b) 切回寫法 `@import '@arkite-ui/core/themes/violet.css'` 與它必須放在 `styles.css` 之後；(c) 卡片陰影要逐處傳 `shadow="sm"` 才會還原；(d) `createTheme()` 與 `arkite.theme.json` 使用者的 token 不受影響；(e) `applyTheme(themePresets.violet)` 不會還原 `chart-1`、`chart-3`。
- **AC-35** WHEN 檢查 `.changeset/` THE SYSTEM SHALL 有一個宣告 `'@arkite-ui/core': minor` 的 changeset，內文含「Breaking (visual)」說明、切回寫法與「Downstream」段；`pnpm changeset status --since=origin/main` 通過。
- **AC-36** WHEN MR pipeline 執行 THE SYSTEM SHALL 通過 `lint`、`typecheck`、`test`、`format`、`audit`、`size`、`smoke:next`、`keyboard:browser`、`changeset:check` 與 React 19 矩陣；WHILE MR !20 已合併 THE SYSTEM SHALL 另外通過 `pnpm verify:treeshake`，且不調高其門檻。
- **AC-37** WHEN 檢查 `pnpm pack` 產出的 tarball 與 `package.json` THE SYSTEM SHALL 不含 `changes/` 下任何檔案，且 `size-limit` 的各項上限不高於基準。

### G. 視覺證據（閘門 B 需人工目視）

- **AC-38** WHEN change 進入閘門 B THE SYSTEM SHALL 在 `changes/2026-12-04-default-theme-soot/04-verify/evidence/` 提供對照截圖集與可重跑的腳本及指令：固定頁面清單 ×｛基準、預設主題、預設主題加 `violet.css`｝×｛light、dark｝，視窗 1440×900。清單至少含：依原型元件清單重組的訂單頁；`Card` 與 `StatCard` 各 variant；`Button` 全部 variant 的常態、hover、focus-visible；表單（`Input` focus、`Checkbox`、`Toggle`、收合的 `Select` 與開啟的 `Combobox`——原生 `<select>` 的展開清單由作業系統繪製，無法截圖也不吃 token）；`DataTable`（選取列、欄位選單 hover）；`Tabs` 三個 variant；`SegmentedControl`；`Alert`、`Badge`、`Toast` 的四種狀態；`Modal`；`Popover` 與 `DropdownMenu`；`Sidebar` 的作用中項；`Calendar` 與 `DatePicker`；五色圖表；`StatusDot`。
- **AC-39** WHEN 對 AC-38 的頁面清單，比對「預設主題加 `violet.css`」與「基準」THE SYSTEM SHALL 使每個元素的 computed `color`、`background-color`、四邊 `border-color`、四角 `border-radius`、`outline-color` 相同；computed `box-shadow` 的差異只出現在未傳 `shadow` 的 `Card` 根元素。

## 5. 資安觸發標注

逐項比照 `SECURITY-STANDARDS.md` 的觸發點：

| 觸發點                | 是否觸發 | 說明                                                                                        |
| --------------------- | -------- | ------------------------------------------------------------------------------------------- |
| 認證／token（§3）     | 無       | 不涉及                                                                                      |
| 資源存取控制（§2.1）  | 無       | 純樣式與靜態設定，沒有資源或租戶邊界                                                        |
| CI 憑證（十三）       | 無       | 可能新增一個瀏覽器測試的執行步驟，不使用任何憑證；發版沿用既有 Trusted Publishing，流程不變 |
| CSRF（十四）          | 無       | 不涉及                                                                                      |
| 上傳／webhook（十五） | 無       | 不涉及                                                                                      |
| AI／LLM（十六）       | 無       | `llms.txt` 是生成的靜態文件，沒有模型呼叫                                                   |

沒有需要反向 AC 的資安項目。與本 change 相關的非資安防線已寫成 AC：品牌規則（AC-06）、不外洩 change 文件到 npm 套件（AC-37）、品牌 consumer 不被悄悄改色（AC-19、AC-20）。

**公開門面標注**（對外動作，每一組都需另行授權）：

- npm 套件頁面與 `README.md`。
- `ui.foson.co`：GitHub mirror 的 `main` 一推就部署 landing 與 Storybook；Storybook 預設外觀會變。
- `starter.foson.co`：`pnpm release:finish` 的金絲雀步驟會把 starter 升版並推上 `main`；starter 沒有自訂主題，公開站會直接換臉。
- 對外文字不使用「AI 生成介面」這類對他人作品的評語；changeset 與 README 只描述改了什麼與如何切回。

## 6. 風險與未決

**切回舊觀感的寫法（採納 D1、D2 時）：**

```css
@import '@arkite-ui/core/styles.css';
@import '@arkite-ui/core/themes/violet.css';
```

這會還原顏色、圓角、`chart-1`、`chart-3`。卡片陰影要另外在需要的 `Card` 傳 `shadow="sm"`。

**風險：**

| 風險                                                                      | 影響                                        | 處理                                                                                 |
| ------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| Wilson 沒看過真正落地後的畫面（坑 1、2、3）                               | 閘門 B 才發現觀感不對，回到 Proposal        | 待問 Q1：建議在 Build 的第一個切片完成後先出一版截圖給 Wilson 看，再繼續後面的切片   |
| 混合狀態的 consumer：冷灰中性色、藍色主色，配上無陰影卡片與赭色 `chart-1` | ark-crm、mutant-go 升版後是「一半舊一半新」 | changeset 的 Downstream 段逐一寫明；各 repo child change 目視確認                    |
| light 主要按鈕 hover 變弱（坑 8）                                         | 互動回饋變差，不違反 WCAG                   | D13；記入 follow-up                                                                  |
| focus ring 實際對比不到 3:1（坑 9）                                       | 既有落差延續；赭色識別很淡                  | D5；記入 follow-up，本 change 不宣稱通過 1.4.11                                      |
| 主色訊號變弱（坑 15）                                                     | 選中、作用中狀態較不醒目                    | 視覺證據逐項檢查；發現不可接受者回到 Proposal 增列 AC                                |
| 橄欖色 `chart-3` 與赭色的搭配只有數字驗過                                 | 可能數字過關但不好看                        | 值可在 Design 微調，門檻不放寬                                                       |
| 瀏覽器 computed style 測試需要新的 vitest project                         | 可行性未實證                                | Build 第一步確認；不可行時改以編譯後 CSS 的規則文字斷言，並在 `03-build.md` 記錄偏差 |
| 與 !20 的生成檔衝突                                                       | rebase 時 `llms*.txt` 衝突                  | 重新生成，不手動合併（AC-32）                                                        |
| Arkite UI 自身識別色與預設主題不一致                                      | landing 與 Storybook 外框是紫色，元件是墨色 | D19、待問 Q3                                                                         |

**舊資料相容：** 沒有資料遷移。已提交的 `arkite-theme.css`（ark-crm）在 D6 下重跑結果不變。

**效能：** 新增一個 preset 物件與一個靜態 CSS 檔；`size-limit` 上限不調高（AC-37）。

## 7. 待問清單（無法從 repo 判斷，需要 Wilson 回答）

| #   | 問題                                                                                                                                                             | 為什麼問                                                              | 建議                                                                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Q1  | 原型裡的「無陰影」沒有生效、圓角實際是 2px／0px／4px 混合。是否同意以實作後的真實截圖重新確認觀感，再讓 Build 往下走？                                           | 你核准的畫面與本 change 會做出來的畫面不是同一張（坑 1、2）           | 同意；在切片 S1 到 S3 完成後設一個非正式的目視檢查點                    |
| Q2  | 圓角要「一律 2px」（D3 建議），還是保留原型實際呈現的「卡片 2px、按鈕與輸入框 0px」？                                                                            | 兩者都說得通，差別是觀感取捨；你看過的是後者                          | 一律 2px，並修掉 checkbox 4px 的反轉                                    |
| Q3  | 原型沒涵蓋的兩個顏色決定：`accent` 是否改成暖中性（D8）？Arkite UI 自己的識別色（landing 的 `--brand`、Storybook 字標的 `#6a4dff`）是否要跟著換、何時換（D19）？ | 前者影響表格選單 hover 的觀感；後者是產品識別，不屬於元件庫 token     | `accent` 改暖中性；識別色本 change 不動，併入之後的 landing 改版        |
| Q4  | 發版時 `starter.foson.co` 要直接換成松煙，還是先在 starter 釘 `violet.css`、之後再換？                                                                           | `release:finish` 會自動推 starter；那是公開站，也是另一個 repo 的變更 | 直接換（starter 本來就是展示預設觀感用的），但要在 Release 階段另行授權 |

## 附錄 A：預設主題（松煙）token 表

AC-01 的唯一依據。值為 HSL triplet。「來源」欄：`原型` 表示 Wilson 選定的原型值，原樣採用；`調整` 表示本文件提出、與原型不同的值（理由見對應決策點）；`不變` 表示與基準相同。未列出的變數（四組狀態色的全部 token、`status-*`）一律與基準相同（AC-04）。

| 變數                     | light         | 來源                            | dark          | 來源                            |
| ------------------------ | ------------- | ------------------------------- | ------------- | ------------------------------- |
| `--primary`              | `24 10% 13%`  | 原型                            | `40 15% 94%`  | 原型                            |
| `--primary-foreground`   | `40 20% 97%`  | 原型                            | `24 10% 10%`  | 原型                            |
| `--secondary`            | `40 12% 93%`  | 原型                            | `24 7% 17%`   | 原型                            |
| `--secondary-foreground` | `24 10% 22%`  | 原型                            | `0 0% 95%`    | 不變                            |
| `--accent`               | `40 12% 93%`  | 調整（D8）                      | `24 7% 17%`   | 調整（D8）                      |
| `--accent-foreground`    | `24 10% 12%`  | 調整（D8）                      | `40 15% 94%`  | 調整（D8）                      |
| `--background`           | `0 0% 100%`   | 不變                            | `24 8% 8%`    | 原型                            |
| `--foreground`           | `24 10% 12%`  | 原型                            | `0 0% 95%`    | 不變                            |
| `--muted`                | `40 12% 95%`  | 原型                            | `24 7% 15%`   | 原型                            |
| `--muted-foreground`     | `28 6% 38%`   | 原型                            | `30 6% 62%`   | 原型                            |
| `--card`                 | `0 0% 100%`   | 不變                            | `24 7% 11%`   | 原型                            |
| `--card-foreground`      | `24 10% 12%`  | 原型                            | `0 0% 95%`    | 不變                            |
| `--border`               | `35 10% 87%`  | 原型                            | `24 7% 20%`   | 原型                            |
| `--input`                | `35 10% 80%`  | 原型                            | `24 7% 25%`   | 原型                            |
| `--ring`                 | `30 70% 40%`  | 原型                            | `32 75% 55%`  | 原型                            |
| `--radius`               | `0.125rem`    | 原型                            | `0.125rem`    | 原型                            |
| `--chart-1`              | `30 70% 42%`  | 原型                            | `28 65% 48%`  | 調整（D9；原型為 `32 75% 55%`） |
| `--chart-2`              | `168 80% 45%` | 不變                            | `168 80% 55%` | 不變                            |
| `--chart-3`              | `70 45% 38%`  | 調整（D9；基準為 `38 92% 50%`） | `70 45% 55%`  | 調整（D9；基準為 `38 92% 55%`） |
| `--chart-4`              | `280 65% 60%` | 不變                            | `280 65% 68%` | 不變                            |
| `--chart-5`              | `200 80% 50%` | 不變                            | `200 80% 58%` | 不變                            |

與原型的差異共三組：`accent`（原型未改，仍是青綠）、dark 的 `chart-1`、`chart-3`。原型另把 `--shadow-xs`、`--shadow-sm` 設為無，本文件不採用（D2），改由 `Card` 的預設 prop 達成。

Design 可以在維持觀感下微調這張表，但每次微調都要修訂本附錄（Proposal revision 加一），且不得使第 4 節 E 組的任何門檻失效。

### 以本表計算的對比（供查核）

| 項目                                                             | light                  | dark                        |
| ---------------------------------------------------------------- | ---------------------- | --------------------------- |
| `primary-foreground` 對 `primary`                                | 15.12                  | 15.42                       |
| `secondary-foreground` 對 `secondary`                            | 10.08                  | 12.61                       |
| `foreground` 對 `background`                                     | 16.55                  | 16.43                       |
| `muted-foreground` 對 `muted`／`background`／`card`／`secondary` | 5.53／6.15／6.15／5.30 | 5.69／6.93／6.43／5.32      |
| `accent-foreground` 對 `accent`                                  | 14.26                  | 12.42                       |
| 14 組配對中的最低值                                              | 4.59（`info`，不變）   | 4.60（`destructive`，不變） |
| `ring` 對 `background`／`card`／`muted`／`secondary`             | 4.46／4.46／4.02／3.84 | 7.35／6.82／6.04／5.64      |
| `primary` hover 色對 `primary-foreground`                        | 16.34                  | 10.78                       |
| `primary` hover 色對常態主色（亮度比，見 D13）                   | 1.08                   | 1.43                        |
| `chart-1..5` 任兩色最小 ΔE00                                     | 28.8                   | 26.4                        |
| `chart-1` 對 `warning`／`destructive` 的 ΔE00                    | 18.7／22.1             | 17.4／22.1                  |
| `chart-1`、`chart-3` 對 `background`                             | 4.10、3.67             | 5.33、9.17                  |

> **Proposal revision 2**（2026-12-04）：閘門 B 裁決（Wilson：「都依照你的建議處理」）。行為不變的措辭修訂兩處：AC-01 明訂 dark 的 `--radius` 以繼承取得（round 01 H-1）；AC-38 的「原型的訂單頁」改為依原型元件清單重組、「開啟的 `Select`」改為收合的 `Select` 加開啟的 `Combobox`（round 01 H-3）。不改變任何實作或其他 AC；受影響下游：`ac-status.json` 的 AC-38。
