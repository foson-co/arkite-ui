# 00 Proposal：互動訊號

revision: 3

- 來源：Wilson 於松煙 change 閘門 B 的裁決（2026-12-04）
- 套件：`@arkite-ui/core`，分支 `feat/interaction-signals`（自 `feat/default-theme-soot` 的 `ea1832a` 開出）
- 分級：Full path（shared package 的公開視覺與無障礙契約，影響所有 consumer，需 Release 與 consumer adoption）
- 相依：change `2026-12-04-default-theme-soot`（已過閘門 B，等本 change 完成後一起發版）
- 本文件的對比值用 `src/theme/contrast.ts` 同一套 WCAG 2.1 公式重算；半透明色先以 sRGB alpha 合成到底色再算。「亮度比」指同一公式套在兩個填色上，用來衡量 hover 前後看不看得出差別。數字都可重算，算法寫在附錄 A。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | 受影響下游                                                                                                                                                                |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | 2026-12-04 | 初版；閘門 A 通過（D1 到 D19 採建議，Q1 到 Q5 採建議）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | —                                                                                                                                                                         |
| 2        | 2026-12-05 | **Wilson 裁決（2026-12-05，「都依照你的建議處理」）**：(1) Q1 定案為方向 A，A′ 不採用；(2) Navbar 的目前位置標記改貼在 Navbar 底緣（D10、AC-24）；(3) 主要按鈕 hover 放棄 revision 1 的自適應 relative color 公式，改為**只修預設主題 light，其他主題逐字不變**；機制經實證選定為 container style query 加內部探針屬性（D8、坑 15 與 16、附錄 A.5），D9 取消，AC-11 到 AC-18 重寫，新增 AC-46；(4) 依 S1、S2、S5 的回報修訂措辭，行為已實作：AC-04（判準、原生 `<select>` 歸類、兩個例外）、AC-05、AC-10、AC-30、AC-33，3.3 節補第 11 到 14 項；(5) 目標版本改為 0.24.0（D19、AC-39）。**新發現**：AC-13 對任意 `createTheme()` 主色在松煙基準就不成立（深色前景配加深的 hover），範圍縮到五個 preset，問題列待問 Q12。新增待問 Q6 到 Q12，尚未裁決 | Design、Plan 改為 revision 2。Build：S3 依新機制重做；S4 的 Navbar 部分重做；S5 視 Q6、Q7、Q9 的裁決可能補做；S6、S7 的內容調整。`03-build.md` 的 `based_on_*` 需重新確認 |
| 3        | 2026-12-05 | **Wilson 裁決 Q6 到 Q14，全數採建議**（摘要見文末）。本次修訂把已實作的行為寫回條文：D1、D12 的 Tree 標記改為 `accent-foreground` 色；AC-29 改寫（十個主題 ≥ 3:1，刪除 revision 2 的括號註記，hover 中的選取列不在範圍、neutral dark 2.95 記為已知限制）；新增 AC-47（`CopyButton` `link` 的盒子）；AC-33 允許清單補 `CopyButton` `link`；3.3 節補第 15 到 17 項（`CopyButton` link 盒子、`NavbarLink` 的 `<span>`、Navbar 連結的 focus 外框）；D7、附錄 B、附錄 C 補 `NavbarLink`（Q14）；Q8、Q12 另開 GitHub #16、#17                                                                                                                                                                                                                             | Design 3.1／3.3／3.4／3.6、Plan S5b（補 Q13、Q14）、S6 的文件；Build 已由 S3、S5b 實作                                                                                    |

## 1. 需求理解

### 使用情境

松煙把預設主色從紫色換成暖墨（`24 10% 13%`）。原本「紫色＝這是選中的、這是可以點的」這個訊號，在主色與內文同為墨色之後不再成立：

- 後台使用者在側欄找不到自己現在在哪一頁。
- 表格裡的「檢視明細」連結看起來跟旁邊的文字一樣。
- 鍵盤使用者按 Tab 之後，幾乎看不出焦點在哪個按鈕上。
- 滑鼠移到主要按鈕上，按鈕沒有可察覺的反應。

### 為什麼有價值

- 前兩項是松煙造成的退步；松煙要等它們解決才發版，所以這是預設主題能不能出貨的前提。
- 後兩項是既有問題，在每一個 preset 都存在。focus 指示不到 3:1 代表這個元件庫目前無法誠實宣稱符合 WCAG 2.2 AA 的 SC 1.4.11；拿 Ark 產品去投標或接受無障礙稽核的客戶會直接受影響。
- 修在 producer 一次，11 個前端一起得到。

### 期望結果

1. 預設主題（松煙）下，「目前位置」「已選取」「這是連結」都有不靠顏色的訊號（WCAG 1.4.1）。
2. 元件庫繪製的每一個 focus 指示，在五個 preset 的 light 與 dark、四種底色上都 ≥ 3:1，且由常駐測試保護。
3. 主要按鈕的 hover 在預設主題（松煙）light 下看得出來；其他 preset、預設主題 dark 與任何品牌色的 hover 與松煙基準逐字相同（revision 2：只修預設主題 light，見 D8）。
4. 品牌 consumer（`createTheme()`、`arkite.theme.json`）的 token 與輸出一個字都不變。
5. 赭色仍然只是訊號色，用量不增加到 chrome 上。

### 明確不在本 change（non-goals）

字體與 CJK 字型、密度、landing 改版、MCP server；GitHub issue #5（DataTable 欄位選單透明）、#6（Storybook 工具列被蓋住）、#7（Avatar 裁掉 StatusDot）、#8（舊 JS preset 的 `--radius`）。第 3 節另列因盤點而明確排除的項目（D6、D14、D15）。

## 2. 現況與落差

### 2.1 四個指名的問題

| #   | 問題                          | 性質            | 位置                                                                                                          | 量到的數字                                                                                                                                                                                                           | 證據                                                                                 |
| --- | ----------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| P1  | Sidebar 作用中項看不出來      | 松煙造成        | `src/components/sidebar/Sidebar.tsx` 的 `SidebarItem`：`active && 'bg-primary/5 text-primary'`                | 作用中文字對一般文字：松煙 light **1.03:1**、dark 1.02:1（violet 是 2.57／4.16）。底色 `bg-primary/5` 對卡片：light 1.10:1（`#f4f4f4`，`muted` 是 1.11:1）、dark 1.14:1                                              | `screenshots/default/light/11-sidebar.png` 對照 `baseline/light/11-sidebar.png`      |
| P2  | `link` variant 與一般文字難分 | 松煙造成        | `src/components/button/Button.tsx` 的 `variantStyles.link`：`text-primary underline-offset-4 hover:underline` | 連結文字對一般文字：松煙 light 1.03:1。常態沒有底線                                                                                                                                                                  | `screenshots/default/light/03-buttons.png` 最右一顆、`03-buttons-hover-link.png`     |
| P3  | focus 指示不到 3:1            | 既有，全 preset | 35 個元件檔、54 處 `ring-ring`：`/40` 23 處、`/30` 11 處、不透明 20 處；多數 `ring-1`                         | `/40` 對 `background`：松煙 1.70／2.18（light／dark）、violet 1.81／1.61、ocean 1.76／2.00、forest 1.70／2.31、neutral 2.25／3.72。`/30`：1.48／1.74、1.55／1.40、1.52／1.63、1.48／1.82、1.79／2.62。完整表見附錄 A | `screenshots/default/{light,dark}/03-buttons-focus-*.png`、`04-form-input-focus.png` |
| P4  | light 主要按鈕 hover 幾乎不變 | 既有機制失效    | `src/styles/index.css`：`--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black)`         | hover 對常態的亮度比：松煙 light **1.08**、neutral light 1.14；其餘都在 1.32 到 1.43                                                                                                                                 | `screenshots/default/light/03-buttons-hover-primary.png`                             |

截圖路徑都相對於 `changes/2026-12-04-default-theme-soot/04-verify/evidence/`。

### 2.2 盤點：還有哪些地方用主色當訊號

逐一讀過 `src/components/` 裡用到 `text-primary`、`border-primary`、`bg-primary`、`bg-primary/N`、`bg-accent`、`ring-ring` 的地方（排除 story 與 test）。「非顏色訊號」指形狀、填滿、勾號、位置、底線、字重這類不靠色相也不靠細微明度差的線索。

**納入：**

| 項目                                          | 位置                                                                                                                                                                          | 現況                                                                                                                                   | 為什麼納入                                                                                 |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Sidebar 作用中項（P1）                        | `Sidebar.tsx` `SidebarItem`                                                                                                                                                   | 見上。另外 `active` 不會輸出 `aria-current`                                                                                            | 松煙退步；baseline 其實也只靠顏色                                                          |
| AdminLayout 收合導覽列的作用中群組            | `admin-layout/AdminLayout.tsx`：`active ? 'bg-primary/10 text-foreground' : 'text-muted-foreground'`                                                                          | 底色對卡片 1.22:1；文字明度差 2.69:1；沒有非顏色訊號                                                                                   | 與 Sidebar 是同一個「目前位置」，要一致                                                    |
| Navbar 作用中項                               | `navbar/Navbar.tsx`：`NavbarItem` 的 `active && 'text-primary'`；`NavbarLink` 以 `text-foreground` 對 `text-muted-foreground`                                                 | `NavbarItem` 在松煙下對一般文字 1.03:1，等於沒有訊號；`NavbarLink` 只靠明度差，也不輸出 `aria-current`                                 | 松煙退步，比 Sidebar 更嚴重（連底色都沒有）                                                |
| `link` 外觀的文字按鈕（P2）                   | `Button.tsx`、`copy-button/CopyButton.tsx` 的 `link` variant；`date-picker/DatePicker.tsx` 與 `DateRangePicker.tsx` 的「今天」文字鈕（3 處 `text-primary … hover:underline`） | 常態無底線、墨色                                                                                                                       | 松煙退步；同一種寫法共 5 處                                                                |
| **Tree 選取節點**（新發現）                   | `tree/Tree.tsx`：`isSelected && 'bg-accent text-accent-foreground'`；hover 是 `hover:bg-accent/50`                                                                            | 松煙把 `accent` 改成暖中性（松煙 D8）之後，選取列對卡片只剩 **1.16:1**，hover 列 1.08:1；baseline 是整列青綠（2.00:1）                 | 松煙 D8 的連帶退步。松煙的證據 harness 沒有 Tree 這一頁，所以閘門 B 沒看到                 |
| DatePicker、DateRangePicker 的「今天」        | `DatePicker.tsx`、`DateRangePicker.tsx`：`isToday && !isSelected && 'bg-muted'`                                                                                               | 對卡片 1.11:1（violet 1.10:1），沒有非顏色訊號。同一個概念在 `Calendar` 是墨色外框（`border-primary text-primary border font-medium`） | 既有、全 preset；`screenshots/default/light/12-calendar.png` 左右兩個月曆的「4」可直接對照 |
| 全部 focus 指示（P3）                         | 35 個檔，清單見附錄 B                                                                                                                                                         | 見上                                                                                                                                   | 既有、全 preset                                                                            |
| **完全沒有 focus 指示的可聚焦元素**（新發現） | `search-input/SearchInput.tsx` 的清除鈕、`DatePicker.tsx` 的清除鈕：只有 `focus:outline-none`，沒有任何替代指示                                                               | 鍵盤聚焦時畫面沒有任何變化，不符合 SC 2.4.7                                                                                            | 同一類問題裡最嚴重的兩處                                                                   |
| 以 ring 表示「作用中」的兩處                  | `DateRangePicker.tsx` 的作用中欄位（`ring-ring/40 ring-1`）、`color-picker/ColorPicker.tsx` 的已選色票（`ring-ring ring-2`）                                                  | 前者 1.70:1；後者把赭色當成選取色                                                                                                      | 與 focus 用同一批 class，必須一起定義                                                      |
| 主要按鈕與同類填色的 hover（P4）              | `hover:bg-primary-hover`：`Button`、`CopyButton`、`Calendar` 選取日、`AdminLayout` 品牌方塊                                                                                   | 見上                                                                                                                                   | 既有機制在墨色下失效                                                                       |

**不納入（選中訊號已經成立，或不屬於互動訊號）：**

| 項目                                                                          | 現況                                                                                                                                                                                                            | 不納入的理由                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tabs` `default`、`SegmentedControl`、`ViewToggle` 的選中項                   | 白底浮起的方塊加 `shadow-sm`，文字由 `muted-foreground` 變 `foreground`                                                                                                                                         | 形狀（浮起的方塊）是非顏色訊號；結構與數字和 baseline 相同（底色差 1.11 對 1.10），不是松煙退步。松煙 round-01 目視記錄「辨識得出來」。只跟著換 focus 指示                                                             |
| `Tabs` `pills`                                                                | 墨色實心膠囊對白底 16:1                                                                                                                                                                                         | 填滿是非顏色訊號，墨色比紫色更清楚                                                                                                                                                                                     |
| `Tabs` `underline`                                                            | 2px 墨色底線加文字變深                                                                                                                                                                                          | 底線是非顏色訊號（方向 B 會把它改成赭色，見第 3 節）                                                                                                                                                                   |
| `Calendar` 的今天與選取日                                                     | 今天：墨色外框加 `font-medium`；選取日：墨色實心                                                                                                                                                                | 外框與填滿都是非顏色訊號，`12-calendar.png` 看得清楚                                                                                                                                                                   |
| `DataTable` 選取列                                                            | `bg-primary/5`（1.10:1）加該列打勾的 checkbox                                                                                                                                                                   | checkbox 的勾是主要訊號；底色只是輔助。選取列與 hover 列幾乎同色（1.01:1）是既有現象（violet 1.02:1）                                                                                                                  |
| `Pagination` 目前頁                                                           | `primary` 實心對 `outline` 外框，且有 `aria-current="page"`                                                                                                                                                     | 填滿對外框，16:1                                                                                                                                                                                                       |
| `Steps`                                                                       | 完成：實心加勾；目前：2px 墨色外框；未到：淡灰外框                                                                                                                                                              | 三種狀態形狀都不同                                                                                                                                                                                                     |
| `Checkbox`、`Radio`、`Switch`、`CheckboxCard`、Tree 與 DataTable 的勾選框     | 實心加勾、圓點、滑塊位置                                                                                                                                                                                        | 都有形狀訊號；墨色對白底 16:1                                                                                                                                                                                          |
| `Combobox` 已選選項、`SheetSelect`、`TenantSwitcher`                          | 勾號圖示                                                                                                                                                                                                        | 勾號是非顏色訊號                                                                                                                                                                                                       |
| `Progress`、`Badge` `default`、`Timeline`、`ConfirmDialog` 圖示、表格載入轉圈 | 墨色的資料或裝飾                                                                                                                                                                                                | 不是選中或可互動訊號                                                                                                                                                                                                   |
| `FileUpload`、`ImageUpload` 拖曳中                                            | `border-primary bg-primary/5`                                                                                                                                                                                   | 暫時狀態；邊框由 `input`（80% 明度）變墨色，差距比紫色更大                                                                                                                                                             |
| `gradient` variant                                                            | `gradient-primary` 寫死 `#635bff → #7b73ff`                                                                                                                                                                     | 它一看就是按鈕，問題是品牌一致性而不是互動訊號；改成跟主色走會改到 ark-crm 等明確選用它的地方。見 D15                                                                                                                  |
| 只靠瀏覽器預設外框的可聚焦元素（約 40 個、15 個檔）                           | 沒有任何 focus class：`Breadcrumb` 的連結、`Toast` 的關閉與動作鈕、`DataTable` 的排序鈕與欄位選單項、月曆的換月鈕、`ViewToggle` 的選項、Tree 節點列、`TenantSwitcher` 的 trigger 與選項、`ImageUpload` 的按鈕等 | 瀏覽器預設外框本身合規（SC 2.4.7），而且是瀏覽器保證看得見的雙色框。把它們換成 `ring` 色，在品牌色偏亮的 `createTheme()` 主題反而可能變差（坑 3）。代價是外觀不一致：這些元素是瀏覽器的框，其餘是 `ring` 色的框。見 D7 |
| 表單控制項的邊界對比                                                          | 未勾選的 checkbox、輸入框邊線 `border-input` 對白底：松煙 1.58:1（violet 1.24:1）                                                                                                                               | 屬於 SC 1.4.11 的另一半（元件邊界），既有、全 preset，松煙其實改善了它。要修得動 `input` token 的值，是另一個題目                                                                                                      |
| `secondary`／`outline`／`ghost` 按鈕的 hover                                  | 底色變化 1.03 到 1.16                                                                                                                                                                                           | 既有、全 preset；需求只點名主要按鈕。hover 不是 WCAG 要求                                                                                                                                                              |

