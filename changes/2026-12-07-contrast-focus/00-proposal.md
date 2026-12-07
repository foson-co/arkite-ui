# 00 Proposal：對比與 focus 收尾

revision: 2

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                       | 受影響下游                                                   |
| -------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1        | 2026-12-07 | 初版                                                                                                                                                                                                                       | —                                                            |
| 2        | 2026-12-07 | S0 spike 推翻 D7（Radix 選單指標移入的項目在 Chromium／WebKit 多數情境符合 `:focus-visible`）；閘門 A 回補裁決採 D7 退路「Radix 高亮即出框」，改寫坑 7、D7、AC-18；附錄 A 第 12 列加固定欄的已知限制（Wilson，2026-12-07） | Design rev 2（2.1、3.1、3.5、第 6 節）、Plan rev 2（S0、S4） |

## 1. 需求理解

### 使用情境

1. **鍵盤使用者在選單裡移動**（#10）：在 `DropdownMenu`、`Combobox`、`CommandPalette` 按方向鍵時，目前所在的項目只靠 `bg-secondary` 底色標示，對選單底色只有 1.08 到 1.28:1。使用者看不出按 Enter 會執行哪一項。
2. **低視力使用者找輸入框**（#11）：`Input`、`Select`、未勾選的 `Checkbox`、`Radio`、關閉的 `Switch` 都靠 `input` 色的邊線或軌道辨識，對頁面只有 1.21 到 1.76:1，低於 WCAG 2.2 SC 1.4.11 的 3:1。白底上的空白輸入框幾乎看不到外框。
3. **鍵盤使用者在整頁 Tab**（#15）：0.24.0 讓約 35 個檔案改用元件庫的 2px 赭色（品牌主題是主色）外框，其餘 50 處（19 個檔）仍是瀏覽器預設外框。同一頁上兩種外觀交替出現；`ImageUpload` 的圖片操作鈕被聚焦時**整個看不見**（第 2.3 節坑 6）。
4. **使用 violet、ocean、forest 的產品**（#16）：`link` 樣式的文字鈕、日期選擇器的「今天」、Sidebar 作用中項的文字是主色，在 violet dark 只有 3.84:1，ocean light 4.46:1、forest light 4.41:1，低於內文的 4.5:1。

### 為什麼有價值

- Arkite UI 是 Ark 系列 SaaS 後台的共用元件庫；付費客戶的採購常帶無障礙檢核（WCAG 2.1／2.2 AA）。這四項都是自動檢測工具（axe、Lighthouse）或人工稽核會直接列出的項目，修在元件庫一次，所有 consumer 升版就拿到。
- #15 的前提是「先保證外框在每個主題都看得見」：`createTheme()` 產生的品牌主題，主色偏亮時外框不到 3:1（ark-shield 的 `#10b981` 是 2.59:1）。0.24.0 因此刻意把這 50 處留在瀏覽器預設外框（互動訊號 D7）。本 change 必須先解決這個前提，才能統一外觀。

### 期望結果

1. 選單類元件被鍵盤移到的項目，有一個對選單底色 ≥ 3:1 的非底色訊號。
2. 五個 preset 的 light 與 dark、以及任何 `createTheme()` 主題，表單控制項的邊界對 `background` 與 `card` ≥ 3:1。
3. 元件庫內沒有任何可聚焦元素停在瀏覽器預設外框；`createTheme()` 主題的 focus 外框對底色 ≥ 3:1。
4. 五個 preset 與任何 `createTheme()` 主題，主色畫的文字對 `background`、`card`、`muted` ≥ 4.5:1，且按鈕的主色與文字色不變。

### 明確不在本 change（non-goals）

- 選單項目與按鈕的**滑鼠 hover** 外觀。按鈕的 hover 屬 `2026-12-07-hover-signals`（#13，新增 `--color-secondary-hover`）；選單的底色（鍵盤高亮與指標 hover 共用）本 change 維持不動，是否改用 `--color-secondary-hover` 見待問 Q7。本 change 只加「鍵盤所在」的訊號。
- `FileUpload` 的隱藏檔案輸入與拖放區（drop zone）的 focus 外框：歸 `2026-12-07-a11y-semantics`（#19，其決策 D12）。同檔的檔案移除鈕仍屬本 change（附錄 A 第 28 列）。
- 主要按鈕 hover 與 `createTheme()` 的 hover 文字對比（#17、#20，屬 hover-signals）。
- `gradient` variant（#9，屬 hover-signals）。
- `Tree` 的鍵盤模型（展開鈕是否該在 Tab 順序中）、`AdminLayout` 的巢狀互動元素（#12）。本 change 只改外觀，不改 Tab 順序。
- `secondary`、`border`、`muted` 等 `input` 以外的中性 token；裝飾性的 `border` 髮絲線不需 3:1。
- JS 端的 `@arkite-ui/core/tokens`（`SemanticColors` 沒有 `input`、`ring`，不新增 `link`）。
- 以 `--color-primary` 直接設在 `<body>` 以下元素的品牌色（0.24.0 已列為不支援，#20 處理）。
- WCAG 2.4.13（AAA）不對外宣稱。

## 2. 現況與落差

所有對比數字以 WCAG 相對亮度計算；除特別註明，都是 **8-bit 實際畫出的顏色**（HSL token 先轉成 0–255 整數，與瀏覽器相同）。量測腳本以 repo 的 `src/theme/presets.ts`、`src/theme/contrast.ts`、`src/theme/create-theme.ts` 為輸入（session scratch，不在 repository）。與 issue #16 表格的數字逐一相符（issue 用的也是 8-bit）。

### 2.1 #10 選單的鍵盤高亮

