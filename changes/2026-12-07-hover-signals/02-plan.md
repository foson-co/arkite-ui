# 02 Plan：Hover 訊號

revision: 6
based_on_design_revision: 6

分支 `feat/a11y-0.25`（base `1b6b106`）。本 change 先於 B（`2026-12-07-contrast-focus`）實作。每個 slice 一個以上的 commit，commit 前跑該 slice 的測試；所有 slice 完成後跑 AC-33 的全套閘門。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                       | 受影響下游             |
| -------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1        | 2026-12-07 | 初版                                                                                                                                                                                                                                                                                                       | —                      |
| 2        | 2026-12-07 | 閘門 A 將 #9 改為 G3：S4 改為棄用 `gradient`（等同 `primary`、型別 `@deprecated`、dev 警告）；S5 加 `dist/index.d.ts` 檢查與 README 元件表；readiness 重跑                                                                                                                                                 | —                      |
| 3        | 2026-12-07 | verify round-01 FIX：新增修正切片 S6（FIX-1，混色方向改在 `:root` 解析，Design rev 3 的 3.2／3.7）與 S7（FIX-2，`DefaultDark` story 畫成 light，純實作 bug），各附永久回歸測試；readiness 重跑（AC-35–AC-37、I-13）                                                                                        | Build、Verify round-02 |
| 4        | 2026-12-07 | verify round-02 FIX-3：新增修正切片 S8（只改文件寫法、加永久回歸測試；`src` 程式邏輯不動），順帶處理觀察 O-7（R2 突變的 style 例）與 O-8（`ThemeTokens` JSDoc）；readiness 重跑（AC-38、I-14）                                                                                                             | Build、Verify round-03 |
| 5        | 2026-12-07 | verify round-03 FIX-4（Proposal／Design rev 5，使用者裁決「由 applyTheme 自己寫好」）：新增修正切片 S9（`apply-theme.ts` 元素分支寫三個 `--color-primary*` 字面值；文件改為新建議；永久回歸測試）；readiness 重跑（AC-39、AC-40、I-15）                                                                    | Build、Verify round-04 |
| 6        | 2026-12-07 | verify round-04 FIX-5（Proposal／Design rev 6，使用者裁決「`<body>` 比照 `<html>`」）：新增修正切片 S10（`apply-theme.ts` 元素分支排除 `<body>`；文件寫明子樹主題套在 `<body>` 內的元素、portal 與其他 token 的範圍；永久回歸測試，含 verify round-04 O-11 的 iframe 情境）；readiness 重跑（AC-41、I-15） | Build、Verify round-05 |

## 切片總覽

| Slice | 內容                                                                                                                                                                  | 相依                                                                                        | 可並行                                                        |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| S0    | Spike：逐元素機制經五條建置路徑與效能預算（拋棄式）                                                                                                                   | 閘門 A                                                                                      | 與 S1、S3 並行                                                |
| S1    | #17 `primary-hover-mix`：token、`createTheme()`、套用函式、TS 複本、CSS 讀取點、測試、文件段落                                                                        | 閘門 A                                                                                      | 與 S0、S3 並行                                                |
| S2    | #20 逐元素重算（或 D1 退路方案 A）                                                                                                                                    | S0 結論、S1（加深式含 mix）                                                                 | 否                                                            |
| S3    | #13 `--color-secondary-hover` 與三個 variant                                                                                                                          | 閘門 A                                                                                      | 與 S0、S1 並行（`index.css` `@theme` 同區塊，後合併者解衝突） |
| S4    | #9 `gradient` 棄用（等同 `primary`）                                                                                                                                  | S1（`createTheme()` hover 的對比保證）、S3（同檔 `Button.tsx`／`CopyButton.tsx`，避免衝突） | 否                                                            |
| S5    | 發版面：MIGRATION、對照頁、生成檔、changeset、全套閘門                                                                                                                | S1–S4                                                                                       | 否                                                            |
| S6    | （rev 3）FIX-1：混色方向在 `:root` 解析成 `--color-primary-hover-mix`；測試、文件、生成檔                                                                             | 閘門 A 重新確認 D17–D20；S1–S5 已完成（分支 `feat/hover-signals`）                          | 與 S7 並行                                                    |
| S7    | （rev 3）FIX-2：`DefaultDark` story 在預設 globals 下畫成 dark；回歸測試；重截 AC-34 截圖                                                                             | 無（純實作 bug，不依賴閘門 A）；截圖等 S6 合入後再截                                        | 與 S6 並行                                                    |
| S8    | （rev 4）FIX-3：子樹整套重新解析寫法改為四行版本（文件、changeset、生成檔）；AC-38 回歸測試；O-7、O-8                                                                 | 閘門 A rev 4（2026-12-07 通過）；S6、S7 已完成                                              | 否                                                            |
| S9    | （rev 5）FIX-4：`applyTheme(theme, el)` 在 `<html>` 以外的元素寫三個 `--color-primary*` 字面值；文件、changeset、生成檔；AC-17／36–40 回歸測試                        | 閘門 A rev 5（2026-12-07 通過）；S8 已完成                                                  | 否                                                            |
| S10   | （rev 6）FIX-5：`applyTheme(theme, document.body)` 不寫 `--color-*`（`<body>` 比照 `<html>`）；文件、changeset、JSDoc、生成檔；AC-17／AC-41 回歸測試、iframe 單元測試 | 閘門 A rev 6（2026-12-07 通過）；S9 已完成                                                  | 否                                                            |

