# 視覺證據：互動訊號

對應 AC-44（對照截圖）與 AC-45（逐元素比對，作為 AC-33 的機器判定），並附帶 AC-03（外框四邊）、AC-06 後半（沿用瀏覽器預設外框的抽樣）、AC-07（`forced-colors`）的一次性佐證。這個目錄不進 npm 套件（`package.json` 的 `files` 不含 `changes/`）。

作法複製自松煙的 `changes/2026-12-04-default-theme-soot/04-verify/evidence/`（拋棄式 consumer app、打包後的 tarball、真指標與真鍵盤、固定時鐘、轉場歸零），**松煙的目錄沒有任何變動**。本目錄目前的結果是**實作者（S7）跑出的第一版**；依 Plan S7，正式證據由獨立驗證者在被驗證的 commit 上重跑。

## 內容

| 路徑                                    | 是什麼                                                                                                    | 誰判定   |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------- |
| `index.html`、`gallery-<theme>.html`    | 對照頁：每個主題一頁，每個畫面一列、三欄並排（0.23.1／松煙基準／候選版），light 在前、dark 在後           | 人工目視 |
| `screenshots/<package>/<theme>/<mode>/` | 原始截圖，1:1（`deviceScaleFactor` 1）。靜態畫面裁到頁面內容（含開著的浮層），狀態畫面裁到該元素周圍 16px | 人工目視 |
| `computed-style-diff.md`                | AC-33 的機器判定與 AC-45 的對照組；候選版的像素自我檢查                                                   | 機器     |
| `capture.mjs`                           | 建置三組套件 × 兩種樣式表入口的 app、截圖、記錄 computed style、像素自我檢查                              | —        |
| `compare.mjs`                           | 讀 `computed/*.json.gz`，產生 `computed-style-diff.md`；有不允許的差異時 exit 1                           | —        |
| `harness/`                              | 被截圖的 consumer app。所有建置共用同一份原始碼，只有套件與 CSS 入口不同；主題由 URL 決定                 | —        |
| `computed/*.json.gz`                    | 每個元素的原始紀錄（gzip），`compare.mjs` 的輸入；`meta.json.gz` 含版本與自我檢查結果                     | —        |

## 重跑

在 repository 根目錄：

```bash
pnpm build

# 基準一：npm 上的 0.23.1
mkdir -p /tmp/ev-npm && (cd /tmp/ev-npm && npm pack @arkite-ui/core@0.23.1)

# 基準二：松煙合入後、互動訊號之前的 main（origin/main）
git worktree add --detach /tmp/ev-main origin/main
(cd /tmp/ev-main && pnpm install --offline --frozen-lockfile && pnpm build && pnpm pack --pack-destination /tmp/ev-main-pack)

node changes/2026-12-04-interaction-signals/04-verify/evidence/capture.mjs \
  --v0231 /tmp/ev-npm/arkite-ui-core-0.23.1.tgz \
  --soot /tmp/ev-main-pack/arkite-ui-core-0.23.1.tgz
node changes/2026-12-04-interaction-signals/04-verify/evidence/compare.mjs
python3 -I changes/2026-12-04-interaction-signals/04-verify/evidence/shrink-screenshots.py
```

- 全程約 25 分鐘（1,812 張截圖）。最後一步把截圖重新壓成 256 色調色盤 PNG（需要 Pillow），約 18.7 MB → 8.6 MB；這一步有損（median cut、無 dither），只影響人工目視用的檔案，機器判定與像素自我檢查都在壓縮前完成。
- 候選版是 `capture.mjs` 對目前工作樹 `pnpm pack` 的結果；要指定別的 tarball 用 `--candidate`。三組的 `package.json` 版本號都是 `0.23.1`（發版前），以「來源」與「commit」區分。
- 只跑一部分：`--only <package>`、`--theme <name>`、`--page <id>`（都可重複）。`compare.mjs` 需要 `soot` 與 `candidate` 兩組紀錄；`v0231` 沒有時只少一列資訊。
- 不需要安裝任何東西：套件解開成拋棄式 app 裡的 `node_modules/@arkite-ui/core`，peer 以 symlink 指向本 repo 的 `node_modules`。拋棄式 app 建在系統暫存目錄，結束時刪除；`--keep` 保留。

