# 04 Verify round 01：預設主題改為「松煙」

verdict: FIX

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build。依據是 `00-proposal.md` revision 1 的 AC-01 到 AC-40、附錄 A，以及 `01-design.md` 的不變量 I-1 到 I-11。
- 日期：2026-12-04
- 沒有修改產品程式碼、既有測試或任何 AC。突變只暫時改工作樹，逐一以 `git checkout` 還原。
- 驗收測試與腳本在 `04-verify/acceptance/`（用法見該目錄 `README.md`）。

## 被驗證的版本

| 項目         | 值                                                                                       |
| ------------ | ---------------------------------------------------------------------------------------- |
| Commit       | `54dcf6a`（分支 `feat/default-theme-soot`，基底 `origin/main` `e35c281`；未 push）       |
| 對照 tarball | npmjs 的 `@arkite-ui/core@0.23.1`，shasum 前 12 碼 `eb74cdc382fb`                        |
| 本機環境     | macOS arm64、Node 25.9.0、pnpm 10.28.2、Chromium 145.0.7632.6                            |
| 結束時工作樹 | 只多出 `04-verify/` 下的產物；`pnpm build` 後 `llms.txt`、`llms-full.txt` 與 HEAD 無差異 |

`git diff v0.23.1 origin/main -- src/theme src/styles src/tailwind-preset.ts cli/init.mjs cli/theme.mjs` 為空，所以這些檔案的「基準」與 `main` 相同。

## 裁決

**FIX**。產品行為（token、圓角、層次、Theme API、CLI、相容承諾）全部通過獨立驗證，40 條 AC 中 38 條通過。必修項兩個，都不涉及執行期行為，但都是本 change 新增、會交到 consumer 或閘門 B 手上的東西：

| #   | 必修項                                                                                            | 嚴重度 | 影響                        |
| --- | ------------------------------------------------------------------------------------------------- | ------ | --------------------------- |
| F-1 | 五個檔案對「區域性覆寫 `--radius`」與「`violet.css` 的 `.dark` 副作用」的敘述與瀏覽器實際行為不符 | 低     | 對外文件（含 npm 套件內容） |
| F-2 | 視覺證據 `13-charts` 的長條圖在六張截圖裡都沒有畫出長條；README 宣稱有                            | 低     | AC-38、閘門 B 的 D9 目視    |

AC-36（MR pipeline）未驗證，原因是分支沒有 push；這不是 FIX，是進閘門 B 前的待辦。另有三件事需要人裁決（H-1 到 H-3）。

## FIX 項目

### F-1 文件敘述與實際行為不符

**文件寫的：**

- `DESIGN.md` 第 83 行（同一段被內嵌到 `llms-full.txt` 第 280 行，兩者都在 npm tarball 裡）：「overriding `--radius` on a subtree only moves `rounded-lg`」
- `MIGRATION.md` 第 164 行：「區域性覆寫 `--radius` 只會改到 `rounded-lg`」
- `MIGRATION.md` 第 140 行：「只在 `:root` 覆寫、又把 `dark` class 掛在 `<html>` 以下的元素時，那個區域的 `rounded-lg` 會回到 8px」
- `src/stories/docs/ThemeSystem.mdx` 第 78 行與第 170 行：同上兩句
- `src/styles/themes/violet.css` 檔頭（在 npm tarball 裡）：「an element that carries the `dark` class below `<html>` gets this file's 0.5rem back」
- `src/theme/radius.style.test.tsx` 第 19 行的註解：同一個說法

**實際行為：** `rounded-lg` 編譯成 `border-radius: var(--radius-lg)`，而 `--radius-lg: var(--radius)` 與 `--radius-md`、`--radius-sm` 一樣宣告在 `:root, :host`，在那裡解析後往下繼承。所以在子元素上覆寫 `--radius`，三個 utility **都不會變**，不是「只有 `rounded-lg` 會變」。`violet.css` 的 `.dark { --radius: 0.5rem }` 因此也不會讓巢狀 `.dark` 區域的 `rounded-lg` 回到 8px；它唯一看得到的效果是 consumer 自己在該區域直接寫 `var(--radius)` 的地方。

**重現：**

```bash
changes/2026-12-04-default-theme-soot/04-verify/acceptance/run-browser-acceptance.sh <解開的 0.23.1 package 目錄>
```

