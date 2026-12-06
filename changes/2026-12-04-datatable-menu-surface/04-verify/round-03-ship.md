# 04 Verify round 03：DataTable 欄位選單背景透明（已出貨程式碼補驗）

verdict: SHIP

based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build、round 01 或 round 02。
- 日期：2026-12-06
- 範圍：對已隨 0.24.0 發佈的程式碼重新做 Gate B。round 01（`c871b9a`）是 FIX（F-1：掃描測試被打進 npm tarball）；round 02 由 orchestrator 局部重驗 F-1 後判 SHIP，但那一輪不是獨立驗證者做的。本輪另寫驗收規格，不沿用前兩輪的驗收檔。
- 沒有修改 `src/`、既有測試或任何 AC；突變與探針都在跑完後還原或刪除，結束時 `git diff -- src` 為空。

## 被驗證的版本

| 項目     | 值                                                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Commit   | `14739b2`（`main`，`chore: release v0.24.0`）                                                                                                                             |
| 實作     | `3429bc9`（`fix(data-table): give the column menus an opaque surface`）、`7ffb4a7`（掃描測試移到 `src/theme/`）                                                           |
| 之後變動 | `c871b9a..14739b2` 間 `DataTable.tsx` 只有 interaction-signals 改的 `SelectionCheckbox` 與每頁筆數 `<select>` 的 focus class；兩個選單容器的 class 與 round 01 驗證時相同 |
| 本機環境 | macOS arm64、Playwright Chromium（vitest `style-browser`）、vitest 4.1.2                                                                                                  |

## 1. 逐條 AC

瀏覽器規格：`04-verify/acceptance/r03-datatable-menu.style.test.tsx`，由 `r03-run.sh` 暫時複製到 `src/__verify_r03__/` 執行。

```
$ bash changes/2026-12-04-datatable-menu-surface/04-verify/acceptance/r03-run.sh
      Tests  21 passed (21)
```

| AC    | 結果 | 證據                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | 5 個 preset × light/dark = 10 例。以 `user.click` 打開欄位顯示選單，容器 computed `background-color` alpha = 1，RGB 等於同一主題下 `hsl(var(--card))` 由瀏覽器解出的顏色；文字色等於 `--card-foreground`；文字對底色對比 ≥ 4.5；在選單範圍內取 6×6 格點做 `elementFromPoint`，視窗內的點都命中選單本身或它的子孫（選單蓋在表格上）。不得改變：點「City」後該欄從表頭消失。                                                                                                                                                                                                                                                                |
| AC-02 | PASS | 同樣 10 例，打開 Role 欄的篩選選單，斷言同 AC-01。不得改變：勾選「Admin」後 12 列只剩 4 列。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| AC-03 | PASS | 實作者的 `src/theme/color-utilities.test.ts` 在 unit 全套內通過。另以 `r03-scan-probe.sh` 在 `src/__verify_r03_probe__/probe.tsx` 放 27 個主題沒有定義的色彩 utility（`qq01`–`qq27`），跑同一支掃描：JSX 字串、`cn()` 條件式、三元、模板字串靜態片段；`hover:`／`dark:`／`focus-visible:`／`data-[state=open]:`／`[&>svg]:`／`group-hover/row:`；前置 `!`；`/40` 透明度；`bg`／`text`／`border`／`border-t`／`border-x`／`border-s`／`border-e`／`ring`／`ring-offset`／`outline`／`divide`／`from`／`to`／`shadow`／`caret`／`fill`／`stroke` 共 22 個都被列出、測試轉紅。抓不到的 5 種寫法見觀察 O-1；目前 `src` 沒有使用其中任何一種。 |
| AC-04 | PASS | `@theme` 的 `--color-*` 清單：`8de6c96` 與 `14739b2` 各 46 個，`diff` 沒有差異，沒有 `popover`。兩個選單的 className 與 `8de6c96` 相比只有 `bg-popover` 換成 `bg-card text-card-foreground`，其餘（`absolute top-full right-0`／`left-0 z-20 mt-1 min-w-[10rem] rounded-md border p-1 shadow-md`）逐字相同。computed：`position: absolute`、`z-index: 20`、`min-width: 160px`、邊線 1px、有陰影、有圓角（r03 規格「AC-04」）。`git diff 8de6c96 14739b2 -- api-report.txt` 沒有輸出。                                                                                                                                                     |

