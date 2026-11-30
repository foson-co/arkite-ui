# 04 Verify round 01：每元件 ESM 拆檔

verdict: SHIP

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build。依據是 `00-proposal.md` 的 AC-01 到 AC-29 與 `01-design.md` 的 I-1 到 I-9；`03-build.md` 只當線索。
- 日期：2026-11-30
- 沒有修改任何產品程式碼、AC 或實作者的檔案。所有突變都在 repo 之外的副本上做。

## 被驗證的版本

| 項目                      | 值                                                                                                                                                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 基底 commit               | `4868a7c439ad8d5d0281b03b647a7860de853315`（`main`、`origin/main`、`HEAD` 三者相同）+ **未 commit 的工作樹**                                                                                                                                                                  |
| `git diff HEAD \| shasum` | `3a3f56b0f20218b9c135bacfc079a36ffe92e91e`（開始與結束時相同）                                                                                                                                                                                                                |
| Untracked 檔              | `.changeset/per-component-esm-split.md`、`bundle-isolation.txt`、`scripts/verify-tree-shaking.mjs`、`smoke/treeshake/README.md`、`smoke/treeshake/src/{button-only.jsx,full.js,lazy-route.jsx,lazy-route.route.jsx,motion.js}`、`changes/2026-11-30-per-component-esm-split/` |
| 候選 tarball              | 工作樹 `pnpm build` 後 `pnpm pack`，777,199 bytes、394 個檔（0.23.1 為 732,689 bytes、60 個檔；`dist/` 以外的檔案清單與 0.23.1 相同）                                                                                                                                         |
| 對照 tarball              | npmjs 的 `@arkite-ui/core@0.23.1`，shasum `eb74cdc382fb683eeea0ae94e3b1b9ba587bcf44`（與 `npm view` 的 `dist.shasum` 相符）                                                                                                                                                   |
| 本機環境                  | macOS arm64、Node 25.9.0、pnpm 10.28.2                                                                                                                                                                                                                                        |
| CI 等價環境               | docker `node:22-alpine`（Node 22.23.5、linux arm64）                                                                                                                                                                                                                          |

驗證用的腳本與 log 在 session scratchpad 的 `verify/`（`consumer/measure.mjs`、`consumer/shape.test.mjs`、`consumer/ac17.test.mjs`、`consumer/other-bundlers.mjs`、`ci/check-ci.cjs`、`mut/*.sh`、`logs/`）。Scratchpad 不是持久位置，重現所需的做法都寫在本檔。

## 裁決

**SHIP**：沒有 FIX 級發現。可 commit 並開 MR。

兩條 AC 目前無法驗證，`ac-status.json` 標 `passes: false`：

- **AC-21**：需要 MR pipeline 實跑。尚未 push，沒有 pipeline。
- **AC-29**：屬 Release 階段。

`check-changes` 在 status 到 `verified` 以後不允許 `passes: false`。AC-21 要等第一次 MR pipeline 全綠後補證據；AC-29 要等 release。這兩條怎麼對應到 status 由協調者決定。

## 驗證方法

1. **獨立 consumer**：在 repo 之外建立 `consumer/`，用 `pnpm install` 把候選 tarball（`file:` 相依）與全部 peer 從 registry 裝進真正的 pnpm 佈局，自己寫 fixture 與量測腳本（Vite 7.3.1 的 `build({ write: false })`，以 Rollup 回報的 chunk 模組清單與靜態 import 圖判定）。沒有使用 `scripts/verify-tree-shaking.mjs` 或 `smoke/treeshake/` 的任何程式碼。
2. **同版本交叉比對**：另建 `consumerP/`，把相依連到 repo 鎖版的那一份，再跑同一支獨立腳本，數字應與閘門逐位元組接近。
3. **基準**：`consumer0/` 以相同方式安裝 npmjs 的 0.23.1。
4. **閘門本身**：對候選 tarball、0.23.1 tarball、6 份不同 build 的產物、37 個閘門突變各跑一次（另有 9 個 CI 定義突變）。
5. **CI 等價**：在 `node:22-alpine` 容器內依 `treeshake` job 的三個指令執行；`pnpm install --frozen-lockfile --ignore-scripts` 之後 `docker network disconnect`，再跑 `pnpm run verify:treeshake`。