`verify-violet.style.test.tsx` 最後兩條斷言的是實際行為，通過（Chromium）：

- 載入 `violet.css`（`--radius` 8px）後，在父元素設 `--radius: 20px`：子元素 `rounded-lg`／`md`／`sm` 仍是 `8px`／`6px`／`4px`。
- 在 `violet.css` 之後加 `:root { --radius: 1rem }`，巢狀 `<div class="dark">` 的 `--radius` 讀到 `0.5rem`，但其中 `rounded-lg` 是 `16px`、`rounded-md` 是 `14px`；只有 `style="border-radius: var(--radius)"` 的元素是 `8px`。

預設主題下的同一個探測（不載入 `violet.css`）：父元素 `--radius: 20px`，子元素 `rounded-lg` 為 `2px`、`rounded-md` 為 `2px`、直接用 `var(--radius)` 的為 `20px`；編譯後的規則是 `.rounded-lg { border-radius: var(--radius-lg); }` 與 `:root, :host { … --radius-lg: var(--radius); … }`。

**要修的：** 把上述七處（五個檔案）改成實際行為（區域性覆寫 `--radius` 對三個 utility 都無效，要換圓角請設在 `:root`；`violet.css` 的 `.dark` 宣告只影響直接使用 `var(--radius)` 的 consumer CSS），再 `pnpm build` 重新生成 `llms-full.txt`。這是純文字修正。

**為什麼列為 FIX 而不是觀察：** `MIGRATION.md` 與 `DESIGN.md` 是 consumer 與 agent 據以動手的文件，後者與 `violet.css` 檔頭會隨 npm 套件發出去；照文件在子元素覆寫 `--radius` 想改卡片圓角的人會得到沒有任何變化的結果。

### F-2 `13-charts` 的長條圖沒有長條

`04-verify/evidence/README.md` 的畫面清單寫 `13-charts` 是「五色圖表……靜態（長條與折線各一組）」，Proposal 的 D9 也指名要人看赭色 `chart-1` 與橄欖 `chart-3` 放在一起的樣子（「dark 尤其要看」）。但六張 `13-charts` 截圖（三組建置 × 兩模式）的「CHART-1 … CHART-5 AS BARS」卡片裡只有五個文字標籤，沒有任何長條；五個顏色只以 2px 的折線出現在下一張卡片。

**重現（在重跑後的截圖上數像素）：**

```bash
node changes/2026-12-04-default-theme-soot/04-verify/acceptance/ac40-storybook.mjs --bars \
  changes/2026-12-04-default-theme-soot/04-verify/evidence/screenshots/default/light/13-charts.png \
  changes/2026-12-04-default-theme-soot/04-verify/evidence/screenshots/baseline/light/13-charts.png \
  changes/2026-12-04-default-theme-soot/04-verify/evidence/screenshots/default/dark/13-charts.png
```

```text
…/default/light/13-charts.png
  bar area colours: [["255,255,255",163400]]
…/baseline/light/13-charts.png
  bar area colours: [["255,255,255",163400]]
…/default/dark/13-charts.png
  bar area colours: [["30,28,26",163400]]
```

長條區域 860×190 px 內 163,400 個像素全部是卡片底色。

**原因（位置）：** `04-verify/evidence/harness/pages.jsx` 的 `Charts()`。長條是 `style={{ height: '64%' }}`，但它的父層 `flex flex-1 flex-col items-center gap-2` 在 `items-end` 的容器裡沒有確定的高度，百分比高度解析成 `auto`，長條高度為 0。讓那一欄撐滿高度（例如 `h-full justify-end`）即可。

**要修的：** 修 harness 後重跑 `capture.mjs` 與 `compare.mjs`（`computed-style-diff.md` 的元素數會維持，長條本來就在 DOM 裡）。

## 需要人裁決的事項

### H-1 AC-01 對 dark `--radius` 的措辭

附錄 A 的 dark 欄列了 `--radius: 0.125rem`，AC-01 寫「在 `.dark` 提供『dark』欄的每一個值，字串逐字相等」。實作的 `.dark` 區塊沒有這一行，值由 `:root` 繼承；瀏覽器裡 `.dark` 元素的 computed `--radius` 是 `0.125rem`（`verify-default.style.test.tsx`）。0.23.1 的 `.dark` 區塊同樣沒有 `--radius`。

