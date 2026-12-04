# 01 Design：每元件 ESM 拆檔

revision: 3
based_on_proposal_revision: 3

本文件假設閘門 A 採納 Proposal 第 3 節的建議（D1 不加子路徑、D5 含隔離矩陣、D7 minor、D10 每個 MR）。任一項改判時先修訂 Proposal，再修訂本文件。

## 1. 現行架構

```text
src/index.ts ─┐                       ┌─ dist/index.js      (ESM 單檔, 410 KB, "use client")
src/motion.ts ┴─ tsup config A ───────┼─ dist/motion.js     (ESM, "use client")
               (esm + cjs, banner)    ├─ dist/chunk-*.js    (index 與 motion 共用：cn、locale、toast、drawer)
                                      ├─ dist/index.cjs / motion.cjs   (CJS 單檔各一，各自內含共用程式)
                                      └─ dist/index.d.ts / .d.cts / motion.d.ts / .d.cts / Drawer-*.d.ts

src/tailwind-preset.ts ┐
src/tokens/index.ts    ├─ tsup config B ── dist/{tailwind-preset,tokens,theme}.{js,cjs,d.ts,d.cts}（無 banner）
src/theme/index.ts     ┘  (esm + cjs)
```

Consumer 的 bundler 解析 `@arkite-ui/core` 到 `dist/index.js`。因為所有元件在同一個模組，`sideEffects: ["*.css"]` 沒有可作用的對象：bundler 只能整個模組保留。

## 2. 目標架構

```text
config A-esm（"use client"，format esm，splitting）
  entries: src/index.ts
           src/motion.ts
           src/theme/index.ts, src/locale/index.ts, src/utils/cn.ts
           src/components/*/index.ts        (71 個目錄，含 motion)
  輸出:    dist/index.js                    純 re-export
           dist/motion.js                   純 re-export
           dist/components/<name>/index.js  每元件 entry（內部，不進 exports）
           dist/theme/index.js, dist/locale/index.js, dist/utils/cn.js   （內部）
           dist/chunk-<hash>.js             esbuild 產生的共用 chunk

config A-cjs（"use client"，format cjs，不拆）
  entries: index, motion
  輸出:    dist/index.cjs, dist/motion.cjs, dist/shared/*.cjs（revision 3，見 5.4；不再與 0.23.1 位元組相同）

config B（無 banner，esm + cjs）— 不變
  輸出:    dist/{tailwind-preset,tokens,theme}.{js,cjs,d.ts,d.cts}

型別：只對 index 與 motion 產生宣告，檔名與 0.23.1 相同。
```

Spike 實測（可拋棄，輸出在 repo 之外）：

- 全量 build 約 5 秒；輸出 173 個 `.js`（其中 94 個共用 chunk），含 sourcemap 與宣告共 368 個檔案。
- `index.d.ts`、`index.d.cts`、`motion.d.ts`、`motion.d.cts` 與 0.23.1 的 dist **位元組相同**（`index.cjs` 在 revision 3 之後不再相同，見 5.4）。
- 173 個 client `.js` 全部以 `"use client";` 開頭；`theme.js`、`tokens.js`、`tailwind-preset.js` 沒有 directive 也沒有相對 import。
- 以這份 dist 取代 `smoke/next` 內的套件後，Next 15.5 `next build` 成功，`scripts/smoke-next-e2e.mjs` 四項全過。
- Node ESM `import('@arkite-ui/core')` 與 `require('@arkite-ui/core')` 各得到 209 個 export，名稱集合相同。

## 3. Package contract

### 3.1 不變的部分

| 項目                               | 契約                                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| `exports` 的 8 個 key 與 condition | 完全不變（AC-09）                                                                  |
| `main`、`module`、`types`、`bin`   | 不變                                                                               |
| `sideEffects`                      | 維持 `["*.css"]`（AC-09）                                                          |
| `files`                            | 維持 `dist` 整個目錄，自動涵蓋新增的 `dist/components/**` 與 chunk                 |
| `peerDependencies`、`dependencies` | 不變                                                                               |
| Public API                         | `api-report.txt` 零 diff（AC-14）；runtime export 209 個，ESM 與 CJS 相同（AC-15） |
| 型別輸出                           | 檔名集合不變，不產生每元件宣告（AC-18）                                            |
| CJS                                | 每個 public entry 一個檔，加 `dist/shared/` 共用狀態檔（revision 3，AC-16、AC-30） |

