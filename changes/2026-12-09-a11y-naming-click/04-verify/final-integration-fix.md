# 0.26.0 跨 change 最終整合驗證：FIX

verdict: FIX

- 被驗證 commit：`a625d41`（`feat/0.26` tip；任務開始時的 base 是 `93f9a16`，orchestrator 中途通知後以 fast-forward 併入 `b4fd317`、`a625d41`）＋本輪驗證者新增的兩個測試檔
- 分支：`verify/final`（不 push）
- 驗證者：獨立 agent，沒有實作也沒有驗證過四個 change 中的任何一個
- 範圍：A `2026-12-09-a11y-naming-click`、D `2026-12-09-a11y-remaining`、C `2026-12-09-layout-sticky-sidebar`、B `2026-12-09-api-extensions`、`2026-12-09-storybook-axe-baseline`，合併後的整合結果。各 change 自己的 AC 已在各自的 Gate B 驗過，本輪只補單一 change 驗證涵蓋不到的部分

## 結論

程式碼面沒有找到整合缺陷：A 的名稱在真實 Chromium（CDP）全部符合，四個 change 交疊的元件在真實輸入下行為正確，整合期間加入的守門機制都仍能抓到突變，兩輪 CI 形式的完整執行都通過。

**唯一的必修項是發版文件（F1）**：change D 的 changeset 與 `MIGRATION.md` D 小節寫「`Alert` 關閉鈕文字（Dismiss）不變，在地化由另一個 change 處理」。但同一版 0.26.0 的 change B 已經讓它跟著 locale 走（zh-TW 為「關閉」）。兩段文字會一起出現在同一版的 CHANGELOG 與遷移指南，彼此矛盾。改法只是改兩句話，修完不需要重跑測試，只需重跑 `format:check` 與 `verify-changesets`。

## F1（FIX，嚴重度：低，只影響文件）：`Alert` 關閉鈕文字在 0.26.0 文件中自相矛盾

| 位置                                                                    | 內容                                                                                                  |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `.changeset/a11y-remaining.md:7`                                        | 「The `Alert` dismiss button is unchanged ("Dismiss"); its localization comes in a separate change.」 |
| `MIGRATION.md:126`（D 小節第 1 列）                                     | 「關閉鈕文字（「Dismiss」）不變，在地化由另一個 change 處理」                                         |
| `.changeset/api-extensions.md:20`、`MIGRATION.md:282`、`:339`（B 小節） | `Alert` 關閉鈕改讀 `alert.dismiss`（「Dismiss」／「關閉」），不再跟 `toast.close` 覆寫                |

重現：

```sh
grep -n "separate change" .changeset/a11y-remaining.md          # 第 7 行命中
grep -n "在地化由另一個 change 處理" MIGRATION.md                  # 第 126 行命中
pnpm vitest run --project unit src/components/alert/Alert.test.tsx -t "follows the locale"
# 1 passed：zh-TW 下 Alert 關閉鈕名稱是「關閉」，不是文件說的「不變（Dismiss）」
```

「另一個 change」是內部用語，0.26.0 的讀者不會知道它就是同一版的 B 小節。zh-TW consumer 讀到 D 小節，會以為關閉鈕名稱沒變，以名稱 `Dismiss` 查按鈕的測試也就不會去改。

建議修法（交開發者）：D changeset 第 7 行最後一句改成指向同版的 B 說明（例：「The dismiss button now follows the locale through the new `alert.dismiss` key; see the API extensions entry.」）。`MIGRATION.md:126` 改成「關閉鈕文字改由 `alert.dismiss` 決定，見本版『公開 API 擴充』第 14 列」。其餘不動。

## 1. Chromium accessible name（change A，CDP `getAXName`）

測試：`src/components/modal/dialog-naming.chromium.keyboard.test.tsx`（27 條，`describe.skipIf(!realBrowser)`，在 `keyboard-browser` 執行）。所有值都是 Chromium AX tree 經 CDP 讀出（`Accessibility.getPartialAXTree`），不是 JavaScript accname。

