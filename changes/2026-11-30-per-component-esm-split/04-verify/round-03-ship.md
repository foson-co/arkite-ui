# 04 Verify round 03：CJS 共用狀態（S7）與回歸重驗

verdict: SHIP

based_on_proposal_revision: 3
based_on_design_revision: 3
based_on_plan_revision: 2

- 驗證者：獨立 agent，沒有參與 Build，也沒有寫 S7。依據是 `00-proposal.md` revision 3 的 AC（4.7 節 AC-30 到 32、修訂後的 AC-16）與 `01-design.md` 5.4 節、不變量 I-9、I-10；`03-build.md` 的 S7 段落只當線索。
- 日期：2026-11-30
- 範圍：round-02 SHIP 之後的 S7 與文字收尾。受 `tsup.config.ts` 影響的 AC 全部重跑。
- 沒有修改任何產品程式碼、AC 或實作檔。所有突變都在 repo 之外的副本上做。

## 被驗證的版本

| 項目                      | 值                                                                                                                                                                                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 基底 commit               | `4868a7c439ad8d5d0281b03b647a7860de853315` + **未 commit 的工作樹**                                                                                                                                                                                                                                |
| `git diff HEAD \| shasum` | `5dc949704efda6ceefcdae668941e2ea397ff96b`（開始與結束時相同；round-02 為 `8536739e…`）                                                                                                                                                                                                            |
| Untracked 檔              | `.changeset/per-component-esm-split.md`、`bundle-isolation.txt`、`scripts/verify-tree-shaking.mjs`、`smoke/treeshake/README.md`、`smoke/treeshake/src/{button-only.jsx,cjs-shared-state.cjs,full.js,lazy-route.jsx,lazy-route.route.jsx,motion.js}`、`changes/2026-11-30-per-component-esm-split/` |
| 候選 tarball              | 工作樹 `pnpm build` 後 `pnpm pack`，773,445 bytes、398 個檔（`dist/` 372 個），shasum `065a477d123fa21871a9420a3fc554cd98244a4c`                                                                                                                                                                   |
| 對照 tarball              | npmjs 的 `@arkite-ui/core@0.23.1`（本輪重新 `npm pack`），shasum `eb74cdc382fb683eeea0ae94e3b1b9ba587bcf44`                                                                                                                                                                                        |
| 本機環境                  | macOS arm64、Node 25.9.0、pnpm 10.28.2                                                                                                                                                                                                                                                             |
| CI 等價環境               | docker `node:22-alpine`（Node 22.23.5、linux arm64）                                                                                                                                                                                                                                               |

相對 round-02 驗證的工作樹（以 round-02 留下的副本逐檔比對），實際變動的檔案：`tsup.config.ts`、`scripts/verify-tree-shaking.mjs`、`smoke/treeshake/src/cjs-shared-state.cjs`（新增）、`smoke/treeshake/README.md`、`.changeset/per-component-esm-split.md`、`ARCHITECTURE.md`、`CONTRIBUTING.md`、`.gitlab-ci.yml`。其餘檔案與 round-02 位元組相同。

驗證用的腳本與 log 在 session scratchpad 的 `verify-r3/`（不是持久位置；重現所需的做法都寫在本檔）。本輪的 consumer 測試（`ac30.cjs`、`identity.cjs`、`shape.mjs`、`static.mjs`、`nopeer.cjs`、Jest／Vitest 測試、Next.js require 路徑的 e2e）都是本輪新寫的，沒有使用實作者的 probe 或閘門的程式碼；只有 ESM 的 `ac17.test.mjs` 與 `tsc` 設定沿用前兩輪驗證者的版本。

## 裁決

**SHIP**：沒有 FIX 級發現。

- AC-30、AC-31、AC-32 與修訂後的 AC-16 都有獨立的可執行證據，候選通過、npmjs 0.23.1 重現失敗。
- `ac-status.json` 仍有兩條 `passes: false`，原因與前兩輪相同：**AC-21** 需要 MR pipeline 實跑，**AC-29** 屬 Release 階段。
- 觀察 5 項（P-1 到 P-5），都不擋 SHIP。其中 **P-1 建議在合併前或下一個 change 補上**：repo 內沒有任何常駐檢查會比對 CJS 的 export 集合。

## AC-30（bug 類，三欄）

獨立 consumer：repo 之外的目錄，`pnpm install` 安裝 tarball 與全部 peer，非 `type: module`。每個環境各有一份裝候選、一份裝 npmjs 0.23.1。

### 現行行為（npmjs 0.23.1 重現失敗）

