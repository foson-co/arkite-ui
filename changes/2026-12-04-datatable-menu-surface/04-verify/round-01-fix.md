# 04 Verify round 01：DataTable 欄位選單背景透明

verdict: FIX

based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build。
- 日期：2026-12-04
- 沒有修改產品程式碼、既有測試或任何 AC。突變只暫時改工作樹，逐一以 `git checkout` 還原；結束時 `git status --short` 只多出三個 change 的 `04-verify/`。
- 驗收檔在 `04-verify/acceptance/`，量測結果在 `04-verify/evidence/`。

## 被驗證的版本

| 項目         | 值                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Commit       | `c871b9a`（分支 `fix/datatable-menu-avatar-dot`，未 push）；本 change 的實作在 `3429bc9`          |
| 基底         | `origin/main` `8de6c96`                                                                           |
| 對照 tarball | npmjs 的 `@arkite-ui/core@0.23.1`，shasum 前 12 碼 `eb74cdc382fb`                                 |
| 本機環境     | macOS arm64、Chromium（Playwright，vitest `style-browser` project）、vitest 4.1.2、Tailwind 4.2.x |

## 裁決

**FIX。** 四條 AC 都通過；必修項只有一個，與 AC 無關，是這個 change 新增的檔案改變了發佈到 npm 的套件內容。

| 編號 | 必修項                                                                                 | 嚴重度 |
| ---- | -------------------------------------------------------------------------------------- | ------ |
| F-1  | `src/styles/color-utilities.test.ts` 會被打包進 npm tarball（`files` 含 `src/styles`） | 低     |

## 1. 逐條 AC

執行：

```bash
npm pack @arkite-ui/core@0.23.1 && tar -xzf arkite-ui-core-0.23.1.tgz   # 得到 package/
changes/2026-12-04-datatable-menu-surface/04-verify/acceptance/run-acceptance.sh <package 目錄>
# Test Files 2 passed (2) / Tests 63 passed (63)
```

測試在真實 Chromium、真實樣式表下執行，共 5 個主題情境：`styles.css` 的 light、dark、一個自訂主題（深色 card 放在淺色頁面上，`--card: 222 47% 11%`、`--card-foreground: 210 40% 98%`），以及 `styles.css` 後接 `themes/violet.css` 的 light、dark。每個情境各測欄位顯示選單與欄位篩選選單（篩選選單先勾一個值，讓「Clear」按鈕出現）。

| AC    | 結果 | 證據（`acceptance/menu-suite.tsx`，由兩個 `verify-menu-*.style.test.tsx` 載入）                                                                                                                                                                                                                                                                                                                                                                      |
| ----- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | 「AC-01: the surface is opaque and is --card」：5 個情境的 alpha 皆為 1、等於 `--card`、無 `background-image`，選單到根元素的 `opacity` 皆為 1。「nothing underneath shows through (pixels)」：對選單截圖，內距那一圈（距邊 2 到 3px）約 900 個像素全部是表面色。既有 `DataTable.test.tsx`、`.keyboard.test.tsx` 未修改、全綠                                                                                                                        |
| AC-02 | PASS | 同上，對象為篩選選單（`filter-dropdown-role`），約 1060 個像素                                                                                                                                                                                                                                                                                                                                                                                       |
| AC-03 | PASS | 實作者的 `src/styles/color-utilities.test.ts` 通過；突變 D1、D2、D5 時轉紅並列出 utility 與檔案。另以驗證者自己的掃描（`acceptance/independent-color-scan.mjs`，範圍更大）確認沒有其他未定義色彩，見第 3 節                                                                                                                                                                                                                                          |
| AC-04 | PASS | `git diff origin/main..HEAD -- src/styles/index.css` 無差異（`@theme` 未動）；`pnpm build` 後 `git status --short` 為空（`api-report.txt`、`llms*.txt`、`bundle-isolation.txt` 無差異）；「AC-04: position, size, border, radius, shadow and option layout match 0.23.1」：選單相對觸發鈕的位置與尺寸、21 個 computed 屬性（含 `z-index`、`min-width`、邊線、圓角、陰影、字體）、每個選項的 class 與方框，在 5 個情境 × 2 個選單下與 0.23.1 完全相同 |