| 元件                              | 現行作法                                                                                                                                         | 檔案／symbol                                                                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DropdownMenu` 四種項目           | Radix 把 DOM focus 移到項目上（指標移入也會），項目 `outline-none focus:bg-secondary`                                                            | `src/components/dropdown-menu/DropdownMenu.tsx` `DropdownMenuItem`、`DropdownMenuCheckboxItem`、`DropdownMenuRadioItem`、`DropdownMenuSubTrigger` |
| `DropdownMenu` `destructive` 項目 | `focus:bg-destructive/10`                                                                                                                        | 同上 `DropdownMenuItem`                                                                                                                           |
| `Combobox` 選項                   | DOM focus 留在搜尋輸入，`aria-activedescendant` 指向選項；`highlightedIndex` 被方向鍵**與** `onMouseEnter` 改變；`isHighlighted && bg-secondary` | `src/components/combobox/Combobox.tsx` `highlightedIndex`                                                                                         |
| `CommandPalette` 項目             | cmdk 的 `data-selected`（指標移入也會選取），`data-[selected=true]:bg-secondary`                                                                 | `src/components/command-palette/CommandPalette.tsx` `CommandItem`                                                                                 |

選單底色都是 `card`（`DropdownMenuContent`、`Combobox` 浮層、`CommandPalette` 根元素）。

| Preset  | 模式  | `secondary` 對 `card` | `destructive/10` 合成後對 `card` | `ring` 對 `card` | `ring` 對 `secondary` |
| ------- | ----- | --------------------- | -------------------------------- | ---------------- | --------------------- |
| default | light | 1.16                  | 1.17                             | 4.46             | 3.84                  |
| default | dark  | 1.21                  | 1.08                             | 6.82             | 5.64                  |
| violet  | light | 1.10                  | 1.17                             | 5.11             | 4.66                  |
| violet  | dark  | 1.17                  | 1.07                             | 3.55             | 3.03                  |
| neutral | light | 1.10                  | 1.17                             | 12.95            | 11.80                 |
| neutral | dark  | 1.23                  | 1.07                             | 16.57            | 13.48                 |
| ocean   | light | 1.09                  | 1.17                             | 4.59             | 4.19                  |
| ocean   | dark  | 1.24                  | 1.07                             | 5.84             | 4.69                  |
| forest  | light | 1.08                  | 1.17                             | 4.51             | 4.16                  |
| forest  | dark  | 1.28                  | 1.07                             | 7.33             | 5.71                  |

（本表為浮點計算，與 8-bit 相差 ≤ 0.03。）`ring` 對 `card` 與 `secondary` 在十個主題都 ≥ 3:1，所以「以 `ring` 色外框標示鍵盤所在」在 preset 內可行；`createTheme()` 主題要靠 D1。

### 2.2 #11 表單控制項的邊界

`border-input` 用在 32 處（`Input`、`Textarea`、`Select`、`SearchInput`、`NumberInput`、`PinInput`、`TagInput`、`Combobox` trigger、`SheetSelect`、`DatePicker`、`DateRangePicker`、`ColorPicker`、`FilterBar`、`Pagination` 的每頁筆數、`Checkbox`、`CheckboxCard`、`Radio`、`DataTable` 與 `Tree` 的勾選框、`TenantSwitcher` 搜尋框），以及 `Button`／`CopyButton` 的 `outline` variant、`ViewToggle` 與 `SegmentedControl` 的外框；`bg-input` 用在 `Toggle`（`Switch`）關閉時的軌道（`src/components/toggle/Toggle.tsx`）。

| Preset  | 模式  | 現行 `input`  | 對 `background` | 對 `card` | 對 `muted` | 建議值（D8）  | 建議值對 `background`／`card`／`muted`（8-bit） |
| ------- | ----- | ------------- | --------------- | --------- | ---------- | ------------- | ----------------------------------------------- |
| default | light | `35 10% 80%`  | 1.58            | 1.58      | 1.43       | `35 10% 53%`  | 3.44／3.44／3.10                                |
| default | dark  | `24 7% 25%`   | 1.76            | 1.64      | 1.45       | `24 7% 44%`   | 3.74／3.46／3.06                                |
| violet  | light | `220 13% 91%` | 1.24            | 1.24      | 1.13       | `220 13% 57%` | 3.34／3.34／3.04                                |
| violet  | dark  | `220 15% 22%` | 1.45            | 1.35      | 1.15       | `220 15% 48%` | 3.79／3.52／2.99                                |
| neutral | light | `220 13% 91%` | 1.24            | 1.24      | 1.13       | `220 13% 57%` | 3.34／3.34／3.04                                |
| neutral | dark  | `220 15% 20%` | 1.41            | 1.32      | 1.21       | `220 15% 45%` | 3.58／3.32／3.07                                |
| ocean   | light | `210 18% 90%` | 1.23            | 1.26      | 1.15       | `210 18% 56%` | 3.25／3.33／3.05                                |
| ocean   | dark  | `210 18% 20%` | 1.44            | 1.34      | 1.23       | `210 18% 44%` | 3.62／3.36／3.07                                |
| forest  | light | `150 12% 90%` | 1.21            | 1.24      | 1.11       | `150 12% 52%` | 3.28／3.34／3.02                                |
| forest  | dark  | `150 15% 20%` | 1.52            | 1.39      | 1.22       | `150 15% 42%` | 3.86／3.53／3.09                                |

建議值的選法：保持色相與飽和度，只移動明度（light 變深、dark 變淺），取「對 `background`、`card`、`muted` 都 ≥ 3:1」的最小整數步（浮點），留給 8-bit 捨入的餘量。保證範圍是 `background` 與 `card`（D9）；`muted` 欄只有 violet dark 2.99 未達，列為資訊。`Switch` 的白色滑塊（`background`）對新軌道 3.25 到 3.86:1。

`createTheme()` 的中性色取自 `violetTheme`（`src/theme/create-theme.ts` 的 `...violetTheme.light`），所以 violet 的 `input` 一改，全部品牌主題的 `input` 也跟著改（第 2.3 節坑 2）。

### 2.3 #15 仍是瀏覽器預設外框的元素

完整清單見**附錄 A**：50 處、19 個檔（issue 估約 40 處、15 個檔）。以原始碼掃描（session scratch 的 JSX 標籤擷取腳本）找出 `<button>`、`<a>`、可聚焦的 `<input>`、`tabIndex={0}` 的元素中沒有任何 focus class 的，再逐一人工確認，排除：`tabIndex={-1}`（`PasswordInput` 切換鈕、`NumberInput` 增減鈕、`FileTrigger` 的輸入）、以 `peer`／`has-` 由外層畫框的隱藏輸入（`Checkbox`、`Radio`、`Toggle`、`CheckboxCard`、`ColorPicker`）、className 為變數但已含 focus 作法的（`SidebarItem`、`AdminLayout` 導覽列、`NavbarLink`）、屬 #19 的 `FileUpload` 隱藏輸入與拖放區。

現行行為的證據：`src/theme/focus-composite.style.test.tsx` 的 `elements left on the browser default outline` 斷言 Tree 列與 DataTable 排序鈕的 `outline-style` 不為 `none`（Chromium 的瀏覽器預設是 `auto`）。`DESIGN.md` 的 Interaction signals「Exceptions」段落寫明約四十個元素保留瀏覽器外框。

### 2.4 #16 主色當文字色

| Preset  | 模式  | `primary`      | 對 `background` | 對 `card` | 對 `muted` | `primary-foreground` 對 `primary` |
| ------- | ----- | -------------- | --------------- | --------- | ---------- | --------------------------------- |
| default | light | `24 10% 13%`   | 16.07           | 16.07     | 14.46      | 15.12                             |
| default | dark  | `40 15% 94%`   | 16.19           | 15.02     | 13.30      | 15.42                             |
| violet  | light | `250 100% 65%` | 5.11            | 5.11      | 4.66       | 5.11                              |
| violet  | dark  | `250 100% 67%` | **3.84**        | **3.57**  | **3.03**   | 4.64                              |
| neutral | light | `220 9% 20%`   | 12.95           | 12.95     | 11.80      | 12.95                             |
| neutral | dark  | `0 0% 98%`     | 17.74           | 16.57     | 15.27      | 16.98                             |
| ocean   | light | `210 100% 45%` | **4.46**        | 4.57      | **4.19**   | 4.59                              |
| ocean   | dark  | `210 100% 60%` | 6.27            | 5.84      | 5.35       | 7.14                              |
| forest  | light | `152 60% 33%`  | **4.41**        | **4.49**  | **4.07**   | 4.51                              |
| forest  | dark  | `152 60% 48%`  | 7.98            | 7.33      | 6.42       | 9.32                              |

主色畫的**文字**（不含圖示、標記、邊框）共 10 處：`src/utils/link-text.ts` 的 `linkText`（`Button`、`CopyButton` 的 `link` variant，`DatePicker` 的「今天」、`DateRangePicker` 兩個「今天」）、`Calendar`／`DatePicker`／`DateRangePicker` 今天的日期數字（`text-primary font-medium`）、`SidebarItem` 作用中（`bg-primary/5 text-primary`，`src/components/sidebar/Sidebar.tsx`）、`NavbarItem` 作用中（`src/components/navbar/Navbar.tsx`）、`Steps` 目前步驟的數字（`src/components/steps/Steps.tsx`）。其餘 `text-primary` 是圖示（勾號、地球、篩選圖示），適用 3:1，十個主題 `primary` 對 `card` 最低 3.57，不在範圍。

`createTheme()`：8192 個主色（4096 個三位 hex × light／dark）有 **3935 個**主色對 `background` 或 `card` 不到 4.5:1，加上 `muted` 是 4434 個。實際 consumer：ark-crm `#2563eb` dark 對 `card` 4.29、`muted` 3.66；mutant-go `#4263EB` dark 對 `muted` 4.03；ark-shield `#10b981` light 2.59。

### 2.5 naive 假設會踩的坑

**坑 1：violet dark 不可能「只改 `primary`」。** violet dark 的 `primary` 同時是白字按鈕的底色。白字要 4.5:1，主色亮度必須 ≤ 0.183；當文字對 `background`（亮度 0.0099）要 4.5:1，主色亮度必須 ≥ 0.220。兩者矛盾，沒有任何一個顏色同時滿足。把主色調亮到 `250 100% 72%`（文字 4.93:1）會讓白字按鈕掉到 3.61:1，只能把 `primary-foreground` 改成黑字——violet dark 的所有主要按鈕從白字變黑字。所以 #16 需要一個獨立的文字色（D10）。

**坑 2：改 violet 就是改每一個品牌主題。** `createTheme()` 展開 `violetTheme.light`／`.dark` 作為中性色，`src/theme/create-theme.test.ts` 的 `createTheme is stable across the default-theme change (vs v0.23.1)` 以 `src/theme/__fixtures__/create-theme-0.23.1.ts` 鎖定輸出逐字等於 0.23.1，`cli/theme.test.ts` 鎖定 CLI 輸出。松煙 AC-19 是已核准、已發佈的承諾。#11 若要涵蓋品牌主題、#15 若要保證品牌主題的外框，都必須修訂這個承諾（D1）。

**坑 3：`violet.css` 不再是 0.23.1 的還原檔。** `src/theme/presets.test.ts` 的 `violet is the v0.23.1 default theme, token for token`、`src/theme/violet-sync.test.ts`、`src/theme/violet-theme.style.test.tsx` 把 violet 鎖在 0.23.1；`MIGRATION.md` 與 `DESIGN.md` 對外說「載入 `violet.css` 還原舊外觀」。#16 點名 violet dark，所以 violet 必須改（D15）。

**坑 4：瀏覽器預設外框換成 `ring` 色，在選取的 Tree 列上會更差。** Tree 選取列的底是 `accent`。`ring` 對 `accent`：violet light 2.56、violet dark 2.88、neutral 2.87／2.85、ocean 1.93／1.61、forest 1.77／1.02。畫在列外側的外框沒問題（落在 `card` 上），但列內的展開鈕（`Tree.tsx` 的 toggle `<button>`）在選取列裡被聚焦時，外框落在 `accent` 上，五個 preset 不到 3:1（D4）。

