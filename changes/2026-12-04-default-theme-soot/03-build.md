# 03 Build：預設主題改為「松煙」

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `feat/default-theme-soot`（自 `main` `4868a7c`；規格 commit `3ed7a17`）
- 工作樹：repository 主工作樹，沒有另開 worktree（本階段只有一位開發者，切片依序進行）
- 未 push；每個切片一個本機 commit

## 進度

| 切片 | 狀態   | Commit                                         | 備註                                                               |
| ---- | ------ | ---------------------------------------------- | ------------------------------------------------------------------ |
| S0   | 完成   | `67f4e16`                                      | `style-browser` 可行，未動用 Design 9.2 的退路                     |
| S1   | 完成   | `67f4e16` 的下一個 commit（`feat(theme)!: …`） | 目視檢查點要等 S2、S3                                              |
| S2   | 未開始 | —                                              | 開工前先讀下方「給後續切片的提醒」第 1 點                          |
| S3   | 未開始 | —                                              | `src/test-styles.style.test.tsx` 的第三條斷言要隨預設陰影翻轉      |
| S4   | 未開始 | —                                              |                                                                    |
| S5   | 未開始 | —                                              |                                                                    |
| S6   | 未開始 | —                                              | 前置：rebase 到含 MR !20 的 `main`                                 |
| S7   | 未開始 | —                                              |                                                                    |
| S8   | 未開始 | —                                              | S1 到 S3 完成後先出第一版截圖給 Wilson（Proposal Q1 的目視檢查點） |

## 開工前 baseline

2026-12-04，於 `3ed7a17`（工作樹乾淨）：