判斷：**規格措辭問題，不是實作缺陷**，本輪 AC-01 記為通過。在 `index.css` 的 `.dark` 補上宣告反而會改變行為：dark class 掛在 `<html>` 時，`:root` 與 `.dark` 權重相同、後者在後，consumer 寫在 `styles.css` **之前**的 `:root { --radius: … }` 覆寫會在 dark 模式被蓋回 2px。常駐測試也守著現狀（突變 M31、M32：在 `.dark` 加上 `--radius` 會讓 `default-sync.test.ts` 與 `default-theme.style.test.tsx` 轉紅）。

建議：Proposal 以「行為不變」的修訂把 AC-01 改成「`.dark` 之下每個變數解析出的值等於 dark 欄」，或在附錄 A 註明 dark 的 `--radius` 靠繼承。

### H-2 `MIGRATION.md` 的版本標題與發版順序

標題是 `## v0.24.x → v0.25.0`，前提是 D16「!20 先單獨發 0.24.0」。現況：`package.json` 是 `0.23.1`，`.changeset/` 裡 !20 的 `per-component-esm-split.md`（minor）還在。在 HEAD 的 `.changeset/`、`package.json`、`CHANGELOG.md` 副本上實際執行 `changeset version`：

```text
"version": "0.24.0"
## 0.24.0
### Minor Changes
- a7fa961: New default theme: …
```

也就是說，本 MR 若在 !20 發版之前合併並切版，兩個 changeset 會併成同一個 **0.24.0**，此時：

- `MIGRATION.md` 的標題指向不存在的 0.25.0，應為 `v0.23.x → v0.24.0`。
- D16「分開發版、consumer 可先拿 tree-shaking」沒有被執行；D16 是閘門 A 核准的決策，改成同版要回 Proposal。

反過來，照 D16 走（本 change 是 0.25.0）時，`src/theme/presets.ts` 第 139 行的註解「The default theme through v0.23」會少算一版（0.24.0 的預設仍是 violet）。`README.md`、`ThemeSystem.mdx`、`MIGRATION.md` 裡「與 v0.23.x／v0.23.1 相同」的句子在兩種順序下都成立。

建議：合併本 MR 之前先讓 !20 以 0.24.0 發出；`release:cut` 前核對標題。這是發版前置條件，不是本輪的 FIX。

### H-3 AC-38 無法照字面滿足的兩項

1. **「開啟的 `Select`」改用開啟的 `Combobox`。** `Select` 是原生 `<select>`，展開的清單由作業系統繪製，不吃任何 token，截圖與 computed style 都拿不到。收合狀態的 `Select`（邊框、圓角、文字色）在 `04-form-*` 兩張都有，也在 AC-39 的比對範圍內。建議接受，並以「行為不變」的修訂把 AC-38 的該項改成「`Select` trigger 與開啟的 `Combobox`」。
2. **「原型的訂單頁」是依坑 3 的元件清單重組的。** 原型不在 repository 裡，驗證者無從比對版面。重組頁涵蓋了坑 3 列的全部元件（`PageHeader`、`StatCard`、underline `Tabs`、`FilterBar`、`DataTable`、`Card`、`Alert`、`Badge`）。是否足以代表當初核准的畫面，只有看過原型的人能判斷；建議 Wilson 在閘門 B 對照原型看 `01-orders`，接受的話同樣以修訂把措辭改成「以原型訂單頁的元件清單重組的頁面」。

## AC 對照

逐條結果與證據在 `ac-status.json`。摘要：

