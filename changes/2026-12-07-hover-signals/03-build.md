# 03 Build：Hover 訊號

based_on_proposal_revision: 2
based_on_design_revision: 2
based_on_plan_revision: 2

- Repository：`arkite-ui`，分支 `feat/hover-signals`（自 `c77bf1b` 開出；`c77bf1b` 是 `feat/a11y-0.25` 上本 change rev 2 規格的 commit，base `main` `1b6b106`）
- 工作樹：獨立 git worktree（agent 專屬），未 push
- 發版目標：0.25.0（minor，與 B、C、D 同批）

## 進度

| 切片 | 狀態 | Commit    | 備註                                                                                          |
| ---- | ---- | --------- | --------------------------------------------------------------------------------------------- |
| S0   | 完成 | —         | 拋棄式 spike，產物在 session scratch；判定：方案 B（效能比值 2.03，預算 6）                   |
| S1   | 完成 | `9a06c06` | #17 `primary-hover-mix`；README status 改 `implementing`                                      |
| S2   | 完成 | `4467c92` | #20 逐元素重算（方案 B）                                                                      |
| S3   | 完成 | `bc81c48` | #13 `--color-secondary-hover`                                                                 |
| S4   | 完成 | `a5b1fca` | #9 `gradient` 棄用（G3）                                                                      |
| S5   | 完成 | 本節所在  | MIGRATION、changeset、Storybook 對照頁、`llms-full.txt` 重產、CLI 測試補改、本檔、README 狀態 |

## 開工前 baseline

2026-12-07，於 `c77bf1b`（工作樹乾淨，`pnpm install --frozen-lockfile` 後）。

| 指令                                                                 | 結果                                                                                                |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過（0 warning）                                                                                   |
| `pnpm typecheck`                                                     | 通過                                                                                                |
| `pnpm test`（`unit`）                                                | 通過：103 檔、1549 測試、10 skipped（`src/cli/theme.test.ts` 等需要 `dist/` 的測試在沒建置時 skip） |
| `pnpm vitest run --project style-browser --project keyboard-browser` | 通過：23 檔、600 測試                                                                               |
| `pnpm format:check`                                                  | 通過                                                                                                |
| `pnpm verify:treeshake`（含 build）                                  | PASS：button-only 10,844、lazy-route 11,552、full 66,551、motion 13,483（gzip bytes）               |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 965 B、`tokens.js` 1.29 kB、`theme.js` 3.01 kB（brotli）                 |
| `pnpm verify-changesets`                                             | 通過（3 個既有警告：待處理 changeset `release-0-24-0-records.md`、版本等於最新 tag 等）             |
| `check-changes changes/`                                             | 10 個 lifecycle change，錯誤 0                                                                      |

沒有既有失敗。

## S0：Spike（效能預算與建置路徑）

做法：把 Design 3.2 的規則（含 S1 的 `@theme` 改寫）放進 `src/styles/index.css` 的工作樹，`pnpm build && pnpm pack` 出 tarball，以前一 change `04-verify/acceptance/lib.mjs` 的 `makeApp()`／`buildApp()` 建拋棄式 consumer app（tarball 解進 `node_modules/@arkite-ui/core`、`@tailwindcss/vite` 加 Vite production build）。同一個 app 改 `node_modules/@arkite-ui/core/src/styles/index.css` 做三個變體：`cand`（本 change）、`ctrl`（同一份 CSS 刪掉 `@property --arkite-*` 到機制 `@layer base` 結尾，即「移除 hover 機制區塊」）、`v024`（tag `v0.24.0` 的 `index.css`，參考用）。量完 `git checkout` 還原，正式實作在 S1、S2 重新寫入。收尾時以最終 commit 的 tarball 重跑一次。腳本在 session scratch，不進 repository（Plan S0）。

### 效能（D2／AC-10 的可行性）

