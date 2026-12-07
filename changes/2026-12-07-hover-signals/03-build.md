# 03 Build：Hover 訊號

based_on_proposal_revision: 6
based_on_design_revision: 6
based_on_plan_revision: 6

- Repository：`arkite-ui`，分支 `feat/hover-signals`（自 `c77bf1b` 開出；`c77bf1b` 是 `feat/a11y-0.25` 上本 change rev 2 規格的 commit，base `main` `1b6b106`）
- 工作樹：獨立 git worktree（agent 專屬），未 push
- 發版目標：0.25.0（minor，與 B、C、D 同批）

## 進度

| 切片 | 狀態 | Commit                                 | 備註                                                                                                    |
| ---- | ---- | -------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| S0   | 完成 | —                                      | 拋棄式 spike，產物在 session scratch；判定：方案 B（效能比值 2.03，預算 6）                             |
| S1   | 完成 | `9a06c06`                              | #17 `primary-hover-mix`；README status 改 `implementing`                                                |
| S2   | 完成 | `4467c92`                              | #20 逐元素重算（方案 B）                                                                                |
| S3   | 完成 | `bc81c48`                              | #13 `--color-secondary-hover`                                                                           |
| S4   | 完成 | `a5b1fca`                              | #9 `gradient` 棄用（G3）                                                                                |
| S5   | 完成 | `2425b90`                              | MIGRATION、changeset、Storybook 對照頁、`llms-full.txt` 重產、CLI 測試補改、本檔、README 狀態           |
| S6   | 完成 | `94c5e87`                              | （rev 3）FIX-1：混色方向在 `:root` 解析成 `--color-primary-hover-mix`；見「verify round-01 FIX 修正」   |
| S7   | 完成 | `397a6f5`                              | （rev 3）FIX-2：`DefaultDark` story 在預設 globals 下畫成 dark                                          |
| S8   | 完成 | `78d786a`（追加 `633305c`、`f020025`） | （rev 4）FIX-3：子樹整套重新解析寫法改四行、AC-38 回歸測試、O-7、O-8；見「verify round-02 FIX 修正」    |
| S9   | 完成 | `979b5ed`                              | （rev 5）FIX-4：`applyTheme(theme, el)` 寫子樹的三個 `--color-primary*`；見「verify round-03 FIX 修正」 |
| S10  | 完成 | `b38409a`                              | （rev 6）FIX-5：`applyTheme(theme, document.body)` 不寫 `--color-*`；見「verify round-04 FIX 修正」     |

rev 3 閘門 A 通過後的 README 狀態 commit：`30fbbe9`（`proposed` → `approved` → `implementing`）。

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
- 子樹品牌色在 `createTheme()` 往白模式下沿用往白（Proposal 第 6 節的風險，文件已寫解法），截圖可見。（rev 3：解法改為設 `--color-primary-hover-mix`）

## verify round-01 FIX 修正（rev 3，S6、S7）

依 Proposal／Design／Plan rev 3（閘門 A 2026-12-07 重新確認，使用者照推薦：D17 = A、D18–D20 採建議值、AC-35–AC-37）。同一分支 `feat/hover-signals`、同一個專屬 worktree，自 `54d8cca` 起；未 push。

| Commit    | 內容                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| `30fbbe9` | README：rev 3 閘門 A 通過，`proposed` → `approved` → `implementing`                         |
| `94c5e87` | S6（FIX-1）：`--color-primary-hover-mix`、回歸測試、文件、`llms-full.txt` 重產              |
| `397a6f5` | S7（FIX-2）：`useThemeOnPage()` 以 `defaultTheme` 依模式套用、`HoverSignals.style.test.tsx` |
| 本節所在  | 本檔 `based_on_*` 改為 3、本節、README `implementation_commits` 與狀態 `built`              |

### 開工前 baseline（`54d8cca`，`pnpm install --frozen-lockfile` 後）

| 指令                                                                 | 結果                                                                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                   | 通過                                                                                                          |
| `pnpm test`（`unit`，未建置）                                        | 通過：104 檔、1580 測試、11 skipped（需要 `dist/` 的 CLI 測試）                                               |
| `pnpm vitest run --project style-browser --project keyboard-browser` | 通過：23 檔、613 測試                                                                                         |
| `pnpm build`                                                         | 通過，工作樹無差異                                                                                            |
| `pnpm verify-changesets`                                             | 建置後 Passed 6、Warned 3、Failed 0（建置前跑會因 `dist/index.js` 不存在而 Failed 1，屬執行順序，非既有失敗） |
| `check-changes changes/`                                             | 錯誤 0；本 change 3 個 WARN（本檔 `based_on_*` 為 2，stale）                                                  |

沒有既有失敗。

### S6：混色方向在 `:root` 解析（FIX-1）

- `src/styles/index.css`：`--arkite-ink` 所在的一般 `:root` 區塊新增 `--color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));`（不在 `@theme`、不進 `ThemeTokens`，D18）；`@theme` 的 `--color-primary-hover`、兩條 `@container` 查詢中的加深式、規則 1 的重新宣告都改讀 `var(--color-primary-hover-mix)`；`@theme` 與機制區塊註解改寫（方向與填色、前景同在 `:root` 解析的理由、巢狀 `.dark`、子樹改方向設 `--color-primary-hover-mix`）。`--arkite-ink`、探針、守門結構未動。
- `src/theme/contrast.ts`：只改 `hoverLuminance()` 註解；邏輯不變。`presets.ts`、`create-theme.ts`、`apply-theme.ts`、`theme-file.ts`、凍結 fixture、`api-report.txt` 與 `54d8cca` 逐字相同（`git diff --stat` 為空）。
- 測試：
  - `src/theme/primary-hover-stylesheet.test.ts`：加深式常數改為讀 `var(--color-primary-hover-mix)`；新增「`--color-primary-hover-mix` 恰宣告一次、值逐字、所在區塊選擇器恰為 `:root`、不在 `@theme`；整份樣式表唯一的 `var(--primary-hover-mix` 就在該宣告」；「不宣告 `--primary-hover-mix`」改用 `/(?<![\w-])--primary-hover-mix\s*:/`（Design I-5）；字面色檢查不再需要排除 `hsl(var(--primary-hover-mix…))`。
  - `src/theme/primary-hover.style.test.tsx` 新 describe「nested .dark and sub-container themes keep the page hover direction (FIX-1)」：AC-35 具名 6 例（`themeToCSS`／`themeFileToCSS`／`applyTheme` × `#2563eb`、`#4263EB`；`.dark` 本身、`section`、深層、`.dark` 內再巢狀 `.dark` 與其深層共 5 個 `bg-primary-hover` 位置，加兩顆真指標 hover 的 `Button`，全部與 `<body>` 直接子元素逐字相同且等於 AC-35 的 Chromium 字串；頂層換算 8-bit 與 `interaction-baseline.json` 的 `#… light` hover 相同；前景對巢狀 hover ≥ 4.5）、AC-35 4096 窮舉、AC-36 4 例（預設主題／`applyTheme(violet)` × 兩種子容器套用）、AC-37 (a)、(b)、「只設 `--primary-hover-mix` 無作用」2 例；AC-02 既有「subtree brand under a theme that sets primary-hover-mix」擴充為 `<html>` 上 `applyDarkTheme()` 與 `themeToCSS()` 規則兩種，並多斷言深層位置。
  - `src/theme/__fixtures__/browser-color.ts` 新增 `oklabLuminance()`：窮舉的 AA 檢查以 computed `oklab()` 字串在 8-bit 量化前的亮度計算（與 `contrast.ts` `mixLuminance()` 同一套矩陣）。理由見實作決策 S6-1。
