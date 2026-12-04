# 02 Plan：每元件 ESM 拆檔

revision: 2
based_on_design_revision: 3

全部 slice 都在 repository `arkite-ui`。閘門 A 與 Plan Gate 通過前不動任何產品程式碼。

## 切片總覽

| Slice | 內容                                                                  | 相依                                 | 可並行                        |
| ----- | --------------------------------------------------------------------- | ------------------------------------ | ----------------------------- |
| S1    | Tree-shaking 閘門：腳本、fixture、button-only 情境，先紅              | 無                                   | 與 S5 的 `DESIGN.md` 草稿並行 |
| S2    | ESM 拆檔 build，讓 S1 轉綠，相容性全過                                | S1                                   | 否（S3、S4 都依賴它的產物）   |
| S3    | 閘門擴充：lazy-route、隔離矩陣、full、motion、tarball-shape、反向對照 | S2                                   | 與 S4、S5 並行                |
| S4    | CI 接線與 size-limit 調整                                             | S2（job 可先寫，需 S3 完成才算完成） | 與 S3、S5 並行                |
| S5    | 文件與 changeset                                                      | S2（數字與對照表需 S3 的快照）       | 與 S3、S4 並行                |
| S6    | Release 與 consumer adoption                                          | S1 到 S5 完成且 Gate B SHIP          | 不在本次 Build 範圍           |

每個 slice 都是從產物到驗證自成一條：S1 與 S3 是「可執行的驗收」，S2 是「讓它成立的 build」，S4 是「讓它持續成立的 pipeline」，S5 是「讓 consumer 知道怎麼用」。

## S1：Tree-shaking 閘門骨架（先紅）

目的：在改 build 之前，先有一支能重現 issue 的可執行檢查，並留下 baseline。

- 受影響檔案
  - 新增 `scripts/verify-tree-shaking.mjs`（名稱可調整）：pack、解開到暫存 `node_modules/@arkite-ui/core`、以 Vite 打包指定情境、依 Rollup bundle 資訊判定。接受「套件來源」參數（tarball 或目錄）。
  - 新增 `smoke/treeshake/`（名稱可調整）：fixture 的 entry 與 route 原始檔。
  - `package.json`：新增 script（例如 `verify:treeshake`）；`devDependencies` 明確加入 `vite`，版本與 lockfile 內現有解析一致。
  - `pnpm-lock.yaml`：隨之更新。
  - `.prettierignore`、`.gitignore`：排除閘門的暫存輸出目錄（若放在 repo 內）。
- 修改順序：先寫 button-only 情境與 AC-01、AC-02 的斷言，對目前的 `main` 執行，確認**失敗**並記錄數值（預期 entry 約 91,854 bytes，且含全部禁止套件）。
- Generated artifacts：無。
- Consumer impact：無（只有 devDependency 與 repo 內腳本）。
- 測試與完成定義
  - 在 `main` 的 dist 上執行，AC-01、AC-02 的檢查失敗，輸出列出實測 bytes 與違規套件。這份輸出寫進 `03-build.md` 當 baseline。
  - 腳本可用參數指定 0.23.1 的已發佈 tarball 並得到同樣的失敗，作為 AC-08 的一半。
  - `pnpm lint`、`pnpm format:check`、`pnpm audit --prod` 不受影響（AC-21 的局部）。
- Rollback：刪除新增檔案與 devDependency。

## S2：ESM 拆檔 build

目的：改 `tsup.config.ts`，讓 ESM 以每元件 entry 加 splitting 輸出，其餘產物不變。

- 受影響檔案與 symbol
  - `tsup.config.ts`：把現行元件組 config 拆成 A-esm（完整 entry 清單、`format: ['esm']`、`splitting: true`、banner、dts 只針對 `index` 與 `motion`）與 A-cjs（`index`、`motion`、`format: ['cjs']`、banner）。config B 不動。entry 清單依 Design 第 5.1 節。
  - `package.json`：`exports`、`sideEffects`、`files`、`main`、`module`、`types` **都不改**。
