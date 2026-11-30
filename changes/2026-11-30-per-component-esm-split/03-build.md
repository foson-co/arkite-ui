# 03 Build：每元件 ESM 拆檔

based_on_plan_revision: 2

## 進度總覽

| Slice | 狀態                    | 備註                                                                                       |
| ----- | ----------------------- | ------------------------------------------------------------------------------------------ |
| S1    | 完成                    | 閘門腳本、fixture、button-only 情境；已在未改 build 的 dist 上紅燈                         |
| S2    | 完成                    | `tsup.config.ts` 拆檔；S1 閘門轉綠；Plan S2 的相容性檢查全部跑過                           |
| S3    | 完成                    | 閘門七個情境全綠；隔離快照 `bundle-isolation.txt` 已建立                                   |
| S4    | 完成（pipeline 未實跑） | CI job `treeshake`、size-limit 剩三條、`scripts/pre-deploy-check.sh`；MR pipeline 尚未執行 |
| S5    | 完成                    | `DESIGN.md` 段落、generator、三份文件更正、minor changeset                                 |
| S7    | 完成                    | CJS 共用狀態檔 `dist/shared/*.cjs`；閘門新增預設情境 `cjs-shared-state`；見文末 S7 段落    |

- 分支：`feat/per-component-esm-split`（單一工作樹，無並行 agent）。
- 基準 commit：`4868a7c`（與 `main` 相同）。
- Commit：**尚未 commit、尚未 push**（依派工指示，全部變更留在工作樹）。
- 環境：macOS、Node v25.9.0、pnpm 10.28.2、Vite 7.3.1、Rollup 4.60.0、tsup 依 lockfile。CI 是 `node:22-alpine`，本機結果不等於 CI 結果；S3 之後另以 docker `node:22-alpine` 實跑過閘門（見 S4）。

## 變更檔案

| 檔案                                                                                 | 類型 | Slice | 內容                                                                                |
| ------------------------------------------------------------------------------------ | ---- | ----- | ----------------------------------------------------------------------------------- |
| `scripts/verify-tree-shaking.mjs`                                                    | 新增 | S1    | 閘門腳本                                                                            |
| `smoke/treeshake/src/button-only.jsx`                                                | 新增 | S1    | button-only 情境的 consumer entry                                                   |
| `smoke/treeshake/README.md`                                                          | 新增 | S1    | fixture 用途說明                                                                    |
| `package.json`                                                                       | 修改 | S1    | 新增 script `verify:treeshake`；`devDependencies` 新增 `vite: ^7.3.1`。其餘欄位未動 |
| `pnpm-lock.yaml`                                                                     | 修改 | S1    | importer 新增 `vite` 三行，解析到 lockfile 既有的 7.3.1，沒有新增或升級任何套件     |
| `tsup.config.ts`                                                                     | 修改 | S2    | 元件組拆成 A-esm（每元件 entry + splitting）與 A-cjs（單檔）；config B 內容不變     |
| `scripts/verify-tree-shaking.mjs`                                                    | 修改 | S3    | 新增 tarball-shape、lazy-route、full、motion、isolation、reverse-control 六個情境   |
| `smoke/treeshake/src/lazy-route.jsx`、`lazy-route.route.jsx`、`full.js`、`motion.js` | 新增 | S3    | 新情境的 consumer entry                                                             |
| `smoke/treeshake/README.md`                                                          | 修改 | S3    | 情境對照表                                                                          |
| `bundle-isolation.txt`                                                               | 新增 | S3    | 隔離快照（由 `--update-snapshot` 產生，不手改）                                     |
| `.gitlab-ci.yml`                                                                     | 修改 | S4    | 新增 job `treeshake`（純新增 37 行，零刪除）                                        |
| `package.json`                                                                       | 修改 | S4    | `size-limit` 移除 `dist/index.js`、`dist/motion.js` 兩條                            |
| `scripts/pre-deploy-check.sh`                                                        | 修改 | S4    | Build 訊息不再印 `dist/index.js` 大小；新增步驟 5b 執行閘門                         |
| `DESIGN.md`                                                                          | 修改 | S5    | 新增 `Imports and load budget` 段落（純新增 23 行）                                 |
| `scripts/generate-llms.mjs`                                                          | 修改 | S5    | 從 `DESIGN.md` 擷取該段落放進 `llms.txt` header；Setup 的 optional 註解加指引       |
| `llms.txt`、`llms-full.txt`                                                          | 生成 | S5    | `pnpm run generate:llms` 重新產生，未手改                                           |
| `ARCHITECTURE.md`、`CONTRIBUTING.md`、`README.md`                                    | 修改 | S5    | 更正 300 KB 與 tree-shake 說法                                                      |
| `.changeset/per-component-esm-split.md`                                              | 新增 | S5    | `@arkite-ui/core` minor                                                             |
| `changes/.../03-build.md`、`README.md`                                               | 文件 | —     | 本檔；change README 只更新 Build 那一列                                             |

`.gitignore`、`.prettierignore` 沒有改：閘門的暫存目錄建在 OS 暫存區（repo 之外），結束時刪除。

## Baseline（動手前，commit `4868a7c`）

| 指令                | 結果 | 備註                                                     |
| ------------------- | ---- | -------------------------------------------------------- |
| `pnpm lint`         | 通過 |                                                          |
| `pnpm typecheck`    | 通過 |                                                          |
| `pnpm format:check` | 通過 |                                                          |
| `pnpm test`         | 通過 | 97 檔、1417 個測試                                       |
| `pnpm build`        | 通過 | `dist/` 34 個檔案；`dist/index.js` 409,833 bytes         |
| `pnpm smoke:next`   | 通過 | 四項全過；Next 回報 `/` route 81.1 kB、First Load 198 kB |

沒有既有失敗。

既有現象（不是本 change 造成）：`pnpm smoke:next` 每次執行都會改寫 `smoke/next/pnpm-lock.yaml`（補上 `@types/react` peer 的紀錄，該 lockfile 落後於 `package.json` 的 `peerDependencies`）。Baseline 與 S2 各發生一次，兩次都以 `git checkout -- smoke/next/pnpm-lock.yaml` 還原，本 change 不含該檔的 diff。是否另案更新該 lockfile 交由 orchestrator 決定。

## S1：閘門骨架

### 實作事實

- `node scripts/verify-tree-shaking.mjs [--source <tgz|目錄>] [--scenario <名稱>]... [--keep]`。
  - 沒給 `--source` 時對工作樹執行 `pnpm pack`（需要已存在的 `dist/`，不存在時報錯並提示先 build）。
  - `pnpm verify:treeshake` 是 `pnpm build && node scripts/verify-tree-shaking.mjs`，比照 `smoke:next` 先 build，避免量到過期的 `dist/`。要驗其他來源時直接呼叫 `node scripts/verify-tree-shaking.mjs --source …`。
  - 結束碼：0 通過；1 有檢查失敗或執行錯誤；2 參數錯誤（未知情境）。
- 流程：把來源解開成暫存 app 的 `node_modules/@arkite-ui/core`（真實目錄，含原本的 `package.json`）→ 依該 `package.json` 的 `dependencies` 與 `peerDependencies`，把 repo `node_modules` 內已安裝的同名套件以 symlink 接進暫存 app → 複製 `smoke/treeshake/src` → 以 Vite JS API 做 production build（`write: false`、預設 minify）→ 用 Rollup 回傳的 chunk 資訊判定。
- 判定完全依 Rollup bundle 資訊：entry 靜態閉包沿 `chunk.imports` 走訪（不走 `dynamicImports`）；模組集合取 `renderedLength > 0` 的模組 id；套件歸屬取模組 id 最後一段 `node_modules/` 之後的套件名（pnpm 的 `.pnpm/a@1/node_modules/b` 會正確歸到 `b`）。沒有對輸出做字串搜尋。
- 大小：靜態閉包內每個 chunk 的 `code` 各自 gzip level 9 後加總。
- 輸出：套件版本、來源、`sideEffects` 值、bundler 版本；每個情境列出靜態閉包的 chunk 數、gzip bytes、各套件的 rendered bytes 與模組數（禁止套件加註記）；每條 AC 一行實測值與上限；失敗時另在 stderr 印 `✗ AC-0x violated in scenario "<名稱>"`。
- 情境以 `SCENARIOS` 物件登記（entry、external、check），S3 新增情境時不需改主流程。

### 紅燈證據（未改 build 的 dist，commit `4868a7c`）

指令：`pnpm build` 之後 `node scripts/verify-tree-shaking.mjs`，結束碼 **1**。