## 逐條 AC 結果

| AC    | 結果       | 證據                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS       | 獨立 consumer：Button-only 的 entry 靜態閉包 1 個 chunk，禁止套件模組 0 個（0.23.1 基準為 43 個）。閘門結果相同                                                                                                                                                                                                                                                                                                                      |
| AC-02 | PASS       | 獨立量測 11,503（最新相依）／10,846（repo 鎖版相依）；閘門 10,842；上限 15,000                                                                                                                                                                                                                                                                                                                                                       |
| AC-03 | PASS       | 獨立量測 entry 閉包 12,180／11,520，禁止套件 0；閘門 11,527；上限 16,000                                                                                                                                                                                                                                                                                                                                                             |
| AC-04 | PASS       | 獨立量測：三個 Radix peer 都在閉包外的 chunk、都不在閉包內；lazy chunk 38,793／32,843。0.23.1 基準為三者都在 entry                                                                                                                                                                                                                                                                                                                   |
| AC-05 | PASS       | 獨立窮舉：名稱取自已安裝套件的 ESM namespace（209 個，與 `api-report.txt` 相等），209 個 entry、39 組 (peer, export)，與 `bundle-isolation.txt` 雙向差集皆空。突變 M3b、M10、S1、S2、S3、S6 都被抓到                                                                                                                                                                                                                                 |
| AC-06 | PASS       | 獨立量測 66,843／66,188；閘門 66,188；上限 100,000。門檻過鬆見觀察 O-2                                                                                                                                                                                                                                                                                                                                                               |
| AC-07 | PASS       | 獨立量測 14,132／13,466；閘門 13,466；上限 24,000。同上                                                                                                                                                                                                                                                                                                                                                                              |
| AC-08 | PASS       | (a) 拿掉 `sideEffects` 的候選副本：結束碼 1，輸出 `✗ AC-01 violated in scenario "button-only"`。(b) npmjs 的 0.23.1 tarball：結束碼 1，同一行輸出，另有 AC-02、03、04、05、12 共 7 項失敗                                                                                                                                                                                                                                            |
| AC-09 | PASS       | 獨立測試：`exports` 8 個 key 且與 npmjs 0.23.1 的 `exports` deep-equal；`main`、`module`、`types`、`bin`、`files`、`dependencies`、`peerDependencies`、`peerDependenciesMeta` 也相同；`sideEffects` 為 `["*.css"]`。突變 T4a、T4b、T5、T6、T10、T16 被抓到                                                                                                                                                                           |
| AC-10 | PASS       | 獨立測試（以正規表示式擷取 specifier，不用閘門的 parser）：27 個指標路徑都存在；178 個檔案內 519 個相對 specifier 全部解析到 tarball 內。數字與閘門一致。突變 M6、T7、T14a、T14b、T15、T18、T20 被抓到                                                                                                                                                                                                                               |
| AC-11 | PASS       | 獨立測試：client 可達 96 個檔第一個語句都是 directive；pure-data 可達 3 個檔都沒有；兩個集合不相交。突變 M4、M5、T1、T2、T8、T9 被抓到。`pnpm smoke:next` 也通過                                                                                                                                                                                                                                                                     |
| AC-12 | PASS       | 獨立解析：`dist/index.js` 頂層只有 1 個 directive、import 與 export 宣告（`dist/motion.js` 亦同）。突變 M1、M12、T3 被抓到                                                                                                                                                                                                                                                                                                           |
| AC-13 | PASS       | 獨立測試：11 個未匯出路徑（含 `components/button`、`dist/components/button/index.js`、`dist/index.js`、`dist/index.cjs`、一個真實 chunk、`dist/theme/index.js`、`dist/locale/index.js`、`dist/utils/cn.js`）的 `import()` 與 `require()` 都是 `ERR_PACKAGE_PATH_NOT_EXPORTED`                                                                                                                                                        |
| AC-14 | PASS       | `pnpm vitest run src/api-surface.test.ts` 通過；`git diff main --quiet -- api-report.txt` 為 0                                                                                                                                                                                                                                                                                                                                       |
| AC-15 | PASS       | 獨立測試：ESM 209、CJS 209、`api-report.txt` 209，三個名稱集合相等。React 18 與 React 19 的 consumer 各跑一次                                                                                                                                                                                                                                                                                                                        |
| AC-16 | PASS       | 獨立測試：五個 entry 都能 `require`；`require('@arkite-ui/core')` 後 `require.cache` 內屬於本套件的檔案只有 `dist/index.cjs`。`index.cjs`、`motion.cjs` 與 npmjs 0.23.1 位元組相同                                                                                                                                                                                                                                                   |
| AC-17 | PASS       | 獨立測試（plain Node ESM + jsdom，React 18.3.1 與 19.3.1 各一次）：`./motion` 的 `AnimatedToastContainer` 顯示 `.` 的 `toast.success()` 文字；`.` 的 `LocaleProvider` 給 zh-TW 時出現「關閉」，給自訂字串時出現該字串。另以靜態檢查確認 store、`toastConfig`、`warned`、`LocaleContext` 各只定義在一個 ESM 檔                                                                                                                        |
| AC-18 | PASS       | 10 個宣告檔都在，且與 npmjs 0.23.1 位元組相同；`./scripts/verify-types-mixed-major.sh` 結束碼 0；獨立 consumer 的 `tsc --noEmit` 在 `bundler`、`node16`（ESM）、`node16`（`.cts`）三種設定、React 18 與 19 型別下都是 0，其中含一個 `@ts-expect-error` 反向對照                                                                                                                                                                      |
| AC-19 | PASS       | `pnpm smoke:next` 結束碼 0，四項檢查全過（Next 的 webpack build）                                                                                                                                                                                                                                                                                                                                                                    |
| AC-20 | PASS       | `node:22-alpine` 容器、無網路、只有本套件：`import('react')` 為 `ERR_MODULE_NOT_FOUND`，`import('@arkite-ui/core/theme')` 成功且四個函式都在；`src/cli/theme.test.ts` 通過                                                                                                                                                                                                                                                           |
| AC-21 | **未驗證** | Pipeline 沒有實跑。已驗證的部分：`.gitlab-ci.yml` 相對 `main` 只多一段連續 37 行、0 行刪除；`main` 的 23 個頂層 key 解析後全部 deep-equal；13 個指定 job 都在且沒有 `allow_failure`。本機 `lint`、`typecheck`、`test`（97 檔 1417 個）、`format:check`、`audit --prod`、`build`、`smoke:next` 通過。`keyboard:browser`、`typecheck:react19`、`test:react19`、`frontend-compliance`、`changeset:check`、`publish:npmjs:dryrun` 沒有跑 |
| AC-22 | PASS       | Job 定義：`check` stage、`rules` 與 `lint` 相同、`allow_failure: false`、指令為 `pnpm run verify:treeshake`（內含 build 與 pack）。`node:22-alpine` 內依 job 指令實跑：結束碼 0，log 印出四個情境的實測值與上限。違規時結束碼 1 由 32 個被抓到的突變確認。GitLab runner 上未實跑                                                                                                                                                     |
| AC-23 | PASS       | `pnpm size` 只剩三條且通過：879 B／10 kB、1.29 kB／5 kB、2.85 kB／10 kB                                                                                                                                                                                                                                                                                                                                                              |
| AC-24 | PASS       | 獨立的 YAML 解析檢查：`treeshake` 沒有 `id_tokens`、`secrets`、`variables`；只引用 `CI_COMMIT_TAG` 與 `CI_COMMIT_REF_SLUG`；第一條 rule 是 tag → never；唯一的安裝指令是 `pnpm install --frozen-lockfile --ignore-scripts`；`workflow` 與三個 publish 區塊 deep-equal 且文字零 diff。容器內斷網後閘門仍通過。CI 突變 C1 到 C9 全部被該檢查抓到                                                                                       |
| AC-25 | PASS       | `DESIGN.md` 第 152 行起的段落涵蓋 (a) 到 (e)；`git diff HEAD -- DESIGN.md` 沒有刪除行，Hard rule 第 1 條未動；對照表與 `bundle-isolation.txt` 以程式比對五個 peer 全部相等                                                                                                                                                                                                                                                           |
| AC-26 | PASS       | 兩個生成檔都有該段落；`llms.txt` 的段落與 `DESIGN.md` 逐字相同；重跑 `pnpm run generate:llms` 後兩檔 shasum 不變。「相對於已提交版本 diff 為空」要等 commit 後才成立                                                                                                                                                                                                                                                                 |
| AC-27 | PASS       | 三份文件 `grep 300` 無結果；`ARCHITECTURE.md` 的 Build & Bundle 段描述每元件 ESM、CJS 單檔與兩個尺寸閘門                                                                                                                                                                                                                                                                                                                             |
| AC-28 | PASS       | `.changeset/per-component-esm-split.md` 是 `'@arkite-ui/core': minor`，五項內容都在；`./scripts/verify-changesets.sh` 通過 6、警告 3、失敗 0。Changeset 的數字與閘門輸出一致（見下表）                                                                                                                                                                                                                                               |
| AC-29 | **未驗證** | Release 階段，於 `05-release.md` 驗證                                                                                                                                                                                                                                                                                                                                                                                                |