每個 slice 都從資料（token／主題）一路做到呈現（元件、文件段落）與測試，不把前後端分層切。

## S0：Spike（時限 0.5 天，產物不進 repository 產品碼）

- 內容：把 Design 3.2 的規則接到 `src/styles/index.css` 的副本，以本機 `pnpm pack` tarball 跑前一 change AC-46 的五條建置路徑（比照 `changes/2026-12-04-interaction-signals/04-verify/acceptance/r04-next-real.mjs`、`smoke/next`）；在產物上量 Proposal 附錄 A.1 的 11 個情境（Chromium、WebKit）；確認 `--arkite-ink` 的值未被改寫；跑 Design 8.4 的效能 fixture。
- 判定：AC-11 的條件在五條路徑都成立，且效能比值 ≤ 6（D2）→ S2 做方案 B；任一不成立且無法在時限內修正 → S2 做方案 A（Design 3.6），並在 `03-build.md` 記錄、回寫 Proposal 的下一個 revision。
- 產物：`03-build.md` 的 S0 段落（數字、判定）；腳本放 `changes/2026-12-07-hover-signals/04-verify/` 之外的 session scratch，Verify 需要時重寫。
- 完成定義：判定已記錄（支援 AC-10、AC-11 的可行性；不直接驗收任何 AC）。
- Rollback：不適用（無產品碼）。

## S1：#17 `primary-hover-mix`

- 檔案與 symbol：
  - `src/theme/presets.ts` `ThemeTokens`：新增 `'primary-hover-mix'?: string`（加註解說明值域與用途）。
  - `src/theme/contrast.ts`：新增 `primaryHoverMix()`；`hoverLuminance()` 增加方向參數；註解同步。
  - `src/theme/create-theme.ts` `createTheme()`：依 D6／D7 輸出 key（位置緊接 `primary-foreground`）。
  - `src/theme/apply-theme.ts` `applyTokens()`：主題沒有 `primary-hover-mix` 時移除。
  - `src/styles/index.css` `@theme` 的 `--color-primary-hover`：改為讀 `hsl(var(--primary-hover-mix, 0 0% 0%))`；0.24.0 機制區塊的守門加深式同步改寫（S2 才換整個區塊）；註解同步。
  - 測試：`src/theme/create-theme.test.ts`（AC-13、AC-14）、`src/theme/presets.test.ts`（AC-18 的「preset 不帶 key」、hover 防線）、`src/theme/theme-file.test.ts`（AC-19）、`src/theme/primary-hover-stylesheet.test.ts`（I-5）、`src/theme/primary-hover.style.test.tsx`（AC-15、AC-16、AC-17）、`src/theme/interaction-baseline.style.test.tsx`（AC-18 的刻意差異）、`src/api-surface.test.ts` → `api-report.txt`。
  - 文件：`DESIGN.md` Contrast 與 Hover 中 `createTheme()` 的句子（AC-30 (d)）、Core token 表的 `primary-hover-mix`；`ThemeSystem.mdx` 對應段落。
- 不可修改：`src/theme/__fixtures__/create-theme-0.23.1.ts`、`baseline-0.23.1.json`、`interaction-baseline.json`。
- 完成定義：AC-13、AC-14、AC-15、AC-16、AC-17、AC-18、AC-19 的測試通過；AC-05 中非 `createTheme()` 情境仍與 0.24.0 相同（以現有 `primary-hover.style.test.tsx` 回歸）；`pnpm typecheck` 通過。
- Consumer impact：已提交的主題檔需重跑 `theme apply`（S5 寫進 MIGRATION）。
- Rollback：還原本 slice 的 commit；key 為選用，不破壞型別。

## S2：#20 逐元素重算

- 檔案與 symbol：
  - `src/styles/index.css`：`:root` 新增 `--arkite-ink`；以 Design 3.2 的規則取代 0.24.0 的 `@layer base` hover 區塊（`body > *` 版本）；重寫區塊註解（條件、限制 AC-09、與 `defaultTheme.light.primary`／`:root --primary` 的同步要求）。
  - `src/theme/contrast.ts`：`primaryHoverLightens()` 的註解改寫（判斷依據改為畫出的主色）；若 S0 改了判斷規則則同步 TS 複本（AC-16）。
  - `src/theme/default-sync.test.ts` 或 `primary-hover-stylesheet.test.ts`：`--arkite-ink` 與 `:root --primary`、`defaultTheme.light.primary` 同步的斷言。
  - 測試：`src/theme/primary-hover.style.test.tsx` 新增子樹品牌色（AC-01 到 AC-04）、覆寫位置（AC-07）、限制（AC-09），翻轉 F-4（AC-31），AC-05／AC-06 對 0.24.0 凍結基準（新 fixture，於 base commit `1b6b106` 產生一次）；`src/theme/primary-hover-stylesheet.test.ts`（AC-08 原始碼斷言）。
  - 文件：`DESIGN.md` Hover 與 Theming（AC-30 (a)(b)(c)），`ThemeSystem.mdx` 的「Set the brand color at `:root` / `html` level」段落與 hover 覆寫段落。