### 2.3 naive 假設會踩的坑

**坑 1：SC 2.4.11 不是「focus 外觀」。** WCAG 2.2 定稿後，2.4.11 是 Focus Not Obscured (Minimum)，講的是聚焦的元素不能被 sticky header 之類的東西整個蓋住，跟外框長什麼樣無關。Focus Appearance 是 **2.4.13，AAA**。本 change 的目標對照見第 4 節開頭的表。

**坑 2：現在的 focus 指示在 Windows 高對比模式下會整個消失。** 元件寫的是 `focus-visible:outline-none` 加 `ring-*`。Tailwind 4.2.1 把 `outline-none` 編成 `outline-style: none`（查過 `storybook-static` 的產物），而 `ring-*` 是 `box-shadow`；`forced-colors` 模式會移除 `box-shadow`。兩者相加就是沒有任何指示。所以「把 `/40` 改成不透明」不夠，指示要改用 `outline` 畫。

**坑 3：`createTheme()` 的主題無法保證 3:1。** `src/theme/create-theme.ts` 寫死 `ring: primaryHsl`。品牌色偏亮時，不透明的 ring 對白底本身就不到 3:1：4096 個三位 hex 裡，light 模式有 1801 個（44%）對 `background` 不到 3:1；實際例子是 ark-shield 的 `#10b981`（**2.59:1**）。ark-crm 的 `#2563eb`（5.20）與 mutant-go 的 `#4263EB`（4.95）沒問題。要讓它成立只能改 `createTheme()` 的輸出，而松煙 AC-19 才剛承諾輸出與 0.23.1 逐字相同。見 D5、待問 Q2。

**坑 4：把 hover 改成「往白色混」會讓品牌 consumer 掉到 AA 以下。** 松煙 D13 已經試算過。把方向做成主題可設定的變數也不行：`applyTheme(createTheme(...))` 與 `themeToCSS()` 只寫 `ThemeTokens` 的 key，不會帶新變數；consumer 自己在 `:root` 覆寫 `--primary` 時也不會。這些情況都會吃到預設主題的「往白混」：violet 的白字會從 5.11 掉到 4.03，ocean 4.59 → 3.68，forest 4.51 → 3.65，重演 #27。revision 1 因此改用「依主色明度決定方向」的自適應公式；revision 2 放棄該公式（坑 15），改為只在主色恰為松煙 light 值時覆寫。同一個陷阱在 revision 2 仍然成立：覆寫若寫在 `:root`（不論往白混或寫死一個顏色），`applyTheme(createTheme(...))`、`themeToCSS()` 產出並提交的檔案（例如 ark-crm 的 `arkite-theme.css`）、CLI `theme apply`、`applyTheme(violetTheme)` 只換 `--primary`，品牌色就會拿到松煙的 hover：往白混時 violet 白字掉到 4.03，寫死顏色時品牌按鈕 hover 變成暖墨色。所以「是不是松煙」必須由瀏覽器依當下的 `--primary` 判斷（坑 16、D8）。

**坑 5：赭色不能當連結文字色。** `ring` 的 `30 70% 40%` 對白底是 4.46:1，不到內文要求的 4.5:1（對 `muted` 是 4.02:1）。要用赭色連結就得新增一個更深的 token。

**坑 6：改不到「只有預設主題」。** 選中與連結的 class 寫在元件裡，CSS 沒辦法知道現在是哪個 preset。baseline 的 Sidebar 作用中項與連結本來也只靠顏色（violet 文字對一般文字 2.57:1，連 WCAG 對「只靠顏色的連結」要求的 3:1 都不到）。所以加上去的底線與標記會出現在全部 preset；本文件第 3 節列出完整清單。

**坑 7：`violet.css` 之後不再等於 0.23.1。** 松煙的 AC-39 證明「預設主題加 `violet.css`」與 0.23.1 逐元素相同，`MIGRATION.md` 也這樣寫。本 change 的 focus 外觀、底線、標記是元件層變更，`violet.css` 還原不了。松煙的 `compare.mjs` 若在本分支重跑，focus 那幾張會出現不允許的差異。見 D17、待問 Q3。

**坑 8：錯誤狀態的 focus 用的是 `destructive`，它不是每個底色都 3:1。** 輸入類元件在 `error` 時把 ring 換成 `ring-destructive`。不透明的 `destructive` 對 `secondary`：forest dark 2.80:1、ocean dark 3.00:1。見 D4。

**坑 9：13 處用的是 `focus:` 而不是 `focus-visible:`。** `Modal`／`Drawer`／`AnimatedModal`／`AnimatedDrawer` 與 `Alert` 的關閉鈕、`DatePicker` 與 `DateRangePicker` 的日期格、`Pagination` 與 `DataTable` 的每頁筆數、`Combobox` trigger、`PinInput`、`TenantSwitcher` 的搜尋輸入。現在外框很淡所以沒人注意；改成 2px 不透明之後，用滑鼠點一下就會留下一圈明顯的赭色。見 D3。

**坑 10：選單的鍵盤高亮也是 focus 指示，但不是 ring。** `DropdownMenu` 的四種項目、`Combobox` 的選項、`CommandPalette` 的項目用 `bg-secondary` 表示鍵盤目前所在（對卡片 1.16:1），同一個樣式滑鼠 hover 也會觸發。把它算進「focus ≥ 3:1」會是另一種設計題。見 D6。

**坑 11：`outline` 會被 `overflow` 裁掉。** 往外 2px 間距加 2px 線寬共 4px。`Tabs` `default` 與 `SegmentedControl` 的容器內距正好 4px，Sidebar 的項目排在會捲動的容器裡，月曆的日期格彼此相鄰。所以不能全庫只用一種幾何。見 D2 與附錄 B。

**坑 12：hover 的公式有一份 TS 複本。** `src/theme/contrast.ts` 的 `HOVER_MIX` 與 `hoverLuminance()` 重算 CSS 的 `color-mix`，`presets.test.ts` 的 #27 防線靠它。CSS 改了而 TS 沒改，防線會繼續綠燈但測的是舊公式。revision 2：TS 複本改為「主色恰為松煙 light 值時往白混 12%，其餘往黑混 12%」（AC-18）。

**坑 13：松煙的證據 harness 涵蓋不到這次要改的東西。** 沒有 Tree、Navbar、DateRangePicker、清除鈕、RTL、`forced-colors`；逐元素比對的 12 個屬性不含 `outline-style`、`outline-width`、`text-decoration-line`、`font-weight`。重用作法可以，原樣重跑不行。

**坑 14：`gradient` 的 hover 是 #27 的同類問題。** `hover:opacity-90` 讓白字對比從 4.70 掉到 3.97（漸層較亮的那一端是 3.66 → 3.17，常態就不到 AA）。本 change 不處理（D15），但要記錄下來。

**坑 15（revision 2）：自適應的 relative color 公式在部分支援的瀏覽器算錯，而且發版前無法驗證。** S0 查證 MDN browser-compat-data：`oklab()` 的 relative color 語法在 Chrome 119 到 121 標為 partial（`l` 以 0 到 100 解析），Safari 16.4 到 17.x 的同類語法依舊版規格實作、channel 運算需要帶單位（WebKit bug 267647）。`@supports (color: oklab(from red l a b))` 在這些版本會成立，公式卻不照規格算；Safari 那一段若 `0.35 - l` 變成不合法的 `calc`，hover 時主要按鈕的底色會變透明。本機無法執行這些版本（`03-build.md` S0 發現 4）。這是放棄 revision 1 公式的原因。

**坑 16（revision 2）：container style query 的四個陷阱。** 實測見附錄 A.5。

1. 查詢的是**祖先**的值，`:root` 沒有祖先，所以覆寫不能寫在 `:root`，只能寫在後代；而 Safari 18 的 document element 不能當 container（browser-compat-data 的註記，WebKit bug 271040）。所以 container 必須是 `<body>`，覆寫寫在 `body > *`。
2. 後代上的宣告會蓋過繼承來的值：consumer 在 `:root` 覆寫 `--color-primary-hover`（AC-16）會被 `body > *` 上的覆寫蓋掉。需要第二個條件確認 hover 仍是元件庫的預設值。
3. 未註冊的自訂屬性以 token 逐字比對。Next 的 CSS 壓縮（`cssnano-simple`）把宣告裡逗號後的空白拿掉、卻保留查詢裡的空白，所以「以字串比對 hover 宣告」的條件在 Next 路徑永遠不成立（修正無聲地消失）。
4. Tailwind 4.2.1 會把查詢裡寫死的 `color-mix(in oklab, hsl(24 10% 13%) 88%, black)` 預先算成 `oklab(21.7602% …)`，與瀏覽器執行期的值（L 0.219177）不同，比對永遠不成立；Tailwind 4.3.3 則原樣保留。查詢裡不能寫死需要運算的顏色。

### 2.4 Consumer 影響面

Consumer 的主題設定方式沿用松煙 Proposal 2.3 的快照，不重複。本 change 新增的影響與主題設定無關，每個 consumer 都一樣：

| 會看到的改變                                                                                                                                                         | 誰                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| focus 外框變成 2px 不透明、與元件之間有 2px 間距（輸入框是緊貼）                                                                                                     | 全部                                                                                                                          |
| 滑鼠點擊按鈕類元件後不再留下外框（原本 13 處會）                                                                                                                     | 全部                                                                                                                          |
| 錯誤狀態的輸入框，focus 外框由紅色改為 `ring` 色；聚焦時邊線維持 `destructive` 色（基準是聚焦時邊線變成主色）                                                        | 全部                                                                                                                          |
| Sidebar、AdminLayout 導覽列、Tree 的作用中／選取項多一條 2px 標記                                                                                                    | 用到這些元件的                                                                                                                |
| Navbar 作用中的項目在 Navbar 底緣多一條 2px 標記（tab 式）；Navbar 連結的點擊範圍延伸到 Navbar 的內容高度                                                            | 用到 `Navbar` 的                                                                                                              |
| `link` 外觀的按鈕常態就有底線                                                                                                                                        | 全部                                                                                                                          |
| （revision 3）`CopyButton` 的 `link` variant 盒子變成文字大小；`NavbarLink` 內容多一層 `<span>`（`renderLink` 的 `children` 是它）；Navbar 連結的 focus 外框只框文字 | 用到 `CopyButton variant="link"`、`NavbarLink` 的                                                                             |
| 日期選擇器的「今天」由 `bg-muted` 底色改為 1px `primary` 外框                                                                                                        | 全部                                                                                                                          |
| `Alert` 關閉鈕被鍵盤聚焦時由 70% 不透明變 100%                                                                                                                       | 用到 `Alert` 關閉鈕的                                                                                                         |
| `Button`、`CopyButton`、`TabsTrigger` 的轉場由 `transition-all` 改為 `transition`：consumer 以 `className` 加在這些元件上的寬、高、內距轉場不再有動畫                | 有這種用法的                                                                                                                  |
| 主要按鈕 hover 由加深改為提亮                                                                                                                                        | **只有**預設主題 light（`--primary` 恰為 `24 10% 13%`、沒有覆寫 `--color-primary-hover`），且瀏覽器支援自訂屬性的 style query |
| 主要按鈕 hover **不變**                                                                                                                                              | 其他全部：預設主題 dark、violet、neutral、ocean、forest、所有 `createTheme()` 品牌色（含 ark-crm、mutant-go、ark-shield）     |

Consumer 自己程式碼裡照抄的 `ring-ring/40` 不會被改到，changeset 要提醒。快照式測試若記錄了 class 字串，升版時會有差異。

## 3. 設計方向與範圍決策

### 3.1 三個可比較的方向

四個問題裡，focus（P3）與 hover（P4）的解法三個方向都一樣（D2、D8）；方向的差別在「選中與目前位置」用什麼來表示，也就是赭色出現在哪裡。

| 元件                            | 方向 A「墨＋結構」                                        | 方向 B「赭色定位」                       | 方向 C「底色階層」                                      |
| ------------------------------- | --------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------- |
| Sidebar、導覽列作用中項         | 行首 2px 標記，`primary` 色（松煙下是墨色）               | 行首 2px 標記，`ring` 色（松煙下是赭色） | 不加標記；底色加深到 `bg-primary/10`，字重加到 semibold |
| Navbar 作用中連結               | Navbar 底緣 2px 標記，`primary` 色（revision 2 改貼底緣） | 底部 2px 標記，`ring` 色                 | 字重加到 semibold                                       |
| `Tabs` `underline` 的底線       | 不變（`primary`）                                         | 改 `ring`                                | 不變                                                    |
| `Calendar`／`DatePicker` 的今天 | 1px `primary` 外框                                        | 1px `ring` 外框                          | `bg-muted` 加 semibold                                  |
| `Steps` 的目前步驟              | 不變                                                      | 外框改 `ring`                            | 不變                                                    |
| Tree 選取節點                   | 行首 2px 標記，`primary` 色                               | 行首 2px 標記，`ring` 色                 | 底色加深                                                |
| `link`                          | 常態底線                                                  | 常態底線                                 | 常態底線                                                |
| focus                           | `ring` 色外框（唯一用到赭色的地方）                       | `ring` 色外框                            | `ring` 色外框                                           |

