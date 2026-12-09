# 04 Verify round-01：SHIP

verdict: SHIP

- 被驗證 commit：`925d483`（`feat/0.27` 整合 HEAD；本 change 的實作 commit `39d25d8`、`d8ba0a9`、`61144bc`）。驗證分支 `verify/bundle-budget`
- 驗證者：獨立 agent（沒有寫這段程式碼）。測試依據 `00-proposal.md` revision 1 的 AC-01 到 AC-16 與 `01-design.md` 的不變量 I-1 到 I-6
- 環境：macOS、Node v25.9.0、Vite 7.3.1／Rollup 4.60.0；CI zlib 另以本機 docker `node:22-alpine`（v22.23.5）驗證。同機有其他 verifier 平行跑（load average 7 到 47）

## 結論

16 條 AC 全部 PASS。25 個定向突變中 24 個被抓到，剩下 1 個（M13）是等價突變：系統仍會失敗，只是由 Rollup 擋下，不是被 guard 擋下。沒有 FIX 級發現。既有四個情境（`tarball-shape`、`isolation`、`reverse-control`、`cjs-shared-state`）沒有回歸。

## 驗收工具（可重跑）

都放在 `04-verify/acceptance/`，都不寫入 repo 的快照檔：

| 檔案                 | 用途                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run-acceptance.mjs` | AC-01 到 AC-11 共 20 個案例。每個案例在丟棄式的 shadow repo 中執行閘門：腳本、`api-report.txt`、`bundle-*.txt` 與 fixture 都是複本，`node_modules` 用 symlink，以 `--source` 指定同一個 tarball。src 突變（AC-10、AC-11）在 `git archive HEAD` 的副本中 build，不碰工作樹。加 `--mutants` 會跑 25 個腳本突變，每個突變必須被至少一個案例抓到。AC-06 與 AC-03／04 的 model 測試使用 fast-check。 |
| `zlib-platform.mjs`  | AC-12 的平台差異。把每個 export 的 closure 原始碼 dump 出來，再用任一版本的 Node 做 gzip，與快照比對。                                                                                                                                                                                                                                                                                          |
| `time-gate.sh`       | AC-12 的牆鐘時間。base 與 head 交錯執行 `pnpm verify:treeshake`，並記錄 load average。                                                                                                                                                                                                                                                                                                          |
| `cpu-gate.sh`        | AC-12 的 CPU 時間（user＋sys）。對 base、head、head 去掉 `export-sizes` 三種情況交錯量測。                                                                                                                                                                                                                                                                                                      |

```bash
pnpm build
node changes/2026-12-09-bundle-budget/04-verify/acceptance/run-acceptance.mjs            # 20 cases
node changes/2026-12-09-bundle-budget/04-verify/acceptance/run-acceptance.mjs --mutants  # 25 mutants
```

## 逐條 AC

| AC    | 結果 | 證據                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS | `--scenario full` 輸出 `76,439 gzip bytes (limit 87,000)`，exit 0。在 shadow 副本把 `LIMITS.full` 改為 76,439（等於實測值）時 exit 0，改為 76,438 時 exit 1，訊息含量測值與上限。真實的 87,000／87,001 邊界做不出對應的 bundle，所以用「上限等於實測值」驗證 `<=` 的語意；搭配 M24（`<=` 改成 `<`）被抓到。                                                                                                                                                                                                                                                                                            |
| AC-02 | PASS | 我獨立實作量測 oracle：自己寫 external 規則（只打包 `@arkite-ui/core`、`clsx`、`tailwind-merge`），自己走訪 static import closure，使用 gzip level 9。oracle 對 212 個 entry 的結果，與閘門 `--update-snapshot` 寫出的值逐一相等，也與提交的 `bundle-sizes.txt` 逐一相等。閘門印出的最大 10 個 export 與 oracle 的前 10 名相同；超出容差時會印出 `outside tolerance:` 區塊。                                                                                                                                                                                                                           |
| AC-03 | PASS | 邊界測試共 4 輪。每輪把 212 個 export 分配到四種角色：增長剛好在容差內、增長超出 1 B、縮小剛好在容差內、縮小超出 1 B。四輪輪替後，每個 export 都輪過每一種角色。容差以整數公式 `max(1000, ⌊(S+9)/10⌋)` 從快照值算出。閘門列出的 `grew` 名單與預期集合完全相等。訊息格式為 `<name> <snapshot> → <measured> (+<delta>, tolerance <t>)`，並附「if intended, rerun with --update-snapshot and explain the diff in the MR」。只含容差內角色的快照 exit 0；fast-check 隨機產生 4 份快照，結果都與規格公式一致。我也確認 `Math.ceil(s * 0.1)` 在 0 到 200,000 範圍內與整數算法沒有浮點誤差。                  |
| AC-04 | PASS | 同 AC-03 的 4 輪測試。`shrank` 名單與預期集合完全相等，訊息標示為 `shrank (snapshot stale)`，並附 `--update-snapshot` 提示。                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| AC-05 | PASS | 從快照刪掉 `Badge`、`useToast`，再加入 `NotAnExport` 與大小寫變體 `badge`：`SZ-1` 失敗，四個名稱都有列出；`SZ-2` 對交集照常比對並通過。只多出一個名稱 `Zzz` 時也判失敗。                                                                                                                                                                                                                                                                                                                                                                                                                               |
| AC-06 | PASS | 沒有快照時連跑兩次 `--update-snapshot`，兩份輸出 byte-identical，且與提交的 `bundle-sizes.txt` 完全相同。格式檢查：開頭是 `#` 註解、每行為 `<name> <bytes>`、依 code point 排序、恰好 212 行。另用 fast-check 跑 3 次 property：打亂 `api-report.txt` 中 `value` 行的順序，名稱集合與排序都不變（數值另見觀察 1）。                                                                                                                                                                                                                                                                                    |
| AC-07 | PASS | `--update-snapshot` 搭配 `full`、`button-only`＋`lazy-route`、`motion`＋`tarball-shape` 三組，都是 exit 2。對一份過期且含壞行的快照執行 `--scenario export-sizes --update-snapshot`：exit 0，快照被重寫成量測值，證明是先寫入再比對。只選 `isolation` 的 update 不會動到 `bundle-sizes.txt`。不帶旗標且判失敗的執行結束後，shadow repo 所有檔案的內容與 mtime 都沒有變。在實際 repo 跑完整閘門後，`git status --porcelain` 為空。                                                                                                                                                                      |
| AC-08 | PASS | 快照檔不存在時情境判 could not run，並提示 `--update-snapshot`；同一次執行的 `full` 情境照常跑。7 種壞行都 exit 1 並印出該行：`Badge abc`、`Badge -5`、`Badge 1.5`、`Badge`、`Badge 1 2`、`Badge 1,000`、`Badge 0x10`。重複名稱判 could not run。                                                                                                                                                                                                                                                                                                                                                      |
| AC-09 | PASS | 四種情況都判失敗：`api-report.txt` 多一個套件沒有匯出的 `GhostExport`，判 could not run；`api-report.txt` 沒有任何 `value` 行，exit 1；故障注入讓 entry 寫成 `export {}`，判 could not run 並說明是 vacuous；故障注入讓 entry 少寫一個，判 could not run，訊息為 `measured 211 of 212`。                                                                                                                                                                                                                                                                                                               |
| AC-10 | PASS | 在 `git archive HEAD` 副本的 `Badge.tsx` 加入 2,000 字元的 base64 常數，以 `data-mutation` 用在 render，重新 build：`full` 為 78,400，低於 87,000，通過。`SZ-2` 只列出 `Badge 9,084 → 10,737 (+1,653, tolerance 1,000)`。所有被列出的 export，其 closure 都包含突變字串；含突變字串的 export 只有 AdminLayout、Badge、TenantSwitcher、useAdminLayout 四個，其他三個的增量都在容差內。                                                                                                                                                                                                                  |
| AC-11 | PASS | 在副本的 `src/utils/cn.ts` 加入 24,000 字元的 base64 常數，並在 `cn()` 中引用：`full` 為 90,099，超過 87,000，判失敗；`SZ-2` 也失敗，共 193 個 export 超出容差。                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| AC-12 | PASS | 情境內容：不帶參數的 `pnpm verify:treeshake` 包含 `export-sizes`，並在 `925d483` 上全部通過（212 exports、`max drift +0`）。CI 平台：用 `node:22-alpine` 的 zlib（1.3.1）gzip 同一批 closure，212 個 export 的數值都有變動，最大差異為 `Spinner` 的 +125 B，只占其容差 1,238 的 10%。時間：見下方「AC-12 時間量測」。                                                                                                                                                                                                                                                                                  |
| AC-13 | PASS | `git grep -nE '77,000\|77_000\|77 kB' -- ':!changes' ':!CHANGELOG.md'` 沒有結果；放寬到 `77 ?k[bB]?`、`77000`、`77\.0 ?kb`、`77,0` 也沒有結果。`87,000`、`87_000`、`87 kB` 命中 AC 指定的全部檔案：`scripts/verify-tree-shaking.mjs`（第 36 行的檔頭與第 91 行的 `LIMITS`）、ARCHITECTURE、CONTRIBUTING、DESIGN、README、`smoke/treeshake/README.md`、`llms.txt`、`llms-full.txt`；另外也命中 `.changeset/bundle-budget.md`。重跑 `pnpm generate:llms` 後沒有 diff。                                                                                                                                   |
| AC-14 | PASS | 逐點比對 CONTRIBUTING「Bundle Size Budget」：有「What the whole-library budget is for」小節，說明 `full` 保護什麼、不負責抓單一元件；有 D2 重訂規則（超過 90% 觸發、新上限為 `ceil(實測×1.15/1000)×1000`、feature MR 不得修改 `LIMITS`、`motion` 也適用）；有 `export-sizes` 的量測口徑與雙向容差 max(1,000 B, 10%)；有更新快照的指令；有「Fix the import instead of accepting the snapshot」。腳本檔頭的 SCENARIOS 清單與 `smoke/treeshake/README.md`（「Four scenarios have no file here」）都列出 `export-sizes`。                                                                                  |
| AC-15 | PASS | `.changeset/bundle-budget.md` 為 `'@arkite-ui/core': patch`。`pnpm changeset status --since=origin/main` 通過；整合分支上另有兩個 change 的 minor changeset，所以彙總結果為 minor，屬預期。`./scripts/verify-changesets.sh` 為 Passed 6、Failed 0，有 3 個環境警告（沒有 `.npmrc`、有待處理的 changeset、版本等於最新 tag），與 build 紀錄一致。                                                                                                                                                                                                                                                       |
| AC-16 | PASS | 本 change 自己的 commit（`39d25d8`、`d8ba0a9`、`61144bc`）與 build 分支的合併 diff `git diff 717a747 3206af1`，都沒有改到 `src/`、`api-report.txt`、`bundle-isolation.txt`、`package.json`；`61144bc` 對 `.gitlab-ci.yml` 只改註解。I-4 也成立：`checkTotal`、`externalExceptBundled`、`full.js` 都沒改，只改了 `LIMITS.full`。在 `925d483` 跑完整閘門，`tarball-shape`、`isolation`（212 exports、39 pairs）、`reverse-control`、`cjs-shared-state` 全部通過。說明：整合 HEAD 對 `e58f2fc` 確實有 `src/` 與 `api-report.txt` 的差異（例如 CardLink），那些來自另外兩個 0.27 change，不屬於本 change。 |