| 環境                                             | 結果                                                                                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| plain Node CJS + jsdom，React 18.3.1 與 19.3.1   | `toastShown: 0`、`storeToasts: 1`（toast 進了 `.` 的 store，`./motion` 的 container 是空的）；自訂 locale 字串沒有出現在 `AnimatedModal`；兩種載入順序相同 |
| `useAnimatedToast()`（`./motion`）               | `.` 的 `useToastStore` 看不到它發的 toast                                                                                                                  |
| Jest 29（jsdom、`@testing-library/react`）       | `Unable to find role="alert"`（React 18 與 19）                                                                                                            |
| Vitest 3（jsdom，以 `createRequire` 走 CJS）     | `Unable to find role="alert"`（React 18 與 19）                                                                                                            |
| Next.js 15.5.29，元件檔內以 `require()` 取用套件 | Chromium 內 toast 不出現，`AnimatedModal` 關閉鈕是 `Close`                                                                                                 |

### 預期行為（候選）

| 環境                                                                                             | 結果                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| plain Node CJS + jsdom，React 18.3.1 與 19.3.1；先載 `.` 與先載 `./motion` 各一次                | `toastShown: 1`、toast 的關閉鈕文字是 `關閉`、沒有 `Close`；自訂 locale 字串出現在 `AnimatedModal`；`useAnimatedToast().success()` 寫進 `.` 讀到的同一個 store |
| 同上，在 `node:22-alpine`（Node 22.23.5）內                                                      | 相同                                                                                                                                                           |
| Jest 29，`require` 寫法（React 18 與 19）                                                        | 通過；`require.resolve` 確認解析到 `dist/index.cjs`、`dist/motion.cjs`                                                                                         |
| Jest 29，`import` 寫法經 babel-jest（`@babel/preset-env`）轉成 `require`（React 18）             | 通過；同一份測試對 0.23.1 失敗                                                                                                                                 |
| Vitest 3，`createRequire`（React 18 與 19）                                                      | 通過                                                                                                                                                           |
| Next.js 15.5.29（webpack）：Server Component 與 client 元件都以 `require()` 取用 `.`／`./motion` | `next build` 成功；Chromium 內 Server Component `require` 來的 `Button` 有渲染、toast 顯示且關閉鈕為 `關閉`、`AnimatedModal` 關閉鈕為 `關閉`、console 零 error |

### 不得改變的行為

| 項目                                                | 結果 | 證據                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-15                                               | PASS | `shape.mjs`：ESM 209、CJS 209、`api-report.txt` 209，三個名稱集合相等；ESM 與 CJS 沒有任何值為 `undefined` 的 export；`./motion` 兩邊各 5 個且相等。React 18、19 與 Node 22、25 各一次                                                                                                                                                                                                                                             |
| AC-17                                               | PASS | plain Node ESM + jsdom（React 18.3.1 與 19.3.1）三個測試通過，zh-TW 與自訂字串都生效                                                                                                                                                                                                                                                                                                                                               |
| AC-18                                               | PASS | 10 個宣告檔 `cmp` 與 npmjs 0.23.1 位元組相同（`Drawer-CDezlRCG.d.ts`／`.d.cts` 也在）；`./scripts/verify-types-mixed-major.sh` 結束碼 0；獨立 consumer 的 `tsc --noEmit` 在 `bundler`、`node16`（ESM）、`node16`（`.cts`）下、React 18 與 19 型別各一次，結束碼都是 0                                                                                                                                                              |
| AC-09                                               | PASS | `exports` 8 個 key 且與 npmjs 0.23.1 deep-equal；`main`、`module`、`types`、`bin`、`files`、相依欄位相同；`sideEffects` 為 `["*.css"]`                                                                                                                                                                                                                                                                                             |
| 三類 CJS 檔的第一個語句是 `"use client"`            | PASS | `index.cjs`、`motion.cjs`、`shared/locale.cjs`、`shared/toast-store.cjs` 四個檔；`tokens.cjs`、`theme.cjs`、`tailwind-preset.cjs` 沒有 directive 且與 0.23.1 位元組相同。突變 M4 會紅                                                                                                                                                                                                                                              |
| `require('./motion')` 不載入 `index.cjs`            | PASS | 全新行程先 `require('./motion')`：本套件載入的檔恰為 `dist/motion.cjs`、`dist/shared/locale.cjs`、`dist/shared/toast-store.cjs`，`require.cache` 內沒有 `@radix-ui`、`cmdk`、`@tanstack` 的檔。突變 M5 會紅                                                                                                                                                                                                                        |
| 沒裝 optional peer 的環境仍可 `require('./motion')` | PASS | consumer 只裝 `react`、`react-dom`、`framer-motion`、`lucide-react`、`zustand`、`jsdom`；整個目錄以 tar 串流進 `node:22-alpine`（`--network none`，容器內沒有其他 `node_modules`）。五個 optional peer 的 `require.resolve` 都是 `MODULE_NOT_FOUND`；`require('./motion')` 成功、5 個 export、toast 可渲染；`require('.')` 因缺 `@radix-ui/react-popover` 而失敗。npmjs 0.23.1 在同樣環境的結果相同（只差載入檔只有 `motion.cjs`） |