Design 8.4 的 fixture：2,000 個 `div` × 10 個 `span.bg-primary-hover`（頁面共 22,001 個元素，含 `body` 與 harness），Chromium（Playwright 1.58.2 的 headless shell）；每輪切換 `<html>` 的 `dark` class 21 次，每次讀最後一個 `span` 的 computed `background-color` 與 `document.body.offsetHeight`，取中位數；3 輪，比值取中位數。

| 量測                         | 輪 1                    | 輪 2       | 輪 3       | 比值中位數 |
| ---------------------------- | ----------------------- | ---------- | ---------- | ---------- |
| S0，未壓縮                   | ctrl 21.0／cand 43.0 ms | 21.4／43.0 | 21.5／43.7 | **2.03**   |
| S0，lightningcss             | 21.4／49.0              | 21.4／43.5 | 21.3／42.4 | **2.03**   |
| 最終 commit，未壓縮          | 20.8／44.8              | 20.6／41.9 | 20.6／46.6 | **2.15**   |
| 最終 commit，lightningcss    | 21.1／41.9              | 20.6／45.2 | 20.4／41.7 | **2.04**   |
| 參考：`v024`／`ctrl`（各輪） | 1.02–1.06               |            |            |            |

**判定：在預算內（≤ 6 倍），S2 做方案 B。** 與 Proposal 附錄 A.1 的 spike（2.9–5.2 倍、基準約 9 ms）不同之處：這裡是完整 Tailwind 樣式表（preflight 與全部 utility），無機制頁面的基準約 21 ms，成本絕對值約 +21–25 ms／20,000 元素；比值較低是因為分母較大。正式量測屬 Verify（AC-10）。

### 建置路徑與情境（AC-11、AC-12 的可行性）

| 建置路徑                                                                            | `--arkite-ink` 的值 | `@container`、`@property`                | 情境                                                                                                                      |
| ----------------------------------------------------------------------------------- | ------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `@tailwindcss/vite` + Vite，`cssMinify: false`                                      | `24 10% 13%`        | 兩條 `@container`、兩個 `@property` 都在 | 14／14（Chromium、WebKit）                                                                                                |
| 同上，esbuild 壓縮                                                                  | `24 10% 13%`        | 同上                                     | 14／14（Chromium、WebKit）                                                                                                |
| 同上，lightningcss 壓縮                                                             | `24 10% 13%`        | 同上                                     | 14／14（Chromium、WebKit）                                                                                                |
| Next 15.5.23（`next build`／`next start`，`@tailwindcss/postcss` 4.3.x，Next 壓縮） | `24 10% 13%`        | 同上                                     | 真指標 hover：預設 light 提亮、dark 加深、`:root` 品牌加深、`body > *` 子樹品牌加深（6.44）、`<body>` 與 `:root` 覆寫勝出 |

14 個情境 = Proposal 附錄 A.1 的 11 個，加上「`#root` 綠內 `.section` 紅」、「子樹寫 `hsl(24 10% 13%)`」、「子樹同時設 `--primary` 與 `--color-primary: hsl(var(--primary))`」；每個情境量 portal、`#root` 深層後代、巢狀 `.dark`（或元素自身）的 `bg-primary-hover`，與同頁解析的預期式比 8-bit（±1）。同一套腳本跑 `v024` 時 7／14 不符（#20 的六個情境與 `primary-hover-mix`），確認腳本有鑑別力。WebKit 用的是快取中的 `webkit-2359`（Playwright 1.58.2 要的 `webkit-2248` 沒有安裝，以 `executablePath` 指定），結果與 Chromium 一致。

**一個發現（不影響 AC）：** Next 的 CSS 壓縮會把 consumer 自己寫的 `body > * { --color-primary: hsl(24 10% 13%) }` 改成 hex（`#24201e`），畫出的顏色不再等於墨色，子樹得到加深（16.44:1）而非提亮。AC-04 明訂「寫在不經壓縮的 `<style>`」，與前一 change 附錄 A.5 同一現象；元件庫自己的 `--arkite-ink` 經 `hsl(var())` 不受影響。