- 修改順序
  1. 開工前跑 baseline：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build`、`pnpm smoke:next`，結果寫進 `03-build.md`。
  2. 改 `tsup.config.ts`，`pnpm build`。
  3. 比對新舊 dist：`index.cjs`、`motion.cjs`、五組 `.d.ts`／`.d.cts` 的檔名集合必須相同；`index.d.ts` 與 `index.cjs` 預期位元組相同（spike 結果），若不同需在 `03-build.md` 說明差異來源。
  4. 跑 S1 的閘門，確認 button-only 轉綠。
  5. 跑相容性檢查。
- Generated artifacts：`dist/`（不進版控）。`llms.txt`、`llms-full.txt`、`api-report.txt` 在本 slice 不應變動。
- Consumer impact：發佈佈局改變，public API 不變。
- 測試與完成定義
  - AC-01、AC-02：S1 的閘門轉綠。
  - AC-09：`package.json` 的 `exports` 與 `sideEffects` 相對於 `main` 無 diff。
  - AC-11、AC-12：逐檔 directive 與 `dist/index.js` 頂層語句檢查通過（可先用臨時指令驗證，正式檢查在 S3 進閘門）。
  - AC-14：`pnpm vitest run src/api-surface.test.ts` 通過，`api-report.txt` 零 diff。
  - AC-15、AC-16：Node 內 ESM／CJS export 名稱集合相等且為 209；CJS 各 entry 可 `require`，`index.cjs` 單檔。
  - AC-17：以 built ESM 驗證 `.` 與 `./motion` 共用 toast store 與 locale context。
  - AC-18：宣告檔名集合不變；`scripts/verify-types-mixed-major.sh` 通過；兩種 `moduleResolution` 的 `tsc --noEmit` 通過。
  - AC-19：`pnpm smoke:next` 四項全過。
  - AC-20：無 `react` 的 Node 環境可 import `./theme`；`src/cli/theme.test.ts` 通過。
  - AC-21 的局部：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm format:check` 通過。
- 風險點（Build 需特別確認）
  - dts 的產生方式：spike 是 A-esm 與 A-cjs 各跑一次。若 build 時間或同名檔寫入有問題，可改為單一 dts-only config，但須滿足 AC-18。
  - `"use client"` 是否落在每個 chunk 取決於 tsup 版本行為，以 AC-11 逐檔確認。
- Rollback：revert `tsup.config.ts`。

## S3：閘門擴充

目的：把剩下的情境與 tarball 形狀檢查補進 S1 的腳本，並建立隔離快照。

- 受影響檔案
  - `scripts/verify-tree-shaking.mjs`：新增 lazy-route、isolation、full、motion、tarball-shape 情境。
  - `smoke/treeshake/`：新增 route 模組；isolation 的 entry 由腳本依 `api-report.txt` 的 `value` 名稱產生到暫存目錄，檔名用序號，不直接用 export 名稱（避免 `Toast`／`toast` 在不分大小寫的檔案系統相撞）。
  - 新增隔離快照檔（例如 `bundle-isolation.txt`，位置與格式由 Build 決定），必要時加入 `.prettierignore`。
  - 新增一個反向對照的測試入口（腳本的 self-test 模式或獨立的 Vitest 測試）：以拿掉 `sideEffects` 的套件副本與 0.23.1 tarball 執行閘門，斷言非 0 結束碼。0.23.1 tarball 的取得方式需避免在每個 MR 從 registry 下載；建議 self-test 只用「拿掉 `sideEffects` 的候選副本」，0.23.1 tarball 的對照在 Verify 階段手動執行並留證據。
- 修改順序：tarball-shape → lazy-route → full、motion → isolation 與快照 → 反向對照。
- Generated artifacts：隔離快照檔（提交進 repo，由腳本的更新模式產生，不手改）。
- Consumer impact：無。
- 測試與完成定義
  - AC-03、AC-04：lazy-route 情境通過，且三個 Radix peer 都落在非 entry 靜態閉包的 chunk。
  - AC-05：isolation 情境對全部 runtime export 通過；快照內容與 Design 第 6.3 節的初始名單一致，若不一致，在 `03-build.md` 記錄差異並回頭確認 Design。
  - AC-06、AC-07：full、motion 情境在門檻內，實測值寫進 `03-build.md`。
  - AC-08：反向對照失敗且輸出指出 AC-01 情境。
  - AC-10 到 AC-13：tarball-shape 情境通過。
  - AC-09：tarball-shape 情境內含 `exports` key 集合與 `sideEffects` 值的斷言。