**坑 5：全寬的列會被裁掉。** `DataTable` 可點擊的列（`<tr tabIndex={0}>`）放在 `Table` 的捲動外層（`overflow-x`）裡，`TenantSwitcher` 選項是浮層裡無內距的全寬列，`CollapsibleSection` 標題鈕撐滿外框。外推或緊貼（`outline-offset` 2px／0）的左右兩邊會被 `overflow` 裁掉。需要第三種幾何「內縮」（`outline-offset: -2px`），對比改量元素自己的底色（D3）。

**坑 6：`ImageUpload` 的圖片操作鈕被聚焦時看不見。** 「更換」「移除」與多圖模式的移除鈕放在 `opacity-0 group-hover:opacity-100` 的遮罩裡（`src/components/file-upload/ImageUpload.tsx`）。鍵盤 Tab 進去，按鈕在 Tab 順序中，但遮罩仍是 `opacity: 0`，連瀏覽器預設外框都看不見（SC 2.4.7 失敗，不只是外觀不一致）。遮罩下是任意圖片，`ring` 色無法保證 3:1（D4、D5）。

**坑 7：Radix 選單的指標移入也是 DOM focus。**（rev 2：S0 spike 已證實以 `:focus-visible` 區分**不可行**——Radix 的 trigger 在 `pointerdown` 呼叫 `preventDefault()`，項目以程式 `focus()` 移入；Chromium 只在「前一次 focus 由指標點擊可聚焦元素造成」時不判定為 focus-visible，新頁面、點空白處、重開選單都判定為是，WebKit 一律判定為是。依 D7 改走退路，詳見 `03-build.md` S0 spike (1)。以下為 rev 1 的原始敘述。） `DropdownMenu` 的 `focus:bg-secondary` 同時是 hover 外觀。若把鍵盤訊號寫成 `focus:`，滑鼠移過就會出外框。要分開只能靠 `:focus-visible`：Chromium 對「指標操作後由程式移入的 focus」不判定為 focus-visible、對方向鍵後的則判定。這需要實測（Plan S0 的 spike），不成立時的退路見 D7。`Combobox` 與 `CommandPalette` 的 DOM focus 留在輸入框，選項沒有 `:focus-visible` 可用。

**坑 8：`createTheme()` 調深的 `ring` 若只看四種底色，Toast 上可能不夠。** Toast 的關閉與動作鈕畫在 `success-soft` 等四種淡色底上。preset 的 `ring` 對這八種底色最低 3.03（violet dark），都達標；`createTheme()` 的調整演算法若只看四種，理論上可能漏。把八種都納入只多改 9 個主色（2863 → 2872），所以 D1 的演算法以八種底色為準。

**坑 9：新增 token 時，`applyTheme()` 會留下舊值。** `applyTokens()`（`src/theme/apply-theme.ts`）只寫入 token 物件裡有的 key。若 `link` 是選用的，先 `applyDarkTheme(violet)`（有 `link`）再 `applyDarkTheme(ocean)`（沒有）會留下 violet 的 `--link`，ocean dark 的連結變紫色。必須在 token 缺少 `link` 時移除 `--link`（AC-33）。

**坑 10：預設主題的 `:root` 不能寫 `--link`。** 0.24.0 的 consumer 以 `theme apply` 產生並提交的品牌 CSS 只覆寫 `--primary` 等既有 token。若 `index.css` 的 `:root` 定義了 `--link: 24 10% 13%`（墨色），升版後品牌主題的連結會變成墨色。所以 `--color-link` 必須以 `var(--link, var(--primary))` 退回主色，`:root` 與 `.dark` 不寫 `--link`（AC-34）。

**坑 11：先前 change 的常駐測試鎖住了現狀。** `src/theme/focus-source.test.ts` 的 `NO_OUTLINE_BY_DESIGN`（9 處，`the exception tables are exactly appendix C` 斷言）、`focus-composite.style.test.tsx` 的 `elements left on the browser default outline`、互動訊號 AC-31 的「五個 preset 全部 token 逐字相同」（`interaction-baseline.style.test.tsx`）都會因本 change 而失敗。它們要依本 change 的裁決改寫，不是「修測試讓它綠」。

**坑 12：`ring` 外框在圖片遮罩、選取列以外，`input` 變深還會改到不是輸入框的東西。** `outline` 按鈕、`CopyButton` `outline`、`ViewToggle` 與 `SegmentedControl` 的外框都用 `border-input`，D8 會讓它們的邊線一起變深。這是可見改變（第 3.3 節）。

### 2.6 Consumer 影響面

| 會看到的改變                                                                                               | 誰                                                                                               |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 輸入框、勾選框、單選、Switch 軌道、`outline` 按鈕、`ViewToggle`、`SegmentedControl` 的邊線明顯變深         | 全部（五個 preset、`createTheme()` 主題）                                                        |
| 附錄 A 的 50 處由瀏覽器外框改為元件庫外框（2px、`ring` 色）；滑鼠點擊按鈕類不再留外框                      | 全部                                                                                             |
| 選單、Combobox、CommandPalette 被高亮的項目（鍵盤或指標）多一個 `ring` 色外框                              | 全部                                                                                             |
| violet dark、ocean light、forest light 的連結與目前位置文字變亮／變深一點                                  | 用這三個 preset 的                                                                               |
| `createTheme()` 的輸出改變：`input` 一律變深；主色偏亮時 `ring` 變深；主色當文字不到 4.5:1 時多一個 `link` | 全部品牌 consumer。已提交 `theme apply` 產物的（如 ark-crm 的 `arkite-theme.css`）要重跑才會拿到 |
| `ThemeTokens` 多一個選用的 `link`；Tailwind 多一個 `text-link` 等 utility                                  | 自己組 `ThemeTokens` 物件或自訂連結樣式的                                                        |
| `violet.css` 的 `--input` 改變、`.dark` 多一個 `--link`                                                    | 用 `violet.css` 還原 0.23 外觀的                                                                 |

## 3. 範圍決策

### 3.1 決策表（閘門 A 要拍板的）

