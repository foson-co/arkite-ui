# 01 Design：整庫尺寸預算

revision: 1
based_on_proposal_revision: 1

本檔依 Proposal 的建議選項（D1 到 D9，方案 (d)）撰寫。閘門 A 若改選，回到對應小節修訂。路徑相對於 repo 根目錄，以 symbol 定位、不引用行號。

## 1. 現行架構

```text
pnpm verify:treeshake
  = pnpm build && node scripts/verify-tree-shaking.mjs
      materialisePackage()   pnpm pack → 解到 <tmp>/app/node_modules/@arkite-ui/core
      linkDependencies()     dependencies + peers symlink 自本 repo node_modules
      SCENARIOS（依序）
        tarball-shape    checkTarballShape()
        button-only      bundleFixture(button-only.jsx, REACT_EXTERNALS) → staticClosure → ≤ LIMITS.buttonOnly
        lazy-route       同上 + lazy chunk 檢查                         → ≤ LIMITS.lazyRoute
        full             checkTotal(full.js, externalExceptBundled)     → ≤ LIMITS.full（77,000）
        motion           checkTotal(motion.js, …)                       → ≤ LIMITS.motion
        isolation        checkIsolation(): runtimeExports() 每個一個 entry，一次 build（REACT_EXTERNALS），
                         比對 optional peer 矩陣與 bundle-isolation.txt；I-8 AdminLayout 隔離
        reverse-control  去掉 sideEffects 必須失敗
        cjs-shared-state Node + jsdom 探針
      --update-snapshot 只在選到 isolation 時允許（否則 exit 2）
```

重點：

- `runtimeExports()` 讀 `api-report.txt` 的 `value <name>:` 行，是 runtime export 名單的唯一來源。
- `bundleFixture()` 已支援 `input` 物件（多 entry）、`external` 函數、`keepExports`、`output`。
- `staticClosure()`、`gzipBytes()`、`chunksOf()` 是可重用的純函數。
- build 已可重現（`tsup.config.ts` 的 `esmEntries` 以排序後的物件列出），同一 commit 量測固定。

## 2. 不變量

| ID  | 不變量                                                                                                                                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| I-1 | `bundle-sizes.txt` 對每個 runtime export 恰有一行，沒有多餘名稱；名稱集合與 `runtimeExports()` 相同。                                    |
| I-2 | 任一 export 的量測值與快照值相差超過 `tolerance(快照值)` 時，閘門失敗（雙向）。                                                          |
| I-3 | 只有明確帶 `--update-snapshot` 才寫入快照檔；一般執行對 repo 工作樹零寫入。                                                              |
| I-4 | `full` 的量法不變（`checkTotal()`、`externalExceptBundled()`、`full.js` fixture 都不動），只改 `LIMITS.full`。                           |
| I-5 | 同一個 tarball 上的量測與快照輸出是確定性的（byte-identical）。                                                                          |
| I-6 | 本 change 不動 `src/`、`tsup.config.ts`、`package.json` 的 `exports`／`files`／`sideEffects`、`api-report.txt`、`bundle-isolation.txt`。 |

## 3. 契約

### 3.1 `LIMITS.full` 與重訂規則（D1、D2）

- `LIMITS.full = 87_000`。註解保留「scope decision, not a tuning knob」，並補一句指向 CONTRIBUTING 的重訂規則與本 change。
- 重訂規則（文件契約，非程式）：發版前的閘門 `full` 實測 > 上限 × 0.9 時，下一個 minor 規劃須開專門 change，以 `ceil(實測 × 1.15 / 1000) × 1000` 為新上限。feature MR 不得修改 `LIMITS`。同一規則適用 `motion`；`buttonOnly`、`lazyRoute` 不適用（它們是 consumer 的入口成本，不隨功能數量增長）。

### 3.2 `export-sizes` 情境（D3、D4）

新 `SCENARIOS['export-sizes']`，位置排在 `isolation` 之後：

```text
describe: 'one entry per runtime export; library-own static closure size vs bundle-sizes.txt'
run: checkExportSizes(ctx)
```

