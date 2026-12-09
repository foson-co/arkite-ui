# 04 Verify round-02：SHIP

verdict: SHIP

- 被驗證 commit：`9875023`（分支 `fix/a11y-naming-click`，base `54af28f`／0.25.0）＋本輪驗證者新增的測試
- 驗證者：獨立 agent（沒有參與實作，也沒有寫 round-01 的修正）
- 範圍：round-01 的 F1（AC-62）、觀察 1（`Accessibility.mdx` spec 數）、觀察 2（`Sidebar id=""`）、觀察 3（`SheetSelect placeholder=""`）的修正，以及全套回歸

## 結論

47 條 AC 全部 PASS。F1 已修；觀察 1–3 的修正正確，且本輪自寫測試與開發者新增的測試都能抓到「`||` 改回 `??`」的突變。既有測試沒有回歸，`pnpm build` 不改動任何受版控的產物。

## 逐項

| 項目                                   | 結果         | 證據                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| F1／AC-62                              | **PASS**     | `grep -n -i "workaround\|stopPropagation\|capture" .changeset/a11y-naming-click.md` 命中第 7 行（#21 ref callback）與第 11 行（#22：「Workarounds that intercepted inner clicks in the capture phase, or called `stopPropagation` only to keep `onRowClick` from firing, can be removed.」）；`pnpm verify-changesets`：Passed 6、Warned 3（環境警告，同 round-01）、Failed 0。`MIGRATION.md:117` 已有對應中文句（AC-63 一致） |
| 觀察 1                                 | 已修         | `Accessibility.mdx` 改為「91 keyboard specs」；`pnpm vitest run --project keyboard-browser` = 11 檔 91 通過，數字相符                                                                                                                                                                                                                                                                                                          |
| 觀察 2（`Sidebar id=""`）              | 已修         | `Sidebar.tsx:72` `id \|\| generatedId`。見下方突變 R1                                                                                                                                                                                                                                                                                                                                                                          |
| 觀察 3（`SheetSelect placeholder=""`） | 已修         | `SheetSelect.tsx:131` `placeholder \|\| locale.sheetSelect.placeholder`。見下方突變 R2                                                                                                                                                                                                                                                                                                                                         |
| AC-01～AC-61、AC-63、AC-64             | PASS（維持） | round-01 證據；本輪全套重跑無回歸                                                                                                                                                                                                                                                                                                                                                                                              |

## 驗證者本輪新增的測試

開發者新增的兩條回歸測試（`Sidebar.test.tsx`、`SheetSelect.test.tsx`）只測單一情境；本輪另寫更嚴格的版本：

| 檔案                                                         | 測試                                                                                         | 比開發者測試多涵蓋                                                                                              |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `src/components/sidebar/expand-controls.acceptance.test.tsx` | 「AC-50: id="" falls back to a generated, unique id that aria-controls points at」           | 兩個 `id=""` 的 Sidebar 各自得到不同、非空 id；`getElementById(aria-controls)` 指回正確的 aside；收合後 id 不變 |
| `src/components/modal/dialog-naming.test.tsx`                | 「AC-15 (round-02): empty placeholder and empty aria-label -> en／zh-TW locale placeholder」 | `placeholder=""` 加上 consumer `aria-label=""` 一起落空；en 與 zh-TW 兩種 locale；dialog 上沒有 `aria-label=""` |

## 突變

| ID  | 突變（暫時、已還原）                                                     | 結果                                                                                                                         |
| --- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| R1  | `Sidebar.tsx`：`id \|\| generatedId` → `id ?? generatedId`               | 2 個失敗：開發者的 `Sidebar.test.tsx`「falls back to a generated id…」、本輪的 AC-50 (round-02)                              |
| R2  | `SheetSelect.tsx`：`placeholder \|\| locale…` → `placeholder ?? locale…` | 3 個失敗：開發者的 `SheetSelect.test.tsx`「names the sheet and listbox from the locale…」、本輪的 AC-15 (round-02) en／zh-TW |

還原後 `git status` 只剩本輪兩個測試檔的修改。

## 程式碼審查（`git show 9875023`）

