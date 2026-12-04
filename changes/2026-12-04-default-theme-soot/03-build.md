# 03 Build：預設主題改為「松煙」

based_on_proposal_revision: 2
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `feat/default-theme-soot`
- 分支起點原為 `main` `4868a7c`；2026-12-04 rebase 到含 MR !20 的 `main`（`e35c281`）。本檔的 commit hash 都是 rebase 之後的值；S0、S1 當時記下的 `3ed7a17`（規格）、`67f4e16`（S0）已分別變成 `dfc7fac`、`f8cb3cf`
- 工作樹：S0、S1、S6、S7、S8 在 repository 主工作樹依序進行；S2 到 S5 由四位開發者各自在獨立的 git worktree 並行，再由 orchestrator 整合回本分支
- 未 push；每個切片一個本機 commit

## 進度

| 切片 | 狀態 | Commit                             | 備註                                                                            |
| ---- | ---- | ---------------------------------- | ------------------------------------------------------------------------------- |
| S0   | 完成 | `f8cb3cf`                          | `style-browser` 可行，未動用 Design 9.2 的退路                                  |
| S1   | 完成 | `a5cd319`                          |                                                                                 |
| S2   | 完成 | `992331f`                          | 並行（worktree）                                                                |
| S3   | 完成 | `d35c05b`                          | 並行（worktree）                                                                |
| S4   | 完成 | `bcff7a6`                          | 並行（worktree）                                                                |
| S5   | 完成 | `a9fb6fd`                          | 並行（worktree）                                                                |
| 整合 | 完成 | `d0ba175`                          | orchestrator：story 的裸 `rounded`、`style-browser` 的 pre-bundle、`.gitignore` |
| S6   | 完成 | `c2d1b48`                          | 文件、公開門面、生成檔                                                          |
| S7   | 完成 | `dba68b5`                          | `MIGRATION.md`、changeset、全閘門                                               |
| S8   | 完成 | `a17b374`                          | 腳本與第一版證據；正式證據由獨立驗證者重跑                                      |
| 修正 | 完成 | 「Round 01 修正」一節所在的 commit | 驗證 round 01 的 F-1、F-2（見文末）                                             |

S2 到 S5 的開發者沒有各自寫本檔；下面 S2 到 S5 與「整合」五節是 S6／S7 的開發者依各 commit 的訊息、diff 與 orchestrator 轉交的摘要補寫的。

## 開工前 baseline

2026-12-04，於規格 commit（當時為 `3ed7a17`，rebase 後是 `dfc7fac`；工作樹乾淨）：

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

逐條對照規格 commit 到當時 HEAD 的 diff。這張表是 S1 完成時的快照，保留作為紀錄；**現況以文末「收斂比對（全部 40 條 AC）」為準**。「已實作」表示產品程式碼已到位且有本切片的測試在跑；正式的驗收測試由獨立驗證者另寫。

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

## S1 留給後續切片的提醒（已處理）

1. **S2 的 AC-07 測試不能照 Design 9.2 的字面寫。** Design 寫「取任意 r，設在元素的 `--radius` 上，讀三個 utility 的 computed 值」。`--radius-md`、`--radius-sm` 宣告在 `:root`，`var(--radius)` 在 `:root` 就被解析，子孫繼承到的是解析後的值；在子元素上覆寫 `--radius` 不會改變 `rounded-md`。要設在 `document.documentElement` 上（`src/test-styles.style.test.tsx` 第二條就是這樣做）。這是測試寫法的修正，不影響契約；但它也說明了一個 consumer 會遇到的事實——區域性覆寫 `--radius` 只對 `rounded-lg` 有效——S6 寫文件時值得帶一句，是否寫由 S6 決定。
2. `*.style.test.tsx` 只在 `style-browser` 跑，`pnpm test` 不會跑到。收尾要另外下 `pnpm vitest run --project style-browser`。
3. **`*.style.test.tsx` 不要放在 `src/styles/` 底下。** `package.json` 的 `files` 含整個 `src/styles`，放進去的測試檔會被打進 npm tarball。S0 一開始把管線測試放在那裡，S1 收尾時以 `npm pack --dry-run` 查到並搬走（現在是 `src/test-styles.style.test.tsx` 與 `src/theme/default-theme.style.test.tsx`；搬完後 tarball 在 `src/styles/` 下只有 `index.css`）。Plan 的 S2、S3 把新測試寫在 `src/styles/radius.style.test.tsx`、`src/styles/elevation.style.test.tsx`，照做會重蹈覆轍——改放元件目錄或 `src/theme/`。Plan 下次修訂時應更正這兩個路徑；AC-37 目前只檢查 `changes/`，不會攔到這種情況。

三點的後續：第 1 點，S2 的測試把 `--radius` 設在 `document.documentElement`，S6 把「子元素覆寫只影響 `rounded-lg`」寫進 `DESIGN.md`、`ThemeSystem.mdx`、`MIGRATION.md`（**這個說法是錯的**，`rounded-lg` 也不會變；驗證 round 01 的 F-1 已更正，見文末「Round 01 修正」）。第 2 點，收尾指令已含 `style-browser`。第 3 點，S2、S3 的樣式測試都放在 `src/theme/` 或元件目錄，tarball 在 `src/styles/` 下只有 `index.css` 與 `themes/violet.css`（S7 以 `npm pack --dry-run` 確認）。

## S2 圓角（`992331f`）

### 做了什麼

- `src/styles/index.css` 的 `@theme`：`--radius-md`、`--radius-sm` 改為 Design 3.1 的有下限公式。
- `src/tailwind-preset.ts`：`borderRadius.md`、`.sm` 同步；`src/tailwind-preset.test.ts` 以字串比對把兩處綁在一起（I-8）。
- 元件內裸 `rounded` 改 `rounded-sm`，共 9 個檔、14 處：`Checkbox`、`CheckboxCard`、`Kbd`、`InlineCode`、`Skeleton`、`Stat`（載入狀態）、`CommandPalette`（kbd）、`DatePicker`、`DateRangePicker`。`SkeletonGuide.mdx` 裡描述 class 的那一格同步更新。
- 測試：`src/theme/radius.style.test.tsx`（`style-browser`）涵蓋 AC-07 的 property 測試與 AC-08、AC-09、AC-10。

### 偏差

| #   | 偏差                                                                 | 原因                                                                                                                            | 是否需回修上游                       |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 1   | `DataTable.tsx` 沒有改                                               | Design 3.4 與 Plan S2 的清單列了它，但以 class 層級 grep 後該檔沒有裸 `rounded`（命中的是註解裡的英文單字）。清單有誤，不是漏改 | 建議 Design 3.4 下次修訂時移除這一項 |
| 2   | 樣式測試放在 `src/theme/radius.style.test.tsx`                       | Plan 寫的 `src/styles/` 會把測試檔打進 npm tarball（S1 提醒第 3 點）                                                            | 建議 Plan 下次修訂時更正路徑         |
| 3   | AC-07 的測試把 `--radius` 設在 `:root`，不是設在任意元素上           | `--radius-md／sm` 在 `:root` 解析後才往下繼承（S1 提醒第 1 點）                                                                 | 否（測試寫法；契約不變）             |
| 4   | AC-10 當時以 `:root` 設 `--radius: 0.5rem` 驗，沒有載入 `violet.css` | S2 與 S4 並行，S2 的 worktree 裡還沒有 `violet.css`                                                                             | 否；缺口由 S8 補上（見下）           |