| AC              | 結果   | 取證方式                                                                                                                         |
| --------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 到 06     | 通過   | `static-acceptance.mjs`：附錄 A 自 Proposal 解析；對 npm 0.23.1 的 `index.css`。AC-01 的 dark `--radius` 另在 Chromium 量（H-1） |
| AC-07 到 10     | 通過   | Chromium：AC-07 `fast-check` 600 次（px、rem、邊界值）；AC-08 清單全項 2px；AC-09 五種形狀；AC-10 真正載入 `violet.css`          |
| AC-11           | 通過   | 兩邊運算式在 0–32px 以 0.01px 步進逐點相等                                                                                       |
| AC-12 到 16     | 通過   | Chromium：期望值由 0.23.1 樣式表的 `--shadow-*` 定義算出，不經 repo 的 fixture                                                   |
| AC-17、18       | 通過   | 對 npm 0.23.1 的 `dist/theme.js`                                                                                                 |
| AC-19           | 通過   | `fast-check` 各 3000 次，另窮舉 4096 個三位 hex，對 npm 0.23.1 的實作                                                            |
| AC-20           | 通過   | 兩個版本的 CLI 實際執行，輸出逐字相同（2346 bytes）                                                                              |
| AC-21、22       | 通過   | 原始碼層與 Chromium cascade 各一                                                                                                 |
| AC-23、37       | 通過   | `pnpm pack` 後解開，從 consumer 目錄解析；`size-limit` 設定與 `origin/main` 相同                                                 |
| AC-24           | 通過   | 實際執行 `init --dry-run`；對照組（0.23.1 的 CLI）含 `#635bff`                                                                   |
| AC-25           | 通過   | 對 `v0.23.1` 的 `api-report.txt`：+3／−2 行                                                                                      |
| AC-26 到 30     | 通過   | 獨立實作的對比、OKLab hover、ΔE00，全部窮舉；數字與附錄 A 的查核表一致                                                           |
| AC-31、33 到 35 | 通過   | 文字檢查加人工閱讀。AC-34 的標題見 H-2                                                                                           |
| AC-32           | 通過   | `pnpm build` 兩次與 `pnpm test` 後三個生成檔無差異（本機工作樹，不是全新 clone）                                                 |
| AC-36           | 未驗證 | 未 push，pipeline 沒有跑                                                                                                         |
| AC-38           | 未通過 | F-2；另有 H-3                                                                                                                    |
| AC-39           | 通過   | 重跑結果與實作者第一版相同；驗證者以獨立腳本重算原始紀錄                                                                         |
| AC-40           | 通過   | `ac40-storybook.mjs`                                                                                                             |

獨立驗收的數字：`static-acceptance.mjs` 29 項檢查全過；兩個瀏覽器 spec 33 個測試全過。

查核到的關鍵值（與 Proposal 附錄 A 的查核表一致）：14 組配對最低 4.51（forest light，不變）；`ring` 對四種底 light 4.46／4.46／4.02／3.84、dark 7.35／6.82／6.04／5.64，五個 preset 最低 3.03（violet dark／muted）；主色 hover 對 foreground light 16.34、dark 10.78；圖表任兩色最小 ΔE00 light 28.8、dark 26.4；`chart-1` 對 `warning` 18.7／17.4、對 `destructive` 22.1／22.1；0.23.1 的 `chart-1` 對 `chart-4` 是 13.2／14.2（偵測器不是空轉）。

## S8 視覺證據重跑（AC-38、AC-39）

在 `54dcf6a` 上依 `evidence/README.md` 重跑 `capture.mjs`（基準為 npm 的 0.23.1 tarball）與 `compare.mjs`：

- 結果：**PASS — 2572 elements in 58 shots; 14 allowed, 0 not allowed, 0 unpaired; control 15283 differences**，與實作者第一版相同。`computed-style-diff.md` 只有擷取時間與 commit 欄改變；174 張截圖與 `index.html` 重跑後位元組相同。
- 比對器不是空轉，三個獨立檢查：
  1. 驗證者自己寫的腳本直接讀 `computed/*.json.gz` 重算：基準對 `violet` 只有 `box-shadow` 14 筆不同，其餘 11 個屬性 0 筆；基準對 `default` 共 15,283 筆（`color` 1457、四邊 `border-color` 各 2524、`outline-color` 1445、`background-color` 273、四角 radius 各 494、`box-shadow` 36）。
  2. 原始紀錄的內容合理：light 的六顆實心按鈕背景在基準與 `violet` 是 `rgb(106, 77, 255)`、在 `default` 是 `rgb(36, 32, 30)`；非全圓的 radius 在基準與 `violet` 是 6px 300 個、8px 72 個、4px 122 個，在 `default` 全部是 2px（494 個）；dark 的頁面底色基準 `rgb(20, 24, 31)`、`default` `rgb(22, 20, 19)`。
  3. 竄改 `violet.json.gz` 的一個值後 `compare.mjs` 回報 `1 not allowed`、exit 1；還原後回到 PASS。