| 元件／情境                                                                   | role                | name                                                                                                      | description               | AC                        |
| ---------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------- | ------------------------- |
| `Modal`／`Drawer`／`AnimatedModal`／`AnimatedDrawer`，`title`＋`description` | `dialog`            | 「編輯門市」                                                                                              | 「變更會立即生效」        | A AC-06 到 AC-09、AC-12   |
| 同四者，`title="標題"`＋`aria-label="設定"`                                  | `dialog`            | 「設定」                                                                                                  | —                         | A AC-06、AC-08            |
| 同四者，`aria-labelledby="ext"`＋`aria-describedby="hint"`＋`description`    | `dialog`            | 「外部標題」                                                                                              | 「提示 說明」（順序如此） | A AC-07、AC-09            |
| 同四者，`role="alertdialog"`＋`aria-label`＋只有 `description`               | `alertdialog`       | 「警示」                                                                                                  | 「只有說明」              | A AC-10、AC-12            |
| `ConfirmDialog`，ReactNode 標題＋`description`                               | `alertdialog`       | 「刪除 A？」；標題元素是 `H2`，heading 名稱相同                                                           | 「此動作無法復原」        | A AC-01 到 AC-03、B AC-62 |
| `ConfirmDialog`，沒有 `description`                                          | `alertdialog`       | 「確定？」                                                                                                | （空）                    | A AC-02                   |
| `DeleteConfirmDialog`（zh-TW，`itemName="此使用者"`）                        | `alertdialog`       | `zhTW.confirmDialog.deleteTitle('此使用者')`                                                              | `deleteDescription`       | A AC-03                   |
| `SheetSelect` `title`（ReactNode）：sheet／listbox                           | `dialog`／`listbox` | 「選擇 城市」／「選擇 城市」                                                                              | —                         | A AC-14                   |
| `SheetSelect` trigger `aria-labelledby`（有值「台北」）                      | `dialog`／`listbox` | 「城市」／「城市」（不是目前值）                                                                          | —                         | A AC-15                   |
| `SheetSelect` trigger `aria-label`                                           | `dialog`／`listbox` | 「城市」／「城市」                                                                                        | —                         | A AC-15                   |
| `SheetSelect` `placeholder="請選城市"`                                       | `dialog`／`listbox` | 「請選城市」                                                                                              | —                         | A AC-15                   |
| `SheetSelect` `placeholder=""`（zh-TW）                                      | `dialog`／`listbox` | `zhTW.sheetSelect.placeholder`（非空）                                                                    | —                         | A AC-15（round-02）       |
| `DataTable` 展開鈕（zh-TW）收合→展開                                         | `button`            | `zhTW.dataTable.expandRow` → `collapseRow`；`aria-expanded` false→true；`aria-controls` 指向含內容的 `TR` | —                         | A AC-24、AC-26            |
| `SidebarToggle`（`Sidebar id="main-nav"`）                                   | `button`            | 「Toggle sidebar」；`aria-controls="main-nav"`，目標 role `complementary`                                 | —                         | A AC-50、AC-51            |
| `AdminLayout` 收合時品牌鈕（有 `collapsedLogo`、`shortName`）                | `button`            | 「Expand menu」（不受 logo／shortName 影響）；zh-TW「展開選單」                                           | —                         | A AC-52                   |
| `CollapsibleSection`（`description`、`headingLevel={3}`）                    | `button`            | 「進階設定」（只有標題）；heading 名稱「進階設定」                                                        | 「通常不需要修改」        | A AC-55、B AC-43          |

C、D、B 已用 CDP 驗過的名稱，在整合 tip 上重跑：

