# 04 Verify round-02：互動訊號

verdict: FIX

- 被驗證 commit：`ff703aa`（分支 `feat/interaction-signals`，本機、未 push）；基底 `origin/main`＝`59db6bf`；前一輪 `7eb9f53`（`round-01-fix.md`）
- 驗證者：獨立對抗驗證者（未參與實作）。範圍是閘門 B 核准的修正：F-1（`8f58798`）、O-2（`d9d9d72`）、O-3（`03048ce`）、文件（`d767231`）、build record（`ff703aa`）。不是整輪重驗
- 日期：2026-12-05；瀏覽器只有 Playwright 1.58.2 的 Chromium 145
- 新增腳本：`acceptance/r02-mutate.py`、`r02-navbar.mjs`、`r02-frames.mjs`、`r02-hover-override.mjs`；結果 `acceptance/results/r02-*`
- 閘門 B 對照頁：`04-verify/evidence-r02/index.html`（見「視覺證據」）

## 結論

F-1、O-2、O-3 都修好了，常駐測試也守得住：每個修正單獨還原後都有測試失敗。AC-33 重跑 PASS，閘門全過。

**FIX 1 項（F-2）**：這輪新增的文件建議「品牌色只能放在 `--color-primary` 時，同時在 `:root` 覆寫 `--color-primary-hover`」。實測發現，覆寫值與元件庫的預設加深式算出同一個顏色時，這個覆寫無效。這也是 AC-16 字面上的一個反例。機制在 `7eb9f53` 就已如此（round-01 只測了 `rgb(200, 30, 30)`，沒抓到），是這輪審文件時才發現的。

## F-1：AC-05 守門（`8f58798`）

CI 跑法 `pnpm -s vitest run --project keyboard-browser --project style-browser`，突變工具 `acceptance/r02-mutate.py`（每次都以 `git checkout --` 還原；結束時 `git status -- src` 為空）：

| ID    | 突變（錯誤欄位聚焦時邊線改回 `primary`）                | 擋下的測試                                                                            |
| ----- | ------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| M17   | `Input` 拿掉 `focus-visible:border-destructive`         | `focus.style.test.tsx` × `'Input': ring-colored frame, destructive border`            |
| M17t  | `Textarea`                                              | 同檔 `'Textarea'`                                                                     |
| M17s  | `Select`                                                | 同檔 `'Select'`                                                                       |
| M17n  | `NumberInput`                                           | 同檔 `'NumberInput'`                                                                  |
| M17ss | `SheetSelect`                                           | 同檔 `'SheetSelect'`                                                                  |
| M17p  | `PinInput`                                              | 同檔 `'PinInput'`                                                                     |
| M17d  | `DatePicker` 輸入框                                     | `focus-composite.style.test.tsx` × `DatePicker`                                       |
| M17r  | `DateRangePicker` 三處（兩個欄位與 `calendar` trigger） | `focus-composite.style.test.tsx` × `DateRangePicker, both fields`、`calendar trigger` |

- M17 與 M17t 另外各重跑 3 次，exit 1，每次都失敗，不是偶發。
- 未突變時跑兩次：581 通過。
- tarball 驗收：`signals.mjs` 的 errorBorder 跑在 `ff703aa` 打包的 consumer 上，90/90（10 個主題）。

## O-2：TagInput 單一外框（`d9d9d72`）

**驗收方式**：`acceptance/focus.mjs` 在 `ff703aa` tarball 的 consumer 上真鍵盤 Tab，5 個 preset × light/dark × 4 種底色，共 5,800 個停點。每個停點都掃描整頁所有元素的 computed `outline`。`r02-frames.mjs` 再逐停點計算有幾個框。