AC-10 的缺口：S8 的逐元素比對是在真正 `@import` 了 `themes/violet.css` 的建置上，拿 AC-08 清單裡的元素（`Button` 各尺寸、`Input`、`Select` trigger、`Card`、`Checkbox`、`SegmentedControl`、`Kbd`、`InlineCode`）的四角 `border-radius` 與 0.23.1 逐一比對，結果沒有差異。驗證者寫 AC-10 的驗收測試時應直接用 `violet.css`，不要沿用 `:root` 設值的寫法。

### 給驗證者的提醒

- Chromium 把 `rounded-full` 的 computed 值序列化成 `3.35544e+07px`，不是 `9999px`。AC-09 要比「與基準相同」或「≥ 元素短邊的一半」，不要比字面值。
- Consumer 影響有兩處超出預設主題：`--radius` 小於 6px 的自訂主題，`md`／`sm` 會變大（最多 2px）；`neutral` preset（6px）下原本裸 `rounded` 的小元件由 4px 變 2px。兩者都已寫進 `MIGRATION.md` 與 changeset。

## S3 層次（`d35c05b`）

### 做了什麼

- `src/components/card/Card.tsx`：`shadow` 的預設值 `'sm'` → `'none'`，JSDoc 補上預設值與理由。`shadowStyles`、型別、`bordered` 的預設、hover 的 `shadow-md` 都沒動。
- `src/stories/layout/Card.stories.tsx`：meta 的 `args.shadow` 改為 `'none'`，跟著新預設。
- 測試：`Card.test.tsx`（class 名稱）、`Card.style.test.tsx`（AC-12、AC-13 的 computed 值）、`src/theme/elevation.style.test.tsx`（AC-15、AC-16：各浮層與狀態指示元件的 computed `box-shadow` 對 fixture）、共用的 `src/theme/__fixtures__/computed-shadow.ts`。
- `src/test-styles.style.test.tsx` 的管線檢查改為明確傳 `shadow="sm"`，不再依賴 `Card` 的預設值。

### 偏差

| #   | 偏差                                         | 原因         | 是否需回修上游               |
| --- | -------------------------------------------- | ------------ | ---------------------------- |
| 1   | `elevation.style.test.tsx` 放在 `src/theme/` | 同 S2 偏差 2 | 建議 Plan 下次修訂時更正路徑 |

### 給驗證者的提醒

- 這是元件預設值的改變，跨所有 preset 與所有主題接法生效；`violet.css` 還原不了。
- S3 的開發者回報 `ThemeSystem.mdx` 的陰影對照表與實際不符（表上寫 `Card` 用 `shadow-sm`、`Modal`／`Drawer` 用 `shadow-lg`、`CommandPalette` 用 `shadow-xl`；實際是無陰影、`shadow-xl`、`shadow-2xl`）。已在 S6 依元件原始碼改寫。

## S4 切回路徑（`bcff7a6`）

### 做了什麼

- `src/styles/themes/violet.css`：`:root` 與 `.dark` 各含 `violetTheme` 該模式的全部 token，加 `--chart-1`、`--chart-3` 的基準值。手寫、不經生成腳本。
- `package.json` 的 `exports` 新增 `./themes/violet.css`（第九個 key）。
- 測試：`src/theme/violet-sync.test.ts`（與 `violetTheme` 逐 key 比對，I-3）、`src/theme/violet-theme.style.test.tsx`（`style-browser`：載入在主樣式之後，`:root` 與 `.dark` 解析出的值，AC-21）。
- `scripts/verify-tree-shaking.mjs`：`EXPECTED_EXPORTS` 加上新 key；另外新增一條檢查——每個 `exports` key 都要能從解開的 tarball 以 consumer 的角度 `require.resolve` 到對應的檔案。

### 偏差

| #   | 偏差                                                                                   | 原因                                                                                                                                                                                                                                                                                                                                                            | 是否需回修上游                                          |
| --- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | AC-23 的 tarball 檢查併入 `verify:treeshake`，沒有併入 `smoke:next` 也沒有另寫獨立腳本 | Plan 給了兩個選項；`verify:treeshake` 本來就以解開的 tarball 為輸入，並凍結 `exports` 對照表，新增 key 時那裡一定要改                                                                                                                                                                                                                                           | 否（Plan 允許擇一）                                     |
| 2   | 多了一條「每個 `exports` key 可解析」的通用檢查                                        | 只把新 key 加進對照表，證明的是「`package.json` 有這一行」，不是「裝了 tarball 的專案解析得到」。Orchestrator 決定保留                                                                                                                                                                                                                                          | 否                                                      |
| 3   | `violet.css` 的 `.dark` 區塊含 `--radius: 0.5rem`，而主樣式的 `.dark` 沒有 `--radius`  | Design 3.2 與 AC-22 要求兩個區塊都涵蓋 `ThemeTokens` 的每一個 key，`radius` 是其中之一。副作用：只在 `:root` 覆寫 `--radius`、又把 `dark` class 掛在 `<html>` 以下元素的 consumer，那個區域的 `rounded-lg` 會回到 8px（**這個副作用的描述是錯的**：`rounded-lg` 不受影響，只有直接寫 `var(--radius)` 的 consumer CSS 會讀到 `0.5rem`；見文末「Round 01 修正」） | 否；副作用已寫進檔頭、`ThemeSystem.mdx`、`MIGRATION.md` |

### 給驗證者的提醒

- `violet.css` 放在 `styles.css` 之前不會生效、也不會報錯（Design 第 6 節）；AC-21 只保證放在後面時的行為。
- 這條 `exports` 檢查只在 `verify:treeshake`（CI 的 `treeshake` job）跑，`pnpm test` 不會跑到。

## S5 CLI 樣板（`a9fb6fd`）

### 做了什麼

- `cli/init.mjs`：CSS 樣板的註解改成佔位值，並指向 `@arkite-ui/core/themes/violet.css` 與 `arkite.theme.json`；`src/lib/theme.ts` 樣板改為整段註解的範例，檔尾留一行 `export {}` 讓它仍是 module。
- `src/cli/init.test.ts`：AC-24 的字串斷言、去掉註解後只剩 `export {}`、CSS 只有三條有效的 `@import`。
- `src/cli/theme.test.ts`：AC-20 的固定輸入對 0.23.1 對照實作的輸出。
- `scripts/generate-llms.mjs`：檢查後沒有改。Theming 段的 `#7c3aed` 是品牌色範例，不是在描述預設色。

### 給驗證者的提醒