```text
  package      @arkite-ui/core@0.23.1
  source       candidate tarball (pnpm pack of the working tree)
  sideEffects  ["*.css"]
  bundler      vite 7.3.1 (rollup 4.60.0)

── scenario: button-only ──
  import { Button } from '@arkite-ui/core' and render it
  entry static closure: 1 chunk(s), 91,516 gzip bytes
      321,397 B     2 modules  @arkite-ui/core
       99,393 B     1 modules  tailwind-merge
       31,840 B     1 modules  @radix-ui/react-menu  ← forbidden
       30,714 B     2 modules  @tanstack/virtual-core  ← forbidden
       27,325 B     1 modules  @floating-ui/core  ← forbidden
       25,578 B     1 modules  @floating-ui/dom  ← forbidden
       14,905 B     7 modules  react-remove-scroll
       14,390 B    34 modules  lucide-react
       13,703 B     1 modules  @radix-ui/react-tooltip  ← forbidden
       12,185 B     2 modules  cmdk  ← forbidden
       …（其餘 38 個套件省略；完整清單中禁止套件共 35 個）
  ✗ AC-01 entry static closure contains no forbidden package: @radix-ui/react-menu (1 modules), @tanstack/virtual-core (2 modules), @floating-ui/core (1 modules), …, zustand (2 modules), …
✗ AC-01 violated in scenario "button-only"
  ✗ AC-02 entry static closure size: 91,516 gzip bytes (limit 15,000)
✗ AC-02 violated in scenario "button-only"

Tree-shaking gate: FAIL (2 check(s))
```

Baseline 數值：

| 項目                                  | 實測                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------- |
| entry 靜態閉包大小                    | **91,516** gzip bytes（上限 15,000）                                                  |
| 靜態閉包內 `@arkite-ui/core` rendered | 321,397 bytes                                                                         |
| 禁止套件                              | 35 個套件命中，涵蓋 `@radix-ui/*`、`@floating-ui/*`、`cmdk`、`@tanstack/*`、`zustand` |
| `framer-motion`                       | 未出現（`.` 本來就不引用它）                                                          |

與 Proposal 2.2 的 91,854 相差 338 bytes（0.4%）。Proposal 的 spike 用 Rollup 4.59，fixture 也不是同一份；結論相同。

`--source` 兩種形式都以 baseline 產物驗過，數值與結束碼相同（91,516、結束碼 1）：

- tarball：`--source <baseline 的 pnpm pack 產物>.tgz`
- 目錄：`--source <該 tarball 解開的 package/ 目錄>`

## S2：ESM 拆檔 build

### 實作事實

- `tsup.config.ts` 現在是三組 config：
  - A-esm：`format: ['esm']`、`splitting: true`、`"use client"` banner、entry 為陣列（`src/index.ts`、`src/motion.ts`、`src/theme/index.ts`、`src/locale/index.ts`、`src/utils/cn.ts`、`src/components/*/index.ts`）、`dts: { entry: { index, motion } }`。
  - A-cjs：`format: ['cjs']`、entry 為 `index`、`motion`、`"use client"` banner、`dts: true`。
  - B：內容不變（`format` 與 `dts` 從 `shared` 搬到該 config 內，行為相同）。
- 產物：`dist/` 368 個檔案；173 個 `.js`，其中 94 個 `chunk-*.js`、71 個 `components/*/index.js`、`theme/index.js`、`locale/index.js`、`utils/cn.js`、`index.js`、`motion.js`、3 個 pure-data。與 Design 第 2 節的 spike 數字完全相同。
- `dist/index.js` 9,870 bytes、`dist/motion.js` 449 bytes，都只有 re-export。
- 全量 `pnpm build` 約 7.5 秒（含 `generate:llms`）。
- 解壓後 `dist/` 從 3,192 KB 變為 4,232 KB；tarball 從 732,090 變為 771,820 bytes。

### 與 baseline dist 的比對

以下 22 個檔案與改動前**位元組相同**（`cmp`）：

- `index.cjs`、`index.cjs.map`、`motion.cjs`、`motion.cjs.map`
- `index.d.ts`、`index.d.cts`、`motion.d.ts`、`motion.d.cts`、`Drawer-CDezlRCG.d.ts`、`Drawer-CDezlRCG.d.cts`
- `tokens`、`theme`、`tailwind-preset` 三組的 `.js`、`.cjs`、`.d.ts`、`.d.cts`

宣告檔（`*.d.ts`、`*.d.cts`）的檔名集合與改動前相同，沒有產生每元件宣告。

dts 產生方式：A-esm 只寫 `.d.ts`，A-cjs 只寫 `.d.cts`，沒有兩個 config 寫同名檔的情況（Design 5.2 擔心的同名寫入沒有發生）。

### 閘門轉綠

指令：`pnpm verify:treeshake`，結束碼 **0**。

```text
── scenario: button-only ──
  import { Button } from '@arkite-ui/core' and render it
  entry static closure: 1 chunk(s), 10,842 gzip bytes
       99,393 B     1 modules  tailwind-merge
        8,528 B     4 modules  @arkite-ui/core
          362 B     1 modules  clsx
          102 B     1 modules  (fixture)
  ✓ AC-01 entry static closure contains no forbidden package: none of @radix-ui/*, @floating-ui/*, cmdk, @tanstack/*, framer-motion, zustand
  ✓ AC-02 entry static closure size: 10,842 gzip bytes (limit 15,000)

Tree-shaking gate: PASS
```

| 項目                                   | 改動前  | 改動後     |
| -------------------------------------- | ------- | ---------- |
| button-only entry 靜態閉包（gzip）     | 91,516  | **10,842** |
| 靜態閉包內 `@arkite-ui/core` rendered  | 321,397 | 8,528      |
| 禁止套件命中數                         | 35      | 0          |
| `smoke/next` 的 `/` route（Next 回報） | 81.1 kB | 14.9 kB    |
| `smoke/next` 的 First Load JS          | 198 kB  | 132 kB     |

`smoke/next` 的數字是附帶觀察（webpack 側也受益），不是任何 AC 的斷言。

### 相容性檢查（全部以候選 tarball 或其解開的內容執行）

| AC    | 指令或作法                                                                                                                                                             | 結果                                                                                                                                  |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| AC-09 | `git diff main -- package.json`；以 Node 比對 `exports`、`sideEffects`、`files`、`main`、`module`、`types`、`bin`、`dependencies`、`peerDependencies`、`size-limit`    | diff 只有新增的 script 與 `vite`；上述欄位全部未變。tarball 內 `exports` 的 8 個 key 與 `sideEffects: ["*.css"]` 已確認               |
| AC-11 | 臨時腳本：以 TypeScript parser 走訪相對 import                                                                                                                         | 從 `index.js`／`motion.js` 可達 96 個檔，第一個語句全是 `"use client"`；pure-data 可達 3 個檔（本身），都沒有 directive；兩組沒有交集 |
| AC-12 | 同上，列出 `dist/index.js` 頂層語句種類                                                                                                                                | directive 1、import 93、export 1，沒有其他種類                                                                                        |
| AC-14 | `pnpm vitest run src/api-surface.test.ts`；`git diff main -- api-report.txt llms.txt llms-full.txt`                                                                    | 通過；三個生成檔 diff 為空                                                                                                            |
| AC-15 | 在裝了候選 tarball 與全部 peer 的目錄執行 `import()` 與 `require()`，與 `api-report.txt` 的 `value` 名稱比對                                                           | ESM 209、CJS 209、report 209，三者名稱集合相等                                                                                        |
| AC-16 | 同環境 `require` `.`、`./motion`、`./tailwind`、`./theme`、`./tokens`；比對 `require.cache`                                                                            | 五個都成功；`require('@arkite-ui/core')` 從本套件載入的檔案只有 `dist/index.cjs`                                                      |
| AC-17 | 臨時腳本（jsdom + React 18）：`LocaleProvider`（from `.`，`zhTW`）包住 `AnimatedToastContainer`（from `./motion`），再呼叫 `.` 的 `toast.success`                      | 文字出現在 container 內；關閉鈕字串是「關閉」，不是 `Close`。對 baseline tarball 跑同一支腳本結果相同                                 |
| AC-18 | 宣告檔名比對；`./scripts/verify-types-mixed-major.sh`；`Button` + `type ButtonProps` 的 consumer 檔以 `moduleResolution` `bundler` 與 `node16` 各跑一次 `tsc --noEmit` | 10 個宣告檔都在；mixed-major 兩個 app 都通過；兩種 `moduleResolution` 都結束碼 0                                                      |
| AC-19 | `pnpm smoke:next`                                                                                                                                                      | 四項全過                                                                                                                              |
| AC-20 | 在只有候選套件、解析不到 `react` 的暫存目錄 `import('@arkite-ui/core/theme')`；`pnpm vitest run src/cli/theme.test.ts`                                                 | 四個函式都在；對照組 `import('@arkite-ui/core')` 在同目錄以 `ERR_MODULE_NOT_FOUND` 失敗（證明環境確實沒有 react）；測試通過           |
| AC-21 | `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm format:check`、`pnpm audit --prod`                                                                                   | 全部通過（97 檔、1417 個測試；audit 0 弱點）。只涵蓋本機可跑的部分，MR pipeline 尚未執行                                              |

AC-11、AC-12、AC-15 到 AC-17、AC-20 用的是放在 repo 外的臨時腳本，沒有進 repo。正式的可重複檢查在 S3（tarball-shape）與 Verify 階段。

附帶確認（不屬於 S1、S2 的完成定義）：

- 未匯出路徑：`import`／`require` `@arkite-ui/core/components/button` 與 `@arkite-ui/core/dist/components/button/index.js` 都得到 `ERR_PACKAGE_PATH_NOT_EXPORTED`（AC-13 的預先觀察）。
- 反向對照：候選套件拿掉 `sideEffects` 後執行閘門，entry 96,255 bytes，AC-01、AC-02 失敗，結束碼 1（AC-08 的預先觀察，正式入口在 S3）。
- `pnpm size` 五條仍全過，但 `dist/index.js` 現在是 2.05 kB、`dist/motion.js` 191 B，兩條預算已無意義（Proposal 2.3 第 6 點的預期，S4 處理）。

