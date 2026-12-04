# 04 Verify round 02：每元件 ESM 拆檔（局部重驗）

verdict: SHIP

based_on_proposal_revision: 2
based_on_design_revision: 2
based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build，也沒有寫 round-01 之後的修改。依據是 `00-proposal.md` revision 2 的 AC 與 `01-design.md` 的不變量；`03-build.md` 的兩段補記只當線索。
- 日期：2026-11-30
- 範圍：round-01 SHIP 之後的三組修改（門檻收緊、`tsup.config.ts` 的 entry 改寫、文件修正）。受 `tsup.config.ts` 影響的 AC 全部重跑，沒有沿用 round-01 的結論。
- 沒有修改任何產品程式碼、AC 或實作檔。所有突變都在 repo 之外的副本上做。

## 被驗證的版本

| 項目                      | 值                                                                                                                                                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 基底 commit               | `4868a7c439ad8d5d0281b03b647a7860de853315`（`main`、`origin/main`、`HEAD` 三者相同）+ **未 commit 的工作樹**                                                                                                                                                                  |
| `git diff HEAD \| shasum` | `8536739e2ef162d74f37c370420a969725e5ee1d`（開始與結束時相同；round-01 為 `3a3f56b0…`）                                                                                                                                                                                       |
| Untracked 檔              | `.changeset/per-component-esm-split.md`、`bundle-isolation.txt`、`scripts/verify-tree-shaking.mjs`、`smoke/treeshake/README.md`、`smoke/treeshake/src/{button-only.jsx,full.js,lazy-route.jsx,lazy-route.route.jsx,motion.js}`、`changes/2026-11-30-per-component-esm-split/` |
| 候選 tarball              | 工作樹 `pnpm build` 後 `pnpm pack`，777,580 bytes、394 個檔，shasum `15bfd368518ea221dee82329d50f6fbfbf960321`                                                                                                                                                                |
| 對照 tarball              | npmjs 的 `@arkite-ui/core@0.23.1`，shasum `eb74cdc382fb683eeea0ae94e3b1b9ba587bcf44`                                                                                                                                                                                          |
| 本機環境                  | macOS arm64、Node 25.9.0、pnpm 10.28.2                                                                                                                                                                                                                                        |
| CI 等價環境               | docker `node:22-alpine`（Node 22.23.5、linux arm64）                                                                                                                                                                                                                          |

相對 round-01 驗證的工作樹，實際變動的檔案（以 round-01 留下的工作樹快照逐檔比對）：`tsup.config.ts`、`scripts/verify-tree-shaking.mjs`（只有兩個常數與檔頭兩行註解）、`ARCHITECTURE.md`、`CONTRIBUTING.md`、`DESIGN.md`、`README.md`、`smoke/treeshake/README.md`、`.changeset/per-component-esm-split.md`、`llms.txt`、`llms-full.txt`。`.gitlab-ci.yml`、`package.json`、`pnpm-lock.yaml`、`bundle-isolation.txt`、`scripts/generate-llms.mjs`、`scripts/pre-deploy-check.sh` 與 round-01 位元組相同。

驗證用的腳本與 log 在 session scratchpad 的 `verify-r2/`。獨立 consumer 的測試腳本（`measure.mjs`、`shape.test.mjs`、`ac17.test.mjs`、`other-bundlers.mjs`、`check-ci.cjs`）沿用 round-01 驗證者所寫的版本，本輪逐一讀過後對新的 tarball 重新執行；Next.js 的 route 拆分量測與突變腳本是本輪新寫的。Scratchpad 不是持久位置，重現所需的做法都寫在本檔。

## 裁決

**SHIP**：沒有 FIX 級發現。

- Round-01 的 O-1（build 不可重現）、O-2（門檻過鬆）、O-3（bundler 適用範圍）、O-6（文件出入）都已解決，各有可執行證據。
- `ac-status.json` 仍有兩條 `passes: false`，原因與 round-01 相同：**AC-21** 需要 MR pipeline 實跑，**AC-29** 屬 Release 階段。
- 新觀察 4 項（N-1 到 N-4），都不擋 SHIP。