- 文件：`DESIGN.md` Core token 表加 `--color-primary-hover-mix` 列；Contrast 段改為「混向 `var(--color-primary-hover-mix)`，在 `:root` 解析、繼承、不在 `@theme`」；Hover 段子樹品牌色改為「toward the page's `--color-primary-hover-mix`」，新增「方向在 `:root` 解析（巢狀 `.dark`、`applyTheme(theme, el)` 不改，子樹上的 `--primary-hover-mix` 無作用）」與「子樹要別的方向設 `--color-primary-hover-mix`，整套重新解析時寫 `hsl(var(--primary-hover-mix))`」兩點，刪除原本建議子樹設 `--primary-hover-mix: 0 0% 0%`（或 `--primary-foreground`）的那一點；Theming 段補同一規則。`ThemeSystem.mdx`：token 表加列並註明 `--primary-hover-mix` 只在 `:root` 有效、品牌色段與 Interaction Signals 的 Primary hover 段對應補述。`MIGRATION.md` v0.24.x → v0.25.0：第 4 項補新公開 CSS 變數；原「子樹設 `--primary-hover-mix`」改寫為 AC-32 (g)（設 `--color-primary-hover-mix`、附 AC-37 的兩段 CSS）。changeset #17 那點補一句。`llms-full.txt` 由 `pnpm build` 重產（未手改）。

### S7：`DefaultDark` story（FIX-2）

- `src/stories/primitives/HoverSignals.stories.tsx` `useThemeOnPage()`：`theme === null` 時以 `defaultTheme` 依模式 `applyDarkTheme()`／`applyTheme()`，取代 decorator 寫在 `<html>` 的 light inline token；清理邏輯不變。
- 新 `src/stories/primitives/HoverSignals.style.test.tsx`（`style-browser`）：每例先模擬 decorator 預設 globals（移除 `dark`、`applyTheme(themePresets.default)`）再 render story；斷言 `<html>` 的 `dark` class、`getComputedStyle(html)` 的 `--primary`、外框 `bg-background` 的 computed 色（等於同頁解析的 `hsl(<background>)`）；四個 story 各一例，另一例斷言 `DefaultDark` 外框為 `rgb(22, 20, 19)`。

### 回歸測試：修正前失敗、修正後通過

S6，修正前（`54d8cca` 的 `index.css`，測試已加入）`pnpm vitest run --project style-browser src/theme/primary-hover.style.test.tsx`：9 failed／93 passed（102）。失敗項與訊息：

```text
× AC-35 #2563eb themeToCSS / themeFileToCSS   dark: expected 'oklab(0.599474 -0.0239262 -0.187998)' to be 'oklab(0.479475 -0.0239316 -0.188001)'
× AC-35 #4263EB themeToCSS / themeFileToCSS   dark: expected 'oklab(0.61083 -0.00583048 -0.182641)' to be 'oklab(0.490831 -0.00583595 -0.182643)'
× AC-35 4096 窮舉                             1003 of 4096 differ, e.g. #05f: page oklab(0.469173 …), nested oklab(0.589173 …), 4.35
× AC-36 applyDarkTheme(createTheme('#2563eb'), el) on applyTheme(violet)   deep: expected 'oklab(0.615395 …)' to be 'oklab(0.495396 …)'
× AC-37 (a)                                   expected 'oklab(0.596361 …)' to be 'oklab(0.476362 …)'
× AC-37 --primary-hover-mix on a subtree has no effect（with a subtree brand／alone）
```

（1003 與 Proposal 附錄 A.5 的 rev 2 實驗一致。）`applyTheme(createTheme('#2563eb'))` 的 AC-35 兩例、AC-36 的預設主題與 `#4263EB` light 子容器、AC-37 (b) 在 rev 2 也成立，屬不變性守門，不是 FIX-1 的鑑別測試。`primary-hover-stylesheet.test.ts` 修正前 5 failed／9 passed（`@theme` 宣告、兩條 `@container` 的 prelude、字面色檢查、新的 `:root` 宣告斷言）。修正後：兩檔全綠（unit 14／14、style 102／102）。

S7，修正前：5 例中 2 failed（`DefaultDark`：`--primary: expected '24 10% 13%' to be '40 15% 94%'`；外框 `expected 'rgb(255, 255, 255)' to be 'rgb(22, 20, 19)'`）；修正後 5／5。修正前的狀態就是 Plan 指定的突變「改回只切 class」。

### 定向突變自查（S6，每項改 `src/styles/index.css` 跑完即還原，`cmp` 確認與修正版逐位元組相同）

| 突變                                                       | unit（`primary-hover-stylesheet`） | style（`primary-hover`）                                             |
| ---------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------- |
| 規則 1 的重新宣告改回讀 `hsl(var(--primary-hover-mix, …))` | 2 紅                               | 9 紅（AC-35 具名 4、窮舉、AC-36、AC-37 (a)、IF 句 2）                |
| 兩條查詢的加深式改回讀原始 token                           | 4 紅                               | 0 紅（查詢在父元素解析，守門不成立時繼承父元素已正確的值，行為相同） |
| 刪除 `:root` 的 `--color-primary-hover-mix`                | 1 紅                               | 93 紅（預設 light、每個主題基準、AC-01、AC-06 等）                   |
| 宣告移到 `@theme`                                          | 1 紅                               | 0 紅（`@theme` 也在 `:root` 解析，行為相同；由原始碼斷言守住）       |

### 實作決策（實作層，未動範圍／合約／AC）

- **S6-1 窮舉的 AA 以 8-bit 量化前的亮度判斷。** 先以畫素（8-bit）計算時，修正後只剩 `#399` 不過：頂層與巢狀 `.dark` 逐字相同，但 8-bit 量化後白字 4.49（`contrast.ts` 算 4.501，AC-13 的最低值就落在這附近）。這是量化誤差、與 FIX-1 無關（頂層同樣是 4.49），且 AC-13 的 4.5 保證以 `contrast.ts` 定義。改用 `oklabLuminance()` 由 computed `oklab()` 字串直接算亮度（與 `mixLuminance()` 相同矩陣），前景仍以畫素計（黑或白，無量化誤差）。具名情境的對比仍以 8-bit 計（皆 > 6）。
- **S6-2 AC-35 的 0.24.0 基準。** 具名情境直接比對 AC-35 寫明的 Chromium 字串（verify round-01 的 v0.24.0 凍結 fixture 量到的值），另把頂層換算 8-bit 與既有凍結的 `interaction-baseline.json`（`#2563eb light`、`#4263EB light`，AC-18 已要求與它相同）比對；沒有新增 fixture（凍結 fixture 規則：只能在 base commit 產生）。
- **S6-3 AC-36 的期望值以同頁解析的運算式表示**（預設主題為提亮、violet 為 `…88%, black`），並斷言前景對 hover ≥ 4.5；violet 情境實測白字 6.76 由修正前的 4.02 回復。
- **S6-4 AC-02 擴充用 tuple 陣列**（`[how, apply]`），比照同檔 `ways`；物件屬性名 `apply` 內呼叫 `useStylesheetTheme()` 會被 `react-hooks/rules-of-hooks` 擋下。
- **S6-5 `ThemeTokens` 的 JSDoc 未改**（Plan：`presets.ts` 不改），`api-report.txt` 因此不變。
- **S7-1 新測試直接呼叫 story 函式**（`story({}, {} as never)`）render，不經 Storybook runtime；decorator 的預設 globals 以兩行程式碼重現。

