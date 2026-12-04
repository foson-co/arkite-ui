# 01 Design：預設主題改為「松煙」

revision: 1
based_on_proposal_revision: 1

本文件假設閘門 A 採納 Proposal 第 3 節的全部建議（D1 到 D19）。任一項改判時先修訂 Proposal，再修訂本文件。受改判影響最大的是 D2（陰影落地方式）、D3（圓角公式）、D6（`createTheme` 的基底）。

## 1. 現行架構

預設主題從定義到畫面的路徑，以及四份彼此獨立的值：

```text
src/styles/index.css
  :root / .dark        raw token（HSL triplet）       ← 真正生效的預設值
  @theme               --color-* = hsl(var(--x))      → Tailwind utility（bg-primary …）
                       --radius-lg/md/sm = calc(...)  → rounded-lg/md/sm
                       --shadow-xs … --shadow-2xl     → shadow-* （值在 build 時內聯，執行期不可覆寫）

src/theme/presets.ts   defaultTheme（index.css 的 TS 複本，只含 ThemeTokens 的 36 個 key）
  ├─ create-theme.ts   createTheme() 以 defaultTheme 為底 → theme-file.ts → cli/theme.mjs
  ├─ apply-theme.ts    applyTheme() 寫 inline style；themeToCSS() 輸出字串
  └─ .storybook/preview.ts  工具列切 preset 時呼叫 applyTheme / applyDarkTheme

src/tailwind-preset.ts 重複 radius 公式與 boxShadow（@arkite-ui/core/tailwind）
src/tokens/colors.ts   hex 值（@arkite-ui/core/tokens），與上面三者不同色，本 change 不動
```

三個要記住的事實：

1. **`ThemeTokens` 不是預設主題的全部。** `--chart-1..5`、`--status-*`、陰影、`Card` 的預設 prop 都不在裡面，任何只操作 `ThemeTokens` 的 API（`applyTheme`、`themeToCSS`、`createTheme`）都碰不到它們。
2. **陰影是 build 時決定的。** Tailwind v4 把 `--shadow-*` 的值內聯進 `.shadow-*` 規則（原型產物驗證：`.shadow-sm{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000000f), …}`），所以執行期切主題無法改陰影。
3. **裸 `rounded` 不走 token。** Tailwind v4 輸出 `.rounded{border-radius:.25rem}`。

Consumer 接上預設主題的四種方式（Proposal 2.3）：只 import `styles.css`；import 後再疊一份產生的 `arkite-theme.css`；執行期 `applyTheme(createTheme(...))`；自帶整份 `@theme` 不 import 官方樣式。

## 2. 目標模型與不變量

### 2.1 模型

- **預設主題**＝`index.css` 的 `:root`／`.dark`，值為 Proposal 附錄 A。`defaultTheme`（`themePresets.default`）是它在 `ThemeTokens` 範圍內的鏡像，`name` 維持 `'default'`。
- **violet preset**＝基準（`v0.23.1`）的 `defaultTheme`，逐字搬到 `violetTheme`，`name: 'violet'`。它有兩個載體：TS 物件，以及靜態檔 `src/styles/themes/violet.css`。後者另外帶 `--chart-1`、`--chart-3` 的基準值。
- **品牌主題的基底**＝`violetTheme`。`createTheme()` 的展開來源由 `defaultTheme` 改為 `violetTheme`，其餘邏輯一字不動。
- **層次**是元件預設，不是 token：`Card` 的 `shadow` 預設值由 `'sm'` 改 `'none'`。
- **圓角**的衍生公式改為有下限的版本，並把元件內的裸 `rounded` 換成走 token 的 `rounded-sm`。

### 2.2 不變量