| #   | 決策點                                       | 建議                                                                                                                                                                                                                                                                                                                                                                                              | 理由與其他選項                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | `createTheme()` 的輸出能否改變（松煙 AC-19） | **可以。** 0.25.0 起：`ring` 在主色對八種底色（`background`、`card`、`muted`、`secondary`、四種 `*-soft`）任一不到 3:1 時，保持色相與飽和度、往加深（light）／提亮（dark）方向移動明度到最小的達標整數；否則 `ring` 仍等於 `primary`。`input` 隨 violet 改變（D8）；`link` 依 D14。同一輸入同一輸出的性質保留，以新的 0.25.0 快照鎖定                                                             | #15 issue 明寫「保證每個主題都看得見，包括淺色品牌色產生的主題」。ark-crm、mutant-go 的 `ring` 不變；ark-shield light 由 `160 84% 39%`（2.59）變 `160 84% 34%`（3.36）。8192 個主色有 2872 個 `ring` 改變。其他選項：(b) 維持 AC-19，改用雙色外框（`ring` 加一圈 `foreground`）在 CSS 層保證——每個主題的 focus 外觀都變、0.24.0 剛定案的赭色外框加一圈墨線；(c) 維持 AC-19，#15 只統一 preset 內的外觀、品牌主題沿用瀏覽器外框——CSS 無法得知當下是不是 `createTheme()` 主題，做不到；(d) 以 relative color 在 CSS 算對比——互動訊號坑 15 已證明部分瀏覽器算錯 |
| D2  | #15 的範圍                                   | **附錄 A 全部 50 處**改用元件庫外框；並加常駐檢查，元件庫內不再有停在瀏覽器預設外框的可聚焦元素                                                                                                                                                                                                                                                                                                   | issue 的期望。前提由 D1 提供。其他選項：只改 issue 點名的幾個——外觀仍不一致，且沒有防線                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D3  | 幾何                                         | 沿用外推（2px）與緊貼（0）；**新增「內縮」**（`outline-offset: -2px`），只給放在會裁切的容器裡、撐滿寬度的列：`DataTable` 可點擊列、`TenantSwitcher` 選項、`CollapsibleSection` 標題鈕。內縮的對比量元素自己的底色（含 hover、選取時的底色）。每處的幾何見附錄 A；Build 發現被裁切時回到附錄 A 修訂（Proposal revision 加一）                                                                     | 坑 5。其他選項：全部緊貼、接受左右被裁——AC-03 的「四邊可見」不成立                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D4  | `ring` 對底色不到 3:1 的兩個位置             | **具名例外色**：(a) `ImageUpload` 圖片遮罩上的三個按鈕，外框為白色，遮罩至少 50% 黑（白對「50% 黑疊在純白圖」3.98:1、疊在任何圖都更高）；(b) Tree 選取列裡的展開鈕，外框為 `accent-foreground`（對 `accent` 4.65 到 14.26:1）。其餘一律 `ring`                                                                                                                                                    | 坑 4、坑 6。這是「`ring` 只用於 focus」之外，focus 外框不是 `ring` 色的唯二情況，寫進 DESIGN 與常駐測試。其他選項：(b) 改成把 Tree 展開鈕移出 Tab 順序——是鍵盤模型改變，不在本 change；(c) 接受不到 3:1——與 #15 的「保證看得見」矛盾                                                                                                                                                                                                                                                                                                                         |
| D5  | `ImageUpload` 遮罩被聚焦時看不見             | **本 change 修正**：遮罩在內部有元素符合 `:focus-visible` 時 `opacity: 1`（與 hover 相同）                                                                                                                                                                                                                                                                                                        | 坑 6，SC 2.4.7 的實際缺口；改外框而不修這個，外框依然看不見                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| D6  | #10 鍵盤所在的訊號                           | **在被鍵盤移到的項目畫元件庫的緊貼外框（2px、`ring` 色）**，原有的底色保留不動。`destructive` 項目同樣用 `ring` 色                                                                                                                                                                                                                                                                                | 選單的鍵盤所在就是 focus（或 `aria-activedescendant` 的虛擬 focus），用同一個 focus 訊號最一致；`ring` 對 `card` 與 `secondary` 十個主題 ≥ 3.03。其他選項：(b) 把高亮底色加深到對 `card` 3:1——中灰色的實心列，且同一個樣式就是 hover（屬 hover-signals），兩個 change 會改同一個值；(c) 行首 2px 標記——與 Tree 選取、Sidebar 目前位置的「標記」語意衝突                                                                                                                                                                                                      |
| D7  | #10 指標移入時要不要出外框                   | **rev 2 裁決：`DropdownMenu` 採退路「Radix 高亮即出框」**——項目被 Radix 高亮（`data-highlighted`，鍵盤方向鍵或指標移入皆然）時出框，與 `Combobox`／`CommandPalette` 同一規則（rev 1 的「只在 `:focus-visible` 時出框」經 S0 spike 證實不可行：出不出框取決於使用者先前點過什麼）。**`Combobox`、`CommandPalette`：作用中的選項一律出框**（不論是鍵盤或指標造成），因為它就是按 Enter 會執行的項目 | 坑 7。`Combobox`／`CommandPalette` 的 DOM focus 在輸入框，沒有可靠的 focus-visible；要區分得另加「高亮來源」狀態並改 cmdk 的指標選取行為（`disablePointerSelection`），是行為改變。其他選項：三者都一律出框——滑鼠使用者在 DropdownMenu 也會看到外框跟著游標跑                                                                                                                                                                                                                                                                                                |
| D8  | #11 怎麼修                                   | **加深（dark 為提亮）`input` token**，五個 preset 都改，值見 2.2 節「建議值」；`createTheme()` 隨 violet 改變                                                                                                                                                                                                                                                                                     | issue 期望「決定是否加深各 preset 的 `input`」。`input` 的語意本來就是控制項邊界。代價是坑 12：`outline` 按鈕等也變深。其他選項：(b) 新增 `control-border` token 只給輸入類——公開 API 多一個 token，`input` 與它的分界要逐元件裁決，`outline` 按鈕仍是 1.58:1；(c) 不修、寫進文件——issue 要求以測試守住對比                                                                                                                                                                                                                                                  |
| D9  | #11 的保證範圍                               | **對 `background` 與 `card` ≥ 3:1**（常駐測試）；`muted` 只列資訊                                                                                                                                                                                                                                                                                                                                 | 控制項幾乎都放在頁面或卡片上。要求 `muted` 也 ≥ 3:1 需要再加深約 2 個明度，violet dark 只差 0.01                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| D10 | #16 怎麼修                                   | **新增選用 token `link`**：主色當文字用的顏色。沒有設定時等於 `primary`。三個 preset 設定它：violet dark `250 100% 76%`、ocean light `210 100% 43%`、forest light `152 60% 31%`。**所有 preset 的 `primary` 與 `primary-foreground` 不變**                                                                                                                                                        | 坑 1。只調 ocean、forest 的 `primary`（各 1 到 2 個明度）可行，但 violet dark 不行；用同一個機制處理三者，按鈕外觀完全不動。其他選項：(b) 調三者的 `primary`，violet dark 改黑字按鈕；(c) CSS 以 `color-mix` 把主色往 `foreground` 混——每個主題的連結色都變，且無法保證 `createTheme()`                                                                                                                                                                                                                                                                      |
| D11 | token 名稱                                   | **`link`**（CSS 變數 `--link`、Tailwind `--color-link`／`text-link`）                                                                                                                                                                                                                                                                                                                             | 用途最常見的是連結；與 `primary-foreground` 不易混淆。其他選項：`primary-text`（`text-primary-text`）                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| D12 | `link` 用在哪些地方                          | **主色畫的文字全部 10 處**（2.4 節清單：`linkText`、今天的日期數字、`SidebarItem` 與 `NavbarItem` 作用中、`Steps` 目前步驟）。圖示、標記、邊框維持 `primary`                                                                                                                                                                                                                                      | 這些都是 SC 1.4.3 的文字；只改 `linkText` 會讓 violet dark 的 Sidebar 作用中文字仍是 3.84:1                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| D13 | `link` 的保證範圍                            | **對 `background`、`card`、`muted` ≥ 4.5:1**                                                                                                                                                                                                                                                                                                                                                      | 連結常出現在表格與 `muted` 底的區塊。三個建議值對 `muted` 最低 4.52                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| D14 | `createTheme()` 是否也保證 `link`            | **是。** 主色對 `background`、`card`、`muted` 任一不到 4.5:1 時，輸出 `link`（同色相、飽和度，最小明度移動）；達標時不輸出 `link`                                                                                                                                                                                                                                                                 | 超出 #16 字面（只點名 preset），但 D1 已修訂 AC-19、輸出本來就要改。ark-crm dark、mutant-go dark 會多出 `link`。其他選項：只修 preset，品牌主題的連結文字仍可能 2.59:1                                                                                                                                                                                                                                                                                                                                                                                       |
| D15 | violet 是否跟著改                            | **是。** violet 的 `input` 改、dark 加 `link`，`violet.css` 同步。對外文件把 `violet.css` 改稱「還原 0.23 的色彩與圓角，`input` 與連結色依無障礙調整」                                                                                                                                                                                                                                            | 坑 3。#16 點名 violet dark；`createTheme()` 以它為基底，凍結它就等於品牌主題拿不到 #11                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| D16 | `ThemeTokens` 的 `link` 形態                 | **選用屬性 `link?: string`**；preset 與 `createTheme()` 只在 `link` 不等於 `primary` 時輸出；`applyTheme()`／`applyDarkTheme()` 遇到沒有 `link` 的 token 時移除元素上的 `--link`；`themeToCSS()` 只寫有的 key                                                                                                                                                                                     | 坑 9、坑 10。必填會讓自己組 `ThemeTokens` 物件的 consumer 型別錯誤                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D17 | Toast 關閉鈕的半透明                         | 被鍵盤聚焦時 `opacity: 1`（與 0.24.0 的 `Alert` 關閉鈕相同）                                                                                                                                                                                                                                                                                                                                      | 70% 不透明會讓外框也只剩 70%                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| D18 | `Table` 捲動外層                             | **預先加緊貼外框的 class**（只有 consumer 依文件傳 `wrapperProps={{ tabIndex: 0 }}` 時才可能被聚焦）                                                                                                                                                                                                                                                                                              | `Table` 的 JSDoc 建議 consumer 讓捲動區可被鍵盤到達；元件庫給 class 才不會是唯一的瀏覽器外框。`VirtualList` 的兩個捲動容器同理                                                                                                                                                                                                                                                                                                                                                                                                                               |
| D19 | 版本                                         | **0.25.0（minor）**，與同分支的 hover-signals、a11y-semantics、legacy-preset-radius 一起發                                                                                                                                                                                                                                                                                                        | `createTheme()` 輸出與多處外觀改變，0.x 的 minor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

### 3.2 被否決的方向（摘要）

- 雙色外框（D1 選項 b）、CSS relative color 算對比（D1 選項 d）、只調 preset 的 `primary`（D10 選項 b）、新增 `control-border`（D8 選項 b）、加深高亮底色（D6 選項 b）。理由見上表與 Design 第 8 節。

### 3.3 對先前 change 的取代（閘門 A 一併確認）

| 先前條文                                                                                         | 本 change 之後                                                                           |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| 松煙 AC-19：`createTheme()`／`themeFileToCSS()` 與 0.23.1 逐字相同                               | 由本 change 的 AC-13 到 AC-16、AC-24、AC-32 取代；新的不變量是「與 0.25.0 快照逐字相同」 |
| 松煙 AC-39、`DESIGN.md`／`MIGRATION.md`：「預設主題加 `violet.css`」等於 0.23.1                  | 不再成立於 `input` 與連結色（D15）                                                       |
| 互動訊號 D5、AC-09：`createTheme()` 的外框等於主色，偏亮時不到 3:1                               | 由 AC-13、AC-14 取代                                                                     |
| 互動訊號 D6、附錄 C：選單 9 處以底色表示鍵盤所在，不畫外框                                       | 由 AC-17 到 AC-21 取代；例外剩 3 處（AC-21）                                             |
| 互動訊號 D7、AC-06 後半：約 40 處沿用瀏覽器預設外框                                              | 由 AC-01 到 AC-08 取代                                                                   |
| 互動訊號 AC-31：五個 preset 的全部 token、`index.css` 的 `:root`／`.dark`、`violet.css` 逐字相同 | `input`（全部）與 `link`（三處）改變；其餘 token 由 AC-36 守住                           |