## Build 可重現性（round-01 O-1）

### 結果

比對指令：`(cd dist && find . -type f | LC_ALL=C sort | xargs shasum) | shasum`。

| 情境                                                                   | 次數 | 結果                                                        |
| ---------------------------------------------------------------------- | ---- | ----------------------------------------------------------- |
| repo 內連續 `pnpm build`                                               | 5    | 5 次相同，`a14625e3404ddc09ce9e598f24c90718500cfe4e`        |
| `pnpm smoke:next` 內含的 build（第 6 次）                              | 1    | 與上面相同                                                  |
| repo 之外的副本（不同絕對路徑、獨立 `pnpm install --frozen-lockfile`） | 1    | 與 repo 相同                                                |
| `pnpm --dir <副本> run build`（從別的 cwd 呼叫）                       | 1    | 相同                                                        |
| `LC_ALL=zh_TW.UTF-8 LANG=zh_TW.UTF-8`                                  | 1    | 相同                                                        |
| `LC_ALL=C TZ=Pacific/Kiritimati`                                       | 1    | 相同                                                        |
| `src/components/` 內多出 `.DS_Store`、`README.md`、一個空目錄          | 1    | 相同（沒有 `index.ts` 的項目被略過，不影響產物）            |
| docker `node:22-alpine`（Linux 檔案系統、Node 22.23.5）連續 3 次       | 3    | 3 次相同，而且 368 個檔的雜湊與 macOS **逐檔相同**          |
| 對照：副本換回 `main` 的 `tsup.config.ts`                              | 3    | 3 次相同（`16243047…`）。目前的設定與 `main` 同等級         |
| 對照：副本換回 round-01 的 glob 版 `tsup.config.ts`                    | 3    | 3 次都不同（`45db7681…`、`b643fde9…`、`02b57a7e…`）         |
| 突變 M23：`readdirSync(...).sort().reverse()`                          | 1    | 雜湊不同（`68aa6ecd…`），full 66,131。證實成因是 entry 順序 |
| 突變 M22：拿掉 `.sort()`                                               | 1    | macOS 上雜湊不變。見觀察 N-3                                |

每次都是 368 個檔、173 個 `.js`、94 個 `chunk-*.js`、71 個 `components/*/index.js`。

### 嘗試打破

- **不同 cwd 直接呼叫 tsup**：`cd /private/tmp && <副本>/node_modules/.bin/tsup --config <副本>/tsup.config.ts` 以結束碼 1 失敗，訊息 `ENOENT: no such file or directory, scandir 'src/components'`。`main` 的設定在同樣的呼叫方式下也是結束碼 1（`Cannot find index: src/index.ts`）。兩者都是大聲失敗，沒有靜默產出錯誤產物，等級相同。
- **排序的 locale 相依**：`Array.prototype.sort()` 不帶比較函式時依 UTF-16 code unit 排序，不看 locale；兩種 locale 實測相同。71 個目錄名都是小寫加連字號，沒有大小寫排序差異的空間。
- **跨平台**：Linux 容器與 macOS 的 `dist/` 逐檔相同。跨平台不同本來不算 FIX，實測是相同。
- **`existsSync` 靜默漏掉**：見下一節與突變 M21。

### `existsSync` 有沒有漏掉元件目錄

- `src/components/` 有 71 個項目，全部是目錄，全部有 `index.ts`，沒有 `index.tsx`。
- build log 的 `CLI Building entry:` 列出 76 個 key（5 個固定 entry 加 71 個元件），`dist/components/*/index.js` 是 71 個。
- `dist/` 的檔名集合（把 chunk 與 `Drawer-*.d.ts` 的雜湊正規化後）與 round-01 的產物逐行相同。
- 突變 M21：新增一個只有 `index.tsx` 的元件目錄並從 `src/index.ts` re-export。`existsSync` 確實靜默略過它，實作被 inline 進 `dist/index.js`，閘門以 AC-12 變紅（`1 other top-level statement(s)`）。這條退路有閘門把關。

