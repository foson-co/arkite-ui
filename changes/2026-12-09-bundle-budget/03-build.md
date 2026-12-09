# 03 Build：整庫尺寸預算

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，實作分支 `build/bundle-budget`（base `717a747`＝feat/0.27 整合分支，已含本 change 規格；`src/` 與 main `e58f2fc`／v0.26.0 相同）
- 工作樹：獨立 git worktree（`.claude/worktrees/agent-a0bca4c7be134fa75`），同時有其他 builder 在別的 worktree 改元件
- 閘門 A 決策：全部採建議值（D1 87,000、D5 容差 max(1,000 B, 10%)、D6 縮小也失敗、D7 `--update-snapshot`）
- 未 push、未 merge

## 進度

| 切片 | 狀態 | Commit    | 內容                                                                                                                                                 |
| ---- | ---- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1   | 完成 | `39d25d8` | `export-sizes` 情境、`writeExportEntries` 抽出、`bundle-sizes.txt`（腳本產生）、`--update-snapshot` 參數、CONTRIBUTING／ARCHITECTURE／fixture README |
| S2   | 完成 | `d8ba0a9` | `LIMITS.full = 87_000`、重訂規則段、README／DESIGN／ARCHITECTURE／fixture README 數字、`pnpm generate:llms`、patch changeset                         |

下一步：交獨立驗證者寫 AC 驗收測試。整合到 feat/0.27 時，若 F／G 的元件改動已先合入，須在整合 commit 上 `pnpm build && node scripts/verify-tree-shaking.mjs --scenario export-sizes --update-snapshot` 重產 `bundle-sizes.txt` 並審 diff（快照以 `717a747` 的 `src/` 產生）。

## 開工前 baseline（`717a747`，工作樹乾淨）

| 指令                                               | 結果                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm build`                                       | 通過                                                                                                                      |
| `node scripts/verify-tree-shaking.mjs`             | PASS；button-only 10,908、lazy-route 11,636、full 75,619／77,000（98.2%）、motion 13,950；isolation 211 exports、39 pairs |
| 上列時間（`/usr/bin/time -p`）                     | real 11.44 s（user 9.72、sys 2.55），當時機器負載低                                                                       |
| `pnpm format:check`、`pnpm lint`、`pnpm typecheck` | 通過                                                                                                                      |

四個尺寸與 Plan 的預期值相同。

## 實作層決策

- **`checkExportSizes` 的結構比照 `checkIsolation`**：同樣的 vacuous guard（entry 沒匯出名稱、量測數不符都 throw）、同樣「先寫快照再讀回比對」、同樣以 `rel` 印檔名。`writeExportEntries(ctx, dirName, names)` 抽出後 `checkIsolation` 只換成呼叫它，isolation 結果與 baseline 相同（211 exports、39 pairs）。
- **重複名稱另給訊息**：Design 3.3 要求「同名出現兩次也 throw」，訊息為 `bundle-sizes.txt: <name> is listed twice (line "<line>")`；壞行沿用 `cannot parse line "<line>"`。
- **SZ-1 失敗訊息**也附上「rerun with --update-snapshot and explain the diff in the MR」提示（Design 只規定 SZ-2 的提示；新增 export 的 MR 也是同一個處理方式）。
- **超出容差者除了在 SZ-2 detail 列出，也在情境輸出的 `outside tolerance:` 區塊逐行列出**（AC-02「印出所有超出容差的 export」）。
- **`max drift` 全為 0 時**顯示第一個比對到的名稱與 `+0`（例：`ActionButtons +0`）。
- **CONTRIBUTING 多一句**：`--update-snapshot` 不帶 `--scenario` 會同時重寫 `bundle-isolation.txt` 與 `bundle-sizes.txt`（Design 3.3「選到哪個情境就重寫哪個快照」的直接結果；既有的 isolation 指令沒帶 `--scenario`，讀者需要知道）。
- **「What the whole-library budget is for」放在 `## Bundle Size Budget` 末尾的 `###` 小節**（`## License` 之前），避免把 size-limit 段落吸進小節。
- **changeset 不寫「77 kB」字樣**：寫成「raised by 10 kB to 87 kB」。原因：AC-13 的搜尋只排除 `changes/` 與 `CHANGELOG.md`，提交中的 `.changeset/bundle-budget.md` 若含「77 kB」會讓 AC-13 失敗。Plan S2 的「說明 77 kB → 87 kB」以此措辭滿足。

## 驗證紀錄（Design 第 8 節，Build 端）

所有突變只在本 worktree 暫改、跑完以備份檔 `cp` 還原並 `cmp` 確認；`src/` 突變後重 build，最後以乾淨 `src/` 重 build 並確認 `dist/`、`src/` 無突變字串。