| ID   | 不變量                                                                                           | 對應 AC               |
| ---- | ------------------------------------------------------------------------------------------------ | --------------------- |
| I-1  | `index.css` 的 `:root`／`.dark` 與 `defaultTheme` 在 `ThemeTokens` 的每個 key 上逐字相等         | AC-02                 |
| I-2  | `violetTheme` 與基準的 `defaultTheme` 逐字相等；`neutral`、`ocean`、`forest` 與基準逐字相等      | AC-17、AC-18          |
| I-3  | `themes/violet.css` 與 `violetTheme` 逐字相等並涵蓋全部 key                                      | AC-22                 |
| I-4  | `createTheme(o)` 與 `themeFileToCSS(o)` 對任何合法輸入，輸出等於基準實作的輸出                   | AC-19、AC-20          |
| I-5  | 任一 preset、任一模式：14 組 fg/bg ≥ 4.5:1；`ring` 對四種底 ≥ 3:1；hover 色對 foreground ≥ 4.5:1 | AC-26、AC-28、AC-29   |
| I-6  | 非預設的四個 preset：`ring`＝`primary`                                                           | AC-29                 |
| I-7  | 任意 `--radius` r：0 ≤ sm ≤ md ≤ lg＝r；r ≥ 6px 時 md、sm 與基準公式相同                         | AC-07                 |
| I-8  | `tailwind-preset.ts` 的 `borderRadius` 與 `@theme` 的公式等價                                    | AC-11                 |
| I-9  | `--shadow-*` 的值與基準相同；除 `Card` 的預設值外，沒有任何元件的陰影 class 改變                 | AC-04、AC-13 到 AC-16 |
| I-10 | 預設主題的圖表五色任兩色 ΔE00 ≥ 15，`chart-1` 對 `warning`、`destructive` ≥ 15                   | AC-30                 |
| I-11 | 生成檔（`llms.txt`、`llms-full.txt`、`api-report.txt`）只由生成流程產生，重跑後無差異            | AC-32                 |

I-1、I-3、I-8 是這次新增的同步保護：四份預設值過去沒有任何測試綁在一起，這次改值最容易漏掉其中一份。

## 3. 契約

### 3.1 CSS 變數（`src/styles/index.css`）

- `:root`、`.dark`：依 Proposal 附錄 A 改值。該表沒列的變數不動。
- `@theme` 的 radius：

  ```css
  --radius-lg: var(--radius);
  --radius-md: max(calc(var(--radius) - 2px), min(var(--radius), 2px));
  --radius-sm: max(calc(var(--radius) - 4px), min(var(--radius), 2px));
  ```

  | `--radius`                   | lg   | md（基準 → 新）   | sm（基準 → 新）   |
  | ---------------------------- | ---- | ----------------- | ----------------- |
  | 0                            | 0    | −2px（夾成 0）→ 0 | −4px（夾成 0）→ 0 |
  | 2px（松煙）                  | 2px  | 0 → **2px**       | 0 → **2px**       |
  | 4px                          | 4px  | 2px → 2px         | 0 → **2px**       |
  | 6px（neutral）               | 6px  | 4px → 4px         | 2px → 2px         |
  | 8px（violet、ocean、forest） | 8px  | 6px → 6px         | 4px → 4px         |
  | 12px                         | 12px | 10px → 10px       | 8px → 8px         |

  r ≥ 6px 完全不變。r 介於 0 與 6px 之間的自訂主題，`sm`（r < 6px）與 `md`（r < 4px）會比基準大，上限 2px；這是消除負值與 0px 的必然結果，寫進 `MIGRATION.md`。

- `@theme` 的 `--shadow-*`、`--color-primary-hover`、`--color-destructive-hover`、字體、動效：不動。
- `@utility gradient-primary`、`gradient-accent`、`gradient-mesh`：不動（D12）。

### 3.2 `themes/violet.css`

- 路徑 `src/styles/themes/violet.css`；`package.json` 的 `exports` 新增 `"./themes/violet.css": "./src/styles/themes/violet.css"`。`files` 已含 `src/styles`，不用改。
- 內容：`:root { … }` 與 `.dark { … }` 兩個區塊。各含 `violetTheme` 該模式的全部 36 個 token，加上 `--chart-1`、`--chart-3` 的基準值。不含 `@theme`、不含 `@import`。
- 檔案直接提交，不新增生成腳本；與 `violetTheme` 的一致性由測試保證（I-3）。檔頭註明它由測試綁定、修改時要同步改 `presets.ts`。
- 使用方式：放在 `styles.css` 之後 import。選擇器的權重與 `styles.css` 相同，靠順序生效。

### 3.3 TypeScript API（`src/theme/`）