- `src/cli/theme.test.ts` 需要 `dist/`。CI 的 `test` job 在 build 之前跑，整個檔會以 `describe.skipIf` 略過（既有設計，見 `CONTRIBUTING.md`）。AC-20 在 CLI 層的斷言因此只在本機 build 過後才執行；同一組輸入在 `themeFileToCSS` 層由 `create-theme.test.ts` 涵蓋，那個檔不需要 build。驗證者驗 AC-20 時要先 `pnpm build`。
- 樣板引用的路徑是 `@arkite-ui/core/themes/violet.css`，與 S4 的 `exports` key 一致（S6 再次確認）。
- 樣板原有的連結指向一個不屬於我們的網域，S5 沒有動它；S6 已更正（見 S6）。

## 整合（`d0ba175`，orchestrator）

- story 裡 10 處裸 `rounded` 改 `rounded-sm`（`Timeline`、`Container`、`Stack`、`Badge`、`Theme`、`ThemePlayground` 的 story）。這些不進 npm 套件，但會出現在 `ui.foson.co` 的 Storybook。
- `vitest.config.ts` 的 `style-browser` 加 `optimizeDeps: { force: true }`。CI 以分支為 key cache `node_modules/`，裡面的 `.vite` 預先打包結果沒看過新測試 import 的相依時，Vite 會在執行中途重新打包並重載，讓該測試檔以「Vite unexpectedly reloaded a test」失敗。每次重新打包的代價是幾秒。
- `.gitignore` 加 `.vitest-attachments/`、`__screenshots__/`（vitest browser mode 失敗時留下的檔案）。
- 整合後本機：`lint`、`typecheck`、`unit` 101 個檔 1490 個測試、兩個 browser project 13 個檔 122 個測試、`verify:treeshake`、`size`、`format:check` 全過。

## S6 文件與公開門面（`c2d1b48`）

### 做了什麼

| 檔案                                    | 內容                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DESIGN.md`                             | Identity 加一段預設主題的描述；Core 表的 `primary`、`accent` 改寫，表後加三點（主色不是訊號色、`accent` 是中性底色、`ring` 可與 `primary` 不同）；Contrast 改為五個 preset、加 ring 的 3:1 保證及其範圍、Contrast Audit 稽核的是 `@arkite-ui/core/tokens`；Charts 加預設調色盤與「不在 `ThemeTokens`」；Radius、Elevation 重寫；Theming 列五個 preset、`violet.css` 寫法與限制、`createTheme()` 以 violet 為底 |
| `README.md`                             | Features 的數量；CLI 段說明範例色不是預設；Theming 加預設主題說明、五個 preset、「Keeping the previous (violet) look」一節、`createTheme()` 的基底；`CSS Variables Override` 的範例不再是舊預設值                                                                                                                                                                                                              |
| `ARCHITECTURE.md`                       | preset 清單、`exports` 清單與目錄樹加上 `themes/violet.css`                                                                                                                                                                                                                                                                                                                                                    |
| `src/stories/docs/ThemeSystem.mdx`      | 加「Default Theme」；preset 表（五個）；工具列切換的已知限制；`violet.css` 一節；`createTheme()` 的基底；Contrast Audit 的說明；預設值表改為新值並加 `--ring`；圓角公式與「子元素覆寫只影響 `rounded-lg`」；陰影對照表依元件實況重寫                                                                                                                                                                           |
| `src/stories/docs/ChartIntegration.mdx` | 色名（赭、橄欖）、為什麼換、調色盤不屬於 preset                                                                                                                                                                                                                                                                                                                                                                |
| `Introduction.mdx`、`Accessibility.mdx` | preset 數量 4 → 5（共 4 處）                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/stories/tokens/Tokens.stories.tsx` | Contrast Audit 的副標加一句：稽核的是 `@arkite-ui/core/tokens`，不讀 CSS 變數                                                                                                                                                                                                                                                                                                                                  |
| `site/index.html`                       | 只動 preset 區塊：標題「Five presets」、Default 的描述與前兩個色票（`#24201e` 墨、`#ad661f` 赭）、新增 Violet 卡片（沿用原 Default 的色票與描述）。landing 的 `--brand` 等其餘內容沒動                                                                                                                                                                                                                         |
| `scripts/generate-llms.mjs`             | Theming 段加一小段：預設主題不需要程式碼、`violet.css` 的寫法、`createTheme` 的基底                                                                                                                                                                                                                                                                                                                            |
| `llms.txt`、`llms-full.txt`             | 由 `pnpm build` 重新生成後提交（S1 到 S5 刻意沒提交）                                                                                                                                                                                                                                                                                                                                                          |
| `api-report.txt`                        | rebase 後重跑 `pnpm vitest run src/api-surface.test.ts -u`，無差異；與 `v0.23.1` 的 diff 仍恰好是 AC-25 的三處                                                                                                                                                                                                                                                                                                 |
| `src/styles/themes/violet.css`          | 只改檔頭註解：補上還原不了 `Card` 陰影、`.dark` 也設了 `--radius` 兩點                                                                                                                                                                                                                                                                                                                                         |
| `cli/init.mjs`、`src/cli/init.test.ts`  | 樣板裡的文件連結更正（見偏差 2）                                                                                                                                                                                                                                                                                                                                                                               |

### 偏差與實作層決策

| #   | 項目                                                                                                                                                                                                                     | 原因                                                                                                                                                                                                                                                                                                                                                 | 是否需回修上游               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 1   | `scripts/generate-llms.mjs` 的固定文字有改                                                                                                                                                                               | Plan S6 沒把它列在受影響檔案（S5 只說「檢查」）。`llms.txt` 是 agent 最先讀的檔案，原本的 Theming 段完全沒提預設主題與切回寫法；`llms.txt` 只內嵌 `DESIGN.md` 的「Imports and load budget」一節，不含 Theming。加的是事實陳述，沒有新增 API                                                                                                          | 否                           |
| 2   | `init` 樣板的 `@see` 連結由 `https://arkite-ui.dev/docs/theming` 改為 `https://ui.foson.co/storybook/?path=/docs/foundation-theme-system--docs`，並加一條測試限制產生檔的連結只能指向 `ui.foson.co` 或 GitHub repository | repo 內沒有任何其他地方使用 `arkite-ui.dev`；`package.json` 的 `homepage`、`README.md`、`registry.json` 用的都是 `ui.foson.co`，`CONTRIBUTING.md` 規定公開連結只能指向 GitHub 與 `ui.foson.co`。新連結的 docs id 存在於本機 build 出的 Storybook `index.json`；線上以 `curl` 確認該 URL 回 200（Storybook 外殼，頁面內容由前端載入，未逐頁開啟確認） | 否                           |
| 3   | `Introduction.mdx`、`Accessibility.mdx` 也改了                                                                                                                                                                           | Plan 只列 `ThemeSystem.mdx`、`ChartIntegration.mdx`。這兩個檔各自寫著「four presets」，是同一類事實性文字                                                                                                                                                                                                                                            | 否                           |
| 4   | 文件裡稱舊預設為「the previous default」，不寫版本號                                                                                                                                                                     | 這次用哪個版本號發出，取決於 !20 是否先單獨發版（見「需要決定的事」第 1 點）。寫死「up to v0.23.x」在 D16 的順序下會是錯的                                                                                                                                                                                                                           | 否                           |
| 5   | landing 的 Default 色票取 `primary` 與 `ring`，第三格沿用各 preset 共用的藍色                                                                                                                                            | 原本三格是 primary、accent、一個共用色。松煙的 `accent` 是中性灰，放上去看不出特徵；赭色 focus ring 才是它的識別                                                                                                                                                                                                                                     | 否（D19 範圍內的事實性修正） |
| 6   | **範圍外小修**：`CONTRIBUTING.md` 第 195 行與 `ARCHITECTURE.md` 的 Testing Strategy 都寫 CI 會跑 Chromatic                                                                                                               | Chromatic 已於 2026-08-15 移除（`ROADMAP.md`）。Proposal 2.4 原本寫「`CONTRIBUTING.md` 不動，留給 !20 之後另修」；!20 已合併，orchestrator 同意順手更正。`ARCHITECTURE.md` 那一行是同一個錯，一併改了，並補上 `style-browser` 的說明                                                                                                                 | 否                           |
| 7   | `.secrets.baseline` 有一行變動                                                                                                                                                                                           | pre-commit 的 detect-secrets 自己更新了 `site/index.html` 一筆既有紀錄的行號（Cloudflare 的公開 beacon token，原本就在 baseline 裡；行號在本 change 之前就已經對不上）。沒有新增任何紀錄                                                                                                                                                             | 否                           |