- Rollback：移除新增情境；S1 的 button-only 仍可獨立運作。

## S4：CI 接線與 size-limit 調整

目的：讓閘門在每個 MR 與 main 執行，並移除失去意義的單檔預算。

- 受影響檔案與區塊
  - `.gitlab-ci.yml`：在 `check` stage 新增 tree-shaking 閘門 job（沿用 `.node-setup`，`rules` 與其他 check job 相同，不 `allow_failure`，不宣告 `id_tokens`）。**不得修改** `workflow`、`publish:gitlab`、`publish:npmjs`、`publish:npmjs:dryrun` 區塊。
  - `package.json` 的 `size-limit`：移除 `dist/index.js` 與 `dist/motion.js` 兩條，保留 `dist/tailwind-preset.js`、`dist/tokens.js`、`dist/theme.js`。
  - `scripts/pre-deploy-check.sh`：調整印出 `dist/index.js` 大小的訊息（拆檔後該數字只代表 re-export 殼）。
- 修改順序：先改 size-limit 與腳本訊息，再加 CI job，最後在 MR pipeline 實跑確認。
- Generated artifacts：無。
- Consumer impact：無。
- 測試與完成定義
  - AC-22：MR pipeline 出現該 job，log 含每個情境的實測 bytes 與上限；刻意製造一次違規（例如暫時拿掉 `sideEffects` 的 commit，驗證後移除）確認 pipeline 會紅，證據寫進 `03-build.md`。
  - AC-23：`pnpm size` 只剩三條且通過。
  - AC-24：job 定義不含 `id_tokens` 與 secret 變數、tag pipeline 不執行、無未鎖版安裝；`git diff main -- .gitlab-ci.yml` 中 `workflow` 與三個 publish 區塊無變更。
  - AC-21：MR pipeline 上既有 job 全綠，沒有 job 被移除或改成 `allow_failure`。
- 注意事項
  - `node:22-alpine` 沒有 bash 與 git；閘門用 Node 腳本，不依賴兩者。
  - cache key 沿用 `${CI_COMMIT_REF_SLUG}`（與其他 musl job 相同），不要與 playwright image 的 job 共用。
  - 依 `.gitlab-ci.yml` 開頭的警告，publish 路徑不會被 MR pipeline 完整驗到；本 slice 不碰該路徑，`publish:npmjs:dryrun` 仍須綠。
- Rollback：移除新 job，還原 `size-limit` 兩條。

## S5：文件與 changeset

目的：讓 consumer 與 AI agent 知道怎麼 import，並更正與事實不符的文件。

- 受影響檔案與 symbol
  - `DESIGN.md`：新增 `Imports and load budget` 段落（英文），含 optional peer 對照表。
  - `scripts/generate-llms.mjs`：`header` 樣板新增同名短段落；來源策略依 Design 第 9 節擇一。
  - `llms.txt`、`llms-full.txt`：由 `pnpm run generate:llms` 重新產生，不手改。
  - `ARCHITECTURE.md` 的 Build & Bundle 段：更新 entry 表、預算說明、Tree-shakeable 與 Side effects 兩行。
  - `CONTRIBUTING.md` 的 Bundle Size Budget 段與指令表：改為說明閘門與剩下的 size-limit。
  - `README.md` 的 Bundle Monitoring 一行。
  - `.changeset/<name>.md`：`@arkite-ui/core` minor，內容依 AC-28。
- 修改順序：`DESIGN.md` 草稿可與 S1 並行；optional peer 對照表等 S3 的快照定案後再填入；最後跑 generator。
- Generated artifacts：`llms.txt`、`llms-full.txt`。
- Consumer impact：文件與 CHANGELOG。
- 測試與完成定義
  - AC-25：`DESIGN.md` 含該段落與五項內容；對照表與隔離快照一致。
  - AC-26：`pnpm run generate:llms` 後 `git diff --exit-code llms.txt llms-full.txt` 為空，且兩檔含該段落。
  - AC-27：三份文件不再出現 `dist/index.js` 300 KB 預算的說法。
  - AC-28：changeset 存在、類型為 minor、內容涵蓋五項；`pnpm changeset status --since=origin/main` 通過。
  - `pnpm format:check` 通過（`changes/` 下的文件也在 Prettier 檢查範圍內）。