既有測試沒有回歸。

## 量測值對照

gzip level 9 bytes。

| 情境                      | 獨立量測（pnpm 安裝、最新相依） | 獨立量測（repo 鎖版相依） | 閘門（本機 Node 25） | 閘門（`node:22-alpine`） | 上限    | 文件宣稱                     | 0.23.1 基準（閘門／獨立） |
| ------------------------- | ------------------------------- | ------------------------- | -------------------- | ------------------------ | ------- | ---------------------------- | ------------------------- |
| Button-only entry         | 11,503                          | 10,846                    | 10,842               | 10,909                   | 15,000  | changeset「10.8 kB」         | 91,516／103,527           |
| lazy-route entry          | 12,180                          | 11,520                    | 11,527               | 11,587                   | 16,000  | changeset「11.5 kB」         | 92,731／104,593           |
| lazy-route 的 route chunk | 38,793                          | 32,843                    | 32,865               | —                        | —       | changeset「32.8 kB」         | 289／264                  |
| full                      | 66,843                          | 66,188                    | 66,188               | 67,187                   | 100,000 | 文件只寫上限                 | 63,548／64,198            |
| motion                    | 14,132                          | 13,466                    | 13,466               | 13,533                   | 24,000  | 文件只寫上限                 | 13,443／14,094            |
| 隔離矩陣                  | 39 組，與快照相同               | 39 組，與快照相同         | 39 組                | 39 組                    | —       | `DESIGN.md` 對照表與快照相同 | 995 組（全部連坐）        |