## 4. 驗收條件

### 用語

- 「五個 preset」：`themePresets` 的 `default`、`violet`、`neutral`、`ocean`、`forest`，各有 light 與 dark，共十個主題。
- 「八種底色」：`background`、`card`、`muted`、`secondary`、`success-soft`、`warning-soft`、`destructive-soft`、`info-soft`。
- 「對比」：WCAG 2.x 相對亮度對比，以 8-bit 實際畫出的顏色計算；token 運算的 property 測試以 `src/theme/contrast.ts` 的公式計算 HSL 值。
- 「鍵盤聚焦」：以真正的 Tab 或方向鍵讓元素取得焦點（`style-browser` 的 `tabTo` 等 helper），不是以程式強制狀態。
- 「元件庫外框」：computed `outline-style: solid`、`outline-width` ≥ 2px、`outline-color` alpha 為 1。
- 「瀏覽器預設外框」：Chromium 下 computed `outline-style` 為 `auto`。
- 「基準」：本 change 開工時的 `main`（含 hover-signals 合入後的結果）build 出的套件。
- 「附錄 A 清單」：本文件附錄 A 的 50 列。

### 各 issue 的行為對照（bug 類三欄）

| Issue | 現行行為                                                     | 預期行為                                                           | 不得改變的行為（回歸測試）                                                                         |
| ----- | ------------------------------------------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| #10   | 鍵盤所在只靠底色，對 `card` 1.07 到 1.28:1                   | 另有 `ring` 色外框，對 `card` 與項目底色 ≥ 3:1                     | 選單的鍵盤操作、`aria-activedescendant`、cmdk 的選取行為、hover 底色（AC-22、AC-37）               |
| #11   | `input` 對頁面 1.21 到 1.76:1                                | 對 `background`、`card` ≥ 3:1，十個主題與任何 `createTheme()` 主題 | `border` 與 `input` 以外的 token、元件結構（AC-36）                                                |
| #15   | 50 處是瀏覽器預設外框；`ImageUpload` 遮罩鈕聚焦時看不見      | 全部是元件庫外框且看得見；`createTheme()` 的外框 ≥ 3:1             | 0.24.0 已用元件庫外框的元素（互動訊號附錄 B）外觀不變、滑鼠點擊不出框（AC-05、AC-35）              |
| #16   | 主色文字在 violet dark、ocean light、forest light 低於 4.5:1 | 十個主題與任何 `createTheme()` 主題 ≥ 4.5:1                        | 所有 preset 的 `primary`、`primary-foreground`、按鈕外觀；圖示與標記仍是 `primary`（AC-30、AC-31） |

### A. 其餘可聚焦元素的 focus 外框（#15）

- **AC-01** `[property]` WHEN 附錄 A 清單的任一元素被鍵盤聚焦 WHILE 主題是十個主題之一 THE SYSTEM SHALL 使附錄 A 該列的指示元素呈現元件庫外框，且 `outline-color` 等於該主題 `--ring` 解析出的顏色；附錄 A 標為「例外色」的三列改依 AC-07。
- **AC-02** `[property]` WHEN 附錄 A 清單的任一元素被鍵盤聚焦 WHILE 主題是十個主題之一 THE SYSTEM SHALL 使 `outline-color` 對外框所在底色的對比 ≥ 3:1：外推與緊貼幾何量元素外側的底色（元件預設放置的底色，至少涵蓋 `background` 與 `card`；Toast 的按鈕量四種 `*-soft` 與 `card`）；內縮幾何量元素自己的底色，包括 hover 與選取時的底色。
- **AC-03** WHEN 附錄 A 清單的任一元素被鍵盤聚焦 THE SYSTEM SHALL 使 computed `outline-offset` 等於附錄 A 該列的幾何（外推 `2px`、緊貼 `0px`、內縮 `-2px`），且在附錄 A 指定的測試放置方式下，外框四個邊的中點在截圖上都是 `outline-color`（沒有被 `overflow` 裁掉）。
- **AC-04** `[property]` WHEN 在一個渲染了附錄 A 全部元件（浮層、月曆、選單都開啟）的頁面上，以 Tab 依序走過每一個可聚焦元素 THE SYSTEM SHALL 使沒有任何被聚焦的元素呈現瀏覽器預設外框，且每一個被聚焦的元素（或附錄 A／互動訊號附錄 B 宣告的指示元素）呈現元件庫外框；DOM focus 在 `Combobox`／`CommandPalette` 搜尋輸入與 `Popover` 內容容器時依 AC-21 例外。
- **AC-05** WHEN 附錄 A 清單裡的按鈕類與連結類元素以滑鼠點擊取得焦點 THE SYSTEM SHALL 不顯示外框（computed `outline-style` 為 `none`）。
- **AC-06** WHEN 瀏覽器處於 `forced-colors: active` WHILE 附錄 A 清單的任一元素被鍵盤聚焦 THE SYSTEM SHALL 使指示元素 computed `outline-style` 為 `solid`、`outline-width` ≥ 2px。
- **AC-07** WHEN `ImageUpload` 圖片遮罩上的「更換」「移除」或多圖模式的移除鈕被鍵盤聚焦 THE SYSTEM SHALL 使其外框為元件庫外框、`outline-color` 為 `rgb(255, 255, 255)`，且外框外側的遮罩為不透明度 ≥ 0.5 的黑色（白色對「遮罩疊在純白圖片」的合成色 ≥ 3:1）；WHEN Tree 選取列裡的展開鈕被鍵盤聚焦 THE SYSTEM SHALL 使 `outline-color` 等於 `--accent-foreground` 的顏色，且對 `--accent` ≥ 3:1（十個主題）；未選取列裡的展開鈕依 AC-01。
- **AC-08** WHEN `ImageUpload` 遮罩內的任一按鈕被鍵盤聚焦（指標不在圖片上）THE SYSTEM SHALL 使遮罩的 computed `opacity` 為 1；焦點離開遮罩且指標不在圖片上時回到 0。
- **AC-09** WHEN `Toast` 或 `AnimatedToast` 的關閉鈕被鍵盤聚焦 THE SYSTEM SHALL 使其 computed `opacity` 為 1。
- **AC-10** `[property]` WHEN 掃描 `src/components/` 的原始碼（排除 stories 與 tests）THE SYSTEM SHALL 使每一個原生可聚焦的 JSX 元素（`<button>`、帶 `href` 的 `<a>`、非 `sr-only` 且非 `type="hidden"` 的 `<input>`、`<select>`、`<textarea>`、`tabIndex={0}` 的元素）不是帶有 focus 作法（`src/utils/focus.ts` 的常數或含 focus variant 的 `outline-*` class），就是列在掃描測試的具名允許清單裡；允許清單的筆數固定、每筆寫明理由（`peer`／`has-` 外層畫框、`tabIndex={-1}`、屬 #19 的 `FileUpload` 隱藏輸入等）。新增未列入的元素時測試失敗。

### B. `createTheme()` 的外框保證（#15 的前提）

- **AC-11** `[property]` WHEN 以任意合法 hex（3 或 6 位，大小寫皆可）呼叫 `createTheme({ primary })` THE SYSTEM SHALL 使 light 與 dark 的 `ring` 對八種底色的對比都 ≥ 3:1。
- **AC-12** `[property]` WHEN `createTheme()` 某模式的 `primary` 對八種底色都已 ≥ 3:1 THE SYSTEM SHALL 使該模式的 `ring` 字串等於 `primary`；WHEN 不是 THE SYSTEM SHALL 使 `ring` 的色相與飽和度等於 `primary`，明度為「light 往小、dark 往大」方向上第一個使 AC-11 成立的整數百分比。
- **AC-13** WHEN 以 `#2563eb`、`#4263EB`、`#635bff` 呼叫 `createTheme()` THE SYSTEM SHALL 使 light 與 dark 的 `ring` 等於 `primary`；WHEN 以 `#10b981` 呼叫 THE SYSTEM SHALL 使 light 的 `ring` 為 `160 84% 34%`、dark 的 `ring` 等於 dark 的 `primary`。
- **AC-14** WHEN 套用 `createTheme({ primary: '#10b981' })`、`createTheme({ primary: '#f59e0b' })`、`createTheme({ primary: '#06b6d4' })`（以 `applyTheme()`／`applyDarkTheme()` 與 `themeFileToCSS()` 的輸出套用）WHILE `Button`、`Input`、附錄 A 抽樣元素（`Breadcrumb` 連結、`Toast` 關閉鈕、Tree 列、`DataTable` 排序鈕）被鍵盤聚焦 THE SYSTEM SHALL 使實際畫出的 `outline-color` 對 `background` 與 `card` ≥ 3:1。
- **AC-15** `[property]` WHEN 以相同的 `CreateThemeOptions` 呼叫 `createTheme()` 兩次 THE SYSTEM SHALL 回傳深度相等的結果；WHEN 對任意合法 theme file 呼叫 `themeFileToCSS()` THE SYSTEM SHALL 回傳與 0.25.0 快照（新 fixture）逐字相同的字串。
- **AC-16** WHEN `createTheme()` 的輸入與輸出比對 0.24.0 THE SYSTEM SHALL 使 `ring`、`input`、`link` 以外的 key 與值逐字相同（`primary`、`primary-foreground`、`accent`、`accent-foreground`、`radius`、全部中性與狀態色）。