### AC-34 截圖（閘門 B 素材）

`pnpm build-storybook` 輸出到 session scratch，以本機靜態伺服器與 repo 的 `playwright`（Chromium）開啟**預設 globals 的 iframe URL**（`iframe.html?id=foundation-hover-signals--<id>&viewMode=story`，不帶 `globals=`），每張截圖前記錄 `<html>` 狀態：

```text
default-light {"htmlClass":"","inlinePrimary":"24 10% 13%","frameBg":"rgb(255, 255, 255)"}
default-dark  {"htmlClass":"dark","inlinePrimary":"40 15% 94%","frameBg":"rgb(22, 20, 19)"}
violet        {"htmlClass":"","inlinePrimary":"250 100% 65%","frameBg":"rgb(255, 255, 255)"}
brand-dark    {"htmlClass":"dark","inlinePrimary":"221 83% 61%","frameBg":"rgb(20, 24, 31)"}
```

四張 PNG 在 session scratch（`hover-signals-{default-light,default-dark,violet,brand-dark}.png`），不進 repository；閘門 B 前由 Verify 依同法重截。verify 觀察 O-3（#20 列只設 `--color-primary`、預設 dark 下深色字配藍底）未處理：屬 story 示範寫法、不在 S7 範圍，交由 orchestrator 決定。

### 收尾檢查（`397a6f5`）

| 指令                                         | 結果                                                                                    |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                | 通過                                                                                    |
| `pnpm build`                                 | 通過；之後工作樹無差異（`llms-full.txt` 已於 `94c5e87` 由生成流程更新）                 |
| `pnpm test`（`unit`，含 `dist/`）            | 通過：105 檔、1592 測試                                                                 |
| `pnpm vitest run --project style-browser`    | 通過：17 檔、560 測試                                                                   |
| `pnpm vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                                                     |
| `pnpm format:check`                          | 通過                                                                                    |
| `pnpm verify-changesets`                     | Passed 6、Warned 3、Failed 0（警告同 baseline）                                         |
| `api-report.txt`                             | 與 `54d8cca` 逐字相同（S6 不改公開型別）                                                |
| `check-changes changes/`                     | 10 個 lifecycle change，錯誤 0、無 WARN（本檔 `based_on_*` 更新為 3 後 stale 警告消除） |

### 收斂比對（rev 3 新增與改寫的 AC）

| AC    | 狀態                        | 依據（diff）                                                                                                                                                                          |
| ----- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-35 | 已實作                      | `:root` 的 `--color-primary-hover-mix` 與三處讀取點；具名 6 例（逐字等於 AC 字串、8-bit 等於 `interaction-baseline.json`）＋ 4096 窮舉 0 差異、AA 全過                                |
| AC-36 | 已實作                      | 同上機制；4 例（violet 白字 6.76）                                                                                                                                                    |
| AC-37 | 已實作                      | (a)、(b)、IF 句 2 例；文件（DESIGN、ThemeSystem、MIGRATION）寫明 `--color-primary-hover-mix` 寫法                                                                                     |
| AC-02 | 已實作                      | 加深式讀 `:root` 解析的 mix；`<html>` 上 `applyDarkTheme(createTheme('#2563eb'))` 與 `themeToCSS()` 規則兩例；其餘情境的既有測試仍綠                                                  |
| AC-08 | 已實作                      | 原始碼斷言：`--color-primary-hover` 宣告位置不變；`--color-primary-hover-mix` 恰一次於 `:root`、值逐字、不在 `@theme`；唯一的 `var(--primary-hover-mix`；不宣告 `--primary-hover-mix` |
| AC-11 | 已實作（正式驗證屬 Verify） | 語法同 rev 2；Proposal 附錄 A.5：lightningcss、esbuild 不改寫。五條建置路徑屬 verify round-02                                                                                         |
| AC-12 | 已實作（正式驗證屬 Verify） | repo 的 browser 只有 Chromium；WebKit 具名情境屬 verify round-02                                                                                                                      |
| AC-15 | 已實作                      | light 含巢狀 `.dark`：AC-35 具名 6 例；dark 的既有 6 例仍綠                                                                                                                           |
| AC-30 | 已實作                      | (g)：Core token 表、Contrast、Hover、Theming；`ThemeSystem.mdx` 一致；`llms-full.txt` 重產                                                                                            |
| AC-32 | 已實作                      | (g)：`MIGRATION.md` 子樹方向一點改寫並附兩段 CSS；第 4 項補公開變數                                                                                                                   |
| AC-34 | 已實作（目視待閘門 B）      | S7 修正；四張預設 globals 截圖已備（見上）                                                                                                                                            |

其餘 AC（AC-01、03–07、09、10、13、14、16–29、31、33）沒有改寫，既有測試在本次收尾全綠；機制改動只換了方向的解析位置，`createTheme()`／`themeToCSS()` 輸出、元件 class 都未動。未實作：無。

### 給 verify round-02

- 預期 verify 的 `compare.mjs` 兩個引擎 50／50、`fix1-impact.test.ts` 轉綠（Plan S6 完成定義）。
- AC-11 要另查產物中 `:root` 的 `--color-primary-hover-mix` 仍為 `hsl(var(--primary-hover-mix, 0 0% 0%))`（可有空白差異）。
- 4096 窮舉以 8-bit 計時 `#399` 為 4.49（頂層同值，量化誤差），見 S6-1。

## verify round-02 FIX 修正（rev 4，S8）

依 Proposal／Design／Plan rev 4（閘門 A 2026-12-07 通過，使用者「照修正寫法，升 rev 4」：只改文件寫法與 AC、加回歸測試，`src` 程式邏輯不動）。同一分支 `feat/hover-signals`、專屬 worktree，自 `3fc8623` 起；未 push。

| Commit    | 內容                                                                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `37647e4` | 規格 rev 4：Proposal 坑 15、D19、AC-12、AC-30 (g)、AC-32 (g)、AC-37、新 AC-38；Design I-14、3.8；Plan S8；README 狀態 `built` → `implementing`            |
| `78d786a` | S8（FIX-3）：DESIGN／ThemeSystem／MIGRATION／changeset 改四行寫法、`llms-full.txt` 重產、`ThemeTokens` JSDoc、回歸測試                                    |
| `633305c` | 追加（Gate B 預先裁決，使用者 2026-12-07 同意）：verify round-01 O-1，MIGRATION「沒有改的」與 DESIGN Hover 補「墨色換寫法改為提亮」；`llms-full.txt` 重產 |
| `f020025` | 追加（同上）：verify round-01／02 O-3，`HoverSignals` story 的 #20 列 wrapper 補前景與方向；story 測試補對比斷言                                          |
| 本節所在  | 本檔 `based_on_*` 改為 4、本節、README `implementation_commits` 與狀態 `built`                                                                            |

### 開工前 baseline（`3fc8623`，`pnpm install --frozen-lockfile` 後，未建置）

| 指令                                         | 結果                                                       |
| -------------------------------------------- | ---------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                | 通過                                                       |
| `pnpm test`（`unit`）                        | 通過：104 檔、1581 測試、11 skipped（需要 `dist/` 的 CLI） |
| `pnpm vitest run --project style-browser`    | 通過：17 檔、560 測試                                      |
| `pnpm vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                        |

沒有既有失敗。

### S8：子樹整套重新解析的寫法（FIX-3）

- 文件：`DESIGN.md` Hover 的「A subtree that needs another direction…」一點改寫為四行寫法（`--primary-hover-mix: initial; --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));`）並說明 `initial` 與 fallback 的用途；Theming 段改為指向 Hover 的四行。`src/stories/docs/ThemeSystem.mdx` 子樹段落改為四行的 CSS 區塊加說明。`MIGRATION.md` v0.24.x → v0.25.0 第二段 CSS 改四行，下接一段說明 `initial` 必要的原因（沒有 key 時 `applyTheme()` 移除 el 上的 key、el 繼承頁面方向；fallback 防透明；有 key 時 inline 勝過 `initial`）。changeset #17 那點補一句寫法。`llms-full.txt` 由 `pnpm build` 重產（未手改）。
- `src/theme/presets.ts`：只改 `ThemeTokens['primary-hover-mix']` 的 JSDoc（O-8：只在 `:root`／`html` 有效，子樹用上述寫法）。`api-report.txt` 不收 JSDoc，建置與 `api-surface` 測試後無差異。
- 未改：`src/styles/index.css`、`create-theme.ts`、`apply-theme.ts`、`theme-file.ts`、`contrast.ts`、凍結 fixture（相對 `3fc8623`，`src` 只有 `presets.ts` 的註解與 `primary-hover.style.test.tsx` 有差異）。
- 測試（`src/theme/primary-hover.style.test.tsx`）：
  - 檔首新增常數 `RE_RESOLVE`（四行寫法），AC-37 (b) 改用它。
  - 新 describe「a subtree re-resolving a whole theme (FIX-3)」：子樹 `.tenant` 為 `<body>` 子元素，規則 `.tenant { RE_RESOLVE }`，以 `applyTheme`／`applyDarkTheme(T, el)` 套主題；每例量真指標 hover 的 `Button`、`Button` 旁與更深巢狀容器內兩個 `bg-primary-hover`，斷言 alpha 1、逐字等於同頁解析的 `color-mix(in oklab, hsl(P) 88%, m)`（m：T 有 key 取 `hsl(key)`；沒有時黑，P 為墨色時白），前景對 hover ≥ 4.5。AC-38 (a) 10 例、(b) 5 例、(c) 12 例（三種頁面 × `#2563eb`／`#4263EB` × 兩模式，dark 時 el 另帶 `dark` class；先斷言主題帶 key）。反例 3 例：rev 3 寫法在預設頁 hover 與 `bg-primary-hover` alpha 0；rev 3 寫法與「只加 fallback」在往白頁面套 violet dark 都等於 violet 往白、白字 < 4.5。
  - O-7：FIX-1 describe 新增「a brand inside a nested .dark darkens toward the page direction」2 例（`themeFileToCSS('#2563eb')`、`themeToCSS(createTheme('#4263EB'))` 的 light 規則；`.dark` > 品牌色 `#10b981` 的 div > 深層 `bg-primary-hover` 與再一層 `.dark` 內的真指標 `Button`，期望 `color-mix(in oklab, #10b981 88%, hsl(0 0% 0%))`）。