## 產物契約沒有被 entry 改寫改變

| 檢查                                                                                                      | 結果                                                           |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `dist/` 檔名集合（雜湊正規化）對 round-01 產物                                                            | 相同，368 個檔                                                 |
| `index.cjs`、`motion.cjs`、10 個公開宣告檔、`tokens.js`、`theme.js`、`tailwind-preset.js` 對 npmjs 0.23.1 | 15 個檔全部位元組相同                                          |
| `dist/index.js`、`dist/motion.js` 頂層語句種類（TypeScript parser）                                       | 只有 directive、import、export                                 |
| 74 個每元件 entry 檔（71 個元件加 `theme/index.js`、`locale/index.js`、`utils/cn.js`）                    | 都是純 re-export，含實作的 0 個                                |
| 有狀態單例的定義位置                                                                                      | store、`toastConfig`、`warned`、`LocaleContext` 各 1 個 ESM 檔 |
| plain Node `import('@arkite-ui/core')`                                                                    | 209 個 export，值為 undefined 的 0 個                          |

## 逐條 AC 結果

本輪重驗的條目。「獨立」指 repo 之外、以 `pnpm install` 安裝候選 tarball 的 consumer，不使用閘門腳本的程式碼。

| AC    | 結果       | 證據                                                                                                                                                                                                                                                                                                   |
| ----- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS       | 獨立：Button-only 的 entry 靜態閉包 1 個 chunk、禁止套件模組 0 個。閘門相同。0.23.1 基準在閘門下 AC-01 違反                                                                                                                                                                                            |
| AC-02 | PASS       | 獨立 11,507（最新相依）／10,838（repo 鎖版相依）；閘門 10,834（本機）／10,902（alpine）；上限 15,000                                                                                                                                                                                                   |
| AC-03 | PASS       | 獨立 entry 閉包 12,185／11,519、禁止套件 0；閘門 11,524／11,585；上限 16,000                                                                                                                                                                                                                           |
| AC-04 | PASS       | 獨立：三個 Radix peer 都在閉包外的 chunk、都不在閉包內；lazy chunk 38,685／32,799                                                                                                                                                                                                                      |
| AC-05 | PASS       | 獨立窮舉：209 個 entry（名稱取自已安裝套件的 ESM namespace，與 `api-report.txt` 相等），39 組與 `bundle-isolation.txt` 雙向差集皆空。閘門相同，alpine 內也相同                                                                                                                                         |
| AC-06 | PASS       | 新上限 77,000。獨立 66,879（最新相依）／66,226（鎖版相依）；閘門 66,226（本機）／66,658（alpine）。突變 M20、M20o、L2 會紅                                                                                                                                                                             |
| AC-07 | PASS       | 新上限 16,600。獨立 14,132／13,466；閘門 13,466（本機）／13,533（alpine）。突變 M30、L2m 會紅                                                                                                                                                                                                          |
| AC-08 | PASS       | (a) 拿掉 `sideEffects` 的候選副本：結束碼 1，`✗ AC-01 violated in scenario "button-only"`。(b) npmjs 0.23.1 tarball：結束碼 1，同一行，另有 AC-02、03、04、05、12。閘門內建的 reverse-control 也通過                                                                                                   |
| AC-09 | PASS       | 獨立：`exports` 8 個 key 且與 npmjs 0.23.1 的 `exports` deep-equal；`main`、`module`、`types`、`bin`、`files`、相依欄位相同；`sideEffects` 為 `["*.css"]`                                                                                                                                              |
| AC-10 | PASS       | 獨立：指標路徑都存在；178 個檔內 519 個相對 specifier 全部解析到 tarball 內                                                                                                                                                                                                                            |
| AC-11 | PASS       | 獨立：client 可達 96 個檔第一個語句都是 `"use client"`；pure-data 可達 3 個檔都沒有；兩集合不相交。突變 M4 會紅                                                                                                                                                                                        |
| AC-12 | PASS       | 獨立解析：`dist/index.js` 與 `dist/motion.js` 頂層只有 directive、import、export。突變 M1、M12、M21 會紅                                                                                                                                                                                               |
| AC-13 | PASS       | 獨立：11 個未匯出路徑的 `import()` 與 `require()` 都是 `ERR_PACKAGE_PATH_NOT_EXPORTED`                                                                                                                                                                                                                 |
| AC-14 | PASS       | `pnpm vitest run src/api-surface.test.ts` 通過；`git diff main --quiet -- api-report.txt` 為 0                                                                                                                                                                                                         |
| AC-15 | PASS       | 獨立：ESM 209、CJS 209、`api-report.txt` 209，三個名稱集合相等。React 18.3.1 與 19.3.1 的 consumer 各一次                                                                                                                                                                                              |
| AC-16 | PASS       | 獨立：五個 entry 都能 `require`；`require('@arkite-ui/core')` 只載入本套件的 `dist/index.cjs`                                                                                                                                                                                                          |
| AC-17 | PASS       | 獨立（plain Node ESM + jsdom，React 18.3.1 與 19.3.1）：`./motion` 的 `AnimatedToastContainer` 顯示 `.` 的 `toast.success()` 文字；`.` 的 `LocaleProvider` 給 zh-TW 時出現「關閉」，給自訂字串時出現該字串                                                                                             |
| AC-18 | PASS       | 10 個宣告檔都在且與 npmjs 0.23.1 位元組相同；`./scripts/verify-types-mixed-major.sh` 結束碼 0；獨立 consumer 的 `tsc --noEmit` 在 `bundler`、`node16`（ESM）、`node16`（`.cts`）三種設定、React 18 與 19 型別下都是 0（含 `@ts-expect-error` 反向對照）                                                |
| AC-19 | PASS       | `pnpm smoke:next` 結束碼 0，四項檢查全過                                                                                                                                                                                                                                                               |
| AC-20 | PASS       | `node:22-alpine`、`--network none`、只有本套件：`import('react')` 為 `ERR_MODULE_NOT_FOUND`，`import('@arkite-ui/core/theme')` 成功且四個函式都在，CJS 亦同；`src/cli/theme.test.ts` 通過                                                                                                              |
| AC-21 | **未驗證** | Pipeline 沒有實跑。`.gitlab-ci.yml` 與 round-01 驗證的版本位元組相同；結構檢查重跑 69 項全過。本機 `lint`、`typecheck`、`test`（97 檔 1417 個）、`format:check`、`audit --prod`、`build`、`smoke:next` 通過                                                                                            |
| AC-22 | PASS       | Job 定義沒有變動。`node:22-alpine` 內 `pnpm install --frozen-lockfile --ignore-scripts` 後 `pnpm run verify:treeshake`：結束碼 0，log 印出四個情境的實測值與新上限。違規時結束碼 1 由本輪突變確認。GitLab runner 上未實跑                                                                              |
| AC-23 | PASS       | `pnpm size` 三條：879 B／10 kB、1.29 kB／5 kB、2.85 kB／10 kB                                                                                                                                                                                                                                          |
| AC-24 | PASS       | `.gitlab-ci.yml` 相對 round-01 零變動（`cmp` 相同）；驗證者的 YAML 檢查重跑通過（無 `id_tokens`、`secrets`、`variables`；tag → never；唯一安裝是 `--frozen-lockfile`；`workflow` 與三個 publish 區塊 deep-equal 且文字零 diff）。Round-01 的 CI 突變 C1 到 C9 沒有重做（檢查腳本與被檢查的檔案都沒變） |
| AC-25 | PASS       | `DESIGN.md` 的段落涵蓋 (a) 到 (e)；`git diff HEAD -- DESIGN.md` 是 23 行新增、0 行刪除，Hard rule 第 1 條未動；對照表與 `bundle-isolation.txt` 以程式比對五個 peer 全部相等；規則 4 的 8 個 entry 與 `package.json` `exports` 的 8 個 key 集合相等；門檻敘述為 15／16／77／16.6 kB                     |
| AC-26 | PASS       | `llms.txt` 的段落與 `DESIGN.md` 逐字相同（3,966 字元）；`llms-full.txt` 含該段落；`pnpm run generate:llms` 重跑（含 6 次 build 內的執行）後兩檔 shasum 不變。「相對於已提交版本 diff 為空」要等 commit 後才成立                                                                                        |
| AC-27 | PASS       | 三份文件沒有 300 KB 的說法；`ARCHITECTURE.md` 的 Build & Bundle 段描述每元件 ESM、CJS 單檔與兩個尺寸閘門，門檻為 77,000／16,600                                                                                                                                                                        |
| AC-28 | PASS       | `.changeset/per-component-esm-split.md` 是 `'@arkite-ui/core': minor`，五項內容都在；`./scripts/verify-changesets.sh` 通過 6、警告 3、失敗 0。數字（91.5 → 10.8 kB、11.5 kB、32.8 kB）與閘門輸出（91,516 → 10,834、11,524、32,831）一致                                                                |
| AC-29 | **未驗證** | Release 階段                                                                                                                                                                                                                                                                                           |