### AC-31 逐項對照

| AC-31 的要求                                          | `DESIGN.md` 的位置                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------ |
| 不把 `primary` 描述為 violet、`accent` 描述為 teal    | Core 表：`Main actions (ink by default)`、`Hover / highlighted-row fill` |
| 不出現「`--radius` (0.5rem)」「Cards sit at `xs/sm`」 | 已移除（`git grep` 無命中）                                              |
| 預設 `--radius` 是 `0.125rem`                         | Spacing, radius, elevation → Radius                                      |
| 卡片以邊線分層、陰影保留給浮層                        | 同節 → Elevation                                                         |
| `ring` 可與 `primary` 不同色                          | Core 表後第三點                                                          |
| 列出五個 preset                                       | Theming 第一段                                                           |
| 切回 violet 的 `@import` 寫法                         | Theming 的 CSS 範例                                                      |
| `createTheme()` 以 violet 的中性色為底                | Theming 最後一段                                                         |
| Contrast Audit 稽核的是 `@arkite-ui/core/tokens`      | Contrast (WCAG AA) 的 Custom palettes 一點                               |

AC-33：`git grep "Stripe-inspired"`（排除 `CHANGELOG.md`、`MIGRATION.md`、`changes/`）的四個命中（`README.md`、`ARCHITECTURE.md`、`site/index.html`、`src/theme/presets.ts`）都在含 `Violet`／`violet` 的同一行。

## S7 遷移與發版準備

### 做了什麼

- `MIGRATION.md`：在 `## v0.6.x → v0.7.0` 之前新增 `## v0.24.x → v0.25.0`。內容：變更對照表（主色、中性色、`ring`、`--radius`、`Card` 預設無陰影、`accent`、`chart-1`、`chart-3`）、圓角公式與裸 `rounded` 兩項、切回寫法與三個注意事項（順序、卡片陰影逐處傳 `shadow="sm"`、`.dark` 的 `--radius`）、`applyTheme(themePresets.violet)` 的限制、品牌主題不受影響與各接法的對照表、升版後建議檢查的四項。
- `.changeset/default-theme-soot.md`：minor；含「Breaking (visual)」、切回寫法、「Brand themes are not affected」、其他變更、「Downstream」段（逐一列出 Proposal 2.3 的 consumer）。沒有動 `main` 上既有的兩個 changeset。
- 沒有執行 `changeset version`，沒有發版，沒有 push。

### 實作層決策

| #   | 項目                                                           | 原因                                                                                                                                                                          |
| --- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `MIGRATION.md` 的標題寫 `v0.24.x → v0.25.0`                    | 依 D16：!20 先以 0.24.0 單獨發版，本 change 用下一個 minor。**這個版本號是假設**，見「需要決定的事」第 1 點                                                                   |
| 2   | `MIGRATION.md` 多寫了 AC-34 五項以外的內容                     | 圓角公式、裸 `rounded`、`.dark` 的 `--radius`、子元素覆寫 `--radius`、既有專案的 `theme.ts`——都是 S2、S4、S5 的開發者回報的 consumer 影響，AC-34 沒列但 consumer 升版時會遇到 |
| 3   | changeset 與 `MIGRATION.md` 的對外文字只描述改了什麼與如何切回 | Proposal 第 5 節：不使用對他人作品的評語                                                                                                                                      |
| 4   | Downstream 段對 ark-museum 寫「未逐一核對，請在該 repo 確認」  | Proposal 2.3 就是這樣記的；沒有查證的東西不寫成結論                                                                                                                           |

### 全閘門（2026-12-04，S6 commit 加上 S7 的工作樹）

| 指令                                                                 | 結果                                                                                                                              |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過（0 warning）                                                                                                                 |
| `pnpm typecheck`                                                     | 通過                                                                                                                              |
| `pnpm test`                                                          | 通過：101 個檔、1491 個測試（比整合時多 1 條：`init` 樣板的連結測試）                                                             |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：13 個檔、122 個測試                                                                                                         |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,834／15,000、lazy-route 11,524／16,000、full 66,575／77,000、motion 13,466／16,600（gzip bytes）；門檻未調整 |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 965 B、`tokens.js` 1.29 kB、`theme.js` 3.01 kB（brotli）；上限未調整                                   |
| `pnpm format:check`                                                  | 通過                                                                                                                              |
| `pnpm verify-changesets`                                             | 通過（0 failed、3 個既有性質的警告：有待處理 changeset、版本等於最新 tag、`.npmrc`）                                              |
| `pnpm smoke:next`                                                    | PASS；跑完已還原 `smoke/next/pnpm-lock.yaml`                                                                                      |
| `pnpm audit --prod`                                                  | No known vulnerabilities found                                                                                                    |
| `check-changes changes/`                                             | 2 個 lifecycle change，錯誤 0                                                                                                     |
| `pnpm build` 後 `git status`                                         | `llms.txt`、`llms-full.txt`、`api-report.txt` 無差異                                                                              |
| `npm pack --dry-run`                                                 | 399 個檔；`changes/` 下 0 個；沒有任何 `*.test.*`；`src/styles/` 下只有 `index.css`、`themes/violet.css`                          |
| `pnpm build-storybook`                                               | 成功（確認改過的 MDX 可編譯）                                                                                                     |
| `pnpm changeset status --since=origin/main`                          | 通過（S7 commit 之後執行）：`@arkite-ui/core` 將以 minor 發出                                                                     |

`format:check` 第一次跑是紅的，原因是 S8 的產出檔（對照頁、比對報告、原始紀錄）還沒過 Prettier；與產品程式碼無關，修正方式見 S8。