|                                      | 方向 A                                                    | 方向 B                                                                                                                                                  | 方向 C                                            |
| ------------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 赭色出現的地方（松煙）               | 只有 focus                                                | focus 加五種「目前位置」                                                                                                                                | 只有 focus                                        |
| 非顏色訊號                           | 有（標記、底線、外框）                                    | 有（同 A，只是換色）                                                                                                                                    | 弱：靠字重與 1.2:1 左右的底色差，標記對比不到 3:1 |
| 標記對底色的對比（松煙 light／dark） | 16.07／15.02                                              | 4.46／6.82                                                                                                                                              | 不適用                                            |
| 對其他四個 preset 的改變             | 多出標記與外框，顏色是各自的主色                          | 與 A **完全相同**（這四個 preset 的 `ring`＝`primary`）                                                                                                 | 底色與字重改變；字重改變會讓文字寬度變化          |
| 與「赭色＝訊號色、用量要少」         | 最符合                                                    | 赭色變成導覽的固定裝飾，每一頁都看得到                                                                                                                  | 符合                                              |
| 主要風險                             | 墨色標記比較安靜，Wilson 可能覺得「目前位置」還是不夠醒目 | 赭色同時代表「鍵盤在這裡」與「你在這一頁」：聚焦到作用中的 Sidebar 項時，赭色外框與赭色標記疊在一起，兩個意思分不開；`ring` token 被拿去做非 focus 的事 | 選中訊號仍接近「只靠顏色」，1.4.1 站不穩          |

**建議：方向 A。** 理由：

1. 赭色只做一件事（鍵盤焦點），所以畫面上任何時候最多只有一處赭色，符合松煙「彩色留給狀態與資料」。
2. 標記對比最高，而且是形狀訊號，不靠色相。
3. A 與 B 在其他四個 preset 與 `createTheme()` 主題上的結果相同，差別只發生在松煙。所以這是一個純粹的觀感選擇，可以用兩張截圖決定，不影響架構。

折衷選項 **A′**：其餘同 A，只有「導覽的目前位置」（Sidebar、AdminLayout 導覽列、Navbar）的標記用 `ring` 色。赭色多一處但語意單純（focus 與「你在這裡」），實作上只差一個 class。觀感選擇列為待問 Q1，並建議在 Build 的 S4 完成後出 A 與 A′ 的對照截圖。

**revision 2：Q1 已裁決為方向 A**（Wilson，2026-12-05，對照頁 `04-verify/q1-marker/index.html`）。A′ 不採用；本文件其餘提到 A′ 之處只是紀錄。

### 3.2 範圍決策表（閘門 A 要拍板的）

每列的「建議」是 Design 與 Plan 目前的假設。改判任何一項都要先修訂本文件，再修訂下游。revision 2 改動的列：D1、D8、D9、D10、D11、D12、D13、D16、D19。revision 3 改動的列：D1、D7、D11、D12（依 Q6、Q7、Q9、Q14 的裁決）。

| #   | 決策點                                                    | 建議                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 理由與其他選項                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | 選中與目前位置的整體方向                                  | **方向 A**（墨色標記與結構訊號，赭色只給 focus）。**revision 2：已裁決**。revision 3（Q6）：Tree 選取列的標記改用 `accent-foreground` 色（它畫在列的 `accent` 底色上）；目前位置的標記仍是 `primary`                                                                                                                                                                                                                                                   | 見 3.1。A′ 經 S4 的對照截圖後不採用。預設主題下 `accent-foreground` 與 `primary` 是幾乎相同的墨色，觀感不變；其他 preset 的 `accent` 是飽和彩色，`primary` 標記在上面只有 1.02 到 2.89:1                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| D2  | focus 指示怎麼畫                                          | **全庫一套作法：2px、實線、不透明、`ring` 色的 `outline`**。兩種幾何：一般控制項外推 2px；文字輸入類與排在窄容器裡的項目緊貼（0px）。不再使用 `ring-*`（box-shadow）畫 focus                                                                                                                                                                                                                                                                           | 解決坑 2（高對比模式）與坑 11（裁切）。外推的間距讓外框落在底色上，品牌主題（`ring`＝`primary`）聚焦主要按鈕時不會只是「按鈕變大 2px」，赭色也不必直接貼著紅色的 `destructive` 按鈕（兩者對比只有 1.07:1）。其他選項：(b) 維持 box-shadow、只改成 2px 不透明——改動最小，但高對比模式仍無指示；(c) 雙色外框（底色加 `ring` 色各 2px）——在 `card`、`muted` 上會露出一圈錯的底色                                                                                                                                                                                                                                                                             |
| D3  | focus 指示何時出現                                        | **一律 `:focus-visible`**（把 13 處 `focus:` 改掉）                                                                                                                                                                                                                                                                                                                                                                                                    | 坑 9。文字輸入類被點擊時瀏覽器仍判定為 focus-visible，行為不變；按鈕類用滑鼠點擊後不再留外框。其他選項：維持現狀——滑鼠點關閉鈕、日期格會留下明顯赭框                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D4  | 錯誤狀態的 focus 顏色                                     | **focus 外框一律是 `ring` 色；錯誤由紅色邊線與錯誤訊息表達**                                                                                                                                                                                                                                                                                                                                                                                           | 坑 8。這樣「focus 指示的顏色」只有一個，不變量才寫得出來。其他選項：保留紅色外框，並把 3:1 的保證縮到 `background`／`card`／`muted` 三種底                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| D5  | 3:1 的保證範圍，特別是 `createTheme()`                    | **五個 preset 保證 ≥ 3:1（常駐測試）。`createTheme()` 的輸出不動；它的主題保證「結構」（2px、不透明、`ring` 色），對比等於品牌色對底色的對比，偏亮的品牌色達不到 3:1，寫進 `DESIGN.md` 與 `MIGRATION.md`**                                                                                                                                                                                                                                             | 坑 3。不改 `createTheme()` 才能守住松煙 AC-19。其他選項：(b) `createTheme()` 在 `ring` 不到 3:1 時自動加深——要修訂松煙已核准的 AC-19，ark-shield 這類主題重跑 `theme apply` 會得到不同的檔案；(c) `arkite-ui theme apply` 只在 stderr 提醒（stdout 不變，AC-20 仍成立）——可另案加。**見待問 Q2**                                                                                                                                                                                                                                                                                                                                                          |
| D6  | 選單與清單的鍵盤高亮                                      | **本 change 不改；列為明文例外（附錄 C，9 處），常駐測試固定例外數量，不可默默增加。另開 issue**                                                                                                                                                                                                                                                                                                                                                       | 坑 10。同一個樣式滑鼠 hover 也會觸發，改成 3:1 等於重新設計選單的 hover。本 change 對外的說法因此是「以外框表示的 focus 指示達 3:1」，不是「全庫符合 1.4.11」。其他選項：納入——範圍擴到所有浮層選單                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| D7  | 沒有指示、或只靠瀏覽器預設外框的可聚焦元素                | **只補兩個完全沒有指示的清除鈕（`SearchInput`、`DatePicker`）。其餘約 40 個沿用瀏覽器預設外框的元素本 change 不動；常駐測試禁止任何元素拿掉 `outline` 而不補上 focus 作法**。revision 3（Q14）：`NavbarLink` 移出這一類，改用元件庫的緊貼外框（附錄 B），其餘不變                                                                                                                                                                                      | 兩個清除鈕是 SC 2.4.7 的缺口，必須補。其餘合規，而且瀏覽器的框在任何品牌色下都看得見；在 D5 的品牌色政策定案前把它們換成 `ring` 色，有可能是退步。其他選項：全部換成同一套作法——外觀一致，但多改約 15 個檔，並把品牌色偏亮時的風險擴大到這 40 個元素。統一外觀列為後續                                                                                                                                                                                                                                                                                                                                                                                    |
| D8  | 主要按鈕 hover 的機制                                     | **revision 2：只修預設主題 light。** `@theme` 內 `--color-primary-hover` 的宣告不動（仍是往黑混 12%）。另加一段 container style query：當 `<body>` 上的 `--primary` 恰為 `24 10% 13%`，**而且** `--color-primary-hover` 仍是元件庫的預設值時，在 `body > *` 把它改為往白混 12%。第二個條件以一個註冊為 `<color>` 的內部探針屬性比對，比的是顏色，不受空白與壓縮影響。不支援自訂屬性 style query 的瀏覽器維持現行加深。`--color-destructive-hover` 不動 | 坑 4、15、16。條件看的是當下的主色值，所以 `applyTheme()`、`themeToCSS()`、CLI `theme apply`、`violet.css`、`.dark` 換掉主色時覆寫自動不生效，hover 與基準逐字相同；consumer 在 `:root` 覆寫 hover 時也不生效（AC-16）。附錄 A.5：44 個情境、5 條建置路徑，Chromium 145 實測只有松煙 light 的 4 個情境改變。被否決：revision 1 的自適應公式（坑 15）；在 `:root` 往白混或寫死顏色（坑 4）；`ThemeTokens` 新增 hover token（動到公開 API 與松煙 AC-19、本 change 的 D16、AC-31）；`if()` 函式（Firefox 不支援）；以字串比對 hover 宣告（Next 路徑失效）。松煙 AC-29 的「hover 色＝主色混 12% 黑」只在預設主題 light 不再成立，這是本 change 取代該句的範圍 |
| D9  | ~~hover 換方向的門檻~~                                    | **revision 2 取消**：不再有門檻。neutral light（亮度比 1.14）與主色很深的品牌色 hover 偏弱，記為本 change 不處理的已知限制（第 6 節）                                                                                                                                                                                                                                                                                                                  | 「只修預設主題、其他主題完全不變」是 Wilson 的裁決                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| D10 | 「目前位置」的作法（Sidebar、AdminLayout 導覽列、Navbar） | **加一條 2px 標記，顏色依 D1。Sidebar 與導覽列在項目行首；Navbar 貼在 Navbar 的底緣（tab 式，revision 2），不再緊貼文字下方。現有的底色與文字色不動；`SidebarItem` 與原生 `<a>` 的 `NavbarLink` 在 `active` 時輸出 `aria-current="page"`（consumer 自己傳的值優先）**                                                                                                                                                                                  | 標記是形狀訊號，對底色 ≥ 3:1。不動底色與字重，其他 preset 的改變最小（坑 6）。Navbar 的標記若緊貼文字，看起來像 `link` 的底線（D11），改貼底緣才分得開。`aria-current` 是給輔助科技的同一個訊號，`AdminLayout` 的導覽列按鈕本來就有。`renderLink` 路徑的 `aria-current` 依 Q10 的裁決，由文件依版面分開說明。其他選項：字重加粗——文字寬度會變                                                                                                                                                                                                                                                                                                             |
| D11 | `link` 外觀的文字按鈕                                     | **常態就有底線；hover 時底線加粗到 2px。套用到 `Button`、`CopyButton` 的 `link` variant 與日期選擇器的 3 個「今天」文字鈕。顏色維持 `primary`**                                                                                                                                                                                                                                                                                                        | 底線是連結最通用的非顏色訊號，在全部 preset 都成立（baseline 的紫色連結對內文也只有 2.57:1）。revision 3：三個「今天」文字鈕沿用瀏覽器預設外框（Q7，依 D7）；`link` 文字色在部分 preset 不到 4.5:1 另開 GitHub #16（Q8）；`CopyButton` 的 `link` 盒子併入本 change（Q9，AC-47）。其他選項：改用赭色——不到 AA（坑 5）；只在松煙加底線——做不到（坑 6）                                                                                                                                                                                                                                                                                                      |
| D12 | Tree 選取節點                                             | **納入：選取列加行首 2px 標記，顏色是 `accent-foreground`（revision 3，Q6），底色維持 `bg-accent`**                                                                                                                                                                                                                                                                                                                                                    | 松煙 D8 的連帶退步。revision 2 時 S5 以 `primary` 色實作，實測標記對 `accent` 底色只有預設主題 ≥ 3:1（其他四個 preset 1.02 到 2.89）。改用每個主題配給 `accent` 的前景色之後，十個主題都 ≥ 3:1（S5b 實測 4.65 到 14.25）；預設主題下它與 `primary` 幾乎同色                                                                                                                                                                                                                                                                                                                                                                                               |
| D13 | DatePicker、DateRangePicker 的「今天」                    | **納入：與 `Calendar` 一致，由 `bg-muted` 底色改為 1px `primary` 色外框（底色拿掉）；三個元件的今天都輸出 `aria-current="date"`**                                                                                                                                                                                                                                                                                                                      | 同一個概念在同一個元件庫有兩種畫法，其中一種沒有非顏色訊號。改動很小                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D14 | 2.2 節「不納入」清單裡的選中狀態                          | **不改**（`Tabs` 三個 variant、`SegmentedControl`、`ViewToggle`、`Calendar`、DataTable 選取列、`Pagination`、`Steps`、勾選類控制項等）                                                                                                                                                                                                                                                                                                                 | 都已有形狀訊號，且不是松煙退步。寫成 AC-35 保護它們不被順手改到                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D15 | `gradient` variant                                        | **不改，另開 issue**（內容含坑 14 的 hover 對比）                                                                                                                                                                                                                                                                                                                                                                                                      | 不是互動訊號問題。沿用松煙 D12 的結論                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D16 | 公開 API                                                  | **不新增任何匯出、型別、token 或 CSS utility。focus 的 class 以內部常數共用，不從 `src/index.ts` 匯出。`api-report.txt` 零差異。revision 2：hover 機制需要在樣式表裡新增一個內部的註冊屬性 `--arkite-primary-hover-probe`（`@property`、`<color>`），它不是 token、不在 `ThemeTokens`、不給 consumer 設定，Q11 已裁決接受**                                                                                                                            | 需求偏好不新增 API。`ThemeTokens`、`theme-file`、CLI、`violet.css` 都不用動。其他選項：出一個公開的 `focus-ring` utility 讓 consumer 的自訂元件對齊——多一個要維護的公開面；先在 `DESIGN.md` 寫出等價的 Tailwind class 即可                                                                                                                                                                                                                                                                                                                                                                                                                                |
| D17 | `violet.css` 還原不了互動訊號                             | **接受。`MIGRATION.md` 寫明：切回 violet 會還原顏色與圓角，focus 外觀、連結底線、標記是元件行為，不隨主題切換。松煙的證據與 AC-39 維持在松煙的 commit 上有效，不重跑**                                                                                                                                                                                                                                                                                 | 坑 7。這些改變本身是無障礙修正，不該有「切回去」的開關。其他選項：用新的 CSS 變數讓主題可以關掉底線與標記——多出公開 token，而且讓 violet 留著已知缺口。**見待問 Q3**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D18 | 驗收方式                                                  | **三層**：(1) 純運算與原始碼掃描的不變量測試，進 CI；(2) 真瀏覽器、真鍵盤的 computed style 測試（`style-browser` project），量出外框的對比，進 CI；(3) 前後對照的截圖與逐元素比對，放在本 change 目錄，由人在閘門 B 目視                                                                                                                                                                                                                               | 第 (2) 層就是「focus 指示 ≥ 3:1 成為常駐測試」。第 (3) 層重用松煙的 harness 作法，但畫面清單與比對屬性要擴充（坑 13）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D19 | 版本、changeset 與 MR                                     | **minor，與松煙、tree-shaking 同一個版本 0.24.0（README 的發版裁決，revision 2 改正）。本 change 有自己的 changeset；`MIGRATION.md` 寫在 `v0.23.x → v0.24.0` 一段之內**                                                                                                                                                                                                                                                                                | 發版順序是 Wilson 已裁決的事。多個 minor changeset 在同一次切版會合併成一個版本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