### 3.2 `sideEffects` 的實情

需要改的不是 `package.json`，而是模組邊界。

- `sideEffects` 告訴 bundler「這個套件裡，沒有被引用到 export 的模組可以整個不載入」。它的粒度是模組。
- 0.23.1 已經宣告 `["*.css"]`，但所有元件在同一個模組，永遠會被引用，所以無效。
- 拆檔後每個元件各自成為模組，同一個宣告就開始生效。實測 `package.json` 一字不改即可。
- 這個宣告變成**承重結構**：拆檔後若拿掉它，`dist/index.js` 的每一個 re-export 都會被保守地載入，結果與現行單檔相同（實測 entry 143,384 bytes，含 React）。因此 AC-09 把它釘住，AC-08 做反向對照。
- 不改成 `false`，因為那會把 `./styles.css` 也宣告為可丟棄。

原始碼稽核結果（`src/`，排除測試與 stories）：

| 類別                                 | 位置                                                                            | 是否為可觀察副作用              |
| ------------------------------------ | ------------------------------------------------------------------------------- | ------------------------------- |
| 頂層 DOM／全域存取                   | 無。`document.documentElement` 只出現在 `applyTheme`／`applyDarkTheme` 函式內   | 否                              |
| Polyfill、全域註冊、JS 內 CSS import | 無                                                                              | 否                              |
| zustand store                        | `src/components/toast/toast-store.ts` 的 `useToastStore`                        | 否，純建立。需保持單一 identity |
| 模組層級可變狀態                     | `toast-api.ts` 的 `toastConfig`；`src/utils/deprecate.ts` 的 `warned`           | 否。需保持單一 identity         |
| React context                        | locale、tabs、sidebar、form（2 個）、card（2 個）、description-list、filter-bar | 否。需保持單一 identity         |
| `displayName` 指派                   | 152 處                                                                          | 否，只影響被指派的物件本身      |

結論：不需要在 `sideEffects` 列出任何 JS 例外檔。

### 3.3 內部佈局不是契約

`dist/components/**`、`dist/theme/`、`dist/locale/`、`dist/utils/`、`dist/chunk-*.js` 都是實作細節：

- 不列入 `exports`，Node 與遵守 `exports` 的 bundler 會拒絕解析（AC-13）。
- chunk 檔名含內容雜湊，任何一次 build 都可能變。
- changeset 與 `DESIGN.md` 明寫不得 deep import（AC-25、AC-28）。

## 4. 不變量

| ID  | 不變量                                                                                      | 為什麼重要                                                                                                       | 驗證         |
| --- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------ |
| I-1 | `dist/index.js` 只有 import／export 宣告                                                    | 任何留在 index 的實作，都會在 consumer 引用任一 export 時被整段評估，並拖進它的相依                              | AC-12        |
| I-2 | `src/index.ts` 與 `src/motion.ts` 每一個 re-export 的來源模組都是 config A-esm 的 entry     | I-1 的成因。Spike 中漏列 `src/theme/index.ts`，結果 19.8 KB 的 theme 實作被 inline 進 `index.js`                 | AC-12、AC-05 |
| I-3 | ESM 內每個有狀態單例只存在於一個檔案：toast store、`toastConfig`、`warned`、所有 context    | 重複就會 identity 分裂，例如 toast 發了卻沒有 container 顯示                                                     | AC-17、AC-19 |
| I-4 | client 可達的每個 `.js` 都有 `"use client"`；pure-data entry 及其可達檔案都沒有             | 缺 directive 的 chunk 在 RSC 下會被當成 server module；pure-data 帶 directive 會讓 token 值變成 client reference | AC-11、AC-19 |
| I-5 | `package.json` 的 `sideEffects` 等於 `["*.css"]`                                            | 見 3.2                                                                                                           | AC-09、AC-08 |
| I-6 | runtime export 集合在 ESM、CJS、`api-report.txt` 三者一致                                   | 拆檔不得改 public API                                                                                            | AC-14、AC-15 |
| I-7 | 每個 optional peer 只被「原始碼上真的相依它」的 export 帶入                                 | 這是 consumer 能依 route 拆 chunk 的本質條件                                                                     | AC-05        |
| I-8 | tarball 內所有相對 import 都能解析                                                          | `files` 或 build 順序出錯時，consumer 會在 build 階段才發現缺檔                                                  | AC-10        |
| I-9 | CJS 每個 public entry 一個檔，只額外 require `dist/shared/` 的共用狀態檔（revision 3 修訂） | 不引入新的 CJS identity 問題                                                                                     | AC-16        |