- 相依版本相同時，獨立腳本與閘門在 full、motion 上完全相同，Button-only 與 lazy-route 相差 4 到 7 bytes（fixture 寫法不同）。閘門的量測可信。
- 「最新相依」欄較高是因為相依版本不同（`tailwind-merge` 3.7.1 對 3.5.0、Radix 較新、Rollup 4.69 對 4.60），不是量法差異。
- Node 22 與 Node 25 的 zlib 輸出相差約 0.6% 到 1.5%。
- Changeset 的「91.5 kB → 10.8 kB」是閘門在 repo 鎖版相依下的數字，與實測相符。
- 整庫相對 0.23.1 增加約 4.1%（Proposal 估 3.6%）。

## 突變結果

全部在 repo 之外的副本上執行。「原始碼」類是改完後重新 `tsup` 再 pack；「tarball」類是直接改解開的候選 tarball；「快照」類是改副本內的 `bundle-isolation.txt` 或 `api-report.txt`；「CI」類是改 `.gitlab-ci.yml` 的副本。

| 突變                                                             | 類別    | 抓到 | 由哪個檢查                                                              |
| ---------------------------------------------------------------- | ------- | ---- | ----------------------------------------------------------------------- |
| M0 不改（對照組）                                                | 原始碼  | —    | 閘門通過                                                                |
| M1 從 entry 清單拿掉 `src/theme/index.ts`                        | 原始碼  | 是   | AC-12                                                                   |
| M2 拿掉 `package.json` 的 `sideEffects`                          | 原始碼  | 是   | AC-09、AC-01、AC-02、AC-03、AC-04、AC-05                                |
| M3 `cn.ts` import Radix，但用法會被 Rollup 刪掉                  | 原始碼  | —    | 突變無效：consumer bundle 內沒有 Radix，閘門通過是正確的                |
| M3b `cn.ts` import Radix 並在 `cn()` 內實際使用                  | 原始碼  | 是   | AC-01、AC-02、AC-03、AC-04、AC-05                                       |
| M4 拿掉 ESM config 的 banner                                     | 原始碼  | 是   | AC-11                                                                   |
| M5 對 pure-data config 加 banner                                 | 原始碼  | 是   | AC-11                                                                   |
| M6 `files` 的 `dist` 改成 `dist/*.js`                            | 原始碼  | 是   | AC-10                                                                   |
| M10 `Modal` 實際使用 `@radix-ui/react-tooltip`                   | 原始碼  | 是   | AC-05（列出 Modal、ConfirmDialog、ActionButtons 等）                    |
| M12 ESM config 改成 `splitting: false`                           | 原始碼  | 是   | AC-12、AC-01、AC-02、AC-03、AC-04、AC-05                                |
| M20 整庫多 24 kB gzip 的不可壓縮常數                             | 原始碼  | 否   | full 90,413／100,000 仍通過。見觀察 O-2                                 |
| T1 拿掉一個可達 chunk 的 `"use client"`                          | tarball | 是   | AC-11                                                                   |
| T2 在 `dist/tokens.js` 加 `"use client"`                         | tarball | 是   | AC-11                                                                   |
| T3 在 `dist/index.js` 加實作                                     | tarball | 是   | AC-12                                                                   |
| T4a `sideEffects: false`                                         | tarball | 是   | AC-09                                                                   |
| T4b `sideEffects: ["*.css", "./dist/index.js"]`                  | tarball | 是   | AC-09                                                                   |
| T5 `exports` 加 `./components/*`                                 | tarball | 是   | AC-09、AC-10、AC-13                                                     |
| T6 `exports` 刪 `./tokens`                                       | tarball | 是   | AC-09                                                                   |
| T7 刪一個 chunk 檔                                               | tarball | 是   | AC-10                                                                   |
| T8 chunk 的 directive 不在第一個語句                             | tarball | 是   | AC-11                                                                   |
| T9 `dist/theme.js` import 一個 client chunk                      | tarball | 是   | AC-11                                                                   |
| T10 `exports["."].import` 刪 `types`                             | tarball | 是   | AC-09                                                                   |
| T11 拿掉 `dist/components/button/index.js`（不可達）的 directive | tarball | 否   | 不在 AC-11 的可達性定義內。見觀察 O-4                                   |
| T14a `index.cjs` 加一個解析不到的 `require`                      | tarball | 是   | AC-10                                                                   |
| T14b entry 檔加一個解析不到的 dynamic `import()`                 | tarball | 是   | AC-10                                                                   |
| T15 相對 import 指到 tarball 之外                                | tarball | 是   | AC-10                                                                   |
| T16 `exports` 加 `./dist/*`                                      | tarball | 是   | AC-09、AC-10、AC-13                                                     |
| T17 `exports["."]` 內 condition 的順序對調                       | tarball | 否   | 閘門用的比對不看 key 順序。見觀察 O-5                                   |
| T18 `module` 指到不存在的路徑                                    | tarball | 是   | AC-10                                                                   |
| T19 刪 `sideEffects`（多情境）                                   | tarball | 是   | AC-09、AC-01、AC-02、AC-03、AC-04、AC-05                                |
| T20 刪 `dist/index.d.cts`                                        | tarball | 是   | AC-10                                                                   |
| T21 刪 `dist/Drawer-*.d.ts`（被 `index.d.ts` import）            | tarball | 否   | AC-10 只涵蓋 `.js`、`.cjs`。見觀察 O-5                                  |
| S1 快照刪一行（`cmdk Command`）                                  | 快照    | 是   | AC-05「Command now pulls in cmdk」                                      |
| S2 快照加一行不成立的（`tooltip Button`）                        | 快照    | 是   | AC-05「Button no longer pulls in …」                                    |
| S3 快照加一個不存在的 export                                     | 快照    | 是   | AC-05                                                                   |
| S4 刪掉快照檔                                                    | 快照    | 是   | 情境無法執行，結束碼 1                                                  |
| S5 快照加一行未知的 peer                                         | 快照    | 是   | 解析錯誤，結束碼 1                                                      |
| S6 `api-report.txt` 少一個帶 peer 的 export                      | 快照    | 是   | AC-05                                                                   |
| S7 `api-report.txt` 少一個不帶 peer 的 export                    | 快照    | 否   | 閘門不知道少量了一個。由 `test` job 的 api-surface 測試把關。見觀察 O-5 |
| C1 `treeshake` 加 `id_tokens`                                    | CI      | 是   | 驗證者的 `check-ci.cjs`（AC-24）                                        |
| C2 `treeshake` 改 `allow_failure: true`                          | CI      | 是   | 同上（AC-22）                                                           |
| C3 `treeshake` 拿掉 tag → never                                  | CI      | 是   | 同上（AC-24）                                                           |
| C4 `treeshake` 引用 `$NPM_TOKEN`                                 | CI      | 是   | 同上（AC-24）                                                           |
| C5 `treeshake` 加 `pnpm add vite@latest`                         | CI      | 是   | 同上（AC-24）                                                           |
| C6 `lint` 加 `allow_failure: true`                               | CI      | 是   | 同上（AC-21）                                                           |
| C7 刪掉 `audit` job                                              | CI      | 是   | 同上（AC-21）                                                           |
| C8 `publish:npmjs` 加一行                                        | CI      | 是   | 同上（AC-24）                                                           |
| C9 `workflow` 刪一條 rule                                        | CI      | 是   | 同上（AC-24）                                                           |

