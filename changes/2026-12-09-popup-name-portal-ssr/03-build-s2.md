# 03 Build（S2）：對話框家族 SSR 與 hydration

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- 切片：S2（AC-20 到 AC-27）。S1（`DateRangePicker`）由另一位 builder 平行處理，本切片未碰 S1 的檔案。
- 分支：`build/popup-name-s2`，起點 `717a747`（`feat/0.27` 整合分支，閘門 A 已通過）；獨立 git worktree；未 push、未 merge。
- Commit：`e4f9568`（實作＋`useIsClient` 單元測試＋portal 守門測試）、本檔另一個 docs commit（見 `git log 717a747..build/popup-name-s2`）。暫時 smoke commit `fb4b68e` 已以 `git reset --hard e4f9568` 丟棄，不在分支上。

## Baseline（`717a747`，工作樹乾淨）

依 orchestrator 指示（機器上有其他 builder 平行執行）只跑相關檔案、typecheck、lint，不跑全套 storybook。

| 指令                                                                                                                                                                                                                | 結果                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `pnpm lint`                                                                                                                                                                                                         | 通過                                    |
| `pnpm typecheck`                                                                                                                                                                                                    | 通過                                    |
| `pnpm vitest run --project unit src/components/{modal,motion,drawer,confirm-dialog,sheet-select,admin-layout} src/components/date-picker/ssr.test.tsx src/api-surface.test.ts src/components/i18n-literals.test.ts` | 20 檔通過、3 檔 skip；434 通過、53 skip |

基準 bundle（`717a747` 原始碼 `pnpm build`，gzip level 9 自行量測）：`Modal` chunk 7,286 B／2,202 B gz；`AnimatedModal`＋`AnimatedDrawer` 同一 chunk 21,737 B／4,328 B gz；`ConfirmDialog` chunk 4,504 B／1,448 B gz。（Plan 記載的 gz 數字 2,232／4,372 是不同壓縮設定，raw 相同。）

## 實作

| 檔案                                            | 內容                                                                                                                                                                                                                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/utils/use-is-client.ts`（新）              | `useIsClient()`：`useSyncExternalStore(noop subscribe, () => true, () => false)`，內部、不匯出（Design 3.3）                                                                                                                                                             |
| `src/utils/use-is-client.test.tsx`（新）        | 實作單元測試：server false、hydration 那一輪 false 後轉 true 且無 `console.error`／`onRecoverableError`、純 client 首次 commit 即 true                                                                                                                                   |
| `src/components/modal/Modal.tsx`                | `if (!isClient) return null` 置於既有 `keepMounted` 閘門之前；焦點 effect 相依 `[open, isClient]`；捲動鎖定 effect 改為 `open && isClient` 才鎖、相依 `[open, isClient]`（Design 3.4）                                                                                   |
| `src/components/motion/AnimatedModal.tsx`       | 同上；`if (!isClient) return null` 置於 `keepMounted` 分支之前，`keepMounted` 分支保留 `!open && !hasMounted` 閘門（D6-A），非 `keepMounted` 分支（`AnimatePresence`）不變                                                                                               |
| `src/components/motion/AnimatedDrawer.tsx`      | 同 `AnimatedModal`                                                                                                                                                                                                                                                       |
| `src/components/portal-ssr.guard.test.ts`（新） | AC-25 守門：以 `fs` 掃描 `src/**/*.tsx`（排除 `*.test.tsx`、`*.stories.tsx`、`__fixtures__`），去除區塊註解與整行 `//` 註解後找 `\bcreatePortal\s*\(`；與 `ALLOWED`（檔案 → SSR 測試檔）比對，多出與過期都失敗；附掃描器自身的單元測試。作法比照 `i18n-literals.test.ts` |

`Drawer.tsx`、`ConfirmDialog.tsx` 未改（Plan）。

## 實作層決策

1. **`useIsClient` 的三個 snapshot 函式提為模組常數**（Design 的範例是 inline arrow）。`useSyncExternalStore` 對 `getSnapshot` 回傳值比較，inline 也正確；提出來只是避免每次 render 重新建立函式，行為相同。
2. **`!isClient` 閘門放在所有 hook 之後、`return` 之前**，hook 呼叫順序不變；Escape effect 照 Design 不改（hydration 那一輪已掛 listener，對話框一個 commit 後出現，屬可接受的既有時序）。
3. **守門測試的「對應 SSR 測試檔」**：`Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer` 指向 Plan 規劃、由獨立驗證者撰寫的 `src/components/modal/portal.ssr.acceptance.test.tsx`；`nav-hint.tsx` 指向既有 `src/components/admin-layout/ssr.test.tsx`。守門測試**不檢查**對應檔案是否存在——驗收測試由 Verify 撰寫，若在此檢查存在，本分支在 Verify 前會是紅燈。建議 Verify 落地 `portal.ssr.acceptance.test.tsx` 後，加一條「對應檔案存在」斷言（由 orchestrator 決定）。
4. **不撰寫 AC-20 到 AC-24 的驗收測試**（`portal.ssr.acceptance.test.tsx`、`portal.hydration.acceptance.test.tsx`、`portal.hydration.acceptance.keyboard.test.tsx`）：依開發者鐵則由獨立驗證者撰寫。Build 期間以未提交的暫時 smoke 測試確認行為（見下）。