### 追加：O-1、O-3（使用者 2026-12-07 同意，Gate B 預先裁決，不改 AC）

- **O-1（`633305c`）**：`MIGRATION.md` v0.24.x → v0.25.0「沒有改的」一句後補例外：主色恰為內建墨色、只是寫法不同（`:root { --primary: 24deg 10% 13%; }` 或其他等值寫法）的主題，0.24.0 只認 `24 10% 13%` 字面、hover 為加深；0.25.0 依畫出的顏色判斷，改為提亮；兩方向白字都過 AA（提亮 11.10:1）。`DESIGN.md` Hover 的「default theme in light mode is the exception」一點補同樣的一句（「Before v0.25.0 only the exact `--primary: 24 10% 13%` lightened…」）。changeset 未改（MIGRATION 已涵蓋）。`llms-full.txt` 以 `pnpm build` 重產。
- **O-3（`f020025`）**：`src/stories/primitives/HoverSignals.stories.tsx` 的 #20 列 wrapper 由只設 `--color-primary: #2563eb` 改為常數 `brandWrapper`：`--color-primary: #2563eb; --color-primary-foreground: white; --color-primary-hover-mix: black`（DESIGN 的子樹品牌色寫法），列標題同步。`HoverSignals.style.test.tsx` 新增 4 例：每個 story 的 #20 列兩顆按鈕（常態與畫 `bg-primary-hover` 的 hover 欄）文字對底色 ≥ 4.5。
  - 修正前（wrapper 只有 `--color-primary`）：2 紅——`DefaultDark` 常態 3.38、`BrandDark` 常態 4.06。
  - 只補前景、不補方向：1 紅——`BrandDark` hover 4.07（頁面 `createTheme('#2563eb')` dark 往白）。所以三行都需要。
  - 修正後 9／9。

### 回歸測試：修正前失敗、修正後通過

把 `RE_RESOLVE` 暫時換成 rev 3 寫法（`--color-primary: …; --color-primary-foreground: …; --color-primary-hover-mix: hsl(var(--primary-hover-mix));`），`pnpm vitest run --project style-browser src/theme/primary-hover.style.test.tsx -t "FIX-3|AC-37"`：**14 failed／20 passed**（34）。

```text
× AC-38 (a) default dark / violet × 2 / neutral × 2 / ocean × 2 / forest × 2 on the default page   (9)
    button under the pointer: opaque: expected +0 to be 1
× AC-38 (b) default dark   expected 'oklab(0.962032 0.000410713 0.00387269)' to be 'oklab(0.842033 0.000405245 0.00387028)'
× AC-38 (b) violet dark    expected 'oklab(0.633721 0.0501198 -0.202409)'   to be 'oklab(0.513722 0.0501144 -0.202412)'
× AC-38 (b) neutral dark   expected 'oklab(0.986622 0.0000447285 …)'       to be 'oklab(0.866623 0.0000392604 …)'
× AC-38 (b) ocean dark     expected 'oklab(0.714428 -0.0472894 -0.147887)'  to be 'oklab(0.594428 -0.0472948 -0.147889)'
× AC-38 (b) forest dark    expected 'oklab(0.760661 -0.12782 0.0527279)'    to be 'oklab(0.640662 -0.127826 0.0527255)'
```

（violet dark 的 `oklab(0.633721 …)` 與 round-02 FIX-3 的重現值相同。）rev 3 寫法下仍通過的：(a) default light（墨色走提亮規則，不讀 mix）、(c) 12 例與 AC-37 (b)（主題帶 key，inline 值存在），屬不變性守門。換回四行寫法：同一指令加上 O-7 兩例 **36／36 通過**；全檔 134／134。

### 定向突變自查（O-7，改 `src/styles/index.css` 跑完即還原，`cmp` 確認逐位元組相同）

| 突變                                                                                            | style（`primary-hover`，134 例）                                                                                                                                       |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R2：兩條 `@container` 查詢的加深式改讀 `hsl(var(--primary-hover-mix, 0 0% 0%))`（重新宣告不動） | 2 紅：O-7 兩例，`deep: expected 'oklab(0.479475 …)'`／`'oklab(0.490831 …)'`（頁面的 hover）`to be 'oklab(0.612363 -0.12507 0.0395008)'`（`#10b981` 加深）；其餘 132 綠 |

S6 時此突變在 style 測試 0 紅（當時判斷「行為相同」不正確，round-02 O-7 已指出）；現在由 O-7 兩例守住。

### 實作決策（實作層，未動範圍／合約／AC）