`[property]` 的 AC-05、AC-10、AC-11 與資安的 AC-24，針對 AC 定義範圍的突變全部被抓到。沒被抓到的五個（M20、T11、T17、T21、S7）都落在 AC 定義之外，列為觀察。

## FIX 清單

無。

## 觀察（不擋 SHIP）

### O-1 `pnpm build` 的 ESM 產物不可重現，成因已確認，是本次 change 引入的

重現：連續執行 `pnpm build` 六次，比對 `dist/` 內所有 `.js` 的雜湊。

- 六次得到六組不同的雜湊。檔案數固定（368 個、173 個 `.js`），但其中三次連 chunk 檔名都不同（2 到 3 個 chunk 換了雜湊檔名），其餘只有 `dist/index.js` 的 import 順序不同。
- `index.cjs`、`motion.cjs`、全部宣告檔、三個 pure-data entry 六次都相同。
- 把 `tsup.config.ts` 換回 `main` 的版本：三次 build 完全相同。所以這是本次 change 引入的。

成因：tsup 展開 `entry` 陣列時，回傳順序每次不同。六次 build log 的 `CLI Building entry:` 那一行六次都不一樣，連非 glob 的 `src/theme/index.ts`、`src/utils/cn.ts` 順序也會變。esbuild 依 entry 順序決定 chunk 內 import 宣告的順序，內容變了雜湊檔名就跟著變。