## 2. 突變

`acceptance/r03-mutate.sh <worktree>`：把兩個選單的 class 一起換掉、跑 r03 規格、`git checkout` 還原。

| #   | 突變                                      | 結果                                                                                                                                           |
| --- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | 換回 `bg-popover`（修正前）               | 20 failed（AC-01、AC-02 各 10）；`color-utilities.test.ts` 也轉紅，列出 `"bg-popover (components/data-table/DataTable.tsx)"`（本輪另外手動跑） |
| M2  | 換成 `bg-background text-card-foreground` | 14 failed（AC-01、AC-02 各 7）。另外 3 個 preset 的 `--card` 與 `--background` 是同一色，任何量測都分不出來                                    |
| M3  | 換成 `bg-card/95`（半透明）               | 20 failed                                                                                                                                      |
| M4  | 拿掉 `text-card-foreground`               | 10 failed（AC-02）。欄位顯示選單繼承的文字色本來就等於 `card-foreground`，拿掉也看不出差別                                                     |

還原後 `git diff --numstat -- src` 為 0 行。

## 3. 對抗審查

- **深色模式與其他 preset**：AC-01／AC-02 在全部 10 個 preset × mode 組合下成立。round 01 的 O-3（實作者測試只跑 default light，那裡 `card` 等於 `background`）由本輪的 dark 案例補上，M2 證明分得出來。
- **同類 bug（變數未定義導致透明）**：`index.css` 裡 44 個 `--color-X: hsl(var(--Y))` 的 `--Y` 在 `:root` 與 `.dark` 都有定義，沒有「utility 編得出來但變數不存在」的情況。
- **選單的堆疊順序**：格點 hit-test 證明兩個選單都蓋在表頭與表格列上面（`z-20`）。
- **測試本身的問題（已修正，不是產品問題）**：第一版格點有 12 點落在測試 iframe 的視窗外（`elementFromPoint` 回 null），篩選選單才會失敗。改成略過視窗外的點，並要求至少 20 點在視窗內。

## 4. 既有測試回歸（於 `14739b2`）

| 指令                                                                      | 結果                                                                                 |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `pnpm exec vitest run --project unit`                                     | 104 files、1559 tests 全部通過（含 `DataTable.test.tsx`、`color-utilities.test.ts`） |
| `pnpm exec vitest run --project keyboard-browser --project style-browser` | 23 files、600 tests 全部通過（含 `DataTable.style.test.tsx`、`.keyboard.test.tsx`）  |
| `pnpm build`                                                              | 成功；生成檔沒有差異                                                                 |
| `npm pack --dry-run`                                                      | tarball 不含 storybook／測試相關路徑（round 01 F-1 維持已解）                        |

## 5. 觀察（不擋 SHIP）

- **O-1 掃描的假陰性（與 round 01 第 3 節一致，本輪以獨立探針重現）**：`r03-scan-probe.sh` 的輸出 `qq21 MISSED`（`bg-qq21!`，後置 `!`）、`qq23 MISSED`（`inset-ring-`）、`qq24 MISSED`（`/[0.5]` 任意值透明度）、`qq25 MISSED`（`drop-shadow-`）、`qq27 MISSED`（`inset-shadow-`）。`grep` `src` 內非測試檔：這五種寫法都沒有出現，所以目前沒有漏掉的實際案例。AC-03 沒有標 `[property]`，判定為觀察。要補強的話：比對前先去掉後置 `!`，透明度修飾接受 `[…]`／`(…)`，前綴加上 `inset-ring`、`inset-shadow`、`drop-shadow`。
- **O-2**：篩選選單是 `overflow-auto` 表格捲動容器內的 `absolute` 元素。表格很矮或很窄時，選單可能被捲動容器裁掉，或需要捲動才看得到。修正前後相同，不在 AC 範圍，本輪沒有量。

## 6. 未驗證

- 只跑了 Chromium。
- 沒有人工目視；證據是 computed style 加 hit-test。