| 項目                                                                             | 變更                                                                                        |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `defaultTheme`                                                                   | 值改為附錄 A 在 `ThemeTokens` 範圍內的部分；`name` 仍為 `'default'`                         |
| `violetTheme`                                                                    | 新增匯出；值＝基準的 `defaultTheme`，`name: 'violet'`                                       |
| `themePresets`                                                                   | 新增 `violet` key；順序 `default`、`violet`、`neutral`、`ocean`、`forest`                   |
| `ThemePresetName`                                                                | 自動多出 `'violet'`                                                                         |
| `ThemeTokens`、`ThemePreset`、`CreateThemeOptions`、`ThemeFile`                  | 不變。不新增 `ring`、chart、shadow 欄位                                                     |
| `createTheme()`                                                                  | 展開來源改為 `violetTheme.light`／`.dark`；`radius` 預設仍為 `'0.5rem'`、`ring` 仍＝primary |
| `applyTheme`、`applyDarkTheme`、`themeToCSS`、`parseThemeFile`、`themeFileToCSS` | 不變                                                                                        |
| `chartColors`、`chartColorList`                                                  | 不變（仍是 `hsl(var(--chart-N))`）                                                          |

`src/index.ts` 與 `src/theme/index.ts` 都要補上 `violetTheme` 的匯出。`api-report.txt` 的差異應只有三處（AC-25）。

### 3.4 元件

- `Card`（`src/components/card/Card.tsx`）：`shadow = 'sm'` 改為 `shadow = 'none'`。`shadowStyles`、`CardProps.shadow` 的型別、`bordered` 的預設、hover 的 `shadow-md` 都不動。JSDoc 補一句預設值與理由。
- 裸 `rounded` 改 `rounded-sm`：`Checkbox`、`CheckboxCard`、`Kbd`、`InlineCode`、`Skeleton`、`Stat`（skeleton 區塊）、`CommandPalette`（kbd）、`DatePicker`、`DateRangePicker`、`DataTable`。Build 時以 class 層級重新 grep 確認清單——`Avatar` 的命中是 variant 名稱 `'rounded'`，不是 class，不改。
- 其他元件不動。特別是 `StatCard`、`Button`、`Tabs`、`SegmentedControl`、`ViewToggle`、`Toggle` 的陰影 class（I-9）。

### 3.5 Tailwind preset（`src/tailwind-preset.ts`）

`borderRadius.md`、`.sm` 改成與 3.1 相同的運算式（I-8）。`boxShadow` 不動。

### 3.6 CLI

- `cli/theme.mjs`：不動。
- `cli/init.mjs`：
  - CSS 樣板的註解改為不含具體的預設色值，只示範「在這裡覆寫 `--primary`、`--radius`」，並指向 `violet.css` 與 `arkite.theme.json`。
  - `src/lib/theme.ts` 樣板改為整段註解的範例：說明不呼叫就是使用預設主題，要品牌色時再取消註解並填入自己的 hex。不再出現 `#635bff`、`#00d4aa`。
  - `src/cli/init.test.ts` 目前會讀 `src/lib/theme.ts`，隨樣板調整斷言。

### 3.7 Storybook

- `.storybook/preview.ts` 的工具列由 `Object.keys(themePresets)` 產生，會自動多出 Violet；初始值仍是 `default`。
- 已知限制（寫進 `ThemeSystem.mdx`）：工具列切 preset 走 `applyTheme`，不會換 `--chart-1`、`--chart-3`。這與現況一致——現在切到 forest，`chart-1` 也還是紫色。
- `src/stories/primitives/ThemePlayground.stories.tsx` 的自訂主題走 `createTheme()`，結果不變。
- `src/stories/tokens/Tokens.stories.tsx` 的 Contrast Audit 稽核 `@arkite-ui/core/tokens`，不反映松煙；在該頁與 `DESIGN.md` 各加一句說明（D14）。
- Storybook manager 與 docs 外框的 `#6a4dff` 不動（D19）。

### 3.8 與原型不同之處

1. `--shadow-xs`、`--shadow-sm` 不設為無；改 `Card` 預設 prop（D2）。
2. `rounded-md`、`rounded-sm` 在松煙下是 2px 而不是 0px；裸 `rounded` 的元件是 2px 而不是 4px（D3）。
3. `accent`、`accent-foreground` 改暖中性（D8）。
4. dark 的 `chart-1` 由 `32 75% 55%` 改 `28 65% 48%`；`chart-3` 兩個模式都由琥珀改橄欖（D9）。