既有測試沒有回歸：`pnpm lint`、`typecheck`、`test`（97 檔、1417 個）、`format:check`、`size`、`audit --prod`（0 弱點）結束碼都是 0。

## 量測值與新門檻的餘裕

gzip level 9 bytes。

| 情境              | 獨立（最新相依） | 獨立（鎖版相依） | 閘門（本機 Node 25） | 閘門（`node:22-alpine`） | 上限   | 0.23.1（閘門） |
| ----------------- | ---------------- | ---------------- | -------------------- | ------------------------ | ------ | -------------- |
| Button-only entry | 11,507           | 10,838           | 10,834               | 10,902                   | 15,000 | 91,516         |
| lazy-route entry  | 12,185           | 11,519           | 11,524               | 11,585                   | 16,000 | 92,731         |
| full              | 66,879           | 66,226           | 66,226               | 66,658                   | 77,000 | 63,548         |
| motion            | 14,132           | 13,466           | 13,466               | 13,533                   | 16,600 | 13,443         |

- 鎖版相依下，獨立腳本與閘門在 full、motion 上完全相同。閘門的量測可信。
- Build 可重現之後，同一個 commit 的閘門數字是固定的。Round-01 因 build 不可重現，full 在 65,953 到 66,548 之間浮動，alpine 量到 67,187；本輪 alpine 是 66,658。