## AC-12 時間量測

量測方式：在本 worktree 內分別以 `git archive e58f2fc` 與 `git archive 925d483` 解出 base 與 head 兩棵樹，`node_modules` 都 symlink 到本 repo 的同一份（兩個 commit 的 `pnpm-lock.yaml`、`package.json` 相同）。

**牆鐘時間：`pnpm verify:treeshake`，含 build，交錯執行**（`time-gate.sh`）

| 輪  | base（`e58f2fc`） | head（`925d483`） | 開跑前 load average（1 分鐘） |
| --- | ----------------- | ----------------- | ----------------------------- |
| 1   | 12.46 s           | 30.91 s           | 7.19 ／ 8.11                  |
| 2   | 96.17 s           | 56.00 s           | 14.76 ／ 32.48                |
| 3   | 43.98 s           | 37.33 s           | 27.99 ／ 23.13                |

這組數字因負載高（load average 7 到 32）而大幅波動：base 自己就從 12 s 跳到 96 s，**不能用來判斷 15 s 的增量**。

**閘門本身（不含 build）的 CPU 時間（user＋sys）與牆鐘，交錯執行**（`cpu-gate.sh`）

| 輪  | base         | head         | head 去掉 `export-sizes` | 開跑前 load average |
| --- | ------------ | ------------ | ------------------------ | ------------------- |
| 1   | 13.40／12.83 | 13.73／11.58 | 11.49／8.49              | 28.98／26.40／23.88 |
| 2   | 13.37／12.19 | 13.99／11.36 | 12.26／10.24             | 22.40／21.31／21.46 |
| 3   | 16.81／26.50 | 17.82／22.58 | 18.40／26.55             | 19.48／20.64／20.01 |

