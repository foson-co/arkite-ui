# 03 Build：已棄用 JS preset 的 radius 解析位置

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `feat/legacy-preset-radius`，從 `1009d8c`（Gate A 通過的規格 commit）開出
- 工作樹：獨立 git worktree（agent 專屬），未 push
- 採用的切片：方案 B 的 Slice B1（D1＝方案 B）。方案 A 的 Slice A1、A2 不採用，未實作

## 進度

| 切片 | 狀態 | Commit               | 備註                                                        |
| ---- | ---- | -------------------- | ----------------------------------------------------------- |
| B1   | 完成 | `37caa23`、`2310b23` | 先鎖定測試（對現況直接通過），再改文件、重新生成、changeset |
| —    | —    | 本檔所在的 commit    | `03-build.md`、README status `built`                        |

## 開工前 baseline

2026-12-07，於 `1009d8c`（工作樹乾淨，先 `pnpm install --frozen-lockfile`）。

| 指令                                                                      | 結果                                                                                  |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm lint`                                                               | 通過（0 warning）                                                                     |
| `pnpm typecheck`                                                          | 通過                                                                                  |
| `pnpm format:check`                                                       | 通過                                                                                  |
| `pnpm test`（`unit`）                                                     | 通過：103 個檔、1549 個測試；1 個檔（10 個測試）skipped                               |
| `pnpm build`                                                              | 通過                                                                                  |
| `pnpm size`                                                               | 通過；`dist/tailwind-preset.js` 965 B brotli（上限 10 kB）                            |
| `node scripts/verify-tree-shaking.mjs`                                    | PASS                                                                                  |
| `pnpm vitest run --project style-browser src/theme/radius.style.test.tsx` | 通過：13 個測試                                                                       |
| 0.24.0 探針 `r02-preset-probe.mjs`（build 後）                            | 輸出與 `00-proposal.md` 2.2 節相同（A 讀 `var(--radius)`；B、C 讀 `var(--radius-*)`） |

skipped 的是 `src/cli/theme.test.ts` 的 `describe.skipIf(!built)`：baseline 的 `pnpm test` 在 `pnpm build` 之前跑，`dist` 不存在。收尾時 `dist` 已在，它跑且通過。不是既有失敗。

## 實作決策

1. **鎖定測試的 loader 比照 `src/theme/color-utilities.test.ts`**：同樣以 `tailwindcss` 匯出的 `compile()`、`// @vitest-environment node`、`createRequire` 解析 `tailwindcss/index.css`，其他套件（`tw-animate-css`）回傳空內容。沒有引入 `@tailwindcss/node`，沒有任何 `.pnpm` 路徑。
2. **preset 從原始碼載入**：`loadModule` 直接回傳 `import arkiteConfig from './tailwind-preset'`，只接受解析到 `src/tailwind-preset.ts` 的 id，其他 id 丟錯。結果不取決於有沒有先 build（Design 第 3 節）。
3. **同一個檔一起鎖 I-1（AC-01）**：`styles.css only` 與 `styles.css plus @config the preset` 兩種輸入，`.rounded-*` 必須是 `var(--radius-lg/md/sm)`，`--radius-*` 宣告必須是寫死的 base 字串。接法 A 另斷言輸出裡沒有 `--radius-*` 也沒有 `--radius:` 宣告（Proposal 坑 2）。
4. **I-3（AC-03）用 inline snapshot**：`src/tailwind-preset.test.ts` 新增一個 describe，把 `darkMode`、`content`、`plugins`、`theme.extend` 的 key 順序、以及去掉 `borderRadius` 後的 `theme.extend` 整個寫成 inline snapshot（由 vitest `-u` 從現況產生，preset 未修改）。比「key 集合加幾個代表值」嚴格，等同 AC-03 的深度相等。
5. **README 的 preset 範例由 TS import 改成 `@config`**：原本只有 `import arkitePreset from '@arkite-ui/core/tailwind'`，在 Tailwind v4 沒有可以放它的地方（v4 不讀 `tailwind.config.*` 的 `presets`，除非經 `@config`）。改成 `@config '@arkite-ui/core/tailwind';`，與 `DESIGN.md`、preset 檔頭註解、AC-05 的寫法一致。屬文件範圍內的措辭判斷，不改任何 export。
6. **`ThemeSystem.mdx` 改了兩處，不只一處**：D2 指定「`.dark` 不動三個 utility」那一條（AC-06）；同檔的 token 表下方（`--radius` 說明段）有同一句「三個 step 在 `:root` 解析、巢狀覆寫不影響」的無條件說法，若不改就和新的 `.dark` 條目互相矛盾（違反 I-5）。兩處都只加「以 `styles.css` 載入時」的限定與指向 `DESIGN.md` Radius 的引用。同一檔、同一事實，未擴大到 D2 排除的 `violet.css` 檔頭或 `MIGRATION.md`。
7. **changeset 是 patch**（D4），只描述文件更正，明寫 preset 與 `styles.css` 輸出不變。