收緊後的誤紅風險：

| 情境   | 閘門條件下的最大值 | 上限   | 餘裕（bytes） | 餘裕（對實測） | 所有量測的最大值          | 對該最大值的餘裕 |
| ------ | ------------------ | ------ | ------------- | -------------- | ------------------------- | ---------------- |
| full   | 66,658（alpine）   | 77,000 | 10,342        | 15.5%          | 67,187（round-01 alpine） | 9,813（14.6%）   |
| motion | 13,533（alpine）   | 16,600 | 3,067         | 22.7%          | 14,132（最新相依）        | 2,468（17.5%）   |

- 平台差異（Node 22 對 Node 25 的 zlib）是 0.5% 到 0.7%，相依升到最新是 +653／+666 bytes。兩者相加仍遠小於餘裕。
- 閘門以 lockfile 固定相依，而且 build 已可重現，所以同一個 commit 不會時紅時綠。會讓它變紅的只有真的長大：整庫再多約 10.3 kB gzip，或 motion 再多約 3.1 kB gzip。
- amd64 runner 沒有實測，見未驗證範圍。

## 突變結果

全部在 repo 之外的副本（`verify-r2/wt`，獨立安裝相依）上執行，每個突變之後從 repo 還原並確認副本與 repo 相同。

| 突變                                                                      | 抓到 | 結果                                                          |
| ------------------------------------------------------------------------- | ---- | ------------------------------------------------------------- |
| M0 不改（對照組）                                                         | —    | 閘門通過，`dist/` 雜湊與 repo 相同                            |
| **M20 整庫多 24 kB gzip 的不可壓縮常數（round-01 沒被抓到）**             | 是   | `✗ AC-06 … 89,788 gzip bytes (limit 77,000)`，結束碼 1        |
| M20o 整庫多約 11.8 kB                                                     | 是   | `✗ AC-06 … 78,064 (limit 77,000)`                             |
| M20u 整庫多約 10.9 kB                                                     | 是   | `✗ AC-06 … 77,091 (limit 77,000)`                             |
| M20u2 整庫多約 9.9 kB（對照：門檻以下）                                   | —    | 76,124，通過。門檻的實際觸發點在 +10.8 kB 附近                |
| M30 motion 多約 3.8 kB                                                    | 是   | `✗ AC-07 … 17,227 (limit 16,600)`                             |
| L1 把門檻常數改成剛好等於實測值（66,226／13,466）                         | —    | 通過。比較是「不超過」，與 AC 文字一致                        |
| L2 full 門檻改成實測值減 1                                                | 是   | `✗ AC-06 … 66,226 (limit 66,225)`                             |
| L2m motion 門檻改成實測值減 1                                             | 是   | `✗ AC-07 … 13,466 (limit 13,465)`                             |
| M1 從 `esmEntries` 拿掉 `theme/index`                                     | 是   | AC-12（27 個非 import／export 語句）                          |
| M4 拿掉 ESM config 的 banner                                              | 是   | AC-11                                                         |
| M12 ESM config 改成 `splitting: false`                                    | 是   | AC-12、AC-01、AC-02                                           |
| M21 新元件目錄只有 `index.tsx`（被 `existsSync` 靜默略過）並從 index 匯出 | 是   | AC-12                                                         |
| M22 拿掉 `.sort()`                                                        | 否   | macOS 上產物雜湊不變，閘門通過。不在任何 AC 內，見觀察 N-3    |
| M23 `.sort().reverse()`                                                   | 否   | 產物雜湊改變、功能與閘門都正常（full 66,131）。不在任何 AC 內 |

