# 00 Proposal：每元件 ESM 拆檔

revision: 3

- 來源：GitHub issue `foson-co/arkite-ui#4`（consumer：mutant-go Play，Vite 6 + Rollup）
- 套件：`@arkite-ui/core` 0.23.1
- 分級：Full path（shared package 發佈結構變更，影響所有 consumer、Next RSC、CJS、型別輸出，需 release 與 consumer adoption）

## 1. 需求理解

### 使用情境

玩家端這類有首頁載入預算的 app（PWA、行動網路），首頁只用得到 `Button` 之類的輕量元件，通知鈴鐺、語言選單等用到 Popover／DropdownMenu 的功能放在 `React.lazy()` 的 route 裡。Consumer 期望：

1. 首頁 chunk 只含首頁真的用到的元件。
2. Lazy route 用到的 Radix／floating-ui 跟著那個 route 的 chunk 走，不進首頁。

### 為什麼有價值

- `@arkite-ui/core` 裝在 Ark 艦隊 11 個前端上。只要有首頁預算的 consumer 都會遇到同一個問題。
- 現況逼 consumer 二選一：避開元件庫的元件，或自己重做一份。mutant-go 已經為了省 7,253 bytes 用 `Select` 自己做語言選單，這正是元件庫要消除的重複實作。
- 修在 producer 一次，所有 consumer 不改 import 就受益。

### 期望結果

Consumer 維持 `import { X } from '@arkite-ui/core'` 不變，升版後 bundler 就能丟掉沒用到的元件，並把 lazy route 才用到的元件與其 Radix 相依放進 lazy chunk。

## 2. 現況與落差

### 2.1 現在有什麼

| 項目          | 現況                                                                                                                    | 位置                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Build         | tsup 兩組 config。元件組 entry 只有 `index`、`motion`，格式 ESM + CJS，帶 `"use client"` banner                         | `tsup.config.ts`                                                  |
| ESM 產物      | `dist/index.js` 單檔 409,833 bytes，加一個與 `motion.js` 共用的 `chunk-*.js`（22,436 bytes：cn、locale、toast、drawer） | `dist/`                                                           |
| `exports`     | 8 個 key：`.`、`./styles.css`、`./motion`、`./eslint-config`、`./prettier-config`、`./tailwind`、`./theme`、`./tokens`  | `package.json`                                                    |
| `sideEffects` | 已經是 `["*.css"]`，也就是 JS 早就宣告為無副作用                                                                        | `package.json`                                                    |
| 尺寸閘門      | size-limit：`dist/index.js` 上限 300 kB（實測 59.25 kB brotli）、`dist/motion.js` 上限 10 kB                            | `package.json` 的 `size-limit`、`.gitlab-ci.yml` 的 `size` job    |
| RSC 驗證      | Next 15 + React 19 fixture，build 後以 Chromium 實測                                                                    | `smoke/next`、`scripts/smoke-next-e2e.mjs`、CI job `smoke:next`   |
| 型別驗證      | 以 `pnpm pack` 的 tarball 裝進兩個不同 React major 的 app 做 typecheck，僅 main                                         | `scripts/verify-types-mixed-major.sh`、CI job `types:mixed-major` |
| API surface   | 走訪 `src/index.ts` 的 export，比對 `api-report.txt`                                                                    | `src/api-surface.test.ts`                                         |
| AI 文件       | `llms.txt`／`llms-full.txt` 由 generator 從 `DESIGN.md`、`api-report.txt`、`registry.json` 產生                         | `scripts/generate-llms.mjs`                                       |
| 文件上的宣稱  | 「Tree-shakeable: Each component is independently importable via barrel exports」                                       | `ARCHITECTURE.md` 的 Build & Bundle 段                            |

### 2.2 實測證據

量測方式：Vite 7.3.1（Rollup 4.59）production build，套件以真實 `node_modules/@arkite-ui/core` 目錄安裝（含原本的 `package.json`），`react`、`react-dom`、`react/jsx-runtime` 設為 external，量 gzip level 9 的 chunk 大小。可拋棄的 spike，產物不進 repo。

| 情境                                             | 現行 0.23.1 dist | 拆檔後（`sideEffects` 維持 `["*.css"]`） |
| ------------------------------------------------ | ---------------- | ---------------------------------------- |
| 只 import `Button`：entry chunk                  | 91,854           | 11,207                                   |
| `Button` + lazy route：entry chunk               | 93,008           | 11,824                                   |
| `Button` + lazy route：lazy chunk                | 241              | 32,767                                   |
| `export *` 整個元件庫（所有 peer external）      | 83,634           | 86,686                                   |
| `export *` from `./motion`（所有 peer external） | 19,383           | 19,448                                   |