- **S8-1 AC-38 用自己的讀取函式 `readTenant()`**，不沿用檔內 `read()`：`read()` 在 hover 時就斷言 alpha 1，反例（透明）會在讀取途中丟錯；`readTenant()` 不帶斷言，由各測試自己判斷。
- **S8-2 期望方向的「墨色為白」**：AC-38 寫「沒有 key 時為黑，但 P 為墨色時為白」。default light 子樹畫墨色，依機制（與 AC-04、AC-06 相同）提亮；測試以 `tokens.primary === '24 10% 13%'` 判斷。
- **S8-3 反例以斷言記錄現象**（alpha 0、等於往白、白字 < 4.5），測試名稱標 `counterexample`。這些斷言鎖的是瀏覽器對舊寫法的行為，不是產品要求；若日後瀏覽器或機制改變讓舊寫法也成立，可直接刪除反例，不影響 AC-38。
- **S8-4 寫法字面集中在 `RE_RESOLVE` 一個常數**，修正前失敗的證據即由替換這個常數取得。

### 收尾檢查（`f020025`，`pnpm build` 之後）

| 指令                                         | 結果                                                                                               |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                | 通過                                                                                               |
| `pnpm build`                                 | 通過；`llms-full.txt` 重產後分別納入 `78d786a`、`633305c`，之後工作樹無差異；`api-report.txt` 不變 |
| `pnpm test`（`unit`，含 `dist/`）            | 通過：105 檔、1592 測試（baseline 的 11 skipped 是未建置時的 CLI 測試）                            |
| `pnpm vitest run --project style-browser`    | 通過：17 檔、596 測試（+36：AC-38 27、反例 3、O-7 2、O-3 4）                                       |
| `pnpm vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                                                                |
| `pnpm format:check`                          | 通過                                                                                               |
| `pnpm verify-changesets`                     | Passed 6、Warned 3、Failed 0（警告同前）                                                           |
| `check-changes changes/`                     | 錯誤 0；本 change 無 WARN（`37647e4` 後本檔 stale 3 個 WARN，本節更新 `based_on_*` 為 4 後消除）   |

### 收斂比對（rev 4 新增與改寫的 AC）

| AC    | 狀態                        | 依據（diff）                                                                                                              |
| ----- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| AC-38 | 已實作                      | 文件四行寫法；`primary-hover.style.test.tsx` (a) 10、(b) 5、(c) 12 例全綠，rev 3 寫法下 (a) 9、(b) 5 紅；反例 3 例記錄    |
| AC-37 | 已實作                      | 字面改為四行寫法；(b) 測試改用 `RE_RESOLVE` 仍綠；(a)、IF 句不變                                                          |
| AC-30 | 已實作                      | (g)：`DESIGN.md` Hover 寫四行與 `initial` 用途，Theming 指向 Hover；`ThemeSystem.mdx` 一致；`llms-full.txt` 由 build 重產 |
| AC-32 | 已實作                      | (g)：`MIGRATION.md` 第二段 CSS 為四行並說明 `--primary-hover-mix: initial`                                                |
| AC-12 | 已實作（正式驗證屬 Verify） | repo 的 browser 只有 Chromium；AC-38 的 WebKit 具名情境屬 verify round-03                                                 |

其餘 AC 未改寫，既有測試全綠；`src` 程式邏輯與 `createTheme()`／`applyTheme()`／`index.css` 輸出不變。觀察 O-7（R2 的 style 例）、O-8（JSDoc）已處理；追加的 O-1、O-3 已處理；O-6、O-9 未處理（不在 S8 範圍）。未實作：無。

### 給 verify round-03

- AC-38 在 WebKit 的具名情境（AC-12），以及 round-02 `hover20.mjs` 的 `DOC` 情境改用四行寫法重跑。
- 反例斷言的是舊寫法的瀏覽器行為（S8-3），不屬 AC 要求。

## verify round-03 FIX 修正（rev 5，S9）

依 Proposal／Design／Plan rev 5（閘門 A 2026-12-07 通過，使用者選「由 applyTheme 自己寫好」）。同一分支 `feat/hover-signals`、專屬 worktree，自 `de84fbb` 起；未 push。

| Commit    | 內容                                                                                                                                                                                                                                          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `126463d` | 規格 rev 5：Proposal 坑 16、D19、D20、AC-06、AC-12、AC-17、AC-30 (g)、AC-32 (g)、AC-36–AC-38 改寫、新 AC-39、AC-40；Design I-8、I-14、I-15、3.3、3.9、4.1、8、9.1、10；Plan S9 與 readiness；README revision 5、狀態 `built` → `implementing` |
| `979b5ed` | S9（FIX-4）：`apply-theme.ts` 元素分支、unit 與 style-browser 回歸測試、DESIGN／ThemeSystem／MIGRATION／changeset／`ThemeTokens` JSDoc 改為新建議、`theme-matrix.tsx` 註解、`llms-full.txt` 重產                                              |
| 本節所在  | 本檔 `based_on_*` 改為 5、本節、README `implementation_commits` 與狀態 `built`                                                                                                                                                                |

### 開工前 baseline（`de84fbb`，`pnpm install --frozen-lockfile` 後，未建置）

| 指令                                      | 結果                                                                    |
| ----------------------------------------- | ----------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`             | 通過                                                                    |
| `pnpm test`（`unit`）                     | 通過：105 檔（1 skipped）、1592 測試（11 skipped，需要 `dist/` 的 CLI） |
| `pnpm vitest run --project style-browser` | 通過：17 檔、596 測試                                                   |

沒有既有失敗。

### S9：`applyTheme(theme, el)` 寫子樹的主色（FIX-4）

- `src/theme/apply-theme.ts`：`applyTokens()` 末尾在 `element !== element.ownerDocument.documentElement` 時呼叫新的私有函式 `applySubtreePrimary(element, tokens)`，以 `style.setProperty` 寫 `--color-primary: hsl(${primary})`、`--color-primary-foreground: hsl(${primary-foreground})`、`--color-primary-hover-mix: hsl(${primary-hover-mix ?? '0 0% 0%'})`。`<html>` 路徑完全沒有新程式碼執行；簽章、export 不變；`applyTheme()`／`applyDarkTheme()` JSDoc 補元素版說明；`applySubtreePrimary()` 註解寫明為何是字面值、墨色由 `@container` 處理。
- 文件：`DESIGN.md` Hover 刪除「a theme applied to a sub-container … does not change it」，四行寫法那一點拆成兩點（`--color-primary-hover-mix` 一點保留；新的一點「A whole theme on a subtree」說明 `applyTheme(theme, el)` 寫入的三個值、覆蓋與移除、其他 `--color-*` 沿用頁面、純 CSS 字面值範例、與 0.24.0 的差異），Theming 段改指向它。`ThemeSystem.mdx` 子樹段落改為新說明與字面值 CSS 區塊，token 表 `--color-primary-hover-mix` 列補「`applyTheme(theme, el)` sets it for you」。`MIGRATION.md` v0.24.x → v0.25.0：開頭一句補 `applyTheme(theme, el)`、表格新增第 7 項（行為改變）、處理清單以新的一點取代四行寫法段落（附純 CSS 字面值區塊），`--color-primary-hover-mix` 一點刪除「與 `applyTheme(theme, 子容器)` 也不會改變 hover 方向」。changeset 刪除四行寫法的句子、新增「A whole theme on a subtree」一點。`ThemeTokens['primary-hover-mix']` JSDoc 改寫（O-8 的延續）。`llms-full.txt` 只由 `pnpm build` 重產。
- Story：`HoverSignals` #20 列的 `brandWrapper` 已是三個 `--color-*` 字面值（S8 追加 O-3），不是舊四行寫法，未改。
- `api-report.txt`：不變（簽章不變、不收 JSDoc；`api-surface` 測試與 build 後無差異）。
- 未改：`src/styles/index.css`、`create-theme.ts`、`theme-file.ts`、`contrast.ts`、`themeToCSS()`、凍結 fixture、驗證者的 `04-verify/acceptance/*`。
- 測試：
  - `src/theme/apply-theme.test.ts`（unit，+6）：三個字面值（violet light）；帶 key 主題 dark→light 兩次套用；`createTheme('#2563eb')` dark → violet dark 不殘留（含 `--primary-hover-mix` 移除）；consumer 先寫 inline 四行再套用時被覆蓋；`<body>` 也寫；`<html>`（省略與明確傳入）不寫 `--color-*`。
  - `src/theme/primary-hover.style.test.tsx`（style-browser）：rev 4 的 describe 換成「a theme applied to a subtree element (FIX-3, FIX-4)」——AC-38 (a) 10、(b) 5、(c) 12 例只呼叫 `applyTheme()`；AC-39 (a) inline 四行 × 五個 preset dark（往白頁面）、(b) `themeToCSS(createTheme('#2563eb'))` 規則排後 + `<html class="dark">` + el 帶 `dark` × 有無四行規則 × 五個 preset dark、(c) 純 CSS 三個字面值（規則排在主題規則之前、el 帶 `dark`、不呼叫 `applyTheme`）× 12 個主題；AC-40 五個巢狀情境（F 的後代與按鈕、E 內 F 之外的探針）；AC-17 元素版兩例（切換、移除 `style` 屬性回到頁面）。每例斷言 alpha 1、逐字等於同頁解析的 `color-mix(in oklab, hsl(P) 88%, m)`、按鈕 `color` 等於 `hsl(F)`、F 對 hover ≥ 4.5。AC-36 改為「el 後代等於主題自己的 hover、el 之外不變」；AC-37 (b) 改為只呼叫 `applyDarkTheme()`。rev 4 的 3 個反例刪除（rev 5 下 `applyTheme()` 的 inline 值會蓋過舊寫法，不再重現）。`RE_RESOLVE` 常數保留，作為 AC-39 的對抗輸入。