Round-01 的 tarball 類（T）、快照類（S）、CI 類（C）突變沒有重做：閘門腳本除兩個門檻常數外與 round-01 位元組相同，`.gitlab-ci.yml` 與 `bundle-isolation.txt` 也沒有變。

## 文件與實測的一致性

本輪重新量測，沒有引用 round-01 的數字。React external、minify。

| Bundler                              | Button-only entry（0.23.1 → 候選） | lazy-route 的 entry 靜態閉包（0.23.1 → 候選） | 候選的 entry 閉包內禁止套件模組數 |
| ------------------------------------ | ---------------------------------- | --------------------------------------------- | --------------------------------- |
| Vite 7.3.1（Rollup，閘門）           | 91,516 → 10,834                    | 92,731 → 11,524                               | 0                                 |
| webpack 5.113.0                      | 100,032 → 11,364                   | 101,614 → 12,935                              | 0（33 個都在 lazy chunk）         |
| esbuild 0.25.12（`splitting: true`） | 107,732 → 11,499                   | 108,266 → 50,960                              | 33                                |

Next.js 15.5.29（webpack）另外實測，因為文件寫的是「webpack (Next.js)」而 `smoke:next` 只驗 build 與 hydration，不驗 chunk 內容。做法：repo 之外的最小 App Router app，以 `pnpm install` 安裝 tarball；`/` 是 client component，用 `Button` 並以 `next/dynamic(() => import('./bell'), { ssr: false })` 載入用到 `Popover`、`DropdownMenu`、`SimpleTooltip`、`Modal` 的元件；`/other` 靜態 import 同一個元件。以 `.next/app-build-manifest.json` 列出每頁的初始 JS，搜尋 Radix 的三個字串標記。