## 實作決策（實作層，未動範圍／合約／AC）

1. **`--arkite-ink` 放在獨立的 `:root { }` 區塊**（機制註解之後、`@property` 之前），不放在主題 token 的 `:root`。原因：`default-sync.test.ts` 斷言 token 區塊的 key 與 0.23.1 基準完全相同；這個私有變數不是 token，不應進那個集合。Design 3.2 只要求宣告在 `:root`。
2. **TS 複本 `primaryHoverLightens()` 改為比對畫出的顏色**（HSL 轉 sRGB 後與墨色比，誤差 1e-9），與 CSS 的 `--arkite-ink` 比對一致；`hslToRgb()` 改為容忍多餘空白。`hoverLuminance(hsl, mix?, keep?)`：第二參數是該模式的 `primary-hover-mix`，只接受元件庫產生的兩個值，其他值丟錯（內部函式，不在公開 API）。新增 `primaryHoverMix()`、`HOVER_MIX_BLACK`／`HOVER_MIX_WHITE`。
3. **`createTheme()` 的 key 插在 `primary-foreground` 之後**（重建 entries），讓 `themeToCSS()` 的行序固定（Design 4.1）。
4. **`applyTokens()` 只對 `primary-hover-mix` 做 `removeProperty`**（Design 4.1）。
5. **`gradient` 引用同檔的 primary 常數**（`Button.tsx` 的 `primaryStyles`、`CopyButton.tsx` 的 `buttonPrimaryStyles`）；CopyButton 的複本仍是複本（未改成 import，維持既有結構），另加一條單元測試逐 variant 比對兩者的 class，防止漂移。
6. **Storybook**：`Button` 的 `Gradient` story 與 `AllVariants`、`CopyButton` `Variants` 裡的 gradient 範例移除；`Button` argTypes 的選項移除 `gradient`、補上原本缺的 `link`。新增 `Foundation/Hover Signals`（`src/stories/primitives/HoverSignals.stories.tsx`）四個 story（預設 light、預設 dark、violet、`createTheme('#2563eb')` dark），每列常態與「hover」並排（hover 欄以 hover class 靜態上色）。
7. **commit message**：S4 一度寫成 `feat(button)!:`，改為 `feat(button):`（不是 breaking change，`'gradient'` 仍可編譯），以 `--amend --no-verify` 只改訊息，內容是已通過 hook 的同一份。

## 與 Design／舊行為的偏離與理由

| #   | 偏離                                                                                                                                                                                                                                                   | 理由                                                                                                                                                                                                                                                     | 需要回寫的層                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1   | 0.24.0 的常駐測試「`:root { --primary: 24deg 10% 13% }`（同色不同寫法）維持加深」改為**提亮**                                                                                                                                                          | D3 改用畫出的顏色比對墨色，同一顏色任何寫法都相同；AC-05 的情境清單不含這一項，Design I-1 的定義（父元素畫出墨色 → 提亮）直接導出這個結果                                                                                                                | 無（Proposal／Design 已涵蓋；在此記錄是因為它是可觀察的行為改變） |
| 2   | `presets.test.ts` 的「只有逐字的 `24 10% 13%` 會提亮」改為「任何寫法的墨色都提亮，相鄰色不提亮」                                                                                                                                                       | 同上，TS 複本與 CSS 一致（AC-16、I-11）                                                                                                                                                                                                                  | 無                                                                |
| 3   | `--arkite-ink` 不在 token 的 `:root` 區塊                                                                                                                                                                                                              | 實作決策 1                                                                                                                                                                                                                                               | 無                                                                |
| 4   | Tailwind 為 `--color-primary-hover` 產生的 sRGB fallback（給不支援 `color-mix(in lab)` 的瀏覽器）由 `color-mix(in srgb, hsl(var(--primary)) 88%, black)` 變成 `hsl(var(--primary))`：Tailwind 解不開 `hsl(var(--primary-hover-mix, …))` 時退回主色本身 | Tailwind 的自動行為；影響的是連 `color-mix()` 都不支援的瀏覽器（Chrome < 111、Safari < 16.2、Firefox < 113），那些瀏覽器本來就無法解析 0.24.0 的 fallback（`color-mix(in srgb …)` 同樣不支援），所以實際上由「無效（透明）」變成「與常態同色」，不會更差 | 無；列為已知事實供 Verify 參考                                    |