AC-40 在這裡補驗了一次：以 Playwright 開啟 build 出來的 Storybook，工具列「Theme preset」的選項是 Default、Violet、Neutral、Ocean、Forest，初始值 Default；story iframe 初始的 `--primary` 是 `24 10% 13%`，帶 `globals=theme:violet` 時是 `250 100% 65%`、`--radius` 是 `0.5rem`。這是一次性的手動檢查，沒有留下腳本。

## S8 視覺證據

產物都在 `changes/2026-12-04-default-theme-soot/04-verify/evidence/`，用法、畫面清單、判讀方式與限制寫在該目錄的 `README.md`。

### 做了什麼

- `harness/`：一個小型 consumer app（13 頁），只用 0.23.1 與候選版都有的 API，不設定任何主題。
- `capture.mjs`：把同一份 harness 建置三次——0.23.1（npm 上的 tarball）、候選版、候選版加 `themes/violet.css`——每頁在 light 與 dark 各截一張 1440×900，並記錄每個元素的 12 個 computed 屬性。hover 以真的指標移動、focus-visible 以真的 Tab 鍵觸發。
- `compare.mjs`：把 0.23.1 與「候選版加 `violet.css`」逐元素配對比較，輸出 `computed-style-diff.md`。唯一允許的差異是沒傳 `shadow` 的 `Card` 根元素的 `box-shadow`；另外跑一組對照（0.23.1 對不加 `violet.css` 的候選版，必須有差異），防止比對器本身失效。
- `index.html`：三欄並排的對照頁，給閘門 B 目視用。
- 沒有新增任何 story，也沒有動產品程式碼。

### 第一版結果（實作者所跑，2026-12-04，候選版為 `dba68b5`）

- 截圖 174 張（29 個畫面 × 2 模式 × 3 組建置），合計 4.3 MB，單檔最大 88 kB。
- `computed-style-diff.md`：**PASS**。58 個畫面、2,572 個元素、每個 12 個屬性；允許的差異 14 筆（7 個沒傳 `shadow` 的 `Card` × 2 模式），不允許的差異 0，無法配對 0。對照組 15,283 筆差異。
- 候選版是 `dba68b5` 的工作樹打包結果；之後的 commit 只新增 `changes/` 下的檔案，套件內容相同。

依 Plan S8，這是腳本的第一次執行結果，不是正式證據；驗證者要在被驗證的 commit 上重跑。

### 偏差與實作層決策

| #   | 偏差                                                                    | 原因                                                                                                                                                                                                                                                                                     | 是否需回修上游                                            |
| --- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | 用獨立的 harness，不是 build 兩個版本的 Storybook                       | Design 9.3 寫的是以 `git worktree` 取 `v0.23.1` 後 build Storybook。兩個版本的 story 原始碼不同（本 change 改了 10 處 story 的 class 與 `Card` story 的預設參數），story 對 story 會把 story 自己的差異算進 AC-39。Harness 讓三組建置只差在套件與 CSS 入口，而且量到的是打包後的 tarball | 建議 Design 9.3 下次修訂時改寫；AC-38、AC-39 不受影響     |
| 2   | 基準取自 npm 上的 `@arkite-ui/core@0.23.1` tarball，沒有從 tag 建置     | 那是 consumer 實際安裝到的東西，也省掉一次完整的 worktree 安裝與建置。AC 的用語定義兩者皆可。`capture.mjs` 的 `--baseline` 也接受從 tag 建出來的 tarball                                                                                                                                 | 否                                                        |
| 3   | 「候選版加 `violet.css`」是另外建置一次，CSS 入口真的寫了兩行 `@import` | 走的是文件寫給 consumer 的路徑（經 `exports` 解析 `@arkite-ui/core/themes/violet.css`），不是在頁面上事後注入樣式                                                                                                                                                                        | 否                                                        |
| 4   | `Button` 的 hover 與 focus-visible 是每個 variant 一張裁切圖            | 同一時間只有一個元素能處於該狀態，而 Design 9.3 規定不以 CSS 強制狀態                                                                                                                                                                                                                    | 否                                                        |
| 5   | 「開啟的 `Select`」以開啟的 `Combobox` 代替                             | `Select` 是原生 `<select>`，展開的選單由作業系統繪製，不在頁面截圖內                                                                                                                                                                                                                     | **AC-38 的清單項目無法照字面滿足**，由閘門 B 決定是否接受 |
| 6   | 訂單頁是依 Proposal 2.2 坑 3 的元件清單重組的                           | 原型（`theme-lab`）不在這個 repository 裡                                                                                                                                                                                                                                                | 同上                                                      |
| 7   | 沒有新增 story                                                          | Plan 寫「需要時補齊缺少的狀態 story」。改用 harness 後不需要                                                                                                                                                                                                                             | 否                                                        |
| 8   | 原始紀錄（`computed/*.json.gz`）不提交                                  | 每次執行數 MB，可由腳本重現；提交的是比對報告。以 gzip 存放是因為 repo 的 `prettier --check .` 不讀巢狀的 `.gitignore`，純 `.json` 會讓下一次本機 `format:check` 變紅                                                                                                                    | 否                                                        |
| 9   | 動畫與轉場時間在截圖時設為 0，而且是在頁面腳本執行之前就套上            | 第一次執行時 `Popover` 內自動取得焦點的輸入框被記錄到轉場中途的顏色，兩組建置的中間值不同，產生 10 筆假差異。改為在頁面腳本之前掛上樣式，並在讀值前檢查沒有仍在執行的動畫。三組建置套同一條規則                                                                                          | 否                                                        |

### 截圖時看到、與本 change 無關的問題

`DataTable` 的欄位選單沒有背景色（`bg-popover` 沒有對應的 token），底下表格的文字會透出來。三組建置都一樣，0.23.1 就是如此。已列入「延期與後續項目」。

### 臨時產物

- 0.23.1 的 tarball 下載在 session 的 scratch 目錄，不在 repository 內。
- 拋棄式 app 建在系統暫存目錄，`capture.mjs` 結束時自行刪除。
- 沒有建立任何 git worktree。
- `storybook-static/`（驗 MDX 與 AC-40 時 build 的）在 `.gitignore` 內，留在本機。

## 收斂比對（全部 40 條 AC）

「已實作」表示產品程式碼或文件已到位，且有實作者的測試或檢查在跑。**正式的驗收測試由獨立驗證者另寫**；這張表是實作者的自我比對，不是驗收結論。