Orchestrator 先前的 spike（React 一起打包，基準 45,329）得到同樣結論：只 import `Button` 從 138,599 降到 56,634。

現行 dist 只 import `Button` 時，entry chunk 內含 `@arkite-ui/core` 全部 321 KB 原始碼，以及 `zustand`、`lucide-react`、全部 `@radix-ui/*` 與 `@floating-ui/*`。拆檔後只剩 `@arkite-ui/core` 8.5 KB、`clsx`、`tailwind-merge`。

### 2.3 落差與 naive 假設會踩的坑

1. **Issue 的診斷比實況輕。** Issue 說「lazy route 的 Radix 留在首頁」。實測是現行 ESM 在 Rollup 下完全沒有 tree-shaking：只 import `Button` 就帶進整個元件庫。原因是單一模組內有大量頂層 `forwardRef(...)`、`createContext(...)` 呼叫與 152 個頂層 `X.displayName = ...` 指派，Rollup 無法證明它們可刪。

2. **`sideEffects` 不需要改。** Issue 第 2 點與先前 spike 的「加上 `sideEffects: false` 才生效」都指向要改這個欄位。實情：
   - 現行值 `["*.css"]` 已經把所有 JS 宣告為無副作用。
   - 把拆檔後的 dist 配上**原封不動**的 `package.json` 安裝，只 import `Button` 就是 11,207 bytes。
   - 先前 spike 需要另外加，是因為 fixture 用 alias 指到沒有 `package.json` 的目錄，bundler 讀不到宣告。
   - 反向對照：拆檔後若拿掉 `sideEffects`，entry 回到 143,384 bytes（含 React），拆檔完全失效。所以這個欄位是**必要但已具備**的條件，現在缺的只有「可被丟棄的模組邊界」。

3. **`sideEffects` 是模組層級的開關，不是語句層級。** 它只能讓 bundler 丟掉「整個沒被用到的模組」。現行所有元件在同一個模組，所以宣告了也沒用。這也是 consumer 端自己加 `sideEffects: false` 只差 0 到 270 bytes 的原因。

4. **原始碼確實沒有可觀察的模組層級副作用。** 掃過 `src/`（排除測試與 stories）：
   - 沒有頂層的 `document`／`window`／`navigator`／`localStorage` 存取，沒有 polyfill，沒有 JS 內的 CSS import，沒有頂層註冊呼叫。
   - 頂層只有純初始化：`createContext`（locale、tabs、sidebar、form、card、description-list、filter-bar）、zustand `create`（`src/components/toast/toast-store.ts` 的 `useToastStore`）、`let toastConfig`（`toast-api.ts`）、`new Set()`（`src/utils/deprecate.ts`）、`forwardRef` 與 `displayName` 指派。
   - 這些是「有狀態的單例」，問題是 identity（同一份 store 不能被複製兩份），不是副作用。丟掉沒人引用的模組不會改變任何可觀察行為。

5. **只拆元件目錄還不夠，`dist/index.js` 不會自動變成純 re-export。** 以 `src/index.ts` + `src/components/*/index.ts` 當 entry 時，`dist/index.js` 26 KB 裡有 19.8 KB 是 `src/theme/*` 的實作（因為只有 `src/index.ts` 引用它）。必須把 `src/theme/index.ts`、`src/locale/index.ts`、`src/utils/cn.ts` 也列為 entry，`dist/index.js` 才是純 re-export。已實測加入後 `dist/index.js` 不含任何實作。

6. **拆檔後現行 size-limit 兩條預算同時失去意義。** `dist/index.js` 與 `dist/motion.js` 都會變成只有 re-export 的薄殼（`motion.js` 約 415 bytes），原本的 300 kB／10 kB 上限永遠不會被觸發。

7. **CJS 現在就有 store identity 分裂，與本 change 無關但會被誤認為回歸。** `dist/motion.cjs` 第 670 行自己建了一份 `useToastStore`，與 `dist/index.cjs` 的那份不是同一個。ESM 靠共用 chunk 沒有這個問題。這證明「多個 CJS entry 會複製單例」是真實風險，也是不該為 CJS 做每元件 entry 的理由。本 change 不修，列為後續追蹤。

8. **Issue 提到的 Modal、Tabs 並不依賴 Radix。** 原始碼中引用 optional peer 的只有 `Popover`、`Tooltip`、`DropdownMenu`、`Combobox`（popover）、`CommandPalette`（cmdk）、`VirtualList`（react-virtual）、toast store（zustand）、`motion/*`（framer-motion）。Issue 量到的「Popover 連帶 Modal、Tabs 約 16 KB」是單一模組造成的連坐，不是真的相依。

