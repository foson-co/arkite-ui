# 03 Build：預設主題改為「松煙」

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `feat/default-theme-soot`
- 分支起點原為 `main` `4868a7c`；2026-12-04 rebase 到含 MR !20 的 `main`（`e35c281`）。本檔的 commit hash 都是 rebase 之後的值；S0、S1 當時記下的 `3ed7a17`（規格）、`67f4e16`（S0）已分別變成 `dfc7fac`、`f8cb3cf`
- 工作樹：S0、S1、S6、S7、S8 在 repository 主工作樹依序進行；S2 到 S5 由四位開發者各自在獨立的 git worktree 並行，再由 orchestrator 整合回本分支
- 未 push；每個切片一個本機 commit

## 進度

| 切片 | 狀態 | Commit            | 備註                                                                             |
| ---- | ---- | ----------------- | -------------------------------------------------------------------------------- |
| S0   | 完成 | `f8cb3cf`         | `style-browser` 可行，未動用 Design 9.2 的退路                                   |
| S1   | 完成 | `a5cd319`         |                                                                                  |
| S2   | 完成 | `992331f`         | 並行（worktree）                                                                 |
| S3   | 完成 | `d35c05b`         | 並行（worktree）                                                                 |
| S4   | 完成 | `bcff7a6`         | 並行（worktree）                                                                 |
| S5   | 完成 | `a9fb6fd`         | 並行（worktree）                                                                 |
| 整合 | 完成 | `d0ba175`         | orchestrator：story 的裸 `rounded`、`style-browser` 的 pre-bundle、`.gitignore`  |
| S6   | 完成 | `c2d1b48`         | 文件、公開門面、生成檔                                                           |
| S7   | 完成 | 本檔所在的 commit | `MIGRATION.md`、changeset、全閘門、收斂比對（hash 見下一個 commit 更新後的本表） |
| S8   | 進行 | —                 | 腳本與第一版證據在下一個 commit                                                  |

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

三點的後續：第 1 點，S2 的測試把 `--radius` 設在 `document.documentElement`，S6 把「子元素覆寫只影響 `rounded-lg`」寫進 `DESIGN.md`、`ThemeSystem.mdx`、`MIGRATION.md`。第 2 點，收尾指令已含 `style-browser`。第 3 點，S2、S3 的樣式測試都放在 `src/theme/` 或元件目錄，tarball 在 `src/styles/` 下只有 `index.css` 與 `themes/violet.css`（S7 以 `npm pack --dry-run` 確認）。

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

| #   | 偏差                                                                                   | 原因                                                                                                                                                                                                                  | 是否需回修上游                                          |
| --- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | AC-23 的 tarball 檢查併入 `verify:treeshake`，沒有併入 `smoke:next` 也沒有另寫獨立腳本 | Plan 給了兩個選項；`verify:treeshake` 本來就以解開的 tarball 為輸入，並凍結 `exports` 對照表，新增 key 時那裡一定要改                                                                                                 | 否（Plan 允許擇一）                                     |
| 2   | 多了一條「每個 `exports` key 可解析」的通用檢查                                        | 只把新 key 加進對照表，證明的是「`package.json` 有這一行」，不是「裝了 tarball 的專案解析得到」。Orchestrator 決定保留                                                                                                | 否                                                      |
| 3   | `violet.css` 的 `.dark` 區塊含 `--radius: 0.5rem`，而主樣式的 `.dark` 沒有 `--radius`  | Design 3.2 與 AC-22 要求兩個區塊都涵蓋 `ThemeTokens` 的每一個 key，`radius` 是其中之一。副作用：只在 `:root` 覆寫 `--radius`、又把 `dark` class 掛在 `<html>` 以下元素的 consumer，那個區域的 `rounded-lg` 會回到 8px | 否；副作用已寫進檔頭、`ThemeSystem.mdx`、`MIGRATION.md` |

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
| `pnpm changeset status --since=origin/main`                          | 見下一個 commit 的更新（要 changeset 檔已提交才會被算進去）                                                                       |

`format:check` 第一次跑是紅的，原因是 S8 的產出檔（對照頁、比對報告、原始紀錄）還沒過 Prettier；與產品程式碼無關，修正方式見 S8。

AC-40 在這裡補驗了一次：以 Playwright 開啟 build 出來的 Storybook，工具列「Theme preset」的選項是 Default、Violet、Neutral、Ocean、Forest，初始值 Default；story iframe 初始的 `--primary` 是 `24 10% 13%`，帶 `globals=theme:violet` 時是 `250 100% 65%`、`--radius` 是 `0.5rem`。這是一次性的手動檢查，沒有留下腳本。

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