- 兩處 `??` → `||` 只影響空字串，`undefined` 行為不變；`id` 已從 `...props` 解構出來，不會被 spread 蓋掉。沒有發現正確性問題。
- 觀察（不擋 SHIP）：`SheetSelect.tsx:169` 觸發鈕的可見文字仍是 `placeholder ?? locale…`，`placeholder=""` 時觸發鈕沒有可見文字，而底部面板的名稱是 locale 預設值，兩者不一致。這是 0.25.0 既有行為，不屬任何 AC。
- 觀察（不擋 SHIP）：只有空白的 `placeholder=" "`／`id=" "` 仍會穿過 `||`。屬於 consumer 輸入，極少見。

## 執行的命令（`9875023`＋本輪測試）

| 命令                                                                           | 結果                                                     |
| ------------------------------------------------------------------------------ | -------------------------------------------------------- |
| `pnpm typecheck`                                                               | 通過                                                     |
| `pnpm lint`                                                                    | 通過                                                     |
| `pnpm test`（`unit`）                                                          | 122 檔、1957 通過（round-01 1952＋開發者 2＋驗證者 3）   |
| `pnpm vitest run --project keyboard-browser --project style-browser`           | 29 檔、778 通過                                          |
| `pnpm vitest run --project keyboard-browser`                                   | 11 檔、91 通過                                           |
| `pnpm vitest run --project storybook src/stories/form/SheetSelect.stories.tsx` | 1 檔、7 通過                                             |
| `pnpm build`                                                                   | 通過；之後 `git status` 除本輪測試檔外無變動（產物未變） |
| `pnpm verify-changesets`                                                       | 通過（Passed 6、Warned 3、Failed 0）                     |
| `npx prettier --check`（本輪修改的測試檔）                                     | 通過                                                     |

## 未驗證範圍

- 同 round-01：螢幕閱讀器實聽、Safari／Firefox。
- 本輪沒有重跑全部 storybook project（round-01 已比對 7 個既知失敗；本輪改動不碰 story）。

## 裁決

**SHIP**，可進閘門 B。

## 附錄：property 測試穩定性（測試強化，不改變裁決）

協調者回報：機器負載約 50–90 時，`pnpm test` 有 5 個失敗。其中 AC-04、AC-20、兩個 AC-11 的 property 測試超過 20 秒逾時。另一個是連帶失敗：AC-20 的 property 測試逾時後，非同步的 fast-check 還在跑，留下的 DOM 讓下一條「AC-20: label wrapping a checkbox」的全域 `getAllByText('pick')[1]` 抓錯元素。

修正（只改驗證者測試，AC 與 property 的內容都不變）：

| 測試                                         | numRuns（前 → 後） | 負載約 50–65 時的耗時（前 → 後） | per-test timeout |
| -------------------------------------------- | ------------------ | -------------------------------- | ---------------- |
| AC-04 `[property]`（dialog-naming）          | 120 → 40           | 8.5s → 0.4–0.8s                  | 60s              |
| AC-11 `[property]` × 4 元件（dialog-naming） | 150 → 40           | 10–17s → 0.3–2.2s                | 60s              |
| AC-20 `[property]`（DataTable.acceptance）   | 60 → 25            | 13.1s → 0.95–1.9s                | 60s              |
| AC-27 `[property]`（interactive-target）     | 500（不變）        | 0.06–0.36s                       | 預設             |

- fast-check 加上 `interruptAfterTimeLimit: 40_000` 與 `markInterruptAsFailure: true`，在 60 秒的 vitest timeout 之前先停下並判為失敗，不會在逾時後繼續渲染。每次 run 仍在 `finally` 呼叫 `cleanup()`。
- `DataTable.acceptance.test.tsx` 的查詢改成限定在 `table()` 渲染出來的 container 與該列之內，不再用全域的 `getAllByText`／`getAllByRole` 加索引。
- numRuns 調低後，各維度的覆蓋仍足夠：AC-11 只有「僅有說明」這個組合會觸發懸空參照，抽中機率每次 1/8，40 次抽中至少一次的機率約 99.5%。另外 AC-12 有逐元件的例舉測試抓同一個缺陷。
- 重跑突變（只跑驗證者新增的測試）：M1（拿掉 `container.contains`）、M3（拿掉 `label`）、M6、M7、M8、M18 全部仍被抓到。M1 由 AC-27 property 抓到，M3、M18 由 AC-20 property 抓到，M6、M7 由 AC-11 property 抓到，M8 由 AC-04 property 抓到。
- `pnpm test` 在負載約 47–49 下連跑兩次，都是 122 檔、1957 通過。
- 註：機器在負載 < 40 時無法量測（其他 agent 持續在跑測試），上表的耗時是在負載 50–65 下量的。