9. **optional peer 目前在 ESM 下實質上是必裝的。** `dist/index.js` 頂層就 import 三個 Radix 套件、cmdk、react-virtual。拆檔後 bundler 不會載入沒用到的 chunk，但 plain Node ESM 仍會全部載入。本 change 不承諾「optional peer 真正可選」，見 non-goals。

## 3. 範圍決策（閘門 A）

### 3.1 決策表

| #   | 決策點                         | 建議                                                                                                                                                | 理由                                                                                                                                                                                                                                                                 |
| --- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | 是否新增元件子路徑 export      | **本次不加**（待決策）                                                                                                                              | 拆檔後 `.` 已能 tree-shake 並依 route 拆 chunk（實測）。80 個以上子路徑會擴大 public API 與 semver 承諾；CJS 側每個子路徑都會複製 toast store 與 context（現況第 7 點已有實例）。真有需要再另開 change                                                               |
| D2  | ESM 拆檔方式                   | tsup 多 entry + esbuild splitting                                                                                                                   | 不換工具；實測 `index.d.ts`、`index.d.cts`、`motion.d.ts`、`motion.d.cts`、`index.cjs` 與現行位元組相同；全量 build 約 5 秒                                                                                                                                          |
| D3  | CJS 產物                       | 維持現行單檔 bundle，不拆                                                                                                                           | esbuild 的 CJS 沒有 splitting；多 entry CJS 會複製單例。CJS consumer 主要是測試環境，沒有載入預算問題                                                                                                                                                                |
| D4  | `sideEffects` 欄位             | 維持 `["*.css"]`，不改                                                                                                                              | 現況第 2、4 點：已正確，且原始碼沒有需要列為例外的 JS 檔                                                                                                                                                                                                             |
| D5  | CI 閘門涵蓋範圍                | Button-only、Button + lazy route，**加上全部 runtime export 的 optional peer 隔離矩陣**（待決策）                                                   | 矩陣用一次多 entry build 完成，實測約 1 秒。只測 Button 抓不到「某個共用 util 不小心 import 了 Radix」這類回歸                                                                                                                                                       |
| D6  | 尺寸門檻                       | Button-only entry ≤ 15,000；Button + lazy 的 entry ≤ 16,000；整庫 ≤ 77,000；motion ≤ 16,600（皆為 gzip bytes；revision 2 修訂）                     | Button-only 與 lazy 依實測 11,207／11,824 留約 35% 餘裕；整庫與 motion 依 AC 定義量法的實測 66,188／13,466 留約 15% 到 23%（revision 1 的 100,000／24,000 是以 lib mode 量到的 86,686／19,448 校準，量法與 AC 不同，見修訂紀錄）。整庫上限比現行形同虛設的 300 kB 緊 |
| D7  | changeset 類型                 | **minor**（0.24.0，待決策）                                                                                                                         | Public API 不變，但發佈佈局改變是 consumer 可見的。0.x 的 `^0.23.x` 不會自動吃到 0.24.0，艦隊可逐一採用並保留退路                                                                                                                                                    |
| D8  | 閘門用的 bundler               | Vite（Rollup），明確列為 devDependency                                                                                                              | 與回報者相同工具鏈。Vite 目前只是 Storybook／Vitest 的間接相依，閘門不該依賴 hoisting。webpack 側由既有 `smoke:next` 把關能否 build 與 hydrate，不另做尺寸斷言                                                                                                       |
| D9  | `dist/` 內部佈局是否為公開契約 | 不是。`dist/components/**`、`dist/chunk-*.js` 不進 `exports`，檔名可隨版本變動                                                                      | chunk 檔名是內容雜湊，每版都會變。Node 與 bundler 會以 `ERR_PACKAGE_PATH_NOT_EXPORTED` 擋掉 deep import                                                                                                                                                              |
| D10 | 閘門執行時機                   | 每個 MR 與 main（待決策）                                                                                                                           | 不需從 registry 安裝，成本是一次 build 加一次 pack。發佈佈局回歸若只在 main 才抓到，代價是已合併                                                                                                                                                                     |
| D11 | 文件範圍                       | `DESIGN.md` 新增 import 與載入預算段落；generator 把同一段放進 `llms.txt`；`ARCHITECTURE.md`、`CONTRIBUTING.md`、`README.md` 的 300 KB 說法一併更正 | `llms.txt` 是生成檔，不能手改。`ARCHITECTURE.md` 現在的 tree-shakeable 宣稱與事實不符                                                                                                                                                                                |

### 3.2 被否決方案