| 項目                                  | `7eb9f53`（round-01 資料）         | `ff703aa`                                                                                                                   |
| ------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| TagInput 移除鈕（40 個停點）          | 0/40 只有一個框（外層 div 加按鈕） | **40/40 只有按鈕自己的框**：solid 2px、offset 0、alpha 1、顏色等於 `--ring`                                                 |
| TagInput 文字輸入（40）               | 40/40 外層框                       | 40/40 外層框：solid 2px、offset 0、不透明                                                                                   |
| ColorPicker hex 欄（40）              | 40/40                              | 40/40，同上                                                                                                                 |
| 有兩個以上框的停點                    | 200                                | 160，全部是 Checkbox／Switch 的 `sr-only` 1×1 原生 input 的 `auto` 外框（看不見，round-01 已有），可見框只有 label 上那一個 |
| 沒有任何框的停點                      | 0                                  | **0**                                                                                                                       |
| 寬度非 2 或不透明度非 1 的 solid 外框 | —                                  | 0                                                                                                                           |

- 移除鈕在 ocean light 有 4 個停點的邊緣像素差 26（容差 24）。這是圓形按鈕的反鋸齒，round-01 已記錄。
- `forced-colors: active`（default，light/dark）：290 個停點，0 個失敗；移除鈕、文字輸入、hex 欄都只有一個 solid 2px 框。
- 對比：最低值與 round-01 逐字相同（violet dark 3.03）。

**對抗檢查**：

- `focusRingWithinTight` 只有兩個使用者：`TagInput.tsx:148`、`ColorPicker.tsx:199`。
- ColorPicker 的包裝裡只有 `#` 文字與一個 text input。隱藏的 `type="color"` input 不在包裝內，而且是 `tabIndex={-1}`。
- TagInput 包裝裡唯一的非 input 可聚焦元素是移除鈕，它自己帶 `focusRingTight`。
- 因此不存在「焦點落在非 input 上、原本靠外層框、現在完全沒有框」的元件，掃描的「無框 0」也印證這點。
- `focusRingWithin`（非 tight，仍是 `has-[:focus-visible]`）沒有改動。

**掃描器**：新規則 `/^has-\[[^\]]*:focus(-visible)?\]$/` 只是讓更多寫法被認成 focus 變體，判定只會變嚴格，不會漏掉原本抓得到的寫法。

## O-3：Navbar 外框不貼字（`03048ce`）

`acceptance/r02-navbar.mjs`，`7eb9f53` 與 `ff703aa` 兩個 tarball 各自打包成 consumer，跑在 `nav-top` 頁（Navbar 貼在 y=0）上。參數組合：視窗寬 1440、768、480、360 × LTR/RTL × Navbar 高 64、48、40、80 × bordered 開/關 × light/dark，共 256 個頁面、512 個聚焦停點。

| 項目                                                              | 結果                                                                    |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 外框內緣與文字（text node 的 Range）的最小距離                    | 左 4、右 4、上 3、下 4 px（`7eb9f53` 是 0、0、1、2）                    |
| 外框                                                              | 512/512：solid 2px、顏色等於 `--ring`、alpha 1，整頁只有這一個框        |
| 1:1 截圖：四邊中點與左上、右下角的筆畫像素                        | 512/512 都是外框色；外框外緣全部在 viewport 內（含 y=0、360px 寬、RTL） |
| 靜止時的連結框、文字框、`::before` 標記（`7eb9f53` 對 `ff703aa`） | 512 個連結逐值相同（差 ≤ 0.01px）；文件寬度不變                         |
| `signals.mjs` navbar（對松煙基準）                                | AC-24 464/464、AC-25 60/60、AC-01/02/03 各 60/60                        |

- **量測工具的修正**：`signals.mjs` 原本以 Range 涵蓋整個連結來取文字位置。這樣會把 span 的外框也算進去，而 span 加了 padding 之後外框不再等於文字範圍，第一次重跑因此出現 24 筆「文字位置與基準不同」。改成只量 text node 後是 464/464。
- 以上數字由三方獨立印證：`7eb9f53` 對 `ff703aa` 的文字框逐值相同（`r02-navbar.mjs`），`7eb9f53` 對松煙在 round-01 已 PASS，常駐測試「a text-only link measures as before」也通過。
- Navbar 沒有收合模式。窄寬度（360px）下連結沒有換行、沒有被裁切。