## 5. Build 設計

### 5.1 Entry 清單

- 來源：`src/index.ts`、`src/motion.ts`、`src/theme/index.ts`、`src/locale/index.ts`、`src/utils/cn.ts`，加上 `src/components/*/index.ts` 的 glob。
- `src/components/motion/index.ts` 會被 glob 納入。它只被 `src/motion.ts` 引用，產生的 `dist/components/motion/index.js` 不被 `dist/index.js` 引用，無害。
- 新增元件目錄時 glob 自動涵蓋。在 `src/index.ts` 新增非 `components/*` 的 re-export 來源時，必須同步加進 entry 清單；漏加會被 AC-12 擋下。
- 輸出路徑以 `src/` 為基準，所以 `src/components/button/index.ts` 對應 `dist/components/button/index.js`，與 `dist/index.js` 不衝突。
- config A-esm 的 `src/theme/index.ts` 輸出 `dist/theme/index.js`（有 banner，內部）；config B 的同一來源輸出 `dist/theme.js`（無 banner，公開的 `./theme`）。兩者路徑不同、互不引用。theme 沒有狀態，重複無害，這與 0.23.1 的行為相同（當時 theme 實作同時在 `index.js` 與 `theme.js`）。

### 5.2 格式與設定分組

| config | entries                        | format    | splitting | banner         | dts                      |
| ------ | ------------------------------ | --------- | --------- | -------------- | ------------------------ |
| A-esm  | 5.1 的完整清單                 | esm       | 開        | `"use client"` | 只針對 `index`、`motion` |
| A-cjs  | `index`、`motion`              | cjs       | 關        | `"use client"` | 只針對 `index`、`motion` |
| B      | tailwind-preset、tokens、theme | esm + cjs | 預設      | 無             | 全部（不變）             |

- 型別產生方式由 Build 決定。Spike 的作法是 A-esm 與 A-cjs 各跑一次 dts，結果與現行位元組相同，兩次都寫出同名的 `Drawer-<hash>.d.ts`／`.d.cts`，內容相同。若 Build 改成單一 dts-only config，必須滿足 AC-18 的檔名集合。
- 維持現行規則：config 內不用 `clean`，由 `build` script 先跑 `pnpm run clean`（tsup 平行執行多個 config，`clean` 會互相刪檔）。
- `sourcemap` 維持開啟。

### 5.3 Chunk 與 banner

- esbuild 把「被同一組 entry 共用」的程式切成一個 chunk，所以 chunk 數量與邊界由相依圖決定，不由我們命名。
- tsup 8.5.1 會把 banner 加到每個輸出檔，包括 chunk（實測 173 個全有）。這個行為跟著工具版本走，所以用 AC-11 逐檔檢查，不靠假設。
- Entry 檔會出現 `import "./chunk-X.js"` 這種沒有綁定的 import，這是 esbuild 為了保留評估順序而加的。它們只有在 `sideEffects` 宣告下才會被 bundler 丟掉，這是 I-5 是承重結構的另一個原因。
- 已知風險：config B 若將來產生共用 chunk，且內容與某個 client chunk 相同，兩者雜湊檔名可能相同而互相覆蓋。目前 config B 不產生任何 chunk。AC-11 的可達性檢查會抓到這個情況。

### 5.4 Failure semantics