| 方案                                | 否決理由                                                                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tsup `bundle: false`                | 產出的 import 沒有副檔名，plain Node ESM 會解析失敗。`./theme` 必須能在 Node 直接執行（`cli/theme.mjs` 載入 `dist/theme.js`）                                   |
| 改用 Rollup `preserveModules`       | 要換 build 工具並重建 banner、dts、CJS 三條路徑，風險遠大於收益。esbuild splitting 已達到相同的 consumer 效果                                                   |
| 只加 `/* @__PURE__ */` 標註、不拆檔 | 能讓 Rollup 刪掉沒用到的宣告，但所有元件仍在同一個模組，bundler 沒辦法把它們分到不同 chunk，lazy route 的問題不會解決。而且 152 個 `displayName` 指派還是刪不掉 |
| 只加子路徑 export、`.` 維持單檔     | Consumer 必須改寫所有 import 才受益，`.` 的使用者繼續拿到整包。同時承擔 D1 的全部成本                                                                           |
| CJS 也做每元件 entry                | 複製單例（toast store、locale context、deprecation ledger），造成 identity 分裂                                                                                 |
| 把 `sideEffects` 改成 `false`       | 會把 `./styles.css` 也宣告為無副作用，`import '@arkite-ui/core/styles.css'` 可能被 bundler 丟掉                                                                 |

### 3.3 Non-goals

- 不新增、不移除、不改名任何 public export，不改任何元件的 props 或行為。
- 不新增元件子路徑 export（D1 若改判則修訂本文件）。
- 不改 `peerDependencies`、`peerDependenciesMeta`，不承諾 optional peer 在 plain Node ESM 下真正可選。
- ~~不修 CJS 的 `index.cjs`／`motion.cjs` toast store 重複~~（revision 3 改判：納入本 change，見 4.7 節）。
- 不改 `dependencies`（`clsx`、`tailwind-merge`）。`tailwind-merge` 占 Button-only bundle 的大宗，另案評估。
- 不做 webpack／esbuild／Parcel 的尺寸斷言。
- 不在本次 Build 執行 release、GitHub mirror、starter 金絲雀與 consumer 升版。

## 4. 驗收條件

### 共用定義

- **候選 tarball**：在被驗證的 commit 上執行 `pnpm build` 後 `pnpm pack` 產生的 `.tgz`。
- **閘門 fixture**：把候選 tarball 解開成 `node_modules/@arkite-ui/core` 的最小 app，用 Vite production build（預設 minify）。除非另述，`react`、`react-dom`、`react-dom/client`、`react/jsx-runtime` 設為 external，其餘相依都打包進去。
- **chunk 的模組集合**：Rollup 回報該 chunk 內 rendered length 大於 0 的模組 id。
- **entry 靜態閉包**：entry chunk 加上它經由靜態 import 可達的所有 chunk，不含只能經由 dynamic import 到達的 chunk。
- **禁止套件**：模組 id 位於 `node_modules` 下的 `@radix-ui/*`、`@floating-ui/*`、`cmdk`、`@tanstack/*`、`framer-motion`、`zustand`。
- **optional peer 集合**：`@radix-ui/react-popover`、`@radix-ui/react-dropdown-menu`、`@radix-ui/react-tooltip`、`cmdk`、`@tanstack/react-virtual`。
- **大小**：chunk 程式碼以 gzip level 9 壓縮後的 byte 數。
- **runtime export**：`api-report.txt` 中以 `value` 開頭的名稱。0.23.1 共 209 個。

### 4.1 Consumer 打包行為