- Rollback：revert 文件變更。

## S6：Release 與 consumer adoption（不在本次 Build 範圍）

Gate B SHIP 且合併後才進行，各步驟屬對外動作，需各自取得授權。

1. `pnpm release:cut`：changeset version、重新產生 llms 文件、commit、tag、推 GitLab；tag pipeline 把版本送進 npm 暫存區。
2. `pnpm release:finish`：2FA 核准、確認 npm 可安裝、推 GitHub 鏡像、starter 金絲雀、確認 `ui.foson.co` 與 `starter.foson.co`。
3. 從 npmjs 下載該版本 tarball，以閘門腳本的「套件來源」參數重跑（AC-29）。
4. 回覆 GitHub issue `foson-co/arkite-ui#4`，附實測數字與升版說明。
5. mutant-go Play 升版：在該 repository 開 child change（`parent` 指向本 change），記錄升版前後的首頁 chunk 大小，並移除自製語言選單等 workaround。

完成定義：AC-29；`05-release.md` 記錄版本、tarball 驗證、金絲雀結果與 consumer adoption 狀態。Producer released 與 consumer adopted 分開追蹤。

## S7：CJS 共用狀態（revision 2 新增）

目的：修正 CJS 下 `.` 與 `./motion` 的 toast store／locale context identity 分裂（AC-30 到 AC-32），依 Design 5.4。相依：S2、S3。

- 受影響檔案
  - `tsup.config.ts`：CJS 元件組加 `onResolve` plugin；新增共用狀態檔的 CJS entry。
  - `scripts/verify-tree-shaking.mjs`：新增預設情境（CJS identity 行為檢查 AC-30、靜態檢查 AC-31）；AC-16 的檢查依修訂後文字調整（若閘門內有）。jsdom 已是 devDependency。
  - `smoke/treeshake/`：該情境需要的 fixture（若有）與 README 對照表。
  - `.changeset/per-component-esm-split.md`：補一段 CJS 修正說明。
  - `ARCHITECTURE.md`：CJS 產物描述由「單一檔」改為「每個 public entry 一個檔，加共用狀態檔」。
- 修改順序：先加閘門情境並對 npmjs 0.23.1 與目前工作樹的產物跑出紅燈（baseline），再改 build 轉綠。
- 完成定義
  - AC-30、AC-31、AC-32 通過；AC-32 的反向對照以 0.23.1 tarball 實跑。
  - AC-15（209／209）、AC-16（修訂後）、AC-17、AC-18（宣告檔位元組相同）、AC-19 重跑通過。
  - ESM 產物相對改動前逐檔相同；`pnpm build` 連續多次仍位元組可重現。
  - `pnpm lint`、`typecheck`、`test`、`format:check`、`size`、`verify:treeshake` 通過。
- Rollback：revert `tsup.config.ts` 的 CJS 部分與閘門情境。

## Readiness check

### AC 對應 slice

| AC    | Slice  | AC    | Slice  | AC    | Slice      |
| ----- | ------ | ----- | ------ | ----- | ---------- |
| AC-01 | S1、S2 | AC-11 | S2、S3 | AC-21 | S1、S2、S4 |
| AC-02 | S1、S2 | AC-12 | S2、S3 | AC-22 | S4         |
| AC-03 | S3     | AC-13 | S3     | AC-23 | S4         |
| AC-04 | S3     | AC-14 | S2     | AC-24 | S4         |
| AC-05 | S3     | AC-15 | S2     | AC-25 | S5         |
| AC-06 | S3     | AC-16 | S2     | AC-26 | S5         |
| AC-07 | S3     | AC-17 | S2     | AC-27 | S5         |
| AC-08 | S1、S3 | AC-18 | S2     | AC-28 | S5         |
| AC-09 | S2、S3 | AC-19 | S2     | AC-29 | S6         |
| AC-10 | S3     | AC-20 | S2     |       |            |

結果：29 條 AC 都至少對應一個 slice。AC-29 屬 Release 階段，不在本次 Build 與 Gate B 的範圍，於 `05-release.md` 驗證。