- 完成定義：AC-01、AC-02、AC-03、AC-04、AC-05、AC-06、AC-07、AC-08、AC-09、AC-31 的測試在 Chromium 通過；AC-10、AC-11、AC-12 有可重跑的 Verify 腳本與 S0 的數字（Verify 正式量測）。
- 方案 A 退路：只改覆寫值（Design 3.6），完成定義改為 AC-01′、AC-05、AC-06、AC-07（`:root`／`#root` 部分）、AC-08、AC-31（翻轉為墨色提亮）。
- Rollback：還原 `index.css` 的機制區塊即回到 0.24.0 行為。

## S3：#13 `--color-secondary-hover`

- 檔案與 symbol：
  - `src/styles/index.css` `@theme`：新增 `--color-secondary-hover`（註解說明「往前景混 10%，兩種模式方向都對」）。
  - `src/components/button/Button.tsx` `variantStyles` 與 `src/components/copy-button/CopyButton.tsx` `buttonVariantStyles`：`secondary`、`outline`、`ghost`（Design 第 5 節）。
  - 測試：新 `src/theme/secondary-hover.style.test.tsx`（AC-20、AC-21、AC-22、AC-24）；`src/theme/primary-hover-stylesheet.test.ts` 或新的樣式表測試（AC-23 宣告）；`Button.test.tsx`、`CopyButton` 測試（AC-28 中次要 variant 的部分）。
  - 文件：`DESIGN.md` Core token 表與 Hover（AC-30 (e)）；Storybook `src/stories/primitives/Button.stories.tsx` 不需改 API。
- 完成定義：AC-20、AC-21、AC-22、AC-23、AC-24 通過。
- Rollback：還原 class 與 token。

## S4：#9 `gradient` 棄用（rev 2，G3）

- 檔案與 symbol：
  - `src/components/button/Button.tsx`：`ButtonVariant` 的 `'gradient'` 前加 `@deprecated` JSDoc；`variantStyles.gradient` 改為與 `primary` 相同（引用同一常數）；`Button` render 時 `variant === 'gradient'` 呼叫 `warnDeprecated('Button', 'variant="gradient"', 'variant="primary"')`。
  - `src/components/copy-button/CopyButton.tsx`：`buttonVariantStyles.gradient` 同步；`variant === 'gradient'` 時 `warnDeprecated('CopyButton', …)`。
  - `src/utils/deprecate.ts`：不改（沿用）。`src/styles/index.css` 的三個 `@utility gradient-*`：不改。
  - Storybook：`src/stories/primitives/Button.stories.tsx` 的 `Gradient` story 與 variant 選項、`CopyButton.stories.tsx` 的 gradient 範例改標「deprecated」（或移除 story，保留 argTypes 選項時加說明）。
  - 測試：新 `src/theme/gradient.style.test.tsx`（AC-25）；`Button.test.tsx`、CopyButton 測試（AC-26 警告、AC-28 class）；`primary-hover-stylesheet.test.ts`（AC-27 三個 utility 逐字）。
  - 文件：`DESIGN.md`（第 194 行「Button additionally ships `gradient`」改為已棄用；Hover 一節與 utility 說明，AC-30 (f)、AC-27）；`README.md` 元件表 `Button` 列（AC-28）。
- 完成定義：AC-25、AC-26、AC-27、AC-28（`dist/index.d.ts` 部分在 S5 建置後確認）通過；AC-29 的 destructive／link 回歸仍綠。
- 不做：consumer 替換（ark-crm、ark-harvest），另行授權。
- Rollback：還原兩檔的 `gradient` class、JSDoc 與警告呼叫。

## S5：發版面與整合

- `MIGRATION.md` 新增「v0.24.x → v0.25.0」的 hover 小節（AC-32；與 B、C、D 共用段落，分小節）。
- Storybook 對照頁（`src/stories/` 下新 story，四個 issue 各一列；AC-34），產出截圖給閘門 B。
- `pnpm build` 重產 `llms-full.txt`（AC-30），並檢查 `dist/index.d.ts` 的 `ButtonVariant` 仍含 `'gradient'` 且前方有 `@deprecated`（AC-28）；`api-report.txt` 已在 S1 更新（AC-33）。
- `.changeset/` 一個 minor changeset（四個 issue）。
- 全套閘門（AC-33）；`/Users/wilson/ai-memory/shared/bin/check-changes changes/2026-12-07-hover-signals`。
- `03-build.md` 的收斂比對：逐條 AC 對照 diff。
- 完成定義：AC-29、AC-30、AC-32、AC-33 通過；AC-34 截圖備妥。
- Rollback：不適用（文件與生成檔隨各 slice 還原）。

## S6：FIX-1 混色方向的解析位置（rev 3）