## S3：閘門擴充

### 實作事實

- 情境改為各自帶 `run(ctx)`，主流程逐一執行並彙整檢查結果；單一情境執行失敗（例如 bundler 解析錯誤）會記為失敗並繼續跑其餘情境，不會遮住其他結論。
- 預設執行七個情境，順序為 `tarball-shape` → `button-only` → `lazy-route` → `full` → `motion` → `isolation` → `reverse-control`。結尾另印一張「實測／上限／佔比」表。
- 新參數 `--update-snapshot`（重寫 `bundle-isolation.txt`，需包含 isolation 情境）。參數錯誤一律結束碼 2。
- **tarball-shape**（不打包，直接檢查解開的 tarball；JS 以 TypeScript parser 解析，不用字串比對）：
  - AC-09：`exports` 與腳本內凍結的 8 個 key 及其 condition 結構做深度比對；`sideEffects` 深度等於 `["*.css"]`。
  - AC-10：`main`、`module`、`types`、`bin`、`exports` 的每個葉節點路徑都存在（27 個）；`dist/` 下每個 `.js`／`.cjs` 的相對 import、export-from、`import()`、`require()` 都解析到 tarball 內的檔案（178 個檔、519 個相對 specifier）。ESM 不猜副檔名，與 plain Node 相同。
  - AC-11：從 `dist/index.js`、`dist/motion.js` 經相對 import 可達的檔案（96 個）第一個語句都是 `"use client"`；`tokens.js`、`theme.js`、`tailwind-preset.js` 及其可達檔（3 個）頂層沒有該 directive。
  - AC-12：`dist/index.js` 去掉 directive 後只有 import／export 宣告（93 個 import、1 個 export）。`export const`、函式、類別宣告都會被判為違規。
  - AC-13：在暫存 app 內另起一個 Node 行程，對 4 個路徑各做 `import()` 與 `require()`，都必須得到 `ERR_PACKAGE_PATH_NOT_EXPORTED`。4 個路徑是 AC 列的兩個、`dist/index.js`，以及執行時從 `dist/` 挑的一個真實 chunk 檔。
- **lazy-route**：entry 渲染 `Button` 並以 `React.lazy` 載入 route；route 渲染 AC-03 列的七個 import。AC-04 以「三個 Radix peer 的模組各自出現在 entry 靜態閉包之外的 chunk」判定。
- **full**、**motion**：`export *` 的 entry，`clsx`、`tailwind-merge` 與套件本身以外全部 external，加總全部輸出 chunk。另有防空過檢查：entry chunk 的 export 數為 0 時直接報錯（實測 209 與 5）。
- **isolation**：依 `api-report.txt` 的 `value` 名稱（209 個）在暫存 app 產生 `e0000.js` 到 `e0208.js`，單次多 entry build。entry 檔名是序號，不用 export 名稱（`Toast`／`toast` 在 macOS 會相撞）；以 `facadeModuleId` 對回 export 名稱，並確認每個 entry chunk 真的匯出該名稱、209 個全數量到。
- **reverse-control**（AC-08）：把受測套件複製一份、拿掉 `sideEffects`，以子行程執行本腳本的 `button-only`，要求結束碼為 1 且輸出含 `AC-01 violated in scenario "button-only"`。

### 隔離快照

- 位置 `bundle-isolation.txt`（repo 根目錄，與 `api-report.txt` 並列）。格式是每行一組「optional peer、export 名稱」，共 39 組；沒有列出的 export 不帶入任何 optional peer。
- 內容與 Design 第 6.3 節的初始名單**完全一致**：popover 6、dropdown-menu 16（`DropdownMenu` 加 14 個子元件加 `ActionButtons`）、tooltip 5、cmdk 10、react-virtual 2。
- `.txt` 不在 Prettier 的處理範圍，`.prettierignore` 沒有改。該檔不在 `package.json` 的 `files`，不會進 tarball。

### 實測值（本機，Node 25，最後一次 `pnpm verify:treeshake`）

| 情境        | AC    | 實測（gzip bytes）                   | 上限    | 佔比  |
| ----------- | ----- | ------------------------------------ | ------- | ----- |
| button-only | AC-02 | 10,842                               | 15,000  | 72.3% |
| lazy-route  | AC-03 | 11,526（閉包外的 lazy chunk 32,808） | 16,000  | 72.0% |
| full        | AC-06 | 66,668                               | 100,000 | 66.7% |
| motion      | AC-07 | 13,466                               | 24,000  | 56.1% |

- 禁止套件：button-only 與 lazy-route 的 entry 靜態閉包都是 0 個。
- AC-04：三個 Radix peer 都在閉包外的 chunk。
- AC-08：拿掉 `sideEffects` 的副本，button-only 的 entry 為 96,012 bytes，AC-01、AC-02 失敗，子行程結束碼 1。
- 耗時：`node scripts/verify-tree-shaking.mjs` 全情境約 4 秒；含 build 的 `pnpm verify:treeshake` 約 11 秒。

### 閘門自身的負向確認（開發者自檢，不是驗收測試）

對候選 tarball 的副本各做一種破壞，以 `--source <目錄> --scenario tarball-shape` 執行，確認對應檢查會紅（副本在暫存區，未進 repo）：

| 破壞                                                    | 結果                              |
| ------------------------------------------------------- | --------------------------------- |
| 拿掉一個可達 chunk 的 `"use client"`                    | AC-11 失敗並指出該檔              |
| 在 `dist/tokens.js` 開頭加 `"use client"`               | AC-11 失敗                        |
| 在 `dist/index.js` 加 `const` 與 `export const`         | AC-12 失敗（`VariableStatement`） |
| 刪掉一個 chunk 檔                                       | AC-10 失敗並列出引用它的檔案      |
| `exports` 加 `./components/*`、`sideEffects` 改 `false` | AC-09 兩條、AC-10、AC-13 失敗     |
| 快照刪一行、加一行不實的                                | AC-05 失敗並列出兩筆差異          |
| 未知情境、未知參數                                      | 結束碼 2                          |

## S4：CI 接線與 size-limit

### 實作事實

- `.gitlab-ci.yml` 新增 job `treeshake`，放在 `size` 之後：`stage: check`、沿用 `.node-setup`（`node:22-alpine`、`pnpm install --frozen-lockfile --ignore-scripts`、cache key `${CI_COMMIT_REF_SLUG}`）、`script` 只有 `pnpm run verify:treeshake`、`dependencies: []`、明寫 `allow_failure: false`、`rules` 與其他 check job 相同（tag 不跑，其餘都跑）。沒有 `id_tokens`、沒有 `variables`、沒有引用任何 CI 變數。
- `git diff main -- .gitlab-ci.yml` 是 37 行純新增、0 行刪除，全部落在 `size` 與 `frontend-compliance` 註解之間。`workflow`、`publish:gitlab`、`publish:npmjs`、`publish:npmjs:dryrun` 與所有既有 job 都沒有變動。
- `package.json` 的 `size-limit` 剩 `dist/tailwind-preset.js` 10 kB、`dist/tokens.js` 5 kB、`dist/theme.js` 10 kB。`pnpm size` 實測 879 B／1.29 kB／2.85 kB（brotli）。
- `scripts/pre-deploy-check.sh`：Build 步驟改印 ESM 檔數與 `dist/` 總大小；新增步驟 5b 執行閘門並印尺寸表。只做了 `bash -n` 語法檢查，沒有完整執行該腳本（它會跑 Storybook build 與 a11y 測試）。

### `node:22-alpine` 實跑

以 docker 起 `node:22-alpine`（Node v22.23.5、busybox tar 1.37.0、linux arm64），把工作樹（`git ls-files -co --exclude-standard`）複製進容器，依 job 定義執行 `corepack enable && corepack prepare --activate`、`pnpm install --frozen-lockfile --ignore-scripts`、`pnpm run verify:treeshake`，再跑 `pnpm run size`：

| 情境        | 實測（gzip bytes） | 上限    |
| ----------- | ------------------ | ------- |
| button-only | 10,909             | 15,000  |
| lazy-route  | 11,585             | 16,000  |
| full        | 66,375             | 100,000 |
| motion      | 13,533             | 24,000  |

- 全部檢查通過，結束碼 0；隔離矩陣與快照一致；AC-08 反向對照的子行程結束碼 1（entry 97,364）。`pnpm run size` 三條通過。
- 這同時回答了 S2「尚未驗證」中的兩點：全新 `--frozen-lockfile --ignore-scripts` 安裝下，閘門需要的 dependency 與 peer 都在 `node_modules` 頂層；busybox tar 可解 `pnpm pack` 的 tarball。
- 限制：容器是 arm64，CI runner 的架構未確認；容器內是全新安裝，沒有經過 CI 的 `node_modules/` cache。

## S5：文件與 changeset