## 三組套件 × 六種主題

| 套件        | 來源                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| `v0231`     | npm 上的 `@arkite-ui/core@0.23.1`                                        |
| `soot`      | `origin/main`（`59db6bf`）build 後 `pnpm pack`：松煙合入後、互動訊號之前 |
| `candidate` | 目前工作樹 `pnpm pack`                                                   |

| 主題                         | 套用方式                                                                                       |
| ---------------------------- | ---------------------------------------------------------------------------------------------- |
| `default`                    | 只 import `styles.css`。0.23.1 的預設主題是紫色，所以這一欄在 0.23.1 是 violet                 |
| `violet`                     | `styles.css` 之後 import `themes/violet.css`；0.23.1 沒有這個檔，用它自己的預設（就是 violet） |
| `neutral`、`ocean`、`forest` | `applyTheme(themePresets.X)`；dark 再 `applyDarkTheme`                                         |
| `brand`                      | `applyTheme(createTheme({ primary: '#2563eb' }))`；dark 再 `applyDarkTheme`                    |

dark 是 `<html>` 上的 `dark` class。視窗 1440×900，只有 Chromium。

## 畫面清單（AC-44）

| 截圖            | 類別 | 內容                                                                                                                                                                                                                                                                                                                                                                             |
| --------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01-sidebar`    | 靜態 | Sidebar 作用中項；收合；`dir="rtl"`                                                                                                                                                                                                                                                                                                                                              |
| `02-rail`       | 靜態 | AdminLayout rail 的作用中群組                                                                                                                                                                                                                                                                                                                                                    |
| `03-navbar`     | 靜態 | Navbar：作用中連結、`NavbarItem` 包連結、圖示加文字；48px 無邊線                                                                                                                                                                                                                                                                                                                 |
| `04-buttons`    | 靜態 | `Button` 七個 variant、disabled；`CopyButton` link 三個 size                                                                                                                                                                                                                                                                                                                     |
| `05-links`      | 靜態 | link 放在一段內文與表格儲存格                                                                                                                                                                                                                                                                                                                                                    |
| `06-form`       | 靜態 | `Input`、錯誤 `Input`、`Select`、兩個清除鈕、`Checkbox`、`Radio`、`Switch`                                                                                                                                                                                                                                                                                                       |
| `07-tabs`       | 靜態 | `Tabs` 三個 variant、`SegmentedControl`                                                                                                                                                                                                                                                                                                                                          |
| `08-calendar`   | 靜態 | `Calendar`；開啟的 `DatePicker`（今天固定為 2026-12-04）                                                                                                                                                                                                                                                                                                                         |
| `09-range`      | 靜態 | 開啟的 `DateRangePicker`，`input` 與 `calendar` 兩個 variant                                                                                                                                                                                                                                                                                                                     |
| `10-tree`       | 靜態 | `Tree` 選取列；`showLines`                                                                                                                                                                                                                                                                                                                                                       |
| `11-data-table` | 靜態 | `DataTable` 選取列                                                                                                                                                                                                                                                                                                                                                               |
| `12-modal`      | 狀態 | 開啟的 `Modal`（開啟時焦點移到關閉鈕，所以不算靜態）                                                                                                                                                                                                                                                                                                                             |
| `f-*`           | 狀態 | 真鍵盤聚焦：Sidebar 另一項、Navbar 作用中連結、七個按鈕、`Input`、錯誤 `Input`、兩個清除鈕、`Checkbox`、`Radio`、`Switch`、原生 `Select`、`Tabs` 三個 variant、`SegmentedControl`、`DatePicker` 日期格、`DateRangePicker`（input variant 開啟）浮層內的日期格、`DataTable` 表頭勾選框、`Modal` 關閉鈕；沿用瀏覽器預設外框的 `Breadcrumb` 連結、`ViewToggle` 選項、`Toast` 關閉鈕 |
| `h-*`           | 狀態 | 真指標 hover：七個按鈕、內文裡的連結、`Tree` 未選取列與選取列                                                                                                                                                                                                                                                                                                                    |
| `x-forced-*`    | 狀態 | `forced-colors: active`（只在 default 主題）：主要按鈕與 `Input` 聚焦                                                                                                                                                                                                                                                                                                            |

每個狀態畫面在截圖前檢查狀態真的成立（聚焦的元素符合 `:focus-visible`、hover 的元素符合 `:hover`）。靜態畫面不成立就中止；狀態畫面在某組套件上無法產生時，記入 `meta.json.gz` 的 `unavailable`（含原因）、不截圖，報告另列一節。本次 0 個。

## 怎麼讀 `computed-style-diff.md`

- **主結果（AC-33）**：`soot` 對 `candidate`，五個 preset 的 light 與 dark、全部靜態畫面。元素依 DOM 順序一對一配對；候選版 `NavbarLink` 內新增的 `<span>`（revision 3，Q13）在基準不存在，以它的 class 辨認後抽出、計為「無法配對的元素」，其餘元素數或標籤序列不一致的畫面整張列為無法配對。
- **比對屬性（19 個）**：`color`、`background-color`、四邊 `border-color`、四角 `border-radius`、`box-shadow`、`outline-style`、`outline-width`、`outline-offset`、`outline-color`、`text-decoration-line`、`font-weight`、`opacity`、`::before` 的摘要（標記畫在這裡）。`outline-color` 與 `outline-offset` 只在任一邊有畫外框時比較：候選版的 focus 寫法在靜止時就把 `outline-color` 設成 `ring`（不畫任何東西，見 `03-build.md` S1 決策 1）。
- **允許的差異**（Proposal AC-33，含 revision 2／3 的補充），每條以候選版元素上的 class 或屬性辨認：`marker`（帶標記 class 的元素的 `::before`：作用中的 Sidebar 項、rail 群組、Navbar 項、Tree 選取列）、`link`（帶連結寫法的元素的 `text-decoration-line`）、`copy-link`（`CopyButton` link 的四角圓角，AC-47）、`today`（`aria-current="date"` 且畫今天外框的日期格）、`active-frame`（有不帶前綴 `outline-2` 的元素的外框屬性與舊的半透明 `box-shadow`：`DateRangePicker` 作用中欄位、開啟時的 `calendar` trigger、已選色票）。其他任何差異判為不允許。
- **品牌主題**（`createTheme('#2563eb')`）以同一套規則另列一行，不計入 AC-33 的判定（AC-33 的範圍是五個 preset）。
- **對照組（AC-45）**：同一套配對跑在聚焦與 hover 的畫面上，必須有差異；為 0 時整份報告無效。逐一列出每張聚焦畫面的差異數；沿用瀏覽器預設外框的三個元素預期為 0。
- **資訊用**：`v0231` 對 `candidate` 的差異數（顏色、圓角等松煙的改變全部算在內，所以很大，不做判定）。
- **候選版的像素自我檢查**：每張鍵盤聚焦畫面在 1:1 截圖上取外框四邊中點（外框筆畫的中心）的像素，必須是 `outline-color`（每個 channel 差 ≤ 24，容許反鋸齒），這是 AC-03 的截圖驗法；每條標記在中心取樣，必須是標記色。

## 第一版結果（S7，候選版 `acd2de0`，2026-12-05；補上 AC-44 缺的三種畫面後重跑）

| 項目                                          | 結果                                                                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-33 判定                                    | **PASS**                                                                                                                                     |
| 靜態畫面（五個 preset × light／dark × 11 張） | 110 張全部配對，8,860 個元素                                                                                                                 |
| 允許的差異                                    | 620：marker 90、link 120、copy-link 120、today 210、active-frame 80                                                                          |
| 不允許的差異                                  | 0                                                                                                                                            |
| 無法配對                                      | 畫面 0 張；元素 60 個，全是候選版 `NavbarLink` 內的 `<span>`（每張 `03-navbar` 6 個）                                                        |
| 品牌主題（`#2563eb`）                         | 124 個差異，0 個不允許                                                                                                                       |
| 對照組（AC-45）：聚焦與 hover 畫面            | 4,833 個差異；352 張聚焦畫面中 36 張為 0，全是沿用瀏覽器預設外框的 `Breadcrumb`、`ViewToggle`、`Toast` 關閉鈕（兩邊都是 `auto`，AC-06 後半） |
| 無法產生的狀態畫面                            | 0（三組套件都產生了全部畫面）                                                                                                                |
| 資訊用：0.23.1 對候選版                       | 42,660 個差異（含松煙的顏色、圓角等全部改變），604 張全部配對                                                                                |
| 外框四邊中點（AC-03，候選版）                 | 312／312 張聚焦畫面四邊都是 `outline-color`                                                                                                  |
| 標記像素（候選版）                            | 108／108 條標記中心是標記色                                                                                                                  |
| `forced-colors`（AC-07）                      | 候選版 `x-forced-button`、`x-forced-input` × light／dark：被聚焦元素 `solid 2px`；松煙基準同一畫面 `none 0px`                                |