- 允許的 14 筆都是 class 為 `bg-card text-card-foreground rounded-lg …` 的 `Card` 根元素，基準有 `shadow-sm`、`violet` 為 `none`。

### 截圖裡看到的具體問題

整體觀感由人在閘門 B 判斷，以下只列看到的事實（都在 `default` 欄，除非另註）：

1. `13-charts`：長條圖是空的（F-2）。`Avatar` 右下角的 `StatusDot` 被頭像的圓形裁掉大半，三組建置都一樣，0.23.1 即如此。
2. `11-sidebar`（light）：作用中的「Orders」與其他項目的文字、圖示同色，只差一塊很淡的灰底（Proposal 坑 15 預期的情況）。
3. `03-buttons`：`link` variant 是沒有底線的墨色文字，與一般文字幾乎無法區分；`gradient` variant 仍是紫色漸層（D12 明定不動），是頁面上唯一的紫色。
4. `04-form-input-focus`：取得焦點的輸入框是墨色邊框外加一圈很細的赭色，赭色幾乎看不出來（D5 記錄的既有落差）。
5. `05-data-table-column-menu`：欄位選單透明，底下的「NT$ 12,480」「NT$ 3,200」透出來與選項重疊（既有 bug，見下）。hover 的那一項是淡暖灰（D8），基準是整塊青綠。
6. `01-orders`、`07-feedback`：`Badge` 與 pills `Tabs` 是全圓（AC-09 明定不變），與周圍 2px 的卡片、按鈕並排。
7. dark 模式（`01-orders`、`06-tabs`、`07-feedback`、`13-charts`）沒有看到異常：文字可讀、`Tabs` default 與 `SegmentedControl` 的選中項辨識得出來、四種狀態色正常。

## 定向突變

每個突變只改工作樹、跑完即 `git checkout` 還原。「unit」是 `pnpm vitest run --project unit`（相關檔案），「browser」是 `--project style-browser`。