| 套件版本 | `/` 的 First Load JS | `/` 初始 JS 內的 Radix 標記 | `/other` 初始 JS 內的 Radix 標記 |
| -------- | -------------------- | --------------------------- | -------------------------------- |
| 0.23.1   | 197 kB               | 3 個都有                    | 3 個都有                         |
| 候選     | 115 kB               | 0 個                        | 3 個都有（正向對照）             |

逐句對照：

| 文件敘述                                                                                                                                                   | 實測                                                            | 一致 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---- |
| `DESIGN.md` 規則 2、`ARCHITECTURE.md`、changeset：route 級拆分「verified／measured with Rollup (Vite) and webpack (Next.js)」                              | Vite、webpack 5、Next.js 15.5 三者的 entry 都沒有 Radix         | 是   |
| 同上：esbuild「tree-shakes unused components just the same」                                                                                               | esbuild Button-only 11,499、禁止套件 0                          | 是   |
| 同上：esbuild「kept a lazy route's Radix in the entry」                                                                                                    | esbuild lazy-route 的 entry 靜態閉包 50,960、禁止套件模組 33 個 | 是   |
| `README.md`：「a lazy route keeps its Radix in its own chunk (Vite/Rollup and webpack)」                                                                   | 同第一列                                                        | 是   |
| changeset：「no bundler does worse than 0.23.1」                                                                                                           | 上表六組都變小；但整庫全用的情境變大約 4%，見觀察 N-2           | 部分 |
| `DESIGN.md` 規則 4 的 entry 清單                                                                                                                           | 8 個，與 `exports` 的 8 個 key 集合相等                         | 是   |
| 門檻：`DESIGN.md`／`llms.txt`（77 kB、16.6 kB）、`ARCHITECTURE.md`／`CONTRIBUTING.md`／`smoke/treeshake/README.md`（77,000、16,600）、`README.md`（77 kB） | 與 `scripts/verify-tree-shaking.mjs` 的 `LIMITS` 相同           | 是   |

舊門檻殘留：對 repo 內全部 tracked 與 untracked 檔（排除 `changes/`、lockfile、`CHANGELOG.md`、`storybook-static/`）搜尋 `100,000`、`100_000`、`24,000`、`24_000`、`100 kB`、`24 kB`，沒有任何結果；同一個搜尋方式找 `77,000`、`16,600` 會命中上述所有位置，確認搜尋本身有效。`changes/` 內除 round-01 檔外，只剩 `README.md` 的閘門 A 裁決原文與 `00-proposal.md` 的 revision 2 修訂紀錄提到舊值，都是歷史紀錄。

## FIX 清單

無。

## 觀察（不擋 SHIP）

### N-1 Lifecycle 文件的狀態欄沒有跟上

- `00-proposal.md` 第 3 行仍是 `revision: 1`，但修訂紀錄與內文已是 revision 2，`01-design.md` 寫 `based_on_proposal_revision: 2`，change 的 `README.md` 也寫「revision 2，已核准」。`check-changes` 優先讀 `revision:` 這一行，所以它看到的 Proposal 版本是 1。重現：`sed -n 3p changes/2026-11-30-per-component-esm-split/00-proposal.md`。
- Change 的 `README.md` 階段表：Verify 一列寫「尚未建立」，Build 一列寫「門檻校準問題待裁決」。兩者都已過時。

驗證者不能改這些檔，交給協調者。

### N-2 Changeset 的「no bundler does worse than 0.23.1」沒有涵蓋整庫全用的情境

Button-only 與 lazy-route 兩個情境在四種 bundler 下都變小，這句話在它所在段落（route 級拆分）的脈絡下成立。但用到幾乎全部元件的 consumer 會略為變大：閘門的 full 情境 0.23.1 是 63,548、候選是 66,226（+2,678，+4.2%）；motion 是 13,443 對 13,466。重現：`node scripts/verify-tree-shaking.mjs --source <0.23.1 tarball>` 與不帶 `--source` 各跑一次，比較 `sizes` 表。

Proposal 的風險表已經記載這個代價（當時估 3.6%），沒有 AC 要求 changeset 寫出來，所以不列 FIX。Changeset 會原文進 `CHANGELOG.md`，建議把那一句限定在量過的兩個情境，或補一句整庫全用時約多 4%。