對照組：同一支測試對 0.23.1 的 `DataTable`（「control: the published 0.23.1 menu is transparent and fails the pixel check」）量到 alpha 0，且內距那一圈有非表面色的像素，證明像素檢查分得出透明與不透明。

### 文字對比（WCAG 對比值，文字色對選單表面）

完整數字在 `evidence/contrast-report.default.json`、`evidence/contrast-report.violet.json`。

| 情境                      | 表面 `rgb`    | 選項文字 | 「Clear」（`muted-foreground`） |
| ------------------------- | ------------- | -------- | ------------------------------- |
| 預設 light                | 255, 255, 255 | 16.53:1  | 6.11:1                          |
| 預設 dark                 | 30, 28, 26    | 15.17:1  | 6.41:1                          |
| violet light              | 255, 255, 255 | 13.22:1  | 6.03:1                          |
| violet dark               | 27, 31, 39    | 14.75:1  | 5.56:1                          |
| 自訂主題（深 card、淺頁） | 15, 23, 41    | 17.08:1  | 6.97:1                          |

全部高於 4.5:1。

### `text-card-foreground` 造成的文字色變化

以 0.23.1 的同一個選單為基準，把舊文字色也放在 `--card` 上算對比（「no text is harder to read than it was in 0.23.1 on the same surface」）：

- 欄位顯示選單：預設與 violet 主題下文字色不變（`card-foreground` 與 `foreground` 同值）。
- 篩選選單的選項：原本繼承表頭的 `muted-foreground`，現在是 `card-foreground`。對比上升（預設 light 6.11 → 16.53，dark 6.41 → 15.17，violet light 6.03 → 13.22，violet dark 5.56 → 14.75）。這是可見的變化：篩選選項比表頭文字深，和欄位顯示選單、`DropdownMenu` 一致。
- 「Clear」按鈕自帶 `text-muted-foreground`，不變。
- 自訂主題下，舊的欄位顯示選單文字是頁面的 `foreground`，放在深色 card 上只有 1.08:1；修正後 17.08:1。

沒有任何一項對比下降。

## 2. 突變

每個突變只改 `src/components/data-table/DataTable.tsx`，跑完即還原。「實作者」是 `pnpm vitest run --project style-browser src/components/data-table` 與 `pnpm vitest run --project unit src/components/data-table src/styles/color-utilities.test.ts`；「驗證者」是本目錄的 `run-acceptance.sh`。

| 編號 | 突變                                                    | 實作者 style 測試 | 實作者掃描與 unit | 驗證者測試    |
| ---- | ------------------------------------------------------- | ----------------- | ----------------- | ------------- |
| D1   | 欄位顯示選單改回 `bg-popover`                           | 紅（1 失敗）      | 紅（掃描）        | 紅（12 失敗） |
| D2   | 篩選選單改回 `bg-popover`                               | 紅（1 失敗）      | 紅（掃描）        | 紅（12 失敗） |
| D3   | 欄位顯示選單改成 `bg-card/50`（半透明）                 | 紅（1 失敗）      | 綠                | 紅（15 失敗） |
| D4   | 兩個選單都拿掉 `text-card-foreground`                   | 紅（1 失敗）      | 綠                | 紅（6 失敗）  |
| D5   | 加一個未定義色彩的 utility（`text-popover-foreground`） | 綠                | 紅（掃描）        | 紅（6 失敗）  |
| D6   | 篩選選單用 `bg-background` 取代 `bg-card`               | **綠**            | 綠                | 紅（12 失敗） |
| D7   | 欄位顯示選單加 `opacity-90`                             | **綠**            | 綠                | 紅（12 失敗） |
| D8   | 篩選選單 `z-20` 改 `z-10`、`mt-1` 改 `mt-2`             | **綠**            | 綠                | 紅（5 失敗）  |

