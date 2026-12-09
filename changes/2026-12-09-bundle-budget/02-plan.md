# 02 Plan：整庫尺寸預算

revision: 1
based_on_design_revision: 1

所有路徑相對於 repo 根目錄。不引用行號，以 symbol 定位。

## Baseline（實作者開工前記錄於 `03-build.md`）

- base：main `e58f2fc`（v0.26.0），從 `spec/bundle-budget` 開實作分支（例如 `feat/bundle-budget`）。
- 記錄：`pnpm verify:treeshake` 全部情境結果與四個尺寸（預期 button-only 10,908、lazy-route 11,636、full 75,619、motion 13,950）、`node scripts/verify-tree-shaking.mjs` 的總執行時間、`pnpm format:check`、`pnpm lint`。

## 切片

兩個切片都是「閘門行為 → 快照／常數 → 文件」自成一條。S1、S2 改到相同檔案（`scripts/verify-tree-shaking.mjs`、`CONTRIBUTING.md`、`smoke/treeshake/README.md`），**不可平行**，依序 S1 → S2。

### S1 — 逐 export 尺寸快照（`export-sizes` 情境）

- `scripts/verify-tree-shaking.mjs`
  - 新常數 `SIZE_SNAPSHOT`（`bundle-sizes.txt`）、`SIZE_TOLERANCE`（`{ floor: 1000, ratio: 0.1 }`）與 `tolerance(s)`。
  - 抽出 `writeExportEntries(ctx, dirName, names)`，`checkIsolation()` 改用它（行為不變）。
  - 新 `checkExportSizes(ctx)`、`formatSizeSnapshot(rows)`、`parseSizeSnapshot(text)`。
  - `SCENARIOS['export-sizes']`（排在 `isolation` 後）。
  - `--update-snapshot` 參數檢查改為接受 `isolation` 或 `export-sizes`。
  - 檔頭 SCENARIOS 清單與 Usage 更新。
- `bundle-sizes.txt`（新檔）：`pnpm build && node scripts/verify-tree-shaking.mjs --scenario export-sizes --update-snapshot` 產生。
- `smoke/treeshake/README.md`：沒有 fixture 檔的情境段落加入 `export-sizes`。
- `CONTRIBUTING.md`「Bundle Size Budget」：逐 export 快照工作流段（指令、容差、「非預期的大增量應修 import」、升級 Vite／Rollup 預期要更新快照、`--source` 驗舊 tarball 時以 `--scenario` 指定情境）。
- `ARCHITECTURE.md`：Build & Bundle 段加一句逐 export 尺寸快照。
- 測試與完成定義：Design 第 8 節的確定性、不寫檔、參數、容差邊界（雙向）、名單、壞檔、vacuous、突變 AC-10、AC-11（AC-11 在 S1 時 `full` 仍為 77,000，24 kB 突變兩者都紅，結論相同）、`isolation` 結果與 base 相同。**完成定義：AC-02 到 AC-11 通過；AC-12 的時間量測記錄於 `03-build.md`。**
- Generated artifacts：`bundle-sizes.txt`。
- Consumer impact：無（不進 tarball）。
- Rollback：revert 本 slice 的 commit；`bundle-isolation.txt` 不受影響。

### S2 — `full` 上限 87,000、重訂規則與對外文件

- `scripts/verify-tree-shaking.mjs`：`LIMITS.full = 87_000`；`LIMITS` 註解補重訂規則出處；檔頭 `full` 行改 87,000。
- `CONTRIBUTING.md`：表格改 87,000；新增「What the whole-library budget is for」段（`full` 保護什麼、不負責什麼、D2 規則含公式與 90% 觸發點、feature MR 不得改 `LIMITS`、同規則適用 `motion`）。
- `ARCHITECTURE.md`、`DESIGN.md`、`README.md`、`smoke/treeshake/README.md`：77,000／77 kB → 87,000／87 kB。
- `llms.txt`、`llms-full.txt`：`pnpm generate:llms` 重新生成，不手改。
- `.changeset/bundle-budget.md`：patch，說明 whole-library budget 77 kB → 87 kB 與新增逐 export 尺寸快照，無 runtime 變更。
- 測試與完成定義：上限邊界（Design 第 8 節）、`git grep` 舊數字為零且新數字命中 AC-13 清單、`pnpm generate:llms` 後無 diff、`pnpm format:check`、changeset 檢查、完整 `pnpm verify:treeshake` 通過、`git diff e58f2fc -- src api-report.txt bundle-isolation.txt` 為空、`package.json` 的 `exports`／`files`／`sideEffects` 不變。**完成定義：AC-01、AC-12、AC-13、AC-14、AC-15、AC-16 通過。**
- Consumer impact：README／`DESIGN.md`／llms 文件的承諾數字改變；CHANGELOG 由 changeset 帶出。
- Rollback：revert 本 slice 的 commit 即回到 77,000（但 0.27 的 feature MR 可能因此撞線）。