驗證過的修法（只在副本上做，沒有動 repo）：把 `entry` 改成 key 排序固定的物件形式（`{ index, motion, 'theme/index', 'locale/index', 'utils/cn', 'components/<name>/index': … }`，71 個元件目錄以排序後的 `readdirSync` 產生）。五次 build 的雜湊完全相同，檔案佈局與目前相同。

實際影響評估：

- **功能**：沒有。六份產物的 chunk 相依圖都沒有循環，各自在 Node 載入都得到 209 個 export、沒有 undefined。模組沒有頂層副作用，import 順序不影響行為。
- **閘門穩定性**：六份產物閘門都通過。Button-only 10,834 到 10,842、lazy-route 11,524 到 11,527、full 65,953 到 66,548（0.9%）、motion 固定 13,466。距上限很遠，不會誤報。
- **快照**：不受影響。`bundle-isolation.txt` 記的是集合，不含檔名或大小。
- **發佈**：tag pipeline 會重新 build，發佈的 tarball 與 MR 驗過的那一份不會位元組相同，也無法從同一個 commit 重建出相同的 tarball 來比對。0.23.1 以前可以。AC-29 以 registry tarball 重跑閘門能涵蓋行為面，涵蓋不了「發佈物可由原始碼重建」這一點。

沒有 AC 要求可重現，所以不列 FIX。修法小而且已驗證，建議在 release 之前處理。