| AC    | 切片 | 狀態     | 依據與備註                                                                                                                                                      |
| ----- | ---- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | S1   | 已實作   | `default-sync.test.ts`、`default-theme.style.test.tsx`。dark 的 `--radius` 靠繼承，`.dark` 區塊原始碼沒有這一行（見「需要決定的事」第 3 點）                    |
| AC-02 | S1   | 已實作   | `default-sync.test.ts` 窮舉                                                                                                                                     |
| AC-03 | S1   | 已實作   | 同上                                                                                                                                                            |
| AC-04 | S1   | 已實作   | 同上，對 fixture                                                                                                                                                |
| AC-05 | S1   | 已實作   | 同上                                                                                                                                                            |
| AC-06 | S1   | 已實作   | 同上；掃描範圍含 S4 新增的 `themes/violet.css`                                                                                                                  |
| AC-07 | S2   | 已實作   | `radius.style.test.tsx`（`fast-check`，`--radius` 設在 `:root`）                                                                                                |
| AC-08 | S2   | 已實作   | 同上                                                                                                                                                            |
| AC-09 | S2   | 已實作   | 同上。`rounded-full` 的 computed 值是 `3.35544e+07px`                                                                                                           |
| AC-10 | S2   | 已實作   | S2 的測試以 `:root` 設 `0.5rem` 驗；真正載入 `violet.css` 的比對由 S8 的 `computed-style-diff.md` 涵蓋（radius 無差異）。驗收測試應直接用 `violet.css`          |
| AC-11 | S2   | 已實作   | `tailwind-preset.test.ts`                                                                                                                                       |
| AC-12 | S3   | 已實作   | `Card.style.test.tsx`                                                                                                                                           |
| AC-13 | S3   | 已實作   | 同上                                                                                                                                                            |
| AC-14 | S3   | 已實作   | `Card.test.tsx`（class 名稱）                                                                                                                                   |
| AC-15 | S3   | 已實作   | `elevation.style.test.tsx`                                                                                                                                      |
| AC-16 | S3   | 已實作   | 同上                                                                                                                                                            |
| AC-17 | S1   | 已實作   | `presets.test.ts`                                                                                                                                               |
| AC-18 | S1   | 已實作   | `presets.test.ts` 對 fixture                                                                                                                                    |
| AC-19 | S1   | 已實作   | `create-theme.test.ts`（`fast-check` 對 0.23.1 對照實作）                                                                                                       |
| AC-20 | S5   | 已實作   | `src/cli/theme.test.ts`。需要 `dist/`：CI 的 `test` job 會略過整個檔，本機 build 後才執行                                                                       |
| AC-21 | S4   | 已實作   | `violet-theme.style.test.tsx`；S8 的比對在打包後的 tarball 上再確認一次                                                                                         |
| AC-22 | S4   | 已實作   | `violet-sync.test.ts`                                                                                                                                           |
| AC-23 | S4   | 已實作   | `verify:treeshake` 的 `tarball-shape`：`exports` 對照表與「每個 key 可從 tarball 解析」                                                                         |
| AC-24 | S5   | 已實作   | `src/cli/init.test.ts`                                                                                                                                          |
| AC-25 | S1   | 已實作   | S6 在 rebase 後重跑 `-u` 無差異；與 `v0.23.1` 的 diff 恰好三處                                                                                                  |
| AC-26 | S1   | 已實作   | `presets.test.ts`                                                                                                                                               |
| AC-27 | S1   | 已實作   | 同上                                                                                                                                                            |
| AC-28 | S1   | 已實作   | 同上                                                                                                                                                            |
| AC-29 | S1   | 已實作   | 同上                                                                                                                                                            |
| AC-30 | S1   | 已實作   | `chart-palette.test.ts`                                                                                                                                         |
| AC-31 | S6   | 已實作   | 逐項對照見 S6 一節。沒有自動測試，是文件內容，需驗證者閱讀                                                                                                      |
| AC-32 | S6   | 已實作   | `pnpm build` 與 `api-surface.test.ts` 之後 `git status` 無生成檔差異（S7 全閘門）。在本機工作樹驗的，不是全新 clone                                             |
| AC-33 | S6   | 已實作   | `git grep` 檢查見 S6 一節                                                                                                                                       |
| AC-34 | S7   | 已實作   | `MIGRATION.md` 的 `v0.24.x → v0.25.0` 一節含 (a) 到 (e)。標題的版本號是假設（見「需要決定的事」第 1 點）                                                        |
| AC-35 | S7   | 已實作   | `.changeset/default-theme-soot.md`；`pnpm changeset status --since=origin/main` 通過                                                                            |
| AC-36 | S7   | 部分實作 | 本機對應的閘門全過、`verify:treeshake` 通過且門檻未調。**MR pipeline 沒有跑**（未 push）；React 19 矩陣、`types:mixed-major`、`frontend-compliance` 本機未執行  |
| AC-37 | S7   | 已實作   | `npm pack --dry-run`：`changes/` 下 0 個檔。`size-limit` 設定本 change 沒有動（對 `main` 的 `package.json` diff 只有 `exports` 一行與 `fast-check`）            |
| AC-38 | S8   | 部分實作 | 腳本、指令、第一版截圖集都在。兩處落差：「開啟的 `Select`」以 `Combobox` 代替；訂單頁是重組的。正式證據待驗證者重跑；**好不好看要人在閘門 B 判定**              |
| AC-39 | S8   | 已實作   | `compare.mjs` 第一版結果 PASS（2,572 個元素、不允許的差異 0）。涵蓋範圍是 AC-38 的畫面清單，不含 pseudo-element。正式結果待驗證者重跑                           |
| AC-40 | S1   | 已實作   | S7 時以 Playwright 開啟 build 出來的 Storybook 檢查過：工具列五個選項、初始 Default、切到 violet 時 `--primary` 為 `250 100% 65%`。一次性檢查，沒有留下自動測試 |

合計：已實作 38、部分實作 2（AC-36、AC-38）、未實作 0。

## 沒有驗證的事項

1. **MR pipeline（AC-36）。** 分支沒有 push，CI 沒有跑。上表全部是本機結果；React 19 矩陣（`typecheck:react19`、`test:react19`、`keyboard:browser:react19`）、`types:mixed-major`、`frontend-compliance` 本機沒有跑。
2. **線上文件連結的頁面內容。** 只確認 URL 回 200 與 docs id 存在於本機 build。
3. **各 consumer 的實際畫面。** changeset 的 Downstream 段依 Proposal 2.3 的本機快照撰寫，沒有在任何 consumer repository 裡升版或截圖。
4. **Storybook 的 `storybook` vitest project。** S1 記錄的 7 個既有 axe 失敗沒有重跑，也沒有確認 S2 到 S6 之後數量是否改變。它不在 CI。
5. **Firefox、Safari。** 所有瀏覽器測試與視覺證據都只用 Chromium。

## 延期與後續項目

本 change 明確不做、需要另開 change 或 issue 的：

