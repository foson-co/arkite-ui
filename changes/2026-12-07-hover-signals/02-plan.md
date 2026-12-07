# 02 Plan：Hover 訊號

revision: 2
based_on_design_revision: 2

分支 `feat/a11y-0.25`（base `1b6b106`）。本 change 先於 B（`2026-12-07-contrast-focus`）實作。每個 slice 一個以上的 commit，commit 前跑該 slice 的測試；所有 slice 完成後跑 AC-33 的全套閘門。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                       | 受影響下游 |
| -------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1        | 2026-12-07 | 初版                                                                                                                                                       | —          |
| 2        | 2026-12-07 | 閘門 A 將 #9 改為 G3：S4 改為棄用 `gradient`（等同 `primary`、型別 `@deprecated`、dev 警告）；S5 加 `dist/index.d.ts` 檢查與 README 元件表；readiness 重跑 | —          |

## 切片總覽

| Slice | 內容                                                                                           | 相依                                                                                        | 可並行                                                        |
| ----- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| S0    | Spike：逐元素機制經五條建置路徑與效能預算（拋棄式）                                            | 閘門 A                                                                                      | 與 S1、S3 並行                                                |
| S1    | #17 `primary-hover-mix`：token、`createTheme()`、套用函式、TS 複本、CSS 讀取點、測試、文件段落 | 閘門 A                                                                                      | 與 S0、S3 並行                                                |
| S2    | #20 逐元素重算（或 D1 退路方案 A）                                                             | S0 結論、S1（加深式含 mix）                                                                 | 否                                                            |
| S3    | #13 `--color-secondary-hover` 與三個 variant                                                   | 閘門 A                                                                                      | 與 S0、S1 並行（`index.css` `@theme` 同區塊，後合併者解衝突） |
| S4    | #9 `gradient` 棄用（等同 `primary`）                                                           | S1（`createTheme()` hover 的對比保證）、S3（同檔 `Button.tsx`／`CopyButton.tsx`，避免衝突） | 否                                                            |
| S5    | 發版面：MIGRATION、對照頁、生成檔、changeset、全套閘門                                         | S1–S4                                                                                       | 否                                                            |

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

## Readiness check（2026-12-07）

### AC → Slice 對照

| AC    | Slice                    | AC    | Slice  | AC    | Slice              |
| ----- | ------------------------ | ----- | ------ | ----- | ------------------ |
| AC-01 | S2                       | AC-13 | S1     | AC-25 | S4                 |
| AC-02 | S2（依賴 S1 的 mix）     | AC-14 | S1     | AC-26 | S4                 |
| AC-03 | S2                       | AC-15 | S1     | AC-27 | S4                 |
| AC-04 | S2                       | AC-16 | S1、S2 | AC-28 | S3、S4             |
| AC-05 | S1（回歸）、S2           | AC-17 | S1     | AC-29 | S4、S5             |
| AC-06 | S2                       | AC-18 | S1     | AC-30 | S1、S2、S3、S4、S5 |
| AC-07 | S2                       | AC-19 | S1     | AC-31 | S2                 |
| AC-08 | S2                       | AC-20 | S3     | AC-32 | S5                 |
| AC-09 | S2                       | AC-21 | S3     | AC-33 | S5                 |
| AC-10 | S0（可行性）、S2、Verify | AC-22 | S3     | AC-34 | S5                 |
| AC-11 | S0（可行性）、S2、Verify | AC-23 | S3     |       |                    |
| AC-12 | S2、Verify               | AC-24 | S3     |       |                    |

34 條 AC 都對應到至少一個 slice；S1 到 S5 的完成定義都引用 AC ID（S0 為 spike，只產出判定）。

### Design 不變量 → 測試策略

| 不變量 | 測試                                                                 |
| ------ | -------------------------------------------------------------------- |
| I-1    | `primary-hover.style.test.tsx` 子樹情境（S2）；WebKit 由 Verify 腳本 |
| I-2    | AC-07 測試（S2）                                                     |
| I-3    | 對 0.24.0 凍結基準逐字比對（S2）                                     |
| I-4    | AC-08 原始碼斷言（S2）                                               |
| I-5    | 原始碼斷言（S1）                                                     |
| I-6    | 4096 窮舉（S1）                                                      |
| I-7    | 對 `create-theme-0.23.1.ts` 比對（S1）                               |
| I-8    | AC-17 瀏覽器與單元測試（S1）                                         |
| I-9    | `gradient` 與 `primary` 逐項比對、`console.warn` spy（S4）           |
| I-10   | `secondary-hover.style.test.tsx`（S3）                               |
| I-11   | AC-16 亮度比對（S1、S2）                                             |
| I-12   | AC-24、AC-27、AC-28、AC-29（S3、S4、S5）                             |

### 與 producer 規範的衝突檢查

- 安全：無觸發點（Proposal 第 5 節）。
- API／公開契約：`ThemeTokens` 新增選用 key、新 token `--color-secondary-hover`、`createTheme()` 輸出改變、`<body>` 覆寫語意改變，都已列在 D5、D7、D8、D4、D14，並由 AC-32（MIGRATION）、AC-33（`api-report.txt`、minor changeset）處理。依 semver 0.x 慣例以 minor 發布，與 0.24.0 的做法一致。
- 資料契約：松煙 AC-19 與 interaction-signals 數條 AC 被收窄或取代（Design 第 7 節）；閘門 A（Wilson，2026-12-07）已同意 D8、D14，此項已解。
- 棄用政策（rev 2）：`gradient` 沿用元件庫既有的棄用慣例（union 成員 `@deprecated`、`warnDeprecated()` dev-only 一次、1.0 移除，與 Alert `'error'` 相同），0.x minor 內不破壞編譯，與 producer 的相容性規則一致。
- 生成檔：`llms-full.txt`、`api-report.txt` 只經生成流程更新（arkite-ui 共享記憶的規則）。
- 凍結 fixture：`create-theme-0.23.1.ts`、`baseline-0.23.1.json`、`interaction-baseline.json` 不修改；新增的 0.24.0 基準 fixture 只在 base commit 產生一次。

### 結論

（rev 2 重跑，2026-12-07）**就緒。** 34 條 AC 仍各自對應到至少一個 slice（AC-25 到 AC-28 改寫後仍由 S4 承接，AC-28 的建置後檢查在 S5）；S1 到 S5 的完成定義都引用 AC ID；I-1 到 I-12 都有測試策略；與 producer 規範無衝突，跨 change 契約變更已獲閘門 A 同意。S0 判定退回方案 A 時，S2 依其退路段落執行，AC-01 到 AC-03、AC-07（`<body>` 一句）、AC-09、AC-10 改為不適用，需以 Proposal 的下一個 revision 記錄。