| 來源                                                                                             | 命令                                                                                                   | 結果         |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------ |
| C `04-verify/cdp/accname-and-scrollbar.cdp.test.tsx`                                             | `pnpm vitest run --config changes/2026-12-09-layout-sticky-sidebar/04-verify/cdp/vitest.cdp.config.ts` | 1 檔 7 通過  |
| D `04-verify/ax/*.ax.test.tsx`                                                                   | `pnpm vitest run --config changes/2026-12-09-a11y-remaining/04-verify/ax/vitest.ax.config.ts`          | 2 檔 10 通過 |
| B（repo 內 `getAXName` 測試：combobox、date-picker、steps、tenant-switcher、`test-commands.ax`） | 包含在 `keyboard-browser` 的兩次完整執行中                                                             | 全部通過     |

## 2. 跨 change 互動（整合 tip，真實輸入）

測試：`src/components/integration-0.26.keyboard.test.tsx`（4 條；滑鼠與鍵盤用 Playwright，名稱用 CDP）。

| 情境                                                                                                                                                                                                                  | 涵蓋                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | 結果 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `DataTable` 放在 `AdminLayout` 內：`onRowClick`＋`expandOnRowClick`＋受控 `expandedRows`＋`stickyHeader="page"`＋`wrapperProps`（`tabIndex`／`role`／`aria-label`／`data-x`），列內按鈕開啟 `ConfirmDialog`（portal） | B AC-96：容器沒有 `tabindex`／`role`／`aria-label`、有 `data-x`、警告恰好一次。B AC-10：點儲存格文字時 `onRowClick(row, 0)` 一次、`onExpandChange` 一次。A AC-20／B AC-08：點列內按鈕兩者都不觸發。A AC-01＋B AC-62：portal 確認框在 CDP 下是 `alertdialog`「刪除 鴻海？」，說明正確，標題 `H2`。A AC-22：點 portal 內的確認鈕不觸發列。B AC-08：展開鈕恰好切換一次、不呼叫 `onRowClick`；展開後 CDP 名稱為「Collapse row」，`aria-controls` 指向含內容的列。B AC-10：列聚焦時按真實 Enter，兩者各一次。A AC-23：列內按鈕上按 Enter 不觸發列 | 通過 |
| `CollapsibleSection`：`keepMounted`＋`defaultOpen={false}`＋`headingLevel={2}`＋`description`＋`rightSlot`                                                                                                            | 收合時 `aria-controls` 仍指向隱藏的內容（A AC-55＋B AC-40）；CDP 名稱只有標題，description 正確；真實 Tab 跳過隱藏內容裡的 input；真實點說明文字會展開（D16）；輸入的值在收合後再展開仍保留                                                                                                                                                                                                                                                                                                                                                  | 通過 |
| `AdminLayout`（zh-TW）：受控 `sidebarCollapsed`＋`sidebarHeader` 函式（收合時不渲染）內放 `TenantSwitcher aria-label="切換租戶"`＋`ToastContainer`                                                                    | B AC-92：CDP 下 trigger 名稱「切換租戶 Acme」。D：trigger 沒有 `aria-haspopup`；toast 之前 live region 已存在（`aria-live="polite"`、沒有 `role`）。A AC-54＋C AC-10：在 toggle 上按真實 Enter → `onSidebarCollapsedChange(true)`，焦點移到「展開選單」；`sidebarHeader` 依狀態換掉內容。D：`toast.success`／`toast.error` 分別出現在同一個 live region 內的 `status`／`alert`，焦點不被搶走，關閉鈕是「關閉」。再按 Enter → 焦點回到 toggle                                                                                                 | 通過 |
| `DateRangePicker variant="calendar"`、`id="period"`＋`<label for>`                                                                                                                                                    | B AC-90：CDP 下 trigger 名稱「統計期間 2026-12-01 ~ 2026-12-09」。D：彈出層是 `dialog`，名稱「Select date range」，不是目前值（沒有踩到 B spike 發現的 Chromium 陷阱）                                                                                                                                                                                                                                                                                                                                                                       | 通過 |

`ConfirmDialog` 沒有 `keepMounted`：`ConfirmDialogProps` 不轉傳 `Modal` 的 props。B 的 D6／AC-44 只把 `keepMounted` 加到對話框家族四個元件，這符合規格，不是缺口。

