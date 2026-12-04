# 03 Build：預設主題改為「松煙」

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `feat/default-theme-soot`（自 `main` `4868a7c`；規格 commit `3ed7a17`）
- 工作樹：repository 主工作樹，沒有另開 worktree（本階段只有一位開發者，切片依序進行）
- 未 push；每個切片一個本機 commit

## 進度

| 切片 | 狀態   | Commit                     | 備註                                                                   |
| ---- | ------ | -------------------------- | ---------------------------------------------------------------------- |
| S0   | 完成   | 見 `git log`（本檔第一筆） | `style-browser` 可行，未動用 Design 9.2 的退路                         |
| S1   | 未開始 | —                          |                                                                        |
| S2   | 未開始 | —                          | 開工前先讀下方「給後續切片的提醒」第 1 點                              |
| S3   | 未開始 | —                          | `src/styles/style-browser.style.test.tsx` 的第三條斷言要隨預設陰影翻轉 |
| S4   | 未開始 | —                          |                                                                        |
| S5   | 未開始 | —                          |                                                                        |
| S6   | 未開始 | —                          | 前置：rebase 到含 MR !20 的 `main`                                     |
| S7   | 未開始 | —                          |                                                                        |
| S8   | 未開始 | —                          | S1 到 S3 完成後先出第一版截圖給 Wilson（Proposal Q1 的目視檢查點）     |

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
- `src/styles/style-browser.style.test.tsx`：三條管線斷言，全部通過。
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

## 給後續切片的提醒

1. **S2 的 AC-07 測試不能照 Design 9.2 的字面寫。** Design 寫「取任意 r，設在元素的 `--radius` 上，讀三個 utility 的 computed 值」。`--radius-md`、`--radius-sm` 宣告在 `:root`，`var(--radius)` 在 `:root` 就被解析，子孫繼承到的是解析後的值；在子元素上覆寫 `--radius` 不會改變 `rounded-md`。要設在 `document.documentElement` 上（`src/styles/style-browser.style.test.tsx` 第二條就是這樣做）。這是測試寫法的修正，不影響契約；但它也說明了一個 consumer 會遇到的事實——區域性覆寫 `--radius` 只對 `rounded-lg` 有效——S6 寫文件時值得帶一句，是否寫由 S6 決定。
2. `*.style.test.tsx` 只在 `style-browser` 跑，`pnpm test` 不會跑到。收尾要另外下 `pnpm vitest run --project style-browser`。
