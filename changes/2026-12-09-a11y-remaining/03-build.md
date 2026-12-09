# 03 Build：無障礙其餘缺陷（live region、彈出層語意、欄位命名、在地化）

based_on_proposal_revision: 2
based_on_design_revision: 2
based_on_plan_revision: 2

- Repository：`arkite-ui`，整合分支 `feat/0.26`；四個 slice 自 `a19be69` 開，各在獨立 git worktree 開發（分支 `fix/d-s1` 到 `fix/d-s4`），以 `--no-ff` 合併回整合分支
- S5 在獨立 worktree 的 `fix/d-s5` 上做，自 `0417b55`（S1 到 S4、整合修正 `ee64ae4`、第一批 `fix/a11y-naming-click` 都已合併）
- 未 push

## 進度

| 切片 | 狀態 | Commit                                     | 合併      | 備註                                                                                                         |
| ---- | ---- | ------------------------------------------ | --------- | ------------------------------------------------------------------------------------------------------------ |
| S1   | 完成 | `19755d9`、`1f43723`、`12beb92`、`993e803` | `b42aa69` | `Alert`／`Toast`／`AnimatedToast` live role、Toast 容器 live region、`Toast` 關閉鈕走 locale、在地化守門測試 |
| S2   | 完成 | `f00f734`、`4ce25e0`                       | `9640ac1` | `CommandDialog` `aria-modal`／焦點限制／還原；`TenantSwitcher` disclosure、`aria-current`、Escape、焦點      |
| S3   | 完成 | `ace9196`、`b866fd5`                       | `a40c90e` | `DatePicker`／`DateRangePicker` 彈出層 role、名稱、日曆鈕狀態                                                |
| S4   | 完成 | `b26baeb`、`afa0280`、`5eefffa`            | `1a7bf2f` | `LoadingOverlay`、`FilterBarGroup` 命名；`PopoverContent` JSDoc 與 story                                     |
| 整合 | 完成 | `ee64ae4`                                  | —         | orchestrator：在地化守門測試略過註解（S4 的 JSDoc 範例 `aria-label="Quick actions"` 在 S1＋S4 會合後被抓）   |
| S5   | 完成 | 見本節下方 commit                          | —         | changeset、`MIGRATION.md`、`Accessibility.mdx`、`DESIGN.md`、`llms-full.txt` 重產                            |

S5 commit 記錄於 `fix/d-s5` 分支（`git log 0417b55..fix/d-s5`）。

## Baseline

各 slice 開工前於 base 跑過 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`keyboard-browser`、`style-browser`、`storybook`、`pnpm build`。多次執行在機器負載 35 到 90 時，第一批的驗收 property test（fast-check）出現 20 秒 timeout；第一批以 `9ec4096` 修正（降低 `numRuns`、60 秒 timeout、`interruptAfterTimeLimit`、限縮查詢），不是本 change 的回歸。

S5 開工前於 `0417b55`（工作樹乾淨）：

| 指令                                         | 結果                                                                   |
| -------------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm build`                                 | 通過；產生檔與提交版本相同（工作樹仍乾淨）                             |
| `pnpm test`（`unit`）                        | 125 檔、2012 通過                                                      |
| `pnpm vitest run --project keyboard-browser` | 12 檔、95 通過                                                         |
| `pnpm verify:treeshake`                      | **FAIL**：AC-30 `cjs-shared-state`（見「範圍外發現」1，S1 造成的回歸） |

## 收尾檢查（S5）

| 指令                                               | 結果                                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check` | 通過                                                                                                                            |
| `pnpm test`（`unit`）                              | 125 檔、2012 通過（含 `api-surface.test.ts`、`focus-source.test.ts`、`a11y-overrides.test.ts`、`i18n-literals.test.ts`）        |
| `pnpm build`                                       | 通過；`llms-full.txt` 依 `DESIGN.md` 兩列修改重產並提交；`llms.txt`、`api-report.txt` 與 `a19be69`、`54af28f`（0.25.0）逐字相同 |
| `pnpm verify:treeshake`                            | 除 AC-30 `cjs-shared-state` 外全過；AC-05 `bundle-isolation.txt` 210 個 export 與紀錄一致（檔案無差異）                         |
| `pnpm verify-changesets`                           | 通過（6 通過、3 個環境警告）                                                                                                    |
| `check-changes changes/`                           | 15 個 change，0 錯誤                                                                                                            |