- 依據：verify round-01 FIX-1；Proposal rev 3 坑 14、D17–D20；Design rev 3 的 3.2、3.3、3.7、I-1、I-5、I-13。
- 檔案與 symbol：
  - `src/styles/index.css`：`:root`（`--arkite-ink` 那一個一般區塊）新增 `--color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));`；`@theme` 的 `--color-primary-hover` 改為 `color-mix(in oklab, var(--color-primary) 88%, var(--color-primary-hover-mix))`；兩條 `@container` 的查詢（守門 G 的加深式）與規則 1 的重新宣告都改讀 `var(--color-primary-hover-mix)`；改寫 `@theme` 與機制區塊的註解（方向與填色同在 `:root` 解析的理由、巢狀 `.dark`、子樹要換方向時設 `--color-primary-hover-mix`）。不改 `--arkite-ink`、探針、守門結構。
  - `src/theme/contrast.ts`：只改註解中「`hsl(var(--primary-hover-mix …))`」的描述；`hoverLuminance()`、`primaryHoverMix()` 邏輯不變（AC-16 不受影響）。
  - `src/theme/apply-theme.ts`、`create-theme.ts`、`theme-file.ts`、`presets.ts`：**不改**（D18、D20）。
  - 測試（永久回歸）：
    - `src/theme/primary-hover.style.test.tsx`：新 describe（Design 8.2 rev 3）——AC-35 具名（`themeToCSS`／`themeFileToCSS`／`applyTheme` × `#2563eb`、`#4263EB`，`.dark` 深層後代、`.dark` 內巢狀 `.dark`、真指標 hover 的 `Button`；具名字串與 0.24.0 凍結 fixture 逐字比對）與 4096 窮舉（巢狀 `.dark` 與頂層逐字相同、前景對比 ≥ 4.5）；AC-36（預設主題與 violet 頁面 × `applyDarkTheme`／`applyTheme` 套在子容器）；AC-37 (a)(b) 與「只設 `--primary-hover-mix` 無作用」；AC-02 加 `<html>` 上 `applyDarkTheme(createTheme('#2563eb'))` 的情境。
    - `src/theme/primary-hover-stylesheet.test.ts`：加深式常數改讀 `var(--color-primary-hover-mix)`；AC-08 rev 3 的原始碼斷言（`--color-primary-hover-mix` 恰一次於 `:root`、值逐字、不在 `@theme`；除該處無 `var(--primary-hover-mix`）；I-5 的 regex 改為排除 `--color-primary-hover-mix`。
    - 定向突變自查（Build 自己跑一次再還原，記錄在 `03-build.md`）：重新宣告改回讀原始 token → AC-35 紅；`:root` 宣告刪除 → AC-01／AC-06 等紅；宣告移到 `@theme` → 原始碼斷言紅。
  - 文件：`DESIGN.md` Core token 表加 `--color-primary-hover-mix`、Hover／Theming 加 AC-30 (g)、刪除「子樹設 `--primary-hover-mix`」的建議（若有）；`src/stories/docs/ThemeSystem.mdx` 第 110、180、254 行附近的 `primary-hover-mix` 段落對應改寫；`MIGRATION.md` v0.24.x → v0.25.0 加 (g)；changeset 補一句；`pnpm build` 重產 `llms-full.txt`。
- 不可修改：`create-theme-0.23.1.ts`、`baseline-0.23.1.json`、`interaction-baseline.json`、0.24.0 凍結 fixture。
- 完成定義：AC-35、AC-36、AC-37 與 rev 3 改寫的 AC-02、AC-08、AC-15（巢狀 `.dark`）、AC-30 (g)、AC-32 (g) 的測試／斷言通過；AC-01 到 AC-09、AC-13 到 AC-19 的既有測試仍綠；`style-browser` 全綠；AC-33 全套閘門通過。Verify round-02 預期：verify 的 `compare.mjs` 兩個引擎 50／50、`fix1-impact.test.ts` 轉綠；AC-10、AC-11（含 `--color-primary-hover-mix` 未被改寫、AC-35 `#2563eb` 情境）、AC-12（AC-35 到 AC-37 的具名情境在 WebKit）重跑。
- Consumer impact：無（0.25.0 未發佈）；相對 rev 2 的實作，子樹上的 `--primary-hover-mix` 不再有作用（D19、D20），文件同步。
- Rollback：還原本 slice 的 commit 回到 rev 2 實作（FIX-1 會重現）。

## S7：FIX-2 `DefaultDark` story（rev 3）

- 依據：verify round-01 FIX-2；純實作 bug，不改 Proposal／Design 的行為契約（AC-34 的交付物）。
- 檔案與 symbol：
  - `src/stories/primitives/HoverSignals.stories.tsx` `useThemeOnPage()`：`theme === null` 時改為依模式呼叫 `applyDarkTheme(defaultTheme)`／`applyTheme(defaultTheme)`（`defaultTheme` 自 `../../theme` 匯入），取代 `.storybook/preview.ts` decorator 已寫在 `<html>` 的 light inline token；清理邏輯維持（decorator 下一次 render 會重寫）。
  - 測試（永久回歸）：新 `src/stories/primitives/HoverSignals.style.test.tsx`（`style-browser`）：每個 case 先模擬 decorator 的預設 globals（移除 `<html>` 的 `dark`、`applyTheme(themePresets.default)`），再 render 該 story 的匯出元件；斷言 `<html>` 帶不帶 `dark` 符合 story 模式、`getComputedStyle(html).getPropertyValue('--primary')` 等於該主題該模式的 `primary`、story 外框（`bg-background`）的 computed `background-color` 等於同頁解析的 `hsl(<該主題該模式 background>)`。四個 story 都測：`DefaultLight`（`defaultTheme.light`）、`DefaultDark`（`defaultTheme.dark`，預期 `rgb(22, 20, 19)`）、`Violet`（`themePresets.violet.light`）、`BrandDark`（`createTheme('#2563eb').dark`）。突變自查：改回只切 class → `DefaultDark` 紅。
  - 閘門 B 素材：S6 合入後以**預設 globals 的 story URL** 重截四張 AC-34 截圖（`03-build.md` 記錄截圖方式），不再依賴 `globals=mode:dark`。