`checkExportSizes(ctx)`：

1. `names = runtimeExports()`。
2. 在 `fixture(ctx, 'export-sizes')` 目錄下寫 entry 檔，檔名編號 `e0000.js`…（與 `checkIsolation()` 相同理由：大小寫不敏感檔案系統上 `Toast`／`toast` 會撞名），內容 `export { <name> } from '@arkite-ui/core'\n`。
3. `bundleFixture(ctx.app, { input, external: externalExceptBundled, keepExports: true, output: { experimentalMinChunkSize: 0 } })`。
4. 對每個 entry chunk：以 `facadeModuleId` 對回名稱；若 `entry.exports` 不含該名稱 → throw（vacuous）；`bytes = gzipBytes(staticClosure(bundle, entry))`。量到的名稱數 ≠ `names.length` → throw。
5. `--update-snapshot` 時先寫快照（3.3），再讀回比對。
6. 讀快照、比對、產生兩個 check（3.4）。
7. 輸出：`N runtime exports, M chunks`、最大 10 個 export（名稱、bytes）、所有超出容差者。

共用實作：`checkIsolation()` 與 `checkExportSizes()` 的「寫 entry 檔並建 `input`／`exportOf`」抽成一個小 helper（例如 `writeExportEntries(ctx, dirName, names)`），兩者共用；不合併兩個 build（口徑不同：isolation 需 peer 一起打包才能偵測 peer）。

### 3.3 快照檔 `bundle-sizes.txt`（D3、D7）

```text
# Per-export size snapshot for @arkite-ui/core.
#
# One line per runtime export in api-report.txt: gzip bytes (level 9) of the
# static closure of
#   export { <export> } from '@arkite-ui/core'
# with everything but @arkite-ui/core, clsx and tailwind-merge external, all
# exports bundled in one Rollup build (experimentalMinChunkSize: 0).
#
# The gate fails when an export moves by more than max(1000, ceil(10%)) of
# its recorded size, in either direction. If the change is intended, run
#   pnpm build && node scripts/verify-tree-shaking.mjs --scenario export-sizes --update-snapshot
# and explain the diff in the merge request. An unexpected jump means a new
# import pulled something heavy into that export: fix the import instead.

ActionButtons 19388
...
```

- 位置：repo 根目錄。不加入 `package.json` 的 `files`（不進 tarball）。
- 排序：名稱依 JavaScript 預設字串排序（UTF-16 code unit，等同 ASCII 名稱的 code point 排序），保證確定性。
- 行格式：`<name> <bytes>`，以單一空白分隔，bytes 為十進位整數、無千分位。
- 解析：空行與 `#` 開頭行略過；其他行必須恰好兩個欄位且第二欄為非負整數，否則 throw `bundle-sizes.txt: cannot parse line "<line>"`；同名出現兩次也 throw。
- `--update-snapshot` 的參數檢查改為：`selected` 含 `isolation` 或 `export-sizes` 任一即可；兩者皆無 → `✗ --update-snapshot needs the "isolation" or "export-sizes" scenario`，exit 2。選到哪個情境就重寫哪個快照。

### 3.4 比對與 check（D5、D6）

```text
tolerance(s) = max(1000, ceil(s * 0.10))
```

| check 標籤 | 標題                                                          | 失敗條件                                                                         | 對應 AC      |
| ---------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------ |
| `SZ-1`     | every runtime export has exactly one line in bundle-sizes.txt | 有 runtime export 沒有行，或有行的名稱不是 runtime export                        | AC-05        |
| `SZ-2`     | per-export closure size within tolerance of bundle-sizes.txt  | 任一（量測 − 快照）> tolerance（增長），或（快照 − 量測）> tolerance（快照過期） | AC-03、AC-04 |

`SZ-2` 只比對兩邊都有的名稱。失敗訊息：

