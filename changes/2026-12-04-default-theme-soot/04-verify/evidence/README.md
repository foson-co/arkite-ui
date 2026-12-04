# 視覺證據：預設主題改為「松煙」

對應 AC-38（對照截圖集）與 AC-39（逐元素 computed style 比對）。這個目錄不進 npm 套件（`package.json` 的 `files` 不含 `changes/`）。

本目錄目前的截圖與報告是**實作者準備腳本時跑出來的第一版**。依 Plan S8，正式證據由獨立驗證者在被驗證的 commit 上重跑產生；重跑會覆寫 `screenshots/`、`index.html`、`computed-style-diff.md`。

## 內容

| 路徑                          | 是什麼                                                                                                  | 誰判定   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- | -------- |
| `index.html`                  | 對照頁：每個畫面一列，三欄並排（基準 0.23.1／預設主題／預設主題加 `violet.css`），light 在前、dark 在後 | 人工目視 |
| `screenshots/<build>/<mode>/` | 原始截圖。整頁是 1440×900；`03-buttons-hover-*`、`03-buttons-focus-*` 是單顆按鈕的裁切圖（原因見下）    | 人工目視 |
| `computed-style-diff.md`      | AC-39 的機器判定結果：逐元素比對基準與「預設主題加 `violet.css`」                                       | 機器     |
| `capture.mjs`                 | 建置三組 app、截圖、記錄每個元素的 computed style                                                       | —        |
| `compare.mjs`                 | 讀 `computed/*.json.gz`，產生 `computed-style-diff.md`；有不允許的差異時 exit 1                         | —        |
| `harness/`                    | 被截圖的 consumer app。三組建置共用同一份原始碼，只有套件版本與 CSS 入口不同                            | —        |
| `computed/`（不提交）         | 每個元素的原始紀錄，數 MB；`compare.mjs` 的輸入                                                         | —        |

## 重跑

在 repository 根目錄：

```bash
pnpm build

# 基準：npm 上的 0.23.1 tarball（放在 repo 外）
mkdir -p /tmp/arkite-baseline && (cd /tmp/arkite-baseline && npm pack @arkite-ui/core@0.23.1)

node changes/2026-12-04-default-theme-soot/04-verify/evidence/capture.mjs \
  --baseline /tmp/arkite-baseline/arkite-ui-core-0.23.1.tgz
node changes/2026-12-04-default-theme-soot/04-verify/evidence/compare.mjs
```

- 全程約一分半鐘。`capture.mjs` 會 `pnpm pack` 目前的工作樹當候選版；要指定別的 tarball 用 `--candidate`。
- 基準也可以不經 npm：`git worktree add <dir> v0.23.1`，在裡面 build 後 `pnpm pack`，把產出的 tarball 傳給 `--baseline`。
- 只跑一部分：`--only violet`、`--page buttons`（都可重複）。只重跑部分建置時，`compare.mjs` 仍需要三組的 `computed/*.json.gz` 都在。
- 不需要安裝任何東西：候選版與基準都解開成拋棄式 app 裡真正的 `node_modules/@arkite-ui/core`，peer 以 symlink 指向本 repo 的 `node_modules`（與 `scripts/verify-tree-shaking.mjs` 同一種作法）。拋棄式 app 建在系統暫存目錄，結束時刪除；`--keep` 可保留。

## 三組建置

| 名稱       | 套件                                    | CSS 入口                                                                    |
| ---------- | --------------------------------------- | --------------------------------------------------------------------------- |
| `baseline` | `@arkite-ui/core@0.23.1`                | `@import '@arkite-ui/core/styles.css'`                                      |
| `default`  | 候選版（目前工作樹 `pnpm pack` 的結果） | `@import '@arkite-ui/core/styles.css'`                                      |
| `violet`   | 候選版                                  | `styles.css` 之後 `@import '@arkite-ui/core/themes/violet.css'`（文件寫法） |

候選版的 `package.json` 版本號在發版前仍是 `0.23.1`，所以報告裡三組都顯示 `@arkite-ui/core@0.23.1`；以「來源」與「commit」欄區分。

## 畫面清單（對應 AC-38）

| 截圖                                 | AC-38 的項目                                               | 狀態怎麼產生                                         |
| ------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------- |
| `01-orders`                          | 原型的訂單頁                                               | 靜態。見「已知限制」第 1 點                          |
| `02-cards`                           | `Card` 與 `StatCard` 各 variant                            | 靜態                                                 |
| `03-buttons`                         | `Button` 全部 variant 的常態，加上四種尺寸與 disabled      | 靜態                                                 |
| `03-buttons-hover-<variant>`（7 張） | `Button` 的 hover                                          | 真的把指標移上去                                     |
| `03-buttons-focus-<variant>`（7 張） | `Button` 的 focus-visible                                  | 真的按 Tab                                           |
| `04-form-input-focus`                | `Input` focus、`Checkbox`、`Toggle`（`Switch`）            | 按 Tab 讓第一個輸入框取得焦點                        |
| `04-form-combobox-open`              | 開啟的 `Select`                                            | 點開 `Combobox`。見「已知限制」第 2 點               |
| `05-data-table`                      | `DataTable` 選取列                                         | `defaultSelectedRows`                                |
| `05-data-table-column-menu`          | `DataTable` 欄位選單 hover                                 | 點開欄位選單、指標移到第一項                         |
| `06-tabs`                            | `Tabs` 三個 variant、`SegmentedControl`（加 `ViewToggle`） | 靜態                                                 |
| `07-feedback`                        | `Alert`、`Badge`、`Toast` 的四種狀態                       | 載入時送出四則不會自動消失的 toast                   |
| `08-modal`                           | `Modal`                                                    | `open`                                               |
| `09-popover`、`10-dropdown-menu`     | `Popover` 與 `DropdownMenu`                                | `defaultOpen`                                        |
| `11-sidebar`                         | `Sidebar` 的作用中項                                       | `active`                                             |
| `12-calendar`                        | `Calendar` 與 `DatePicker`                                 | 時鐘固定在 2026-12-04；`DatePicker` 以 `defaultOpen` |
| `13-charts`                          | 五色圖表、`StatusDot`                                      | 靜態（長條與折線各一組）                             |