- 完成定義：上述測試通過；AC-34 截圖備妥；`pnpm lint`、`pnpm typecheck` 通過。
- Rollback：還原 story 與測試。

## S8：FIX-3 子樹整套重新解析的寫法（rev 4）

- 依據：verify round-02 FIX-3、O-7、O-8；Proposal rev 4 坑 15、D19、AC-30 (g)、AC-32 (g)、AC-37、AC-38；Design rev 4 的 3.8、I-14。
- 檔案與 symbol：
  - 文件：`DESIGN.md` Interaction signals → Hover 的「A subtree that needs another direction…」一點與 Theming 段、`src/stories/docs/ThemeSystem.mdx` 的子樹段落、`MIGRATION.md` v0.24.x → v0.25.0 的第二段 CSS、`.changeset/hover-signals.md`：寫法改為四行版本，並簡短說明 `--primary-hover-mix: initial` 的用途（擋住祖先的方向；主題有 key 時 inline 值仍勝出）。`llms-full.txt` 只以 `pnpm build` 重產。
  - `src/theme/presets.ts` `ThemeTokens['primary-hover-mix']`：只改 JSDoc（O-8）——只在 `:root`／`html` 有效，子樹整套換主題時用上述寫法；`api-report.txt` 若因註解變動，以 build／測試流程重產並記錄。
  - **不改**：`src/styles/index.css`、`create-theme.ts`、`apply-theme.ts`、`theme-file.ts`、`contrast.ts` 的程式邏輯（使用者裁決，2026-12-07）。
  - 測試（永久回歸）：`src/theme/primary-hover.style.test.tsx`
    - 新 describe（Design 8.2 rev 4）：AC-38 (a)(b)(c)，寫法以單一常數表示；反例以 rev 3 寫法與「只加 fallback」寫法記錄現象。
    - AC-37 (b) 的既有測試改用四行寫法（AC-37 字面同步）。
    - O-7：品牌色設在巢狀 `.dark` 之內、主題以 CSS 規則套用（light）的例子；Build 自查以 R2 突變（兩條 `@container` 查詢的加深式改讀原始 token）確認轉紅，跑完即還原。
    - 修正前失敗的證據：把寫法常數暫時換成 rev 3 寫法跑一次，記錄 (a)(b) 的失敗輸出，再換回。
- 不可修改：`create-theme-0.23.1.ts`、`baseline-0.23.1.json`、`interaction-baseline.json`、0.24.0 凍結 fixture。
- 完成定義：AC-38 的測試通過且在 rev 3 寫法下失敗；AC-37 (b) 以新寫法通過；AC-30 (g)、AC-32 (g) 的文件字面就位；O-7 例在 R2 突變下轉紅；`git diff -- src/styles src/theme/*.ts`（測試除外）只有 `presets.ts` 的註解；AC-33 全套閘門通過。
- Consumer impact：無（0.25.0 未發佈；只改推薦寫法）。
- Rollback：還原本 slice 的 commit（文件回到 rev 3 寫法，FIX-3 重現）。

## S9：FIX-4 `applyTheme(theme, el)` 寫好子樹的主色（rev 5）

- 依據：verify round-03 FIX-4（O-8、O-9 一併處理）；Proposal rev 5 坑 16、D19、D20、AC-06、AC-17、AC-30 (g)、AC-32 (g)、AC-36–AC-40；Design rev 5 的 3.9、I-8、I-14、I-15。
- 檔案與 symbol：
  - `src/theme/apply-theme.ts`：`applyTokens()` 在 `element !== element.ownerDocument.documentElement` 時呼叫新的私有函式 `applySubtreePrimary(element, tokens)`，以 `style.setProperty` 寫 `--color-primary: hsl(<primary>)`、`--color-primary-foreground: hsl(<primary-foreground>)`、`--color-primary-hover-mix: hsl(<primary-hover-mix ?? 0 0% 0%>)`；`applyTheme()`／`applyDarkTheme()` 的 JSDoc 說明元素版行為。簽章與 export 不變；`<html>` 路徑不變。
  - `src/theme/presets.ts` `ThemeTokens['primary-hover-mix']`：只改 JSDoc（子樹由 `applyTheme(theme, el)` 寫好，不再提四行寫法）。
  - `src/theme/__fixtures__/theme-matrix.tsx`：只改 `setTheme()` 的註解（套在 wrapper 時哪些 `--color-*` 會跟著換）。
  - **不改**：`src/styles/index.css`、`create-theme.ts`、`theme-file.ts`、`contrast.ts`、`themeToCSS()`。
  - 測試（永久回歸；先在 `de84fbb` 的實作上跑出失敗並記錄，再實作）：
    - `src/theme/apply-theme.test.ts`（unit）：元素版的三個字面值、帶 key 主題兩個模式、切換不殘留、覆蓋 consumer 先寫的 inline 四行、`<body>`、`<html>` 不寫 `--color-*`（AC-17、I-8、I-15）。
    - `src/theme/primary-hover.style.test.tsx`（style-browser）：Design 8.2 rev 5 所列——AC-38 (a)(b)(c) 只呼叫 `applyTheme()`；AC-39 (a)(b)(c)；AC-40 五個巢狀情境；AC-17 元素版；AC-36、AC-37 (b) 改寫；刪除 rev 4 反例。
    - 定向突變自查（Build 自己跑一次再還原）：元素分支整段拿掉、改寫成 `hsl(var(--primary))` 形式、`<html>` 判斷反轉，各至少一個測試轉紅。
  - 文件：`DESIGN.md` Interaction signals → Hover（新的一點：子樹整套換主題用 `applyTheme(theme, el)`；純 CSS 字面值）與 Theming 段；`src/stories/docs/ThemeSystem.mdx` 子樹段落（字面值 CSS 區塊）與 token 表；`MIGRATION.md` v0.24.x → v0.25.0（表格第 7 項、處理清單新的一點與純 CSS 區塊，刪除四行寫法）；`.changeset/hover-signals.md`（新的一點，刪除四行寫法的句子）。`llms-full.txt` 只以 `pnpm build` 重產。Story `HoverSignals` 的 #20 列已是 `--color-*` 字面值，不改。
  - `api-report.txt`：簽章不變，預期無差異（若因 JSDoc 改變而變，以測試流程重產並記錄）。
