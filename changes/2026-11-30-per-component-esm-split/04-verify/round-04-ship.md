# 04 Verify round 04：閘門新增的 AC-15 檢查（小範圍重驗）

verdict: SHIP

based_on_proposal_revision: 3
based_on_design_revision: 3
based_on_plan_revision: 2

- 驗證者：獨立 agent，沒有參與 Build，也沒有寫這項檢查。依據是 `00-proposal.md` revision 3 的 AC-15、AC-30（不得改變的行為）與 AC-32。
- 日期：2026-11-30
- 範圍：只驗 round-03 SHIP 之後 `scripts/verify-tree-shaking.mjs` 的 `checkCjsSharedState()` 新增的 AC-15 檢查（回應 round-03 觀察 P-1）。其他 AC 沒有重驗，沿用 round-03 的結論。
- 沒有修改 `src/`、`scripts/` 或任何 AC。突變只暫時改 `dist/` 與 `tsup.config.ts`，都已還原。

## 被驗證的版本

| 項目                              | 值                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 基底 commit                       | `4868a7c439ad8d5d0281b03b647a7860de853315` + **未 commit 的工作樹**                                           |
| `scripts/verify-tree-shaking.mjs` | shasum `333c7ea75af20ccf513850113310b4de77c86a38`（untracked；開始與結束時相同）                              |
| `tsup.config.ts`                  | shasum `720e171460d405d0ebb7fb8c722d296e4bb111ac`（開始與結束時相同；與 round-03 留下的副本位元組相同）       |
| `dist/`                           | 整體雜湊 `1b7e3112847f6b57956285492c3f9ac786421202`（與 round-03 相同；開始、每次突變還原後、結束時都是此值） |
| `git diff HEAD \| shasum`         | 結束時 `10f60c8a871cb5d742278600dd04b90e14b8a574`。開始時取到的是 `420e89c6…`，原因見觀察 O-5                 |
| 對照 tarball                      | npmjs 的 `@arkite-ui/core@0.23.1`，shasum `eb74cdc382fb683eeea0ae94e3b1b9ba587bcf44`（round-03 下載的那一份） |
| 本機環境                          | macOS arm64、Node 25.9.0                                                                                      |

相對 round-03 留下的工作樹副本，tracked 檔只有 `ARCHITECTURE.md`（2 行）與 untracked 的 `smoke/treeshake/README.md`（1 列）不同，都是補上這項檢查的說明；其餘 tracked 的變更檔與 round-03 位元組相同。

## 裁決

**SHIP**：沒有 FIX 級發現。

- 未突變狀態 `pnpm verify:treeshake` 結束碼 0，AC-15 一行為 `. 209 names, ./motion 5 names`。
- 派工要求的四類突變（a 到 d）全部以 AC-15 變紅，包含以真實 build 重現的 round-03 P-1。P-1 已關閉。
- 對 npmjs 0.23.1 的反向對照（AC-32）不受新檢查干擾：仍以 AC-30／AC-31 變紅，AC-15 一行是通過。
- 觀察 5 項（O-1 到 O-5），都不擋 SHIP。

## 未突變狀態

| 指令                                                                                   | 結果                                                                                                                                                         |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm verify:treeshake`                                                                | 結束碼 0，`Tree-shaking gate: PASS`；`✓ AC-15 require() and import() expose the same names, and \`.\` matches api-report.txt: . 209 names, ./motion 5 names` |
| `node scripts/verify-tree-shaking.mjs --scenario cjs-shared-state`                     | 結束碼 0，八項全過（約 2 秒）                                                                                                                                |
| `NODE_ENV=production node scripts/verify-tree-shaking.mjs --scenario cjs-shared-state` | 結束碼 0，AC-15 同樣 209／5（probe 的 `NODE_ENV` 由閘門固定為 `development`，不受父行程影響）                                                                |
| `grep -c '^value' api-report.txt`                                                      | 209                                                                                                                                                          |
| `pnpm lint`、`pnpm format:check`                                                       | 結束碼 0                                                                                                                                                     |

## 突變結果

做法：`dist/` 先備份；每個突變從備份還原 `dist/` → 改寫產物 → `node scripts/verify-tree-shaking.mjs --scenario cjs-shared-state`（閘門自己 `pnpm pack` 工作樹，所以吃到突變後的 `dist/`）→ 還原。A1 另跑一次全部預設情境。A3 是改 `tsup.config.ts` 後真的重 build。