```text
grew: <name> <snapshot> → <measured> (+<delta>, tolerance <t>); …
shrank (snapshot stale): <name> <snapshot> → <measured> (−<delta>, tolerance <t>); …
— if intended, rerun with --update-snapshot and explain the diff in the MR
```

通過時 detail：`<N> exports checked, largest <name> <bytes>, max drift <name> <±delta>`。

閘門結尾的 `sizes (gzip bytes)` 表只放有上限的四個情境，不放 211 個 export。

### 3.5 文件契約

| 文件                                    | 內容                                                                                                                                            |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/verify-tree-shaking.mjs` 檔頭  | SCENARIOS 清單加 `export-sizes`；`full` 行改 87,000；Usage 的 `--update-snapshot` 說明改為重寫 `bundle-isolation.txt` 與／或 `bundle-sizes.txt` |
| `CONTRIBUTING.md`「Bundle Size Budget」 | 表格 `full` 改 87,000；新增「What the whole-library budget is for」段（AC-14 列的五點）；新增逐 export 快照工作流段                             |
| `ARCHITECTURE.md`（Build & Bundle）     | 77,000 → 87,000；一句說明逐 export 尺寸快照                                                                                                     |
| `DESIGN.md`                             | 「the whole library stays under 77 kB」→ 87 kB（生成 `llms.txt`、`llms-full.txt`）                                                              |
| `README.md`                             | 「whole library ≤ 77 kB gzip」→ 87 kB                                                                                                           |
| `smoke/treeshake/README.md`             | `full` 行改 87,000；「Three scenarios have no file here」改為四個並描述 `export-sizes`                                                          |
| `.changeset/<name>.md`                  | patch；說明 whole-library budget 改為 87 kB 與新增逐 export 快照；沒有 runtime 變更                                                             |

## 4. Failure semantics

| 狀況                                                | 行為                                                                                                                                                               |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bundle-sizes.txt` 不存在且沒帶 `--update-snapshot` | 情境 throw → `✗ scenario "export-sizes" could not run: bundle-sizes.txt not found — create it with --update-snapshot and review it`，計 1 個失敗，其他情境照常執行 |
| 快照有壞行或重複名稱                                | 情境 throw，訊息含該行                                                                                                                                             |
| entry 沒匯出名稱、量測數不符                        | 情境 throw（vacuous guard）                                                                                                                                        |
| 超出容差                                            | `SZ-2` 失敗，列出全部超出者（不是只列第一個）                                                                                                                      |
| 名單不一致                                          | `SZ-1` 失敗，列出缺少與多餘的名稱；`SZ-2` 仍對交集比對並各自回報                                                                                                   |
| `--update-snapshot` 搭配其他失敗                    | 快照照寫（與 isolation 相同），其他情境的失敗照常回報                                                                                                              |

結束碼不變：0 全過、1 有失敗或錯誤、2 參數錯誤。

## 5. Schema／migration／相容性

- 新檔 `bundle-sizes.txt` 由 S1 以 `--update-snapshot` 在本 change 的 commit 上產生並提交。
- 舊 tarball 以 `--source` 驗證時（例如 Release 驗收用 registry 上的舊版），`export-sizes` 會依當時的 `api-report.txt`（工作樹的，不是 tarball 的）比對，名單可能不一致而失敗。這與 `isolation` 現況相同；Release 驗收照舊以 `--scenario` 指定需要的情境。CONTRIBUTING 註明。
- `api-report.txt` 新增 export 的 MR：`SZ-1` 會失敗直到更新快照，與 `isolation` 的既有行為一致。

## 6. 授權邊界

不適用。沒有使用者、權限或資源存取。

## 7. 被否決方案