- 不可修改：`create-theme-0.23.1.ts`、`baseline-0.23.1.json`、`interaction-baseline.json`、0.24.0 凍結 fixture；驗證者的 `04-verify/acceptance/*`（`r03-docs.test.ts` 會因文件不再含四行寫法而失敗，屬預期，由 Verify round-04 依 rev 5 的 AC-30 (g)／32 (g) 重寫）。
- 完成定義：AC-17（元素版）、AC-36、AC-37 (b)、AC-38、AC-39、AC-40 的測試通過且在 `de84fbb` 實作下失敗（AC-39 (c) 純 CSS 不依賴實作，兩版皆過）；AC-30 (g)、AC-32 (g) 的文件字面就位、文件不含 `--primary-hover-mix: initial`；`<html>` 路徑的既有測試（AC-05、AC-15、AC-17 `<html>` 部分、AC-18、AC-19）不變且綠；AC-33 全套閘門通過（另跑 `verify:treeshake`、`size`）。
- Consumer impact：`applyTheme(theme, el)` 套在子容器時，子樹的主要按鈕改畫該主題的主色（相對 0.24.0 的可見改變；MIGRATION 第 7 項、changeset）。`<html>` 不變。
- Rollback：還原本 slice 的 commit（子樹主題回到 rev 4 的「需自行寫 CSS」，FIX-4 重現）。

## S10：FIX-5 `<body>` 比照 `<html>`（rev 6）

- 依據：verify round-04 FIX-5、O-11、O-12；contrast-focus verify round-02 O-7（文件範圍說明）；Proposal rev 6 坑 17、D20、AC-17、AC-30 (g)、AC-32 (g)、AC-41；Design rev 6 的 3.9、I-8、I-15。
- 檔案與 symbol：
  - `src/theme/apply-theme.ts` `applyTokens()`：元素分支的條件改為 `element !== ownerDocument.documentElement && element !== ownerDocument.body`（`ownerDocument` 取自 element，iframe 正確）；`applyTheme()`／`applyDarkTheme()` 與 `applySubtreePrimary()` 的 JSDoc 改寫（`<html>`、`<body>` 不寫；子樹主題套在 `<body>` 內的元素；portal 不在子樹內；只換三個 primary 值）。簽章與 export 不變。
  - `src/theme/presets.ts` `ThemeTokens['primary-hover-mix']`：JSDoc 的「another element」改為 `<body>` 內的元素（若有提及）。
  - **不改**：`src/styles/index.css`、`create-theme.ts`、`theme-file.ts`、`contrast.ts`、`themeToCSS()`。
  - 測試（永久回歸；先在 `3b883ab` 的實作上跑出失敗並記錄，再實作）：
    - `src/theme/apply-theme.test.ts`（unit）：rev 5 的「also on `<body>`」改為「`<body>` 不寫任何 `--color-*`、主題 token 照寫」；iframe 情境：iframe 的 `<html>`、`<body>` 不寫，iframe 內的 `<div>` 照寫（verify round-04 O-11）。
    - `src/theme/primary-hover.style.test.tsx`（style-browser）：AC-41 三個頁面 × 五個 preset 與兩個 `createTheme()` 主題 × 兩模式，同頁先讀不呼叫的 `#root` 按鈕常態、真指標 hover、`bg-primary-hover`，再以 `applyTheme`／`applyDarkTheme(T, document.body)` 套用後重讀，逐字相同；`<body>` inline 無 `--color-*`；前景對 hover ≥ 4.5。
    - 定向突變自查（Build 自己跑一次再還原）：拿掉 `<body>` 的排除 → unit 與 AC-41 紅；判斷改用全域 `document` → iframe 單元測試紅。
  - 文件：`DESIGN.md` Hover 的「A whole theme on a subtree」一點與 Theming 段、`src/stories/docs/ThemeSystem.mdx` 子樹段落、`MIGRATION.md` v0.24.x → v0.25.0 第 7 項與處理清單、`.changeset/hover-signals.md`：寫明套在 `<html>` 或 `<body>` 時不寫、與 0.24.0 相同、子樹主題套在 `<body>` 內的元素；portal 不在 el 子樹內；子樹只換三個 primary 值，`ring`、`input`、背景、邊框等其他 token 沿用頁面。`llms-full.txt` 只以 `pnpm build` 重產。
  - `api-report.txt`：簽章不變，預期無差異。