其餘 token 值與原型相同，包括 light 的 `ring`（`30 70% 40%`，對白底 4.46:1）。這個值不到文字用的 4.5:1，但 ring 是非文字元素，門檻是 3:1；元件裡沒有把 `ring` 當文字色的用法，所以不調。

## 4. 身分、授權、資源邊界

不適用。本 change 沒有執行期的身分或資源概念。對外動作的授權邊界（npm 發版、GitHub mirror、starter 金絲雀）在 Release 階段處理，見 Proposal 第 5 節。

## 5. 相容性與遷移

沒有資料 schema 或 migration。相容性以 consumer 的接法區分：

| 接法                                               | `ThemeTokens` 範圍           | `chart-1`／`chart-3` | `Card` 預設陰影                   | 圓角                                                                 |
| -------------------------------------------------- | ---------------------------- | -------------------- | --------------------------------- | -------------------------------------------------------------------- |
| 只 import `styles.css`                             | 變松煙                       | 變                   | 無                                | 2px                                                                  |
| 加 `violet.css`                                    | 還原                         | 還原                 | 無（逐處傳 `shadow="sm"` 才還原） | 還原                                                                 |
| 疊一份 `theme apply` 產生的 CSS（ark-crm）         | 不變（該檔寫死 36 個 token） | 變                   | 無                                | 不變（8px 時公式結果相同）                                           |
| 執行期 `applyTheme(createTheme(...))`（mutant-go） | 不變（I-4）                  | 變                   | 無                                | 不變                                                                 |
| 自帶 `@theme`、不 import 官方樣式（ark-harvest）   | 不變                         | 不變                 | 無                                | 元件改用 `rounded-sm` 的地方依它自己的公式；8px 時為 4px，與現在相同 |

後三列是「顏色照舊、卡片陰影消失、圖表第一與第三色改變」的混合狀態。這是 D2、D6、D9 的直接結果，寫進 changeset 的 Downstream 段與 `MIGRATION.md`。

版本：changeset 宣告 minor。0.x 下 `^0.23.x` 不會解析到下一個 minor，consumer 必須主動改版本範圍才會拿到。

## 6. 失敗語意

| 情境                                                 | 結果                                                                                                      | 處理                                                                          |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `violet.css` 放在 `styles.css` 之前                  | 被 `styles.css` 的 `:root` 蓋掉，等於沒切回；不會報錯                                                     | `MIGRATION.md`、`README.md`、檔頭註解都寫明順序；AC-21 只保證放在後面時的行為 |
| Consumer 用 `applyTheme(themePresets.violet)` 想切回 | inline style 只還原 light 的 `ThemeTokens`；dark 要另外呼叫 `applyDarkTheme`；`chart-1`／`chart-3` 不還原 | 既有 API 行為，不改；文件建議改用 `violet.css`                                |
| 已提交的 `arkite-theme.css` 是舊版產生的             | 內容與新版重跑的結果相同（I-4），沒有漂移                                                                 | AC-20                                                                         |
| Consumer 自己的 CSS 裡有 `@theme { --shadow-sm: … }` | 不受影響；本 change 不改 token 值                                                                         | —                                                                             |
| `--radius` 設成負值或非長度                          | 與基準相同：`parseThemeFile` 擋掉非長度；CSS 層由瀏覽器夾成 0                                             | 不新增處理                                                                    |
| Rebase 到 !20 之後 `llms*.txt` 衝突                  | 不手動合併；取任一方後重跑 `pnpm generate:llms`                                                           | AC-32 把關                                                                    |

## 7. 觀測與回退

- 觀測：沒有執行期指標。發版後的確認點是 npm tarball 內容（`violet.css` 存在、`exports` 正確）、`ui.foson.co` 的 Storybook、starter 金絲雀的 build 結果。
- Producer 回退：revert MR 並發下一個 minor 把預設改回；或維持新預設、請受影響的 consumer 加一行 `violet.css`。
- Consumer 回退：不升版（caret 範圍不會自動升），或加 `violet.css`。兩者都不需要 producer 介入。
- 無資料相容限制。

## 8. 被否決的方案