### 3.3 對非預設 preset 的觀感改變（逐項）

採納全部建議時，violet、neutral、ocean、forest 與 `createTheme()` 主題會看到的改變只有以下這些；token 的值一個都不變。revision 2：主要按鈕的 hover 在這些主題完全不變（原第 9 項刪除，編號不回收）；第 11 到 14 項是 S1、S2 實作時發現、Wilson 已接受的可見改變；第 15 到 17 項是 revision 3（Q9、Q13、Q14）的裁決帶來的可見改變。第 18 項與第 8、17 項的補述來自 Verify round-01 的觀察 O-2、O-3、O-4，Wilson 於閘門 B 核准在本 change 修正（2026-12-05），不改 AC、不另開 revision。

| #   | 改變                                                                                                                                                                                                                                                                             | 範圍                                                                                                                       | 來自                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| 1   | focus 外框：1px、30–40% 透明 → 2px、不透明、有間距（顏色不變）                                                                                                                                                                                                                   | 全部                                                                                                                       | D2                         |
| 2   | 按鈕類元件被滑鼠點擊後不再顯示外框                                                                                                                                                                                                                                               | 原本用 `focus:` 的 13 處                                                                                                   | D3                         |
| 3   | 錯誤狀態輸入框的 focus 外框：紅色 → `ring` 色                                                                                                                                                                                                                                    | 輸入類元件                                                                                                                 | D4                         |
| 4   | 兩個清除鈕開始有 focus 外框                                                                                                                                                                                                                                                      | `SearchInput`、`DatePicker`                                                                                                | D7                         |
| 5   | 作用中的 Sidebar 項、導覽列群組、Tree 選取節點多一條 2px 標記                                                                                                                                                                                                                    | Sidebar 與導覽列是各 preset 的主色；Tree 是各 preset 的 `accent-foreground`（revision 3）                                  | D10、D12                   |
| 6   | 作用中的 Navbar 項目在 Navbar 底緣多一條 2px 標記（tab 式）；Navbar 連結的點擊範圍延伸到 Navbar 的內容高度，文字位置不變                                                                                                                                                         | 同上                                                                                                                       | D10                        |
| 7   | `link` 外觀的按鈕常態有底線                                                                                                                                                                                                                                                      | 全部                                                                                                                       | D11                        |
| 8   | 日期選擇器的「今天」由 `bg-muted` 底色改為 1px `primary` 外框（底色拿掉），日期文字改為 `text-primary`、`font-medium`（與 `Calendar` 相同，O-4）；今天落在 `DateRangePicker` 的選取範圍內時，外框與範圍底色並存，看得出是今天                                                    | 全部                                                                                                                       | D13                        |
| 9   | ~~主要按鈕 hover 由加深改為提亮~~（revision 2 刪除：非預設主題的 hover 不變）                                                                                                                                                                                                    | —                                                                                                                          | —                          |
| 10  | DateRangePicker 作用中欄位的標示由 1px 淡框變成 2px 不透明；`calendar` variant 的 trigger 在月曆開啟時同樣畫這個框                                                                                                                                                               | 全部                                                                                                                       | D2                         |
| 11  | 錯誤狀態的輸入框聚焦時，邊線維持 `destructive` 色（基準是聚焦時邊線變成主色）                                                                                                                                                                                                    | `Input`、`Textarea`、`Select`、`NumberInput`、`SheetSelect`、`DatePicker`、`DateRangePicker` 的輸入框與 `calendar` trigger | D4（S1 偏差 5、S2 偏差 4） |
| 12  | `Alert` 關閉鈕被鍵盤聚焦時 `opacity` 由 0.7 變 1（X 圖示同時變深）                                                                                                                                                                                                               | `Alert`                                                                                                                    | D2（S2 偏差 1）            |
| 13  | `Button`、`CopyButton`、`TabsTrigger` 的轉場由 `transition-all` 改為 `transition`；consumer 以 `className` 加在這些元件上的寬、高、內距等版面屬性轉場不再有動畫                                                                                                                  | 有這種用法的 consumer                                                                                                      | D2（S1 偏差 2、S2）        |
| 14  | 已選的 `ColorPicker` 色票由 `ring` 色的 `box-shadow` 改為 2px `primary` 色的 `outline`；色票 hover 的框改為 `primary` 色                                                                                                                                                         | `ColorPicker`                                                                                                              | D2、Design 3.1             |
| 15  | `CopyButton` 的 `link` variant 不再有按鈕的盒子：高度由 size 的按鈕高（sm 32、md 40、lg 48、icon 40px）變為文字高（16、20、24、16px），四邊內距與圓角歸 0，與同 size 的 `Button variant="link"` 相同                                                                             | 用 `CopyButton variant="link"` 的 consumer                                                                                 | Q9、AC-47                  |
| 16  | `NavbarLink` 的內容多包一層 `<span>`（DOM 多一層）；`renderLink` 收到的 `children` 變成這個 `<span>`，不再是 consumer 傳入的原始 children；圖示加文字的連結保留兩者之間的空白（S4b 之後一度消失）                                                                                | 用 `NavbarLink` 的 consumer，特別是依賴 `children` 型別或以 `getByText` 取元素的測試                                       | Q13                        |
| 17  | Navbar 連結的 focus 外框由瀏覽器預設外框（S4b 之後包住整個 Navbar 高）改為畫在內層 `<span>` 上的 `ring` 色 2px 緊貼外框：可點擊範圍仍是整個 Navbar 高，外框只框住文字；span 左右 4px、上下 2px 內距（以等量負 margin 抵銷，連結寬度、文字位置與底緣標記不變），外框不貼字（O-3） | 用 `NavbarLink` 的 consumer                                                                                                | Q14、D7、附錄 B／C         |
| 18  | `TagInput` 鍵盤聚焦到標籤的移除鈕時只有移除鈕自己的框；欄位外框只在文字輸入聚焦時出現（revision 3 的實作會同時畫兩層）                                                                                                                                                           | 用 `TagInput` 的 consumer                                                                                                  | O-2、D2                    |

不會改變：預設主題 light 以外的主要按鈕 hover 色（全部 preset 與品牌色）；所有 preset 的靜止外觀（除第 5 到 8、10、14、15 項）；`createTheme()`、`themeFileToCSS()`、CLI、`violet.css` 的輸出。

## 4. 驗收條件

### WCAG 對照：哪些是目標

| 成功準則                            | 等級 | 本 change                                                                                                                                                      |
| ----------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.4.1 Use of Color                  | A    | **目標**：目前位置、Tree 選取、連結、日期選擇器的今天都有非顏色訊號（AC-19、AC-24、AC-26、AC-29、AC-30）                                                       |
| 1.4.11 Non-text Contrast            | AA   | **部分目標**：以外框表示的 focus 指示 ≥ 3:1（AC-02），新增的標記 ≥ 3:1（AC-19）。**不是目標**：選單的鍵盤高亮（D6）、表單控制項的邊界對比（2.2 節）            |
| 2.4.7 Focus Visible                 | AA   | **目標**：補上兩個完全沒有指示的清除鈕（AC-06）；常駐測試禁止拿掉 `outline` 而不補指示（AC-08）。沿用瀏覽器預設外框的元素與附錄 C 的例外維持現狀，兩者都看得見 |
| 2.4.11 Focus Not Obscured (Minimum) | AA   | **不是目標**：講的是被遮住，不是外觀（坑 1）；取決於 consumer 的版面，本 change 沒有量測                                                                       |
| 2.4.13 Focus Appearance             | AAA  | **設計時對齊、不對外宣稱**：外框是 2px 實線、聚焦前後同一位置的像素對比 ≥ 3:1，幾何上符合；但附錄 C 的例外不符合，所以不宣稱                                   |

### 用語

- 「松煙基準」：本分支自 `feat/default-theme-soot` 分出的 commit（目前 `ea1832a`）build 出來的套件。
- 「五個 preset」：`themePresets` 的 `default`、`violet`、`neutral`、`ocean`、`forest`，各有 light 與 dark。
- 「四種底色」：`background`、`card`、`muted`、`secondary`。
- 「鍵盤聚焦」：以真正的 Tab 或方向鍵讓元素符合 `:focus-visible`，不是用程式強制狀態。
- 「指示元素」：畫出 focus 外框的那個元素。多數就是被聚焦的元素；原生輸入被隱藏的控制項（`Checkbox`、`Radio`、`Switch`、`CheckboxCard`、`TagInput`、`ColorPicker` 的色碼欄）是它外面看得見的那個框。附錄 B 逐一列出。
- 「松煙 light 主色值」：字串 `24 10% 13%`，即 `src/styles/index.css` 的 `:root` 與 `defaultTheme.light.primary` 的 `--primary`。
- 「預設主題 light」：`<body>` 上 `--primary` 的 computed 值恰為松煙 light 主色值。
- 「松煙基準的 computed 值」：同一個情境、同一個瀏覽器，以本 change 分出點的樣式表算出的 computed 值。
- 下列條件依第 3 節的建議與 revision 2、revision 3 的裁決（Q6 到 Q14 已全數裁決）。

### A. Focus 指示

- **AC-01** `[property]` WHEN 附錄 B 的任一元素被鍵盤聚焦 WHILE 主題是五個 preset 的任一個、light 或 dark THE SYSTEM SHALL 使指示元素的 computed `outline-style` 為 `solid`、`outline-width` ≥ 2px、`outline-color` 的 alpha 為 1 且等於該主題 `--ring` 解析出的顏色。
- **AC-02** `[property]` WHEN 附錄 B 的任一元素被鍵盤聚焦 WHILE 它放在四種底色的任一種上、主題是五個 preset 的任一個、light 或 dark THE SYSTEM SHALL 使 `outline-color` 對元素所在底色的對比 ≥ 3:1（兩種幾何的外框都畫在元素外側，落在底色上）。
- **AC-03** WHEN 附錄 B 的任一元素被鍵盤聚焦 THE SYSTEM SHALL 使 computed `outline-offset` 等於附錄 B 該列的幾何（外推 `2px`、緊貼 `0px`），且外框四個邊的中點在截圖上都是 `outline-color`（沒有被 `overflow` 裁掉）。
- **AC-04** WHEN 附錄 B 裡的按鈕類元素以滑鼠點擊取得焦點 THE SYSTEM SHALL 不顯示 focus 指示：被聚焦的元素與其指示元素都沒有 `ring` 色的 `outline`（computed `outline-style` 為 `none`，或 `outline-color` 不等於 `--ring` 的顏色），也沒有 `ring` 色的 `box-shadow`；WHEN 文字輸入類元素以滑鼠點擊取得焦點 THE SYSTEM SHALL 顯示與鍵盤聚焦相同的外框。revision 2 的分類與例外：
  - 原生 `<select>`（`Pagination` 與 `DataTable` 的每頁筆數）歸**文字輸入類**：Chromium 145 實測滑鼠點擊後符合 `:focus-visible`，出框（附錄 A.6）。判準是「指示元素有外框，若且唯若被聚焦的元素符合 `:focus-visible`」；其他瀏覽器的啟發式不同時，以該瀏覽器的 `:focus-visible` 為準。
  - 被點擊即成為「已選」的元素（`ColorPicker` 的色票）：點擊後依 AC-10 以 `primary` 色的框標示已選，不算違反（在 `ring` 等於 `primary` 的 preset 也是）。
  - `DateRangePicker` `calendar` variant 的 trigger：點擊會開啟月曆，開啟期間依 AC-10 畫 `ring` 色的作用中框，**明列為例外**；月曆關閉後回到本條的判準。
- **AC-05** WHEN `error` 為 true 的輸入類元件（`Input`、`Textarea`、`Select`、`NumberInput`、`Combobox`、`DatePicker`、`DateRangePicker`、`TagInput`、`ColorPicker`、`PinInput`、`SheetSelect`）被鍵盤聚焦 THE SYSTEM SHALL 使 `outline-color` 等於 `--ring` 的顏色，且聚焦期間邊線顏色仍等於 `--destructive` 的顏色（松煙基準在聚焦時邊線會變成 `--primary`；這是 3.3 節第 11 項的可見改變）。
- **AC-06** WHEN 鍵盤聚焦 `SearchInput` 的清除鈕或 `DatePicker` 的清除鈕 THE SYSTEM SHALL 符合 AC-01（松煙基準下這兩個元素聚焦時沒有任何視覺變化）；WHEN 鍵盤聚焦沿用瀏覽器預設外框的元素（抽樣：`Breadcrumb` 連結、`Toast` 關閉鈕、`ViewToggle` 選項、`Tree` 節點列、`DataTable` 排序鈕）THE SYSTEM SHALL 使其 computed `outline-style` 不為 `none`，與松煙基準相同。
- **AC-07** WHEN 瀏覽器處於 `forced-colors: active` WHILE 附錄 B 的任一元素被鍵盤聚焦 THE SYSTEM SHALL 使 computed `outline-style` 仍為 `solid`、`outline-width` ≥ 2px。
- **AC-08** `[property]` WHEN 掃描 `src/components/` 下的原始碼（排除 `*.stories.tsx` 與 `*.test.tsx`）THE SYSTEM SHALL 滿足：(a) 沒有帶透明度的 `ring-ring/<數字>` 或 `outline-ring/<數字>`；(b) 沒有以 `focus:`、`focus-visible:`、`focus-within:`、`peer-focus-visible:`、`has-[:focus-visible]:` 為前綴的 `ring-*` class；(c) 每一處 `outline-none` 或 `outline-hidden`，不是同時帶有 focus 作法的 class，就是列在附錄 C；(d) 附錄 C 的例外恰為 9 處、「指示畫在外層」恰為 2 處。
- **AC-09** `[property]` WHEN 以任意合法 hex 呼叫 `createTheme()` 並套用其 light 或 dark token THE SYSTEM SHALL 使被鍵盤聚焦的 `Button` 與 `Input` 符合 AC-01 的結構，且 `outline-color` 等於該主題的 `ring`（也就是它的 `primary`）；元件庫不另外替換或加深這個顏色。
- **AC-10** WHEN `DateRangePicker` 的月曆開啟 THE SYSTEM SHALL 在作用中的欄位畫出與 AC-01 相同結構的外框（2px、實線、不透明、`ring` 色、緊貼），月曆關閉後不畫；作用中的欄位在 `input` variant 是正在編輯的起日或迄日輸入框，在 `calendar` variant 是 trigger。WHEN `ColorPicker` 的某個色票是目前的值 THE SYSTEM SHALL 以 2px、不透明、`primary` 色的框標示它，且該色票被鍵盤聚焦時另外符合 AC-01。