| 失敗情境                                          | 表現                                  | 偵測                           |
| ------------------------------------------------- | ------------------------------------- | ------------------------------ |
| 漏列 entry，實作被 inline 進 `index.js`           | 功能正確，但 tree-shaking 退化        | AC-12 在 MR 失敗               |
| 某個 chunk 沒有 `"use client"`                    | Next RSC build 或 hydration 失敗      | AC-11、AC-19                   |
| `sideEffects` 被改動或刪除                        | 功能正確，但 consumer bundle 回到整包 | AC-09、AC-01、AC-02            |
| 共用 util 新增對 optional peer 的 import          | 所有用到該 util 的元件都帶入該 peer   | AC-05、AC-01                   |
| tarball 缺檔                                      | Consumer build 階段報找不到模組       | AC-10                          |
| 單例被複製到兩個 ESM 檔                           | toast 不顯示、locale 不生效           | AC-17、AC-19                   |
| 閘門 fixture 沒真的用到元件，全部被 tree-shake 掉 | 閘門空過                              | AC-04 正向對照、AC-08 反向對照 |

### 5.4 CJS 共用狀態檔（revision 3）

問題：CJS 沒有 splitting，`index.cjs` 與 `motion.cjs` 各自打包一份有模組層級狀態的模組（`src/locale/` 的 `LocaleContext`、`src/components/toast/toast-store.ts` 的 zustand store），identity 分裂。

設計：每個有狀態的模組在 CJS 各產生**一個**獨立檔，兩個 public entry 都以相對 `require` 取用它。

- 新增 CJS entry：`dist/shared/locale.cjs`（`src/locale/index.ts`）、`dist/shared/toast-store.cjs`（`src/components/toast/toast-store.ts`）。帶 `"use client"` banner。不進 `exports`，屬內部檔。
- `index.cjs`／`motion.cjs` 的 CJS build 加一個 esbuild `onResolve` plugin：相對 import 解析到 `src/locale/**` 時改為 external `./shared/locale.cjs`；解析到 `toast-store` 時改為 external `./shared/toast-store.cjs`。共用狀態檔自己的 build 不套這個 plugin。
- 一個狀態模組對一個檔（而不是合併成單一 shared 檔）：`src/index.ts` 有 `export * from './locale'`，合併檔會把 toast-store 的內部名稱一起 re-export，多出 public export（試作時 CJS 變成 210 個）。
- 宣告檔仍由 `index`、`motion` 兩個 entry 在同一組設定產生，確保 10 個宣告檔不變（AC-18）。
- 不變量 I-10：CJS 下每個有模組層級狀態、且同時被 `.` 與 `./motion` 取用的模組，只存在於一個檔。由 AC-30（行為）與 AC-31（靜態）把關。
- `src/components/toast/toast-api.ts` 的 `let toastConfig` 與 `src/utils/deprecate.ts` 的 `new Set()`：實作時確認 `motion.cjs` 是否含有它們的副本；若 `./motion` 的任何 export 會讀寫 `toastConfig`，比照處理並在 `03-build.md` 記錄；`deprecate` 的去重集合重複只會讓同一則警告在 CJS 下最多各印一次，不處理。

被否決：

- tsup 的 CJS `splitting: true`（實驗性）：試作可修好 identity，但 `"use client"` 被擠到 interop helper 之後，不再是 directive；`index.cjs` 整份改由 sucrase 轉出，風險面大。
- 讓 `motion.cjs` 直接 `require('./index.cjs')`：試作可修好，且 `index.cjs` 維持位元組相同，但 `require('@arkite-ui/core/motion')` 會連帶載入整個元件庫並要求所有 optional peer 可解析，是相對 0.23.1 的退步。

## 6. CI 閘門設計

### 6.1 輸入與環境

- 輸入是候選 tarball（`pnpm pack`），不是工作目錄的 `dist/`。這樣才會驗到 `files`、`exports`、`sideEffects` 的實際發佈形狀。
- 閘門腳本接受一個「套件來源」參數（tarball 路徑或已解開的目錄），預設為剛 pack 的候選 tarball。AC-08 與 AC-29 用同一支腳本、換來源執行。
- 把 tarball 解到暫存目錄的 `node_modules/@arkite-ui/core`。其他相依（React、Radix、cmdk、react-virtual、zustand、lucide-react、framer-motion、clsx、tailwind-merge）從 repo 已安裝的 `node_modules` 解析，不另外從 registry 安裝。這些套件 repo 都已因 peer 自動安裝或 devDependency 而存在。
- Bundler 用 Vite（Rollup）。Vite 目前不是直接的 devDependency，需明確加入並由 lockfile 固定版本。這是 devDependency，不影響 consumer 與 `pnpm audit --prod`。
- 暫存目錄在 repo 之外或在被 `.gitignore`／`.prettierignore` 排除的路徑。