備註：第一次在本機跑 no-peer 檢查時，測試自己的前置斷言失敗——scratchpad 上層目錄有前幾輪留下的 `node_modules`，Node 往上找得到 Radix。所以改用容器隔離，上表是容器內的結果。

## AC-31 `[property]`

獨立靜態檢查（`static.mjs`，以正規表示式掃 tarball，不用閘門的 AST 程式碼）：

- `index.cjs`、`motion.cjs` 對 `./shared/*.cjs` 的每個具名取用（`import_locale*.X`、`import_toast_store*.X`，共 60 處）都在該共用檔實際 `require` 後的 export key 內；這些 binding 沒有「整個物件傳出去」的用法；兩個 entry 都有 require 兩個共用檔，且沒有其他相對 require。
- `motion.cjs` 沒有 `createContext(`、沒有 zustand `create(`、沒有 `require("zustand")`、沒有 `require("./index.cjs")`。
- `var LocaleContext =` 只出現在 `shared/locale.cjs`；`var useToastStore =` 只出現在 `shared/toast-store.cjs`。
- 對 npmjs 0.23.1 同一支腳本失敗。

行為層 identity（`identity.cjs`，兩種載入順序、React 18／19、Node 22／25）：

- `require('.')` 與 `require('./motion')` 之後，`require.cache` 內本套件的檔恰為 `index.cjs`、`motion.cjs`、`shared/locale.cjs`、`shared/toast-store.cjs`，locale 與 toast-store 各一份；再以絕對路徑 require 共用檔不會多出實例。
- `core.LocaleProvider`、`core.useLocale`、`core.zhTW`、`core.enUS` 與共用檔的 export 是同一個物件參照；`core.useToastStore` 與共用檔的是同一個；`core.toast.info()` 之後由共用檔的 store 讀得到。
- `shared/toast-store.cjs` 的 `useImperativeToastStore` 沒有出現在 `.` 的 export（維持 209 個）。

突變見下表（M1、M2a、M2b、M6a、M6b、M8 都會紅）。

## AC-32