| 項目                                                                                                                                                                   | 來源                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| focus 指示的實際強度（1px、30–40% 透明度，合成後不到 3:1）                                                                                                             | D5、坑 9                                                       |
| `gradient-primary`／`gradient-mesh` 與 `variant="gradient"` 寫死紫色                                                                                                   | D12、坑 11                                                     |
| light 模式主要按鈕 hover 幾乎不可辨（1.08:1）                                                                                                                          | D13、坑 8                                                      |
| `@arkite-ui/core/tokens`（hex）與 CSS 預設不同色                                                                                                                       | D14                                                            |
| 常駐的截圖回歸                                                                                                                                                         | D18                                                            |
| landing 與 Storybook 外框的識別色                                                                                                                                      | D19                                                            |
| `storybook` vitest project 的 7 個既有 axe 失敗                                                                                                                        | S1 的發現                                                      |
| **`DataTable` 欄位選單沒有背景色**：容器 class 是 `bg-popover`，但 `@theme` 沒有 `popover` 這個顏色，選單是透明的，底下表格的文字會透出來。0.23.1 就是如此，與松煙無關 | S8 截圖時的發現（`05-data-table-column-menu`，三組建置都一樣） |
| Design 3.4 與 Plan S2 的清單誤列 `DataTable.tsx`；Plan S2、S3 的測試路徑寫在 `src/styles/`                                                                             | S1、S2 的發現                                                  |

## 需要 orchestrator 或 Wilson 決定的事

1. **這次用哪個版本號發出。** `main` 上 !20 的 changeset（minor）還沒發版，`package.json` 仍是 `0.23.1`。照 D16，!20 先單獨發 0.24.0，本 change 是 0.25.0——`MIGRATION.md` 的標題是照這個寫的。如果本 MR 在 !20 發版之前合併，`release:cut` 會把兩個 minor changeset 併成同一個 0.24.0，標題就要改成 `v0.23.x → v0.24.0`，而且 D16「分開發版」的決策實際上沒有被執行。發版前要先確認順序，再核對這個標題。
2. **`README.md` 的 change 狀態。** 本檔所在目錄的 `README.md` 仍是 `status: implementing`；Build 交付後是否轉 `verifying` 由 orchestrator 決定。
3. **AC-01 的措辭。** S1 提出的問題仍在：dark 的 `--radius` 是由 `:root` 繼承而來，`index.css` 的 `.dark` 區塊原始碼裡沒有這一行。驗證者若把 AC-01 讀成「`.dark` 區塊必須逐字含有這一行」，要回 Proposal 釐清。
4. **AC-38 的兩處落差**（見 S8）：訂單頁是依元件清單重組的，不是原型的原始碼；「開啟的 `Select`」是原生控制項、截不到，以 `Combobox` 代替。是否接受由閘門 B 決定。

## 下一步

1. Orchestrator 決定版本號與發版順序（「需要決定的事」第 1 點），必要時修正 `MIGRATION.md` 的標題。
2. Push 分支、開 MR，讓 pipeline 跑過（AC-36）。
3. 獨立驗證者：寫 AC 的驗收測試；在被驗證的 commit 上重跑 `04-verify/evidence/` 的兩支腳本；依 Plan 的 readiness check 做定向突變。
4. 閘門 B：Wilson 看 `04-verify/evidence/index.html`（要看的重點列在該目錄 `README.md` 的「需要人工目視的部分」）。
5. Release 階段另行授權，屆時寫 `05-release.md`。

## Round 01 修正（F-1、F-2）

2026-12-04。依 `04-verify/round-01-fix.md` 的裁決 FIX，只修 F-1、F-2 與一處註解；沒有動 AC、Proposal、產品的執行期行為，也沒有處理觀察項 O-1 到 O-8 與 `DataTable` 欄位選單透明的既有 bug。在主工作樹、分支 `feat/default-theme-soot` 上作業，起點 `1a88637`，未 push，一個本機 commit（本節所在的 commit）。

### 開工前 baseline（`1a88637`）

`pnpm lint`、`pnpm typecheck`、`pnpm format:check` 通過；`pnpm test` 101 個檔 1491 個測試；`keyboard-browser`＋`style-browser` 13 個檔 122 個測試。沒有既有失敗。

### F-1 區域性覆寫 `--radius` 的敘述

實際行為（驗證者量到、本輪以常駐測試重現）：`rounded-lg`／`rounded-md`／`rounded-sm` 三個 utility 的值都在 `:root` 解析後繼承，子元素上覆寫 `--radius` 對三者都無效；`violet.css` 的 `.dark { --radius: 0.5rem }` 只影響「`dark` class 掛在 `<html>` 以下、而且 consumer 自己在該區域直接寫 `var(--radius)`」的情況。

| 檔案                               | 位置                          | 改成                                                                                                                                        |
| ---------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `DESIGN.md`                        | Radius 一點的最後一句         | 三個 step 都在 `:root` 解析；巢狀覆寫對三者無效，只有直接讀 `var(--radius)` 的 CSS 看得到；要換圓角設在 `:root`（`<html>`）                 |
| `MIGRATION.md`                     | 「切回之前的外觀」第三點      | `.dark` 那一行不會動三個 utility；覆寫寫在 `violet.css` 之後的 `:root` 即可；只有巢狀 `.dark` 加直接 `var(--radius)` 才需要一併覆寫 `.dark` |
| `MIGRATION.md`                     | 「升版後建議檢查」第三點      | 子元素覆寫對三個 class 都無效；要換圓角設在 `:root`                                                                                         |
| `src/stories/docs/ThemeSystem.mdx` | `violet.css` 一節的第二個限制 | 同 `MIGRATION.md` 第一處                                                                                                                    |
| `src/stories/docs/ThemeSystem.mdx` | 預設值表之後的圓角說明        | 同 `DESIGN.md`                                                                                                                              |
| `src/styles/themes/violet.css`     | 檔頭註解                      | 同 `MIGRATION.md` 第一處（只改註解，變數值未動）                                                                                            |
| `src/theme/radius.style.test.tsx`  | 檔頭註解                      | 三個 utility 都不會變，並指向新增的測試                                                                                                     |
| `llms-full.txt`                    | 內嵌的 `DESIGN.md`（生成檔）  | `pnpm build` 重新生成，沒有手改；`llms.txt` 無差異                                                                                          |

以 `grep` 重新搜尋過 repository（排除 `changes/`、`node_modules`、`dist`）：沒有第八處。`README.md`、`ARCHITECTURE.md`、changeset、`scripts/generate-llms.mjs`、`site/index.html` 都沒有這個說法。本檔 S1 提醒與 S4 偏差表裡的兩句舊敘述保留作紀錄，各加了一句更正。

原本文件建議「`:root` 與 `.dark` 都覆寫」，新文字改為「寫在 `violet.css` 之後的 `:root` 即可」：`dark` class 在 `<html>` 時兩個選擇器權重相同，後面的 `:root` 覆寫在兩種模式都勝出（驗證者的探測與本輪新增的測試都量到 16px）。

**回歸保護（`style-browser`，共 4 條新測試，122 → 126）：**

- `src/theme/radius.style.test.tsx` 的 `a nested --radius override`（2 條，`:root` 為 `0.125rem` 與 `0.5rem`）：父元素設 `--radius: 20px`，先確認覆寫真的生效（父元素的 `--radius` 讀到 `20px`、直接寫 `var(--radius)` 的子元素是 20px），再斷言 `rounded-lg`／`md`／`sm` 仍是 `:root` 的 2／2／2 與 8／6／4。
- `src/theme/violet-theme.style.test.tsx` 的 ``violet.css `.dark { --radius }` with a consumer override on :root``（2 條，真正載入 `violet.css`，其後加 `:root { --radius: 1rem }`）：`dark` 在 `<html>` 時 `rounded-lg` 是 16px；`dark` 在巢狀元素時該元素的 `--radius` 讀到 `0.5rem`，但 `rounded-lg`／`md`／`sm` 是 16／14／12px，只有直接寫 `var(--radius)` 的是 8px。