本 change 沒有資安觸發，也沒有 `[property]` 的 AC；每個突變都至少被一個測試抓到。D6 到 D8 只被驗證者的測試抓到，列為觀察 O-3。

## 3. 色彩掃描測試的假陰性與假陽性

`acceptance/probe-color-scan.sh` 把 `acceptance/color-scan-probe.tsx.txt` 複製成 `src/__verify_probe__/probe.tsx`，裡面是用各種寫法寫出的、主題沒有定義的色彩（名稱都以 `zz` 開頭），跑實作者的掃描後看哪些被列出，跑完移除。

**會抓到（34 個探針）**：JSX `className`、`cn()` 條件式（`on && 'hover:bg-…'`）、三元運算、物件 key、模板字串內的靜態片段；`hover:`、`dark:`、`group-hover/item:`、`data-[state=open]:`、`[&>svg]:`、`has-[:checked]:`、`placeholder:`、疊加 variant（`sm:focus-visible:`）；前置 `!`；透明度修飾 `/50`、`/20`；前綴 `bg-`、`text-`、`border-`、`border-t-`、`border-s-`、`ring-`、`ring-offset-`、`outline-`、`fill-`、`stroke-`、`from-`、`via-`、`to-`、`divide-`、`decoration-`、`caret-`、`accent-`、`placeholder-`、`shadow-`、`text-shadow-`。

**抓不到（假陰性）**：

| 寫法                                                  | 例子                               | 原因                                                                 |
| ----------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------- |
| 字串拼接、模板插值、變數組字                          | `'bg-' + name`、`` `bg-${name}` `` | 靜態掃描看不到（Tailwind 本身也看不到，這種 class 本來就不會有規則） |
| 後置 `!`（Tailwind v4 的 important 寫法）             | `bg-foo!`                          | 樣式只去掉前置 `!`                                                   |
| 任意值或變數的透明度修飾                              | `bg-foo/[0.5]`、`bg-foo/(--o)`     | 樣式只接受 `/數字`                                                   |
| `inset-ring-`、`inset-shadow-`、`drop-shadow-` 的色彩 | `inset-ring-foo`                   | 前綴不在清單內                                                       |
| 測試檔、`.mdx`、`.css`、`cli/`、`site/`               | —                                  | 不在掃描範圍（AC-03 明定只掃 `src` 的非測試 `.ts`／`.tsx`）          |

以 grep 與驗證者自己的掃描確認：以上寫法目前在 `src` 都沒有出現，所以現在沒有漏網的未定義色彩。`independent-color-scan.mjs` 掃 `src`（含測試、`.mdx`、`.css`）、`cli/`、`site/`、`registry.json` 共 420 個檔、158 個色彩形狀的 token，編不出規則的只有 8 個，全部不是 class 或只出現在測試內（`accent-color`、`border-box`、`from-error`、`stroke-dasharray`、`stroke-width`、測試用的 `bg-no-such-surface`、`bg-popover`、`text-skeleton`）。

**假陽性**：29 個真實 utility 與非 class 字串（`bg-card/50`、`shadow-primary/20`、`bg-current`、`text-balance`、`border-collapse`、`bg-[#123456]`、`text-primary-hover` 等）都沒有被誤報。會誤報的情況有一種：**註解也會被掃**，註解裡寫到未定義的色彩 class（例如說明這個 bug 的 `bg-popover`）測試就會紅。列為觀察 O-2。

## 4. 程式碼審查發現

### F-1（必修，低）：新增的測試檔會被發佈到 npm

`package.json` 的 `files` 含 `src/styles`（為了發佈 `index.css` 與 `themes/violet.css`）。`src/styles/color-utilities.test.ts` 放在這個目錄，所以會進 tarball。