- **AC-01** WHEN 閘門 fixture 的 entry 只有 `import { Button } from '@arkite-ui/core'` 並渲染它 THE SYSTEM SHALL 產生一個 entry 靜態閉包，其模組集合不含任何禁止套件的模組。
- **AC-02** WHEN 同 AC-01 的情境 THE SYSTEM SHALL 使 entry 靜態閉包的大小總和不超過 15,000 bytes。
- **AC-03** WHEN 閘門 fixture 的 entry import `Button`，並以 `React.lazy(() => import('./route'))` 載入一個從 `@arkite-ui/core` import `Popover`、`PopoverTrigger`、`PopoverContent`、`DropdownMenu`、`Tooltip`、`Modal`、`Tabs` 的 route 模組 THE SYSTEM SHALL 產生一個 entry 靜態閉包，其模組集合不含任何禁止套件的模組，且大小總和不超過 16,000 bytes。
- **AC-04** WHEN 同 AC-03 的情境 THE SYSTEM SHALL 使 `@radix-ui/react-popover`、`@radix-ui/react-dropdown-menu`、`@radix-ui/react-tooltip` 三者的模組各自至少出現在一個不屬於 entry 靜態閉包的 chunk 中。（正向對照，避免 fixture 沒真的用到元件而空過。）
- **AC-05** `[property]` WHEN 對每一個 runtime export `N` 各建立一個只含 `export { N } from '@arkite-ui/core'` 的 entry 並打包 THE SYSTEM SHALL 使「`N` 的 entry 靜態閉包含有 optional peer `P` 的模組」成立，若且唯若 `N` 列在 repo 內提交的隔離快照中 `P` 的名單。初始名單見 `01-design.md` 第 6 節。此條以窮舉全部 runtime export 驗證。
- **AC-06** WHEN 閘門 fixture 的 entry 是 `export * from '@arkite-ui/core'`，且 `clsx`、`tailwind-merge` 以外的所有相依都設為 external THE SYSTEM SHALL 使全部輸出 chunk 的大小總和不超過 77,000 bytes。
- **AC-07** WHEN 閘門 fixture 的 entry 是 `export * from '@arkite-ui/core/motion'`，且 `clsx`、`tailwind-merge` 以外的所有相依都設為 external THE SYSTEM SHALL 使全部輸出 chunk 的大小總和不超過 16,600 bytes。
- **AC-08** IF 閘門以一份退化的套件執行（候選 tarball 的內容，但 `package.json` 拿掉 `sideEffects` 欄位；或 0.23.1 已發佈的 tarball）THEN THE SYSTEM SHALL 以非 0 結束碼結束，並在輸出指出違反的是 AC-01 的情境。

### 4.2 發佈產物契約

- **AC-09** WHEN 檢視候選 tarball 的 `package.json` THE SYSTEM SHALL 使 `exports` 的 key 集合恰為 `.`、`./styles.css`、`./motion`、`./eslint-config`、`./prettier-config`、`./tailwind`、`./theme`、`./tokens`，每個 key 的 condition 結構與 0.23.1 相同，且 `sideEffects` 等於 `["*.css"]`。
- **AC-10** `[property]` WHEN 檢視候選 tarball THE SYSTEM SHALL 使 `main`、`module`、`types`、`bin`、`exports` 指到的每一個路徑都存在於 tarball，且 `dist/` 下每一個 `.js`、`.cjs` 檔內的每一個相對路徑 import／require 都能解析到 tarball 內的檔案。
- **AC-11** `[property]` WHEN 檢視候選 tarball THE SYSTEM SHALL 使從 `dist/index.js` 或 `dist/motion.js` 經由相對 import 可達的每一個 `.js` 檔，第一個語句都是 `"use client"` directive；且 `dist/tokens.js`、`dist/theme.js`、`dist/tailwind-preset.js` 以及它們經由相對 import 可達的每一個檔案都不含 `"use client"` directive。
- **AC-12** WHEN 解析候選 tarball 的 `dist/index.js` THE SYSTEM SHALL 使其頂層語句除了 `"use client"` directive 之外只有 import 與 export 宣告，不含任何函式、變數或類別宣告。
- **AC-13** IF 在已安裝候選 tarball 的 Node 行程中 import 或 require 未列在 `exports` 的路徑（例如 `@arkite-ui/core/components/button`、`@arkite-ui/core/dist/components/button/index.js`）THEN THE SYSTEM SHALL 拋出 code 為 `ERR_PACKAGE_PATH_NOT_EXPORTED` 的錯誤。

### 4.3 不得改變的行為