| 指令                                         | 結果                                                                                |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm lint`                                  | 通過（0 warning）                                                                   |
| `pnpm typecheck`                             | 通過                                                                                |
| `pnpm test`（`unit` project）                | 通過：97 個檔、1417 個測試                                                          |
| `pnpm build`                                 | 通過；build 後 `git status` 乾淨（`llms.txt`、`llms-full.txt` 重新生成後無差異）    |
| `pnpm format:check`                          | 通過                                                                                |
| `pnpm size`                                  | 通過：`tailwind-preset.js` 879 B、`tokens.js` 1.29 kB、`theme.js` 2.85 kB（brotli） |
| `pnpm vitest run --project keyboard-browser` | 通過：7 個檔、74 個測試                                                             |

沒有既有失敗。之後任何紅燈都是本 change 造成的回歸。

另外確認：`git diff v0.23.1 HEAD -- src/theme src/styles src/tailwind-preset.ts` 為空，分支起點在這三處與基準 tag 相同。

## S0 基準與測試基礎

### `style-browser` 可行性：可行

Design 9.2 待確認的組合（`@tailwindcss/vite` 掛在 vitest browser mode 的單一 project 上）實測可用，不需要退路。

- `vitest.config.ts` 新增 project `style-browser`：Chromium、`plugins: [tailwindcss()]`、`include: ['src/**/*.style.test.tsx']`。
- `src/test-styles.css`：`@import './styles/index.css'` 加 `@source './'`。
- `src/test-styles.style.test.tsx`：三條管線斷言，全部通過。
  1. 在 `:root` 設 `--primary: 120 100% 25%` 後，`Button` 的 computed `background-color` 是 `rgb(0, 128, 0)`——token 到 utility 的整條路徑是通的。
  2. 在 `:root` 設 `--radius: 0.5rem` 後，`Button` md 的 computed `border-radius` 是 `6px`。
  3. 未傳 `shadow` 的 `Card` computed `box-shadow` 不是 `none`。
- 把 `dist/` 暫時移走後重跑，三條仍然通過。這證明 class 是從 `src` 掃出來的，不是靠本機剛好有 build 產物；CI 的 `keyboard:browser` job 不跑 build，情況相同。

### 其他產物

- `src/theme/__fixtures__/baseline-0.23.1.json`：tag `v0.23.1` 的四個 preset（`themePresets` 整個物件），以及 `src/styles/index.css` 的 `:root` 全部變數、`.dark` 全部變數、`@theme` 裡 `--radius-*`、`--font-*`、`--shadow-*` 的定義字串。`_source` 欄位註明來源與「不得修改」。
- `src/theme/__fixtures__/create-theme-0.23.1.ts`：tag `v0.23.1` 的 `createTheme`，匯出名稱為 `createThemeBaseline`。
- `fast-check` `^4.11.0` 加入 devDependencies，lockfile 已更新（新增 `fast-check` 與它唯一的相依 `pure-rand`）。
- `.gitlab-ci.yml`：`keyboard:browser` 與 `keyboard:browser:react19` 的 script 改為 `pnpm vitest run --project keyboard-browser --project style-browser`。

### Fixture 的產生與查核方式

JSON fixture 由一次性腳本從 tag 產生，腳本沒有提交。重現步驟：

1. `git show v0.23.1:src/theme/presets.ts` 與 `git show v0.23.1:src/styles/index.css` 各存成暫存檔。
2. 以 `tsx` 匯入暫存的 `presets.ts`，取 `themePresets`；對 CSS 以 `/^\s*(--[\w-]+):\s*([^;]+);/gm` 分別擷取 `:root {`、`.dark {`、`@theme {` 三個區塊（各取到第一個行首的 `}` 為止），`@theme` 只留符合 `/^--(shadow|radius|font)-/` 的 key。
3. `JSON.stringify(fixture, null, 2)` 加結尾換行寫出。Prettier 對這份輸出不做任何改動（已用 `cmp` 確認）。

`create-theme-0.23.1.ts` 是把 `git show v0.23.1:src/theme/create-theme.ts` 的函式本體原樣貼入，查核時對該輸出做 diff 即可。與 tag 的差異只有三處，都寫在檔頭：import 行、內聯 helper 去掉 `export`、函式改名。

### 與 Plan／Design 的偏差（S0）

| #   | 偏差                                                                                                                | 原因                                                                                                                                                                                                      | 是否需回修上游                           |
| --- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1   | `unit` project 加了 `exclude: 'src/**/*.style.test.tsx'`                                                            | `unit` 的 include 是 `src/**/*.test.{ts,tsx}`，會把 `*.style.test.tsx` 一併撿進 jsdom；jsdom 沒有樣式表，這些測試在那裡必然失敗。Plan 沒提到這一點                                                        | 否（實作細節）                           |
| 2   | 樣式表由新檔 `src/test-setup.style.ts` 載入，而不是每個測試檔各自 import                                            | 讓「忘了 import CSS 而讀到瀏覽器預設值」這種錯不會發生在個別測試檔                                                                                                                                        | 否                                       |
| 3   | `create-theme-0.23.1.ts` 除了 `createTheme` 與基底 token，也內聯了 `contrast.ts` 裡 `pickForeground` 用到的五個函式 | Plan 只寫「`createTheme` 與其基底 token」。但 `createTheme` 的輸出也取決於 `pickForeground`；對照實作若 import 現行的 `contrast.ts`，之後有人改對比公式時兩邊會一起變，I-4 的測試照過。內聯後才是真的凍結 | 否；建議 Design 9.1 的敘述下次修訂時補上 |
| 4   | JSON fixture 多收了 `:root`／`.dark` 的全部變數與 `--font-*`                                                        | Plan 列的是 chart、status、shadow、radius。AC-04 還要比四組狀態色與字體，從同一份 fixture 取最直接                                                                                                        | 否                                       |
| 5   | Plan 的現況斷言寫「`Button` md 的 `border-radius` 是 6px」；實作時在 `:root` 明確設了 `--radius: 0.5rem` 再量       | 這個檔案是管線檢查。若直接讀預設主題，S1 把 `--radius` 改成 2px 之後、S2 改公式之前，這條會是 0px，等於讓管線檢查去追主題值。釘住輸入後它在 S1、S2 都不用動                                               | 否                                       |

### 副作用

`pnpm add -D fast-check` 順帶移除了本機 `node_modules/vite` 這個頂層連結。`vite` 從來不在 `package.json` 裡，是先前安裝殘留的 extraneous 連結；`pnpm install --frozen-lockfile` 的 CI 環境本來就沒有它。lockfile 的 diff 只有 `fast-check` 與 `pure-rand` 兩個套件。移除後 `style-browser`、`keyboard-browser`、`pnpm build` 都正常。

## S1 預設 token 與 preset 模型

### 做了什麼

- `src/styles/index.css`：`:root` 與 `.dark` 依 Proposal 附錄 A 改值（light 18 個變數、dark 16 個；`--radius` 只在 `:root` 宣告）。`@theme` 區塊沒有動。
- `src/theme/presets.ts`：原 `defaultTheme` 的值原樣改名為 `violetTheme`（`name: 'violet'`）；`defaultTheme` 改為松煙；`themePresets` 的順序是 `default`、`violet`、`neutral`、`ocean`、`forest`。
- `src/theme/index.ts`：匯出 `violetTheme`。
- `src/theme/create-theme.ts`：展開來源由 `defaultTheme` 改為 `violetTheme`，其餘一字未動。
- `src/theme/apply-theme.ts`：`themeToCSS` JSDoc 的範例改成不帶具體色值。
- `api-report.txt`：以 `pnpm vitest run src/api-surface.test.ts -u` 重新生成。差異恰好三處：新增 `violetTheme`、`ThemePresetName` 多 `"violet"`、`themePresets` 的型別多 `violet`。
- `Theme.stories.tsx`、`ThemePlayground.stories.tsx`：兩者的 preset 按鈕都由 `Object.keys(themePresets)` 產生，沒有寫死四個的版面假設，不需要改。`.storybook/preview.ts` 的工具列同理。

### 測試

| 檔案                                                            | 內容                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/theme/presets.test.ts`                                     | `ring always equals primary` 依 D4 拆成兩條：五個 preset × 兩模式的 `ring` 對 `background`、`card`、`muted`、`secondary` ≥ 3:1；非預設的四個 preset `ring`＝`primary`。另加預設主題的八組延伸文字配對、五個 key 與順序、`violetTheme` 與 `neutral`／`ocean`／`forest` 對 fixture 的凍結比對、`applyTheme(themePresets.violet)` 會把 `--primary` 寫回 `250 100% 65%`。既有的 14 組配對與 hover 測試自動涵蓋第五個 preset |
| `src/theme/default-sync.test.ts`（新）                          | `index.css` 與 `defaultTheme` 逐 key 比對；附錄 A 的值；附錄 A 以外的變數與基準相同；字體與陰影 token 與基準相同；飽和度上限與赭色用量；Foson 色票與 `--color-foson-brand`                                                                                                                                                                                                                                              |
| `src/theme/chart-palette.test.ts`（新）                         | 測試內實作 CIEDE2000，先以 Sharma 等人公布的四組參考值驗證實作，再檢查圖表五色的色差與對底色的對比                                                                                                                                                                                                                                                                                                                      |
| `src/theme/create-theme.test.ts`                                | `fast-check`：任意合法輸入下 `createTheme` 與 `themeFileToCSS` 等於 0.23.1 的對照實作（各 500 次），外加三個 consumer 實際使用的輸入。既有的「preserves non-brand tokens from default theme」改名並補一條「基底是 violet 而不是現行預設」                                                                                                                                                                               |
| `src/theme/default-theme.style.test.tsx`（新，`style-browser`） | 真瀏覽器裡 `:root` 與 `.dark` 解析出的 token 值，以及主要按鈕實際畫出來的顏色                                                                                                                                                                                                                                                                                                                                           |
| `src/theme/__fixtures__/css-vars.ts`（新）                      | 測試共用的 CSS 變數解析與 HSL 換算                                                                                                                                                                                                                                                                                                                                                                                      |

測試先紅後綠：改產品程式碼前，新測試有 17 條失敗，其中兩條印證了 Proposal 的數字（基準 `chart-1` 對 `chart-4` 的 ΔE00 是 light 13.2、dark 14.2，與 Proposal D9 寫的「現行 13.2、14.2」一致）。

定向突變抽查兩項，都有測試轉紅：把 `createTheme` 的基底換回 `defaultTheme`（4 條失敗）；把 `index.css` 的 dark `--ring` 改一個數字（2 條失敗）。

### 與 Plan／Design 的偏差（S1）

| #   | 偏差                                                                                                                          | 原因                                                                                                                         | 是否需回修上游                 |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1   | `create-theme-0.23.1.ts`（S0 的產物）在本切片追加了 0.23.1 的 `themeToCSS` 與 `themeFileToCSS`，匯出 `themeFileToCSSBaseline` | AC-19 的後半（`themeFileToCSS` 字串逐字相等）需要一個不依賴現行程式碼的期望值。理由同 S0 偏差 3                              | 否                             |
| 2   | 多了一個 `style-browser` 測試檔 `default-theme.style.test.tsx`                                                                | Plan 的 S1 沒有列瀏覽器測試。`default-sync.test.ts` 比的是原始碼文字，看不到 cascade；這個檔補上「`.dark` 確實蓋過 `:root`」 | 否                             |
| 3   | `llms.txt`、`llms-full.txt` 沒有提交                                                                                          | 見下方「生成檔」                                                                                                             | 否（Plan 本來就把它們放在 S6） |

### 生成檔

- `api-report.txt`：已重新生成並提交（Plan S1 明列）。
- `llms.txt`、`llms-full.txt`：`pnpm build` 會重新生成，內容跟著 API surface 變。**本切片沒有提交它們**，build 後以 `git checkout` 還原。差異只有 API 清單：`llms.txt` 的 Utilities 一行多出 `violetTheme`；`llms-full.txt` 除了同一行，還有內嵌 API 報告的三處（與 `api-report.txt` 相同）。內嵌的 `DESIGN.md` 沒有變，因為 `DESIGN.md` 還沒改。
- 後果：從這個 commit 到 S6 之間，在本分支跑 `pnpm build` 會讓工作樹出現這兩個檔的變動。這是預期狀態，不要提交；S6 在 rebase 到含 !20 的 `main` 之後統一生成一次。CI 沒有檢查這兩個檔是否同步的閘門，所以不會擋 pipeline。

### 需要上游知道的兩件事（S1）

1. **AC-01 的 dark `--radius` 是靠繼承滿足的。** 附錄 A 的 dark 欄列了 `--radius: 0.125rem`，但 `index.css` 的 `.dark` 區塊在基準就沒有 `--radius` 宣告，值由 `:root` 繼承。本切片維持這個結構：`.dark` 底下 computed 值確實是 `0.125rem`（`default-theme.style.test.tsx` 有量），但 `.dark { … }` 的原始碼文字裡沒有這一行。沒有補上的理由：一旦 `.dark` 自己宣告 `--radius`，只在 `:root` 覆寫圓角的 consumer 在 dark 模式下會被它蓋回 2px（兩個選擇器權重相同、看來源順序），這是新的行為差異。若驗證者把 AC-01 讀成「`.dark` 區塊必須逐字含有這一行」，需要回 Proposal 釐清 AC-01 的措辭，而不是在這裡加宣告。
2. **`storybook` project 有 7 個既有失敗，與本 change 無關，但 Proposal 2.1 沒有記到。** `pnpm vitest run --project storybook`（不在 CI）在 S0 的 commit 與 S1 完成後各跑一次，結果相同：88 個檔中 4 個失敗、416 個測試中 7 個失敗，失敗的 story 是同一批（`DataTable` 的「Compact + rowClassName」與「cellStyle heatmap」、`Table` 的「Frozen Columns」、`WideTable` 三個、`ScrollFade` 的「Full Bleed」）。內容是 axe 的 `color-contrast` 與 `scrollable-region-focusable`。松煙沒有新增任何失敗的 story；`color-contrast` 的違規數由 49 降為 48，其中 `muted-foreground` 加 `opacity-60` 那一類由 3.80:1 升到 4.39:1（仍不到 4.5:1）。這些是 story 自己寫死顏色或疊透明度造成的，不在本 change 範圍，建議另開 issue。

### S1 完成後的畫面狀態（給目視檢查點）

只做完 S1 的畫面還不是松煙的完成樣貌，不要拿這個 commit 截圖給 Wilson：

- `--radius` 已是 2px，但公式還是舊的，所以 `rounded-md`、`rounded-sm` 是 0px、裸 `rounded` 是 4px（Proposal 坑 2 描述的混合狀態）。S2 修。
- `Card` 仍帶 `shadow-sm`。S3 修。

## 收斂比對（S0、S1 完成時）

逐條對照 `3ed7a17..HEAD` 的 diff。「已實作」表示產品程式碼已到位且有本切片的測試在跑；正式的驗收測試由獨立驗證者另寫。

| AC             | 切片 | 狀態                                              | 依據                                                                                                                                                                                   |
| -------------- | ---- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01          | S1   | 已實作                                            | `index.css` `:root`／`.dark`；`default-sync.test.ts` 內嵌附錄 A 逐值比對。dark 的 `--radius` 靠繼承，見上方「需要上游知道的兩件事」第 1 點                                             |
| AC-02          | S1   | 已實作                                            | `default-sync.test.ts` 窮舉 `ThemeTokens` 全部 key × 兩模式                                                                                                                            |
| AC-03          | S1   | 已實作                                            | 同上檔                                                                                                                                                                                 |
| AC-04          | S1   | 已實作                                            | 同上檔：27 個狀態／presence／chart token × 兩模式，加 `@theme` 的 2 個字體與 9 個陰影 token，都對 fixture                                                                              |
| AC-05          | S1   | 已實作                                            | 同上檔：14 個 key 的飽和度；赭色只在 `ring`、`chart-1`                                                                                                                                 |
| AC-06          | S1   | 已實作                                            | 同上檔：掃 `src/styles/` 下全部 CSS。S4 新增 `themes/violet.css` 後會自動被掃到                                                                                                        |
| AC-07 到 AC-11 | S2   | 不屬本切片                                        |                                                                                                                                                                                        |
| AC-12 到 AC-16 | S3   | 不屬本切片                                        |                                                                                                                                                                                        |
| AC-17          | S1   | 已實作                                            | `presets.ts`；`presets.test.ts`                                                                                                                                                        |
| AC-18          | S1   | 已實作                                            | `presets.test.ts` 對 fixture                                                                                                                                                           |
| AC-19          | S1   | 已實作                                            | `create-theme.ts`；`create-theme.test.ts` 的 property 測試                                                                                                                             |
| AC-20          | S5   | 不屬本切片                                        | `themeFileToCSS` 層已由 AC-19 的測試涵蓋同一組輸入；CLI 層留給 S5                                                                                                                      |
| AC-21 到 AC-23 | S4   | 不屬本切片                                        |                                                                                                                                                                                        |
| AC-24          | S5   | 不屬本切片                                        |                                                                                                                                                                                        |
| AC-25          | S1   | 已實作                                            | `api-report.txt` 的 diff 恰好三處，其餘匯出與 Props 未變                                                                                                                               |
| AC-26          | S1   | 已實作                                            | `presets.test.ts` 既有迴圈涵蓋五個 preset                                                                                                                                              |
| AC-27          | S1   | 已實作                                            | `presets.test.ts` 八組延伸配對 × 兩模式                                                                                                                                                |
| AC-28          | S1   | 已實作                                            | `presets.test.ts`                                                                                                                                                                      |
| AC-29          | S1   | 已實作                                            | `presets.test.ts`：四個非預設 preset 的 `ring`＝`primary`；hover 測試涵蓋五個 preset                                                                                                   |
| AC-30          | S1   | 已實作                                            | `chart-palette.test.ts`                                                                                                                                                                |
| AC-31 到 AC-33 | S6   | 不屬本切片                                        |                                                                                                                                                                                        |
| AC-34 到 AC-37 | S7   | 不屬本切片                                        |                                                                                                                                                                                        |
| AC-38、AC-39   | S8   | 不屬本切片                                        |                                                                                                                                                                                        |
| AC-40          | S1   | 部分實作（機制到位，未在執行中的 Storybook 目視） | 工具列由 `Object.keys(themePresets)` 產生、`initialGlobals.theme` 仍是 `default`，程式碼不需要改；切到 violet 時 `--primary` 的值有單元測試。沒有實際開 Storybook 看工具列，留給驗證者 |

## 下一步

1. S2（圓角）與 S3（`Card` 預設陰影）可以並行；S4（`violet.css`）、S5（CLI 樣板）也不相依。
2. S1、S2、S3 都完成後，用 S8 的腳本出第一版截圖給 Wilson（Proposal Q1）。在那之前不要往 S6、S7 走。
3. S6 之前要 rebase 到含 MR !20 的 `main`。

## 給後續切片的提醒

1. **S2 的 AC-07 測試不能照 Design 9.2 的字面寫。** Design 寫「取任意 r，設在元素的 `--radius` 上，讀三個 utility 的 computed 值」。`--radius-md`、`--radius-sm` 宣告在 `:root`，`var(--radius)` 在 `:root` 就被解析，子孫繼承到的是解析後的值；在子元素上覆寫 `--radius` 不會改變 `rounded-md`。要設在 `document.documentElement` 上（`src/test-styles.style.test.tsx` 第二條就是這樣做）。這是測試寫法的修正，不影響契約；但它也說明了一個 consumer 會遇到的事實——區域性覆寫 `--radius` 只對 `rounded-lg` 有效——S6 寫文件時值得帶一句，是否寫由 S6 決定。
2. `*.style.test.tsx` 只在 `style-browser` 跑，`pnpm test` 不會跑到。收尾要另外下 `pnpm vitest run --project style-browser`。
3. **`*.style.test.tsx` 不要放在 `src/styles/` 底下。** `package.json` 的 `files` 含整個 `src/styles`，放進去的測試檔會被打進 npm tarball。S0 一開始把管線測試放在那裡，S1 收尾時以 `npm pack --dry-run` 查到並搬走（現在是 `src/test-styles.style.test.tsx` 與 `src/theme/default-theme.style.test.tsx`；搬完後 tarball 在 `src/styles/` 下只有 `index.css`）。Plan 的 S2、S3 把新測試寫在 `src/styles/radius.style.test.tsx`、`src/styles/elevation.style.test.tsx`，照做會重蹈覆轍——改放元件目錄或 `src/theme/`。Plan 下次修訂時應更正這兩個路徑；AC-37 目前只檢查 `changes/`，不會攔到這種情況。