| 突變                                                                                                                                                                                                                   | 結束碼 | AC-15 一行的 detail                                                                                                  | 結論                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **A1**（P-1 機制）`index.cjs` 多一行 `__reExport(src_exports, require("./shared/toast-store.cjs"), module.exports)`                                                                                                    | 1      | `require('.') has extra useImperativeToastStore`                                                                     | 抓到；只有 AC-15 紅                                                                                   |
| A1，全部預設情境                                                                                                                                                                                                       | 1      | 同上；`Tree-shaking gate: FAIL (1 check(s))`                                                                         | 抓到                                                                                                  |
| **A2**（P-1，產物層合併）`shared/locale.cjs` 末端把 `toast-store.cjs` 的所有 key 也掛上 `module.exports`                                                                                                               | 1      | `require('.') has extra useImperativeToastStore`                                                                     | 抓到；只有 AC-15 紅                                                                                   |
| **A3**（P-1，真實 build）`tsup.config.ts`：`cjsSharedState` 改成單一 `shared/state`（內容為 `export *` locale 與 toast-store），`sharedStateFile()` 兩個回傳值都改 `./shared/state.cjs`；`pnpm build` 後跑全部預設情境 | 1      | `require('.') has extra useImperativeToastStore`；`node -p "Object.keys(require('./dist/index.cjs')).length"` 為 210 | 抓到；**只有 AC-15 紅**（`FAIL (1 check(s))`）；`src/api-surface.test.ts` 仍通過，與 round-03 M3 一致 |
| **B1** `index.cjs` 的 `__export` 拿掉 `NoData`                                                                                                                                                                         | 1      | `require('.') lacks NoData`                                                                                          | 抓到                                                                                                  |
| B2 `index.cjs` 拿掉對 `shared/locale.cjs` 的 `__reExport`                                                                                                                                                              | 1      | `require('.') lacks LocaleProvider; enUS; useLocale; zhTW`（另有 AC-30 render 崩潰）                                 | 抓到                                                                                                  |
| **C1** `dist/index.js` 多 `export const __leak = 1`                                                                                                                                                                    | 1      | `import('.') has extra __leak`                                                                                       | 抓到                                                                                                  |
| **C2** `dist/index.js` 的 export 清單拿掉 `NoData`                                                                                                                                                                     | 1      | `import('.') lacks NoData`                                                                                           | 抓到                                                                                                  |
| C3 `dist/index.js` 多 `export default {}`                                                                                                                                                                              | 1      | `import('.') has extra default`                                                                                      | 抓到                                                                                                  |
| **D1** `motion.cjs` 多一個 export `motionLeak`                                                                                                                                                                         | 1      | `require('./motion') vs import('./motion'): has extra motionLeak`                                                    | 抓到                                                                                                  |
| **D2** `motion.js` 拿掉 `useReducedMotion`                                                                                                                                                                             | 1      | `require('./motion') vs import('./motion'): has extra useReducedMotion`                                              | 抓到                                                                                                  |
| D3 `motion.cjs` 拿掉 `useAnimatedToast`                                                                                                                                                                                | 1      | `require('./motion') vs import('./motion'): lacks useAnimatedToast`                                                  | 抓到                                                                                                  |
| J1 `.` 的 CJS 與 ESM 多出同一個名稱                                                                                                                                                                                    | 1      | `require('.') has extra __leak; import('.') has extra __leak`                                                        | 抓到（對 api-report）                                                                                 |
| K1 `.` 的 CJS 與 ESM 少掉同一個名稱                                                                                                                                                                                    | 1      | `require('.') lacks NoData; import('.') lacks NoData`                                                                | 抓到（對 api-report）                                                                                 |
| H2 `index.cjs` 多一個 enumerable 的 `default` key                                                                                                                                                                      | 1      | `require('.') has extra default`                                                                                     | 抓到                                                                                                  |
| F1 `dist/index.js` 末端 `throw`（`import()` probe 崩潰）                                                                                                                                                               | 1      | `import() probe crashed — Node.js v25.9.0`                                                                           | 紅；訊息無資訊，見 O-2                                                                                |
| G1 `index.cjs` 末端 `throw`（`require()` probe 崩潰）                                                                                                                                                                  | 1      | `probe "exports" crashed — Error: cjs-boom`（AC-30、AC-16 也紅）                                                     | 紅                                                                                                    |
| E1 `./motion` 的 CJS 與 ESM 少掉**同一個**名稱                                                                                                                                                                         | 0      | `. 209 names, ./motion 4 names`                                                                                      | 沒抓到，見 O-1                                                                                        |
| H1 `index.cjs` 多一個 **non-enumerable** 的 key                                                                                                                                                                        | 0      | `. 209 names, ./motion 5 names`                                                                                      | 沒抓到，見 O-3                                                                                        |