- **AC-14** WHEN 執行 `pnpm vitest run src/api-surface.test.ts` THE SYSTEM SHALL 通過，且 `api-report.txt` 相對於 `main` 的 diff 為空。
- **AC-15** WHEN 在已安裝候選 tarball 與全部 peer 的 Node 行程中分別執行 `import('@arkite-ui/core')` 與 `require('@arkite-ui/core')` THE SYSTEM SHALL 兩者都成功，且兩者的 export 名稱集合彼此相等，並等於 runtime export 集合。
- **AC-16** WHEN 在同 AC-15 的環境 `require` `.`、`./motion`、`./tailwind`、`./theme`、`./tokens` THE SYSTEM SHALL 全部成功，且 `require('@arkite-ui/core')` 從本套件載入的 `.cjs` 檔恰為 `dist/index.cjs` 加上 `dist/shared/` 下的共用狀態檔，不含 `dist/motion.cjs`，也不含任何 chunk。（revision 3 修訂：原為「恰為 1 個」；共用狀態檔是 AC-30 的修法所需。）
- **AC-17** WHEN 以 ESM 載入 `@arkite-ui/core/motion` 的 `AnimatedToastContainer` 並渲染，接著呼叫 ESM 載入的 `@arkite-ui/core` 的 `toast.success('X')` THE SYSTEM SHALL 在該 container 內顯示文字 `X`；且以 `LocaleProvider`（from `.`）包住時，`./motion` 的元件使用該 locale 的字串。（`.` 與 `./motion` 共用同一份 toast store 與 locale context。）
- **AC-18** WHEN 檢視候選 tarball THE SYSTEM SHALL 含有 `dist/index.d.ts`、`dist/index.d.cts`、`dist/motion.d.ts`、`dist/motion.d.cts`、`dist/tokens.d.ts`、`dist/tokens.d.cts`、`dist/theme.d.ts`、`dist/theme.d.cts`、`dist/tailwind-preset.d.ts`、`dist/tailwind-preset.d.cts`；且 `scripts/verify-types-mixed-major.sh` 通過；且一個從 `@arkite-ui/core` import `Button` 與 `type ButtonProps` 的 consumer 檔案在 `moduleResolution` 為 `bundler` 與 `node16` 兩種設定下 `tsc --noEmit` 都通過。
- **AC-19** WHEN 執行 `pnpm smoke:next` THE SYSTEM SHALL 通過既有四項檢查：Server Component 直接取用 `@arkite-ui/core/tokens` 的值、hydration 後 modal 可開關、toast 觸發且 zh-TW locale 生效、瀏覽器 console 零 error。
- **AC-20** WHEN 在無法解析 `react` 的 Node 環境執行 `import('@arkite-ui/core/theme')` THE SYSTEM SHALL 成功並提供 `createTheme`、`themeToCSS`、`parseThemeFile`、`themeFileToCSS`；且 `src/cli/theme.test.ts` 通過。
- **AC-21** WHEN MR pipeline 執行 THE SYSTEM SHALL 使既有 job `lint`、`typecheck`、`test`、`format`、`audit`、`keyboard:browser`、`smoke:next`、`typecheck:react19`、`test:react19`、`frontend-compliance`、`changeset:check`、`build`、`publish:npmjs:dryrun` 全部通過，且沒有任何既有 job 被移除或改成 `allow_failure`。

### 4.4 CI 閘門

- **AC-22** WHEN 非 tag 的 MR pipeline 或 main pipeline 執行 THE SYSTEM SHALL 執行一個 tree-shaking 閘門 job，以候選 tarball 驗證 AC-01 到 AC-07、AC-09 到 AC-13，任一條不成立就讓 pipeline 失敗（不得 `allow_failure`），並在 job log 印出每個情境的實測 bytes 與上限。
- **AC-23** WHEN 執行 `pnpm size` THE SYSTEM SHALL 不再以 `dist/index.js` 與 `dist/motion.js` 單檔作為預算對象，並維持 `dist/tailwind-preset.js` ≤ 10 kB、`dist/tokens.js` ≤ 5 kB、`dist/theme.js` ≤ 10 kB 三條上限。
- **AC-24** IF tree-shaking 閘門 job 的定義被檢視 THEN THE SYSTEM SHALL 顯示該 job 不宣告 `id_tokens`、不引用任何 CI secret 變數、不在 tag pipeline 執行、不執行未鎖版的 registry 安裝（只用 `pnpm install --frozen-lockfile` 裝好的相依）；且 `.gitlab-ci.yml` 的 `workflow`、`publish:gitlab`、`publish:npmjs`、`publish:npmjs:dryrun` 區塊相對於 `main` 的 diff 為空。

### 4.5 文件

- **AC-25** WHEN 閱讀 `DESIGN.md` THE SYSTEM SHALL 提供標題為 `Imports and load budget` 的段落，內容涵蓋：(a) 一律從 `@arkite-ui/core` 做具名 import；(b) 以 dynamic import 或 `React.lazy` 分 route 時，該 route 才用到的元件與其 Radix 相依會落在該 route 的 chunk；(c) consumer 的 bundler 不得覆寫本套件的 `sideEffects`，也不要 `import * as` 整個套件；(d) 不得 import `dist/` 內部路徑；(e) 哪些元件會帶入哪個 optional peer。Hard rule 第 1 條維持不變。
- **AC-26** WHEN 執行 `pnpm run generate:llms` THE SYSTEM SHALL 使 `llms.txt` 含有 `Imports and load budget` 段落，`llms-full.txt` 含有 `DESIGN.md` 的同名段落，且執行後 `llms.txt`、`llms-full.txt` 相對於已提交版本的 diff 為空。
- **AC-27** WHEN 閱讀 `ARCHITECTURE.md`、`CONTRIBUTING.md`、`README.md` THE SYSTEM SHALL 不再出現 `dist/index.js` 300 KB 預算的說法，且 `ARCHITECTURE.md` 的 Build & Bundle 段描述每元件 ESM entry、CJS 單檔與新的尺寸閘門。
- **AC-28** WHEN 檢視 `.changeset/` THE SYSTEM SHALL 含有一份對 `@arkite-ui/core` 的 minor changeset，內容說明：public API 不變、ESM 改為每元件模組、consumer 不需改 import、先前為了避開 Radix 而自製的替代元件可以移除、`dist/` 內部路徑不是 public API。