### 回歸測試：修正前失敗、修正後通過

測試先寫好、在 `de84fbb` 的 `apply-theme.ts` 上執行：

- unit `apply-theme.test.ts`：**5 failed／5 passed**（元素版 5 例紅；`<html>` 不寫 `--color-*` 一例本來就綠）。
- style-browser `primary-hover.style.test.tsx`：**51 failed／114 passed**（165）。紅的是 AC-36 4、AC-37 (b) 1、AC-38 (a) 9（default light 畫墨色，與頁面相同，綠）、(b) 5、(c) 11（`#2563eb` dark 在往白頁面與頁面相同，綠）、AC-39 (a) 5、(b) 10、AC-40 5、AC-17 元素版切換 1。AC-39 (c) 純 CSS 12 例與「移除 `style` 回到頁面」不依賴實作，兩版皆綠。FIX-4 兩情境的數字與 round-03 相同：

```text
× AC-39 (a) 'violet dark' with the rev 4 recipe written inline on el, on the lightening page
    button under the pointer: expected 'oklab(0.633721 0.0501198 -0.202409)' to be 'oklab(0.513722 0.0501144 -0.202412)'
× AC-39 (b) 'violet dark, the rev 4 recipe rule be…': a theme file’s rules after, el carrying the dark class
    button under the pointer: expected 'oklab(0.633721 0.0501198 -0.202409)' to be 'oklab(0.513722 0.0501144 -0.202412)'
```

（`oklab(0.633721 …)` 為 violet 往白、白字 3.73；期望值為往黑、6.17。）實作後：unit 10／10、style 165／165。

### 定向突變自查（改 `apply-theme.ts` 跑完即還原）

| 突變                                                                                                               | unit `apply-theme.test.ts` | style `primary-hover.style.test.tsx` |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------- | ------------------------------------ |
| M0：拿掉元素分支（即 `de84fbb`）                                                                                   | 5 紅                       | 51 紅                                |
| M1：三個值改寫成 `hsl(var(--primary))`／`hsl(var(--primary-foreground))`／`hsl(var(--primary-hover-mix, 0 0% 0%))` | 5 紅                       | 23 紅                                |
| M2：`<html>` 判斷反轉（只在 `<html>` 寫）                                                                          | 6 紅                       | 51 紅                                |
| M3：方向恆為黑（忽略 `primary-hover-mix`）                                                                         | 1 紅                       | 12 紅                                |

### 實作決策（實作層，未動範圍／合約／AC）

- **S9-1 判斷 `<html>` 用 `element.ownerDocument.documentElement`**，不用全域 `document`：iframe 內的 `<html>` 同樣視為 `<html>`；`<body>` 不是 `<html>`，會寫（unit 測試鎖定）。
- **S9-2 三個值在 `--primary-hover-mix` 的移除之後寫**，`applyTokens()` 原有行為與順序不變；新程式碼集中在私有函式 `applySubtreePrimary()`，`<html>` 路徑不執行任何新程式碼。
- **S9-3 純 CSS 寫法不保留四行**（D19 rev 5 的理由）：文件只給三個字面值；`themeToCSS(theme, selector)` 不跟著改（Design 第 10 節）。
- **S9-4 MIGRATION 不提四行寫法**：它只存在於未發佈的 0.25.0 分支文件，consumer 從未見過；在 MIGRATION 解釋一個不存在的舊寫法只會增加混淆。
- **S9-5 WebKit**：repo 的 vitest browser 只有 Chromium。嘗試以暫時設定檔（`instances: webkit`、`executablePath` 指向快取的 `webkit-2359`）在 vitest 下跑，repo 的 Playwright 要求 `webkit-2248`，改指快取版本後執行逾時（exit 124）；暫時設定檔已刪除，未進 commit。AC-12 的 WebKit 由 Verify 以其 Playwright 1.58.2 腳本處理。

### 收尾檢查（`979b5ed`，`pnpm build` 之後）