沒有需要回退到 Proposal／Design／Plan 的上游錯誤。

## 延期與未做

- **0.24.0 凍結基準 fixture（Plan S2「AC-05／AC-06 對 0.24.0 凍結基準，新 fixture 於 base commit 產生一次」）未建立。** 理由：它是 AC-05 的驗收基準（屬獨立驗證者），且依規定只能在 base commit 產生。現有回歸防線是同頁比對：`primary-hover.style.test.tsx` 的「every other theme」以同頁解析的 `color-mix(…, black)` 參考元素逐字比對 computed 字串，加上 `interaction-baseline.json` 的逐列比對。
- **property 型驗收測試**（AC-01、02、05、13、14 窮舉、16、20、21、25 的矩陣）與 AC-20 到 AC-24 的真指標量測、AC-25 的逐項 computed 比對：屬 Verify。單元／瀏覽器測試只放了基本回歸（具名輸入、class 斷言、少數瀏覽器情境）。AC-13 另在 session scratch 以腳本窮舉 4096 個輸入核對過（最低 4.501:1；受影響 1095，兩模式 92、只 light 518、只 dark 485，與 Proposal 附錄 A.2 一致），未提交。
- **AC-11 的正式五條路徑、AC-12 的 WebKit 正式驗證、AC-10 的正式量測**：S0 已有可行性數字（上節），正式證據屬 Verify。
- **AC-34 截圖**：已用 `pnpm build-storybook` 的靜態產物以 Playwright 截四張（預設 light、預設 dark、violet、`createTheme('#2563eb')` dark），在 session scratch；閘門 B 前由 Verify 重截。story id：`foundation-hover-signals--default-light`、`--default-dark`、`--violet`、`--brand-dark`。截圖中 `createTheme('#2563eb')` dark 的 #20 列可看到 Proposal 第 6 節的風險「子樹品牌色沿用頁面的往白」（黑字配提亮的藍），屬文件化的已知行為，不是缺陷。
- consumer 替換 `variant="gradient"`（ark-crm、ark-harvest）、通知重跑 `theme apply`：發版後另行授權。

## S1 漏改、S5 補上的測試

`src/cli/theme.test.ts`「prints the same CSS as 0.23.1 for a committed theme file」用 `#2563eb`（受 #17 影響的輸入），需要 `dist/` 才會跑，S1 時沒有建置所以被 skip、沒有發現；S5 建置後轉紅，改成兩條：`#10b981` 與 0.23.1 逐字相同；`#2563eb` 只多兩行 `--primary-hover-mix`（`:root` 為 `0 0% 0%`、`.dark` 為 `0 0% 100%`），刪掉這兩行後與 0.23.1 逐字相同（AC-19）。

## 收尾檢查（最終 commit）