| #   | 突變                                                          | 常駐測試／閘門                                                   | 結果       |
| --- | ------------------------------------------------------------- | ---------------------------------------------------------------- | ---------- |
| M01 | `index.css` `:root` 的 `--ring` 改一個數字                    | `default-sync.test.ts`                                           | 抓到       |
| M02 | `index.css` `.dark` 的 `--muted-foreground` 改一個數字        | `default-sync.test.ts`                                           | 抓到       |
| M03 | `defaultTheme.light.border` 改一個數字（只改 TS）             | `default-sync.test.ts`                                           | 抓到       |
| M04 | CSS 與 TS 一起把 light `ring` 改成低對比的 `30 70% 60%`       | `presets.test.ts`（3:1）、`default-sync.test.ts`                 | 抓到       |
| M05 | dark `chart-1` 改回原型值、`chart-3` 改回琥珀                 | `chart-palette.test.ts`、`default-sync.test.ts`                  | 抓到       |
| M06 | `--radius-md` 的下限 2px 改 1px（只改 CSS）                   | `tailwind-preset.test.ts`                                        | 抓到       |
| M07 | 同上，CSS 與 Tailwind preset 一起改                           | unit：`tailwind-preset.test.ts`                                  | 抓到       |
| M08 | 同 M07                                                        | browser：3 條失敗                                                | 抓到       |
| M09 | `--radius-sm` 改回基準公式（CSS 與 preset）                   | browser：5 條失敗                                                | 抓到       |
| M10 | `Checkbox` 改回裸 `rounded`                                   | browser：1 條失敗                                                | 抓到       |
| M11 | `Kbd` 改回裸 `rounded`                                        | browser：1 條失敗                                                | 抓到       |
| M12 | `Card` 預設 `shadow` 改回 `'sm'`                              | unit：`Card.test.tsx`                                            | 抓到       |
| M13 | 同 M12                                                        | browser：2 條失敗                                                | 抓到       |
| M14 | `createTheme` 的基底改成 `defaultTheme`                       | `create-theme.test.ts`（4 條）                                   | 抓到       |
| M15 | `violet.css` `:root` 的 `--muted` 改一個數字                  | `violet-sync.test.ts`                                            | 抓到       |
| M16 | `violet.css` 刪掉 `.dark` 的 `--radius`                       | `violet-sync.test.ts`                                            | 抓到       |
| M17 | `violet.css` dark 的 `--chart-1` 改值                         | `violet-sync.test.ts`                                            | 抓到       |
| M18 | `violetTheme.dark.card` 改一個數字（只改 TS）                 | `presets.test.ts`、`create-theme.test.ts`、`violet-sync.test.ts` | 抓到       |
| M19 | `violetTheme` 與 `violet.css` 一起改（light `secondary`）     | `presets.test.ts`、`create-theme.test.ts`（fixture）             | 抓到       |
| M20 | `init` 樣板寫回會執行的 `createTheme({ primary: '#635bff' })` | `init.test.ts`                                                   | 抓到       |
| M21 | `init` 的 CSS 樣板註解寫回 `250 100% 65%`                     | `init.test.ts`                                                   | 抓到       |
| M23 | `DatePicker` 月份鈕改回裸 `rounded`                           | unit＋browser                                                    | **未抓到** |
| M24 | `CheckboxCard` 改回裸 `rounded`                               | unit＋browser                                                    | **未抓到** |
| M25 | `Stat` 載入狀態改回裸 `rounded`                               | unit＋browser                                                    | **未抓到** |
| M26 | `CommandPalette` 的 kbd 改回裸 `rounded`                      | unit＋browser                                                    | **未抓到** |
| M27 | `Popover` 的 `shadow-lg` 改 `shadow-md`                       | browser：1 條失敗                                                | 抓到       |
| M28 | `@theme` 的 `--shadow-sm` 改成無                              | unit：`default-sync.test.ts`                                     | 抓到       |
| M29 | 同 M28                                                        | browser：8 條失敗                                                | 抓到       |
| M30 | `themePresets` 拿掉 `violet`                                  | `presets.test.ts`、`api-surface.test.ts`                         | 抓到       |
| M31 | `index.css` 的 `.dark` 加上 `--radius: 0.5rem`                | unit：`default-sync.test.ts`                                     | 抓到       |
| M32 | 同 M31                                                        | browser：1 條失敗                                                | 抓到       |
| M33 | `init` 樣板的連結改成外部網域                                 | `init.test.ts`                                                   | 抓到       |
| M34 | `Toggle` 軌道 `rounded-full` 改 `rounded-md`（AC-09）         | browser                                                          | **未抓到** |
| M35 | `Button` primary 拿掉 `shadow-sm`（AC-16）                    | browser：1 條失敗                                                | 抓到       |
| M36 | `Card` 的 `bordered` 預設改 `false`（AC-12）                  | `Card.test.tsx`                                                  | 抓到       |
| M37 | `Card` 的 `hover:shadow-md` 拿掉（AC-14）                     | `Card.test.tsx`                                                  | 抓到       |
| M38 | `oceanTheme.light.ring` ≠ `primary`                           | `presets.test.ts`                                                | 抓到       |
| M39 | `exports` 的 `./themes/violet.css` 指向不存在的路徑           | `verify-tree-shaking.mjs`：三項檢查轉紅，含新增的那一項          | 抓到       |
| M40 | `exports` 拿掉 `./themes/violet.css`                          | `verify-tree-shaking.mjs`：`exports is exactly the 9…`           | 抓到       |
| M41 | 同 M40                                                        | unit＋browser＋`pnpm size`                                       | **未抓到** |
| M42 | `exports` 的 `./themes/violet.css` 指向存在但錯誤的檔案       | `verify-tree-shaking.mjs`：對照表檢查                            | 抓到       |

`[property]` 的 AC（02、07、19、22、26、28）各至少有一個突變被常駐測試抓到。沒被抓到的六個都不屬於 `[property]` 或資安 AC，列為觀察 O-2、O-3、O-4。

## 對抗審查