| 方案                                   | 否決理由                                                                                                                            |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 把 `--shadow-xs`、`--shadow-sm` 設為無 | 波及 consumer 自己的 `shadow-sm`、讓 `SegmentedControl`／`Tabs`／`ViewToggle` 的選中項失去邊界；執行期無法切回                      |
| 讓 `Card` 預設陰影由新 CSS 變數驅動    | 能讓 `violet.css` 一行還原陰影，但要新增公開 token，且 Tailwind 陰影與 ring 的合成（`--tw-shadow`）需要 Spike。保留為 D2 的選項 (C) |
| 把 chart 與 shadow 加進 `ThemeTokens`  | 會改變 `createTheme()` 與 `themeToCSS()` 的輸出，違反 I-4；陰影加進去也無法在執行期生效                                             |
| `createTheme()` 改以新預設為底         | 品牌 consumer 升版即被改成暖灰；且牽涉尚未決定的共用產品色相配方                                                                    |
| 在 theme file 新增 `ring` 欄位         | 沒有 consumer 需求；`parseThemeFile` 對未知 key 是拒絕而非忽略，新增欄位等於改契約                                                  |
| light 模式把 hover 改成往白色混        | 無法只套在松煙：覆寫 `--primary` 的品牌 consumer 也會被套到，白字對比掉到 AA 以下（重演 #27）                                       |
| 只改 `--radius`、不動公式              | 得到 2px／0px／4px 混合，與「2px 圓角」的需求不符。保留為 D3 的選項 (b)                                                             |
| 新增生成腳本產生 `violet.css`          | 多一條生成流程與一個要記得跑的指令；一個 80 行的靜態檔用同步測試保護即可                                                            |
| 這次就建常駐截圖回歸                   | 需要基準檔管理、字型渲染的確定性與更新流程，是獨立的基礎建設                                                                        |

## 9. 測試策略

### 9.1 純運算（vitest `unit` project，已在 CI）

| 測試                 | 位置                                                                  | 驗證                                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 預設值同步           | 新檔 `src/theme/default-sync.test.ts`                                 | 讀 `src/styles/index.css` 文字，解析 `:root` 與 `.dark`，與 `defaultTheme` 逐 key 比對（I-1）；同時比對附錄 A 的 chart 值                                                                    |
| 基準凍結             | 新檔 `src/theme/__fixtures__/baseline-0.23.1.json`＋`presets.test.ts` | fixture 取自 tag `v0.23.1` 的四個 preset；`violetTheme`、`neutral`、`ocean`、`forest` 與 fixture 逐字相等（I-2）                                                                             |
| `violet.css` 同步    | `presets.test.ts` 或新檔                                              | 解析 `src/styles/themes/violet.css`，與 `violetTheme` 逐 key 比對，並檢查 chart 兩色（I-3）                                                                                                  |
| `createTheme` 穩定性 | `create-theme.test.ts`                                                | fixture 保留一份基準版的 `createTheme` 作為對照實作；以 property-based 測試產生任意合法輸入，比對深度相等與 `themeFileToCSS` 字串相等（I-4）                                                 |
| 對比不變量           | `presets.test.ts`                                                     | 既有 14 組與 hover 測試自動涵蓋第五個 preset；新增 ring 對四種底 ≥ 3:1（五個 preset）；新增預設主題的延伸文字配對；把 `ring always equals primary` 改為只檢查非預設的四個 preset（I-5、I-6） |
| 色差                 | 新檔 `src/theme/chart-palette.test.ts`                                | 在測試內實作 ΔE00，檢查 I-10 與 chart 對底色的 3:1                                                                                                                                           |
| 赭色用量與品牌規則   | `default-sync.test.ts`                                                | AC-05 的飽和度上限；AC-06 的四個 hex 與 `--color-foson-brand`                                                                                                                                |
| Tailwind preset 同步 | 新檔或併入既有測試                                                    | `tailwind-preset.ts` 的 `borderRadius` 字串與 `index.css` 的 `@theme` 一致（I-8）                                                                                                            |
| init 樣板            | `src/cli/init.test.ts`                                                | AC-24                                                                                                                                                                                        |
| theme CLI            | `src/cli/theme.test.ts`                                               | AC-20 的固定輸入對固定輸出                                                                                                                                                                   |
| API surface          | `src/api-surface.test.ts -u`                                          | 重新生成後人工確認差異只有三處（AC-25）                                                                                                                                                      |