### B. 主要按鈕的 hover

revision 2 依 D8 重寫本節。AC-11 到 AC-18 的編號保留，內容改為「只修預設主題 light」的條件。

- **AC-11** `[property]` WHEN `<body>` 上 `--primary` 的 computed 值不是松煙 light 主色值 THE SYSTEM SHALL 使任何元素上 `--color-primary-hover` 解析出的值、以及主要按鈕 hover 時的 computed `background-color`，與松煙基準的 computed 值**逐字相同**。情境至少涵蓋：預設主題 dark（`<html class="dark">`）；以 `violet.css`、`applyTheme()`／`applyDarkTheme()`（寫在 `<html>` 的 inline style）、`themeToCSS()` 產生的 `:root` 規則、`themeFileToCSS()`（CLI `theme apply` 的輸出）套用 violet、neutral、ocean、forest 與 `createTheme({ primary })`（`#2563eb`、`#4263EB`、`#10b981`、`#635bff`），light 與 dark；上述任一主題下的巢狀 `.dark` 子樹。
- **AC-12** WHEN 主題是預設主題 light 且 consumer 沒有覆寫 `--color-primary-hover` WHILE 瀏覽器支援自訂屬性的 container style query THE SYSTEM SHALL 使 `<body>` 的後代元素上 `--color-primary-hover` 解析出的顏色等於 `color-mix(in oklab, <主色> 88%, white)`（8-bit sRGB `[59, 55, 52]`，每個 channel 相差 ≤ 1），主要按鈕 hover 色對常態色的亮度比 ≥ 1.3（實測 1.37），`primary-foreground` 對 hover 色的對比 ≥ 4.5:1（實測 11.10）。主色以 `applyTheme(defaultTheme)` 寫在 `<html>` 上時同樣成立。
- **AC-13** `[property]` WHEN 主題是五個 preset 的任一個、light 或 dark THE SYSTEM SHALL 使 `primary-foreground` 對主要按鈕 hover 色、`destructive-foreground` 對 `destructive` hover 色的對比 ≥ 4.5:1。（revision 2 縮小範圍：revision 1 對「任意 `createTheme()` 主色」的要求在松煙基準就不成立，8192 個主色有 1187 個低於 4.5:1，全部是深色前景配加深的 hover，例如 ark-crm dark 4.04:1、mutant-go dark 4.41:1，見附錄 A.7。本 change 不改其他主題的 hover，問題列為待問 Q12。）
- **AC-14** WHEN 主題是預設主題 light THE SYSTEM SHALL 使主要按鈕 hover 色對常態色的亮度比 ≥ 1.3；WHEN 主題是其餘九個 preset 模式 THE SYSTEM SHALL 使亮度比與松煙基準相同（neutral light 維持 1.14，是已知限制）。
- **AC-15** WHEN 指標移到 `primary` 或 `destructive` 的 `Button` 上 THE SYSTEM SHALL 使該按鈕的 computed `opacity` 為 1、`background-color` 的 alpha 為 1。
- **AC-16** WHEN consumer 在 `styles.css` 之後、不分層的 `:root` 規則裡設定 `--color-primary-hover` THE SYSTEM SHALL 使 `hover:bg-primary-hover` 用到 consumer 的值，**包含預設主題 light**（本 change 的覆寫在這種情況下不得生效）。
- **AC-17** IF 瀏覽器不支援自訂屬性的 container style query THEN THE SYSTEM SHALL 使 `--color-primary-hover` 等於松煙基準的值（預設主題 light 也維持加深）。以原始碼斷言：`src/styles/index.css` 的 `@theme` 內 `--color-primary-hover` 的宣告與松煙基準逐字相同；往白混的宣告只出現在 `@container style(...)` 區塊之內；原始碼不含 relative color 語法（`from`）。
- **AC-18** `[property]` WHEN 以 `src/theme/contrast.ts` 計算某個主色的 hover 亮度 THE SYSTEM SHALL 對松煙 light 主色值採往白混 12%、對其他主色採往黑混 12%，且與瀏覽器在對應主題下解析出的 `--color-primary-hover` 的亮度相差 ≤ 0.005；`--color-destructive-hover` 的宣告與松煙基準逐字相同。
- **AC-46**（revision 2 新增）WHEN 以下列五條建置路徑建置一個引用本套件 `styles.css` 的 consumer app：`@tailwindcss/vite`（本 repo 的版本）加 Vite production build，`cssMinify` 分別為不壓縮、esbuild、lightningcss；`@tailwindcss/postcss` 4.3.x 加 Next 的 CSS 壓縮 THE SYSTEM SHALL 在每一條路徑的產物上 AC-11、AC-12、AC-16 都成立，且產物裡的 `@container` 條件與 `@property` 規則仍在。

### C. 目前位置

- **AC-19** `[property]` WHEN `SidebarItem` 的 `active` 為 true WHILE 主題是五個 preset 的任一個、light 或 dark THE SYSTEM SHALL 在該項目盒內的行首邊緣畫出寬 2px、高度至少為項目高度一半的實心標記，顏色等於 `--primary` 解析出的顏色，且標記對項目底色的對比 ≥ 3:1（以截圖在標記位置取樣驗證）。
- **AC-20** WHEN `SidebarItem` 的 `active` 為 true 且 consumer 沒有傳 `aria-current` THE SYSTEM SHALL 在渲染出的 `<button>` 或 `<a>` 上輸出 `aria-current="page"`；WHEN consumer 傳了 `aria-current` THE SYSTEM SHALL 使用 consumer 的值；WHEN `active` 不為 true THE SYSTEM SHALL 不輸出這個屬性。
- **AC-21** WHEN Sidebar 處於收合狀態，或文件方向是 `dir="rtl"` THE SYSTEM SHALL 仍畫出 AC-19 的標記；RTL 時標記在項目的右側邊緣。
- **AC-22** WHEN 比較同一個 Sidebar 裡作用中與非作用中的項目 THE SYSTEM SHALL 使兩者的圖示與文字起點的水平位置相同，且項目的寬高與松煙基準相同（標記不佔版面）。
- **AC-23** WHEN `AdminLayout` 的收合導覽列裡某個群組是作用中 THE SYSTEM SHALL 以 AC-19 的同一種標記標示它，並保留既有的 `aria-current="page"`。
- **AC-24** WHEN `NavbarLink` 或 `NavbarItem` 的 `active` 為 true WHILE 它放在 `NavbarContent` 裡（直接放，或包在 `NavbarItem` 裡）THE SYSTEM SHALL 畫出一條高 2px 的實心標記（revision 2 改貼 Navbar 底緣）：水平範圍等於該項目的寬；標記的下緣與 `Navbar` 根元素 border box 的下緣相差 ≤ 1px（`bordered` 時疊在底邊線上或緊貼其上），`Navbar` 的 `height` 是預設 64px 或 consumer 自訂（例如 48px、80px）時都成立；顏色等於 `--primary` 解析出的顏色，對 Navbar 底色的對比 ≥ 3:1；項目文字的位置與松煙基準相同（差 ≤ 1px），預設高度下標記上緣與文字下緣至少相距 8px。作用中的 `NavbarItem` 裡面包著作用中的 `NavbarLink` 時，畫面上只有一條標記。WHEN `NavbarLink` 以原生 `<a>` 渲染且 `active` 為 true THE SYSTEM SHALL 輸出 `aria-current="page"`（consumer 傳的值優先）。
- **AC-25** WHEN Sidebar、導覽列、Navbar 的項目不是作用中（包含 hover 與被聚焦的狀態）THE SYSTEM SHALL 不畫 AC-19、AC-24 的標記。

### D. 連結外觀

- **AC-26** WHEN 渲染 `Button variant="link"`、`CopyButton` 的 `link` variant、`DatePicker` 的「今天」鈕、`DateRangePicker` 的兩個「今天」鈕 THE SYSTEM SHALL 使常態的 computed `text-decoration-line` 含 `underline`、`text-underline-offset` 為 `4px`，文字顏色等於 `--primary` 的顏色。
- **AC-27** WHEN 指標移到 AC-26 的任一元素上 THE SYSTEM SHALL 使 computed `text-decoration-thickness` 為 `2px`，其餘同 AC-26。
- **AC-28** WHEN AC-26 的元素為 disabled THE SYSTEM SHALL 仍有底線，且 computed `opacity` 與松煙基準相同（0.5）。

### E. 其他選中訊號

- **AC-29** WHEN `Tree` 的某個節點是 `selectedKey` THE SYSTEM SHALL 在該列行首畫出寬 2px 的實心標記，顏色等於 `--accent-foreground` 的顏色、對該列 `accent` 底色的對比在五個 preset 的 light 與 dark（十個主題）都 ≥ 3:1，並保留既有的 `aria-selected="true"`；被 hover 而未選取的列沒有標記。（revision 3 依 Q6 改寫。被 hover 中的選取列底色是 `accent/50`，不在本條範圍；其中 neutral dark 的標記對它是 2.95:1，記為已知限制。）
- **AC-47**（revision 3 新增，Q9）WHEN 渲染 `CopyButton variant="link"`，size 為 `sm`、`md`、`lg` 或 `icon` THE SYSTEM SHALL 使其 computed `height`、四邊 `padding`、四角 `border-radius` 與同 size、同內容的 `Button variant="link"` 逐值相等（`icon` 以同樣的 16px 圖示比較）。
- **AC-30** WHEN `DatePicker` 或 `DateRangePicker` 的月曆顯示今天且今天不是選取日 THE SYSTEM SHALL 使今天那一格有 1px 實線邊框，顏色等於 `--primary` 的顏色，且沒有 `muted` 底色（revision 2 澄清：外框取代原本的 `bg-muted`）；WHEN `Calendar`、`DatePicker`、`DateRangePicker` 渲染今天那一格 THE SYSTEM SHALL 在該按鈕輸出 `aria-current="date"`。

### F. 不得改變的行為

- **AC-31** `[property]` WHEN 比對候選版與松煙基準 THE SYSTEM SHALL 使以下逐字相同：五個 preset 的全部 token；`src/styles/index.css` 的 `:root` 與 `.dark` 區塊；`src/styles/themes/violet.css`；任意合法輸入下 `createTheme()` 的回傳值與 `themeFileToCSS()` 的字串；`arkite-ui theme apply --print` 的輸出。
- **AC-32** WHEN 重新產生 `api-report.txt` 並與松煙基準比對 THE SYSTEM SHALL 沒有任何差異；`package.json` 的 `exports` 也沒有差異。
- **AC-33** WHEN 對 AC-44 的畫面清單中「靜止」的畫面（沒有 hover、沒有 focus），在五個 preset 的 light 與 dark 下逐元素比對候選版與松煙基準 THE SYSTEM SHALL 使 computed `color`、`background-color`、四邊 `border-color`、四角 `border-radius`、`box-shadow`、`outline-style`、`outline-width`、`text-decoration-line`、`font-weight` 的差異只出現在標了記號的元素：作用中的 Sidebar 項與導覽列群組、作用中的 Navbar 項（以及 revision 2 撐高後的 `NavbarContent` 與 Navbar 連結的盒子尺寸，但不在比對屬性內）、Tree 選取節點、`link` 外觀的文字鈕、日期選擇器的今天、ColorPicker 的已選色票、`DateRangePicker` 的作用中欄位與月曆開啟時的 `calendar` trigger（revision 2 補：畫面含月曆開啟狀態時）；`CopyButton` 的 `link` variant（revision 3 補：AC-47 使四角 `border-radius` 歸 0）；`NavbarLink` 內新增的 `<span>`（revision 3 補：松煙基準沒有這個元素，比對時列為無法配對，不算差異）。
- **AC-34** WHEN 主題是 violet、neutral、ocean、forest（light 與 dark；以 `violet.css` 或 `applyTheme()` 套用）、default dark，或 `createTheme({ primary: '#2563eb' })`、`createTheme({ primary: '#4263EB' })`、`createTheme({ primary: '#10b981' })`（以 `applyTheme()` 與 `themeFileToCSS()` 的輸出套用）THE SYSTEM SHALL 使主要按鈕 hover 時的 computed `background-color` 與松煙基準逐字相同（revision 2 由「8-bit 相差 ≤ 1」收緊為逐字相同；neutral light 回到本清單）。
- **AC-35** WHEN 渲染以下元件的選中狀態 THE SYSTEM SHALL 使其 computed `color`、`background-color`、`border-color`、`box-shadow` 與松煙基準相同：`Tabs` 三個 variant 的作用中分頁、`SegmentedControl` 與 `ViewToggle` 的選中項、已勾選的 `Checkbox`／`Radio`／`Switch`／`CheckboxCard`、`Pagination` 的目前頁、`Steps` 的三種狀態、`Calendar` 的選取日、`DataTable` 的選取列。
- **AC-36** WHEN 在候選版執行松煙新增或改寫的常駐測試（`default-sync`、`violet-sync`、`presets` 的 ring 與 14 組配對、`create-theme` 的基準 fixture、`radius`／`elevation`／`default-theme`／`violet-theme` 的 style 測試、`Card` 測試、`init` 測試）THE SYSTEM SHALL 全部通過，且這些測試的斷言沒有被刪除或放寬（只允許為 D8 更新 `presets.test.ts` 裡 hover 的算法）；`changes/2026-12-04-default-theme-soot/` 下沒有任何檔案變動。
- **AC-37** WHEN 執行既有的 `*.keyboard.test.tsx` THE SYSTEM SHALL 全部通過，且這些檔案除了新增斷言之外沒有修改（鍵盤操作行為不變）。

### G. 文件、生成檔、發版

- **AC-38** WHEN 閱讀 `DESIGN.md` THE SYSTEM SHALL 滿足：不再出現「most components draw the ring 1px wide at 30–40% opacity」這段限制說明；寫明 focus 的作法（2px、實線、不透明、`ring` 色的 `outline`，兩種幾何與各自的適用情況）以及 consumer 自訂元件該寫的 class；寫明五個 preset 保證 3:1、`createTheme()` 主題的對比取決於品牌色；列出附錄 C 的例外；hover 一段改為「預設主題 light 提亮、其他主題加深，永不降低不透明度」，並寫明提亮只在主色恰為松煙 light 值、consumer 沒在 `:root` 覆寫 hover、瀏覽器支援自訂屬性 style query 時發生，以及覆寫 `--color-primary-hover` 要寫在 `:root`；寫明選中與目前位置不可只靠顏色、`ring` 色只用於 focus。
- **AC-39** WHEN 閱讀 `MIGRATION.md` 的 `v0.23.x → v0.24.0` 一段 THE SYSTEM SHALL 有「互動訊號」小節，內容含：(a) 3.3 節的改變清單（含第 11 到 14 項）與預設主題 light 的 hover 提亮；(b) 這些改變不隨主題切換，`violet.css` 不會還原；(c) 外框被 `overflow` 裁掉時的處理方式；(d) 覆寫 `--color-primary-hover` 仍然有效，要寫在 `:root`；(e) consumer 自己寫的 `ring-ring/40` 不會自動更新；(f) `createTheme()` 主題的 focus 對比限制；(g) `Button`、`CopyButton`、`TabsTrigger` 的 `transition-all` 改為 `transition` 對 consumer `className` 的影響。（revision 2 改正版本號：0.24.0。）
- **AC-40** WHEN 檢查 `.changeset/` THE SYSTEM SHALL 有一個屬於本 change、宣告 `'@arkite-ui/core': minor` 的 changeset，內文含改變清單與「Downstream」段；`pnpm changeset status --since=origin/main` 通過。
- **AC-41** WHEN 執行 `pnpm build` 與 `pnpm vitest run src/api-surface.test.ts` THE SYSTEM SHALL 測試通過，且 `git status` 顯示 `llms.txt`、`llms-full.txt`、`api-report.txt` 沒有未提交的變動。
- **AC-42** WHEN MR pipeline 執行 THE SYSTEM SHALL 通過 `lint`、`typecheck`、`test`、`format`、`audit`、`size`、`smoke:next`、`keyboard:browser`（含 `style-browser`）、`treeshake`、`changeset:check` 與 React 19 矩陣；`verify:treeshake` 的四個門檻與 `size-limit` 的上限都不高於松煙基準。
- **AC-43** WHEN 檢查 `pnpm pack` 產出的 tarball THE SYSTEM SHALL 不含 `changes/` 下任何檔案。