### C. 選單的鍵盤所在（#10）

- **AC-17** WHEN `DropdownMenu` 的 `Item`、`CheckboxItem`、`RadioItem`、`SubTrigger` 因方向鍵（或以鍵盤開啟選單）成為作用中項目 WHILE 十個主題之一 THE SYSTEM SHALL 使該項目呈現元件庫外框、`outline-color` 等於 `--ring`、`outline-offset` 為 `0px`，且外框對選單底色（`card`）與項目底色（`secondary`；`destructive` 項目為 `destructive/10` 疊在 `card` 上）都 ≥ 3:1；外框四邊中點未被選單容器裁掉。
- **AC-18** WHEN `DropdownMenu` 的 `Item`、`CheckboxItem`、`RadioItem`、`SubTrigger` 被 Radix 高亮（`data-highlighted`）——不論由方向鍵、以鍵盤開啟選單或以指標移入造成 THE SYSTEM SHALL 使該項目呈現與 AC-17 相同的外框（元件庫外框、`outline-color` 等於 `--ring`、`outline-offset` 為 `0px`），底色與基準相同；沒有被高亮的項目沒有外框。（rev 2 改寫：原條文「指標移入不出框」經 S0 spike 證實不可行，D7 改採退路。）
- **AC-19** WHEN `Combobox` 的某個選項是作用中選項（`aria-activedescendant` 指向它；不論由方向鍵或指標造成）THE SYSTEM SHALL 使該選項呈現元件庫外框、`outline-color` 等於 `--ring`、`outline-offset` 為 `0px`，對 `card` 與項目底色 ≥ 3:1；沒有作用中選項時沒有任何選項有外框。
- **AC-20** WHEN `CommandPalette` 的某個項目 `data-selected="true"` THE SYSTEM SHALL 使它呈現與 AC-19 相同的外框；其他項目沒有外框。
- **AC-21** `[property]` WHEN 掃描元件原始碼 THE SYSTEM SHALL 使「刻意不畫外框」的例外恰為 3 處：`Combobox` 浮層內的搜尋輸入、`CommandPalette` 的輸入（兩者顯示游標）、`Popover` 的內容容器；`DropdownMenu`、`Combobox` 選項、`CommandPalette` 項目不在例外內。
- **AC-22** WHEN 操作 `DropdownMenu`、`Combobox`、`CommandPalette` THE SYSTEM SHALL 使鍵盤行為（方向鍵、Enter、Escape、Home／End、子選單）、`aria-activedescendant`、`aria-selected`、cmdk 的指標選取行為與基準相同（以既有 `*.keyboard.test.tsx` 與新增回歸測試驗證）。

### D. 表單控制項的邊界（#11）

- **AC-23** `[property]` WHEN 主題是十個主題之一 THE SYSTEM SHALL 使 `input` 對 `background` 與對 `card` 的對比都 ≥ 3:1（token 運算），且等於 2.2 節「建議值」欄的值（D8 裁決的值）。
- **AC-24** `[property]` WHEN 以任意合法 hex 呼叫 `createTheme()` THE SYSTEM SHALL 使 light 與 dark 的 `input` 對 `background` 與 `card` ≥ 3:1。
- **AC-25** WHEN 在十個主題下渲染 `Input`、`Textarea`、`Select`、`Combobox` trigger、`DatePicker` 輸入框、未勾選的 `Checkbox`、未選的 `Radio`、關閉的 `Switch`（放在 `background` 與 `card` 上）THE SYSTEM SHALL 使其邊線（`Switch` 為軌道底色）實際畫出的顏色等於 `--input`，且對所在底色 ≥ 3:1；`Switch` 的滑塊對軌道 ≥ 3:1。
- **AC-26** WHEN `index.css` 的 `:root`／`.dark`、`violet.css`、`defaultTheme`、`violetTheme` 比對 THE SYSTEM SHALL 使 `--input` 兩兩一致（既有 `default-sync`、`violet-sync` 測試）。

### E. 主色當文字色（#16）

- **AC-27** `[property]` WHEN 主題是十個主題之一 THE SYSTEM SHALL 使 `--color-link` 解析出的顏色對 `background`、`card`、`muted` 都 ≥ 4.5:1。
- **AC-28** WHEN 渲染 `Button variant="link"`、`CopyButton variant="link"`、`DatePicker` 與 `DateRangePicker` 的「今天」文字鈕、`Calendar`／`DatePicker`／`DateRangePicker` 今天的日期數字、作用中的 `SidebarItem` 與 `NavbarItem`、`Steps` 目前步驟的數字 THE SYSTEM SHALL 使其文字 computed `color` 等於 `--color-link` 解析出的顏色，且在十個主題對所在底色 ≥ 4.5:1（`SidebarItem` 量 `bg-primary/5` 疊在所在底色上）。
- **AC-29** WHEN 讀取五個 preset THE SYSTEM SHALL 使 `link` 只出現在 violet dark、ocean light、forest light，值為 D10 裁決的值；其他主題沒有 `link` key。
- **AC-30** `[property]` WHEN 比對五個 preset 與基準 THE SYSTEM SHALL 使 `primary`、`primary-foreground` 逐字相同，主要按鈕常態與 hover 的 computed `background-color`、`color` 與基準相同。
- **AC-31** WHEN 渲染以 `primary` 畫的圖示、標記與邊框（`SheetSelect`、`TenantSwitcher` 的勾號、`DataTable` 篩選圖示、`Steps` 目前步驟的外框、互動訊號的目前位置標記）THE SYSTEM SHALL 使其顏色與基準相同（仍是 `--color-primary`）。
- **AC-32** `[property]` WHEN 以任意合法 hex 呼叫 `createTheme()` THE SYSTEM SHALL 使每個模式「`link` 存在時的 `link`，否則 `primary`」對 `background`、`card`、`muted` ≥ 4.5:1；`link` 只在 `primary` 未達標時存在，存在時色相與飽和度等於 `primary`、明度為往加深（light）／提亮（dark）方向第一個達標的整數百分比。
- **AC-33** WHEN 對同一元素先 `applyTheme()`／`applyDarkTheme()` 一個帶 `link` 的 token，再套用一個不帶 `link` 的 token THE SYSTEM SHALL 使該元素的 inline `--link` 被移除，`--color-link` 等於新主題的主色；`themeToCSS()` 與 `themeFileToCSS()` 只在 token 有 `link` 時輸出 `--link` 一行。
- **AC-34** WHEN 頁面只載入 `styles.css` 加上一份只覆寫 `--primary`、沒有 `--link` 的 consumer CSS（例如 0.24.0 的 `theme apply` 產物）THE SYSTEM SHALL 使 `--color-link` 等於 `--color-primary`；`src/styles/index.css` 的 `:root` 與 `.dark` 不宣告 `--link`。

### F. 不得改變的行為

- **AC-35** WHEN 互動訊號附錄 B 的任一元素被鍵盤聚焦 WHILE 十個主題之一 THE SYSTEM SHALL 使其 `outline-style`、`outline-width`、`outline-offset`、`outline-color` 與基準相同。
- **AC-36** `[property]` WHEN 比對候選版與基準 THE SYSTEM SHALL 使以下逐字相同：五個 preset 除 `input` 與 `link` 以外的全部 token；`index.css` 的 `:root`、`.dark` 除 `--input` 以外的宣告；`violet.css` 除 `--input` 與 `--link` 以外的宣告；`@container` 主要按鈕 hover 區塊與兩個 `@property` 探針。
- **AC-37** WHEN 指標停在 `DropdownMenu` 項目、`Combobox` 選項、`CommandPalette` 項目上 THE SYSTEM SHALL 使其 computed `background-color` 與基準相同（hover 底色屬 hover-signals）。
- **AC-38** WHEN hover-signals 的驗收測試在本 change 的候選版上重跑 THE SYSTEM SHALL 全數通過（`input` 變深後，`outline` 按鈕 hover 的相關條件仍成立）。