## 3. 整合期間加入的守門機制：突變檢查

每項突變都是暫時修改，做完以 `git checkout` 還原。

| ID  | 守門                                                                  | 突變                                                       | 結果                                                                                                                     |
| --- | --------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| G1  | i18n 字面值守門（`ee64ae4`、`c924c3d`）                               | `Toast.tsx` 關閉鈕 `{locale.toast.close}` → 字面值 `Close` | 被抓到：「no component hard-codes…」失敗                                                                                 |
| G2  | 同上，過期例外                                                        | `ALLOWED` 加一筆已不存在的 `Alert.tsx`／`Dismiss`          | 被抓到：「every allowed literal is still there」失敗                                                                     |
| G3  | A structure test 的 `ALLOWED_DELTAS`（過期檢查）                      | `ConfirmDialog` 標題改回 `h3`                              | 被抓到：3 筆 stale `ALLOWED_DELTAS`                                                                                      |
| G4  | 同上，delta 以外的部分仍受守                                          | `CollapsibleSection` 根元素 `rounded-lg` → `rounded-xl`    | 被抓到：shape 與 0.25.0 不同                                                                                             |
| G5  | interaction-baseline `STRUCTURAL_DELTAS`（`67af0e9`）                 | `Steps` complete 圓點 `bg-primary` → `bg-secondary`        | 被抓到：`steps`（light）、`steps`（dark）2 個失敗。改名或丟棄的元素以外，computed style 仍逐一比對                       |
| G6  | treeshake probe（`f5a3a57`）                                          | probe 的選擇器改回只找 `[role="alert"]`                    | 被抓到：AC-30「container is empty… two stores」，gate FAIL。表示 probe 仍以文字比對 toast，選擇器放寬沒有掩蓋 store 分裂 |
| G7  | `.storybook/preview.ts` `a11y.test: 'error'`（`b4fd317`）的守門 regex | 改成 `'todo'`                                              | 被抓到：`a11y-overrides.test.ts`「does not disable any axe rule globally」失敗                                           |
| G8  | `'error'` 實際讓 axe violation 使 story 失敗（`b4fd317`）             | 移除 `Modal` 關閉鈕的 `sr-only` 文字                       | 被抓到：`Modal.stories.tsx` 失敗（`button-name`）                                                                        |
| G9  | 本輪 CDP 名稱測試                                                     | `Modal` 不再以 `titleId` 輸出 `aria-labelledby`            | 1 個失敗（Modal named by title）                                                                                         |
| G10 | 同上                                                                  | `ConfirmDialog` 不傳 `role="alertdialog"`                  | 4 個失敗                                                                                                                 |
| G11 | 同上                                                                  | `SheetSelect` `placeholder \|\| locale` → `??`             | 1 個失敗（空 placeholder）                                                                                               |
| G12 | 同上＋整合測試                                                        | `CollapsibleSection` 移除 `aria-describedby`               | 2 個失敗                                                                                                                 |
| G13 | 同上＋整合測試                                                        | `AdminLayout` 品牌鈕移除 `aria-label`                      | 2 個失敗                                                                                                                 |
| G14 | 整合測試                                                              | `DataTable` 列點擊移除 `isInteractiveTarget` 判斷          | 1 個失敗（DataTable 整合情境）                                                                                           |

`vitest.config.ts` 的審查結果：

- `keyboard-browser` 改成 `fileParallelism: false`、`optimizeDeps.force`（`8197e11`）：只改執行方式，不減少測試。
- `style-browser` 拆成兩個 instance（scrollbars）：`vitest list --project 'style-browser*'` 列出 26 個 `*.style.test.tsx`，與 repo 內的檔案數相同，2 個 `scrollbar` 檔都在。完整執行時 `keyboard-browser`＋`style-browser` 共 52 檔（26＋26，含本輪 2 檔）。沒有檔案被排除。

## 4. 發版準備