## 建議順序

```text
S1（export-sizes、bundle-sizes.txt）→ S2（LIMITS.full、文件、llms、changeset）→ 收斂比對 → Verify
```

S2 依賴 S1：CONTRIBUTING 的「full 不負責抓單一元件」敘述要以 S1 的快照已存在為前提；先上 S2 會有一段時間偵測能力只靠 87,000，違反 Proposal 3.2 的建議理由。若必須拆 MR，兩個 slice 須在同一個 MR 合併。

## 檔案重疊

| 檔案                                                 | S1  | S2  |
| ---------------------------------------------------- | --- | --- |
| `scripts/verify-tree-shaking.mjs`                    | ✓   | ✓   |
| `CONTRIBUTING.md`                                    | ✓   | ✓   |
| `ARCHITECTURE.md`                                    | ✓   | ✓   |
| `smoke/treeshake/README.md`                          | ✓   | ✓   |
| `bundle-sizes.txt`                                   | ✓   |     |
| `DESIGN.md`、`README.md`、`llms*.txt`、`.changeset/` |     | ✓   |

與其他 change：本 change 不動 `src/`。若 0.27 的 feature change 與本 change 同時進行，先合本 change；feature 分支 rebase 後依其增長更新 `bundle-sizes.txt`。

## Readiness check

### AC 對應

| AC    | Slice  | 驗證方式（Design 第 8 節）             |
| ----- | ------ | -------------------------------------- |
| AC-01 | S2     | 上限邊界                               |
| AC-02 | S1     | 情境輸出、名單與 `api-report.txt` 一致 |
| AC-03 | S1     | 容差邊界（增長）                       |
| AC-04 | S1     | 容差邊界（縮小）                       |
| AC-05 | S1     | 名單突變                               |
| AC-06 | S1     | 確定性                                 |
| AC-07 | S1     | 參數、不寫檔                           |
| AC-08 | S1     | 壞檔                                   |
| AC-09 | S1     | vacuous guard                          |
| AC-10 | S1     | 突變：`Badge` +2,000 B                 |
| AC-11 | S1     | 突變：`cn.ts` +24 kB                   |
| AC-12 | S1、S2 | 完整閘門、時間量測                     |
| AC-13 | S2     | `git grep`、`generate:llms`            |
| AC-14 | S1、S2 | 文件檢閱                               |
| AC-15 | S2     | changeset 檢查                         |
| AC-16 | S2     | diff 範圍、其餘情境照常通過            |

每條 AC 至少對應一個 slice；S1 的完成定義引用 AC-02 到 AC-12，S2 引用 AC-01、AC-12 到 AC-16。

### Design 不變量的測試策略

| 不變量 | 測試                                                                 |
| ------ | -------------------------------------------------------------------- |
| I-1    | 名單突變（AC-05）                                                    |
| I-2    | 容差邊界雙向（AC-03、AC-04）、突變（AC-10）                          |
| I-3    | 不帶旗標後 `git status` 為空（AC-07）                                |
| I-4    | `full` 量測值與 base 相同（75,619），只有 limit 改變（AC-01、AC-12） |
| I-5    | 連跑兩次 `cmp`（AC-06）                                              |
| I-6    | diff 範圍檢查（AC-16）                                               |

### 與 producer 規範的衝突檢查

- **安全**：不涉及 `SECURITY-STANDARDS.md` 的觸發點；CI job 定義與憑證不變。無衝突。
- **公開 API**：`exports`、型別、`api-report.txt` 不變；`EXPECTED_EXPORTS` 不動。無衝突。
- **閘門規範**：`LIMITS` 註解要求「Changing any of these is a scope decision」——本 change 即為該範圍決策（閘門 A），並把規則寫入 CONTRIBUTING。`.gitlab-ci.yml` 要求 `bundle-isolation.txt` 同 MR 更新、不得 `allow_failure`，本 change 沿用相同原則於 `bundle-sizes.txt`。
- **文件生成**：`llms.txt`、`llms-full.txt` 只經 `pnpm generate:llms` 產生（`CONTRIBUTING.md` Release & Sync Process）。無衝突。
- **Changeset**：有對外文件變更，依 `verify-changesets` 規則附 patch changeset（D9）。

結論：可進入 Plan Gate（待閘門 A 確認 D1 到 D9）。

## 修訂紀錄

| revision | 日期       | 內容 |
| -------- | ---------- | ---- |
| 1        | 2026-12-09 | 初版 |