| 項目                         | 方法與結果                                                                                                                                                                                                                                                                                                                                                                  | AC           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 情境輸出                     | 211 runtime exports、267 chunks；最大 10 個：useAdminLayout 25,079、AdminLayout 25,076、useServerTable 22,721、DataTable 22,717、DateRangePicker 20,808、DatePicker 20,806、ActionButtons 19,388、TenantSwitcher 17,223、DeleteConfirmDialog 16,710、ConfirmDialog 16,706                                                                                                   | AC-02        |
| 確定性                       | `--scenario export-sizes --update-snapshot` 連跑兩次，`cmp` 相同                                                                                                                                                                                                                                                                                                            | AC-06        |
| 參數                         | `--update-snapshot --scenario full` → exit 2；`--update-snapshot --scenario button-only --scenario lazy-route` → exit 2；`--update-snapshot --scenario export-sizes` → exit 0                                                                                                                                                                                               | AC-07        |
| 不寫檔                       | 不帶旗標跑完整閘門後 `git status --porcelain` 為空                                                                                                                                                                                                                                                                                                                          | AC-07        |
| 容差邊界（增長，下限 1,000） | Badge（量測 9,084）快照 8,084 → 過（+1,000）；8,083 → `SZ-2` 失敗 `grew: Badge 8,083 → 9,084 (+1,001, tolerance 1,000)`                                                                                                                                                                                                                                                     | AC-03        |
| 容差邊界（增長，10%）        | useAdminLayout（量測 25,079）快照 22,799 → 過（+2,280，tol 2,280）；22,798 → 失敗（+2,281）                                                                                                                                                                                                                                                                                 | AC-03        |
| 容差邊界（縮小）             | Badge 快照 10,094 → 過（−1,010，tol 1,010）；10,095 → `shrank (snapshot stale): Badge 10,095 → 9,084 (−1,011, tolerance 1,010)`                                                                                                                                                                                                                                             | AC-04        |
| 多筆超出                     | Badge 8,000＋Alert 20,000 → `grew:` 與 `shrank (snapshot stale):` 兩者都列                                                                                                                                                                                                                                                                                                  | AC-03、AC-04 |
| 名單                         | 刪 `Badge` 行 → `SZ-1` 失敗 `no line for Badge`（SZ-2 對其餘 210 個照常比對）；加 `NotAnExport 1` → `SZ-1` 失敗 `not a runtime export: NotAnExport`                                                                                                                                                                                                                         | AC-05        |
| 壞檔                         | 加 `Badge abc` → could not run `cannot parse line "Badge abc"`；重複 `Badge 9084` → could not run `Badge is listed twice`；刪檔 → could not run `bundle-sizes.txt not found — create it with --update-snapshot and review it`；三者 exit 1                                                                                                                                  | AC-08        |
| vacuous guard                | export-sizes 的 entry 改 `export {} from` → could not run `entry for ActionButtons does not export it — the measurement is vacuous`（isolation 同時照常通過）；只寫 210 個 entry → could not run `measured 210 of 211 runtime exports`                                                                                                                                      | AC-09        |
| 突變：Badge +2,000 B         | `Badge.tsx` 加 2,000 字元隨機 base64 常數並以 `data-mutation` 用在 render。S2 後（上限 87,000）：`full` 77,524 ✓；`SZ-2` 只列 `Badge 9,084 → 10,736 (+1,652, tolerance 1,000)`。另外兩個 import `Badge` 模組的 export（`AdminLayout`、`TenantSwitcher`）未列出：其容差 2,508、1,723 大於 Badge 本身的增量 1,652（未逐一印出兩者量測值）；不 import 該模組的 export 都不出現 | AC-10        |
| 突變：cn.ts +24 kB           | `src/utils/cn.ts` 加 24,000 B 隨機資料（base64）常數並在 `cn()` 中引用：`full` 101,790 ✗（S1 時 77,000、S2 時 87,000 皆失敗）；`SZ-2` 失敗，192 個 export 超出容差（每個約 +25,370）                                                                                                                                                                                        | AC-11        |
| 上限邊界                     | `LIMITS.full` 暫設 75,619（＝實測）→ ✓、75,618 → ✗ exit 1，訊息含量測值與上限                                                                                                                                                                                                                                                                                               | AC-01        |
| 完整閘門                     | `node scripts/verify-tree-shaking.mjs`（乾淨 build）PASS；full 75,619／87,000（86.9%），其餘三個尺寸與 baseline 相同；tarball-shape、isolation（211、39 pairs）、reverse-control、cjs-shared-state 全過                                                                                                                                                                     | AC-12、AC-16 |
| diff 範圍                    | `git diff --stat e58f2fc -- src api-report.txt bundle-isolation.txt package.json tsup.config.ts .gitlab-ci.yml` 為空                                                                                                                                                                                                                                                        | AC-16        |
| 文件數字                     | `git grep -E '77,000\|77_000\|77 kB' -- ':!changes' ':!CHANGELOG.md'` 無結果；`87,000\|87_000\|87 kB` 命中 ARCHITECTURE、CONTRIBUTING、DESIGN、README、llms-full.txt、llms.txt、scripts/verify-tree-shaking.mjs、smoke/treeshake/README.md                                                                                                                                  | AC-13        |
| llms                         | `pnpm generate:llms` 於 `d8ba0a9` 後重跑，`git status` 無 diff                                                                                                                                                                                                                                                                                                              | AC-13        |
| changeset                    | `pnpm changeset status --since=origin/main`：@arkite-ui/core patch；`./scripts/verify-changesets.sh`：6 過、0 失敗、3 個環境警告（無 `.npmrc`、有待處理 changeset、版本等於最新 tag，與 0.26 相同）                                                                                                                                                                         | AC-15        |