每張都有 light 與 dark，三組建置各一份：29 張 × 2 × 3 ＝ 174 個檔案。

`capture.mjs` 在截 `13-charts` 之前會檢查五根長條真的畫出來（恰好 5 個、寬高都 ≥ 24px、背景不是透明），不符合就中止。這張圖的第一版長條高度是 0，而元素仍在 DOM 裡，逐元素比對照樣通過。

hover 與 focus-visible 一次只能有一個元素處於該狀態，所以每個 variant 各截一張、裁到按鈕周圍 16px，在 `index.html` 裡排成一列。這兩組的 computed style 紀錄也只取該按鈕。

## 怎麼讀 `computed-style-diff.md`

- 比的是 `baseline` 對 `violet`。兩邊渲染同一份 harness，元素依 DOM 順序一對一配對；元素數或標籤序列不一致的畫面會列為「無法配對」，不做寬鬆比對。
- 每個元素比 12 個屬性：`color`、`background-color`、四邊 `border-color`、四角 `border-radius`、`outline-color`、`box-shadow`。
- **允許的差異只有一種**：harness 裡標了 `data-ev="card-noshadow"` 的元素（沒傳 `shadow` 的 `Card` 根元素）的 `box-shadow`。其他任何差異都會讓結果是 FAIL。
- **對照組**：同時比 `baseline` 對 `default`（不加 `violet.css`），這一組必須有差異。它如果是 0，代表比對器看不到變化，主結果不可信。
- 元件內部自己渲染、沒傳 `shadow` 的 `Card` 沒有標記，出現時會被列為「不允許」——那是要人看的訊號，不是自動放行。目前的畫面清單沒有這種情況。

## 需要人工目視的部分

機器只證明「加了 `violet.css` 之後跟 0.23.1 一樣」。以下是 Proposal 指名要人看、機器不判定的：

1. **整體觀感**：`default` 欄是不是要的松煙。Proposal 坑 1、2 指出原型畫面與實作結果不同（陰影當時沒生效、圓角是 2px／0px／4px 混合），這一欄才是真正落地的樣子。看 `01-orders` 與 `02-cards`。
2. **主色當訊號變弱（坑 15）**：`11-sidebar` 的作用中項、`05-data-table` 的選取列、`12-calendar` 的今天與選取日、`06-tabs` 的選中項，在 `default` 欄是否仍然看得出來。
3. **light 模式主要按鈕的 hover（D13）**：`03-buttons-hover-primary` 與常態的差距（計算值 1.08:1）。
4. **focus 指示（D5）**：`03-buttons-focus-*` 與 `04-form-input-focus` 的赭色外框看不看得見。這是既有落差，本 change 不修，但要知道它的樣子。
5. **`accent` 改暖中性（D8）**：`05-data-table-column-menu` 被 hover 的那一項。
6. **圖表色（D9）**：`13-charts` 的赭色 `chart-1` 與橄欖 `chart-3` 放在一起好不好看；dark 尤其要看。
7. **狀態色搭暖中性色（D7）**：`07-feedback`。
8. **dark 模式**：以上每一項的 dark 版。

## 已知限制

1. **訂單頁不是原型的原始碼。** 原型（`theme-lab`）不在這個 repository 裡。`01-orders` 是依 Proposal 2.2 坑 3 列的元件清單（`PageHeader`、`StatCard`、underline `Tabs`、`FilterBar`、`DataTable`、`Card`、`Alert`、`Badge`）重新組的，版面與資料不保證與原型逐像素相同。
2. **「開啟的 `Select`」截不到。** `Select` 是原生 `<select>`，展開的選單由作業系統繪製，不在頁面截圖內，也沒有 computed style 可讀。改以 `Combobox` 的開啟狀態代替（AC-15 的浮層清單有它），`Select` 本身以收合狀態出現在同一頁。
3. **用的是獨立的 harness，不是 Storybook。** Design 9.3 寫的是「以 `git worktree` 取 `v0.23.1` 後 build Storybook」。改用 harness 的原因：兩個版本的 story 原始碼不同（本 change 改了 10 處 story 的 class 與 `Card` story 的預設參數），拿 story 對 story 會把 story 自己的差異混進 AC-39 的結果；harness 讓三組建置只差在套件與 CSS 入口，而且測到的是打包後的 tarball，也就是 consumer 實際拿到的東西。代價是畫面清單是另外寫的，不是既有的 story。
4. **Storybook 工具列（AC-40）不在這裡。** 這組證據不啟動 Storybook。
5. **字型**：截圖機器沒裝 Inter 時會落到系統字型。三組建置在同一台機器上跑，彼此一致；跨機器重跑的截圖不適合做像素比對。
6. **只有 Chromium**，視窗 1440×900、`deviceScaleFactor` 1。
7. **動畫與轉場時間設為 0**，避免截到轉場中途。三組建置套同一條規則。
8. **`computed-style-diff.md` 不涵蓋 pseudo-element**（`::before`、`::after`、`::placeholder`），也不涵蓋畫面清單以外的元件。