## 每個修正單獨還原（常駐測試）

| ID  | 突變                                                              | 擋下的測試                                                                                  |
| --- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| R1  | `focus.ts` 改回 `has-[:focus-visible]`                            | `focus.style.test.tsx` × `TagInput remove button: the button is framed, the box is not`     |
| R1b | 改成永遠不成立的 `has-[textarea:focus-visible]`（包裝完全不畫框） | 同檔 5 個：TagInput／ColorPicker hex 的結構測試與 error 測試、移除鈕測試                    |
| R2  | 掃描器拿掉 `has-[x:focus]` 規則                                   | `focus-source.test.ts`（unit）                                                              |
| R3  | Navbar span 拿掉 `-mx-1 -my-0.5 px-1 py-0.5`                      | `current-marker.style.test.tsx` × `the frame clears the text by at least 2px on every side` |
| R3b | 保留 padding、拿掉負 margin（連結變寬、文字位移）                 | 同檔 15 個（標記貼邊與文字位置、圖示間距、寬度不變）                                        |
| R3c | 只保留 `-mx-0.5 px-0.5`（左右 2px、上下 0）                       | 同檔 × `clears the text by at least 2px`                                                    |

紀錄在 `acceptance/results/r02-mutations.json`。第一次跑時，`caught` 欄位因為管線吃掉了 exit code 而全部記成 false；工具已改用 `pipefail`，並以失敗檔案判定，判斷以 `failed` 欄位為準。

## FIX

### F-2：與預設值同色的 `--color-primary-hover` 覆寫無效；文件的補救寫法因此在最自然的用法下失效（AC-16、文件誠實）

- **位置**：
  - 機制：`src/styles/index.css` 的 `@container style(--primary: 24 10% 13%) and style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black))`。探針註冊為 `<color>`，判斷「consumer 有沒有覆寫」的方式是比對顏色。
  - 文件：`DESIGN.md`（Theming 段的 "If you cannot move the color to `--primary`, override `--color-primary-hover` on `:root` as well"）、`MIGRATION.md`（「無法改用 `--primary` 時，請同時在 `:root` 覆寫 `--color-primary-hover`」）、`.changeset/interaction-signals.md`、`src/stories/docs/ThemeSystem.mdx`、`llms-full.txt`（生成檔）。
- **重現**（`ff703aa`，consumer 由 tarball 建置。`$W` 是 `acceptance/build.mjs --candidate <ff703aa tgz> --soot <origin/main tgz> --minify none` 的工作目錄）：

  ```bash
  cd changes/2026-12-04-interaction-signals/04-verify/acceptance
  node r02-hover-override.mjs $W/builds.json                            # 預設主題 light
  node r02-hover-override.mjs $W/builds.json 'colorPrimaryRoot:%232563eb' # 品牌色只寫在 --color-primary
  ```

  真指標 hover 主要按鈕，`results/r02-hover-override-*.txt`：

  | 情境                                      | consumer 在 `:root` 寫的 `--color-primary-hover`       | 候選版 hover                  | 松煙基準 / consumer 預期 |
  | ----------------------------------------- | ------------------------------------------------------ | ----------------------------- | ------------------------ |
  | 預設主題 light                            | `color-mix(in oklab, var(--color-primary) 88%, black)` | `[59,55,52]`（仍提亮）        | `[29,26,23]`             |
  | 品牌色 `#2563eb` 只寫在 `--color-primary` | `color-mix(in oklab, var(--color-primary) 88%, black)` | `[64,120,240]`，白字 **3.83** | `[29,82,198]`，6.44      |
  | 同上                                      | `color-mix(in oklab, #2563eb 88%, black)`              | `[64,120,240]`，**3.83**      | `[29,82,198]`，6.44      |
  | 同上                                      | `#1d4ed8`、`rgb(200, 30, 30)`、`… 85%, black)`         | consumer 的值（勝出）         | 同                       |