### 6.2 情境

| 情境          | Entry                                                                             | external                       | 斷言           |
| ------------- | --------------------------------------------------------------------------------- | ------------------------------ | -------------- |
| button-only   | `import { Button }` 並渲染                                                        | React 四個 specifier           | AC-01、AC-02   |
| lazy-route    | `Button` + `React.lazy` route（Popover 三件、DropdownMenu、Tooltip、Modal、Tabs） | React 四個 specifier           | AC-03、AC-04   |
| isolation     | 每個 runtime export 一個 entry，單次多 entry build                                | React 四個 specifier           | AC-05          |
| full          | `export * from '@arkite-ui/core'`                                                 | 除 clsx、tailwind-merge 外全部 | AC-06          |
| motion        | `export * from '@arkite-ui/core/motion'`                                          | 除 clsx、tailwind-merge 外全部 | AC-07          |
| tarball-shape | 不打包，直接檢查 tarball                                                          | —                              | AC-09 到 AC-13 |

判定方式：

- 以 Rollup 的 bundle 資訊（每個 chunk 的模組清單與 rendered length、chunk 之間的靜態 import 與 dynamic import）判定，不用字串搜尋輸出檔。Minify 後字串搜尋不可靠。
- isolation 情境的 entry 檔名不可直接用 export 名稱。`Toast` 與 `toast` 在不分大小寫的檔案系統（macOS）會相撞，spike 中實際發生。用序號或編碼後的檔名，另存名稱對照。
- 每個情境印出實測值與上限（AC-22）。

### 6.3 隔離快照（AC-05）

- 以一個提交進 repo 的文字檔記錄「每個 optional peer 被哪些 runtime export 帶入」。閘門計算實際結果並與它比對，不一致就失敗。
- 有意的變更（新增一個使用 Popover 的元件）以更新快照表達，diff 會出現在 MR，與 `api-report.txt` 的作法一致。
- 快照檔需加入 `.prettierignore`（若其格式不是 Prettier 會處理的類型則不需要）。
- 初始名單（spike 實測，Build 時以正式產物重新產生並確認一致）：