### H. 視覺證據（閘門 B 需人工目視）

- **AC-44** WHEN change 進入閘門 B THE SYSTEM SHALL 在 `changes/2026-12-04-interaction-signals/04-verify/evidence/` 提供可重跑的腳本與對照截圖：｛松煙基準、候選版｝×｛default、violet（以 `violet.css`）、neutral、ocean、forest、`createTheme({ primary: '#2563eb' })`｝×｛light、dark｝，視窗 1440×900。畫面至少含：Sidebar（作用中項、聚焦另一項、收合、RTL）；AdminLayout 收合導覽列；Navbar；`Button` 七個 variant 的常態、hover、鍵盤聚焦；`link` 文字鈕放在一段內文與表格儲存格裡；表單（`Input` 聚焦、錯誤狀態的 `Input` 聚焦、`Checkbox`、`Radio`、`Switch`、`Select`、兩個清除鈕聚焦）；`Tabs` 三個 variant 與 `SegmentedControl` 的聚焦；`Calendar` 與開啟的 `DatePicker`、`DateRangePicker`（今天、聚焦的日期）；`Tree`（選取、hover）；`DataTable`（選取列、聚焦的表頭勾選框）；`Modal` 的關閉鈕聚焦；預設主題在 `forced-colors: active` 下的按鈕與輸入框聚焦。
- **AC-45** WHEN 產生 AC-44 的證據 THE SYSTEM SHALL 同時輸出逐元素比對報告，作為 AC-33 的機器判定；報告含一組對照（聚焦與 hover 的畫面必須出現差異），對照為 0 時整份報告判定為無效。

## 5. 資安觸發標注

逐項比照 `SECURITY-STANDARDS.md` 的觸發點：

| 觸發點                | 是否觸發 | 說明                                                       |
| --------------------- | -------- | ---------------------------------------------------------- |
| 認證／token（§3）     | 無       | 不涉及                                                     |
| 資源存取控制（§2.1）  | 無       | 純樣式與 ARIA 屬性，沒有資源或租戶邊界                     |
| CI 憑證（十三）       | 無       | 只在既有的 `keyboard:browser` job 多跑測試，不使用任何憑證 |
| CSRF（十四）          | 無       | 不涉及                                                     |
| 上傳／webhook（十五） | 無       | 不涉及                                                     |
| AI／LLM（十六）       | 無       | `llms.txt` 是生成的靜態文件，沒有模型呼叫                  |

沒有需要反向 AC 的資安項目。與本 change 相關的非資安防線已寫成 AC：品牌 consumer 的輸出不被改動（AC-31）、品牌色的 hover 不變（AC-11、AC-34）、公開 API 不變（AC-32）、change 文件不進 npm 套件（AC-43）。

**公開門面標注**（對外動作，每一組都需另行授權）：

- 本 change 與松煙一起發版；npm 套件頁面、`ui.foson.co` 的 Storybook、`starter.foson.co` 的外觀會同時改變。
- 對外文字（changeset、`MIGRATION.md`、`DESIGN.md`）只能說「以外框表示的 focus 指示在內建 preset 達 3:1」，不可寫成「符合 WCAG 2.2 AA」或「通過 1.4.11」：選單高亮（D6）與控制項邊界不在範圍內。
- 建議另開的 issue（`gradient`、選單高亮、控制項邊界對比等）若開在公開的 GitHub repository，屬對外動作，見待問 Q5。

## 6. 風險與未決

| 風險                                                                                                                                           | 影響                                                                            | 處理                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| container style query 的覆寫只在 Chromium 145 與 Playwright 的 WebKit 建置、五條建置路徑的拋棄式頁面驗過（附錄 A.5），還不是套件本身的建置產物 | 某個 consumer 的建置流程改寫 `--primary` 的寫法或刪掉 `@property`，修正就不生效 | 失敗方向是安全的：條件不成立，hover 維持加深（等於現況），不會變透明。S3 以套件本身重驗 AC-46 的五條路徑 |
| 瀏覽器支援：自訂屬性的 style query 需要 Chrome／Edge 111、Firefox 151、Safari 18（MDN browser-compat-data 8.1.12，附錄 A.5）                   | 較舊的瀏覽器在預設主題 light 的 hover 維持 1.07 到 1.08                         | AC-17；不會壞，只是沒有改善                                                                              |
| `outline` 被 consumer 自己的 `overflow: hidden` 容器裁掉                                                                                       | 外框少一邊或整圈不見                                                            | 附錄 B 對元件庫內部的容器逐一指定幾何（AC-03）；consumer 的容器寫進 `MIGRATION.md`                       |
| 墨色標記不夠醒目（方向 A 的風險）                                                                                                              | 閘門 B 才發現觀感不對                                                           | revision 2：已在 S4 後以對照截圖裁決為方向 A（Q1）                                                       |
| 35 個檔案同時改 class                                                                                                                          | 漏改或改錯                                                                      | AC-08 的原始碼掃描讓漏改直接轉紅；AC-33 的逐元素比對抓出多改的                                           |
| `transition-all` 會讓外框淡入                                                                                                                  | 聚焦後前 200ms 外框不完整                                                       | Design 規定 focus 指示不參與轉場                                                                         |
| Consumer 的快照測試記錄了 class 字串                                                                                                           | 升版時測試失敗                                                                  | changeset 的 Downstream 段提醒                                                                           |
| neutral light 與主色很深的品牌色 hover 偏弱（neutral light 亮度比 1.14）                                                                       | 這些主題的主要按鈕 hover 仍幾乎看不出                                           | revision 2 的已知限制：Wilson 裁決只修預設主題，其他主題逐字不變。可另案處理                             |
| 與松煙分支的關係                                                                                                                               | 松煙分支若再有 commit，本分支要 rebase，「松煙基準」跟著移動                    | README 記錄分出點；AC 以「分出的 commit」定義基準                                                        |

**舊資料相容：** 沒有資料遷移；已提交的 `arkite-theme.css` 不受影響（AC-31）。

**效能：** 不新增匯出；class 字串長度略減。`size-limit` 與 `verify:treeshake` 的門檻不調（AC-42）。

revision 2 新增的 hover 相關風險：

| 風險                                                                | 影響                                      | 處理                                                                                                 |
| ------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 主色的寫法與 `24 10% 13%` 不同（例如 `24deg 10% 13%`、多餘的空白）  | 條件不成立，不套用修正，hover 維持加深    | 已知限制，失敗方向安全。`:root`、`defaultTheme`、`themeToCSS()` 的輸出都是 `24 10% 13%`              |
| consumer 在 `<body>` 上覆寫 `--color-primary-hover`（不是 `:root`） | 預設主題 light 下被 `body > *` 的覆寫蓋掉 | `DESIGN.md`、`MIGRATION.md` 寫明覆寫要寫在 `:root`（AC-38、AC-39）；寫在 `body` 更下層的元素仍然勝出 |
| Shadow DOM 內的元件（`:host` 會重新宣告 `@theme` 變數）             | 修正不生效，維持加深                      | 已知限制，沒有實測                                                                                   |
| 新增的內部屬性 `--arkite-primary-hover-probe` 被當成公開 API        | consumer 依賴它，之後難以移除             | `DESIGN.md` 不列出它；樣式表註解寫明內部用途。Q11 已裁決接受                                         |

**沒有驗證的事：** 出貨的 Firefox（151 以上）與 Safari（18 以上）的實際呈現：WebKit 只跑了 Playwright 快取中的 trunk 建置（回報 26.0），不等於出貨的 Safari；各 consumer 的實際畫面；附錄 A.5 是拋棄式頁面加 `index.css` 副本，不是 tarball 解開後的套件。

## 7. 待問清單（無法從 repo 判斷，需要 Wilson 回答）

Q1 到 Q5 已在閘門 A（2026-12-04）與 2026-12-05 裁決，留作紀錄。Q6 到 Q12 是 revision 2 新增的問題，Q13、Q14 是 S4b 的新發現；**全部已於 revision 3（2026-12-05）採建議裁決**，結果見文末摘要。下表保留提問當時的文字。

| #   | 問題                                                                                                                                                                                                                                                                             | 為什麼問                                                                                                                                                                                                                                                                      | 建議                                                                                                                                                                                                                                                                                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Q1  | 「目前位置」的標記要墨色（方向 A）還是赭色（A′）？是否同意在 S4 完成後先看兩者的真實截圖再定案？                                                                                                                                                                                 | 純觀感取捨；A 與 A′ 在其他 preset 上結果相同，只差松煙的一個顏色                                                                                                                                                                                                              | **已裁決（2026-12-05）：方向 A**                                                                                                                                                                                                                                                           |
| Q2  | `createTheme()` 的品牌色偏亮時，focus 外框達不到 3:1（例：ark-shield 的 `#10b981` 是 2.59:1）。接受並寫進文件，還是要讓 `createTheme()` 自動加深 `ring`（需修訂松煙已核准的 AC-19）？                                                                                            | 這是對品牌 consumer 的政策：輸出穩定，還是無障礙保證                                                                                                                                                                                                                          | **已裁決（2026-12-04）**：本 change 接受並文件化；加深 `ring` 另案                                                                                                                                                                                                                         |
| Q3  | 發版後 `@import '…/themes/violet.css'` 會還原顏色與圓角，但 focus 外觀、連結底線、標記不會還原。可以接受嗎？                                                                                                                                                                     | 松煙的 `MIGRATION.md` 目前寫的是「一行切回」；本 change 之後這句話要加但書                                                                                                                                                                                                    | **已裁決（2026-12-04）**：接受                                                                                                                                                                                                                                                             |
| Q4  | MR 怎麼開：併進松煙的 !21，還是另開一個以 `feat/default-theme-soot` 為目標分支的 MR？                                                                                                                                                                                            | 影響 pipeline 怎麼跑、兩個 change 的回退能否分開                                                                                                                                                                                                                              | **已裁決（2026-12-04）**：另開 MR；!21 已先合併進 `main`                                                                                                                                                                                                                                   |
| Q5  | 盤點時記下、不在本 change 的問題，是否授權開 issue，開在哪裡？                                                                                                                                                                                                                   | 開公開 issue 是對外動作                                                                                                                                                                                                                                                       | **已裁決（2026-12-04）**：開在 GitHub（#9 到 #15）                                                                                                                                                                                                                                         |
| Q6  | Tree 選取列的標記在 violet、neutral、ocean、forest 對 `accent` 底色只有 1.02 到 2.89:1（預設主題 13.92／12.37），AC-29 的對比條件只在預設主題成立。選項：(a) 對比條件只限預設主題，其他 preset 註明選取訊號是 `accent` 填色；(b) 標記改用 `accent-foreground` 色；(c) 接受現狀   | 證據：`03-build.md` S5「Tree 選取列的標記」表。其他 preset 的 `accent` 是飽和彩色，選取列對 `card` 本來就有 1.99 到 10.30:1 的填色訊號；forest dark 的標記等於看不見（1.02）。`accent-foreground` 對 `accent` 在十個主題是 4.65 到 14.25:1，預設主題下它與 `primary` 幾乎同色 | **建議 (b)**：十個主題都看得見，預設主題的觀感不變；代價是 AC-29 與 D1 對 Tree 改為「`accent-foreground` 色」，S5 補一個 class 與測試。hover 中選取列（`accent/50`）上的對比要在補做時一併量                                                                                               |
| Q7  | 日期選擇器的三個「今天」文字鈕要不要加 focus 外框？附錄 B 與 D7 說不動（沿用瀏覽器預設外框），Design 3.4 revision 1 的表格寫 `focusRing`，兩者矛盾；目前實作沒有加                                                                                                               | 證據：`03-build.md` S5 偏差 2。三顆是 `<button>`，有瀏覽器預設外框，合規（SC 2.4.7）；外觀與同一浮層裡用 `ring` 色外框的日期格不一致                                                                                                                                          | **建議依 D7 不加**：Design 3.4 改為「沿用瀏覽器預設外框」，零程式變動；外觀一致列入既有的 D7 後續 issue。若要加：附錄 B 補一列、幾何用緊貼（其中兩顆是 `w-full`，外推會貼到浮層邊緣）                                                                                                      |
| Q8  | `link` 文字色在部分 preset 對底色不到 4.5:1：violet dark 3.84／3.57（`background`／`card`）、ocean light 4.46（`background`）、forest light 4.41／4.49。是否另開 GitHub issue？                                                                                                  | 證據：`03-build.md` S5「連結文字」表。這是各 preset `primary` 當文字色的既有性質，基準相同；本 change 不能改 token（AC-31）                                                                                                                                                   | **建議另開 issue，不在本 change 處理**。開在公開的 GitHub 是對外動作，需要授權                                                                                                                                                                                                             |
| Q9  | `CopyButton` 的 `link` variant 仍有按鈕的高度與內距（實測高 40px、左右內距 16px；`Button` 的 link 是 20px、0），因為 `h-auto p-0 rounded-none` 寫在 size class 之前被 `cn()` 蓋掉；加了常態底線後更顯眼。併入本 change 或另開 issue？                                            | 證據：`03-build.md` S5「請 orchestrator 決定」4。既有問題；修正是調整 class 順序，會讓用 `link` variant 的 `CopyButton` 版面變小                                                                                                                                              | **建議併入本 change**：與 D11 同一個視覺單元，0.24.0 本來就含 CopyButton 修正。採納時新增 AC-47：「WHEN 渲染 `CopyButton` 的 `link` variant（任一 size）THE SYSTEM SHALL 使其 computed `height`、`padding`、`border-radius` 與同 size 的 `Button variant="link"` 相同」，並在 3.3 節加一項 |
| Q10 | `AdminLayout` classic 版面搭配 `renderLink` 時，內層的 `SidebarItem` `<button>` 已帶 `aria-current="page"`；consumer 若依 Design 3.3 revision 1 的文件建議也在自己的連結上設，會有兩層。是否修訂 AC-20 或 Design 3.3？                                                           | 證據：`03-build.md` S4「待上游裁決」3。連結包按鈕的互動元素巢狀是既有問題（第 7 節清單第 4 項，已開 issue）                                                                                                                                                                   | **建議 AC-20 不改，修訂 Design 3.3 的文件說明**：rail（收合導覽列）的 `renderLink` 由 consumer 在連結上設 `aria-current`；classic 版面的 `renderLink` 不要再設（內層按鈕已有）。巢狀結構隨既有 issue 處理                                                                                  |
| Q11 | hover 機制需要在樣式表新增一個內部的註冊屬性 `--arkite-primary-hover-probe`（`@property`、`<color>`）與一段 `@container` 規則。D16 寫「不新增 token 或 CSS utility」；它不是 token、不在 `ThemeTokens`、`api-report.txt` 不變，但 consumer 的 CSS 裡看得到這個名字。可以接受嗎？ | 證據：附錄 A.5。不用它的話，守門條件只能用字串比對，Next 的 CSS 壓縮會讓修正無聲地失效（V3），或者放棄 AC-16                                                                                                                                                                  | **建議接受**：名稱帶 `arkite-` 前綴、在樣式表註解寫明內部用途、`DESIGN.md` 不列出。不接受時的退路：採 V2（放棄「預設主題 light 下 consumer 在 `:root` 覆寫 hover」這一種情況的 AC-16），或本 change 放棄 hover 修正                                                                        |
| Q12 | `createTheme()` 的品牌色在松煙基準就有 hover 文字對比不到 4.5:1 的情況：深色前景（黑字）配往黑混的 hover，8192 個主色有 1187 個，最低 3.44:1；ark-crm dark 4.04、mutant-go dark 4.41。是否另開 issue？                                                                           | 證據：附錄 A.7。與 #27 同類（hover 讓文字對比掉到 AA 以下），但方向相反；revision 1 的 AC-13 漏算了這一半。本 change 依裁決不能改其他主題的 hover                                                                                                                             | **建議另開 issue，不在本 change 處理**；AC-13 已縮到五個 preset。開在公開的 GitHub 需要授權                                                                                                                                                                                                |