Property-based 測試採用 `fast-check`，以 devDependency 加入。它不進 `dependencies`，不影響 `pnpm audit --prod` 與 consumer。有限定義域的性質（I-1、I-2、I-3、I-5、I-6、I-8）以窮舉全部 key 與 preset 驗證，比抽樣強。

### 9.2 真瀏覽器 computed style（新的 vitest project，進 CI）

- 新 project `style-browser`：Chromium、掛 `@tailwindcss/vite`（已是 devDependency）、`include: ['src/**/*.style.test.tsx']`。
- 新檔 `src/test-styles.css`：`@import './styles/index.css'` 加上 `@source './'`，讓 Tailwind 掃 `src` 而不是 `dist`。原型的 `lab.css` 用同樣寫法、以 Vite build 成功過。
- 測試內容：AC-07（用 `fast-check` 取任意 r，設在元素的 `--radius` 上，讀三個 utility 的 computed 值）、AC-08、AC-09、AC-10、AC-12、AC-13、AC-15、AC-16、AC-21。
- CI：在既有的 `keyboard:browser` job 多跑 `--project style-browser`，同一個 playwright image，不新增 job、不需要任何憑證。
- **待 Build 第一步確認**：`@tailwindcss/vite` 在 vitest browser mode 下能正常產出 CSS。不可行時的退路：在 node 端以 Tailwind 編譯 `src/test-styles.css`，改對規則文字做斷言；這個偏差要寫進 `03-build.md`，並回頭修訂本節。

### 9.3 視覺證據（一次性，不進 CI）

- 腳本放在 `changes/2026-12-04-default-theme-soot/04-verify/evidence/`，不進 npm 套件（`files` 白名單不含 `changes/`，AC-37 把關）。
- 三組建置：基準（以 `git worktree` 取 `v0.23.1` 後 build Storybook）、本分支、本分支加 `violet.css`。
- 兩種產出：
  1. 截圖（AC-38）：Playwright 逐頁截 light 與 dark。
  2. 逐元素 computed style 比對（AC-39）：同一個 story 在「基準」與「本分支加 `violet.css`」兩邊，以 DOM 走訪順序配對元素，比 `color`、`background-color`、`border-*-color`、`border-*-radius`、`outline-color`、`box-shadow`，輸出差異清單。
- hover 與 focus-visible 的截圖以 Playwright 的 `hover()` 與鍵盤 Tab 觸發，不靠 CSS 強制狀態。
- 截圖由人在閘門 B 目視；computed style 比對是機器判定。

### 9.4 既有閘門

`lint`、`typecheck`、`test`、`format`、`audit`、`size`、`smoke:next`、`keyboard:browser`、React 19 矩陣、`types:mixed-major`、`changeset:check` 都不應受影響。`smoke:next` 斷言的 `#9333ea` 來自 `@arkite-ui/core/tokens`，本 change 不動該入口，斷言維持。!20 合併後多一個 `treeshake`。

## 10. 風險

| 風險                           | 說明                                                                   | 緩解                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 真實畫面與核准的原型不同       | 見 3.8 的四項差異                                                      | S1 到 S3 完成後先出截圖給 Wilson（Proposal Q1）                                             |
| `style-browser` project 不可行 | vitest browser mode 與 Tailwind 外掛的組合未實證                       | 9.2 的退路                                                                                  |
| 裸 `rounded` 的清單不完整      | grep 會混進 variant 名稱與註解                                         | Build 以 class 字串逐一核對；AC-08、AC-10 的瀏覽器測試兜底                                  |
| `max()`／`min()` 在舊瀏覽器    | 兩者是 2020 年起的基線功能，本庫已依賴 `color-mix()`（2023），門檻更高 | 不另處理                                                                                    |
| 基準 fixture 被順手改掉        | `violetTheme` 與 fixture 同時被改，測試照過                            | fixture 檔頭註明來源 tag 與「不得修改」；獨立驗證者以 npm 上的 0.23.1 tarball 重驗 I-2、I-4 |
| !20 的 tree-shaking 門檻       | 新增 preset 讓 theme 模組變大                                          | 合併後跑 `pnpm verify:treeshake`；不調門檻（AC-36）                                         |