重現：

```bash
npm pack --dry-run 2>&1 | grep -n "test"
# 406:npm notice 4.1kB src/styles/color-utilities.test.ts

tar -tzf arkite-ui-core-0.23.1.tgz | grep -c '\.test\.'
# 0
```

0.23.1 的 tarball 沒有任何測試檔；`src/styles/` 在 0.23.1 只發佈 `index.css`。這個檔案 import `vitest` 與 `tailwindcss` 的 `compile`，對 consumer 沒有用途。它不在 `exports` 內，不會被執行，功能上無害，但 `02-plan.md` 寫的「consumer 影響：無」與實際的 tarball 內容不符，而且一旦發版就收不回來。

修法擇一（由開發者決定）：把測試移出 `src/styles/`（例如 `src/theme/`，檔內的 `SRC`、`ENTRY` 路徑要跟著改），或在 `files` 排除 `src/styles/**/*.test.ts`。修完以 `npm pack --dry-run | grep test` 無輸出為準。

## 5. 觀察（不擋 SHIP）

- **O-1**：篩選選單的選項文字變深（見第 1 節）。changeset 寫了「same surface and text color as `Popover` and `DropdownMenu`」，有涵蓋。
- **O-2**：掃描測試會掃註解，且有第 3 節列的假陰性。目前都沒有實際漏掉的案例。若要補強：比對前先去掉後置 `!`、讓透明度修飾接受 `[…]` 與 `(…)`、前綴加上 `inset-ring`、`inset-shadow`、`drop-shadow`。
- **O-3**：實作者的 `DataTable.style.test.tsx` 只在預設 light 主題跑，該主題的 `--card` 與 `--background` 同為白色，所以分不出 `bg-card` 與 `bg-background`（D6）；也沒有檢查 `opacity`（D7）與選單的定位 class（D8）。AC-01、AC-02 要求的「等於 `--card`」在 dark 下才分得出來。可以把同一條斷言加跑一次 `.dark`。
- **O-4**：選項 hover 的 `accent`／`accent-foreground` 對比沒有量（Plan 的「不做」範圍，另一個 change 在處理）。

## 6. 共通閘門（於 `c871b9a`）

| 指令                                                                 | 結果                                                                                                 |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                   | 通過                                                                                                 |
| `pnpm test`                                                          | 通過：102 個檔、1494 個測試                                                                          |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：15 個檔、206 個測試                                                                            |
| `pnpm build`                                                         | 通過；之後 `git status --short` 為空（`api-report.txt`、`llms*.txt`、`bundle-isolation.txt` 無差異） |
| `pnpm verify:treeshake`、`pnpm size`                                 | 通過（Tree-shaking gate: PASS；full 66,605 / 77,000）                                                |
| `pnpm verify-changesets`                                             | 0 失敗、3 個警告（無 `.npmrc`、7 個待處理 changeset、版本與最新 tag 相同），與本 change 無關         |
| `check-changes changes/`                                             | 錯誤 0                                                                                               |
| `npm pack --dry-run`                                                 | 不含 `changes/`；含 `src/styles/color-utilities.test.ts`（F-1）                                      |

公開門面：changeset 與三個 change 的文件沒有私有連結或秘密值（對 `git diff origin/main..HEAD` 的新增行搜尋網址、`gitlab`、憑證字樣與本機路徑，只有文件裡對「GitLab CI 沒有 build Storybook 的 job」的敘述與腳本的 `127.0.0.1`）。

資安觸發：Plan 標「無」，審查 diff 後同意（只換 class，新增測試）。

## 7. 未驗證

- 只在 Chromium；Firefox、Safari 沒有驗。
- 沒有在 Storybook 或實際 consumer 專案裡目視；證據是 computed style 與測試頁的截圖像素。
- 選項的 hover 與 focus 樣式（範圍外）。
- 分支未 push，MR pipeline 沒有跑。