- 不可修改：`create-theme-0.23.1.ts`、`baseline-0.23.1.json`、`interaction-baseline.json`、0.24.0 凍結 fixture；驗證者的 `04-verify/acceptance/*`（若 `r04-apply.test.ts` 等斷言 `<body>` 會寫，屬預期失敗，由 Verify round-05 依 rev 6 改寫）。
- 完成定義：AC-41 與 AC-17（`<body>`、iframe）的測試通過且在 `3b883ab` 實作下失敗；AC-17 元素版、AC-36–AC-40 既有測試仍綠；AC-30 (g)、AC-32 (g) 的文件字面就位；AC-33 全套閘門通過（另跑 `verify:treeshake`、`size`、`check-changes`）。
- Consumer impact：無（0.25.0 未發佈）；相對 rev 5 實作，`applyTheme(theme, document.body)` 不再換子樹主色，與 0.24.0 相同。
- Rollback：還原本 slice 的 commit（FIX-5 重現）。

## Readiness check（2026-12-07）

### AC → Slice 對照

| AC    | Slice                    | AC    | Slice  | AC    | Slice                    |
| ----- | ------------------------ | ----- | ------ | ----- | ------------------------ |
| AC-01 | S2                       | AC-13 | S1     | AC-25 | S4                       |
| AC-02 | S2（依賴 S1 的 mix）     | AC-14 | S1     | AC-26 | S4                       |
| AC-03 | S2                       | AC-15 | S1     | AC-27 | S4                       |
| AC-04 | S2                       | AC-16 | S1、S2 | AC-28 | S3、S4                   |
| AC-05 | S1（回歸）、S2           | AC-17 | S1     | AC-29 | S4、S5                   |
| AC-06 | S2                       | AC-18 | S1     | AC-30 | S1、S2、S3、S4、S5       |
| AC-07 | S2                       | AC-19 | S1     | AC-31 | S2                       |
| AC-08 | S2                       | AC-20 | S3     | AC-32 | S5                       |
| AC-09 | S2                       | AC-21 | S3     | AC-33 | S5                       |
| AC-10 | S0（可行性）、S2、Verify | AC-22 | S3     | AC-34 | S5                       |
| AC-11 | S0（可行性）、S2、Verify | AC-23 | S3     |       |                          |
| AC-12 | S2、S6、Verify           | AC-24 | S3     | AC-35 | S6（rev 3）              |
|       |                          |       |        | AC-36 | S6（rev 3）              |
|       |                          |       |        | AC-37 | S6（rev 3）、S8（rev 4） |
|       |                          |       |        | AC-38 | S8（rev 4）、S9（rev 5） |
|       |                          |       |        | AC-39 | S9（rev 5）              |
|       |                          |       |        | AC-40 | S9（rev 5）              |
|       |                          |       |        | AC-41 | S10（rev 6）             |

34 條 AC 都對應到至少一個 slice；S1 到 S5 的完成定義都引用 AC ID（S0 為 spike，只產出判定）。（rev 3）新增的 AC-35 到 AC-37 由 S6 承接；rev 3 改寫的 AC-02、AC-08、AC-11、AC-12、AC-15、AC-30、AC-32 由 S6（測試、文件）與 Verify round-02（AC-11、AC-12 的建置路徑與 WebKit）承接；AC-34 的交付物缺陷由 S7 修正。共 37 條 AC。

### Design 不變量 → 測試策略

| 不變量 | 測試                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------- |
| I-1    | `primary-hover.style.test.tsx` 子樹情境（S2）；WebKit 由 Verify 腳本                                                         |
| I-2    | AC-07 測試（S2）                                                                                                             |
| I-3    | 對 0.24.0 凍結基準逐字比對（S2）                                                                                             |
| I-4    | AC-08 原始碼斷言（S2）                                                                                                       |
| I-5    | 原始碼斷言（S1）                                                                                                             |
| I-6    | 4096 窮舉（S1）                                                                                                              |
| I-7    | 對 `create-theme-0.23.1.ts` 比對（S1）                                                                                       |
| I-8    | AC-17 瀏覽器與單元測試（S1）                                                                                                 |
| I-9    | `gradient` 與 `primary` 逐項比對、`console.warn` spy（S4）                                                                   |
| I-10   | `secondary-hover.style.test.tsx`（S3）                                                                                       |
| I-11   | AC-16 亮度比對（S1、S2）                                                                                                     |
| I-12   | AC-24、AC-27、AC-28、AC-29（S3、S4、S5）                                                                                     |
| I-13   | AC-35 窮舉、AC-36、AC-37（S6）；I-1、I-5 的 rev 3 改寫同在 S6                                                                |
| I-14   | AC-38 (a)(b)(c) 與反例（S8）；rev 5 改寫後 AC-38–AC-40（S9）                                                                 |
| I-15   | AC-17 單元測試（`<html>` 不寫 `--color-*`）與 `<html>` 路徑既有測試（S9）；（rev 6）`<body>`、iframe 單元測試與 AC-41（S10） |

### 與 producer 規範的衝突檢查