### G. 文件、生成檔、發版

- **AC-39** WHEN 閱讀 `DESIGN.md` THE SYSTEM SHALL 滿足：Interaction signals 的「Exceptions」不再有「約四十個元素保留瀏覽器外框」與選單 9 處的敘述，改列 AC-21 的 3 處與 AC-07 的兩個例外色；寫明三種幾何（含內縮與適用條件）；Contrast 段寫明 `createTheme()` 的 `ring` 保證 ≥ 3:1（偏亮時自動加深，不再等於 `primary`）；新增 `link` token 的用途、`text-link`、「主色當文字一律用 `link`」；寫明 `input` 對 `background`、`card` ≥ 3:1；Theming 段移除「`createTheme()` 輸出與 v0.23.x 相同」。
- **AC-40** WHEN 閱讀 `MIGRATION.md` 的 `v0.24.x → v0.25.0` THE SYSTEM SHALL 有「對比與 focus」小節，含：(a) `input` 變深與受影響的元件；(b) 附錄 A 改用元件庫外框、選單鍵盤外框；(c) `createTheme()` 輸出改變、已提交的 `theme apply` 產物要重跑；(d) `link` token、`text-link`，consumer 自己用 `text-primary` 畫的連結建議改用 `text-link`；(e) `violet.css` 的 `input` 與 dark 的 `--link` 不再等於 0.23；(f) 自訂 `ThemeTokens` 時 `link` 選用、`applyTheme()` 會移除舊的 `--link`。
- **AC-41** WHEN 執行 `pnpm build` 與既有檢查 THE SYSTEM SHALL 使 API 快照（`src/api-surface.test.ts`）包含 `ThemeTokens.link?`；`llms.txt`／`llms-full.txt` 由生成流程更新；`src/tailwind-preset.ts`（已棄用的 JS preset）的 colors 有 `link: 'hsl(var(--link, var(--primary)))'`，`tailwind-preset.test.ts` 通過。
- **AC-42** WHEN 建立 changeset THE SYSTEM SHALL 為 `@arkite-ui/core` minor，內容列出 AC-40 (a) 到 (f)。
- **AC-43** WHEN 進入閘門 B THE SYSTEM SHALL 在 `04-verify/evidence/` 提供可重跑的腳本與截圖：｛基準、候選版｝×｛default、violet、neutral、ocean、forest、`createTheme('#2563eb')`、`createTheme('#10b981')`｝×｛light、dark｝，1440×900；畫面含表單（空白 `Input`、`Checkbox`、`Radio`、`Switch` 關閉、`outline` 按鈕、`SegmentedControl`）、開啟且鍵盤移到第二項的 `DropdownMenu`（含 `destructive` 項目）、`Combobox`、`CommandPalette`、附錄 A 每個檔至少一個元素的鍵盤聚焦、`ImageUpload` 遮罩鈕聚焦、Tree 選取列展開鈕聚焦、`link` 文字與 Sidebar 作用中項。
- **AC-44** WHEN CI 執行 THE SYSTEM SHALL 使 `unit`、`keyboard-browser`、`style-browser` 三個 project、`lint`、`typecheck`、`format:check`、`size:check` 通過；`size-limit` 的 `dist/theme.js` 仍 ≤ 10 kB。

## 5. 資安觸發標注

無。本 change 不涉及認證／token（§3）、資源存取控制（§2.1）、CI 憑證（十三）、CSRF（十四）、上傳或 webhook（十五；`ImageUpload` 只改外觀與 focus 時的可見性，不改檔案處理）、AI/LLM（十六）。不需要反向資安 AC。

非資安但屬信任的防線：品牌 consumer 的主題輸出改變（D1）以 AC-15、AC-16 限定改變範圍並以新快照鎖定。

## 6. 風險與未決

| 風險                                                                                       | 影響                                                                     | 處理                                                                                                       |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `input` 變深是全面的觀感改變（坑 12）                                                      | 介面比 0.24.0「重」；松煙「近中性的 chrome」的取向被拉回一些             | 閘門 A 以截圖確認（Q2）；值可在 D8 微調，只要 ≥ 3:1                                                        |
| 已提交 `theme apply` 產物的品牌 consumer 不重跑                                            | 拿不到 `ring`／`input`／`link` 的修正，但也不會更糟（`--link` 退回主色） | MIGRATION 寫明重跑；ark-shield 的 light `ring` 只有重跑才會 ≥ 3:1                                          |
| DropdownMenu 的 `:focus-visible` 判定依瀏覽器啟發式（坑 7）                                | Firefox、Safari 的判定可能不同                                           | S0 spike 以 Chromium 與 WebKit 量測；以「該瀏覽器的 `:focus-visible`」為準（同互動訊號 AC-04 的判準）      |
| `--color-link` 在 `:root` 解析，`applyTheme(theme, 子容器)` 只改子容器的 `--link` 不會生效 | 與 `--color-primary` 相同的既有限制（松煙 F-1）                          | 文件沿用既有說明；不在本 change 處理                                                                       |
| 與 hover-signals 同時改 `index.css`、`presets.ts`、`create-theme.ts`、快照 fixture         | 合併衝突、或 hover-signals 也修訂 AC-19 造成兩個版本的快照               | 本 change 後實作，S0 rebase 後重量測；快照 fixture 只在本 change 的 S5／S6 重新產生一次（Design 第 11 節） |
| `outline` 畫在 `<tr>` 上的瀏覽器支援                                                       | `DataTable` 可點擊列的外框可能不畫                                       | S0 spike 實測 Chromium、WebKit；不成立時改由第一個儲存格畫或改用 `box-shadow` 以外的作法，回到附錄 A 修訂  |
| 附錄 A 以靜態掃描產生，可能漏                                                              | 遺漏的元素仍是瀏覽器外框                                                 | AC-04 的 Tab 走訪與 AC-10 的掃描雙重把關                                                                   |

## 7. 待問清單（需要使用者回答）

| #   | 問題                                                                                                                                                                                                        | 為什麼不能自己決定                                                              | 建議                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Q1  | 是否同意修訂松煙 AC-19，讓 `createTheme()` 的輸出在 0.25.0 改變（D1、D14、D15）？受影響的實際 consumer：ark-crm、mutant-go（`input` 變深、dark 多 `link`）、ark-shield（另加 light `ring` 變深）            | 推翻已核准、已發佈的對外承諾                                                    | 同意；MIGRATION 寫明重跑 `theme apply`                                    |
| Q2  | `input` 變深是全面的觀感改變（輸入框、勾選框、`outline` 按鈕、`SegmentedControl`）。接受 2.2 節的建議值，還是要先看截圖？                                                                                   | 觀感取捨                                                                        | S5 完成後出十個主題的對照截圖再定案；值只能在「≥ 3:1」的範圍內調          |
| Q3  | `Combobox`、`CommandPalette` 的作用中選項在滑鼠移過時也出 `ring` 外框（D7），可以接受嗎？                                                                                                                   | 滑鼠使用者看得到的改變                                                          | 接受；它是按 Enter 會執行的項目                                           |
| Q4  | `ImageUpload` 也有和 #19 相同的問題：隱藏的檔案輸入（`sr-only`、可被 Tab 到、無外框）。由 a11y-semantics（#19）一併處理，還是併入本 change？                                                                | 跨 change 的範圍劃分                                                            | 交給 a11y-semantics（同一個機制）；本 change 的附錄 A 不含它              |
| Q5  | ~~`FileUpload` 移除鈕歸屬~~ **已由協調者劃分（待閘門 A 確認）**：drop zone 歸 a11y-semantics（D12），同檔的移除鈕、`ImageUpload` 按鈕外框、`AdminLayout` 收合品牌鈕歸本 change                              | —                                                                               | —                                                                         |
| Q6  | `link` token 的名稱（D11）：`link` 或 `primary-text`？                                                                                                                                                      | 公開 API 命名                                                                   | `link`                                                                    |
| Q7  | hover-signals 新增 `--color-secondary-hover`（按鈕 `secondary`／`outline`／`ghost` 共用），選單類的 `hover:bg-secondary`／`focus:bg-secondary` 留給本 change。選單底色要不要也改用它，與按鈕的 hover 一致？ | 純觀感選擇；它對 `card` 仍遠低於 3:1，不影響 #10 的合規（本 change 以外框解決） | 不在本 change 改（維持 AC-37）；若要一致，另案或併入 hover-signals 的後續 |

## 附錄 A：#15 的元素清單與幾何

幾何：**外推**＝`outline-offset: 2px`；**緊貼**＝`0px`；**內縮**＝`-2px`。「底色」是 AC-02 量對比的底色。Build 發現某列在指定幾何下被裁切、或指示元素需要改變時，回到本附錄修訂（Proposal revision 加一），不在實作裡自行改。