## 需要人工目視的部分

機器只判定「靜態畫面的差異都在允許清單內」與「聚焦、hover 確實有變化」。以下要人看：

1. **focus 外框看不看得見**：`gallery-default.html` 的 `f-button-*`、`f-input`、`f-input-error`、兩個清除鈕、`f-checkbox`、`f-radio`、`f-switch`、`f-select`、`f-tab-default`／`f-tab-pills`／`f-tab-underline`、`f-segmented`、`f-datepicker-day`、`f-range-day`、`f-modal-close`、`f-navbar-active`（外框只框文字、上緣沒有被切掉），每個主題各看一次，dark 尤其看 violet。
2. **錯誤欄位聚焦**：`f-input-error`，外框赭色、邊線維持紅色。
3. **目前位置**：`01-sidebar`（展開、收合、RTL 的右緣）、`02-rail`、`03-navbar`（貼 Navbar 底緣、巢狀只有一條、圖示與文字之間有空白）。
4. **Tree**：`10-tree`、`h-tree-selected`（hover 中的選取列，neutral dark 是已知的 2.95:1）。
5. **連結**：`05-links`、`h-link-inline`、`04-buttons` 的 `CopyButton` link 盒子。
6. **今天**：`08-calendar`、`09-range`（今天在範圍內時外框與範圍底色並存）。
7. **主要按鈕 hover**：`h-button-primary`，只有 default light 變亮，其他主題與 soot 欄相同。
8. **`forced-colors`**：`x-forced-button`、`x-forced-input`。
9. **品牌主題**：`gallery-brand.html` 的 focus 外框是品牌藍。

## 已知限制

1. **只有 Chromium**（Playwright 1.58.2），視窗 1440×900、`deviceScaleFactor` 1。Firefox、Safari 沒有跑。
2. **字型**：截圖機器沒裝 Inter 時會落到系統字型；三組在同一台機器上跑，彼此一致，跨機器重跑的截圖不適合做像素比對。
3. **動畫與轉場時間設為 0**；三組套同一條規則。
4. **`ColorPicker` 的已選色票沒有畫面**（AC-44 沒有列；AC-33 的允許規則仍涵蓋它）。
5. **AC-46 的五條建置路徑沒有在這裡重跑**；S3 已以候選版的 tarball 跑過（`03-build.md` S3）。
6. **`v0231` 欄的 `default` 與 `violet` 是同一個外觀**（0.23.1 的預設就是 violet）。
7. 逐元素比對不涵蓋 `::after`、`::placeholder`，也不涵蓋畫面清單以外的元件；`::before` 只記錄邊線的寬與色。