## 偏差／新限制

- 無規格偏差。preset、`src/styles/**`、`MIGRATION.md` 未動：`git diff --stat 1009d8c` 不含 `src/tailwind-preset.ts` 與 `src/styles/`。
- 分支起點 `1009d8c` 是 `main` `1b6b106` 之上的規格 commit；合併前需與並行 change（`2026-12-07-contrast-focus`、`2026-12-07-hover-signals`）的 `DESIGN.md` 對齊，`llms-full.txt` 衝突一律重跑 `pnpm generate:llms`。
- `git commit` 的 pre-commit（lint-staged）會用共用的 git stash 暫存備份（`[COMPLETED] Backed up original state in git stash`），並自行還原、清除；並行 worktree 同時 commit 時要留意。

## 生成檔

- `llms-full.txt`：`pnpm generate:llms` 重新生成，只有 Radius 條目一行變動，與 `DESIGN.md` 逐字相同。
- `llms.txt`：重新生成後無變動。
- `api-report.txt`：不涉及（未改型別）。

## 收尾檢查

2026-12-07，於 `2310b23`。

| 指令                                                                      | 結果                                                                              |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `pnpm lint`                                                               | 通過                                                                              |
| `pnpm typecheck`                                                          | 通過                                                                              |
| `pnpm format:check`                                                       | 通過                                                                              |
| `pnpm test`（`unit`）                                                     | 通過：105 個檔、1564 個測試（新增 2 個檔的 5 個測試；CLI smoke 因 dist 存在而跑） |
| `pnpm build`                                                              | 通過                                                                              |
| `pnpm size`                                                               | 通過；`dist/tailwind-preset.js` 965 B（與 baseline 相同）                         |
| `node scripts/verify-tree-shaking.mjs`                                    | PASS                                                                              |
| `dist/tailwind-preset.js` 含 `"use client"`                               | 0 筆                                                                              |
| `pnpm vitest run --project style-browser src/theme/radius.style.test.tsx` | 通過：13 個測試                                                                   |
| 0.24.0 探針                                                               | 與 baseline 輸出逐字相同（`diff` 無差異）                                         |
| `pnpm generate:llms` 後 `git status`                                      | 乾淨                                                                              |
| `check-changes changes/`                                                  | 錯誤 0                                                                            |

## 收斂比對（Slice B1）

| AC    | 狀態   | 證據／對應 diff                                                                                                                                                                                                               |
| ----- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | 已實作 | 未動 `src/styles/**`；`src/tailwind-preset.compile.test.ts` 的 `styles.css only`／`plus @config` 兩案鎖住 `.rounded-*` 與 `--radius-*` 字串；探針輸出與 baseline 逐字相同                                                     |
| AC-02 | 已實作 | 未動樣式；既有 `src/theme/radius.style.test.tsx`（含 fast-check 巢狀覆寫）收尾時通過                                                                                                                                          |
| AC-03 | 已實作 | 未動 `src/tailwind-preset.ts`；`src/tailwind-preset.test.ts` 新增 inline snapshot 鎖住 `borderRadius` 以外的設定、`darkMode`、`content`、`plugins`                                                                            |
| AC-04 | 已實作 | 收尾檢查表：test、lint、typecheck、size（965 B < 10 kB）、tree-shaking 全通過，無 `"use client"`                                                                                                                              |
| AC-05 | 已實作 | `DESIGN.md` Radius 條目加 (a) `styles.css`（含同 build 另 `@config` preset）時成立、(b) 只用已棄用 preset 時 utility 直接讀 `var(--radius)`、巢狀覆寫會改變三者、(c) `:root` 兩種接法相同；`llms-full.txt` 重新生成，逐字相同 |
| AC-06 | 已實作 | `README.md` 第 2 節：標 deprecated、建議 `styles.css`、說明 preset 只對應變數不定義值、巢狀差異並連到 `DESIGN.md#spacing-radius-elevation`；`ThemeSystem.mdx` `.dark` 條目加「Loaded through `styles.css`」限定（另見決策 6） |
| AC-07 | 已實作 | `src/tailwind-preset.compile.test.ts`：接法 A `.rounded-lg` 為 `var(--radius)`，`md`／`sm` 與 C 編譯出的 `--radius-md`／`--radius-sm` 字面相等；檔頭註解寫明失敗時須同步文件                                                  |