| optional peer                   | 帶入它的 runtime export                                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@radix-ui/react-popover`       | `Popover`、`PopoverAnchor`、`PopoverClose`、`PopoverContent`、`PopoverTrigger`、`Combobox`                                                                           |
| `@radix-ui/react-dropdown-menu` | `DropdownMenu` 與其 14 個 `DropdownMenu*` 子元件、`ActionButtons`                                                                                                    |
| `@radix-ui/react-tooltip`       | `Tooltip`、`TooltipContent`、`TooltipProvider`、`TooltipTrigger`、`SimpleTooltip`                                                                                    |
| `cmdk`                          | `Command`、`CommandDialog`、`CommandEmpty`、`CommandGroup`、`CommandInput`、`CommandItem`、`CommandList`、`CommandSeparator`、`CommandShortcut`、`useCommandPalette` |
| `@tanstack/react-virtual`       | `VirtualList`、`InfiniteScroll`                                                                                                                                      |

Spike 另外觀察到 `zustand` 被 `Toast`、`ToastContainer`、`ImperativeToastContainer`、`useToast`、`useToastStore`、`AdminLayout` 帶入（`toast` 與 `useImperativeToastStore` 因上述檔名相撞未量到，預期也在內）。`zustand` 是必要 peer，不列入快照，只在 AC-01 的禁止套件中把關 Button。

### 6.4 尺寸預算的歸屬

| 預算                           | 0.23.1                            | 之後                                    |
| ------------------------------ | --------------------------------- | --------------------------------------- |
| 整個元件庫                     | size-limit `dist/index.js` 300 kB | 閘門 full 情境 ≤ 77,000 gzip（AC-06）   |
| motion                         | size-limit `dist/motion.js` 10 kB | 閘門 motion 情境 ≤ 16,600 gzip（AC-07） |
| Button-only、lazy-route        | 無                                | 閘門（AC-02、AC-03）                    |
| tailwind-preset、tokens、theme | size-limit 10／5／10 kB           | 不變（AC-23）                           |

motion 的數字從 10 kB 變成 16,600 不是放寬。舊預算只量 `dist/motion.js` 單檔（brotli 3.32 kB），沒算它 import 的共用 chunk；新預算量的是實際打包後的總量（含 `tailwind-merge`、locale、toast store）。

### 6.5 CI job

- 新 job 放在 `check` stage，沿用 `.node-setup`（`node:22-alpine`、`pnpm install --frozen-lockfile --ignore-scripts`），步驟為 build、pack、執行閘門。
- `rules` 與其他 check job 相同：tag pipeline 不跑，其餘都跑（D10）。
- 不宣告 `id_tokens`、不使用任何 secret 變數、不 `allow_failure`（AC-24）。
- 腳本若是 bash，`node:22-alpine` 沒有 bash，需比照 `types:mixed-major` 先 `apk add --no-cache bash`；建議用 Node 腳本避開這個陷阱。
- tarball 檢查若以 shell 實作，不得寫成 `tar | grep -q`（pipefail 加 SIGPIPE 在 busybox tar 會誤判，`scripts/publish-npmjs.sh` 已踩過）。
- `size` job 保留，只跑剩下的三條 size-limit。
- `.gitlab-ci.yml` 的 `workflow` 與三個 publish job 區塊不動。

## 7. 授權與安全邊界

- 沒有身分、租戶或資源邊界。
- 發佈通道不變：tag pipeline、OIDC Trusted Publishing、npm 暫存核准。本 change 不碰這些區塊（AC-24）。
- 新 job 只讀 repo 與已鎖版的相依，不接觸憑證。
- 封裝邊界由 `exports` 強制（AC-13）。

## 8. 相容性與 migration

- 沒有資料 schema 或 migration。
- Consumer 不需改任何 import。升版即可受益，前提是其 bundler 採用 `sideEffects`（Vite、Rollup 搭配 node-resolve、webpack、esbuild 預設都會）。
- CJS consumer 的 export 集合與行為不變；`index.cjs` 內容因 5.4 的共用狀態檔而改變，`.` 與 `./motion` 的 toast store／locale context 由分裂變為共用（修正）。
- 型別檔與 0.23.1 相同。
- 版本：minor（0.24.0）。`^0.23.x` 的 consumer 不會自動升級，可逐一採用。
- Rollback：revert `tsup.config.ts` 與閘門相關變更，發下一個版本即可回到單檔。已發佈的版本不 unpublish；consumer 可釘回 0.23.1。
- Consumer 可移除的 workaround（寫進 changeset）：為了避開 Radix 而自製的替代元件（例如 mutant-go 以 `Select` 自製的語言選單）。

## 9. 文件設計

- `DESIGN.md` 新增 `Imports and load budget` 段落（英文，與該檔一致），內容見 AC-25。optional peer 對照表與 6.3 的快照內容一致。Hard rule 第 1 條不變。
- `scripts/generate-llms.mjs`：`llms-full.txt` 內嵌整份 `DESIGN.md`，自動帶入。`llms.txt` 的精簡 header 需新增同名的短段落。來源只能有一份：從 `DESIGN.md` 擷取該段落，或在 generator 內維護精簡版並由測試確保兩者不矛盾，擇一由 Build 決定，但不得手改生成檔（AC-26）。
- `llms.txt` 的 Setup 目前只列 `framer-motion` 為 optional，實際上三個 Radix 套件、cmdk、react-virtual 也是 optional peer。新段落的對照表會補上這個資訊。
- `ARCHITECTURE.md` 的 Build & Bundle 段、`CONTRIBUTING.md` 的 Bundle Size Budget 段、`README.md` 的 Bundle Monitoring 一行需更正（AC-27）。
- `scripts/pre-deploy-check.sh` 會印 `dist/index.js` 的大小，拆檔後該數字只代表 re-export 殼，需調整訊息或改印閘門結果。`scripts/verify-changesets.sh` 只檢查 `dist/index.js` 是否存在，不受影響。

## 10. Observability

- 閘門 job log 印出每個情境的實測 bytes、上限與禁止套件檢查結果，作為尺寸趨勢的紀錄。
- Release 後以 registry 上的 tarball 重跑閘門（AC-29），確認實際發佈物與 CI 驗過的一致。

## 11. 測試策略

| 對象               | 方法                                                                                         | 對應                         |
| ------------------ | -------------------------------------------------------------------------------------------- | ---------------------------- |
| Consumer 打包行為  | 閘門腳本的 button-only、lazy-route、full、motion 情境                                        | AC-01 到 AC-04、AC-06、AC-07 |
| optional peer 隔離 | 窮舉全部 runtime export，與快照比對                                                          | AC-05 `[property]`           |
| 閘門本身有效       | 以拿掉 `sideEffects` 的套件與 0.23.1 tarball 執行，必須失敗                                  | AC-08                        |
| tarball 形狀       | 檢查 `package.json`、相對 import 可解析性、directive 可達性、`index.js` 頂層語句、未匯出路徑 | AC-09 到 AC-13               |
| Public API         | 既有 `src/api-surface.test.ts`；Node 內 ESM／CJS export 名稱集合比對                         | AC-14、AC-15                 |
| CJS                | Node `require` 各 entry，檢查載入的 `.cjs` 數量                                              | AC-16                        |
| 單例 identity      | 以 built ESM 渲染 `./motion` 的 container 並從 `.` 發 toast；`smoke:next`                    | AC-17、AC-19                 |
| 型別               | tarball 檔名檢查、`verify-types-mixed-major.sh`、兩種 `moduleResolution` 的 `tsc --noEmit`   | AC-18                        |
| RSC                | `pnpm smoke:next`                                                                            | AC-19                        |
| Node 可用的 theme  | 無 `react` 的環境 import `./theme`；`src/cli/theme.test.ts`                                  | AC-20                        |
| 既有閘門           | MR pipeline                                                                                  | AC-21                        |
| CI 設定            | 檢視 job 定義與 `.gitlab-ci.yml` diff                                                        | AC-22 到 AC-24               |
| 文件               | 段落存在性、generator 冪等、關鍵字檢查                                                       | AC-25 到 AC-28               |

Verify 階段的定向突變建議（`[property]` 與資安觸發的 AC 必做）：

| 突變                                                                     | 預期失敗的 AC       |
| ------------------------------------------------------------------------ | ------------------- |
| 從 entry 清單拿掉 `src/theme/index.ts`                                   | AC-12               |
| 拿掉 `package.json` 的 `sideEffects`                                     | AC-09、AC-01、AC-02 |
| 在 `src/utils/cn.ts` 加一個對 `@radix-ui/react-popover` 的 import 並使用 | AC-01、AC-05        |
| 拿掉 config A-esm 的 banner                                              | AC-11、AC-19        |
| 對 config B 加上 banner                                                  | AC-11、AC-19        |
| 把 `files` 的 `dist` 改成 `dist/*.js`                                    | AC-10               |
| 在新 CI job 加上 `id_tokens`                                             | AC-24               |

## 12. 被否決方案

見 Proposal 第 3.2 節。Design 層級另外否決：

- **以字串搜尋輸出檔判定是否含 Radix**：minify 後不可靠，且 `displayName` 字串可能被其他套件重複使用。改用 Rollup 的模組清單。
- **閘門直接用工作目錄的 `dist/`**：驗不到 `files`、`exports` 與 `sideEffects`。Orchestrator 的 spike 正是因為 fixture 沒有 `package.json` 而得到「要另外加 `sideEffects: false`」的錯誤結論。
- **閘門在 CI 從 registry 安裝獨立 consumer**：成本高（`types:mixed-major` 因此只跑 main），而本閘門需要每個 MR 都跑。
- **以 size-limit glob 加總 `dist/**/\*.js`\*\*：量到的是各檔分別壓縮的總和，不是 consumer 實際拿到的大小，也無法表達 Button-only 這種情境。

## 修訂紀錄

> **Design revision 1**（2026-11-30）：初版，依 Proposal revision 1。
>
> **Design revision 2**（2026-11-30）：依 Proposal revision 2，full／motion 門檻改為 77,000／16,600。架構與契約不變。
>
> **Design revision 3**（2026-11-30）：依 Proposal revision 3 新增 5.4 節（CJS 共用狀態檔）與不變量 I-10。ESM 設計不變。
>
> 2026-11-30：同步第 2、3、4、8 節中與 5.4 節不一致的舊敘述（CJS 單檔、`index.cjs` 位元組相同、I-9）。屬 revision 3 的文字對齊，行為不變。