| 指令                                         | 結果                                                                                                                                            |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                | 通過                                                                                                                                            |
| `pnpm test`（`unit`）                        | 通過：1587 passed、11 skipped（1598；+6 為 `apply-theme.test.ts`）                                                                              |
| `pnpm vitest run --project style-browser`    | 通過：17 檔、627 測試（+31：AC-39 27、AC-40 5、AC-17 元素版 2，減 rev 4 反例 3）                                                                |
| `pnpm vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                                                                                                             |
| `pnpm build`                                 | 通過；`llms-full.txt` 重產並納入 `979b5ed`，之後工作樹無差異；`api-report.txt` 不變                                                             |
| `pnpm format:check`                          | 通過                                                                                                                                            |
| `pnpm verify-changesets`（build 後）         | Passed 6、Warned 3、Failed 0（警告同前：`.npmrc`、待處理 changeset、版本等於 tag）                                                              |
| `pnpm verify:treeshake`                      | PASS（full 67,629／77,000、motion 13,483／16,600 等）                                                                                           |
| `pnpm size`                                  | 通過：965 B、1.29 kB、3.8 kB（brotli）                                                                                                          |
| `check-changes changes/`                     | 錯誤 0；本 change 無 WARN（`126463d` 後本檔 stale 3 個 WARN，本節更新 `based_on_*` 為 5 後消除）                                                |
| 驗證者 `r01-run.sh`（參考）                  | `r03-docs.test.ts` 11 紅（預期：文件不再含四行寫法，該檔依 rev 4 的 AC-30 (g)／32 (g) 斷言四行逐字存在）；其餘 4 檔 82 綠。依指示未改驗證者檔案 |

### 收斂比對（rev 5 新增與改寫的 AC）

| AC    | 狀態                          | 依據（diff）                                                                                                                                  |
| ----- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-06 | 已實作                        | 只刪一句（子容器仍為墨色）；既有 default light 測試不變且綠                                                                                   |
| AC-12 | 部分實作（正式驗證屬 Verify） | Chromium 全綠；WebKit 見 S9-5                                                                                                                 |
| AC-17 | 已實作                        | `<html>` 部分既有測試不變；元素版：unit 3 例（字面值、切換不殘留、`<html>` 不寫）、style 2 例（切換等於直接套用、移除 `style` 回到頁面）      |
| AC-30 | 已實作                        | (g)：`DESIGN.md` Hover 新的一點與 Theming 段、`ThemeSystem.mdx` 一致、不含四行寫法；`llms-full.txt` 由 build 重產                             |
| AC-32 | 已實作                        | (g)：`MIGRATION.md` 第 7 項（與 0.24.0 的差異）、處理清單的新一點（三個值、覆蓋與移除、其他 `--color-*` 沿用頁面）、純 CSS 區塊；不含四行寫法 |
| AC-36 | 已實作                        | style 4 例：el 之外等於頁面、el 後代等於主題自己的 hover、前景 ≥ 4.5                                                                          |
| AC-37 | 已實作                        | (b) 改為只呼叫 `applyDarkTheme()`；(a)、IF 句不變且綠                                                                                         |
| AC-38 | 已實作                        | (a) 10、(b) 5、(c) 12 例只呼叫 `applyTheme()`；`de84fbb` 下 25 紅                                                                             |
| AC-39 | 已實作                        | (a) 5、(b) 10 例 `de84fbb` 下全紅、現全綠；(c) 12 例（純 CSS）綠                                                                              |
| AC-40 | 已實作                        | 5 例，`de84fbb` 下全紅、現全綠                                                                                                                |

其餘 AC 未改寫，既有測試全綠；`<html>` 上的行為（AC-05、AC-15、AC-17 `<html>` 部分、AC-18、AC-19）不變。觀察 O-8（`themeToCSS(theme, '.tenant')` 子樹）以文件「純 CSS 寫三個字面值」處理，`themeToCSS()` 未改；O-9（文件寫法與測試未綁定）因文件不再有可複製的依賴順序寫法而失去前提；O-10（changeset 只寫兩行）隨 changeset 改寫消失；O-6 未處理（與本 change 無關）。未實作：無。

### 給 verify round-04

- `r03-docs.test.ts` 依 rev 4 斷言四行寫法，需依 rev 5 的 AC-30 (g)／32 (g) 重寫。
- `hover20.mjs` 的 DOC、AC-38、ADV38 情境改為只呼叫 `applyTheme()`（ADV38 的 inline 與主題 CSS 排後兩類即 AC-39 (a)(b)）；WebKit 跑 AC-36–AC-40 具名情境（AC-12）。
- 消費端可見改變：`applyTheme(theme, el)` 套在子容器時子樹主色跟著換（MIGRATION 第 7 項），可在 AC-34 對照頁以外另行確認。

## verify round-04 FIX 修正（rev 6，S10）

依 Proposal／Design／Plan rev 6（閘門 A 2026-12-07 通過，使用者選「`<body>` 比照 `<html>`」）。同一分支 `feat/hover-signals`、專屬 worktree，自 `3b883ab` 起；未 push。

| Commit    | 內容                                                                                                                                                                                                     |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `0ea9eb2` | 規格 rev 6：Proposal 坑 17、D20、AC-12、AC-17、AC-30 (g)、AC-32 (g) 改寫、新 AC-41；Design I-8、I-15、3.3、3.9、4.1、8、9.1、9.2 C-10、10；Plan S10 與 readiness；README revision 6、狀態 `implementing` |
| `b38409a` | S10（FIX-5）：`apply-theme.ts` 排除 `<body>`、unit（`<body>`、iframe）與 style-browser（AC-41）回歸測試、DESIGN／ThemeSystem／MIGRATION／changeset／JSDoc 範圍說明、`llms-full.txt` 重產                 |
| 本節所在  | 本檔 `based_on_*` 改為 6、進度表 S10、本節、README `implementation_commits` 與狀態 `built`                                                                                                               |

### 開工前 baseline（`3b883ab`，`pnpm install --frozen-lockfile` 後，未建置）

| 指令                                                              | 結果                                                                  |
| ----------------------------------------------------------------- | --------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                                     | 通過                                                                  |
| `pnpm test`（`unit`）                                             | 通過：105 檔（1 skipped）、1598 測試（1587 passed、11 skipped）       |
| `pnpm vitest run --project style-browser`（`primary-hover` 一檔） | 通過：165 測試（全套 style-browser 627 為 round-04 紀錄，未重跑全套） |

沒有既有失敗。

### S10：`<body>` 比照 `<html>`（FIX-5）

- `src/theme/apply-theme.ts`：`applyTokens()` 的條件改為取 `element.ownerDocument` 的 `documentElement` 與 `body`，兩者都不呼叫 `applySubtreePrimary()`。`applyTheme()`／`applyDarkTheme()` JSDoc 改為「`<body>` 內的元素」才寫三個值、`<html>` 與 `<body>` 只寫主題 token、portal 不在子樹內、只換三個 primary 值；`applySubtreePrimary()` 註解補「為何不寫 `<body>`」。簽章、export 不變。
- 文件：`DESIGN.md` Hover「A whole theme on a subtree」一點改為「On an element inside `<body>`」，「The other `--color-*` …」一句換成範圍說明（其他 token `ring`、`input`、背景、邊框、`secondary` 沿用頁面；portal 不在子樹內；`<html>` 與 `<body>` 只寫主題 token、與 v0.25.0 前相同；整頁主題套 `<html>`、子樹主題套 `<body>` 內的元素），Theming 段補「when `el` is inside `<body>`」。`ThemeSystem.mdx`、`MIGRATION.md`（第 7 項標題與影響範圍、處理清單）、changeset 同義改寫。`ThemeTokens['primary-hover-mix']` JSDoc「on another element」改為「on an element inside `<body>`」。`llms-full.txt` 只由 `pnpm build` 重產。
- 未改：`src/styles/index.css`、`create-theme.ts`、`theme-file.ts`、`contrast.ts`、`themeToCSS()`、凍結 fixture、驗證者的 `04-verify/acceptance/*`。
- 測試：
  - `src/theme/apply-theme.test.ts`（unit）：rev 5 的「also on `<body>`, which is not `<html>`」改為「writes no --color-\* on `<body>`, only the theme tokens」（先 `applyDarkTheme(brand, body)` 再 `applyTheme(violet, body)`，`<body>` 無任何 `--color-*`、`--primary` 照寫）；新增 iframe 一例（verify round-04 O-11）：iframe 的 `<html>`、`<body>` 不寫，iframe 內的 `<div>` 寫 violet dark 三值。describe 標題改為「other than `<html>` and `<body>`」。
  - `src/theme/primary-hover.style.test.tsx`（style-browser）：新 describe「a theme applied to `<body>` is the 0.24.0 call (FIX-5)」，AC-41 三個頁面（預設、`applyTheme(violet)`、`createTheme('#2563eb')` dark 往白）× 五個 preset 與 `#2563eb`、`#4263EB` × 兩模式 = 42 例。每例在 `<body>` 下建 `#root`、render 主要 `Button` 與 `bg-primary-hover` 探針，先讀不呼叫時的常態 `background-color`、`color`、真指標 hover、探針，再 `applyTheme`／`applyDarkTheme(T, document.body)` 後重讀，四值逐字相同；`<body>` 的 `--primary` 照寫、無 `--color-*`；前景對 hover ≥ 4.5。

### 回歸測試：修正前失敗、修正後通過

測試先寫好、在 `3b883ab` 的 `apply-theme.ts` 上執行：

- unit `apply-theme.test.ts`：**2 failed／9 passed**（`<body>` 例：`expected [ 'hsl(250 100% 65%)', …(2) ] to deeply equal [ '', '', '' ]`；iframe 例：`the iframe’s <body>: expected [ 'hsl(250 100% 67%)', …(2) ] …`，iframe 的 `<html>` 本來就不寫）。
- style-browser AC-41：**42 failed／42**。41 例在「#root after the call」不同（填色換成主題）；`default light on the default page` 的主題填色恰為頁面墨色，讀值相同，紅在「no --color-\* on `<body>`」。FIX-5 的最小重現與 round-04 數字一致：

```text
× '#2563eb dark on the default page': #root paints and hovers as before the call
  #root after the call
  - "rest": "rgb(36, 32, 30)",   "foreground": "rgb(249, 248, 246)", "hover": "oklab(0.339176 0.00387501 0.00572875)"
  + "rest": "rgb(73, 125, 238)", "foreground": "rgb(0, 0, 0)",       "hover": "oklab(0.219177 0.00386954 0.00572634)"
```

（修正前：藍底黑字，hover 為墨色加深 `oklab(0.219…)`，即 round-04 的 `rgb(29, 26, 23)`、黑字 1.21；期望為頁面原本的墨色提亮。）實作後：unit 11／11、`primary-hover.style.test.tsx` 207／207。

### 定向突變自查（改 `apply-theme.ts` 跑完即還原）

| 突變                                                       | unit `apply-theme.test.ts`   | style AC-41 |
| ---------------------------------------------------------- | ---------------------------- | ----------- |
| M0：拿掉 `<body>` 的排除（即 `3b883ab`）                   | 2 紅                         | 42 紅       |
| M1：判斷改用全域 `document`（verify round-04 的 M6，O-11） | 1 紅（iframe 例的 `<html>`） | 未跑        |

### 實作決策（實作層，未動範圍／合約／AC）

- **S10-1 `ownerDocument` 解構一次**：`const { documentElement, body } = element.ownerDocument`，兩個判斷共用；iframe 內的 `<html>`、`<body>` 都以該元素自己的文件判斷。
- **S10-2 AC-41 以「同頁不呼叫」為對照**：AC-41 依機制定義；往白頁面的 dark 本來就與 0.24.0 不同（AC-18 刻意差異），用凍結基準會把 #17 的修正誤判為回歸。同一次 render 在呼叫前後各讀一次，排除 render 差異。
- **S10-3 範圍說明的 token 清單**：AC-30 (g)／32 (g) 要求寫明「子樹只換三個 primary 值，其他 token 沿用頁面」。本分支沒有連結色 token：`link` variant 與 Sidebar／Navbar 的作用中項目畫 `text-primary`（`--color-primary`），在 el 子樹內**會**跟主題走。所以文件列的是本分支確實沿用頁面的 `ring`、`input`、背景、邊框、`secondary`，沒有寫「連結沿用頁面」；contrast-focus（B）合入連結色 token 後在同一句補上（Design 9.2 C-10）。
- **S10-4 驗證者檔案未動**：見收尾檢查。

### 收尾檢查（`b38409a`，`pnpm build` 之後）

| 指令                                         | 結果                                                                                                                                                                                                                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm lint`、`pnpm typecheck`                | 通過                                                                                                                                                                                                                                                               |
| `pnpm test`（`unit`）                        | 通過：104 檔（1 skipped）、1588 passed、11 skipped（1599；+1 為 iframe 例）                                                                                                                                                                                        |
| `pnpm vitest run --project style-browser`    | 通過：17 檔、669 測試（+42 為 AC-41）                                                                                                                                                                                                                              |
| `pnpm vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                                                                                                                                                                                                                                |
| `pnpm build`                                 | 通過；`llms-full.txt` 重產並納入 `b38409a`，之後工作樹無差異；`api-report.txt` 不變                                                                                                                                                                                |
| `pnpm format:check`                          | 通過                                                                                                                                                                                                                                                               |
| `pnpm verify-changesets`（build 後）         | Passed 6、Warned 3、Failed 0（警告同前）                                                                                                                                                                                                                           |
| `pnpm verify:treeshake`                      | PASS（full 67,644／77,000、motion 13,483／16,600 等）                                                                                                                                                                                                              |
| `pnpm size`                                  | 通過：965 B、1.29 kB、3.82 kB（brotli）                                                                                                                                                                                                                            |
| `check-changes changes/`                     | 錯誤 0；本 change 無 WARN（`0ea9eb2` 後本檔 stale 3 個 WARN，本節更新 `based_on_*` 為 6 後消除）                                                                                                                                                                   |
| 驗證者 `r01-run.sh`（參考）                  | 112 綠、8 紅，全在 `r03-docs.test.ts` 的 round-04 兩項 × 4 份文件：斷言 rev 5 措辭「other than `<html>`」與「other `--color-*` … keep the page」；rev 6 文件改為「inside `<body>`」與「every other token」，屬預期；`r04-apply.test.ts` 全綠。依指示未改驗證者檔案 |

### 收斂比對（rev 6 新增與改寫的 AC）

| AC    | 狀態                          | 依據（diff）                                                                                                                                                                                                                           |
| ----- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-12 | 部分實作（正式驗證屬 Verify） | AC-41 在 Chromium 全綠；WebKit 同 S9-5，由 Verify 處理                                                                                                                                                                                 |
| AC-17 | 已實作                        | 元素版既有測試不變且綠；`<body>` 不寫任何 `--color-*`（unit）；iframe 的 `<html>`、`<body>` 不寫、iframe 內元素照寫（unit）；`<html>` 部分不變                                                                                         |
| AC-30 | 已實作                        | (g)：`DESIGN.md` Hover 與 Theming、`ThemeSystem.mdx` 寫明子樹主題套在 `<body>` 內的元素、`<html>`／`<body>` 只寫主題 token 與 0.24.0 相同、portal 不在子樹內、其他 token 沿用頁面；`llms-full.txt` 由 build 重產（token 清單見 S10-3） |
| AC-32 | 已實作                        | (g)：`MIGRATION.md` 第 7 項改為「`<body>` 內的元素」、影響範圍註明 `<html>`／`<body>` 不變；處理清單補範圍說明                                                                                                                         |
| AC-41 | 已實作                        | style-browser 42 例，`3b883ab` 下全紅、現全綠                                                                                                                                                                                          |

其餘 AC 未改寫，既有測試全綠（AC-36–AC-40 的 el 都是 `<body>` 的後代，不受影響）。觀察 O-11 已處理（iframe 例併入實作者 unit）；O-12 以文件範圍說明處理（非新行為）；O-13–O-15 未處理（觀察，不擋）。未實作：無。

### 給 verify round-05

- `r03-docs.test.ts` 的 round-04 兩項需依 rev 6 的 AC-30 (g)／32 (g) 改寫（「inside `<body>`」、範圍說明）。
- `hover20.mjs` ADV39 的 `el=<body>` 9 例改為 AC-41 的期望（與同頁不呼叫相同）；`r04-body.mjs` 的四列應全部回到頁面值。
- WebKit 跑 AC-41（AC-12）。