- `DESIGN.md`：在 `API conventions` 與 `Theming` 之間新增 `## Imports and load budget`，五條規則對應 AC-25 的 (a) 到 (e)，加一張 optional peer 對照表與 CI 預算說明。Hard rule 第 1 條沒有動（該檔 diff 為純新增）。對照表與 `bundle-isolation.txt` 一致，另加一列 `framer-motion`（`@arkite-ui/core/motion` 的全部 export；`./motion` 不在隔離矩陣的範圍內，這一列依原始碼與 `peerDependenciesMeta`）。
- `scripts/generate-llms.mjs`：新增 `designSection(title)`，從 `DESIGN.md` 擷取該段落原文放進 `llms.txt` 的 header（在 `Rules for generated code` 與 `Core patterns` 之間）。來源只有 `DESIGN.md` 一份；找不到該標題時 generator 直接拋錯，build 會失敗。`llms-full.txt` 因為是 header 加整份 `DESIGN.md`，該段落會出現兩次。
- `llms.txt`（+24 行）、`llms-full.txt`（+47 行）由 `pnpm run generate:llms` 產生。連跑兩次與 `pnpm build` 之後內容都不變。
- `ARCHITECTURE.md`：Build & Bundle 段改寫為三組 tsup config、每元件 ESM 模組、CJS 單檔、tree-shaking 的成立條件、兩個尺寸閘門；Testing Strategy 與 CI/CD 流程圖各補一處。
- `CONTRIBUTING.md`：Bundle Size Budget 段改為閘門預算表、快照更新方式、剩下的三條 size-limit；指令表新增 `pnpm verify:treeshake`。
- `README.md`：`Bundle Monitoring — size-limit budget (< 300 KB)` 一行改為 `Tree-shakeable` 說明。
- `.changeset/per-component-esm-split.md`：`'@arkite-ui/core': minor`，涵蓋 AC-28 的五項。文內數字用本 change 的實測值（91.5 kB → 10.8 kB；lazy route 的 entry 11.5 kB、route chunk 32.8 kB）。

## 實作層決策

1. **閘門暫存 app 放在 OS 暫存區，相依以 symlink 接入。** Design 6.1 允許「repo 之外或被 ignore 的路徑」。選 repo 之外，是因為放在 repo 內時 Vite 會往上找到 repo 的 `postcss.config.js` 與 `tsconfig.json`，量到的就不是乾淨的 consumer。代價是相依不能靠往上層目錄解析，所以依套件自己的 `dependencies`／`peerDependencies` 逐一 symlink。連結清單由被測套件的 `package.json` 決定，不是寫死。
2. **fixture 用 `.jsx` 加 `esbuild.jsx: 'automatic'`，不加 `@vitejs/plugin-react`。** 少一個 devDependency，且輸出仍是 `react/jsx-runtime` 這個 external specifier，符合 AC 的「React 四個 specifier」定義。
3. **解 tarball 用 `tar -xzf` 後把頂層 `package/` 改名，不用 `--strip-components`。** 避開 busybox tar 與 bsdtar 的旗標差異。沒有用到 `tar | grep` 這類管線。
4. **`verify:treeshake` script 內含 `pnpm build`。** 見 S1 實作事實。S4 接 CI 時若 job 已先 build，可以直接呼叫 `node scripts/verify-tree-shaking.mjs`。
5. **tsup entry 用陣列形式。** 陣列形式下 tsup 以 `src/` 為基準輸出，直接得到 Design 5.1 要求的 `dist/components/<name>/index.js`，不需要自己把 glob 展開成物件。
6. **（S3）`export *` 與 isolation 的 entry 設 `preserveEntrySignatures: 'strict'`。** Vite 的 app build 預設會丟掉 entry 的 export，只有 re-export 的 fixture 會被 tree-shake 成空的。不用 lib mode，因為 lib mode 的 ES 輸出不做空白壓縮，量到的不是 consumer 拿到的大小（見「偏差」第 5 點）。
7. **（S3）isolation 設 `output.experimentalMinChunkSize: 0`。** Rollup 預設可能把小的無副作用 chunk 併進鄰居，讓某個 entry 的閉包出現它其實不相依的模組。設為 0 讓 chunk 圖等於相依圖。只用在 isolation；其餘情境維持 Vite 預設，與 consumer 相同。
8. **（S3）tarball 檢查用 TypeScript parser。** `typescript` 已是 devDependency，沒有新增相依。不用字串或正規表示式判定 import 與頂層語句。
9. **（S3）AC-09 的「condition 結構與 0.23.1 相同」以腳本內的凍結常數表達。** 不在閘門內下載 0.23.1 來比。要新增 public entry 時必須同時改這個常數，diff 會出現在 MR。
10. **（S3）反向對照是預設情境之一，以子行程執行。** AC-22 沒有要求 CI 跑 AC-08，但成本約 1 秒，而且結束碼只有在真的另起行程時才是真的。只用「拿掉 `sideEffects` 的候選副本」，不從 registry 下載 0.23.1（依 Plan S3）。
11. **（S4）CI job 用 `pnpm run verify:treeshake`（內含 build）。** 與 `smoke:next` 的寫法一致，job 與本機是同一個入口。
12. **（S4）`pre-deploy-check.sh` 除了改訊息，另加一步執行閘門。** Design 第 9 節寫「調整訊息或改印閘門結果」，兩者都做：拿掉兩條 size-limit 之後，該腳本的 Bundle Size 步驟已不涵蓋元件庫本體。
13. **（S5）`llms.txt` 的段落採「從 `DESIGN.md` 擷取原文」。** Design 第 9 節給兩個選項；擷取原文不需要另寫一致性測試。代價是 `llms.txt` 多 24 行、`llms-full.txt` 內該段落重複一次。
14. **（S5）`llms.txt` Setup 的 `# optional:` 註解加上「more under "Imports and load budget"」。** 該行原本只列 `framer-motion`，與新段落的對照表並列時會互相矛盾。只加指引，沒有改寫清單。

## 偏差、新發現與限制

與 Design／Plan 沒有方向上的偏差，沒有需要回退的層級。以下是需要下游知道的事實：

1. **每元件 entry 檔本身不在 `dist/index.js` 的 import 路徑上。** `dist/index.js` 直接從 `chunk-*.js` import，不經過 `dist/components/<name>/index.js`。那 74 個 entry 檔（71 個元件加 `theme/index.js`、`locale/index.js`、`utils/cn.js`）從 `index.js`／`motion.js` 都不可達，功能上只是用來迫使 esbuild 切出模組邊界。它們都帶 `"use client"`。對 S3 的影響：AC-11 的可達性檢查不會走到這 74 個檔；它們仍然受 AC-10（相對 import 可解析）涵蓋。這與 Design 第 2 節「內部，不進 exports」一致，不是偏差。
2. **button-only 實測 10,842，比 Proposal 的 11,207 小 365 bytes。** 原因同 baseline 的差異（Rollup 版本與 fixture 寫法）。距上限 15,000 有 28% 餘裕。
3. **閘門依賴 repo `node_modules` 的頂層有被測套件的每個 dependency 與 peer。** 目前都有（peer 由 `autoInstallPeers` 列在 importer，其餘是 devDependency）。缺少時腳本會印 `not linked` 並在 bundler 解析失敗時報錯，不會靜默通過。
4. **本機 `node_modules` 不是乾淨的 pnpm 佈局**（頂層殘留非 pnpm 管理的目錄）。加入 `vite` 後已跑 `pnpm install --frozen-lockfile --offline`，`node_modules/vite` 現在是指向 `.pnpm` 的 symlink。全新 `--frozen-lockfile` 安裝下的行為已在 S4 的 docker 實跑確認。
5. **（S3，需 orchestrator 裁決）full 與 motion 的實測值比 Proposal 低 23% 到 31%，門檻的餘裕因此遠大於 D6 的設定。** 依 AC 定義（最小 app、Vite production build、預設 minify）量到 full 約 66,500、motion 約 13,500；Proposal 2.2 寫的是 86,686 與 19,448。差異來源已重現：同一份 fixture 改用 Vite lib mode（ES 輸出不做空白壓縮）得到 full 87,351、motion **19,448**（與 Proposal 完全相同）。也就是 Proposal 的這兩個數字是 lib mode 量的，不是 AC 定義的 fixture。
   - 影響：AC-06（100,000）與 AC-07（24,000）在 AC 定義的量法下餘裕是 50% 與 78%，不是 D6 說的 15% 到 35%。full 要長 33,000 bytes、motion 要長 10,500 bytes 才會紅。button-only 與 lazy-route 不受影響（Proposal 的 11,207／11,824 對本次的 10,842／11,526）。
   - 處理：門檻是閘門 A 凍結的數值，本次**照 Proposal 實作，沒有更動**。這是 Proposal 層的校準問題；是否收緊（例如依相同餘裕比例改為約 77,000 與 16,600）需修訂 Proposal 的 D6 與 AC-06、AC-07。
   - `DESIGN.md`、`ARCHITECTURE.md`、`CONTRIBUTING.md`、`README.md` 與 changeset 寫的是門檻（100 kB、24 kB），若門檻修訂需一併更新並重新產生 llms 檔。