- 安全：無觸發點（Proposal 第 5 節）。
- API／公開契約：`ThemeTokens` 新增選用 key、新 token `--color-secondary-hover`、`createTheme()` 輸出改變、`<body>` 覆寫語意改變，都已列在 D5、D7、D8、D4、D14，並由 AC-32（MIGRATION）、AC-33（`api-report.txt`、minor changeset）處理。依 semver 0.x 慣例以 minor 發布，與 0.24.0 的做法一致。
- 資料契約：松煙 AC-19 與 interaction-signals 數條 AC 被收窄或取代（Design 第 7 節）；閘門 A（Wilson，2026-12-07）已同意 D8、D14，此項已解。
- 棄用政策（rev 2）：`gradient` 沿用元件庫既有的棄用慣例（union 成員 `@deprecated`、`warnDeprecated()` dev-only 一次、1.0 移除，與 Alert `'error'` 相同），0.x minor 內不破壞編譯，與 producer 的相容性規則一致。
- 生成檔：`llms-full.txt`、`api-report.txt` 只經生成流程更新（arkite-ui 共享記憶的規則）。
- 凍結 fixture：`create-theme-0.23.1.ts`、`baseline-0.23.1.json`、`interaction-baseline.json` 不修改；新增的 0.24.0 基準 fixture 只在 base commit 產生一次。

### 結論（rev 6 重跑，2026-12-07）

**就緒（閘門 A rev 6 已通過，使用者 2026-12-07 選「`<body>` 比照 `<html>`」）。** 41 條 AC 各自對應到至少一個 slice；rev 6 新增的 AC-41 與改寫的 AC-12、AC-17、AC-30 (g)、AC-32 (g) 由 S10 承接（AC-12 的 WebKit 由 Verify），S10 的完成定義引用 AC ID 並附永久回歸測試；I-1 到 I-15 都有測試策略。與 producer 規範：無資安觸發；公開簽章不變；`applyTheme(theme, document.body)` 回到 0.24.0 行為，相對 0.24.0 的可見改變只剩 `<body>` 內子容器的情形（D20、MIGRATION 第 7 項）；`createTheme()`、`themeToCSS()`、`index.css` 輸出不變，凍結 fixture 不動。

### 結論（rev 5 重跑，2026-12-07）

**就緒（閘門 A rev 5 已通過，使用者 2026-12-07 選「由 applyTheme 自己寫好」）。** 40 條 AC 各自對應到至少一個 slice；rev 5 新增的 AC-39、AC-40 與改寫的 AC-06、AC-12、AC-17、AC-30 (g)、AC-32 (g)、AC-36、AC-37、AC-38 由 S9 承接（AC-12 的 WebKit 由 Verify），S9 的完成定義引用 AC ID 並附永久回歸測試；I-1 到 I-15 都有測試策略。與 producer 規範：無資安觸發；公開簽章不變（`api-report.txt` 預期不變），`applyTheme(theme, el)` 的可見行為改變已列入 D20、AC-32 (g)（MIGRATION）與 changeset，隨 0.25.0 minor 發布；`createTheme()`、`themeToCSS()`、`index.css` 輸出不變，凍結 fixture 不動。

### 結論（rev 4 重跑，2026-12-07）

**就緒（閘門 A rev 4 已通過，使用者 2026-12-07 照建議）。** 38 條 AC 各自對應到至少一個 slice；新增的 AC-38 與 rev 4 改寫的 AC-12、AC-30 (g)、AC-32 (g)、AC-37 由 S8 承接（AC-12 的 WebKit 由 Verify），S8 的完成定義引用 AC ID 並附永久回歸測試；I-1 到 I-14 都有測試策略。與 producer 規範：無資安觸發；公開面不變（只改推薦寫法與 JSDoc），`createTheme()`／`applyTheme()`／`index.css` 輸出不變，凍結 fixture 不動。

### 結論（rev 3 重跑，2026-12-07）

**待閘門 A 重新確認 D17–D20 後就緒。** 37 條 AC 各自對應到至少一個 slice；S6、S7 的完成定義引用 AC ID，並各自附永久回歸測試（S6：`primary-hover.style.test.tsx` 的 AC-35 窮舉與具名、AC-36、AC-37，`primary-hover-stylesheet.test.ts` 的原始碼斷言；S7：`HoverSignals.style.test.tsx`）；I-1 到 I-13 都有測試策略。與 producer 規範：無資安觸發；公開面只多一個 CSS 變數 `--color-primary-hover-mix`（不進 `ThemeTokens`、`api-report.txt` 不變），`createTheme()`／`themeToCSS()` 輸出不變，凍結 fixture 不動；0.25.0 未發佈，無 consumer 相容問題。S7 不依賴閘門 A，可先做。

### 結論（rev 2）

（rev 2 重跑，2026-12-07）**就緒。** 34 條 AC 仍各自對應到至少一個 slice（AC-25 到 AC-28 改寫後仍由 S4 承接，AC-28 的建置後檢查在 S5）；S1 到 S5 的完成定義都引用 AC ID；I-1 到 I-12 都有測試策略；與 producer 規範無衝突，跨 change 契約變更已獲閘門 A 同意。S0 判定退回方案 A 時，S2 依其退路段落執行，AC-01 到 AC-03、AC-07（`<body>` 一句）、AC-09、AC-10 改為不適用，需以 Proposal 的下一個 revision 記錄。