| 檢查                                                                                           | 結果                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node scripts/verify-tree-shaking.mjs --source <npmjs 0.23.1 tgz> --scenario cjs-shared-state` | 結束碼 1；輸出 `✗ AC-30 violated in scenario "cjs-shared-state"`（toast 與 locale 各一條）與 `✗ AC-31 violated …`（`createContext( at line 249; zustand create( at line 670`）                                           |
| 同上，不指定情境（全部預設情境）                                                               | 結束碼 1，11 項失敗，含 AC-01、02、03、04、05、12、30、31                                                                                                                                                                |
| 對候選 tarball（`--source` 與預設的 `pnpm pack` 各一次）                                       | 結束碼 0，`cjs-shared-state` 七項全過                                                                                                                                                                                    |
| 情境在預設清單內                                                                               | `SCENARIOS` 物件含 `cjs-shared-state`，未帶 `--scenario` 時取 `Object.keys(SCENARIOS)`；不帶參數的執行輸出中有該情境                                                                                                     |
| CI job `treeshake` 會跑到                                                                      | job 的 `script` 是 `pnpm run verify:treeshake`，即 `pnpm build && node scripts/verify-tree-shaking.mjs`（無參數）。在 `node:22-alpine` 內依 job 的 `before_script` 與 `script` 實跑：`Tree-shaking gate: PASS`，含該情境 |

## 修訂後的 AC-16

- 五個 entry（`.`、`./motion`、`./tailwind`、`./theme`、`./tokens`）都能 `require`。
- 全新行程 `require('@arkite-ui/core')` 之後，本套件載入的 `.cjs` 恰為 `dist/index.cjs`、`dist/shared/locale.cjs`、`dist/shared/toast-store.cjs`；沒有 `motion.cjs`，沒有 chunk。
- npmjs 0.23.1 在同一個斷言下失敗（只有 `index.cjs`），確認斷言驗的是新佈局。

## 逐條 AC 結果

| AC             | 結果       | 證據                                                                                                                                                                                                                                                                                                    |
| -------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 到 AC-07 | PASS       | 閘門全情境重跑。本機：10,834／11,524／66,226／13,466，AC-05 為 209 個 export、39 組；`node:22-alpine`：10,902／11,585／66,658／13,533。與 round-02 的數字完全相同（ESM 產物沒有變，見下）                                                                                                               |
| AC-08          | PASS       | 閘門內建 reverse-control 通過（本機與 alpine）；npmjs 0.23.1 tarball 結束碼 1 且含 `AC-01 violated in scenario "button-only"`                                                                                                                                                                           |
| AC-09          | PASS       | 見 AC-30 表                                                                                                                                                                                                                                                                                             |
| AC-10          | PASS       | 獨立：指標路徑都存在；`dist/` 下 `.js`／`.cjs` 的 565 個相對 specifier 全部解析到 tarball 內，其中 46 個是 `.cjs` 對 `./shared/*.cjs` 的 require。閘門：565 個、180 個檔。突變 M10（tarball 少了 `shared/locale.cjs`）閘門以 AC-10 變紅                                                                 |
| AC-11          | PASS       | 獨立：client 可達 96 個檔第一個語句都是 `"use client"`；pure-data 可達 3 個檔沒有                                                                                                                                                                                                                       |
| AC-12          | PASS       | 獨立：`dist/index.js` 去掉 directive、import、export 宣告後沒有剩餘語句；閘門 93 imports、1 exports                                                                                                                                                                                                     |
| AC-13          | PASS       | 獨立：11 個未匯出路徑（含 `dist/shared/locale.cjs`、`dist/shared/toast-store.cjs`、`shared/locale.cjs`、`dist/index.cjs`、`dist/motion.cjs`）的 `import()` 與 `require()` 都是 `ERR_PACKAGE_PATH_NOT_EXPORTED`；alpine 的無 react 容器內亦同                                                            |
| AC-14          | PASS       | `pnpm vitest run src/api-surface.test.ts` 通過；`git diff main --quiet -- api-report.txt` 為 0                                                                                                                                                                                                          |
| AC-15          | PASS       | 見 AC-30 表                                                                                                                                                                                                                                                                                             |
| AC-16          | PASS       | 見上節                                                                                                                                                                                                                                                                                                  |
| AC-17          | PASS       | 見 AC-30 表                                                                                                                                                                                                                                                                                             |
| AC-18          | PASS       | 見 AC-30 表                                                                                                                                                                                                                                                                                             |
| AC-19          | PASS       | `pnpm smoke:next` 結束碼 0，四項檢查全過；跑完後 `dist/` 雜湊不變                                                                                                                                                                                                                                       |
| AC-20          | PASS       | `node:22-alpine`、`--network none`、只有本套件：`import('react')` 為 `ERR_MODULE_NOT_FOUND`，`import('@arkite-ui/core/theme')` 成功且四個函式都在，CJS 的 `./theme`、`./tokens` 亦可載入；`src/cli/theme.test.ts` 通過                                                                                  |
| AC-21          | **未驗證** | Pipeline 沒有實跑。解析後的 YAML 物件與 round-02 deep-equal；去掉 `treeshake` 後與 `main` deep-equal；13 個指定 job 都在且無 `allow_failure: true`。本機 `lint`、`typecheck`、`test`（97 檔 1417 個）、`format:check`、`audit --prod`、`build`、`smoke:next` 通過                                       |
| AC-22          | PASS       | Job 定義與 round-02 相同；alpine 內依 job 指令實跑通過，log 印出四個情境的實測值與上限以及 `cjs-shared-state` 的七項。違規時結束碼 1 由本輪突變確認。GitLab runner 上未實跑                                                                                                                             |
| AC-23          | PASS       | `pnpm size` 三條通過（`tokens.js` 1.29 kB、`theme.js` 2.85 kB）                                                                                                                                                                                                                                         |
| AC-24          | PASS       | `git diff main --numstat -- .gitlab-ci.yml` 是 `42 0`（0 行刪除）；相對 round-02 只多 5 行註解；`treeshake` job 無 `id_tokens`、`secrets`、`variables`，tag → never，`allow_failure: false`，唯一安裝是 `--frozen-lockfile`；去掉該 job 後整份與 `main` deep-equal（含 `workflow` 與三個 publish 區塊） |
| AC-25、AC-26   | PASS       | `DESIGN.md`、`scripts/generate-llms.mjs`、`llms.txt`、`llms-full.txt` 與 round-02 位元組相同；`pnpm run generate:llms` 重跑後兩個 llms 檔 shasum 不變。「相對於已提交版本 diff 為空」要等 commit 後才成立                                                                                               |
| AC-27          | PASS       | 三份文件沒有 300 KB 的說法；`ARCHITECTURE.md` 的 CJS 段改為「每個 entry 一檔加共用狀態檔」，內容與產物一致（見「文件」）。小出入見 P-3                                                                                                                                                                  |
| AC-28          | PASS       | changeset 為 minor；五項必要內容都在；新增的 CJS 修正段與實測一致；`./scripts/verify-changesets.sh` 失敗 0、警告 3                                                                                                                                                                                      |
| AC-29          | **未驗證** | Release 階段                                                                                                                                                                                                                                                                                            |
| AC-30          | PASS       | 見專節                                                                                                                                                                                                                                                                                                  |
| AC-31          | PASS       | 見專節                                                                                                                                                                                                                                                                                                  |
| AC-32          | PASS       | 見專節                                                                                                                                                                                                                                                                                                  |

既有測試沒有回歸：`pnpm lint`、`typecheck`、`test`（97 檔、1417 個）、`format:check`、`size`、`audit --prod`（0 弱點）、`./scripts/verify-changesets.sh` 結束碼都是 0。

## 沒有回歸：產物

比對指令：`(cd dist && find . -type f | LC_ALL=C sort | xargs shasum)`。

| 檢查                                                           | 結果                                                                                                                                                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| repo 內連續 `pnpm build` 5 次                                  | 5 次相同，整體雜湊 `1b7e3112847f6b57956285492c3f9ac786421202`；`pnpm smoke:next` 內含的第 6 次也相同                                                                                              |
| 逐檔對 round-02 留下的 368 行雜湊清單                          | 差異只有 `index.cjs`、`index.cjs.map`、`motion.cjs`、`motion.cjs.map` 四個檔內容改變，加上新增的 `shared/` 四個檔。全部 ESM `.js`、`.js.map`、宣告檔、pure-data 的 `.cjs` 共 364 個檔**逐檔相同** |
| repo 之外的副本（獨立 `pnpm install --frozen-lockfile`）       | 對照組 M0 的 ESM 檔與 repo 逐檔相同                                                                                                                                                               |
| 副本把 CJS 的 plugin 拿掉後 build（M1）、以及 M2a、M2b、M3、M4 | ESM 檔仍與 repo 逐檔相同。S7 的設定對 ESM 產物沒有影響                                                                                                                                            |
| docker `node:22-alpine` 連續 5 次 build                        | 5 次相同，而且 372 個檔的雜湊與 macOS **逐檔相同**                                                                                                                                                |

CJS 檔的大小：`index.cjs` 458,755、`motion.cjs` 27,886、`shared/locale.cjs` 13,962、`shared/toast-store.cjs` 2,019。

## 突變結果

全部在 repo 之外的副本（`verify-r3/wt`）上執行，每個突變之後從 repo 還原。每個突變都跑：閘門全部預設情境、`src/api-surface.test.ts`，以及把突變後的 `dist/` 換進獨立 consumer 後的四支驗證者腳本（`static.mjs`、`identity.cjs`、`ac30.cjs`、`shape.mjs`）。

| 突變                                                                           | 閘門                                                                                            | 驗證者的獨立測試                                                                    | 結論                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------- |
| M0 不改（對照組）                                                              | 通過                                                                                            | 全過                                                                                | —                                |
| M1 把 plugin 從 CJS build 拿掉                                                 | 紅：AC-30（toast、locale）、AC-31（兩條）                                                       | `static`、`identity`、`ac30` 紅                                                     | 抓到                             |
| M2a plugin 漏掉 locale                                                         | 紅：AC-30（locale；toast 與 modal 的關閉鈕都是 `Close`）、AC-31（`createContext( at line 249`） | `static`、`identity`、`ac30` 紅                                                     | 抓到，且只報 locale              |
| M2b plugin 漏掉 toast-store                                                    | 紅：AC-30（toast）、AC-31（`zustand create( at line 463`）                                      | `static`、`identity`、`ac30` 紅                                                     | 抓到，且只報 store               |
| **M3 兩個共用檔合併成一個**                                                    | **通過（結束碼 0）**；`api-surface` 也通過                                                      | `shape` 紅：CJS 210 個 export（`210 !== 209`）；`static`、`identity` 紅（佈局斷言） | **只有驗證者的腳本抓到**，見 P-1 |
| M4 共用檔拿掉 `"use client"`                                                   | 紅：AC-30（`no directive: dist/shared/locale.cjs; dist/shared/toast-store.cjs`）                | `static` 紅                                                                         | 抓到                             |
| M5 `motion.cjs` 改 require `./index.cjs`（build 後改寫產物）                   | 紅：AC-30（`loads dist/index.cjs; loads @radix-ui/react-popover; …`）、AC-31                    | `static` 紅                                                                         | 抓到                             |
| M6a 新增有 `createContext` 的模組，`Modal` 與 `AnimatedModal` 都用，不加進清單 | 紅：AC-31（`createContext( at line 49`）                                                        | `static` 紅                                                                         | 抓到                             |
| M6b 同上，改成 zustand `create`                                                | 紅：AC-31（`zustand create( at line 49`）                                                       | `static` 紅                                                                         | 抓到                             |
| M7 同上，改成模組層級 `let`                                                    | 通過                                                                                            | 全過                                                                                | 沒抓到，如實作者自述。見 P-2     |
| M8 共用檔的 export 改名（`useLocale` → 別名；build 後改寫產物）                | 紅：AC-30（render probe 崩潰）、AC-31（`not exported: dist/index.cjs takes useLocale …`）       | 四支全紅                                                                            | 抓到                             |
| M9 依文件只把新模組加進 `cjsSharedState`（M6a 加一行 entry）                   | 紅：AC-31（`createContext( at line 49`）                                                        | `static` 紅                                                                         | 抓到；文件的指引不完整，見 P-3   |
| M10 tarball 少了 `dist/shared/locale.cjs`（build 後刪檔）                      | 紅：AC-10、AC-16、AC-30                                                                         | 四支全紅                                                                            | 抓到                             |

Round-01、round-02 的突變（門檻、entry 清單、banner、快照、CI 定義）沒有重做：ESM 產物逐檔相同，閘門既有情境的程式碼相對 round-02 只有三行非新增的變動（`run()` 多一個 `env` 參數、相依清單多 link `jsdom`）。

## CI 定義

- `git diff main -- .gitlab-ci.yml`：42 行新增、0 行刪除。
- 相對 round-02 的檔案：只多 5 行註解（說明 `cjs-shared-state` 情境）。
- 以 `js-yaml` 解析：目前的檔與 round-02 的檔 deep-equal；去掉 `treeshake` 後與 `main` deep-equal。
- Pipeline 沒有實跑（AC-21 未驗證）。

## 文件

| 敘述                                                                                                                                  | 實測                                                                                                                                         | 一致       |
| ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| changeset：CJS 下兩個 entry 共用 toast store 與 locale context；先前 `toast()` 不顯示、`LocaleProvider` 無效                          | AC-30 的現行／預期兩欄                                                                                                                       | 是         |
| changeset：「for example Jest in its default CommonJS mode」                                                                          | Jest 29 實測，0.23.1 失敗、候選通過                                                                                                          | 是         |
| changeset：「every export and its types (identical in ESM and CommonJS), the `exports` map, `sideEffects` and the declaration files」 | AC-15、AC-09、AC-18                                                                                                                          | 是         |
| changeset：`index.cjs`／`motion.cjs` 不再自足，require `dist/shared/` 的內部檔                                                        | 產物如此                                                                                                                                     | 是         |
| changeset：「`require('@arkite-ui/core/motion')` still does not load the main entry or need its optional peers」                      | 無 optional peer 的容器實測                                                                                                                  | 是         |
| changeset：兩個量過的情境沒有 bundler 變差；整庫全用約多 4%（63.5 kB → 66.2 kB）                                                      | 閘門 full：0.23.1 是 63,548、候選 66,226（+4.2%）。Round-02 的 N-2 已解決                                                                    | 是         |
| changeset：`dist/shared/**` 不在 `exports`                                                                                            | AC-13                                                                                                                                        | 是         |
| `ARCHITECTURE.md` CJS layout 段                                                                                                       | 檔名、內容（`LocaleContext`、zustand store）、plugin、不合併的理由（M3 實測多一個 export）、`motion.cjs` 不 require `index.cjs` 都與產物一致 | 是         |
| `ARCHITECTURE.md`：「built by three tsup configs」                                                                                    | `tsup.config.ts` 現在是四組                                                                                                                  | 否，見 P-3 |
| `CONTRIBUTING.md`、`smoke/treeshake/README.md` 對 `cjs-shared-state` 的描述                                                           | 與閘門行為一致                                                                                                                               | 是         |

殘留搜尋：對 repo（排除 `changes/`、`node_modules`、`dist`、`CHANGELOG.md`、lockfile）搜尋 `self-contained`、`single file`、`單檔`、`byte-identical`、`位元組`、`index.cjs`、`CommonJS`、`CJS`，沒有任何「CJS 是單一自足檔」或「`index.cjs` 與 0.23.1 相同」的敘述。Round-02 版本中的三處（`tsup.config.ts` 註解、`ARCHITECTURE.md`、changeset）都已改掉。

## 對抗審查

| 問題                                                                                   | 結果                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `require('.')` 多載入兩個檔，對 Jest、bundler 的 CJS 路徑、Next 的 `require` condition | Jest 29、Vitest 3、Next.js 15.5.29（webpack）都實測可用。相對 require 從 `index.cjs` 的實際位置解析，`moduleNameMapper` 指到 `dist/index.cjs` 不受影響。沒有找到實際風險                                                                                                                                                                            |
| `dist/shared/*.cjs` 帶 `"use client"` 在 RSC 下是否合理                                | Next 15.5 內 Server Component 以 `require('@arkite-ui/core')` 取用 `Button`，build 成功、頁面有渲染、console 零 error。共用檔含 `createContext` 與 hook，標成 client module 與 `index.cjs` 一致                                                                                                                                                     |
| esbuild 的 `__reExport` 與 Node 的 CJS 具名 export 偵測                                | `index.cjs` 結尾的註記是 `0 && (module.exports = { …, ...require("./shared/locale.cjs") })`。在 Node 22.23.5 與 25.9.0 以 `import()` 載入 `index.cjs` 檔案：偵測到 209 個具名 export，缺 0 個，`LocaleProvider`、`useLocale`、`zhTW`、`enUS` 都在。plain Node 的 `import { LocaleProvider } from '@arkite-ui/core'` 走 `import` condition，不受影響 |
| Sourcemap                                                                              | 四個 `.cjs` 都有 `.map` 且結尾的 `sourceMappingURL` 正確。`index.cjs.map` 89 個 source、`motion.cjs.map` 9 個，都不再列 `src/locale/*`；`shared/locale.cjs.map` 列 4 個 `../../src/locale/*`，`shared/toast-store.cjs.map` 列 1 個；全部帶 `sourcesContent`                                                                                         |
| Plugin 的路徑比對                                                                      | 以解析後的絕對路徑比對，`src/locale/` 下任何深層 import 都導向同一個共用檔；經 `components/toast/index.ts` 轉手的 import 最後仍是 `./toast-store`，會被攔到。產物中 `LocaleContext` 與 `useToastStore` 各只定義一次                                                                                                                                 |
| 範圍外改動                                                                             | 沒有。相對 round-02 變動的 8 個檔都屬於 S7 或派工說明的文字收尾；`package.json`、`pnpm-lock.yaml`、`src/`、`DESIGN.md`、`README.md`、llms 檔、`scripts/generate-llms.mjs`、`scripts/pre-deploy-check.sh`、`bundle-isolation.txt` 與 round-02 位元組相同                                                                                             |

## FIX 清單

無。

## 觀察（不擋 SHIP）

### P-1 沒有任何常駐檢查會比對 CJS 的 export 集合（AC-15）

Design 5.4 與 `tsup.config.ts` 的註解都點名「合併成單一共用檔會多出 public export」這個失敗模式，但 repo 內沒有任何會因此變紅的檢查。

重現（在 repo 的副本上）：

1. 新增 `src/shared-state.ts`，內容是 `export * from './locale'` 與 `export * from './components/toast/toast-store'`。
2. `tsup.config.ts`：`cjsSharedState` 改成只有 `'shared/state': 'src/shared-state.ts'`，`sharedStateFile` 的兩個回傳值都改成 `'./shared/state.cjs'`。
3. `pnpm build && node scripts/verify-tree-shaking.mjs`：`Tree-shaking gate: PASS`，結束碼 0。`pnpm vitest run src/api-surface.test.ts` 也通過。
4. `node -p "Object.keys(require('./dist/index.cjs')).length"`：210（多出 `useImperativeToastStore`），ESM 仍是 209。

不列 FIX 的理由：候選本身符合 AC-15；這個突變屬於非 `[property]` 的 AC，而且驗證者的獨立測試抓得到；沒有 AC 要求閘門涵蓋 AC-15（AC-22 列的是 AC-01 到 07、09 到 13，AC-32 只要求 `cjs-shared-state` 情境）。前兩輪對「AC-24 沒有常駐檢查」也是同樣處理。

建議：`cjs-shared-state` 情境已經在子行程內 `require('.')`，加一項「CJS 的 export 名稱集合等於 `api-report.txt` 的 runtime export」成本很低，可以在合併前補，或開後續 change。是否要補由協調者決定。

### P-2 模組層級 `let`／`Set` 的重複，靜態檢查看不到

- M7（新模組用模組層級 `let`，兩個 entry 都用，不加進清單）：閘門通過，驗證者的測試也全過。這與實作者的自述一致。
- 候選中已經有一個這類重複：`src/utils/deprecate.ts` 的 `warned`（`new Set()`）在 `index.cjs` 與 `motion.cjs` 各有一份（`grep -n "var warned" dist/index.cjs dist/motion.cjs`）。Design 5.4 已明寫不處理（同一則 deprecation 警告在 CJS 下最多各印一次），所以不是缺陷；但不變量 I-10 的文字是「每個有模組層級狀態…的模組只存在於一個檔」，照字面並不成立，建議在 I-10 補上這個例外。
- `toast-api.ts` 的 `toastConfig` 只在 `index.cjs`（`motion.cjs` 出現 0 次），沒有重複。

### P-3 文件的兩處小出入

- `ARCHITECTURE.md` 的 Entry Points 一行仍寫「built by three tsup configs」，`tsup.config.ts` 現在是四組（多了共用狀態檔那一組）。
- `ARCHITECTURE.md`、`CONTRIBUTING.md` 與 `tsup.config.ts` 的註解都說新增有狀態的共用模組時「加進 `cjsSharedState`」。只做這一步不夠：plugin 的 `sharedStateFile()` 是寫死 `LOCALE_DIR` 與 `TOAST_STORE` 兩個路徑，沒有從 `cjsSharedState` 推導。M9 照文件只加 entry，結果多了一個沒人 require 的 `dist/shared/probe.cjs`，閘門仍以 AC-31 變紅（`createContext( at line 49`）。因為閘門會紅，照做的人不會靜默出錯，但紅燈訊息沒有指出要改 `sharedStateFile()`。建議文件補一句，或讓 plugin 由 `cjsSharedState` 推導。

### P-4 同一個行程混用 ESM 與 CJS 時仍是兩份狀態

`import('@arkite-ui/core')` 與 `require('@arkite-ui/core')` 拿到的 `useToastStore`、`LocaleProvider` 不是同一個物件（候選與 0.23.1 都是 `false`）。這是 dual package 的固有性質，不在任何 AC 內，也不是本 change 造成的；changeset 寫的是「loaded with `require`」，沒有過度宣稱。只記錄。

### P-5 Change 的 `README.md` 狀態文字

「狀態」一行仍寫「實作中」，Verify 一列寫「S7 完成後進 round-03」。驗證者不能改，交給協調者。

### 前兩輪觀察的現況

| 觀察                                                  | 現況                                                                             |
| ----------------------------------------------------- | -------------------------------------------------------------------------------- |
| Round-02 N-1（`00-proposal.md` 的 `revision:` 行）    | 已解決，現在是 `revision: 3`                                                     |
| Round-02 N-2（changeset 的「no bundler does worse」） | 已解決，限定為兩個量過的情境並補上整庫約多 4%                                    |
| Round-02 N-3（可重現性沒有常駐檢查）                  | 沒有變動                                                                         |
| Round-02 N-4（chunk 名稱「每次 build 都變」的說法）   | 已解決，`tsup.config.ts` 與 `ARCHITECTURE.md` 改為「同樣的原始碼得到同樣的名稱」 |
| Round-01 O-4、O-5                                     | 沒有變動，本輪沒有重做相關突變                                                   |

## 未驗證範圍

- **GitLab pipeline**：沒有 push，`treeshake` 與所有既有 job 都沒有在 runner 上跑（AC-21；AC-22 只有容器等價證據）。`keyboard:browser`、`typecheck:react19`、`test:react19`、`frontend-compliance`、`changeset:check`、`publish:npmjs:dryrun` 本機也沒有跑。
- **amd64 runner 與帶 `node_modules/` cache 的 job**：容器實跑是 arm64、全新安裝。
- **AC-26 的最後一句**：要等 commit 之後 `git diff --exit-code llms.txt llms-full.txt`。
- **AC-29**：Release 階段。
- **Jest 30、Vitest 4、Jest 的 ESM 模式**：只測了 Jest 29（CJS）與 Vitest 3（`createRequire`）。React 19 的 Jest 只跑了 `require` 寫法，babel 轉換的 `import` 寫法只在 React 18 跑。
- **Turbopack、Next 16、webpack 單獨使用的 CJS 路徑、其他 SSR 框架**：只測了 Next.js 15.5.29（webpack）。
- **Round-01、round-02 的突變**：沒有重做，理由見「突變結果」。
- **Windows 上的 build**（plugin 以 `path.sep` 比對路徑）：沒有量。
- **容器內閘門的結束碼**：容器內的指令把閘門輸出接到 `grep`，沒有直接取得結束碼；判定依據是輸出的 `Tree-shaking gate: PASS` 與每一項的 `✓`。
- **`scripts/pre-deploy-check.sh` 完整執行**與 **Storybook build**：沒有跑（本輪沒有變動）。

## 收尾狀態

- `git status` 相對開始前只多出本檔，以及 `ac-status.json` 的修改（兩者都在原本就 untracked 的 `changes/` 內）。`smoke/next/pnpm-lock.yaml` 在 `pnpm smoke:next` 後已還原。
- `git diff HEAD | shasum` 結束時仍是 `5dc949704efda6ceefcdae668941e2ea397ff96b`。
- 沒有 commit、push，沒有觸發 pipeline，也沒有對 GitHub 或 GitLab 寫入。