6. **（S3 發現，成因在 S2）`pnpm build` 的 ESM 產物不是位元組可重現的。** 連續 build 兩次，`dist/` 檔案清單相同、但有一個 chunk 的雜湊檔名不同（內容差在兩個 import 宣告的先後順序），引用它的 `index.js` 與 `components/admin-layout/index.js` 隨之不同。閘門實測值因此在每次 build 之間小幅浮動：button-only 10,834／10,842，full 66,173 到 66,825（約 1%）。
   - 影響：功能上沒有觀察到差異，門檻餘裕遠大於浮動。但 release 的 tag pipeline 會重新 build，發佈的 tarball 與 MR 驗過的不會位元組相同；AC-29 以 registry tarball 重跑閘門正好涵蓋這點。
   - 沒有處理：推測與 tsup 展開 `src/components/*/index.ts` 的順序有關，尚未證實。修正屬於 `tsup.config.ts`（S2）的範圍，交 orchestrator 決定是否另開項目。
7. **（S3）AC-11 的可達性定義不涵蓋 74 個每元件 entry 檔**（承上面第 1 點）。閘門依 AC 文字實作，沒有另外檢查這些檔案的 directive。它們不在任何 public entry 的 import 路徑上，受 AC-10 涵蓋。

## 尚未驗證

- **MR pipeline**：沒有 commit、沒有 push，`treeshake` job 沒有在 GitLab runner 上跑過。AC-22 的「job log 印出實測值與上限」「違規時 pipeline 變紅」只有本機與 docker 的等價證據（閘門輸出、反向對照、上面的負向確認）。Plan S4 要求的「刻意製造一次違規 commit 並確認 pipeline 變紅」**沒有做**。
- **AC-21 的 pipeline 層級**：`keyboard:browser`、`typecheck:react19`、`test:react19`、`frontend-compliance`、`publish:npmjs:dryrun` 都沒跑。`smoke:next` 與 `types:mixed-major` 在 S2 跑過，S3 到 S5 沒有重跑（這三個 slice 沒有改 `src/` 或 `tsup.config.ts`）。
- **`changeset:check`**：在工作樹直接跑 `pnpm changeset status --since=origin/main` 會失敗，因為 changeset 檔尚未 commit（changesets 只看已 commit 的檔案）。在暫存 clone 內把工作樹 commit 後執行，結果是 `@arkite-ui/core` minor。commit 之後需在真正的分支上再確認一次。
- **CI runner 架構與 cache**：docker 實跑是 arm64、全新安裝。amd64 runner 與帶 `node_modules/` cache 的情況沒有驗。
- **已發佈的 0.23.1 tarball**（AC-08 的另一半）：沒有從 registry 下載。S1 以工作樹在 `4868a7c` pack 出的 0.23.1 產物驗過紅燈；registry 那一份的對照依 Plan 留給 Verify。
- **`scripts/pre-deploy-check.sh`**：只驗語法，沒有完整執行。
- **`pnpm dev`（`tsup --watch`）與 Storybook**：沒有在新 config 下實跑（承 S2）。
- **React 19**：AC-17 的臨時腳本只在 React 18 下跑（承 S2）。
- **webpack／Turbopack 的尺寸**：依 non-goal 不做斷言。

## 收尾檢查（S3 到 S5 完成後，本機）

| 指令                                      | 結果                                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `pnpm lint`                               | 通過                                                                                            |
| `pnpm typecheck`                          | 通過                                                                                            |
| `pnpm test`                               | 通過，97 檔、1417 個測試                                                                        |
| `pnpm format:check`                       | 通過                                                                                            |
| `pnpm build`                              | 通過，`dist/` 368 個檔案                                                                        |
| `pnpm verify:treeshake`                   | 通過，七個情境 17 項檢查全綠                                                                    |
| `pnpm size`                               | 通過，三條                                                                                      |
| `./scripts/verify-changesets.sh`          | 通過 6、警告 3、失敗 0（警告：無 `.npmrc`、有待處理 changeset、版本等於最新 tag，都是既有性質） |
| `check-changes changes/`                  | 1 個 lifecycle change，錯誤 0                                                                   |
| `pnpm audit --prod`                       | 0 弱點                                                                                          |
| `pnpm vitest run src/api-surface.test.ts` | 通過；`api-report.txt` 相對 `main` 零 diff                                                      |
| `pnpm run generate:llms` 連跑兩次         | 兩次輸出相同                                                                                    |

S3 開工前的 baseline 與 S1 的 baseline 相同（`lint`、`typecheck`、`format:check`、`test`、`build`、閘門 button-only、`pnpm size` 五條全過），沒有既有失敗。

## 收斂比對（S1 到 S5）

| AC    | 狀態     | 依據                                                                                                                                           |
| ----- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | 已實作   | 閘門 button-only：禁止套件 0 個（改動前 35 個）                                                                                                |
| AC-02 | 已實作   | 閘門 button-only：10,842，上限 15,000                                                                                                          |
| AC-03 | 已實作   | 閘門 lazy-route：禁止套件 0 個；11,526，上限 16,000                                                                                            |
| AC-04 | 已實作   | 閘門 lazy-route：三個 Radix peer 都在 entry 靜態閉包之外的 chunk                                                                               |
| AC-05 | 已實作   | 閘門 isolation：209 個 runtime export 全數量到，39 組與 `bundle-isolation.txt` 一致，也與 Design 6.3 一致                                      |
| AC-06 | 已實作   | 閘門 full：66,668，上限 100,000。門檻校準問題見「偏差」第 5 點                                                                                 |
| AC-07 | 已實作   | 閘門 motion：13,466，上限 24,000。同上                                                                                                         |
| AC-08 | 部分     | 拿掉 `sideEffects` 的副本：閘門結束碼 1 並指出 AC-01／button-only（已進閘門）。registry 的 0.23.1 tarball 未下載驗證                           |
| AC-09 | 已實作   | 閘門 tarball-shape；`package.json` 的 `exports`、`sideEffects`、`files`、`main`、`module`、`types` 相對 `main` 零 diff                         |
| AC-10 | 已實作   | 閘門 tarball-shape：27 個路徑、519 個相對 specifier 全部可解析                                                                                 |
| AC-11 | 已實作   | 閘門 tarball-shape：client 可達 96 個檔都有 directive；pure-data 3 個檔都沒有                                                                  |
| AC-12 | 已實作   | 閘門 tarball-shape：`dist/index.js` 只有 93 個 import、1 個 export                                                                             |
| AC-13 | 已實作   | 閘門 tarball-shape：4 個路徑的 `import()` 與 `require()` 都是 `ERR_PACKAGE_PATH_NOT_EXPORTED`                                                  |
| AC-14 | 已實作   | 測試通過，`api-report.txt` 零 diff                                                                                                             |
| AC-15 | 已實作   | S2：209／209／209，名稱集合相等                                                                                                                |
| AC-16 | 已實作   | S2：五個 entry 可 `require`，只載入 `dist/index.cjs`                                                                                           |
| AC-17 | 已實作   | S2：built ESM 下 toast store 與 locale context 都是同一份                                                                                      |
| AC-18 | 已實作   | S2：宣告檔位元組相同；mixed-major 與兩種 `moduleResolution` 通過                                                                               |
| AC-19 | 已實作   | S2：`pnpm smoke:next` 四項全過（S3 到 S5 未重跑）                                                                                              |
| AC-20 | 已實作   | S2：無 react 環境可載入 `./theme`；`src/cli/theme.test.ts` 通過                                                                                |
| AC-21 | 部分     | 沒有既有 job 被移除或改 `allow_failure`（`.gitlab-ci.yml` 零刪除）；本機可跑的指令全過。MR pipeline 未執行                                     |
| AC-22 | 部分     | job 已定義，非 tag 的 MR 與 main 都跑、`allow_failure: false`、log 印實測值與上限；docker `node:22-alpine` 實跑通過。未在 GitLab pipeline 實跑 |
| AC-23 | 已實作   | `pnpm size` 只剩三條且通過                                                                                                                     |
| AC-24 | 已實作   | job 無 `id_tokens`、無 secret 變數、tag 不跑、只用 `--frozen-lockfile` 的相依；`workflow` 與三個 publish 區塊零 diff                           |
| AC-25 | 已實作   | `DESIGN.md` 的 `Imports and load budget` 涵蓋 (a) 到 (e)；Hard rule 第 1 條未動                                                                |
| AC-26 | 已實作   | 兩個生成檔含該段落；generator 冪等。「相對於已提交版本零 diff」要等 commit 之後才能驗                                                          |
| AC-27 | 已實作   | 三份文件 `grep 300` 無結果；`ARCHITECTURE.md` 描述每元件 ESM、CJS 單檔與新閘門                                                                 |
| AC-28 | 已實作   | minor changeset 涵蓋五項；`changeset status` 在暫存 clone 內回報 minor                                                                         |
| AC-29 | 不在範圍 | Release 階段，於 `05-release.md` 驗證                                                                                                          |

「已實作」指產物滿足該條件且開發者已自行確認；AC 的驗收仍由獨立驗證者執行。

## 下一步

1. **待 orchestrator 裁決**：AC-06、AC-07 的門檻是否依「偏差」第 5 點修訂（Proposal 層）。
2. **待 orchestrator 決定**：build 不可重現（「偏差」第 6 點）是否另開項目；`smoke/next/pnpm-lock.yaml` 的既有漂移是否另案處理。
3. Commit 之後：確認 `pnpm changeset status --since=origin/main` 與 `git diff --exit-code llms.txt llms-full.txt`；開 MR 讓 `treeshake` job 與既有 job 實跑（AC-21、AC-22）。
4. Verify 階段：獨立驗證者寫驗收測試；Design 第 11 節的定向突變；registry 的 0.23.1 tarball 對照（AC-08）。
5. 本機殘留：docker image `node:22-alpine` 是這次拉下來的，可自行移除。