| 項目                             | 結果                                                                                                                                                                                                                                   |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| changeset 合併                   | `pnpm changeset status --verbose`：4 個 changeset 全是 `minor` → `@arkite-ui/core 0.26.0`，沒有 major／patch。`--since=origin/main` 結果相同                                                                                           |
| `pnpm verify-changesets`         | Passed 6、Warned 3、Failed 0（`.npmrc` 不存在、4 個待處理 changeset、版本等於最新 tag：都是發版前的正常狀態）                                                                                                                          |
| `MIGRATION.md` v0.25.x → v0.26.0 | A／D／C／B 四個小節。`CollapsibleSection` 命名一致：A 第 10 列只講 `aria-controls`，B 第 12 列講名稱只剩標題，沒有衝突。`ConfirmDialog` 一致：A 第 1 列 `alertdialog`，B 第 13 列 `h2`。**`Alert` 關閉鈕有矛盾，見 F1**                |
| `DESIGN.md`                      | 「Card interactive」0 處；`keepMounted`、`headingLevel` 的 API conventions、`sidebarHeader`、Clickable containers 都在。`a625d41` 的跳脫 `classic\|rail` 正確，`llms-full.txt` 已同步                                                  |
| 生成檔                           | 在 `a625d41` 上 `pnpm build`（經 `verify:treeshake`）之後 `git status` 只有本輪的兩個測試檔，代表 `llms.txt`、`llms-full.txt`、`bundle-isolation.txt` 與重新產生的結果一致；`src/api-surface.test.ts` 12 通過（`api-report.txt` 一致） |
| check-changes                    | 五個 change 各自 0 錯誤                                                                                                                                                                                                                |

## 5. CI 形式執行

每輪先 `rm -rf node_modules/.vite`，再跑 `pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm vitest run --project keyboard-browser --project style-browser`（`a625d41`＋本輪測試）：

| 輪次 | typecheck | lint | format | `pnpm test`（unit）                                                                | keyboard＋style-browser | 耗時 |
| ---- | --------- | ---- | ------ | ---------------------------------------------------------------------------------- | ----------------------- | ---- |
| 1    | 通過      | 通過 | 通過   | 152 檔通過、11 檔略過（jsdom 下 `skipIf` 的 Chromium 專用檔），2522 通過／121 略過 | 52 檔、1050 通過        | 112s |
| 2    | 通過      | 通過 | 通過   | 同上，2522 通過／121 略過                                                          | 52 檔、1050 通過        | 98s  |

其他 CI job（本機可執行者）：

| Job                  | 命令                                                                                                   | 結果                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| storybook（CI 不跑） | `pnpm vitest run --project storybook`（`93f9a16` 與 `a625d41` 各一次）                                 | 90 檔、451 通過，兩次都是 0 失敗（B AC-86）                                        |
| treeshake            | `pnpm verify:treeshake`（`93f9a16` 與 `a625d41` 各一次）                                               | PASS；大小見下表                                                                   |
| size                 | `pnpm run size`                                                                                        | tailwind-preset 979 B／10 kB、tokens 1.29 kB／5 kB、theme 4.35 kB／10 kB（brotli） |
| types:mixed-major    | `./scripts/verify-types-mixed-major.sh`                                                                | 兩個 React major 都通過                                                            |
| smoke:next           | `pnpm run smoke:next`                                                                                  | PASS（RSC tokens、modal、toast zh-TW、無 hydration 錯誤）                          |
| audit                | `pnpm audit --prod`                                                                                    | No known vulnerabilities                                                           |
| changeset:check      | `pnpm changeset status --since=origin/main`                                                            | minor                                                                              |
| build                | `pnpm build`                                                                                           | 通過，生成檔沒有差異                                                               |
| frontend-compliance  | 本機 `arkite-frontend/scripts/check-compliance.sh`（本機 checkout 的版本，**不是** CI 釘的 `a3783f6`） | 33 通過／2 警告／0 未通過                                                          |

Treeshake 大小（gzip bytes）：