### 時間量測（AC-12）

量測期間同機有其他 builder 平行跑測試（`uptime` load average 26 到 37），牆鐘時間波動極大，**不能當作正式數字**：

| 量測                                                     | real（s）                          | user＋sys（s）            |
| -------------------------------------------------------- | ---------------------------------- | ------------------------- |
| baseline 完整閘門（低負載時）                            | 11.44                              | 12.27                     |
| 本 change：不含 `export-sizes` 的 8 個情境               | 155.93、30.09、8.69、16.58         | —、—、10.96、12.21        |
| 本 change：完整 9 個情境                                 | 95.59、104.82、24.29、29.18、17.97 | 24.54、—、—、16.47、13.01 |
| 單一情境 `--scenario export-sizes`（含 pack 等固定開銷） | 2.60、1.90                         | 2.71、2.57                |
| 單一情境 `--scenario isolation`（對照）                  | 2.47、2.09                         | 3.57、3.42                |
| 單一情境 `--scenario full`（固定開銷參考）               | 1.14、1.10                         | 1.58、1.54                |

估計：`export-sizes` 情境本身約 1 到 1.5 s（單一情境總時間扣掉 `full` 單跑所含的 pack／解包固定開銷），遠低於 15 s 上限。**建議驗證者在機器空閒時重量 base（`717a747`）與本分支的完整閘門時間以定案 AC-12。**

## 收尾檢查（`d8ba0a9`）

| 指令                                                  | 結果                                                                           |
| ----------------------------------------------------- | ------------------------------------------------------------------------------ |
| `pnpm format:check`                                   | 通過                                                                           |
| `pnpm lint`（`eslint src/`）                          | 通過（本 change 沒動 `src/`；腳本以 prettier 檢查）                            |
| `pnpm typecheck`                                      | 通過                                                                           |
| `pnpm ci:react19 -- --jobs typecheck`                 | ✓ typecheck:react19（react 19.3.1）。沒改 `src/`，test／keyboard 兩個 job 未跑 |
| `pnpm vitest run --project unit src/registry.test.ts` | 22 通過（唯一提到 llms.txt 的測試）                                            |
| `pnpm verify:treeshake` 等效（`pnpm build` ＋ 閘門）  | PASS                                                                           |

未跑 storybook／browser project（依 orchestrator 指示，且本 change 不動 `src/`）。

## 收斂比對