## 2026-11-30 補記：Proposal revision 2 的門檻修訂（round-01 之後）

- Verify round-01 為 SHIP 後，依 Wilson 核准的 Proposal revision 2，把 full／motion 門檻由 100,000／24,000 改為 77,000／16,600。由 orchestrator 直接修改，沒有動 `src/` 或 `tsup.config.ts`。
- 改動檔案：`scripts/verify-tree-shaking.mjs`（兩個常數與檔頭註解）、`smoke/treeshake/README.md`、`CONTRIBUTING.md`、`ARCHITECTURE.md`、`DESIGN.md`；`llms.txt`／`llms-full.txt` 由 `pnpm run generate:llms` 重新產生。
- 本檔前文出現的 100,000／24,000 是 revision 1 當時的事實，保留不改。
- 尚未處理：round-01 觀察 O-1（ESM build 不可重現，成因是 tsup 展開 `entry` 陣列的順序不固定），等待決定。

## 2026-11-30 補記：round-01 觀察的修正（Wilson 核准）

- **O-1 build 不可重現（S2 實作修正）**：`tsup.config.ts` 的 ESM `entry` 由陣列加 glob 改為 key 排序固定的物件 `esmEntries`（以 `readdirSync('src/components').sort()` 產生）。連續 `pnpm build` 四次，`find dist -type f | sort | xargs shasum | shasum` 完全相同，`dist/` 仍為 368 個檔。比對方法即上述指令。
- **O-3 bundler 適用範圍**：`DESIGN.md`、`ARCHITECTURE.md`、`README.md`、changeset 註明 route 級拆分是以 Rollup（Vite）與 webpack（Next.js）量測；esbuild 自身的 bundler 仍把 lazy route 的 Radix 留在 entry。
- **O-6**：`DESIGN.md` 規則 4 的 public entry points 補上 `/eslint-config`、`/prettier-config`。
- `README.md` 的整庫門檻由 100 kB 改為 77 kB（Proposal revision 2 的漏改）。
- `llms.txt`／`llms-full.txt` 由 generator 重新產生。
- 未處理（留待閘門 B 裁決）：O-5 閘門小缺口、F1、F2。

## 2026-11-30 S7：CJS 共用狀態（Plan revision 2）

依 Proposal revision 3（AC-30、31、32、修訂後 AC-16）、Design 5.4、Plan S7。分支與工作樹同前，**尚未 commit、尚未 push**。

### 變更檔案（S7）

| 檔案                                       | 類型 | 內容                                                                                                                    |
| ------------------------------------------ | ---- | ----------------------------------------------------------------------------------------------------------------------- |
| `tsup.config.ts`                           | 修改 | 新增 `cjsSharedState` entry 組與 `sharedStateCjs` esbuild plugin；A-cjs 套 plugin；修正 chunk 名稱註解                  |
| `scripts/verify-tree-shaking.mjs`          | 修改 | 新增預設情境 `cjs-shared-state`（AC-30、AC-31、AC-16）；額外 link `jsdom`；AC-13 多探一個 `dist/shared/locale.cjs` 路徑 |
| `smoke/treeshake/src/cjs-shared-state.cjs` | 新增 | 情境用的 Node CJS probe（jsdom），只回報觀察值，判定在閘門                                                              |
| `smoke/treeshake/README.md`                | 修改 | 情境對照表與 probe 說明                                                                                                 |
| `.changeset/per-component-esm-split.md`    | 修改 | 新增 CJS 修正段落；更正「What stays the same」；「no bundler does worse」限定為量過的兩個情境並補整庫約多 4%            |
| `ARCHITECTURE.md`                          | 修改 | CJS layout 段改為「每 entry 一檔加共用狀態檔」；Size gates 補 `cjs-shared-state`；chunk 名稱說法更正                    |
| `CONTRIBUTING.md`                          | 修改 | Bundle Size Budget 段補 `cjs-shared-state` 情境與新增有狀態模組時要做的事                                               |
| `.gitlab-ci.yml`                           | 修改 | 只在 `treeshake` job 上方的註解加 5 行說明新情境；job 定義本身未動                                                      |
| `changes/.../03-build.md`、`README.md`     | 文件 | 本段；change README 只更新 Build 那一列                                                                                 |

沒有改：`package.json`（`exports`、`sideEffects`、`files`、`main`、`module`、`types`、`devDependencies` 都未動；`jsdom` 本來就是 devDependency）、`pnpm-lock.yaml`、`src/`、`DESIGN.md`、`README.md`、`scripts/generate-llms.mjs`。`DESIGN.md` 沒有描述 CJS 佈局的文字，`Imports and load budget` 段未動，所以 `llms.txt`／`llms-full.txt` 內容不變（`pnpm build` 重新產生後無差異）。

### Baseline（S7 動手前，工作樹含 S1–S5 與後續修正）

| 指令                | 結果                     |
| ------------------- | ------------------------ |
| `pnpm lint`         | 通過                     |
| `pnpm typecheck`    | 通過                     |
| `pnpm format:check` | 通過                     |
| `pnpm test`         | 通過，97 檔、1417 個測試 |
| `pnpm build`        | 通過，`dist/` 368 個檔案 |

沒有既有失敗。改 build 前記下 `dist/` 全部 368 個檔的 sha1，作為「ESM 產物逐檔相同」的比對基準。

### 紅燈 baseline（先加情境、後改 build；AC-32 的反向對照）

指令：`node scripts/verify-tree-shaking.mjs --scenario cjs-shared-state [--source <tgz>]`。兩個來源各跑一次，結束碼都是 **1**，情境輸出逐字相同：

- npmjs 的 0.23.1：`npm pack @arkite-ui/core@0.23.1` 取得的 `arkite-ui-core-0.23.1.tgz`（732,689 bytes）。
- 改 build 前的工作樹產物（`pnpm pack`，ESM 已拆檔、CJS 仍是兩個自足單檔）。

```text
── scenario: cjs-shared-state ──
  CommonJS: require('.') and require('./motion') share the toast store and locale
  render: {"message":"cjs-shared-state-toast","toastVisible":false,"toastCloseLabels":[],"modalCloseLabels":["Close"],"expected":{"toastClose":"關閉","modalClose":"關閉"},"fallback":{"toastClose":"Close","modalClose":"Close"},"storeToasts":1}
  ✗ AC-30 toast() from require('.') shows in AnimatedToastContainer from require('./motion'): container is empty; the store behind require('.') holds 1 toast(s) — two stores
✗ AC-30 violated in scenario "cjs-shared-state"
  ✗ AC-30 LocaleProvider from require('.') reaches components from require('./motion'): AnimatedModal close button reads ["Close"], expected "關閉" (zhTW)
✗ AC-30 violated in scenario "cjs-shared-state"
  ✓ AC-30 index.cjs, motion.cjs and every shared-state file start with "use client": dist/index.cjs, dist/motion.cjs
  ✓ AC-30 require('./motion') loads neither index.cjs nor an optional peer of the main entry: loads dist/motion.cjs
  ✓ AC-16 require('.') loads only index.cjs and the shared-state files from this package: dist/index.cjs
  ✗ AC-31 every name index.cjs and motion.cjs take from a shared-state file is exported by it: dist/index.cjs, dist/motion.cjs require(s) nothing under dist/shared/ — the state is bundled in
✗ AC-31 violated in scenario "cjs-shared-state"
  ✗ AC-31 motion.cjs has no createContext( or zustand create( call of its own: createContext( at line 249; zustand create( at line 670

Tree-shaking gate: FAIL (4 check(s))
```

### 實作事實

- `tsup.config.ts` 現在是四組 config：A-esm（不變）、A-cjs（`index`、`motion`，加 `esbuildPlugins: [sharedStateCjs]`，`dts: true` 不變）、新的共用狀態組（`format: ['cjs']`、entry `shared/locale` → `src/locale/index.ts`、`shared/toast-store` → `src/components/toast/toast-store.ts`、`"use client"` banner、不產生 dts、不套 plugin）、B（不變）。
- Plugin：`onResolve` 只看相對 specifier，以 `path.resolve(args.resolveDir, args.path)` 的絕對路徑判斷。等於 `src/locale` 或在其下的任何路徑 → external `./shared/locale.cjs`；等於 `src/components/toast/toast-store`（含 `.ts`）→ external `./shared/toast-store.cjs`。一個狀態模組對一個檔，沒有合併。
- 宣告檔仍由 A-esm（`.d.ts`）與 A-cjs（`.d.cts`）產生，兩個 public entry 在同一組設定內，`Drawer-CDezlRCG.d.ts`／`.d.cts` 仍在。

CJS 產物的新佈局：