（格式：CPU 秒／牆鐘秒）

- 在同一棵 head 樹上，有沒有 `export-sizes` 只差約 1.7 到 2.2 s CPU（第 1、2 輪；第 3 輪負載跳升，順序反轉，屬雜訊）。
- 同一輪內，head 相對 base 的牆鐘時間沒有增加：12.83 → 11.58、12.19 → 11.36。
- 與 build 紀錄的單情境估計（約 1 到 1.5 s）同一量級。

**判定**：新增情境的成本約 2 s CPU，在同一輪交錯比較下牆鐘差小於 2 s，遠低於 15 s 上限，AC-12 PASS。

**可信度**：同機有其他 verifier，load average 在 7 到 47 之間，單次牆鐘數字不可信。上述判定靠兩點支撐：CPU 時間（對負載不敏感）與同輪交錯比較。若要得到正式的牆鐘數字，需在空閒機器上重跑 `time-gate.sh`。

## 突變（只改 shadow 副本，未動 production）

`run-acceptance.mjs --mutants`：24／25 被抓到。

| ID  | 突變                                         | 結果                                                                                                                                                                               |
| --- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M01 | 容差下限 1000 → 999                          | 抓到（AC-03／04 boundaries）                                                                                                                                                       |
| M02 | 容差比例 10% → 11%                           | 抓到                                                                                                                                                                               |
| M03 | `Math.ceil` → `Math.floor`                   | 抓到                                                                                                                                                                               |
| M04 | 增長判斷 off-by-one（`>` 改 `>=`）           | 抓到（pass side alone）                                                                                                                                                            |
| M05 | 縮小判斷 off-by-one（`>` 改 `>=`）           | 抓到                                                                                                                                                                               |
| M06 | 拿掉縮小分支，變成只擋增長                   | 抓到                                                                                                                                                                               |
| M07 | 方向反轉（delta 正負號互換）                 | 抓到                                                                                                                                                                               |
| M08 | 容差改從量測值計算，而非快照值               | 抓到                                                                                                                                                                               |
| M09 | 拿掉名單一致性檢查                           | 抓到（AC-05）                                                                                                                                                                      |
| M10 | 只查缺少的名稱，不查多餘的名稱               | 抓到                                                                                                                                                                               |
| M11 | vacuous：拿掉「entry 沒匯出名稱」的 guard    | 抓到                                                                                                                                                                               |
| M12 | vacuous：拿掉量測數量的 guard                | 抓到                                                                                                                                                                               |
| M13 | vacuous：拿掉「0 個 runtime export」的 guard | **存活，為等價突變**。0 個 entry 時 Rollup 會丟出「You must supply options.input to rollup」，情境仍判 could not run 並 exit 1，所以不會出現空量測 PASS。這個 guard 是第二道防線。 |
| M14 | `--update-snapshot` 仍只接受 `isolation`     | 抓到（AC-07）                                                                                                                                                                      |
| M15 | 不帶旗標也寫入快照                           | 抓到                                                                                                                                                                               |
| M16 | 先比對再寫入                                 | 抓到                                                                                                                                                                               |
| M17 | 快照不排序                                   | 抓到（AC-06 property）                                                                                                                                                             |
| M18 | 壞行略過而不 throw                           | 抓到（AC-08）                                                                                                                                                                      |
| M19 | 接受重複名稱                                 | 抓到                                                                                                                                                                               |
| M20 | 缺檔當成空快照處理                           | 抓到                                                                                                                                                                               |
| M21 | gzip level 6                                 | 抓到（AC-02 oracle）                                                                                                                                                               |
| M22 | closure 只量 entry chunk                     | 抓到                                                                                                                                                                               |
| M23 | peers 一起打包（改用 `REACT_EXTERNALS`）     | 抓到                                                                                                                                                                               |
| M24 | `full` 上限比較 `<=` 改 `<`                  | 抓到（AC-01）                                                                                                                                                                      |
| M25 | `full` 上限留在 77,000                       | 抓到                                                                                                                                                                               |