| AC    | 狀態     | 說明                                                                                                                                                                        |
| ----- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | 已實作   | `LIMITS.full = 87_000`；邊界以實測值驗證（等於過、少 1 失敗），沿用 `sizeWithin` 的 `(limit 87,000)` 輸出                                                                   |
| AC-02 | 已實作   | `export-sizes` 情境，口徑如 Design 3.2；印出最大 10 個與超出容差者                                                                                                          |
| AC-03 | 已實作   | `grew:` 逐一列名稱、快照、量測、差值、容差，附 `--update-snapshot` 提示                                                                                                     |
| AC-04 | 已實作   | `shrank (snapshot stale):` 同上                                                                                                                                             |
| AC-05 | 已實作   | `SZ-1` 列出缺少與多餘名稱                                                                                                                                                   |
| AC-06 | 已實作   | 連跑兩次 byte-identical；格式與排序如 Design 3.3                                                                                                                            |
| AC-07 | 已實作   | 參數檢查與「先寫再比對」；不帶旗標零寫入                                                                                                                                    |
| AC-08 | 已實作   | 缺檔、壞行、重複名稱都 could not run                                                                                                                                        |
| AC-09 | 已實作   | 兩種 vacuous guard 均以突變驗證                                                                                                                                             |
| AC-10 | 已實作   | S2 後 `full` 過、只有 `Badge` 列出                                                                                                                                          |
| AC-11 | 已實作   | `full` 與 `SZ-2` 都失敗                                                                                                                                                     |
| AC-12 | 部分實作 | 完整閘門含 `export-sizes` 且通過；時間增量估計約 1 到 1.5 s，但因機器高負載，牆鐘量測未定案，待驗證者在空閒時重量                                                           |
| AC-13 | 已實作   | 舊數字零命中、新數字命中全部指定檔案；llms 經 `generate:llms` 產生                                                                                                          |
| AC-14 | 已實作   | CONTRIBUTING：`full` 保護／不負責什麼、重訂規則（公式、90% 觸發、feature MR 不得改、motion 適用）、export-sizes 口徑與容差、指令、修 import；腳本檔頭與 fixture README 同步 |
| AC-15 | 已實作   | patch changeset；兩個檢查通過                                                                                                                                               |
| AC-16 | 已實作   | diff 範圍為空；四個既有情境照常通過                                                                                                                                         |

## 範圍外觀察（交 orchestrator）

- `.gitlab-ci.yml` 的 `treeshake` job 註解寫「for an intended change — update bundle-isolation.txt in the same MR」，未提 `bundle-sizes.txt`。Design 明定 CI job 定義不變，且 3.5 文件契約未列此檔，故未改；若要補一句註解（非 job 定義），需 orchestrator 決定。
- 快照以 `717a747` 的 `src/` 產生；F（DateRangePicker／Modal 系）與 G（Card／Tree／Tabs）的改動合入後，相關 export 可能超出容差，須在整合 commit 重產並在 MR 說明。

## 整合（`feat/0.27`，2026-12-09）

在 F（popup-name-portal-ssr S1／S2）與 G（0.27-structure S1 到 S3）都合入 `feat/0.27` 之後，依「下一步」在整合分支重產快照。主工作目錄、機器空閒。

- 重產前（`f621a41`）：`verify-tree-shaking` 只有 `export-sizes` 失敗——`SZ-1 no line for CardLink`、`SZ-2 shrank (snapshot stale): Tree 14,682 → 11,476`
- `pnpm build && node scripts/verify-tree-shaking.mjs --scenario export-sizes --update-snapshot` → `61144bc`（同 commit：`.gitlab-ci.yml` treeshake job 的註解補一句「同 MR 也要更新 `bundle-sizes.txt`」，job 定義不動——本檔「範圍外觀察」第一點，orchestrator 已決定）
- 重產後完整閘門 PASS（`real` 11.57 s，含 `pnpm build`）：

| 情境          | 值     | 上限   |
| ------------- | ------ | ------ |
| `button-only` | 10,908 | 15,000 |
| `lazy-route`  | 11,636 | 16,000 |
| `full`        | 76,439 | 87,000 |
| `motion`      | 14,020 | 16,600 |

**超出容差 max(1,000 B, 10%) 的 export**（相對 `39d25d8` 的快照）：

| export     | 舊     | 新     | 差     | 容差  | 原因                                                                                                                |
| ---------- | ------ | ------ | ------ | ----- | ------------------------------------------------------------------------------------------------------------------- |
| `CardLink` | —      | 11,180 | 新增   | —     | 0.27-structure S1 新 export                                                                                         |
| `Tree`     | 14,682 | 11,476 | −3,206 | 1,469 | 0.27-structure S2：勾選框與展開鈕不再是 `<button>`，`TreeNodeRow` 不再 `useLocale`，locale 模組離開 Tree 的 closure |

**容差內但值得說明的變動**：`Card` 家族與 `CardSurfaceContext` +942 到 +952（容差約 1,022）——`CardLink`、代理點擊與 `has-[…]` class；`DataTable`／`useServerTable` +943（從 `Card` 模組 import `CardSurfaceContext`，所以帶進同一個 chunk）；`Tabs` 家族 +354（badge）；`DatePicker`／`DateRangePicker` +166（共用 chunk，calendar 彈出層命名）；`Modal` 家族、`ConfirmDialog`、`DeleteConfirmDialog`、`ActionButtons` +57 到 +67（`useIsClient`）。其餘 export 變動 ≤ 7 B。預期清單中的 Card、Tabs、DateRangePicker、Modal 系都還在容差內，只有 Tree 超出。

`Card` 家族離容差只剩約 70 B：下一個動到 `Card.tsx` 的 change 很可能需要同 MR 重產快照。