| 檔案                          | bytes（改動前）    | `require` 的對象                                                                                                                                                                      |
| ----------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dist/index.cjs`              | 458,755（468,928） | `./shared/locale.cjs`、`./shared/toast-store.cjs`、`react`、`react/jsx-runtime`、`react-dom`、`clsx`、`tailwind-merge`、`lucide-react`、三個 Radix、`cmdk`、`@tanstack/react-virtual` |
| `dist/motion.cjs`             | 27,886（33,835）   | `./shared/locale.cjs`、`./shared/toast-store.cjs`、`react`、`react/jsx-runtime`、`react-dom`、`clsx`、`tailwind-merge`、`lucide-react`、`framer-motion`                               |
| `dist/shared/locale.cjs`      | 13,962（新增）     | `react`、`react/jsx-runtime`。export：`LocaleProvider`、`useLocale`、`enUS`、`zhTW`                                                                                                   |
| `dist/shared/toast-store.cjs` | 2,019（新增）      | `zustand`。export：`useToastStore`、`useImperativeToastStore`                                                                                                                         |

- `index.cjs` 不再直接 `require('zustand')`；`motion.cjs` 也不再。`motion.cjs` 不 `require('./index.cjs')`。
- `dist/` 由 368 個檔變 372 個（多兩個 `.cjs` 與兩個 `.map`）；tarball 771,820 → 773,445 bytes。
- `src/index.ts` 的 `export * from './locale'` 在 `index.cjs` 變成對 `./shared/locale.cjs` 的整包 re-export，名稱與先前相同。

`toastConfig` 與 `warned` 的調查（Design 5.4 最後一項）：

- `toastConfig`（`toast-api.ts` 的模組層級 `let`）：改動前後的 `motion.cjs` 都**不含**它（0 次出現；0.23.1 的 `motion.cjs` 也沒有）。`motion.cjs` 只經由 `../toast/Toast` 取用 `useToastStore`，`toast-api` 被 esbuild tree-shake 掉。`./motion` 的五個 export（`AnimatedModal`、`AnimatedDrawer`、`AnimatedToastContainer`、`useAnimatedToast`、`useReducedMotion`）都不讀寫它。只有 `index.cjs` 有一份，不需處理。
- `warned`（`src/utils/deprecate.ts` 的 `new Set()`）：`index.cjs` 與 `motion.cjs` 各一份，與 0.23.1 相同。依 Design 5.4 不處理。

`files`／`exports`：`files` 的 `dist` 已涵蓋 `dist/shared/`（tarball 內確認四個檔都在）；共用檔不在 `exports`，`require`／`import` `@arkite-ui/core/dist/shared/locale.cjs` 得到 `ERR_PACKAGE_PATH_NOT_EXPORTED`（已加進閘門 AC-13 的探測路徑）。`package.json` 未改。

### 閘門情境 `cjs-shared-state`

預設情境的第八個，排在最後；不經 bundler。閘門把 `smoke/treeshake/src/cjs-shared-state.cjs` 以子行程在暫存 app 內執行（每個模式一個行程，`require.cache` 從空開始），probe 只輸出 JSON，判定在閘門腳本。

| 檢查                  | 標示  | 作法                                                                                                                                                                                                   |
| --------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| toast 跨 entry        | AC-30 | jsdom + React：`require('.')` 的 `LocaleProvider`（`zhTW`）包住 `require('./motion')` 的 `AnimatedToastContainer`，呼叫 `require('.')` 的 `toast.success`，訊息須出現在 container 的 `role="alert"` 內 |
| locale 跨 entry       | AC-30 | 同一次渲染另放一個開啟的 `AnimatedModal`，其關閉鈕須是 zh-TW 字串；toast 有顯示時，toast 的關閉鈕也須是 zh-TW。Modal 不經 toast store，所以 context 分裂與 store 分裂會分開回報                        |
| directive             | AC-30 | `index.cjs`、`motion.cjs`、`dist/shared/*.cjs` 第一個語句都是 `"use client"`（TypeScript parser）                                                                                                      |
| `./motion` 獨立       | AC-30 | 新行程 `require('@arkite-ui/core/motion')` 後的 `require.cache`：不含 `dist/index.cjs`，也不含任何 optional peer 集合的套件                                                                            |
| `.` 的載入集合        | AC-16 | 新行程 `require('@arkite-ui/core')`：本套件內只載入 `dist/index.cjs` 與 `dist/shared/*.cjs`                                                                                                            |
| 名稱存在              | AC-31 | 以 parser 找出 `index.cjs`／`motion.cjs` 中綁定到共用檔的變數及其每個 `binding.name` 取用，與共用檔實際 `require` 後的 export 名稱比對；任一 entry 完全沒有取用共用檔時視為失敗（避免空過）            |
| 無自有 context／store | AC-31 | `motion.cjs` 內不得有 `createContext(` 呼叫，也不得對綁定到 `require("zustand")` 的變數呼叫 `create(`（含 esbuild 的 `(0, ns.fn)(…)` 形式）                                                            |

- 相依：`jsdom` 與套件的 dependency／peer 一樣，從 repo `node_modules` symlink 進暫存 app（`PROBE_TOOLING`）。沒有新增 devDependency，沒有碰 registry。
- Probe 行程固定 `NODE_ENV=development`：Vite build 會把本行程的 `NODE_ENV` 設成 `production`，子行程繼承後會載入沒有 `act` 的 React production build。第一次跑完整閘門時實際踩到（單獨跑該情境是綠的、排在打包情境之後就紅），已修。
- Probe 當掉時記為提出該檢查的那一條失敗（例如 `probe "render" crashed — TypeError: … is not a function`），其餘檢查照跑。
- 既有檢查的連動：AC-10 的相對 specifier 檢查本來就解析 `.cjs` 的 `require()`，不需改；數字由 519 個 specifier／178 檔變為 565／180。AC-11 的可達性從 ESM entry 出發，不受影響。

### 轉綠

`pnpm verify:treeshake`，結束碼 **0**，八個情境 24 項檢查全綠：

```text
── scenario: cjs-shared-state ──
  render: {"message":"cjs-shared-state-toast","toastVisible":true,"toastCloseLabels":["關閉"],"modalCloseLabels":["關閉"],…,"storeToasts":1}
  ✓ AC-30 toast() from require('.') shows in AnimatedToastContainer from require('./motion'): message rendered inside the container
  ✓ AC-30 LocaleProvider from require('.') reaches components from require('./motion'): close buttons read "關閉" (zhTW)
  ✓ AC-30 index.cjs, motion.cjs and every shared-state file start with "use client": dist/index.cjs, dist/motion.cjs, dist/shared/locale.cjs, dist/shared/toast-store.cjs
  ✓ AC-30 require('./motion') loads neither index.cjs nor an optional peer of the main entry: loads dist/motion.cjs, dist/shared/locale.cjs, dist/shared/toast-store.cjs
  ✓ AC-16 require('.') loads only index.cjs and the shared-state files from this package: dist/index.cjs, dist/shared/locale.cjs, dist/shared/toast-store.cjs
  ✓ AC-31 every name index.cjs and motion.cjs take from a shared-state file is exported by it: 44 named uses of dist/shared/locale.cjs, dist/shared/toast-store.cjs
  ✓ AC-31 motion.cjs has no createContext( or zustand create( call of its own: none
```

| 情境        | 本機（Node 25） | `node:22-alpine` | 上限   |
| ----------- | --------------- | ---------------- | ------ |
| button-only | 10,834          | 10,902           | 15,000 |
| lazy-route  | 11,524          | 11,585           | 16,000 |
| full        | 66,226          | 66,658           | 77,000 |
| motion      | 13,466          | 13,533           | 16,600 |

docker `node:22-alpine`（Node v22.23.5、linux arm64）依 job 步驟（`corepack enable && corepack prepare --activate`、`pnpm install --frozen-lockfile --ignore-scripts`、`pnpm run verify:treeshake`）全新安裝實跑：24 項全綠、結束碼 0；`pnpm run size` 通過。jsdom 在 musl 下可用。

### 與改動前 `dist/` 的比對

- 368 個既有檔中 364 個 sha1 相同。不同的只有 `index.cjs`、`index.cjs.map`、`motion.cjs`、`motion.cjs.map`；新增 4 個 `dist/shared/` 檔。
- **全部 ESM 產物（173 個 `.js` 與其 `.map`）逐檔相同。**
- 12 個宣告檔（AC-18 列的 10 個加 `Drawer-CDezlRCG.d.ts`／`.d.cts`）與 npmjs 0.23.1 tarball 內的同名檔 `cmp` 位元組相同。
- `pnpm build` 連續 3 次，`(cd dist && find . -type f | LC_ALL=C sort | xargs shasum) | shasum` 都是 `1b7e3112847f6b57956285492c3f9ac786421202`。

### 閘門自身的負向確認（開發者自檢，不是驗收測試）

對候選 tarball 解開的副本各做一種破壞，以 `--source <目錄> --scenario cjs-shared-state --scenario tarball-shape` 執行（副本在 repo 外）：

| 破壞                                                | 結果                                                   |
| --------------------------------------------------- | ------------------------------------------------------ |
| 拿掉 `dist/shared/locale.cjs` 的 `"use client"`     | AC-30 directive 失敗並指出該檔                         |
| 把 `toast-store.cjs` 的 export `useToastStore` 改名 | AC-30（render probe 當掉）與 AC-31 名稱檢查失敗        |
| 在 `motion.cjs` 加 `require("./index.cjs")`         | AC-30 失敗：載入 `dist/index.cjs` 與五個 optional peer |
| 刪掉 `dist/shared/toast-store.cjs`                  | AC-30、AC-16（probe 當掉）與 AC-10 失敗                |
| 在 `motion.cjs` 加一個 `createContext(` 呼叫        | AC-31 失敗並指出行號                                   |
| 在 `index.cjs` 加 `require("./motion.cjs")`         | AC-16 失敗                                             |

### 實作層決策（S7）

1. **Probe 是 fixture 檔，不是寫在閘門腳本內的字串。** 放在 `smoke/treeshake/src/`，隨既有機制複製進暫存 app；可讀、可被 Prettier 檢查。
2. **Locale 的判定另外渲染 `AnimatedModal`。** AC-30 的文字是「toast 的關閉按鈕使用 zh-TW 字串」，但 toast 不顯示時就沒有按鈕可讀，兩個共用檔的回歸會混在一起。Modal 只讀 locale，讓兩者各自有獨立的紅燈；toast 有顯示時仍照 AC 檢查它的關閉鈕。
3. **閘門內加了修訂後 AC-16 的檢查。** 閘門原本沒有 AC-16 的斷言；`require('.')` 的載入集合與「`./motion` 不載入 `index.cjs`」是同一個 probe 模式，成本是一次子行程。對 0.23.1 這條是綠的（只載入 `index.cjs`）。若認為 AC-16 不該進閘門，可移除該項，不影響其他檢查。
4. **AC-31 的名稱檢查要求兩個 entry 都至少取用一個共用檔。** 否則對「狀態又被打包回去」的產物會空過。
5. **AC-13 的探測路徑加上 `dist/shared/locale.cjs`。** 共用檔不進 `exports` 是 Design 5.4 的一部分。
6. **`.gitlab-ci.yml` 只動 `treeshake` job 上方的註解。** Job 定義、`workflow`、三個 publish 區塊未動（`git diff main` 仍是純新增、0 行刪除）。

### 三項小收尾（round-02 觀察）

1. changeset：「no bundler does worse than 0.23.1」改為限定在量過的兩個情境，並補「整庫全部使用時打包後約多 4%（63.5 kB → 66.2 kB gzip）」。
2. `tsup.config.ts` 與 `ARCHITECTURE.md` 的「chunk names … change per build」改為：同一份原始碼的 chunk 名固定，內容改變（因此每次 release）才會變。
3. 本檔 `based_on_plan_revision` 改為 2，並補本段。

### 偏差、新發現與限制（S7）

與 Design 5.4 沒有方向上的偏差，假設都成立，沒有需要回退的層級。

1. **Design 3.1 與不變量 I-9 的文字（「CJS 每個 entry 是自足的單檔」「`index.cjs`、`motion.cjs` 維持單檔」）以及第 8 節「CJS consumer 拿到的 `index.cjs` 與 0.23.1 相同」已與 revision 3 的 5.4 節不一致。** 屬 Design 文件的殘留，本次沒有改（Build 不改上游文件），請 orchestrator 決定是否在 Design 補一筆修訂。
2. **既有現象，不是本 change 造成**：在 jsdom 渲染 `AnimatedToastContainer` 時 React 印出 `Function components cannot be given refs … Check the render method of PopChild`（framer-motion 的 `AnimatePresence` `mode="popLayout"` 對 `AnimatedToastItem` 傳 ref）。ESM 與 CJS、0.23.1 都一樣，只是警告，不影響判定。是否另案處理交 orchestrator。
3. `index.cjs`／`motion.cjs` 不再與 0.23.1 位元組相同（Proposal revision 3 已載明）。deep-require `dist/index.cjs` 並自行搬移單檔的用法會壞；這本來就不是 public API。
4. 共用狀態檔的清單是手動維護的（`cjsSharedState`）。將來若有新的有狀態模組同時被 `.` 與 `./motion` 取用而沒加進去：context 或 zustand store 會被 AC-31 的 `motion.cjs` 檢查擋下；模組層級的 `let`／`Set` 這類狀態靜態檢查看不到，只有在行為上被情境涵蓋時才會紅。

### 尚未驗證（S7）

- **MR pipeline**：沒有 commit、沒有 push，`treeshake` job 的新情境沒有在 GitLab runner（amd64、帶 `node_modules/` cache）上跑過；只有本機與 docker arm64 全新安裝的證據。
- **React 19**：probe 只在 lockfile 的 React 18.3.1 下跑過。
- **真實 Jest consumer**：沒有在實際的 Jest（CJS）專案內驗證，只有 Node `require` + jsdom。
- **AC-17**：ESM 產物逐檔相同；另以同一支 probe 改成 `import()` 在暫存 app 跑過一次（toast 顯示、關閉鈕為「關閉」），屬臨時腳本，未進 repo。
- **AC-15**：以臨時腳本在暫存 app 確認 ESM 209、CJS 209、`api-report.txt` 209，名稱集合相等；`./motion` ESM／CJS 各 5 個、相等。閘門內沒有這條的斷言。
- `scripts/pre-deploy-check.sh` 仍未完整執行（承前）。

### 收尾檢查（S7 完成後，本機）

| 指令                                            | 結果                                                                                  |
| ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm lint`                                     | 通過                                                                                  |
| `pnpm typecheck`                                | 通過（`tsup.config.ts` 不在 `tsconfig` 的 include，另以 `tsc --noEmit` 單獨檢查通過） |
| `pnpm test`                                     | 通過，97 檔、1417 個測試（含 `src/api-surface.test.ts`）                              |
| `pnpm format:check`                             | 通過                                                                                  |
| `pnpm build` × 3                                | 三次 `dist/` 雜湊相同，372 個檔                                                       |
| `pnpm verify:treeshake`                         | 通過，八個情境 24 項                                                                  |
| `pnpm size`                                     | 通過，879 B／1.29 kB／2.85 kB                                                         |
| `pnpm smoke:next`                               | 四項全過；跑完已 `git checkout -- smoke/next/pnpm-lock.yaml`                          |
| `./scripts/verify-types-mixed-major.sh`         | 兩個 app 都通過                                                                       |
| `./scripts/verify-changesets.sh`                | 通過 6、警告 3、失敗 0（警告性質同前）                                                |
| `check-changes changes/`                        | 錯誤 0                                                                                |
| docker `node:22-alpine` 依 `treeshake` job 步驟 | 通過                                                                                  |

### 收斂比對（S7）

| AC              | 狀態   | 依據                                                                                                                                                                                                      |
| --------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-30           | 已實作 | 閘門 `cjs-shared-state`：toast 顯示、zh-TW 關閉鈕、三類 CJS 檔 directive、`./motion` 不載入 `index.cjs` 與 optional peer。0.23.1 同情境為紅                                                               |
| AC-31           | 已實作 | 閘門 `cjs-shared-state`：44 個具名取用都存在於共用檔的 export；`motion.cjs` 無 `createContext(`／zustand `create(`                                                                                        |
| AC-32           | 已實作 | npmjs 0.23.1 tarball 執行該情境結束碼 1 並印 `AC-30 violated in scenario "cjs-shared-state"`；候選 tarball 通過；情境在預設清單內，`treeshake` job 跑 `pnpm run verify:treeshake`。GitLab pipeline 未實跑 |
| AC-16（修訂後） | 已實作 | 五個 entry 都可 `require`（臨時腳本）；`require('.')` 載入 `dist/index.cjs` 加兩個 `dist/shared/*.cjs`，不含 `motion.cjs` 與 chunk（閘門）                                                                |
| AC-09           | 已實作 | `package.json` 未改；閘門 tarball-shape 兩項通過                                                                                                                                                          |
| AC-10           | 已實作 | 閘門：27 個路徑、565 個相對 specifier（180 檔，含 `.cjs` 對 `./shared/*.cjs`）全部可解析                                                                                                                  |
| AC-11           | 已實作 | 閘門：96 個檔有 directive、pure-data 3 個檔沒有（ESM 未變）                                                                                                                                               |
| AC-15           | 已實作 | 臨時腳本：ESM 209／CJS 209／report 209，名稱集合相等                                                                                                                                                      |
| AC-17           | 已實作 | ESM 產物逐檔相同；臨時 ESM probe 通過                                                                                                                                                                     |
| AC-18           | 已實作 | 10 個宣告檔（加兩個 `Drawer-*`）與 npmjs 0.23.1 位元組相同；`verify-types-mixed-major.sh` 通過。兩種 `moduleResolution` 的 `tsc` 本輪未重跑（宣告檔未變）                                                 |
| AC-19           | 已實作 | `pnpm smoke:next` 四項全過                                                                                                                                                                                |

「已實作」的意義同前：開發者已自行確認，驗收由獨立驗證者執行。

### 下一步

1. Verify round-03：獨立驗證 AC-30、31、32 與修訂後 AC-16，重驗 AC-15、17、18、19；建議的定向突變：從 `cjsSharedState` 拿掉 `shared/toast-store` 並讓 plugin 不再對應它（預期 AC-30、AC-31 紅）；把兩個共用檔合併成一個（預期 CJS export 變 210，AC-15 紅——閘門內沒有 AC-15 的斷言，需驗證者自己量）。
2. Orchestrator 決定：Design 3.1／I-9／第 8 節的殘留文字是否修訂；閘門內的 AC-16 檢查是否保留；`PopChild` ref 警告是否另案。
3. Commit 後：`pnpm changeset status --since=origin/main`、`git diff --exit-code llms.txt llms-full.txt`、MR pipeline 實跑。