### O-2 full 與 motion 的門檻過鬆（不改 AC）

獨立確認實作者的回報：依 AC 定義量到 full 66,188、motion 13,466，上限是 100,000 與 24,000。full 要再長 33,812 bytes（51%）、motion 要再長 10,534 bytes（78%）才會紅。D6 原本設想的餘裕是 15% 到 35%。

可執行的例子（M20）：在一個元件加入 24 kB gzip 的不可壓縮常數並從 `src/index.ts` 匯出，full 變成 90,413，閘門通過。也就是整庫一次長 36% 不會被 AC-06 擋下。

風險範圍有限，因為其他檢查仍然有效：Button-only 與 lazy-route 的門檻餘裕是 28%；任何讓輕量 entry 帶入重相依的回歸由 AC-01、AC-03、AC-05 以模組集合判定，與門檻無關（M3b、M10、M12 都被抓到）。漏掉的是「整庫本身逐漸變胖」這一類。是否收緊屬 Proposal 層的決定（D6、AC-06、AC-07）。

### O-3 「lazy route 的 Radix 落在 route chunk」對 esbuild 不成立

以同一份獨立 fixture 改用其他 bundler（React external、minify）：

| Bundler                              | Button-only entry（0.23.1 → 候選） | lazy-route 的 entry 靜態閉包（0.23.1 → 候選） | 候選的 entry 閉包內禁止套件模組數 |
| ------------------------------------ | ---------------------------------- | --------------------------------------------- | --------------------------------- |
| webpack 5.113                        | 100,032 → 11,364                   | 101,614 → 12,935                              | 0（33 個都在 lazy chunk）         |
| esbuild 0.25.12（`splitting: true`） | 107,732 → 11,522                   | 108,266 → 51,236                              | 33                                |

- 沒有任何 bundler 出現回歸，全部比 0.23.1 小。
- esbuild 自己當 bundler 時，entry 與 lazy route 都經過 `dist/index.js`，esbuild 依「哪些 entry 可達」分 chunk，於是把 Radix 放進 entry 靜態 import 的共用 chunk。Tree-shaking 有效（Button-only 11,522），依 route 拆 chunk 無效。
- `DESIGN.md` 規則 2、`ARCHITECTURE.md` 的 Tree-shaking 一段與 changeset 都把這件事寫成一般性的敘述。Vite／Rollup 與 webpack（含 `smoke:next`）成立；直接用 esbuild 打包的 consumer 不成立。建議文件註明適用的 bundler。Proposal 的 non-goal 已排除 esbuild 的尺寸斷言，所以不是 AC 缺口。

### O-4 74 個每元件 entry 檔不會造成重複實例

- 74 個檔（71 個元件加 `theme/index.js`、`locale/index.js`、`utils/cn.js`）頂層都只有 directive、import 與 export，沒有任何實作；實作全在 `chunk-*.js`。即使被載入，拿到的也是同一批 chunk 的同一份 binding。
- 受支援的載入方式都到不了它們：`exports` 擋住 `import()` 與 `require()`（AC-13，已含這三類路徑）；`dist/index.js` 與 `dist/motion.js` 的相對 import 圖不經過它們。
- 有狀態單例各只定義在一個 ESM 檔：`useToastStore` 與 `toastConfig` 在同一個 chunk、`warned` 一個、`LocaleContext` 一個。
- 它們目前都帶 `"use client"`，但 AC-11 的可達性定義不涵蓋，拿掉也不會被閘門發現（T11）。因為沒有受支援的載入路徑，沒有實際影響。

### O-5 閘門的小缺口（都在 AC 定義之外）