第一次跑突變時，M11、M12 存活。原因是驗收工具本身的錨點 bug：`checkIsolation` 裡有相同字串，突變打到了 isolation，而不是 export-sizes。我修正錨點，改為只改 `checkExportSizes` 之後的那一份，重跑後兩者都被抓到。

## 程式碼審查（`git diff e58f2fc 925d483 -- scripts/verify-tree-shaking.mjs`）

沒有影響正確性或 AC 的缺口。已逐項確認：

- `writeExportEntries` 抽出後，isolation 的結果不變：212 exports、39 pairs，與 `bundle-isolation.txt` 相同。
- `--update-snapshot` 的檢查放在 `materialisePackage` 之前，參數錯誤時以 exit 2 結束，不會白跑一次 pack。
- `parseSizeSnapshot` 對 CRLF（`trim`）、負數、小數、千分位與多餘欄位都會拒絕。
- 容差以快照值計算，符合 AC-03 的 `⌈快照值 × 0.10⌉`。

## 觀察（不擋 SHIP）

1. **量測值與 `api-report.txt` 的行序有關**：把 `value` 行整個反轉後重產快照，149 個 export 的數值改變，最大 ±10 B（`useToast`）。原因是 entry 順序改變了 chunk 檔名，進而影響 gzip。AC-06 只要求同一輸入 byte-identical，這點有達成。這個影響遠小於 1,000 B 的容差下限，但若日後 api-extractor 調整輸出順序，快照會出現 diff 噪音。
2. **`Card` 家族離容差只剩約 70 B**，與 build 紀錄一致。下一個動到 `Card.tsx` 的 MR 大概需要在同一個 MR 重產快照。這是設計上的預期行為。
3. **AC-11 的實際增量**：24,000 字元的 base64 字串經 gzip 後約 +13.7 kB，讓 `full` 到 90,099，超過上限約 3 kB。`full` 日後增長只會讓同樣的突變更容易被抓到，不是風險。build 紀錄的 101,790 使用不同的隨機資料，兩者都超過上限。
4. **AC-12 的牆鐘數字**只能在高負載下取得，已用 CPU 時間與同輪交錯比較補強（見上）。
5. M13 是等價突變（見突變表），不需要另外補測試。

## 回歸

- 完整閘門（`925d483`，`node scripts/verify-tree-shaking.mjs`）PASS：`button-only` 10,908、`lazy-route` 11,636、`full` 76,439／87,000（87.9%）、`motion` 14,020。
- `pnpm generate:llms` 沒有 diff；`verify-changesets.sh` Failed 0。
- 本 change 不動 `src/`，依指示沒有跑 storybook 或 browser 測試。

## 未驗證範圍

- 沒有在真正的 GitLab CI 上執行。CI 的 zlib 差異已用 docker `node:22-alpine` 對同一批 closure 驗證，但 Rollup 輸出是在本機產生的；Rollup 輸出不依賴 Node 版本，這是前提假設。
- 沒有在空閒機器上取得牆鐘時間（見 AC-12）。