建議另開的 issue：(1) `gradient` variant 寫死紫色，且 hover 用降低不透明度（白字 4.70 → 3.97）；(2) 選單與清單的鍵盤高亮對比 1.16:1（D6）；(3) 表單控制項邊界對比不到 3:1（`border-input`）；(4) `AdminLayout` 在 `renderLink` 路徑把 `SidebarItem` 的 `<button>` 包在連結裡（互動元素巢狀）；(5) `secondary`／`outline`／`ghost` 按鈕的 hover 回饋偏弱；(6) 輸入類元件在 `error` 時沒有輸出 `aria-invalid`（`src/components/` 裡查不到這個屬性）；(7) 約 40 個沿用瀏覽器預設外框的元素與其餘元件外觀不一致（D7）。

## 附錄 A：量測

### A.1 focus ring 合成後對四種底色的對比

每格是對 `background`／`card`／`muted`／`secondary`。

| Preset  | 模式  | `ring-ring/30`         | `ring-ring/40`         | 不透明的 `ring`            |
| ------- | ----- | ---------------------- | ---------------------- | -------------------------- |
| default | light | 1.48／1.48／1.44／1.43 | 1.70／1.70／1.65／1.63 | 4.46／4.46／4.02／3.84     |
| default | dark  | 1.74／1.75／1.74／1.71 | 2.18／2.17／2.11／2.07 | 7.35／6.82／6.04／5.64     |
| violet  | light | 1.55／1.55／1.52／1.52 | 1.81／1.81／1.77／1.77 | 5.11／5.11／4.66／4.66     |
| violet  | dark  | 1.40／1.39／1.35／1.35 | 1.61／1.59／1.52／1.52 | 3.84／3.55／3.03／3.03     |
| neutral | light | 1.79／1.79／1.77／1.77 | 2.25／2.25／2.21／2.21 | 12.95／12.95／11.80／11.80 |
| neutral | dark  | 2.62／2.65／2.64／2.58 | 3.72／3.70／3.62／3.47 | 17.74／16.57／15.27／13.48 |
| ocean   | light | 1.52／1.53／1.50／1.50 | 1.76／1.78／1.73／1.73 | 4.49／4.59／4.19／4.19     |
| ocean   | dark  | 1.63／1.64／1.63／1.60 | 2.00／1.99／1.96／1.89 | 6.27／5.84／5.35／4.69     |
| forest  | light | 1.48／1.48／1.45／1.46 | 1.70／1.71／1.66／1.67 | 4.42／4.51／4.07／4.16     |
| forest  | dark  | 1.82／1.83／1.79／1.75 | 2.31／2.28／2.20／2.11 | 7.98／7.33／6.42／5.71     |

40 格的 `/40` 之中只有 neutral dark 的 4 格 ≥ 3:1；`/30` 沒有任何一格達標。不透明的 `ring` 全部達標，最低是 violet dark 對 `muted`／`secondary` 的 3.03（與松煙驗證的數字一致）。

錯誤狀態目前用的不透明 `destructive` 對四種底色：最低是 forest dark 對 `secondary` 的 2.80，其次 ocean dark 對 `secondary` 的 3.00（D4）。

### A.2 主要按鈕 hover

| Preset  | 模式  | 主色 OKLab L | 現行（往黑混 12%）亮度比 | 現行 hover 上的文字對比 | 往白混 12% 的亮度比 | 往白混 12% 的文字對比 | 建議公式（門檻 0.35）的結果 |
| ------- | ----- | ------------ | ------------------------ | ----------------------- | ------------------- | --------------------- | --------------------------- |
| default | light | 0.249        | **1.08**                 | 16.34                   | 1.36                | 11.12                 | 提亮：1.36                  |
| default | dark  | 0.957        | 1.43                     | 10.78                   | 1.02                | 15.66                 | 不變：1.43                  |
| violet  | light | 0.563        | 1.32                     | 6.74                    | 1.27                | **4.03**              | 不變：1.32                  |
| violet  | dark  | 0.584        | 1.33                     | 6.17                    | 1.25                | **3.72**              | 不變：1.33                  |
| neutral | light | 0.314        | **1.14**                 | 14.75                   | 1.39                | 9.34                  | 提亮：1.39                  |
| neutral | dark  | 0.985        | 1.43                     | 11.84                   | 1.01                | 17.07                 | 不變：1.43                  |
| ocean   | light | 0.569        | 1.33                     | 6.11                    | 1.25                | **3.68**              | 不變：1.33                  |
| ocean   | dark  | 0.676        | 1.38                     | 5.19                    | 1.16                | 8.28                  | 不變：1.38                  |
| forest  | light | 0.554        | 1.33                     | 6.02                    | 1.24                | **3.65**              | 不變：1.33                  |
| forest  | dark  | 0.728        | 1.40                     | 6.67                    | 1.11                | 10.38                 | 不變：1.40                  |

粗體的四格就是「往白混不能套在品牌色上」的原因（坑 4）。`destructive` 的 hover 在全部 preset 都是 1.33，不需要改。

**revision 2：** 上表「建議公式（門檻 0.35）的結果」一欄、下面的門檻取樣與 Chromium 探測都是 revision 1 的方案，已不採用（坑 15），只留作紀錄。revision 2 只有 default light 一列改為提亮（實測亮度比 1.37，附錄 A.5），其餘九列維持「現行」一欄。

`createTheme()` 取樣（4096 個三位 hex × light／dark ＝ 8192 個主色）：

| 門檻 | 改為提亮的主色數 | 提亮後文字對比的最低值 | hover 回饋比現行弱的個數 | 門檻以上、維持加深者的最低亮度比 |
| ---- | ---------------- | ---------------------- | ------------------------ | -------------------------------- |
| 0.30 | 156              | 9.65                   | 0                        | 1.11                             |
| 0.35 | 305              | 7.97                   | 0                        | 1.15                             |
| 0.40 | 544              | 6.50                   | 0                        | 1.19                             |

實際品牌色：ark-crm `#2563eb`（L 0.545）、mutant-go `#4263EB`（0.558）、ark-shield `#10b981`（0.690），都在門檻以上，hover 不變。

**Chromium 145 探測**（手寫的最小頁面，`--color-primary: hsl(var(--primary))`，新舊公式各設在一個變數上，讀 computed `background-color` 並畫到 canvas 取 8-bit 值）：

| `--primary`                   | 現行公式             | 建議公式             |
| ----------------------------- | -------------------- | -------------------- |
| `250 100% 65%`（violet）      | `rgb(88, 63, 215)`   | `rgb(88, 63, 215)`   |
| `210 100% 45%`（ocean）       | `rgb(0, 96, 194)`    | `rgb(0, 96, 194)`    |
| `152 60% 33%`（forest）       | `rgb(27, 113, 73)`   | `rgb(27, 113, 73)`   |
| `221 83% 53%`（ark-crm）      | `rgb(28, 82, 198)`   | `rgb(28, 82, 198)`   |
| `40 15% 94%`（松煙 dark）     | `rgb(204, 203, 200)` | `rgb(204, 203, 200)` |
| `24 10% 13%`（松煙 light）    | `rgb(29, 26, 23)`    | `rgb(59, 55, 52)`    |
| `220 9% 20%`（neutral light） | `rgb(37, 40, 45)`    | `rgb(68, 71, 77)`    |

門檻以上的顏色，兩個公式連 computed 的 `oklab(...)` 字串都相同。松煙 light 的常態主色是 `rgb(36, 32, 30)`。（revision 2 更正：S0 擴大取樣後，門檻以上 7887 個主色有 110 個字串最後一位不同，8-bit 相同；`03-build.md` S0 發現 2。）

### A.3 選中訊號

| 項目                                  | 松煙 light | 松煙 dark | violet light | violet dark |
| ------------------------------------- | ---------- | --------- | ------------ | ----------- |
| `text-primary` 對 `foreground`        | 1.03       | 1.02      | 2.57         | 4.16        |
| `bg-primary/5` 對 `card`              | 1.10       | 1.14      | 1.07         | 1.05        |
| `bg-primary/10` 對 `card`             | 1.22       | 1.32      | 1.15         | 1.10        |
| `bg-muted` 對 `card`                  | 1.11       | 1.13      | 1.10         | 1.17        |
| `bg-accent` 對 `card`（Tree 選取列）  | 1.16       | 1.21      | 2.00         | 10.23       |
| `bg-secondary` 對 `card`（選單高亮）  | 1.16       | 1.21      | 1.10         | 1.17        |
| `border-input` 對 `background`        | 1.58       | 1.76      | 1.24         | 1.45        |
| `primary` 對 `card`（方向 A 的標記）  | 16.07      | 15.02     | 5.11         | 3.55        |
| `ring` 對 `card`（方向 B、A′ 的標記） | 4.46       | 6.82      | 5.11         | 3.55        |
| `ring` 當文字色對 `background`        | 4.46       | 7.35      | —            | —           |

五個 preset 兩個模式裡，`primary` 對四種底色的最低值是 violet dark 對 `muted`／`secondary` 的 3.03，所以 `primary` 色的標記在全部內建 preset 都 ≥ 3:1。（revision 3 補：這個結論不涵蓋 Tree 選取列的 `accent` 底色，`primary` 在其他四個 preset 的 `accent` 上只有 1.02 到 2.89；Tree 因此改用 `accent-foreground`，見 D12、AC-29。）

### A.4 `createTheme()` 的 ring

4096 個三位 hex，`ring` 對底色不到 3:1 的個數：light 對 `background`／`card` 1801 個、對 `muted`／`secondary` 1985 個；dark 對 `background` 577 個、`card` 674 個、`muted`／`secondary` 878 個。

| 品牌色                 | light 對四種底色           | dark 對四種底色        |
| ---------------------- | -------------------------- | ---------------------- |
| ark-crm `#2563eb`      | 5.20／5.20／4.73／4.73     | 4.64／4.29／3.66／3.66 |
| mutant-go `#4263EB`    | 4.95／4.95／4.51／4.51     | 5.10／4.72／4.03／4.03 |
| ark-shield `#10b981`   | **2.59／2.59／2.36／2.36** | 9.99／9.25／7.90／7.90 |
| 舊 init 樣板 `#635bff` | 4.66／4.66／4.24／4.24     | 5.83／5.39／4.61／4.61 |

### A.5 revision 2：hover 機制的實證（2026-12-05）

**做法。** 拋棄式頁面（session scratch，不在 repository）：`src/styles/index.css` 的副本（只把 `@source` 改為 repo 的 `dist`），檔尾加上各候選區塊。五條建置路徑：`@tailwindcss/vite` 4.2.1 加 Vite 7.3.1 production build，`cssMinify` 為不壓縮、esbuild、lightningcss；`@tailwindcss/postcss` 4.3.3 加 Next 15.5.23 內建的 `cssnano-simple`（`colormin: false`，與 Next 的 `CssMinimizerPlugin` 相同設定，tailwindcss 4.3.3 取自 `smoke/next`）。主題資料由 `dist/theme.js` 的 `themePresets`、`createTheme()`、`themeToCSS()` 產生。瀏覽器是 Playwright 1.58.2 的 Chromium 145.0.7632.6；另以 Playwright 快取中的 WebKit 建置（回報 26.0，是 Playwright 自建的 trunk 版本，revision 與 1.58.2 預期的不同，不等於出貨的 Safari）跑 lightningcss 與 Next 兩條。每個情境量 4 個位置的 `bg-primary-hover` computed 值（`<body>` 的直接子元素、深層後代、巢狀容器內、模擬 portal 的 `<body>` 直接子元素），以及真的把指標移到按鈕上的 computed `background-color`，與不加區塊的基準逐字比對。

**44 個情境：** 預設 light、預設 dark；`violet.css` light／dark；`applyTheme()`／`applyDarkTheme()` 套用五個 preset 的 light／dark；`createTheme()` 的 `#2563eb`、`#4263EB`、`#10b981`、`#635bff` 各以 `applyTheme()` 與 `themeToCSS()`（CLI `theme apply` 輸出的主體）套用 light／dark；`themeToCSS(violet)` light／dark、`themeToCSS(neutral)`；巢狀 `.dark`（在預設 light、`violet.css`、`<html class="dark">`、`applyTheme(violet)` 之下）；預設 light 下 `applyTheme(violet, 子容器)`、`applyTheme(violet, body)`；`.dark` 掛在 `<body>`；consumer 在不分層的 `:root` 覆寫 `--color-primary-hover`（預設 light、`violet.css`）；consumer 把 `--primary` 寫成 `24  10%   13%` 與 `24deg 10% 13%`。