- **T17**：`exports` 內 condition 的順序被對調時閘門仍通過（`isDeepStrictEqual` 不比較 key 順序）。沒有證實這會造成實際的解析問題，僅記錄。
- **T21**：`index.d.ts` import 的 `Drawer-<hash>.d.ts` 被刪掉時閘門仍通過。AC-10 只要求 `.js`、`.cjs`；型別由 `types:mixed-major` 把關，但該 job 只跑 main。
- **S7**：閘門以 `api-report.txt` 為 export 清單，不與套件實際的 export 交叉比對。`api-report.txt` 的新鮮度由 `test` job 的 api-surface 測試把關。
- **AC-24 沒有常駐的自動檢查**：Design 第 11 節把 AC-22 到 AC-24 定為「檢視 job 定義」。本輪以驗證者自寫的 YAML 檢查確認並做了 9 個突變，但 repo 內沒有對應的測試，之後有人改 `treeshake` job 不會被自動擋下。

### O-6 文件的小出入

- `DESIGN.md` 規則 4 寫「The public entry points are `@arkite-ui/core`, `/motion`, `/theme`, `/tokens`, `/tailwind` and `/styles.css`」，沒有列 `./eslint-config` 與 `./prettier-config`。這兩個仍在 `exports`。該段落會被原文放進 `llms.txt`。
- Changeset 與 `ARCHITECTURE.md` 寫 chunk 檔名「change with every release／per build」。實際上同一個 commit 連續 build 也會變（O-1）。

## 範圍外改動

Diff 內不屬於 Plan 任何 slice 明列項目的修改：

| 檔案                          | 內容                                                                                                | 評估                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `scripts/pre-deploy-check.sh` | Plan S4 只列「調整印出 `dist/index.js` 大小的訊息」。實際另加了第 5b 步：執行閘門並計入通過／失敗數 | `bash -n` 通過，擷取尺寸表的 `sed` 以實際閘門輸出驗過。整支腳本沒有完整執行（會跑 Storybook build） |
| `scripts/generate-llms.mjs`   | `llms.txt` Setup 的 `# optional:` 註解多了一句指向新段落                                            | Design 第 9 節提到該行不完整；只加指引                                                              |
| `smoke/treeshake/README.md`   | 新增的說明檔                                                                                        | 不進 tarball                                                                                        |
| `ARCHITECTURE.md`             | Testing Strategy 的一行與 CI/CD 流程圖加入 `treeshake`                                              | 與 AC-27 同一主題                                                                                   |
| `CONTRIBUTING.md`             | Scripts 表格多一列 `pnpm verify:treeshake`（表格重新對齊造成整表 diff）                             | 與 AC-27 同一主題                                                                                   |

其餘改動都對應到 S1 到 S5。`package.json` 的 `exports`、`sideEffects`、`files`、`main`、`module`、`types`、相依欄位都沒有變；`pnpm-lock.yaml` 只多 `vite` 的 importer 項目。

## 未驗證範圍

- **GitLab pipeline**：沒有 push，`treeshake` 與所有既有 job 都沒有在 runner 上跑。`keyboard:browser`、`typecheck:react19`、`test:react19`、`frontend-compliance`、`changeset:check`、`publish:npmjs:dryrun` 本機也沒有跑。Plan S4 的「刻意製造一次違規 commit 確認 pipeline 變紅」沒有做，只有本機與容器的等價證據。
- **amd64 runner 與帶 `node_modules/` cache 的 job**：容器實跑是 arm64、全新安裝。
- **AC-26 的最後一句**：要等 commit 之後 `git diff --exit-code llms.txt llms-full.txt`。
- **AC-29**：Release 階段。
- **Turbopack、Parcel、Rollup 單獨使用**：只驗了 Vite（Rollup）、webpack（獨立 fixture 與 Next 15 的 `smoke:next`）、esbuild。
- **`scripts/pre-deploy-check.sh` 完整執行**與 **Storybook build**。`tsup --watch` 只在副本上確認能啟動並完成 build。
- **瀏覽器內的實際執行**：除了 `smoke:next` 的 Chromium 檢查，獨立 fixture 的產物只做了打包分析與 Node + jsdom 測試。

## 收尾狀態

- `git status` 相對開始前只多出 `changes/2026-11-30-per-component-esm-split/04-verify/`。`smoke/next/pnpm-lock.yaml` 在 `pnpm smoke:next` 後已還原。
- `git diff HEAD | shasum` 結束時仍是 `3a3f56b0f20218b9c135bacfc079a36ffe92e91e`。
- 沒有 commit、push，也沒有對 GitHub 或 GitLab 寫入。