方案 A 的 AC-10 到 AC-15：不採用（Gate A D1＝方案 B），不實作。

## 未驗證項／交給 Verify

- **突變檢查未做**：Design 第 5 節的方案 B 突變（把 preset 的 `lg` 改成 `var(--radius-lg)`，鎖定測試必須失敗）在 Build 時暫改產品檔的操作被權限擋下，未執行。依測試內容推論會讓 `with the deprecated preset alone` 一案失敗，需由 Verify 實測。
- AC-05／AC-06 的文字涵蓋度需 Verify 人工比對（Design I-5）。
- Proposal R2（混合接法）未處理，屬 non-goal。

## Verify 後的修正與 Gate B 建議項（2026-12-07）

| Commit    | 來源                          | 內容                                                                                                                                                                     |
| --------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `46ee10f` | round-01 F-1（orchestrator）  | `README.md` JS preset 段落：preset 也不會產生部分元件 utility；固定值（shadows、durations）不是變數。round-02 以此 commit 驗證並 SHIP。先前漏記，於此補上                |
| `3afba80` | round-02 O-4（Gate B 建議項） | 同段落的例子拿掉 `animate-shimmer`（沒有元件使用），只留元件真正用到、且只在 `styles.css` 產生的 `hover:bg-primary-hover`（`Button`）與 `shadow-sticky-right`（`Table`） |

`3afba80` 的查證與範圍：

- 以 Tailwind `compile()` 分別編譯「`@import 'tailwindcss'` + `@config` preset」與「`styles.css`」（暫時探針，未提交）：`hover:bg-primary-hover`、`shadow-sticky-right`、`animate-shimmer` 都只在 `styles.css` 產生；對照組 `shadow-sticky-left`、`rounded-lg` 兩邊都有。`Button.tsx` 與 `Table.tsx` 分別使用前兩者；`src/` 沒有任何元件使用 `animate-shimmer`。
- 這段「does not generate every utility」只在 `README.md`；`DESIGN.md` 與 `src/stories/docs/ThemeSystem.mdx` 沒有這句、也沒有 `animate-shimmer`，不需改。`src/tailwind-preset*.test.ts` 沒有斷言這段文字（`compile.test.ts` 檔頭只提到三份文件描述 radius 差異）。README 不進 `llms*.txt`。
- 驗證者的 `04-verify/acceptance/r02-readme.mjs` 與 `ac05-06-docs.mjs` 在 `3afba80` 重跑 ALL PASS（段落點名的兩個 utility 皆 preset-alone=false、styles.css=true）。

收尾檢查（`3afba80`）：

| 指令                                               | 結果                                                                               |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check` | 通過                                                                               |
| `pnpm test`                                        | 105 檔、1564 過（與 `2310b23` 相同）                                               |
| `vitest run --project style-browser`               | 16 檔、526 過                                                                      |
| `vitest run --project keyboard-browser`            | 7 檔、74 過                                                                        |
| `pnpm build`                                       | 通過；`llms.txt`、`llms-full.txt`、`api-report.txt`、`bundle-isolation.txt` 無差異 |
| `check-changes changes/`                           | 錯誤 0                                                                             |

狀態改為 `verified`：round-02 已 SHIP（`04-verify/round-02-ship.md`，`verdict: SHIP`），依 lifecycle「`verified` 表示 Gate B 已 SHIP，等待合併、tag 或 release 紀錄」。`3afba80` 在被驗證的 `46ee10f` 之後，只改 README 一個例子、經上述腳本重跑確認，不另開驗證輪。

## 下一步

- 合併（隨 0.25 整批 release）。
- 合併後依 D5 以 commit 關閉 issue #8，留言說明採方案 B、隨 0.25 出貨。