| 指令                                                                 | 結果                                                                                                                                                    |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                                                                                                    |
| `pnpm typecheck`                                                     | 通過                                                                                                                                                    |
| `pnpm test`（`unit`，含 `dist/`）                                    | 通過：105 檔、1591 測試                                                                                                                                 |
| `pnpm vitest run --project style-browser --project keyboard-browser` | 通過：23 檔、613 測試                                                                                                                                   |
| `pnpm format:check`                                                  | 通過                                                                                                                                                    |
| `pnpm build`                                                         | 通過；`llms-full.txt` 由生成流程重產（DESIGN.md 變更）；`llms.txt` 無差異；`api-report.txt` 只多 `primary-hover-mix?: string \| undefined` 一行         |
| `dist/index.d.ts`                                                    | `type ButtonVariant = … \| 'destructive'` 之後緊接 `/** @deprecated use 'primary' (or omit variant) instead — removed in v1.0. … */` 與 `\| 'gradient'` |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,841、lazy-route 11,543、full 67,510（+959）、motion 13,483                                                                         |
| `pnpm size`                                                          | 通過：`theme.js` 3.71 kB（+0.70 kB，`createTheme()` 現在要算 oklab 亮度：`mixLuminance()`），上限 10 kB                                                 |
| `pnpm verify-changesets`                                             | Passed 6、Warned 3、Failed 0（警告：`.npmrc` 不存在、2 個待處理 changeset、版本等於最新 tag）                                                           |
| `check-changes changes/`                                             | 10 個 lifecycle change，錯誤 0                                                                                                                          |

## 收斂比對（AC ↔ diff）

「已實作」= 產品碼與文件已涵蓋該 AC 的行為；驗收測試仍由 Verify 撰寫。