| #   | 檔案                                         | 元素                                             | 幾何 | 底色（AC-02）                                           | 備註                                                                                                                                                                             |
| --- | -------------------------------------------- | ------------------------------------------------ | ---- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `breadcrumb/Breadcrumb.tsx`                  | 項目連結（`item.href`）                          | 外推 | `background`、`card`                                    |                                                                                                                                                                                  |
| 2   | `breadcrumb/Breadcrumb.tsx`                  | `BreadcrumbLink`                                 | 外推 | `background`、`card`                                    |                                                                                                                                                                                  |
| 3   | `bulk-action-bar/BulkActionBar.tsx`          | 關閉／取消選取鈕                                 | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 4   | `calendar/Calendar.tsx`                      | 上個月鈕                                         | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 5   | `calendar/Calendar.tsx`                      | 下個月鈕                                         | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 6   | `collapsible-section/CollapsibleSection.tsx` | 標題切換鈕                                       | 內縮 | `card`、`muted/50` 疊 `card`（hover）                   | 撐滿外框（坑 5）                                                                                                                                                                 |
| 7   | `data-table/DataTable.tsx`                   | 欄位顯示選單的項目                               | 緊貼 | `card`                                                  | 浮層 `p-1`                                                                                                                                                                       |
| 8   | `data-table/DataTable.tsx`                   | 欄位排序鈕                                       | 外推 | `card`、`muted`（表頭）                                 |                                                                                                                                                                                  |
| 9   | `data-table/DataTable.tsx`                   | 欄位篩選鈕                                       | 外推 | `card`、`muted`                                         |                                                                                                                                                                                  |
| 10  | `data-table/DataTable.tsx`                   | 篩選選項                                         | 緊貼 | `card`                                                  |                                                                                                                                                                                  |
| 11  | `data-table/DataTable.tsx`                   | 清除篩選                                         | 緊貼 | `card`                                                  |                                                                                                                                                                                  |
| 12  | `data-table/DataTable.tsx`                   | 可點擊的列（`onRowClick`，`tabIndex={0}`）       | 內縮 | `card`、`muted`（hover）、`primary/5` 疊 `card`（選取） | `<tr>` 的外框支援見 S0 spike；**已知限制（rev 2）**：有固定欄（`Column.pinned`）時，固定欄儲存格（`sticky`、自帶底色）會蓋住外框靠固定欄的那一邊，AC-03 的測試放置以無固定欄為準 |
| 13  | `data-table/DataTable.tsx`                   | 展開列鈕                                         | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 14  | `date-picker/DatePicker.tsx`                 | 上個月鈕                                         | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 15  | `date-picker/DatePicker.tsx`                 | 下個月鈕                                         | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 16  | `date-picker/DatePicker.tsx`                 | 「今天」文字鈕                                   | 外推 | `card`                                                  | 互動訊號 Q7 的決定由本 change 取代                                                                                                                                               |
| 17  | `date-picker/DatePicker.tsx`                 | 開啟月曆圖示鈕（輸入框內）                       | 緊貼 | `background`、`card`                                    |                                                                                                                                                                                  |
| 18  | `date-picker/DateRangePicker.tsx`            | `input` variant 上個月鈕                         | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 19  | `date-picker/DateRangePicker.tsx`            | `input` variant 下個月鈕                         | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 20  | `date-picker/DateRangePicker.tsx`            | `input` variant「今天」                          | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 21  | `date-picker/DateRangePicker.tsx`            | `calendar` variant 上個月鈕                      | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 22  | `date-picker/DateRangePicker.tsx`            | `calendar` variant 下個月鈕                      | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 23  | `date-picker/DateRangePicker.tsx`            | `calendar` variant「今天」                       | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 24  | `date-picker/DateRangePicker.tsx`            | `calendar` variant「清除」文字鈕                 | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 25  | `date-picker/DateRangePicker.tsx`            | 起日輸入框內的開啟月曆圖示鈕                     | 緊貼 | `background`、`card`                                    |                                                                                                                                                                                  |
| 26  | `date-picker/DateRangePicker.tsx`            | 迄日輸入框內的開啟月曆圖示鈕                     | 緊貼 | `background`、`card`                                    |                                                                                                                                                                                  |
| 27  | `date-picker/DateRangePicker.tsx`            | 清除日期圖示鈕                                   | 緊貼 | `background`、`card`                                    | 與 `DatePicker` 清除鈕同類                                                                                                                                                       |
| 28  | `file-upload/FileUpload.tsx`                 | 檔案列表的移除鈕                                 | 外推 | `card`                                                  | 同檔的 drop zone 歸 a11y-semantics（Q5）                                                                                                                                         |
| 29  | `file-upload/ImageUpload.tsx`                | 單圖「更換」                                     | 緊貼 | 遮罩（例外色，AC-07）                                   | 坑 6、D5                                                                                                                                                                         |
| 30  | `file-upload/ImageUpload.tsx`                | 單圖「移除」                                     | 緊貼 | 遮罩（例外色，AC-07）                                   | 坑 6、D5                                                                                                                                                                         |
| 31  | `file-upload/ImageUpload.tsx`                | 單圖空白時的新增鈕（虛線框）                     | 外推 | `background`、`card`                                    |                                                                                                                                                                                  |
| 32  | `file-upload/ImageUpload.tsx`                | 多圖的移除鈕（圖片右上角）                       | 緊貼 | 遮罩（例外色，AC-07）                                   | 坑 6、D5；父層 `overflow-hidden`                                                                                                                                                 |
| 33  | `file-upload/ImageUpload.tsx`                | 多圖的新增鈕（虛線框）                           | 外推 | `background`、`card`                                    |                                                                                                                                                                                  |
| 34  | `motion/AnimatedToast.tsx`                   | 動作鈕                                           | 外推 | `card`、四種 `*-soft`                                   |                                                                                                                                                                                  |
| 35  | `motion/AnimatedToast.tsx`                   | 關閉鈕                                           | 外推 | `card`、四種 `*-soft`                                   | D17                                                                                                                                                                              |
| 36  | `toast/Toast.tsx`                            | 動作鈕                                           | 外推 | `card`、四種 `*-soft`                                   |                                                                                                                                                                                  |
| 37  | `toast/Toast.tsx`                            | 關閉鈕                                           | 外推 | `card`、四種 `*-soft`                                   | D17                                                                                                                                                                              |
| 38  | `navbar/Navbar.tsx`                          | `NavbarBrand` 連結（原生 `<a>` 與 `renderLink`） | 外推 | `background`、`card`                                    |                                                                                                                                                                                  |
| 39  | `sheet-select/SheetSelect.tsx`               | 選項                                             | 緊貼 | `background`、`muted`（選取）                           |                                                                                                                                                                                  |
| 40  | `tenant-switcher/TenantSwitcher.tsx`         | trigger                                          | 外推 | `background`                                            |                                                                                                                                                                                  |
| 41  | `tenant-switcher/TenantSwitcher.tsx`         | 「全部租戶」選項                                 | 內縮 | `card`、`muted`（hover）、`secondary`（選取）           | 坑 5                                                                                                                                                                             |
| 42  | `tenant-switcher/TenantSwitcher.tsx`         | 選項（`renderTenant` 路徑）                      | 內縮 | 同上                                                    |                                                                                                                                                                                  |
| 43  | `tenant-switcher/TenantSwitcher.tsx`         | 選項（預設路徑）                                 | 內縮 | 同上                                                    |                                                                                                                                                                                  |
| 44  | `tree/Tree.tsx`                              | 節點列（`treeitem`）                             | 緊貼 | `background`、`card`                                    | 坑 4：外框在列外側                                                                                                                                                               |
| 45  | `tree/Tree.tsx`                              | 展開鈕                                           | 外推 | `background`、`card`；選取列為例外色                    | AC-07                                                                                                                                                                            |
| 46  | `view-toggle/ViewToggle.tsx`                 | 選項                                             | 緊貼 | `background`、`secondary`（選中）                       | 容器 `p-1`，同 `SegmentedControl`                                                                                                                                                |
| 47  | `admin-layout/AdminLayout.tsx`               | 收合時的品牌鈕（`SidebarBrand`）                 | 外推 | `card`                                                  |                                                                                                                                                                                  |
| 48  | `virtual-list/VirtualList.tsx`               | 捲動容器（固定高度路徑）                         | 緊貼 | 外層底色                                                | D18                                                                                                                                                                              |
| 49  | `virtual-list/VirtualList.tsx`               | 捲動容器（可變高度路徑）                         | 緊貼 | 外層底色                                                | D18                                                                                                                                                                              |
| 50  | `table/Table.tsx`                            | 捲動外層（consumer 傳 `tabIndex`）               | 緊貼 | 外層底色                                                | D18                                                                                                                                                                              |

不在本表：`FileUpload` 的隱藏輸入與拖放區（歸 `2026-12-07-a11y-semantics`，#19／其 D12）、`ImageUpload` 的隱藏輸入（Q4）、`tabIndex={-1}` 的元素（`PasswordInput` 切換鈕、`NumberInput` 增減鈕、`FileTrigger` 輸入、`Combobox` 選項）、選單項目（第 C 節）。