### Slice 完成定義引用 AC

| Slice | 引用的 AC                                         |
| ----- | ------------------------------------------------- |
| S1    | AC-01、AC-02（紅）、AC-08（部分）、AC-21（部分）  |
| S2    | AC-01、AC-02、AC-09、AC-11、AC-12、AC-14 到 AC-21 |
| S3    | AC-03 到 AC-13                                    |
| S4    | AC-21 到 AC-24                                    |
| S5    | AC-25 到 AC-28                                    |
| S6    | AC-29                                             |

結果：每個 slice 的完成定義都引用 AC ID。

### Design 不變量的測試策略

| 不變量 | 測試         | Slice  |
| ------ | ------------ | ------ |
| I-1    | AC-12        | S2、S3 |
| I-2    | AC-12、AC-05 | S2、S3 |
| I-3    | AC-17、AC-19 | S2     |
| I-4    | AC-11、AC-19 | S2、S3 |
| I-5    | AC-09、AC-08 | S2、S3 |
| I-6    | AC-14、AC-15 | S2     |
| I-7    | AC-05        | S3     |
| I-8    | AC-10        | S3     |
| I-9    | AC-16        | S2     |

結果：9 個不變量都有測試策略。`[property]` 的 AC-05、AC-10、AC-11 以窮舉（全部 runtime export、tarball 內全部檔案）驗證，Verify 階段另依 Design 第 11 節做定向突變。

### 與 producer 規範的衝突檢查

| 規範                                                                             | 結果                                                                          |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Public API 變更須附 changeset，類型依相容性影響決定                              | 無衝突。API 不變，仍附 minor changeset（AC-28，D7 待決策）                    |
| 改 bundling 或 declaration output 須以打包後 tarball 在隔離 consumer 驗證        | 無衝突。閘門以 tarball 為輸入；AC-18 跑 `verify-types-mixed-major.sh`         |
| 生成檔與 API snapshot 不手改                                                     | 無衝突。AC-14、AC-26                                                          |
| 不直接 `npm publish`，走 `release:cut`／`release:finish`                         | 無衝突。Release 列為 S6，不在本次 Build                                       |
| Starter 金絲雀與發佈是不同的授權組                                               | 無衝突。S6 明列需各自授權                                                     |
| `.gitlab-ci.yml` 的 tag rule 與 publish job 不得被無意改動                       | 無衝突。AC-24 要求該區塊零 diff                                               |
| 供應鏈：`pnpm audit --prod` 為必過閘門                                           | 無衝突。新增的是 devDependency，`dependencies` 不變                           |
| 格式閘門 `prettier --check .`                                                    | 無衝突。`changes/` 文件已以 Prettier 格式化；暫存輸出與快照檔需排除（S1、S3） |
| 元件庫邊界：新能力由 consumer 實際問題驅動；workaround 可移除時 CHANGELOG 應說明 | 無衝突。來源是 issue #4；AC-28 要求說明可移除的 workaround                    |
| 公開連結只指 GitHub／`ui.foson.co`                                               | 無衝突。文件與 changeset 不引用私有 GitLab                                    |

### 尚待確認

- 閘門 A 的待決策項（Proposal 第 6 節：D1、D5、D6、D7、D10、F1、F2）。D5 或 D6 改判會影響 S3 與 S4；D1 改判會使 Proposal、Design、Plan 都需修訂。
- Repo 內沒有 `SECURITY-STANDARDS.md`；資安觸發標注依 change-lifecycle 的觸發點清單與 `.gitlab-ci.yml` 內引用的 arkite-frontend 章節判定。若 orchestrator 有正式版本，請於 Plan Gate 前對照。

## 修訂紀錄

> **Plan revision 1**（2026-11-30）：初版，依 Design revision 1。
>
> 2026-11-30：重新確認對 Design revision 2 仍有效（僅門檻數值改變，切片與完成定義不變；行為不變）。
>
> **Plan revision 2**（2026-11-30）：依 Design revision 3 新增 S7。Readiness 補充：AC-30、31、32 對應 S7；I-10 由 AC-30／31 測試；AC-16 修訂由 S7 重驗。S1 到 S6 不變。