- **為什麼是 FIX**：
  1. AC-16 寫「consumer 在 `:root` 設定 `--color-primary-hover` THE SYSTEM SHALL 使 `hover:bg-primary-hover` 用到 consumer 的值，包含預設主題 light」，沒有排除與預設同色的值。上表第一列就是反例。
  2. 想「取消提亮、回到舊的加深」的 consumer，最自然的做法是照抄元件庫 `@theme` 裡的預設加深式。`DESIGN.md` 也寫明提亮只在「`--color-primary-hover` 沒有在 `:root` 被覆寫」時發生，讀者會照這句去覆寫。
  3. 本輪新增的補救建議（品牌色只能放在 `--color-primary` 時要同時覆寫 hover），在使用者寫出「品牌色加深 12%」這種最直覺的值時無效，白字仍是 3.83:1，正是補救想避免的結果。
- **建議（擇一，需人裁決）**：
  - (a) 文件寫明：覆寫值不能與 `color-mix(in oklab, var(--color-primary) 88%, black)` 同色，請寫一個具體顏色或不同比例（例如 `#1d4ed8`）。四處文件同步改，llms 重新生成。AC-16 加註這個例外，屬 revision 修訂，由人決定。另補一個常駐測試，鎖住文件給的寫法確實勝出。
  - (b) 機制修正，併入已延後的 #18（O-1 機制）。若選這條，本輪可以先只做 (a) 的文件部分。

## 文件誠實（`d767231`）

逐句對照實測：

| 敘述                                                                                                           | 實測                                                                                  | 結果    |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------- |
| Navbar 外框左右 4px、上下 2px，不貼字；連結寬度與文字位置不變（MIGRATION #8、changeset、DESIGN、proposal #17） | span `px-1 py-0.5`、offset 0；文字距外框內緣 ≥ 4／3／4／4；靜止幾何與 `7eb9f53` 相同  | 相符    |
| 今天的日期文字是 `text-primary`、`font-medium`（MIGRATION #12、DESIGN、changeset）                             | `DatePicker.tsx`、`DateRangePicker.tsx` 的今天格（round-01 AC-30 量過，這輪沒有改動） | 相符    |
| TagInput：文字輸入時框整個欄位；移除鈕只框自己（MIGRATION #18、DESIGN、changeset）                             | 40/40、40/40                                                                          | 相符    |
| 只覆寫 `--color-primary`（`--primary` 維持預設）時，light 的 hover 會被提亮，`#2563eb` 白字約 3.8:1            | 3.83                                                                                  | 相符    |
| 「同時在 `:root` 覆寫 `--color-primary-hover`」即可                                                            | 值與預設加深式同色時無效                                                              | **F-2** |

- 外部連結：新增文字中只有 `github.com/foson-co/arkite-ui/issues/16`、`/17`。
- `pnpm build` 與 `verify:treeshake` 都會重新 build，跑完後工作樹乾淨（只剩開工前就有的 `README.md` 修改），`llms-full.txt` 與 HEAD 一致。
- 自 `7eb9f53` 以來，`api-report.txt`、`package.json`、`src/index.ts`、`interaction-baseline.json`、`*.keyboard.test.tsx` 都沒有 diff。

## 視覺證據（AC-33、閘門 B）

- **作法**：`evidence/` 的 `capture.mjs`、`compare.mjs`、`harness` 複製到 `04-verify/evidence-r02/`，新增一頁 `composite` 與四張聚焦畫面：`f-navbar-icon`、`f-taginput-remove`、`f-taginput-input`、`f-colorpicker-hex`。用三個 tarball 重跑（npm 0.23.1、松煙 `origin/main`、`ff703aa` 打包的候選版），每個 652 張。round-01 的候選版欄是用同一支腳本只對 navbar、composite 頁，在 `7eb9f53` 的 tarball 上補拍。
- **結果**：`evidence-r02/computed-style-diff.md` 為 **PASS**。
  - 110 張靜態畫面、8,860 個元素；620 個允許的差異、0 個不允許、0 張無法配對
  - 品牌主題 0 個不允許
  - 對照組 5,049；聚焦畫面中 36/400 張沒有差異，都是沿用瀏覽器預設外框的那三種元素
  - 外框四邊 360/360；標記 108/108；無法產生的狀態畫面 0