## 暫時 smoke（未提交，Build 自檢用）

以三個暫時測試檔（放在 `src/components/modal/zz-smoke-s2*.test.tsx`，提交前刪除）涵蓋：

- 6 元件 × `open` × `keepMounted`（true／false／未指定，`ConfirmDialog`／`DeleteConfirmDialog` 只有 `open`）共 28 組：node `renderToString` 輸出恰為 `<div id="root"><p>before</p><p>after</p></div>`、無 `console.error`（AC-20 形狀）。
- 同 28 組 jsdom `hydrateRoot`：無 `console.error`、無 `onRecoverableError`；開啟中恰一個 dialog／alertdialog 在 `#root` 外、焦點在對話框內、`overflow` 為 `hidden`；關閉＋`keepMounted` 恰一個 `hidden`；關閉無 `keepMounted` 無對話框（AC-21／AC-22 形狀）。
- hydration 後的 `Modal`：Tab／Shift+Tab 循環、Escape 呼叫 `onClose` 一次、`open={false}` 後 `overflow` 還原為 hydration 前的值且離開 DOM（AC-22 形狀，jsdom `fireEvent`）。
- 純 client 端 `render`：`Modal`／`AnimatedModal`／`AnimatedDrawer`／`ConfirmDialog`／`DeleteConfirmDialog` 開啟中，同層探針 `useLayoutEffect` 首次執行即找到對話框、焦點在其內（AC-23 形狀）。

全部通過（React 18 本機；React 19 經 `pnpm ci:react19` 對含 smoke 的暫時 commit 執行，見收尾）。另做三個定向突變確認 smoke 有鑑別力（AC-26 預演，正式突變由 Verify 執行）：

| 突變                                    | 結果                                                                                         |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| `useIsClient` 永遠回傳 `true`           | SSR smoke 15 失敗（所有曾丟錯的組合）                                                        |
| `useIsClient` 改為 `useHasMounted`      | hydration／client smoke 11 失敗（同 commit 探針與初始焦點）                                  |
| `Modal` 焦點 effect 相依拿掉 `isClient` | hydration smoke 6 失敗（`Modal`／`ConfirmDialog`／`DeleteConfirmDialog` 初始焦點、Tab 循環） |
| 清單外 `.tsx` 新增 `createPortal(` 呼叫 | 守門測試「no file outside the allowlist」失敗，訊息含加入流程                                |

## 收尾檢查（`e4f9568`）

| 指令                                                                                                                                                                                       | 結果                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                                                                                                                                                              | 通過                                                                                     |
| 相關 `unit` 檔（baseline 清單＋`src/utils`、`portal-ssr.guard.test.ts`、`focus-source.test.ts`、`a11y-overrides.test.ts`、`i18n-literals.test.ts`）                                        | 全數通過（AC-24 列名既有測試不改即通過）                                                 |
| `pnpm vitest run --project keyboard-browser src/components/modal src/components/integration-0.26.keyboard.test.tsx src/components/tenant-switcher/disclosure.acceptance.keyboard.test.tsx` | 4 檔、50 測試通過                                                                        |
| `pnpm verify:treeshake`（含 `pnpm build`）                                                                                                                                                 | PASS；`bundle-isolation.txt`、`llms*.txt` 無差異；`full` 情境 75,675／77,000 gz（98.3%） |
| `pnpm ci:react19`                                                                                                                                                                          | 見下方「React 19」                                                                       |

### React 19

`pnpm ci:react19` 以含暫時 smoke 的 commit `fb4b68e`（= `e4f9568`＋三個 smoke 測試檔，事後丟棄）執行，React 19.3.1：