| 重點                                         | 結論                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `violet.css` 的 `.dark { --radius: 0.5rem }` | 符合 Design 3.2 與 AC-22（突變 M16 證明測試要求這一行）。實測副作用比文件寫的小：dark class 在 `<html>` 時，寫在 `violet.css` 之後的 `:root` 覆寫仍然勝出；巢狀 `.dark` 區域的 `rounded-lg`／`md`／`sm` 不受影響，只有直接用 `var(--radius)` 的 consumer CSS 會讀到 `0.5rem`。文件敘述錯誤見 F-1                                                                                                   |
| AC-01 的 dark `--radius`                     | 規格措辭問題，見 H-1                                                                                                                                                                                                                                                                                                                                                                               |
| `scripts/verify-tree-shaking.mjs`            | 對 `origin/main` 的 diff 只有：`EXPECTED_EXPORTS` 多一個 key、一個檢查標題由寫死的「eight」改成由 key 數計算、新增一項檢查。沒有刪除或放寬任何既有檢查；四個 gzip 門檻（15,000／16,000／77,000／16,600）未動，實測 10,834／11,524／66,575／13,466。新檢查會紅（M39）。它比對的是「解析結果等於 `exports` 自己宣告的目標」，所以對「指向存在但錯誤的檔案」無能為力，那種情況由對照表檢查擋住（M42） |
| `vitest.config.ts` 的 `optimizeDeps.force`   | `keyboard-browser`＋`style-browser` 連跑兩次、再把 `node_modules/.vite` 移走跑一次，三次都是 13 個檔 122 個測試通過，沒有出現「Vite unexpectedly reloaded a test」                                                                                                                                                                                                                                 |
| `MIGRATION.md` 的版本標題                    | 見 H-2                                                                                                                                                                                                                                                                                                                                                                                             |
| 公開門面                                     | 本 change 新增的 URL（排除 `changes/` 與生成檔）只有 `https://ui.foson.co/storybook/?path=/docs/foundation-theme-system--docs`（`cli/init.mjs` 與其測試）。新增行沒有 GitLab 連結、機器路徑或秘密。`site/index.html` 只有一個 hunk，在 preset 區塊內（D19）。`.secrets.baseline` 的變動是一個既有條目的行號與 detect-secrets 自己加的 `is_baseline_file` filter，沒有新增條目                      |
| 生成檔                                       | `pnpm build` 兩次後 `llms.txt`、`llms-full.txt` 無差異；`api-surface.test.ts` 通過；tarball 內的 `llms*.txt`、`DESIGN.md` 與工作樹相同                                                                                                                                                                                                                                                             |
| 對 0.23.1 的相容承諾                         | `createTheme()`、`themeFileToCSS()`、CLI `theme apply --print` 對 npm 上 0.23.1 的實作逐字相同（AC-19、AC-20）；`neutral`／`ocean`／`forest` 逐字相同（AC-18）；`--shadow-*` 逐字相同、元件的陰影 class 對 `v0.23.1` 的 diff 只有 `Card` 的預設值（AC-04、AC-15、AC-16）                                                                                                                           |
| `DataTable` 欄位選單透明                     | 確認是既有 bug：`git grep bg-popover v0.23.1 -- src/components` 命中 `DataTable.tsx` 第 720、859 行，而 `v0.23.1` 的 `index.css` 沒有任何 `popover`；HEAD 兩者皆同。基準截圖 `baseline/light/05-data-table-column-menu.png` 一樣透明。只記錄，不在本 change 範圍                                                                                                                                   |

資安觸發：Proposal 第 5 節六項皆標「無」，審查 diff 後同意——沒有認證、資源存取、CSRF、上傳／webhook、LLM 呼叫；CI 只是在既有 job 多跑一個 vitest project，不使用憑證。

## 全閘門複跑

| 指令                                                                 | 結果                                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                      |
| `pnpm typecheck`                                                     | 通過                                                                      |
| `pnpm test`                                                          | 通過：101 個檔、1491 個測試                                               |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：13 個檔、122 個測試（三次，含冷快取）                               |
| `pnpm verify:treeshake`                                              | PASS；門檻未調                                                            |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 965 B、`tokens.js` 1.29 kB、`theme.js` 3.01 kB |
| `pnpm format:check`                                                  | 通過（含本輪新增的檔案）                                                  |
| `pnpm verify-changesets`                                             | 通過（0 failed、3 個警告）                                                |
| `pnpm changeset status --since=origin/main`                          | 通過：minor                                                               |
| `pnpm smoke:next`                                                    | PASS；跑完已 `git checkout -- smoke/next/pnpm-lock.yaml`                  |
| `pnpm audit --prod`                                                  | No known vulnerabilities found                                            |
| `check-changes changes/`                                             | 錯誤 0                                                                    |