**定向突變**（把文件原本宣稱的行為當真）：在 `src/styles/index.css` 檔尾加 `.rounded-lg { border-radius: var(--radius); }`，讓 `rounded-lg` 跟著最近的 `--radius` 走。`style-browser` 3 條轉紅：兩條巢狀覆寫（`expected { lg: 20, md: 2, sm: 2 } to deeply equal { lg: 2, md: 2, sm: 2 }`、`{ lg: 20, md: 6, sm: 4 }` 對 `{ lg: 8, md: 6, sm: 4 }`）與巢狀 `.dark` 那一條（`expected '8px' to be '16px'`）。第四條（`dark` 在 `<html>`）在這個突變下不會紅，它守的是「`:root` 覆寫在 dark 模式仍生效」那一句。突變已 `git checkout` 還原。

### F-2 `13-charts` 的長條圖

- 原因與驗證者的判斷一致：長條的 `height: N%` 對到一個沒有確定高度的父層。
- `harness/pages.jsx` 的 `Charts()`：外層拿掉 `items-end`，每一欄改 `h-full`，長條外多包一層 `flex min-h-0 w-full flex-1 items-end` 的軌道（高度＝該欄減去標籤，是確定值），長條的百分比對軌道解析。沒有用驗證者建議的 `h-full justify-end` 直接放在欄上：那樣百分比是對整欄（含標籤）計算，結果也畫得出來，但 100% 的長條會把標籤擠出卡片。
- **自我檢查**：`capture.mjs` 的 shot 多一個選用的 `check(page)`，在截圖之前執行，回傳問題字串就中止。`13-charts` 的 check 要求 `[data-ev-chart]` 恰好 5 個、每個的寬高都 ≥ 24px、背景不是透明。把 `pages.jsx` 暫時還原成 HEAD 的版本跑 `--only default --page charts`，流程以 `default/light/13-charts: chart bar(s) not painted: chart-1 153.1875×0px …` 中止，沒有寫出截圖。
- 重跑（`pnpm build` 之後；基準為 npm 的 `@arkite-ui/core@0.23.1` tarball，shasum 前 12 碼 `eb74cdc382fb`，與驗證者的相同）：

  **PASS — 2582 elements in 58 shots; 14 allowed, 0 not allowed, 0 unpaired; control 15333 differences**

  AC-39 的結論不變（不允許的差異 0、無法配對 0、允許的 14 筆）。元素數由 2572 變 2582、對照組由 15283 變 15333，都來自新增的 5 個軌道 `div` × 2 模式（`13-charts` 每個模式 49 → 54 個元素；對照組每個軌道多 5 筆：四邊 `border-color` 與 `outline-color`）。驗證者預期元素數不變，是以「不新增元素」的修法為前提。

- 產物：6 張 `13-charts` 截圖更新，其餘 168 張與 `index.html` 重跑後位元組相同；`computed-style-diff.md` 更新。
- 以驗證者的 `ac40-storybook.mjs --bars` 在新截圖上數像素：`default/light` 的長條區除了卡片底色還有 `126,141,53`（23,562 px）、`182,107,32`（18,392 px）等長條色；`baseline/light` 是 `245,159,10`、`106,76,255`；`default/dark` 是 `175,192,89`、`202,117,43`。
- `computed-style-diff.md` 的 commit 欄是 `1a88637 + uncommitted changes`：擷取是在本輪修正尚未提交的工作樹上做的（修正與證據在同一個 commit）。套件內容與本 commit 相同。下一輪驗證者重跑後會是乾淨的 hash。

**`Avatar` 的 `StatusDot` 被裁切：沒有修，是元件本身的既有行為。** `src/components/avatar/Avatar.tsx` 的根元素帶 `overflow-hidden` 與 `rounded-full`，`StatusDot` 渲染在這個根元素裡面，所以被圓形裁掉；harness 的容器沒有任何 `overflow` 設定。`git diff v0.23.1 HEAD -- src/components/avatar src/components/status-dot` 為空，0.23.1 即如此。依指示不動元件，建議另開 issue。

### `presets.ts` 的註解

`src/theme/presets.ts` 的 `violetTheme` 註解由「The default theme through v0.23」改為「The default theme before soot」，不寫死版本號（H-2 的發版順序尚未裁決）。`MIGRATION.md` 的標題沒有動。

### 收尾檢查

| 指令                                                                 | 結果                                                        |
| -------------------------------------------------------------------- | ----------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                        |
| `pnpm typecheck`                                                     | 通過                                                        |
| `pnpm test`                                                          | 通過：101 個檔、1491 個測試                                 |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：13 個檔、126 個測試（多 4 條）                        |
| `pnpm build` 後 `git status`                                         | 生成檔只有 `llms-full.txt` 的那一段變動，已隨本 commit 提交 |
| `pnpm verify:treeshake`                                              | PASS；門檻未調                                              |
| `pnpm format:check`                                                  | 通過                                                        |
| `check-changes changes/`                                             | 錯誤 0                                                      |
| `npm pack --dry-run`                                                 | 399 個檔；`changes/` 下 0 個                                |

### 收斂比對（本輪）

| 項目                          | 狀態     | 依據                                                                  |
| ----------------------------- | -------- | --------------------------------------------------------------------- |
| F-1 七處文字、`llms-full.txt` | 已實作   | 上表；4 條新測試；突變轉紅                                            |
| F-2 長條圖、重跑、自我檢查    | 已實作   | 6 張截圖；`computed-style-diff.md` PASS；`capture.mjs` 的 `check`     |
| AC-38                         | 部分實作 | F-2 已解；H-3 的兩處落差（`Select`、訂單頁）仍待閘門 B 裁決，本輪未動 |
| AC-39                         | 已實作   | 不允許 0、無法配對 0                                                  |
| `presets.ts` 註解             | 已實作   |                                                                       |

### 本輪沒有驗證的事項

1. MR pipeline（未 push）、React 19 矩陣、Firefox／Safari：同前。
2. `pnpm size`、`pnpm smoke:next` 本輪沒有重跑。產品程式碼的變動只有兩處註解（`violet.css` 檔頭、`presets.ts`）。`pnpm build-storybook` 重跑成功（確認改過的 `ThemeSystem.mdx` 可編譯），沒有開頁面目視。
3. `04-verify/acceptance/` 的驗收測試本輪沒有重跑（屬驗證者）；只用了其中的 `ac40-storybook.mjs --bars` 數像素。

### 下一步

驗證者 round 02：依 `round-01-fix.md`「解除 FIX 的條件」重驗 F-1、F-2、`pnpm build` 後生成檔無差異、`format:check`、AC-39。