派工指定的 (a)(b)(c)(d) 對應 A1–A3、B1、C1–C2、D1–D2，全部紅在 AC-15。

## 反向對照（AC-32）

| 指令                                                                                           | 結果                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/verify-tree-shaking.mjs --source <npmjs 0.23.1 tgz> --scenario cjs-shared-state` | 結束碼 1，`FAIL (4 check(s))`：AC-30 兩條（toast、locale）、AC-31 兩條。**AC-15 一行是 `✓ … . 209 names, ./motion 5 names`**（0.23.1 的 export 集合本來就正確） |
| 同上，全部預設情境                                                                             | 結束碼 1，`FAIL (11 check(s))`，與 round-03 的 11 項相同（AC-01、02、03、04、05、12、30、31）；新檢查沒有增加或遮蔽任何一項                                     |

## 對抗審查

| 問題                                               | 結果                                                                                                                                                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `__esModule` 造成假陽性                            | 不會。esbuild 以 non-enumerable 定義 `__esModule`，`Object.keys(require())` 不含；未突變狀態 209 個名稱與 `api-report.txt` 完全相等                                                                                 |
| `default`                                          | ESM 或 CJS 任一邊多出 `default` 都會被報為 extra（C3、H2）。這是正確行為：`api-report.txt` 沒有 default export                                                                                                      |
| `import()` 是否真的走 ESM                          | 是。probe 是 `.mjs`，放在 `type: module` 的 throwaway app，specifier 是套件名，走 `exports` 的 `import` condition；C1、C2 只改 `dist/index.js` 就讓 `import('.')` 那一項變紅、`require('.')` 不受影響，反之 B1 亦然 |
| probe 崩潰                                         | 兩邊崩潰都判 fail（F1、G1），不會略過，也不會讓其他檢查消失。`import()` 那一邊的訊息沒有資訊，見 O-2                                                                                                                |
| `NODE_ENV`                                         | 兩個 probe 都用固定 `NODE_ENV=development` 的環境；父行程設 `production` 時結果相同。全部預設情境（Vite build 會把父行程設成 production）下也通過                                                                   |
| 0.23.1 反向對照                                    | 見上節，仍以 AC-30 紅                                                                                                                                                                                               |
| 集合比較                                           | 以 `Set` 雙向比對（extra 與 missing 分開報），不是比長度；J1、K1 確認「兩邊一起錯」在 `.` 上仍會對 `api-report.txt` 變紅                                                                                            |
| 新寫入的 `probe-export-names.mjs` 是否影響別的情境 | 檔案寫在 throwaway app 根目錄，不在 `src/`；全部預設情境通過，sizes 與 round-03 相同（10,834／11,524／66,226／13,466）                                                                                              |
| `runtimeExports()` 的來源                          | 讀 repo 的 `api-report.txt`（`^value (\w+):`），`--source` 指到別的版本時仍用 repo 這一份。對 0.23.1 無影響（`api-report.txt` 相對 `main` 沒有 diff）                                                               |
| 說明文件                                           | `ARCHITECTURE.md` 與 `smoke/treeshake/README.md` 新增的敘述（「`require()` and `import()` expose the same export names (for `.`, exactly the runtime exports in `api-report.txt`)」）與實測行為一致                 |

## FIX 清單

無。

## 觀察（不擋 SHIP）

### O-1 `./motion` 只比對 CJS 與 ESM 彼此，兩邊一起少掉同一個名稱不會紅

E1：`motion.js` 與 `motion.cjs` 都拿掉 `useReducedMotion`，閘門通過（`./motion 4 names`）。`.` 沒有這個問題（J1、K1 會紅），因為有 `api-report.txt` 當基準；`api-report.txt` 不含 `./motion`。不列 FIX：AC-15 的文字只涵蓋 `@arkite-ui/core`，而且兩邊同時掉名稱代表來源 `src/motion.ts` 本身改了，屬於 API 變更而不是 CJS／ESM 分歧。若要補，最便宜的是在閘門內固定 `./motion` 的 5 個名稱。

### O-2 `import()` probe 崩潰時的訊息沒有資訊

F1 的 detail 是 `import() probe crashed — Node.js v25.9.0`：取的是 stderr 最後一行，而 Node 未捕捉例外的最後一行是版本字串。判定仍是 fail（結束碼 1），只是看不出原因。同函式的 `ask()` 已經有「找第一個 `…Error` 行」的寫法（G1 顯示 `Error: cjs-boom`），這裡可以沿用。

### O-3 non-enumerable 的多餘 key 看不到

H1：以 `Object.defineProperty(…, { enumerable: false })` 掛上的名稱不在 `Object.keys()` 內。esbuild 的 `__export`／`__reExport` 產生的都是 enumerable（A1 到 A3 都抓到），所以這不是 build 會自然產生的失敗模式，只記錄。

### O-4 `ac-status.json` 與 change `README.md` 的文字

- `ac-status.json` 的 AC-15 evidence 仍寫「repo 內沒有常駐檢查比對 CJS export 集合…見 round-03 觀察 P-1」。依派工說明本輪沒有改這個檔；`passes` 的結論不變，但那句話現在已不成立，建議協調者決定是否補上「round-04：閘門已涵蓋，A1–A3 會紅」。
- `README.md` 仍寫「三輪獨立驗證皆 SHIP」「round-01 到 round-03」。驗證者不能改。

### O-5 開始時的 `git diff | shasum` 與結束時不同

- 開始時（15:49:56）取到 `420e89c6…`，結束時是 `10f60c8a…`；`git status --short` 與 `git diff --stat` 開始與結束完全相同。
- `ARCHITECTURE.md` 的 mtime 正好是 15:49:56、`smoke/treeshake/README.md` 是 15:49:57，與本輪第一個指令同一秒：有另一個行程在本輪開始的同時寫入了這兩個檔（內容就是上面那兩處 AC-15 說明，行數不變所以 `--stat` 相同）。本輪沒有寫過這兩個檔。
- 本輪寫過的 tracked 檔只有 `tsup.config.ts`（已還原，shasum 與開始時相同）以及 `pnpm build` 重新產生的 `llms.txt`、`llms-full.txt`（與 round-03 副本位元組相同）。除了上述兩個說明檔，其餘 tracked 的變更檔都與 round-03 副本位元組相同。
- 無法直接證明開始那一刻的 diff 內容（只留了雜湊），所以如實記錄；協調者可用 `git diff -- ARCHITECTURE.md` 確認內容符合預期。

### round-03 觀察的現況

| 觀察                                           | 現況                                                                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| P-1（沒有常駐檢查比對 CJS export 集合）        | **已解決**：A3 以同樣的重現步驟，閘門以 AC-15 變紅                                                                        |
| P-3（`ARCHITECTURE.md`「three tsup configs」） | 已改為「four」；但冒號後仍只列三項（ESM、CJS、pure-data），少了共用狀態檔那一組。`sharedStateFile()` 寫死路徑一事沒有變動 |
| P-2、P-4、P-5                                  | 本輪沒有重看                                                                                                              |

## 未驗證範圍

- **其他所有 AC**：本輪只驗新檢查，沿用 round-03。AC-21（MR pipeline）、AC-29（Release）仍未驗證。
- **Node 22／`node:22-alpine`**：新檢查只在本機 Node 25.9.0 跑過。新程式用到的語法（`.mjs` 的 top-level `await`、`Array.prototype.at`、`import()`）在 Node 22 都有，但沒有實跑。
- **GitLab runner**：沒有 push，沒有觸發 pipeline。
- **React 19**：閘門的 probe 用 repo 安裝的 React；本輪沒有另外換版本（export 名稱集合與 React 版本無關，round-03 已在 18／19 各驗一次）。

## 收尾狀態

- `git status --short` 與開始時相同（本檔在原本就 untracked 的 `changes/` 內）。
- `git diff --stat` 與開始時相同；`tsup.config.ts`、`scripts/verify-tree-shaking.mjs` 的 shasum 與開始時相同。
- 最後跑過 `pnpm build`；`dist/` 與開始時的備份 `diff -r` 無差異，整體雜湊 `1b7e3112…`。還原後 `--scenario cjs-shared-state` 再跑一次通過（209／5）。
- 沒有 commit、push，沒有對外寫入。突變腳本與 log 在 session scratchpad 的 `r4/`（非持久位置；重現所需的做法都寫在本檔）。