| scenario             | 大小       | 上限       | 比例      |
| -------------------- | ---------- | ---------- | --------- |
| button-only（AC-02） | 10,908     | 15,000     | 72.7%     |
| lazy-route（AC-03）  | 11,636     | 16,000     | 72.7%     |
| **full（AC-06）**    | **75,619** | **77,000** | **98.2%** |
| motion（AC-07）      | 13,950     | 16,600     | 84.0%     |

## 觀察（不擋 SHIP，沒有可執行的失敗證據）

1. **full bundle 只剩 1,381 B 餘裕（98.2%）**：0.26.0 從 C 之前的 69,830 B 漲到 75,619 B。下一個加 code 的 change 很可能撞到上限，建議在 0.27 規劃時先處理上限或瘦身。
2. **`DateRangePicker` calendar 彈出層的名稱固定是「Select date range」**，即使 trigger 有欄位標籤（「統計期間」）。`DatePicker` 的彈出層會帶欄位標籤（「Due date December 2026」）。這是 D 的設計（D AC、`MIGRATION.md` D 第 8 列），不是缺陷，但兩者不一致，可列入下一批。
3. **D、A 的 changeset 開頭寫「No export, prop, type or locale key changes」**，在合併的 0.26.0 CHANGELOG 中與 B「New locale keys」並列。每段都限定在自己那批修正上，讀者能理解；修 F1 時可順便改成「These fixes add no …」。
4. **A changeset 第 16 行寫「`CollapsibleSection` … `aria-controls` while the section is open」**。B 的 `keepMounted` 會讓它一直存在。沒有 `keepMounted` 時這句仍然正確，而 B changeset 第 15 行有寫 keepMounted，不算矛盾。
5. **`smoke:next` 會改到 `smoke/next/pnpm-lock.yaml`**（補上 `@types/react` optional peer）。原因是 lockfile 停在 `9eacbad` 之前的狀態，0.25.0 就是如此，與本版無關；CI 用 `pnpm --dir smoke/next install` 不受影響。本輪已還原該檔。
6. i18n 守門的 `stripComments` 若遇到 JSX 文字裡落單的反引號，引號追蹤可能錯位。錯位的結果大多是多報（不會漏報）；只有極少見的組合（落單反引號之後，模板字串裡含 `/*`）才可能少掃一段。沒有找到實際案例。

## 未驗證範圍

- 螢幕閱讀器實聽（VoiceOver／NVDA）、Safari、Firefox：只驗了 Chromium。
- 本機無法執行的 CI job：`typecheck:react19`、`test:react19`、`keyboard:browser:react19`（會改寫 `package.json` 並以 `--no-frozen-lockfile` 安裝 React 19，本輪不在工作樹做這種改動；`types:mixed-major` 與 smoke:next 的 React 19.2 已覆蓋型別與 RSC 部分）；`frontend-compliance` 釘的 SHA 版本（需要 `CI_JOB_TOKEN`，本輪用本機 checkout 代替）；`publish:*`（發版 job）。
- 自架 runner 的速度與負載（CI 上慢約 8 倍）：本機兩輪都綠，不代表 CI runner 上不會逾時。

## 本輪新增的檔案

- `src/components/modal/dialog-naming.chromium.keyboard.test.tsx`：A 的 Chromium 名稱，27 條
- `src/components/integration-0.26.keyboard.test.tsx`：跨 change 互動，4 條
- 本檔

`ac-status.json`（A）沒有更動：本輪沒有推翻或新增任何單一 AC 的結論，A 的 47 條仍是 round-02 的 PASS。F1 屬於發版文件，不對應 A 的 AC。

## 裁決

**FIX**：只有 F1 一項（D 的 changeset 第 7 行與 `MIGRATION.md:126` 改兩句話）。修完後重跑 `pnpm format:check`、`pnpm verify-changesets`，以及上述兩個 `grep`（預期都不命中），即可 SHIP。程式碼、測試、生成檔與 CI 形式執行都沒有阻擋事項。