S5 只改文件與產生檔，沒有動產品程式碼與 story；`keyboard-browser`、`style-browser`、`storybook` 未在 S5 重跑，以各 slice 與合併時的結果為準。

## 實作決策與與 Design／Plan 的偏離

1. **S1：`liveRole`／`toastRegionProps` 常數在 `Toast.tsx`、`AnimatedToast.tsx` 各寫一份。** `toast/index.ts` 是 `export *`，放進共用模組會被匯出並進 `api-report.txt`（違反 AC-60／I-9）。
2. **S1：story 的 toast 清理改用 meta `beforeEach` 回傳 `toast.dismissAll`**，而非 Design 3.9 的「play 結束時 `dismissAll`」：play 結束後 axe 才跑，若 play 內清掉，axe 看不到 toast。交驗證者確認。
3. **S1：在地化守門測試支援 `i18n-ignore`**（同行或上一行）；`className` 快照與 base 相同。
4. **S2：`CommandDialog` 對話框與 `TenantSwitcher` 面板的 `onKeyDown` 以 `eslint-disable`（jsx-a11y）附理由；** 焦點候選選擇器與 `Modal` 相同，排除 disabled 與 `tabindex=-1`。
5. **S3（orchestrator 已接受，交驗證者以真實 Chromium AX tree〔CDP〕確認）：隱藏的名稱 `span` 寫成 `<span hidden title={name} />`，不放文字。** 放文字會讓 6 個既有的 `getByText`／`getByLabelText` 測試多找到一個元素（違反 AC-39）；改以 accname step 2I（`title`）提供名稱。另新增內部 helper `label-text.ts`；`DatePicker` 以 `useLayoutEffect` 在開啟時讀 `<label>` 文字（SSR 下 `useLayoutEffect` 本來就不執行，開啟狀態只在 client 發生）。
6. **S4：`Popover` story 原本 3 個（Proposal 寫 4 個），全部補上命名，另加開啟狀態的 `Open` story。**
7. **整合 `ee64ae4`：在地化守門測試略過註解**，自測與突變檢查過。
8. **S5：`Accessibility.mdx` 鍵盤列的數字「91 keyboard specs」改為 95**（S5 開工前實測 `keyboard-browser` 12 檔、95 個；多出的是 S2 的 `CommandPalette`／`TenantSwitcher` 鍵盤測試）。新增 AC-63 的兩列；既有「Every built-in string localizes」一列的執行方式補上在地化守門測試與 `Alert`「Dismiss」暫時例外。
9. **S5：`MIGRATION.md` 在既有 `v0.25.x → v0.26.0` 標題下追加一個小節**（不重複標題），與第一批同版。
10. **S5：`DESIGN.md` 兩句寫在「Component inventory — what to reach for」表既有列內**（「Overlay panels」補 `PopoverContent` 命名與範例；「Inline callout」補 `Alert` live role 指引），控制長度使表格欄寬不變，diff 只有兩行。

## 收斂比對