### N-3 可重現性沒有常駐檢查，而且 `.sort()` 在 macOS 上測不出來

- 拿掉 `.sort()`（M22）後 macOS 上的產物雜湊不變，因為這台機器的 `readdirSync` 本來就回傳排序後的結果。排序在這裡是對其他檔案系統的保險；Linux 容器在有 `.sort()` 的情況下與 macOS 逐檔相同，沒有另外量「Linux 上拿掉 `.sort()`」的結果。
- Repo 內沒有任何測試或 CI 步驟比對兩次 build。之後若有人把 entry 改回 glob，或加入其他順序不固定的來源，不會被自動擋下。沒有 AC 要求可重現，所以只列觀察。

### N-4 `tsup.config.ts` 與文件裡「chunk 檔名每次 build 都會變」的說法已經不精確

`tsup.config.ts` 的註解寫 chunk 名「change per build」。現在同一份原始碼的 chunk 名是固定的，內容變了才會變。`DESIGN.md` 與 changeset 寫的是「change with every release」，仍然正確。不影響行為。

### Round-01 觀察的現況

| 觀察 | 現況                                                                                                                      |
| ---- | ------------------------------------------------------------------------------------------------------------------------- |
| O-1  | 已解決。見「Build 可重現性」                                                                                              |
| O-2  | 已解決。M20 現在會紅；門檻觸發點約在整庫 +10.8 kB、motion +3.1 kB                                                         |
| O-3  | 已解決。四處文件都註明適用範圍，且與本輪實測一致；Next.js 另外實測成立                                                    |
| O-4  | 沒有變好也沒有變壞。74 個每元件 entry 檔仍是純 re-export、仍都帶 directive、仍不在 AC-11 的可達性定義內                   |
| O-5  | 沒有變動（閘門腳本的邏輯與 `.gitlab-ci.yml` 都沒改）。T17、T21、S7 與「AC-24 沒有常駐檢查」維持原狀，本輪沒有重做這些突變 |
| O-6  | 已解決。規則 4 與 `exports` 相等。「chunk 名每次 build 都變」的出入因 O-1 修正而反過來，見 N-4                            |

## 未驗證範圍

- **GitLab pipeline**：沒有 push，`treeshake` 與所有既有 job 都沒有在 runner 上跑（AC-21；AC-22 只有容器等價證據）。`keyboard:browser`、`typecheck:react19`、`test:react19`、`frontend-compliance`、`changeset:check`、`publish:npmjs:dryrun` 本機也沒有跑。
- **amd64 runner 與帶 `node_modules/` cache 的 job**：容器實跑是 arm64、全新安裝。新門檻在 amd64 上的實測值沒有量；依 arm64 的平台差異推估餘裕足夠，但這是推估。
- **AC-26 的最後一句**：要等 commit 之後 `git diff --exit-code llms.txt llms-full.txt`。
- **AC-29**：Release 階段。
- **Round-01 的 T、S、C 類突變**：沒有重做，理由見「突變結果」。
- **Linux 上拿掉 `.sort()` 的結果**、**Windows 上的 build**：沒有量。
- **Turbopack、Parcel、Rollup 單獨使用**：只量了 Vite（Rollup）、webpack 5、Next.js 15.5（webpack）、esbuild。
- **`scripts/pre-deploy-check.sh` 完整執行**與 **Storybook build**：沒有跑（該腳本本輪沒有變動）。

## 收尾狀態

- `git status` 相對開始前只多出本檔，以及 `ac-status.json` 的修改（兩者都在原本就 untracked 的 `changes/` 內）。`smoke/next/pnpm-lock.yaml` 在 `pnpm smoke:next` 後已還原。
- `git diff HEAD | shasum` 結束時仍是 `8536739e2ef162d74f37c370420a969725e5ee1d`。
- 沒有 commit、push，沒有觸發 pipeline，也沒有對 GitHub 或 GitLab 寫入。