| 代號   | 機制                                                                                                                                                                                                                               | 預設 light 修好          | 非松煙主色逐字不變 | AC-16  | 五條路徑一致 | 結論                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------ | ------ | ------------ | ---------------------------------------------------------------- |
| V1     | `@container style(--primary: 24 10% 13%)`，覆寫寫在 `body`（container 是 `<html>`）                                                                                                                                                | 是                       | 是                 | **否** | 是           | 否決：Safari 18 的 document element 不能當 container；AC-16 失效 |
| V2     | 同上，container 是 `<body>`，覆寫寫在 `body > *`                                                                                                                                                                                   | 是                       | 是                 | **否** | 是           | 否決：AC-16 失效                                                 |
| V3     | V2 加 `style(--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black))` 字串守門                                                                                                                                | 四條是，**Next 否**      | 是                 | 是     | **否**       | 否決：cssnano 拿掉宣告裡的空白，字串比對永遠不成立               |
| V4     | `:root` 上的 `if(style(--primary: …): 往白; else: 往黑)`，包在 `@supports (color: if(else: red))`                                                                                                                                  | 是                       | 是                 | 是     | 是           | 否決：`if()` 是 Chrome 137、Safari 27.3，Firefox 不支援          |
| V5     | 註冊探針，查詢裡寫死 `color-mix(in oklab, hsl(24 10% 13%) 88%, black)`                                                                                                                                                             | Next 是，**Vite 三條否** | 是                 | 是     | **否**       | 否決：Tailwind 4.2.1 把查詢裡的運算預先算成 `oklab(21.7602% …)`  |
| **V6** | `style(--primary: 24 10% 13%) and style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black))`；探針是註冊為 `<color>` 的內部屬性，在 `:root` 等於 `var(--color-primary-hover)`；覆寫寫在 `body > *` | 是                       | 是                 | 是     | 是           | **採用**（D8）                                                   |

**V6 的結果。** Chromium 五條路徑、WebKit 兩條路徑，44 個情境裡都只有 4 個與基準不同：預設 light、`applyTheme(defaultTheme)`、預設 light 下的巢狀 `.dark`、預設 light 下的 `applyTheme(violet, 子容器)`。後兩者的 `bg-primary` 填色仍是松煙 light 的 `rgb(36, 32, 30)`（`--color-primary` 在 `:root` 解析，松煙 F-1／O-1 的既有限制），所以 hover 跟著填色提亮是一致的。其餘 40 個情境，5 個量測位置的 computed 字串與基準逐字相同，包含 consumer 在 `:root` 的覆寫與兩種主色寫法變體（後兩者維持加深，是安全的失敗方向）。

| 預設主題 light | 常態              | hover                                                   | 亮度比   | `primary-foreground` 對 hover |
| -------------- | ----------------- | ------------------------------------------------------- | -------- | ----------------------------- |
| 松煙基準       | `rgb(36, 32, 30)` | `oklab(0.219177 0.00386954 0.00572634)`，`[29, 26, 23]` | 1.07     | 16.32                         |
| V6（Chromium） | 同上              | `oklab(0.339176 0.00387501 0.00572875)`，`[59, 55, 52]` | **1.37** | **11.10**                     |
| V6（WebKit）   | 同上              | `oklab(0.339178 0.00386 0.005722)`，`[59, 55, 52]`      | 1.37     | 11.10                         |

**編譯與壓縮。** 五條路徑的產物都保留 `@layer base` 內的 `@container style(--primary:24 10% 13%) and style(--arkite-primary-hover-probe:color-mix(in oklab, var(--color-primary) 88%, black))` 與頂層的 `@property`（esbuild、lightningcss 把 `initial-value: transparent` 寫成等價的 `#0000`）。Tailwind 會替覆寫的宣告加上 sRGB fallback 與 `@supports (color: color-mix(in lab, red, red))`，4.3.3 以巢狀 `@supports` 輸出；行為相同。

**瀏覽器支援**（MDN `@mdn/browser-compat-data` 8.1.12，GitHub commit `281833962b`，2026-12-04；`css/at-rules/container.json`、`css/at-rules/property.json`、`css/types/if.json`）：

| 功能                   | Chrome／Edge | Firefox | Safari | 備註                                                                                                    |
| ---------------------- | ------------ | ------- | ------ | ------------------------------------------------------------------------------------------------------- |
| `@container`           | 105          | 110     | 16     |                                                                                                         |
| 自訂屬性的 style query | 111          | 151     | 18     | Safari：「The document element cannot be a container」（WebKit bug 271040），所以 container 用 `<body>` |
| `@property`            | 85           | 128     | 16.4   | 早於 style query，支援 style query 的版本都支援它                                                       |
| `if()`                 | 137          | 不支援  | 27.3   | V4 否決的原因                                                                                           |

**不支援時的退回行為。** 不支援自訂屬性 style query 的瀏覽器（Chrome ≤ 110、Firefox ≤ 150、Safari ≤ 17.x）把 `style()` 當成未知條件，整條規則不套用；不支援 `@container` 的更舊版本忽略整個 at-rule。兩種情況都只剩 `@theme` 的原宣告，hover 是現行的加深（預設主題 light 亮度比 1.07 到 1.08），與松煙基準相同，不會更糟。browser-compat-data 對 style query 沒有 partial 的註記，舊版的實際行為沒有實測。

### A.6 revision 2：原生 `<select>` 被滑鼠點擊後是否符合 `:focus-visible`

Chromium 145.0.7632.6，最小頁面，`select:focus-visible` 設 2px 外框：滑鼠點擊 `<button>` → `:focus-visible` 為 false、無框；點擊 `<input>` → true、有框；點擊 `<select>` → **true、有框**；以 Tab 移到 `<select>` → true。所以 AC-04 把原生 `<select>` 歸為文字輸入類。WebKit 的同一個量測在載入頁面時逾時，沒有結果。

### A.7 revision 2：`createTheme()` 主色在松煙基準的 hover 文字對比

以 `src/theme/contrast.ts` 的 `hoverLuminance()`（往黑混 12%，與松煙基準的 CSS 相同）與 `createTheme()` 對 4096 個三位 hex × light／dark 計算 `primary-foreground` 對 hover 色的對比：8192 個主色裡 **1187 個低於 4.5:1**，最低 3.44:1（`#854` dark，主色 `15 33% 48%`，前景黑）。前景是黑字的有 5853 個、其中 1187 個不到；前景是白字的全部達標。實際品牌色：ark-crm `#2563eb` dark 4.04、mutant-go `#4263EB` dark 4.41、ark-shield `#10b981` light 5.84／dark 8.35。五個 preset 兩個模式全部 ≥ 5.19（ocean dark），`destructive` 全部 ≥ 6.12。

## 附錄 B：focus 清單與幾何

AC-01 到 AC-03 的依據，涵蓋目前以 `ring-*` 畫 focus 的全部位置，加上兩個清除鈕。幾何：**外推**＝`outline-offset: 2px`；**緊貼**＝`0px`。沿用瀏覽器預設外框的元素不在本表（D7）。Build 發現某個元素在指定幾何下被裁切時，回到本附錄修訂（Proposal revision 加一），不在實作裡自行改。

| 元件                                                                                                                                                   | 被聚焦的元素                   | 指示元素                | 幾何             | 現況                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ | ----------------------- | ---------------- | ------------------------------------------------------------------------------- |
| `Button`                                                                                                                                               | 按鈕                           | 同                      | 外推             | `/40` 1px                                                                       |
| `CopyButton`（三處）                                                                                                                                   | 按鈕                           | 同                      | 外推             | `/40` 1px                                                                       |
| `Card`（`interactive` 或有 `onClick`）                                                                                                                 | 卡片                           | 同                      | 外推             | `/40` 1px                                                                       |
| `Input`、`Textarea`、`Select`、`NumberInput`、`SearchInput`、`FilterBar` 的搜尋輸入、`SheetSelect` trigger、`DatePicker` 與 `DateRangePicker` 的輸入框 | 輸入框                         | 同                      | 緊貼             | `/30` 1px 加 `border-primary`                                                   |
| `PinInput`                                                                                                                                             | 每一格                         | 同                      | 緊貼             | `focus:` `/40` 1px                                                              |
| `Combobox`                                                                                                                                             | trigger                        | 同                      | 緊貼             | `focus:` `/40` 1px                                                              |
| `TagInput`                                                                                                                                             | 內層輸入；標籤移除鈕           | 外層框；同              | 緊貼             | `/40` 1px；不透明 1px                                                           |
| `ColorPicker`                                                                                                                                          | trigger；色碼欄；色票          | 同；外層框；同          | 緊貼；緊貼；外推 | `/40` 1px                                                                       |
| `Checkbox`、`Radio`                                                                                                                                    | 隱藏的原生輸入                 | 看得見的方框、圓        | 外推             | `/40` 1px                                                                       |
| `CheckboxCard`                                                                                                                                         | 隱藏的原生輸入                 | 卡片                    | 外推             | `/40` 1px                                                                       |
| `Toggle`（`Switch`）                                                                                                                                   | 隱藏的原生輸入                 | 軌道                    | 外推             | `/40` 1px                                                                       |
| `Tabs`                                                                                                                                                 | `TabsTrigger`、`TabsContent`   | 同                      | 緊貼             | `/40` 1px                                                                       |
| `SegmentedControl`                                                                                                                                     | 選項                           | 同                      | 緊貼             | 不透明 2px、外推 1px                                                            |
| `Sidebar`                                                                                                                                              | `SidebarItem`、`SidebarToggle` | 同                      | 緊貼             | 不透明 2px                                                                      |
| `AdminLayout` 收合導覽列                                                                                                                               | 群組項目、登出鈕               | 同                      | 緊貼             | 不透明 2px                                                                      |
| `PageHeader` 的返回鈕、`Alert` 的關閉鈕                                                                                                                | 按鈕                           | 同                      | 外推             | 不透明 2px（`Alert` 是 `focus:`、顏色為 `currentColor`）                        |
| `Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer` 的關閉鈕                                                                                          | 按鈕                           | 同                      | 外推             | `focus:` 不透明 2px                                                             |
| `Pagination` 與 `DataTable` 的每頁筆數                                                                                                                 | 原生 `<select>`                | 同                      | 緊貼             | `focus:` 不透明 2px；`focus:` `/40` 1px                                         |
| `DataTable` 的表頭與列勾選框、`Tree` 的勾選框                                                                                                          | 勾選按鈕                       | 同                      | 外推             | `/40` 1px                                                                       |
| `Calendar`、`DatePicker`、`DateRangePicker` 的日期格                                                                                                   | 按鈕                           | 同                      | 緊貼             | 不透明 2px（後兩者是 `focus:`）                                                 |
| `FileUpload` 的選擇檔案按鈕                                                                                                                            | 按鈕                           | 同                      | 外推             | 不透明 2px                                                                      |
| `TenantSwitcher` 的搜尋輸入                                                                                                                            | 輸入框                         | 同                      | 緊貼             | `focus:` 不透明 2px                                                             |
| `SearchInput` 的清除鈕、`DatePicker` 的清除鈕                                                                                                          | 按鈕                           | 同                      | 緊貼             | **無任何指示**                                                                  |
| `NavbarLink`（含 `renderLink` 路徑；revision 3，Q14）                                                                                                  | 連結                           | 連結內包內容的 `<span>` | 緊貼             | 瀏覽器預設外框（S4b 後隨連結撐滿 Navbar 高，Navbar 在頁面頂端時上緣被視窗裁掉） |

以上是 35 個含 `ring-ring` 的檔案加上 `Alert`；revision 3 再加上 `Navbar`（原本沿用瀏覽器預設外框，D7）。

revision 3 補充（Q14）：`NavbarLink` 撐滿 Navbar 高度（S4b），外框畫在連結上會在 Navbar 位於頁面頂端時被視窗裁切，所以由連結內包住內容的 `<span>` 畫緊貼外框（條件是連結符合 `:focus-visible`），連結自己的外框拿掉（附錄 C）。指示元素的高度是文字行高，與 S4b 之前的連結盒子相同。

revision 2 補充：`DateRangePicker` 的 `calendar` variant 的 trigger 歸在「`DatePicker` 與 `DateRangePicker` 的輸入框」一列（緊貼）；它在月曆開啟時另外畫 AC-10 的作用中框。三個「今天」文字鈕不在本表（D7），是否加入見 Q7。原生 `<select>` 屬於文字輸入類（AC-04）。

## 附錄 C：例外（AC-08）

**不以外框表示焦點的 9 處**（維持現狀，D6）：`DropdownMenu` 的 `Item`、`CheckboxItem`、`RadioItem`、`SubTrigger`（以 `bg-secondary` 高亮）；`Combobox` 的選項（同上）與浮層內的搜尋輸入（游標）；`CommandPalette` 的項目（高亮）與輸入（游標）；`Popover` 的內容容器（開啟時焦點落在容器上，不畫框）。

**指示畫在外層的 2 處**（符合 AC-01，只是內層輸入本身 `outline-none`）：`TagInput` 的內層輸入、`ColorPicker` 的色碼欄。

**指示畫在內層的 1 處**（revision 3，Q14；符合 AC-01，只是被聚焦的連結本身 `focus-visible:outline-none`）：`NavbarLink`，外框由連結內包住內容的 `<span>` 畫。

> **Proposal revision 3**（2026-12-05）：Wilson 裁決待問 Q6 到 Q14，全數採建議（「都照建議」）。
>
> - Q6：Tree 選取列標記改用 `accent-foreground` 色（AC-29 對比條件適用十個主題）。
> - Q7：三個「今天」文字鈕不加 focus 外框，依 D7 沿用瀏覽器預設。
> - Q8：另開 GitHub issue #16，不在本 change。
> - Q9：`CopyButton` 的 `link` variant 盒子（高度與內距）併入本 change，新增 AC-47（文字同 Q9 所列）。
> - Q10：AC-20 不改；文件依版面分開說明 `aria-current` 的寫法。
> - Q11：接受內部探針屬性 `--arkite-primary-hover-probe` 與 `@container` 規則（不是 token、不進 `ThemeTokens`、不從 JS 匯出）；D16 的「不新增 token 或 CSS utility」維持成立，另註明此例外。
> - Q12：另開 GitHub issue #17，不在本 change。
> - Q13（S4b 新發現）：Navbar 連結改為 flex 後「圖示＋文字」間距消失——在連結內包一層 `<span>` 保留行內排版；DOM 多一層，列入 Proposal 3.3 可見改變與 `MIGRATION.md`。
> - Q14（S4b 新發現）：Navbar 連結的 focus 外框隨連結撐高、在頁面頂端會被視窗切掉——Navbar 連結改用元件庫的緊貼 focus 外框，畫在連結內包住內容的 `<span>` 上（offset 0，不往連結內縮）；附錄 B 新增一列，D7 的例外清單相應縮小。（S5b 實作時確認：外框直接緊貼或內縮在撐滿高度的連結上，上緣仍會被視窗切掉或壓到文字，所以畫在 span 上。）
>   受影響下游：Design 3.3／3.4（Tree 標記色、Navbar 連結結構與 focus）、Plan S3（可開工）、S5b（Q6、Q9、Q13、Q14）、S6（Q10、Q13 文件）。