既有測試沒有回歸。

## 觀察（不擋 SHIP）

- **O-1 巢狀 `.dark` 不會換色（既有）。** `@theme` 的 `--color-*: hsl(var(--x))` 在 `:root` 解析後繼承，所以把 `dark` class 掛在 `<html>` 以下的元素時，`bg-background`、`border-border` 等 utility 仍是 light 的顏色（探測：巢狀 `.dark` 裡的 `Card` 背景 `rgb(255, 255, 255)`、邊框 `rgb(225, 222, 219)`）。0.23.1 的 `@theme` 結構相同。文件裡以巢狀 `.dark` 為前提的句子（F-1 的那幾處）修正時可一併說明只支援掛在 `<html>`。
- **O-2 裸 `rounded` 沒有常駐的回歸保護。** `DatePicker`、`CheckboxCard`、`Stat`、`CommandPalette` 改回裸 `rounded` 不會讓任何測試轉紅（M23–M26）。這四個不在 AC-08 的清單內，所以不是 AC 缺口；一條「`src/components` 不得出現裸 `rounded` class」的單元測試可以一次補齊。
- **O-3 AC-09 的常駐測試只涵蓋 `Avatar`。** `Toggle`、pills `Tabs`、`StatusDot`、`SheetSelect` 沒有常駐斷言（M34）；本輪由驗收測試驗過。這些元件本 change 沒有動。
- **O-4 `exports` 的新 key 只由 `verify:treeshake` 保護**（M41），該閘門在 CI 的 `treeshake` job；`pnpm test` 不會發現。
- **O-5 AC-10 的常駐測試以 `:root` 設 `0.5rem` 代替 `violet.css`；AC-20 的 CLI 測試在 CI 的 `test` job 會被略過**（需要 `dist/`）。兩者本輪都以獨立方式驗過，`themeFileToCSS` 層在 CI 有涵蓋。
- **O-6 Storybook 工具列被站台 header 蓋住（既有）。** build 出來的 Storybook 在 1440×900 下，Theme 控制項的位置是 y=6 到 34，而 `#arkite-site-header` 固定在上方 56px，`#root` 的 top 量到 0；Playwright 的滑鼠點擊被 header 攔截，要用鍵盤才開得了選單。`.storybook/` 對 `origin/main` 沒有任何差異，不是本 change 造成的，但它讓 AC-40 描述的操作在這個建置上無法用滑鼠完成，建議另開 issue 並確認 `ui.foson.co` 線上的狀況。
- **O-7 `llms*.txt` 與原始檔是否同步沒有 CI 閘門**（實作者已記錄）。改了 `DESIGN.md` 而沒重跑 build 不會被擋。
- **O-8 AC-39 的範圍。** 比對不含 pseudo-element，也只涵蓋 AC-38 的畫面清單（例如 `Drawer`、`Tooltip`、`CommandPalette` 不在其中；它們的陰影由 AC-15 的瀏覽器測試涵蓋）。

## 未驗證範圍

1. **MR pipeline（AC-36）**：未 push。React 19 矩陣、`types:mixed-major`、`frontend-compliance` 本機也沒有跑。
2. **全新 clone 下的 AC-32**：在 HEAD 的本機工作樹驗證。
3. **Firefox、Safari**：全部瀏覽器驗證只用 Chromium。
4. **各 consumer 的實際畫面**與 changeset「Downstream」段的內容是否仍符合各 repo 現況。
5. **線上文件連結的頁面內容**、`ui.foson.co` 上的 Storybook。
6. **`storybook` vitest project**（不在 CI）沒有跑。
7. **整體觀感**：屬閘門 B 的人工目視。

## 解除 FIX 的條件

1. F-1：七處文字改成實際行為，重新生成 `llms-full.txt`。
2. F-2：修 harness 的長條圖，重跑 `capture.mjs`、`compare.mjs`。
3. 下一輪只需重驗這兩項、`pnpm build` 後生成檔無差異、`format:check`，以及 AC-39 的結果不變；其餘沿用本輪結論。