| 方案                                          | 否決理由                                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 逐 export 量測併入 `isolation` 的同一次 build | `isolation` 需要 peer 一起打包才能偵測 peer；尺寸口徑要 peer external，兩者不能共用 build |
| peer 一起打包量尺寸                           | lockfile 升級 Radix 等就會讓數十個 export 漂移，需要更新快照，噪音大於訊號                |
| 每個 export 單獨 build                        | 211 次 build，CI 時間明顯增加；多 entry 實測噪音極小。保留為退路（Proposal 第 6 節）      |
| 逐 export 絕對上限                            | 沒有依據訂值；先以快照累積趨勢                                                            |
| 只調上限                                      | 放棄 M20 類偵測，且看不到單一 export 回歸                                                 |
| 以 esbuild metafile 量（較快）                | 與 consumer 的 Rollup 結果差約 1.5%，且不同於其他情境的工具鏈                             |

## 8. 測試策略

閘門本身沒有單元測試框架（現有情境以突變驗證）。本 change 以下列可執行驗證覆蓋，Build 與 Verify 都要跑：

| 項目                   | 方法                                                                                                                                                       | 對應                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 上限邊界               | 暫時把 `LIMITS.full` 設為（實測值）與（實測值 − 1），各跑 `--scenario full`：前者過、後者失敗。驗完還原                                                    | AC-01                  |
| 確定性                 | `--scenario export-sizes --update-snapshot` 連跑兩次，`cmp` 兩份輸出                                                                                       | AC-06、I-5             |
| 不寫檔                 | 不帶旗標執行後 `git status --porcelain` 為空                                                                                                               | AC-07、I-3             |
| 參數                   | `--update-snapshot --scenario full` → exit 2；`--update-snapshot --scenario export-sizes` → exit 0                                                         | AC-07                  |
| 容差邊界               | 手改快照：挑一個 export，令快照值 = 量測 − tolerance（過）與 量測 − tolerance − 1（失敗）；同法測縮小方向                                                  | AC-03、AC-04、I-2      |
| 名單                   | 刪一行 → `SZ-1` 失敗並列名；加一行 `NotAnExport 1` → `SZ-1` 失敗並列名                                                                                     | AC-05、I-1             |
| 壞檔                   | 刪除快照檔、加一行 `Badge abc` → 情境 could not run                                                                                                        | AC-08                  |
| vacuous guard          | 暫時讓 entry 內容改成 `export {} from '@arkite-ui/core'`（只在突變中）→ 情境 could not run                                                                 | AC-09                  |
| 突變：輕量 export 變胖 | `src/components/badge/Badge.tsx` 加 2,000 B 隨機 base64 常數並用在 render，`pnpm build` 後跑閘門：`SZ-2` 列出 `Badge`（且只列 import 該模組者）、`full` 過 | AC-10                  |
| 突變：共用模組大塊     | `src/utils/cn.ts` 加約 24 kB 隨機常數：`full` 與 `SZ-2` 都失敗                                                                                             | AC-11                  |
| 回歸                   | 完整 `pnpm verify:treeshake` 全過；`tarball-shape`、`isolation`、`reverse-control`、`cjs-shared-state` 結果與 base 相同                                    | AC-12、AC-16、I-4、I-6 |
| 時間                   | 本機量 base 與本 change 的 `node scripts/verify-tree-shaking.mjs` 總時間，記入 `03-build.md`                                                               | AC-12                  |
| 文件                   | `git grep` 舊、新數字（AC-13 的檔案清單）；`pnpm generate:llms` 後無 diff；`pnpm format:check`                                                             | AC-13、AC-14           |
| changeset              | `pnpm changeset status --since=origin/main`、`./scripts/verify-changesets.sh`                                                                              | AC-15                  |

所有突變只在暫存工作樹或驗證後 `git checkout` 還原，不得提交。

## 9. 風險

- 多 entry chunk 切分若在未來的 Rollup 版本改變演算法，可能讓大量 export 同時漂移；屆時以一次 `--update-snapshot` 重設，CONTRIBUTING 註明「升級 Vite／Rollup 的 MR 預期要更新快照」。
- 容差 1,000 B 下限對最小的 export（theme 工具約 3.5 KB 到 4 KB）相當於約 25%；這些是純資料或純函數，可接受。

## 修訂紀錄

| revision | 日期       | 內容 |
| -------- | ---------- | ---- |
| 1        | 2026-12-09 | 初版 |