| job                        | 第 1 次                                                                 | 第 2 次（只重跑 `--jobs test`） |
| -------------------------- | ----------------------------------------------------------------------- | ------------------------------- |
| `typecheck:react19`        | 通過                                                                    | —                               |
| `keyboard:browser:react19` | 通過（52 檔、1050 測試，含 `Modal.keyboard`、`dialog-naming.chromium`） | —                               |
| `test:react19`             | 1 失敗／2585 通過                                                       | 3 失敗／2583 通過               |

`test:react19` 的失敗全是**時間預算中斷**，不是斷言失敗，且都在與本切片無關、不 import 本切片任何模組的檔案：`layout-contract.acceptance.test.tsx` AC-09（fast-check `interruptAfterTimeLimit: 40_000`，兩次皆中斷）、`DataTable.acceptance.test.tsx` AC-20（同，中斷）、`create-theme.test.ts`（20 秒 timeout）。執行時機器 load average 約 30 到 36（其他 builder 平行執行）。三檔在本機 React 18 單獨跑皆通過（124 測試）。**本切片新增與相關的測試（`use-is-client.test.tsx`、`portal-ssr.guard.test.ts`、smoke、modal／motion／drawer／confirm-dialog 全部）在 React 19 皆通過。** 建議合併後在低負載下重跑一次 `pnpm ci:react19` 作為 AC-27 的正式確認。

### Bundle（AC-45 中 S2 的部分）

| chunk                             | 基準 raw／gz  | S2 raw／gz    | 增量 raw／gz | 上限（gz）          |
| --------------------------------- | ------------- | ------------- | ------------ | ------------------- |
| `Modal`                           | 7,286／2,202  | 7,439／2,235  | +153／+33 B  | ≤ 0.3 KB，通過      |
| `AnimatedModal`＋`AnimatedDrawer` | 21,737／4,328 | 21,990／4,382 | +253／+54 B  | ≤ 0.3 KB，通過      |
| `ConfirmDialog`                   | 4,504／1,448  | 4,504／1,447  | 0／−1 B      | —                   |
| `use-is-client`（新共用 chunk）   | —             | 361／237      | +361／+237 B | Plan 估 +0.15 KB gz |

新 chunk 比 Plan 估算（約 +0.15 KB gz）多約 90 B，因為 chunk 包含 `"use client"` 與 import／export 樣板；只被引入 `Modal` 或 `Animated*` 的 consumer 載入一次。`full` 情境離 AC-06 上限剩 1,325 B gz，S1 合併後請一併確認。

## 收斂比對

| AC    | 狀態                        | 說明                                                                                                                                                     |
| ----- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-20 | 已實作（驗收測試待 Verify） | 三元件 `!isClient` 閘門；smoke 28 組 SSR 輸出為空、無 `console.error`                                                                                    |
| AC-21 | 已實作（驗收測試待 Verify） | `useSyncExternalStore` server snapshot 使 hydration 那一輪與伺服器輸出一致；smoke 28 組無 mismatch                                                       |
| AC-22 | 已實作（驗收測試待 Verify） | 焦點／捲動鎖定 effect 相依加入 `isClient`；jsdom smoke 通過。Chromium 真實鍵盤 Tab 循環（`portal.hydration.acceptance.keyboard.test.tsx`）由 Verify 撰寫 |
| AC-23 | 已實作（驗收測試待 Verify） | 純 client 端 `isClient` 首次 render 即 true，時序與基準相同；smoke 探針通過；`Drawer` 未改                                                               |
| AC-24 | 已實作                      | 列名既有測試不改即通過；`outerHTML` 基準常數比對由 Verify 撰寫（DOM 結構未改動，只多了 return 前的閘門）                                                 |
| AC-25 | 已實作                      | `src/components/portal-ssr.guard.test.ts`；對應 SSR 測試檔見「實作層決策」3                                                                              |
| AC-26 | 部分（Verify 負責）         | Build 已預演三個突變皆被 smoke 抓到；正式突變以 Verify 的驗收測試為準                                                                                    |
| AC-27 | 部分                        | React 19 typecheck、keyboard 通過；unit 中本切片相關測試全過，唯 3 個無關的 property 測試在高負載下時間預算中斷，待低負載重跑確認（見「React 19」）      |

## 延期／交接

- `portal.ssr.acceptance.test.tsx`、`portal.hydration.acceptance.test.tsx`、`portal.hydration.acceptance.keyboard.test.tsx`（AC-20 到 AC-24）由 Verify 撰寫；檔名需與守門測試 `ALLOWED` 的註記一致。
- 未跑全套 `storybook`／`style-browser`／`keyboard-browser`（orchestrator 指示）；React 18 的全套 `keyboard-browser` 留待 S1／S2 合併後的整合檢查。
- 未改 README status、未寫 changeset（S3）。