### 4.7 CJS 共用狀態（revision 3 新增，bug 類）

背景：0.23.1 的 `dist/motion.cjs` 自己打包了一份 toast store（zustand）與 `LocaleContext`，與 `dist/index.cjs` 不是同一份。以 npmjs 的 0.23.1 在 Node CJS + jsdom 重現：`require('@arkite-ui/core').toast.success('X')` 不會出現在 `require('@arkite-ui/core/motion').AnimatedToastContainer`。ESM 沒有這個問題。

- **AC-30**
  - 現行行為：以 CJS `require` 載入時，`.` 的 `toast.success('X')` 不顯示在 `./motion` 的 `AnimatedToastContainer`；`.` 的 `LocaleProvider` 對 `./motion` 的元件無效。
  - 預期行為：WHEN 以 CJS `require` 載入 `@arkite-ui/core/motion` 的 `AnimatedToastContainer` 並渲染在 `require('@arkite-ui/core').LocaleProvider`（locale 為 `zhTW`）之內，接著呼叫 `require('@arkite-ui/core').toast.success('X')` THE SYSTEM SHALL 在該 container 內顯示文字 `X`，且關閉按鈕使用 zh-TW 字串。
  - 不得改變的行為：AC-15（ESM／CJS 各 209 個 export、名稱集合相等，不得多出或少掉任何 export）、AC-17（ESM 側 identity）、AC-18（10 個宣告檔與 0.23.1 位元組相同）、AC-09（`exports` 不變）；`dist/index.cjs`、`dist/motion.cjs` 與共用狀態檔的第一個語句是 `"use client"`；`require('@arkite-ui/core/motion')` 不得載入 `dist/index.cjs`，也不得因此需要 `@radix-ui/*`、`cmdk`、`@tanstack/react-virtual` 可解析。
- **AC-31** `[property]` WHEN 檢視候選 tarball 的 CJS 產物 THE SYSTEM SHALL 使 `dist/index.cjs` 與 `dist/motion.cjs` 從共用狀態檔取用的每個名稱，在該共用狀態檔的 export 中都存在（沒有任何取用結果為 `undefined`）；且 `dist/motion.cjs` 內不含自己的 `createContext(` 或 zustand `create(` 呼叫。
- **AC-32** WHEN 閘門以 npmjs 的 0.23.1 tarball 為來源執行 CJS 共用狀態情境 THE SYSTEM SHALL 以非 0 結束並指出 AC-30（反向對照）；WHEN 以候選 tarball 執行 THE SYSTEM SHALL 通過，且該情境屬於閘門預設情境、在 CI job `treeshake` 內執行。

### 4.6 Release 階段（不在本次 Build 驗證，於 `05-release.md` 記錄）

- **AC-29** WHEN 新版本經 `release:finish` 上線後，從 npmjs 下載該版本 tarball THE SYSTEM SHALL 使該 tarball 通過 tree-shaking 閘門的全部情境（AC-01 到 AC-07），且 `arkite-admin-starter` 金絲雀全數通過。

## 5. 資安觸發標注

| 觸發點                          | 是否觸發 | 說明                                                                                                                                                                         |
| ------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 認證／token（§3）               | 無       | 純前端元件庫，不處理認證                                                                                                                                                     |
| 資源存取控制（§2.1）            | 無       | 沒有資源或租戶邊界                                                                                                                                                           |
| CI 憑證（十三）                 | **觸發** | 新增一個 CI job 並修改 `.gitlab-ci.yml`。該檔同時定義唯一的 npm 發佈通道（OIDC Trusted Publishing）。反向 AC：**AC-24**（新 job 無憑證、不上 tag pipeline、發佈區塊零 diff） |
| CSRF（十四）                    | 無       |                                                                                                                                                                              |
| 上傳／webhook（十五）           | 無       |                                                                                                                                                                              |
| AI／LLM（十六）                 | 低度相關 | `llms.txt` 會被所有 AI consumer 放大。對應 **AC-26**（生成檔與來源同步，不手改）                                                                                             |
| 供應鏈（arkite-frontend §5.23） | 相關     | 新增的 devDependency 不進 consumer。`pnpm audit --prod` 維持 0 弱點由 **AC-21** 的 `audit` job 把關；閘門不做未鎖版安裝由 **AC-24** 把關                                     |

另一個封裝邊界：內部 `dist/` 路徑不得成為可 import 的入口，由 **AC-13** 把關。

## 6. 風險與未決