| AC             | 狀態   | 說明                                                                                                                                                                                                                                 |
| -------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 到 AC-11 | 已實作 | S1（AC-03 removed）                                                                                                                                                                                                                  |
| AC-20 到 AC-29 | 已實作 | S2                                                                                                                                                                                                                                   |
| AC-30 到 AC-40 | 已實作 | S3（偏離 5 交驗證者確認）                                                                                                                                                                                                            |
| AC-50 到 AC-56 | 已實作 | S4；AC-55 的 `DESIGN.md` 部分由 S5 寫入「Overlay panels」列（`role="dialog"`、`aria-labelledby` 指向內容中的標題或 `aria-label`，附範例）                                                                                            |
| AC-60          | 已實作 | `api-report.txt` 與 `a19be69`、`54af28f` 逐字相同；`api-surface.test.ts` 通過                                                                                                                                                        |
| AC-61          | 已實作 | `pnpm build` 重產 `llms-full.txt`（差異只來自 `DESIGN.md` 兩列）並提交；`llms.txt`、`bundle-isolation.txt` 不變                                                                                                                      |
| AC-62          | 已實作 | `.changeset/a11y-remaining.md`（minor）列出 AC-62 每一項；`Alert` 關閉鈕註明不變、由另一個 change 記載；`pnpm verify-changesets` 通過                                                                                                |
| AC-63          | 已實作 | `Accessibility.mdx`「Enforced by CI」新增「狀態訊息為 `status`、警報為 `alert`，Toast 容器是常駐 live region」與「彈出層有 role、名稱與觸發鈕狀態」兩列，各寫執行方式；`MIGRATION.md` `v0.25.x → v0.26.0` 下的新小節內容同 changeset |
| AC-64          | 已實作 | `focus-source.test.ts` 通過，例外表未動；`focus-composite.style.test.tsx` 未改                                                                                                                                                       |
| AC-65          | 已實作 | `a11y-overrides.test.ts` 未改即通過（`EXPECTED` 未動）                                                                                                                                                                               |

沒有未實作項。

## 範圍外發現（交 orchestrator）

1. **`pnpm verify:treeshake`（CI `treeshake` job）在 `0417b55` 起 FAIL：AC-30 `cjs-shared-state`。** 探針 `smoke/treeshake/src/cjs-shared-state.cjs` 第 70 行以 `[role="alert"]` 找 `toast.success()` 的 toast；S1 之後成功 toast 是 `role="status"`，探針找不到而判為「兩個 store」。這是本 change 預期的 consumer 測試改變（MIGRATION「需要你處理」第一點），不是 store 問題。在本機把選擇器改為 `'[role="status"], [role="alert"]'` 後 gate 全部 PASS；**S5 未提交這個修改**（Proposal 規定 AC 未列明的既有斷言不改，且不在 S5 檔案範圍），由 orchestrator 決定要不要納入（建議納入，否則 CI 紅）。
2. 第一批 03-build 記錄的 `storybook` project 既有失敗（`DataTable`、`Table`、`WideTable`、`ScrollFade`）不在本 change 範圍。

## 未驗證項（交 Verify）

- 各 slice 留給驗證者的驗收測試（Design 第 8 節 I-1 到 I-9：fast-check、雙實例 id、`activeElement`、在地化守門突變）。
- 偏離 2（story `beforeEach` 清理）、偏離 5（`title` 命名的隱藏 span 在 Chromium AX tree 的實際名稱）。
- 人工驗證 R2（動態成功訊息的實際播報）、R3（巢狀 live region 播報）。

## 下一步

交 orchestrator：處理範圍外發現 1；README 狀態維持 `implementing`，由 orchestrator 推進到 Verify。

## 整合時的修正（orchestrator，2026-12-09）

- 「範圍外發現 1」已處理：`smoke/treeshake/src/cjs-shared-state.cjs` 改用 `[role="alert"], [role="status"]` 找 toast（`f5a3a57`），`pnpm verify:treeshake` 的 AC-30 恢復 PASS。S1 漏掉這個 repo 內的 consumer。
- i18n 守門測試略過註解（`ee64ae4`）：S4 的 Popover JSDoc 範例 `aria-label="Quick actions"` 在 S1＋S4 於 `feat/0.26` 會合時被誤報；附自我測試與突變確認。

## round-01 FIX 修正