- **閘門 B 要開的頁**：`/Users/wilson/workspace/work/arkite-ui/changes/2026-12-04-interaction-signals/04-verify/evidence-r02/index.html`
  - 內容：6 個主題 × light/dark × 5 張（`f-navbar-active`、`f-navbar-icon`、`f-taginput-remove`、`f-taginput-input`、`f-colorpicker-hex`），四欄並排：0.23.1／松煙／`7eb9f53`／`ff703aa`
  - 240 張，已壓成調色盤 PNG（約 0.6 MB），放在 repository 工作樹中，尚未 commit；要不要 commit 由開發者決定
- **全套截圖**（652 張 × 3 個套件、各主題的 gallery）放在 session scratch，沒有進 repository：`/private/tmp/claude-501/-Users-wilson-workspace-work-arkite-ui/b1f4ca9d-ddd6-4244-ab79-a1099e6c8e51/scratchpad/ir02/evidence-r02-full/index.html`（約 24 MB）。重開機或清理後可能消失。
- **目視提示（不代替人下結論）**：
  - Navbar 外框現在比底緣標記左右各寬 4px：標記等於連結寬，外框畫在 span 外。
  - TagInput 移除鈕只剩按鈕的圓框，欄位外框消失；文字輸入聚焦時欄位外框回來。

## 全閘門（在 `ff703aa`）

| 指令                                                        | 結果                                                                                      |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                               | 通過                                                                                      |
| `pnpm test`                                                 | 104 個檔、1,558 個測試通過                                                                |
| `vitest --project keyboard-browser --project style-browser` | 23 個檔、581 個測試通過（round-01 是 579，多了 O-2、O-3 各一個測試）                      |
| `pnpm format:check`                                         | 通過（含本輪新增檔）                                                                      |
| `pnpm build`                                                | 通過，工作樹乾淨                                                                          |
| `pnpm size`                                                 | 965 B／1.29 kB／3.01 kB，與 round-01 相同                                                 |
| `pnpm verify:treeshake`                                     | PASS：10,844／11,552／66,551／13,483，門檻未改。full 比 round-01 多 25 B（span 的 class） |
| `pnpm verify-changesets`                                    | 通過（腳本列出 3 個警告、0 個失敗）                                                       |
| `check-changes changes/`                                    | 錯誤 0                                                                                    |

## 觀察（不擋 SHIP）

- **O-11**：`signals.mjs` 的 22 筆既有誤報與 round-01 相同（AC-04 的 DRP 作用中框、Combobox 搜尋框；AC-10 的 DRP trigger 與色票，round-01 已以 `colorpicker.mjs` 另外驗證）。這輪沒有新增。
- **O-12**：Navbar 外框比底緣標記寬（各 4px）。純視覺，供閘門 B 目視判斷。
- round-01 的 O-1（機制）、O-5 依閘門 B 決定延到 #18、#19，本輪不驗。

## 未驗證範圍

1. MR pipeline、React 19 矩陣、`types:mixed-major`（未 push，AC-42）。
2. Firefox、Safari；只跑了 Chromium 145。
3. 本輪沒有重跑 AC-46 的五條建置路徑、hover 全情境（`hover.mjs`）、overlay／alert／brand 的 focus 掃描。理由：這三個 commit 沒有碰 `index.css` 或這些元件；`verify:treeshake` 與 AC-33 的重跑涵蓋產物層。
4. 截圖的人工目視（閘門 B）。

## 需要人裁決

1. **F-2**：選 (a)（文件寫明例外，並以 revision 修訂 AC-16），或 (b)（併入 #18 修機制）。在決定之前，AC-16 在 `ac-status.json` 標為 `passes: false`。
2. 修完 F-2 後只需重跑 `r02-hover-override.mjs` 與文件對照；若只改文件，不必重跑其他驗收。