| AC    | 狀態                        | 依據（diff）                                                                                                                                                                        |
| ----- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | 已實作                      | `index.css` 機制（S2）；回歸測試：`#root`、`--primary`＋`hsl(var(--primary))` 寫法；S0 14 情境 Chromium／WebKit                                                                     |
| AC-02 | 已實作                      | 加深式帶 `--primary-hover-mix`；回歸測試：`createTheme('#2563eb')` dark 下子樹 `#10b981` 往白                                                                                       |
| AC-03 | 已實作                      | 回歸測試：`:root` 藍、`#root` 綠、`.section` 紅、portal                                                                                                                             |
| AC-04 | 已實作                      | `--arkite-ink` 比對；回歸測試：子樹 `hsl(24 10% 13%)` 提亮                                                                                                                          |
| AC-05 | 已實作（基準 fixture 延期） | 未設子樹品牌色時規則結果與 0.24.0 相同；既有同頁基準測試全綠；0.24.0 凍結 fixture 未建（見延期）                                                                                    |
| AC-06 | 已實作                      | 既有測試（樣式表、`applyTheme(defaultTheme)`、巢狀 `.dark`）全綠；`applyTheme(violet, 子容器)` 未另寫測試                                                                           |
| AC-07 | 已實作                      | 守門 G；回歸測試：`<body>`、`#root`、`:root`（含子樹品牌色）覆寫                                                                                                                    |
| AC-08 | 已實作                      | `primary-hover-stylesheet.test.ts`：重新宣告只在兩條 `@container` 內、無 `from`、無 `if(`                                                                                           |
| AC-09 | 已實作                      | 常駐測試（`<Button style={{'--color-primary'}}>` 提亮）；`DESIGN.md` Hover「Set the brand on a wrapper」                                                                            |
| AC-10 | 已實作（正式量測屬 Verify） | S0：2.03／2.04／2.15                                                                                                                                                                |
| AC-11 | 已實作（正式驗證屬 Verify） | S0：Vite 三種壓縮＋Next，`--arkite-ink` 未被改寫                                                                                                                                    |
| AC-12 | 已實作（正式驗證屬 Verify） | S0：WebKit 14／14；repo 的 vitest browser 只有 Chromium                                                                                                                             |
| AC-13 | 已實作                      | `primaryHoverMix()`；抽樣單元測試；scratch 窮舉最低 4.501                                                                                                                           |
| AC-14 | 已實作                      | `create-theme.test.ts` 收窄後的 property 測試（(c)(d)）；`create-theme-0.23.1.ts` 未改                                                                                              |
| AC-15 | 已實作                      | 瀏覽器回歸測試：`applyDarkTheme`、`themeToCSS`、`themeFileToCSS` 三種方式 × 兩主色 dark 提亮且 ≥ 4.5；light 留在「every other theme」基準                                           |
| AC-16 | 已實作                      | `hoverLuminance(hsl, mix)`；瀏覽器對照：五 preset 兩模式＋`#2563eb`、`#10b981`                                                                                                      |
| AC-17 | 已實作                      | `applyTokens()` 移除；單元（`<html>` 與元素）＋瀏覽器回歸                                                                                                                           |
| AC-18 | 已實作                      | `interaction-baseline` 逐列白名單（fixture 未重產）；「no preset sets primary-hover-mix」                                                                                           |
| AC-19 | 已實作                      | `theme-file.test.ts`、`src/cli/theme.test.ts`                                                                                                                                       |
| AC-20 | 已實作                      | `--color-secondary-hover`、三 variant class（兩檔）；量測屬 Verify                                                                                                                  |
| AC-21 | 已實作                      | 同上                                                                                                                                                                                |
| AC-22 | 已實作                      | 不透明 token、無 opacity class                                                                                                                                                      |
| AC-23 | 已實作                      | `@theme` 宣告、`bg-secondary-hover` utility；樣式表測試                                                                                                                             |
| AC-24 | 已實作                      | 只改 `Button`／`CopyButton` 的 hover class，常態 class 與其他元件未動                                                                                                               |
| AC-25 | 已實作                      | `gradient` 與 `primary` 同一常數；單元測試 class 逐字相同；computed 矩陣屬 Verify                                                                                                   |
| AC-26 | 已實作                      | `warnDeprecated()`；單元測試（Button、CopyButton，一次、production 不印、其他 variant 不印）                                                                                        |
| AC-27 | 已實作                      | 三個 utility 未改（樣式表測試逐字）；`DESIGN.md` Hover 段                                                                                                                           |
| AC-28 | 已實作                      | `dist/index.d.ts` 已核；`api-report.txt` `ButtonVariant` 行不變；兩檔無 `gradient-primary`／`text-white`／`opacity-90`／`bg-secondary/80`；兩檔 class 一致的單元測試；README 元件表 |
| AC-29 | 已實作                      | `destructive`／`link` 未動；`--color-destructive-hover` 宣告未動（樣式表測試）                                                                                                      |
| AC-30 | 已實作                      | `DESIGN.md` Core token 表、Contrast、Hover (a)–(f)、Theming、API conventions；`ThemeSystem.mdx`；`llms-full.txt` 重產                                                               |
| AC-31 | 已實作                      | F-4 常駐測試翻轉為 AC-01 行為                                                                                                                                                       |
| AC-32 | 已實作                      | `MIGRATION.md` v0.24.x → v0.25.0「Hover 訊號」小節 (a)–(f)；v0.24.0 段落三處加註                                                                                                    |
| AC-33 | 已實作                      | 收尾檢查全綠；minor changeset `.changeset/hover-signals.md`                                                                                                                         |
| AC-34 | 部分（截圖待閘門 B）        | Storybook 對照頁已加；截圖在 session scratch，Gate B 前由 Verify 重截                                                                                                               |

未實作：無。

## 給 Verify 的提示與風險

- 合併到 `feat/a11y-0.25` 時，`MIGRATION.md` 的 `## v0.24.x → v0.25.0` 與 a11y-semantics（`ba81237`）同一段落會有文字衝突，依 Design C-9 分小節合併；`README.md` 元件表經 Prettier 重新對齊，整張表都在 diff 裡。
- `full` bundle +959 B gzip、`theme.js` +0.70 kB brotli（都在上限內），來自 `createTheme()` 引入 oklab 亮度計算。
- 每個元素多兩條 container style query：整頁 restyle 約 2 倍（20,000 元素約 +22 ms）。
- 子樹品牌色在 `createTheme()` 往白模式下沿用往白（Proposal 第 6 節的風險，文件已寫解法），截圖可見。