- 分支 `fix/d-round01`，起點 `feat/0.26` `6d75f8f`（含 `verify/d` 合併與驗證者的驗收測試）。驗證者的測試沒有放寬，只把 F1 的兩條 `it.fails` 改成 `it`
- Baseline（起點）：lint、typecheck 綠；`pnpm test` 2 個既有失敗，與本輪無關：`api-surface.test.ts` snapshot（change B 新增 `AlertProps.headingLevel`、`ArkiteLocale.alert` 尚未 `-u`），以及 `live-region.acceptance.test.tsx` AC-04（驗證者標註「left to change B」：change B 已把 Alert 關閉鈕在地化成「關閉」）。收尾後仍是這 2 個，沒有新增失敗

| 項目        | commit    | 修正                                                                                                                                                                                                                                                                                                      | 回歸測試與突變                                                                                                                                                                                                                                                                                                                                                                         |
| ----------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1（AC-53） | `2148eeb` | `FilterBarGroup` 從 props 解構 `aria-label`／`aria-labelledby`，寫成 `aria-label={ariaLabel ?? (isText ? label : undefined)}`、`aria-labelledby={ariaLabelledBy ?? (!isText && !consumerNamed ? labelId : undefined)}`。非 nullish 的 consumer 值照舊優先（與 Design 的優先序相同），`undefined` 視為沒給 | 驗證者的兩條 `it.fails` 改成 `it`，通過。修正前兩條都失敗（驗證者已重現）                                                                                                                                                                                                                                                                                                              |
| F2（AC-11） | `c924c3d` | `stripComments` 改為逐字元掃描，追蹤 `'…'`、`"…"`、`` `…` ``（含跳脫與 `${…}` 巢狀），字串裡的 `/*`、`//` 不會開始註解；保留換行與行號。`'`／`"` 字串最遲在行尾結束，JSX 文字裡的單引號（`Don't`）只影響同一行。整行 `//` 才清空的既有規則不變                                                            | 新增 scanner 自我測試兩條：`'image/*'` 之後的字面值、URL 字串、`*/*`、template 內的 `/*`、真正的 `/* … */`；JSX 單引號後的註解仍會略過。突變：換回舊的正規式，新自我測試失敗。重現：在 `ImageUpload.tsx` `data-testid="image-upload-input"` 下加 `title="Upload image"`、在 `FileUpload.tsx` `handleRemove` 前加 `<button aria-label="Remove file" />`，守門測試失敗並列出兩者；已還原 |
| 觀察 1      | `bcd5a21` | `DatePicker` 的 popup 命名 effect 改用既有的 `useIsomorphicLayoutEffect`（`admin-layout/use-layout-metrics.ts`，`PageHeader` 已有跨模組 import 的先例）。D 的其他元件沒有直接呼叫 `useLayoutEffect`                                                                                                       | 新增 `src/components/date-picker/ssr.test.tsx`（`@vitest-environment node`），對 D 的 12 個情境 `renderToString` 並斷言沒有 `console.error`。突變：改回 `useLayoutEffect`，DatePicker 兩條失敗                                                                                                                                                                                         |
| 觀察 2      | `bf2d4bf` | `Alert` 解構 `role`，寫成 `role={role ?? liveRole[resolvedVariant]}`；非 nullish 的 consumer role 照舊優先                                                                                                                                                                                                | `Alert.test.tsx` 新增 `role={undefined}` 保留 `status`／`alert`。突變：改回原本寫法，該測試失敗                                                                                                                                                                                                                                                                                        |

收尾檢查：`pnpm lint`、`pnpm typecheck` 綠；`pnpm test` 2231 passed、2 failed（即上述 2 個既有失敗）；`keyboard-browser` 132 passed；`style-browser` 711 passed；`storybook`（D 的 10 個 story 檔）50 passed；`pnpm verify:treeshake` PASS（`DatePicker` 新增對 `use-layout-metrics.ts` 的 import 不影響 I-8 與體積上限）。

範圍外（交 orchestrator）：`Combobox.tsx:247`、`Table.tsx:456`、`admin-layout/nav-hint.tsx:267` 也直接呼叫 `useLayoutEffect`，SSR 可能印出同樣的警告。不屬於 D，本輪未動。