### 風險

| 風險                                                                                              | 影響                                                | 緩解                                                                                              |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 某個 consumer 的 bundler 不採用或覆寫 `sideEffects`                                               | 該 consumer 拿不到改善，但行為正確                  | `DESIGN.md` 段落說明（AC-25）。整庫大小只增加約 3.6%（83,634 → 86,686）                           |
| 有 consumer 違規 deep import `dist/index.js` 以外的路徑                                           | 升版後壞掉                                          | `exports` 本來就擋住（AC-13）；changeset 明寫（AC-28）；minor 版號讓採用是刻意動作（D7）          |
| pure-data entry 將來若產生與 client chunk 內容相同的共用 chunk，檔名雜湊可能相撞，banner 互相覆蓋 | RSC 邊界錯誤                                        | AC-11 以可達性檢查每個檔案的 directive，會在 MR 抓到                                              |
| 有人在 `src/index.ts` 加了 re-export 卻沒讓它成為 entry                                           | 實作被 inline 進 `dist/index.js`，tree-shaking 退化 | AC-12（`dist/index.js` 只能有 import／export）與 AC-05 矩陣                                       |
| `dist/` 檔案數從 34 增加到 368（含 sourcemap），解壓後約 3.1 MB → 4.2 MB                          | 安裝體積略增                                        | 可接受。若要縮小可另案評估是否發佈 chunk 的 sourcemap                                             |
| 尺寸門檻在 runner 上與本機量測有微小差異                                                          | 閘門誤報                                            | 門檻留 15% 以上餘裕；以 lockfile 固定 Vite／Rollup 版本                                           |
| Next（webpack／Turbopack）對大量 `"use client"` chunk 的處理                                      | RSC build 失敗                                      | 已用拆檔後的 dist 在 Next 15.5 實跑 `next build` 與 `smoke-next-e2e`，四項全過。正式由 AC-19 把關 |

### 待閘門 A 決策

| 項目 | 問題                                                              | 建議                                                    |
| ---- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| D1   | 本次要不要加元件子路徑 export                                     | 不加。若要加，建議另開 change，並先解決 CJS identity    |
| D5   | 閘門要不要含全部 runtime export 的隔離矩陣（AC-05）               | 要。若否決，AC-05 標為 removed，ID 不回收               |
| D6   | 四個尺寸門檻的數值                                                | 15,000／16,000／77,000／16,600 gzip bytes（revision 2） |
| D7   | changeset 用 minor 還是 patch                                     | minor                                                   |
| D10  | 閘門跑在每個 MR，還是只跑 main                                    | 每個 MR                                                 |
| F1   | CJS `index.cjs`／`motion.cjs` 的 toast store 重複要不要另開 issue | revision 3 改判：不另開，併入本 change（AC-30 到 32）   |
| F2   | 是否要讓 optional peer 在 plain Node ESM 下真正可選               | 不在本次處理。先觀察是否有 consumer 需求                |

## 修訂紀錄

> **Proposal revision 1**（2026-11-30）：初版。
>
> **Proposal revision 2**（2026-11-30）：D6、AC-06、AC-07 的門檻由 100,000／24,000 收緊為 77,000／16,600 gzip bytes。原因：revision 1 的數值以 Vite lib mode（不做空白壓縮）量到的 86,686／19,448 校準，與 AC 定義的量法（最小 app、production build）不同；依 AC 量法實測為 66,188／13,466，原門檻餘裕達 51%／78%，Verify round-01 的突變 M20（整庫多 24 kB）未被擋下。決定者：Wilson（2026-11-30）。行為改變：只影響閘門門檻，不影響產物。受影響下游：Design 第 9 節門檻表、閘門腳本常數、`DESIGN.md`／`ARCHITECTURE.md`／`CONTRIBUTING.md`／`smoke/treeshake/README.md`、生成的 llms 檔；AC-06、AC-07、AC-25、AC-26 需重驗。
>
> **Proposal revision 3**（2026-11-30）：F1 改判，CJS 的 toast store／`LocaleContext` 重複納入本 change。新增 4.7 節 AC-30、AC-31、AC-32；AC-16 由「`require('.')` 恰載入 1 個 `.cjs`」修訂為「`index.cjs` 加 `dist/shared/` 共用狀態檔」；Non-goals 對應項移除。決定者：Wilson（2026-11-30，「不要另開，直接這時候一起處理」）。行為改變：CJS 產物佈局與 `index.cjs`／`motion.cjs` 內容改變（不再與 0.23.1 位元組相同）；ESM 產物不變。受影響下游：Design 第 5 節（CJS build）、Plan 新增 S7、閘門腳本、changeset；AC-15、16、18 需重驗。
