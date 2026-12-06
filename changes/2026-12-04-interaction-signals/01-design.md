# 01 Design：互動訊號

revision: 5
based_on_proposal_revision: 5

本文件依 Proposal revision 5：閘門 A 採納的 D1 到 D19，加上 2026-12-05 的兩次裁決——revision 2（Q1 定案方向 A、Navbar 標記貼底緣、hover 只修預設主題 light）與 revision 3（Q6 到 Q14 全數採建議）——以及 revision 4（F-2）、revision 5（F-3／#18：hover 條件改看實際畫出的主色）。

## 修訂紀錄

| revision      | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | 受影響下游                                                                                                  |
| ------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1             | 2026-12-04 | 初版                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | —                                                                                                           |
| 2             | 2026-12-05 | 3.2 改寫：hover 改為 container style query 加內部探針屬性，只在預設主題 light 生效（取代 relative color 公式與門檻）；2.1、2.2 的 hover 模型與不變量 I-5 到 I-7 改寫，新增 I-12；3.1 補上靜止時的 `outline-ring`（S1 決策 1）、AC-04 的分類與例外、第三個擬似 focus（`calendar` trigger）；3.3 Navbar 標記改貼 Navbar 底緣，`renderLink` 的 `aria-current` 說明依 Q10 待定；3.4 「今天」文字鈕的 focus 依 Proposal D7（Q7 待定）；3.5 澄清外框取代 `bg-muted`；第 5 到 10 節同步；版本改為 0.24.0 | Plan revision 2：S3 重做、新增 S4b（Navbar）、S5b（視 Q6、Q7、Q9）、S6 與 S7 調整                           |
| 3             | 2026-12-05 | 依 Proposal revision 3（Q6 到 Q14 裁決），把 S3、S5b 已實作的行為寫回：3.1 常數表補 `focusRingWithinTight`、`focusGroup`、`focusRingInGroupTight`；3.3 Tree 標記改 `accent-foreground` 色、Navbar 連結內包 `<span>` 並由它畫緊貼 focus 外框、`renderLink` 的 `aria-current` 依版面分開寫（Q10 定案）；3.4 「今天」文字鈕依 D7（Q7 定案）、`CopyButton` `link` 盒子（Q9、AC-47）；3.6 DOM 列補 `NavbarLink` 的 `<span>`；第 5 節補三點                                                             | Plan revision 3：S5b 補 Q13、Q14 兩列；S6 的文件內容                                                        |
| 4             | 2026-12-05 | 依 Proposal revision 4（Verify round-02 F-2）：機制不變；I-12、3.2 條件二的說明、第 5 節第 7 點、第 6 節「consumer 在 `:root` 覆寫」一列補上已知限制——與預設加深式同色的覆寫無法與預設值區分，預設主題 light 下仍提亮（AC-16 已排除）；文件的補救寫法改為同時設 `--primary`                                                                                                                                                                                                                       |
| 5             | 2026-12-06 | 依 Proposal revision 5（Verify round-03 F-3，GitHub #18）：3.2 的條件加上「`<body>` 實際畫出的主色等於 `hsl(var(--primary))`」，新增內部探針 `--arkite-primary-probe`（設在 `<body>`）；2 的 hover 模型、I-12、3.3 的 CSS 變數一列、第 5 節第 7 點、第 6 節兩列、第 9 節樣式表結構一列同步；已知限制縮小為「主色是預設墨色時」                                                                                                                                                                    | Plan → revision 5（只更新依據）；Build：`index.css`、常駐測試、文件                                         |
| 5（補記 F-4） | 2026-12-06 | 依 Verify round-04 F-4（Wilson 核准方案 a：只改文件、規格並加常駐測試，機制不變；revision 不升，只收窄措辭）：I-12、第 5 節第 7 點、第 6 節「品牌色直接設在 `--color-primary`」一列把位置限定為 `:root`／`html` 層級，第 6 節新增「品牌色設在 `<body>` 以下元素的 `--color-primary`」一列（不支援，已知限制）；第 6 節瀏覽器一列註明實測範圍                                                                                                                                                      | Proposal 同步補記（AC-11、AC-12 範圍註記、第 6 節）；Build：四處文件、常駐測試（`03-build.md`「F-4 修正」） |

## 1. 現行架構

三種訊號目前各自散在元件的 class 字串裡，沒有共用的定義：

```text
focus      35 個元件檔各自寫 class（加上 Alert）
           focus-visible:outline-none            → outline-style: none
           focus-visible:ring-1 ring-ring/40     → box-shadow，1px，40% 透明
           error 時 focus-visible:ring-destructive
           13 處用 focus: 而不是 focus-visible:

hover      src/styles/index.css  @theme
           --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black)
           src/theme/contrast.ts  HOVER_MIX、hoverLuminance()   ← TS 複本，presets.test.ts 的 #27 防線用它

選中       元件各自寫：text-primary、bg-primary/5、bg-primary/10、bg-accent、bg-muted
           沒有共用的「目前位置」寫法；SidebarItem 不輸出 aria-current
```

要記住的四個事實：

1. **focus 指示是 `box-shadow`，而 `outline` 被關掉。** `forced-colors` 模式移除 `box-shadow`，所以高對比模式下沒有任何指示（Proposal 坑 2）。
2. **`@theme` 的變數在 `:root` 解析後往下繼承**（松煙 round-01 F-1）。`--color-primary-hover` 引用 `var(--color-primary)`，在 `:root` 算好。把 `dark` class 掛在 `<html>` 時，`:root` 與 `.dark` 是同一個元素，所以 dark 的主色會正確帶入；`applyTheme()` 寫在 `documentElement` 的 inline style 也是。
3. **Tailwind 會為 `color-mix(in oklab, …)` 自動產生 sRGB fallback 與 `@supports` 區塊**（查過 `storybook-static` 的產物），所以「舊瀏覽器一種寫法、新瀏覽器一種寫法」在這份樣式表裡已有先例。
4. **元件不知道現在是哪個 preset。** 任何寫在元件 class 裡的改變都會出現在全部 preset；要讓某個 preset 不同，只能透過 token 的值。
5. **（revision 2）CSS 能依「當下的值」做判斷的唯一廣泛支援的方式是 container style query**，而它查的是祖先元素。`:root` 沒有祖先；Safari 18 的 document element 不能當 container（Proposal 坑 16）。後代上的宣告蓋過繼承值，所以任何寫在後代的覆寫都要自己確認 consumer 沒有在 `:root` 覆寫同一個變數。

## 2. 目標模型與不變量

### 2.1 模型

- **Focus 指示**＝一個共用的定義，兩種幾何。畫法是 `outline`：2px、實線、不透明、`ring` 色，只在 `:focus-visible` 出現，不參與轉場。顏色永遠是 `ring`，包含錯誤狀態。
- **主要按鈕 hover**（revision 2）＝現行的往黑混 12%，唯一的例外是預設主題 light：`<body>` 上的 `--primary` 恰為 `24 10% 13%`、`<body>` 實際畫出的主色（`--color-primary`）就是這個顏色（revision 5），且 `--color-primary-hover` 仍是元件庫的預設值時，`<body>` 的後代改為往白混 12%。`@theme` 內的宣告不變。
- **目前位置**＝一條 2px 的 `primary` 色標記，加上 `aria-current`。用在 Sidebar 項目、AdminLayout 收合導覽列、Navbar。
- **選取列**（Tree）＝同一種行首標記，但顏色是 `accent-foreground`（它畫在列的 `accent` 底色上，revision 3），加上既有的 `aria-selected`。
- **連結外觀**＝常態底線，hover 加粗。
- **赭色（預設主題的 `ring`）只出現在 focus 指示。**

### 2.2 不變量

| ID   | 不變量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 對應 AC                    |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| I-1  | 元件庫以外框表示的 focus 指示，結構恆為：`outline-style: solid`、寬 ≥ 2px、不透明、顏色＝`ring`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | AC-01、AC-05、AC-09        |
| I-2  | 五個 preset、兩個模式、四種底色：focus 外框對底色 ≥ 3:1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | AC-02                      |
| I-3  | 元件原始碼裡，拿掉 `outline` 的地方不是帶著 focus 定義，就是在固定數量的例外清單裡；沒有帶透明度的 `ring` 色，沒有以 `box-shadow` 畫的 focus                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | AC-08                      |
| I-4  | focus 指示只在 `:focus-visible` 出現                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | AC-04                      |
| I-5  | `<body>` 上的主色不是松煙 light 值時，任何元素上的 `--color-primary-hover` 與松煙基準逐字相同                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | AC-11、AC-14、AC-34、AC-46 |
| I-6  | 五個 preset：hover 色上的 `primary-foreground` ≥ 4.5:1；hover 不使用不透明度；預設主題 light 的 hover 亮度比 ≥ 1.3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | AC-12、AC-13、AC-14、AC-15 |
| I-7  | `contrast.ts` 的 hover 算法（松煙 light 值往白、其餘往黑）與瀏覽器的結果一致                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | AC-18                      |
| I-8  | 「目前位置」與 Tree 選取列都有一條對底色 ≥ 3:1 的標記，且有對應的 ARIA 狀態；非作用中的項目沒有標記                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | AC-19 到 AC-25、AC-29      |
| I-9  | token、`createTheme()`、theme file、CLI、`violet.css`、公開 API 與松煙基準逐字相同                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | AC-31、AC-32               |
| I-10 | 靜止狀態下，只有標了記號的元素與松煙基準不同                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | AC-33、AC-35               |
| I-11 | 生成檔只由生成流程產生，重跑後無差異                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | AC-41                      |
| I-12 | （revision 2；revision 4 補例外；revision 5 縮小例外）consumer 在 `:root` 覆寫 `--color-primary-hover` 時一律勝出，唯一例外是實際畫出的主色為預設墨色、且覆寫值與預設加深式同色（無法與預設值區分）；品牌色直接設在 `:root`／`html` 層級的 `--color-primary` 時（不分層、`@theme`、`@layer base`、在樣式表之前）不論 `--primary` 為何都等於松煙基準（加深）；（rev 5 補記 F-4）設在 `<body>` 以下元素上的 `--color-primary` 不在本不變量範圍：條件只能在 `<body>` 評估，預設主題 light 下提亮式在 `body > *` 以該元素自己的 `--color-primary` 計算，品牌色會被提亮，屬已知限制（第 6 節）；不支援 style query 的瀏覽器一律等於松煙基準 | AC-16、AC-17               |

I-3 是讓 I-1、I-2 能長期成立的關鍵：對比測試只能量到清單裡的元件，原始碼掃描則擋住任何新寫的、不在清單裡的淡外框。

## 3. 契約

### 3.1 Focus 定義

內部模組（暫名 `src/utils/focus.ts`，與 `cn` 同層；**不從 `src/index.ts` 匯出**）提供 class 字串常數。Tailwind 透過 `@source '../../dist'` 掃到打包後的字串，不需要額外設定。

| 常數（暫名）            | 幾何   | 等價的 class                                                                        | 用在哪                                                                                              |
| ----------------------- | ------ | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `focusRing`             | 外推   | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring` | 被聚焦的元素自己畫框，周圍有空間                                                                    |
| `focusRingTight`        | 緊貼   | `focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring` | 文字輸入類；排在窄容器或彼此相鄰的項目                                                              |
| `focusRingPeer`         | 外推   | 同 `focusRing`，前綴為 `peer-focus-visible:`                                        | `Checkbox`、`Radio`：原生輸入隱藏，框畫在相鄰元素                                                   |
| `focusRingWithin`       | 依元件 | 同上，前綴為 `has-[:focus-visible]:`                                                | `CheckboxCard`、`Toggle`（外推）                                                                    |
| `focusRingWithinTight`  | 緊貼   | 同 `focusRingTight`，前綴為 `has-[:focus-visible]:`                                 | `TagInput` 的外層框、`ColorPicker` 色碼欄的外層（S1 新增）                                          |
| `focusGroup`            | —      | `group/focus`（具名 group，不畫任何東西）                                           | 標記「外框由後代代畫」的被聚焦元素：`NavbarLink`（revision 3，S5b）                                 |
| `focusRingInGroupTight` | 緊貼   | 同 `focusRingTight`，前綴為 `group-focus-visible/focus:`                            | `NavbarLink` 內包住內容的 `<span>`：連結撐滿 Navbar 高，外框改畫在文字的 span 上（revision 3，Q14） |

規則：

- 不再寫 `outline-none`。未聚焦時元素本來就沒有 `outline`；拿掉它只會讓 `forced-colors` 失去指示。
- （revision 2 記錄 S1 決策 1）每個常數開頭多一個沒有前綴的 `outline-ring`：靜止時 `outline-color` 就是 `ring` 色（`outline-style` 是 `none`，不畫任何東西），聚焦前後顏色相同，`transition-colors` 就沒有東西可以轉場。S1 另有第五個常數 `focusRingWithinTight`（`has-[:focus-visible]:`、緊貼）；S5b 再加 `focusGroup` 與 `focusRingInGroupTight`（revision 3）。`focusGroup` 用具名 group（`group/focus`），consumer 自己包在外面的 `group` 不會誤觸發外框。
- `outline-style` 由 `outline-2` 帶出 `solid`。`forced-colors` 下瀏覽器會把顏色換成系統色，寬度與樣式保留（AC-07）。
- `Button` 等元件的 `transition-all` 會把 `outline` 一起納入轉場。定義裡要讓外框立即出現（例如把轉場屬性限縮到顏色、陰影與 transform，或在 focus 時不轉場），實作方式由 Build 選擇，結果以 AC-01 在聚焦後立即量測為準。
- `ColorPicker` 的色碼欄目前用 `focus-within:`；改用 `has-[:focus-visible]:` 以符合 I-4。
- 輸入類元件既有的 `focus-visible:border-primary` 保留（預設主題下是墨色邊線外面一圈赭色）。錯誤狀態的 `border-destructive` 保留；錯誤狀態的 `focus-visible:ring-destructive` 移除，不以任何東西取代（D4）。
- 每個位置用哪一種幾何，以 Proposal 附錄 B 為準。

**三個擬似 focus：**

- `DateRangePicker` 的作用中欄位（月曆開啟時標示正在編輯起日或迄日）：畫出與 `focusRingTight` 相同的外框，但條件是狀態而不是 `:focus-visible`。
- （revision 2）`DateRangePicker` `calendar` variant 的 trigger：月曆開啟期間畫同一個狀態框（S2 決策 3）。它被滑鼠點擊後就有 `ring` 色的框，是 AC-04 明列的例外。
- `ColorPicker` 的已選色票：這是選取，不是焦點。改用 2px、不透明、`primary` 色、外推 1px 的 `outline`；色票被鍵盤聚焦時另外套用 `focusRing`，以 focus 的框為準。色票 hover 時的 `ring` 色框同樣改為 `primary` 色。

**AC-04 的分類**（revision 2）：「按鈕類」與「文字輸入類」以元素被滑鼠點擊後是否符合 `:focus-visible` 區分，由瀏覽器決定，不由元件決定。原生 `<select>` 在 Chromium 145 屬於後者（Proposal 附錄 A.6）。判準是「有 `ring` 色的外框，若且唯若被聚焦的元素符合 `:focus-visible`」，例外只有已選的色票（`primary` 色的已選框）與上面的 `calendar` trigger。

**給 consumer 的說法**（寫進 `DESIGN.md`）：自訂元件要對齊時寫 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`；不要寫 `outline-none`，不要在 `ring` 色後面加透明度。

### 3.2 主要按鈕 hover（`src/styles/index.css`，revision 2 改寫）

**範圍：** 只修預設主題 light（Proposal D8）。其他主題、預設主題 dark、品牌色的 hover 必須與松煙基準逐字相同。revision 1 的自適應 relative color 公式與門檻 0.35 不再使用（Proposal 坑 15）。

`@theme` 內的兩個宣告**不動**：

```css
--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black);
--color-destructive-hover: color-mix(in oklab, var(--color-destructive) 88%, black);
```

在 `:root`／`.dark` 的 token 區塊之後（不在那兩個區塊之內，AC-31）另加：

```css
/* Default theme only: the ink primary barely darkens, so its hover lightens
   instead. Applies only while <body> sees the exact default light primary,
   paints exactly that color, and has the library's own hover value; anything
   else keeps the darkening above.
   Internal: the --arkite-*-probe properties are not tokens. */
@property --arkite-primary-probe {
  syntax: '<color>';
  inherits: true;
  initial-value: transparent;
}

@property --arkite-primary-hover-probe {
  syntax: '<color>';
  inherits: true;
  initial-value: transparent;
}

@layer base {
  :root,
  :host {
    --arkite-primary-hover-probe: var(--color-primary-hover);
  }

  body {
    --arkite-primary-probe: var(--color-primary);
  }

  @container style(--primary: 24 10% 13%) and style(--arkite-primary-probe: hsl(var(--primary))) and style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black)) {
    body > * {
      --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white);
    }
  }
}
```

逐條說明（實測見 Proposal 附錄 A.5，代號 V6；revision 5 的條件二見 A.5 的 revision 5 補充）：

| 部分                                                                       | 作用                                                             | 為什麼這樣寫                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 條件一 `style(--primary: 24 10% 13%)`                                      | `<body>` 上的主色恰為松煙 light 值                               | 未註冊屬性逐 token 比對。`applyTheme()`、`themeToCSS()`、CLI、`violet.css`、`.dark` 換掉主色時不成立，hover 回到 `@theme` 的原宣告。五條建置路徑都沒有改寫 `24 10% 13%` 這段值                                                                                                                                                                                                                                                                                                                                                                                                             |
| 條件二 `style(--arkite-primary-probe: hsl(var(--primary)))`（revision 5）  | `<body>` 實際畫出的主色就是條件一的那個顏色                      | 探針註冊為 `<color>`，設在 `<body>`（container 本身），等於 `<body>` 繼承到的 `--color-primary`；查詢值 `hsl(var(--primary))` 在 `<body>` 上計算，條件一已鎖定它是松煙 light 值。品牌色直接設在 `--color-primary`（`:root`、`@theme`、`@layer base`、在樣式表之前）時，`--primary` 可能仍是預設值（元件庫不分層的 `:root` 勝出），但畫出的顏色不同，條件不成立（F-3／#18）。不寫死 `hsl(24 10% 13%)`：Tailwind／lightningcss 會把它改寫成 `#24201e`，而 Chromium 以浮點比較，永遠不等。設在 `:root` 不行：註冊屬性繼承 computed 顏色，讀不到 consumer 寫在 `<body>` 上的 `--color-primary` |
| 條件三 `style(--arkite-primary-hover-probe: …)`（revision 4 以前稱條件二） | `--color-primary-hover` 仍是元件庫的預設值                       | 探針註冊為 `<color>`，在 `:root` 等於當時的 hover 並解析成顏色往下繼承；查詢值以同一個 `var(--color-primary)` 在 `<body>` 上計算。兩邊比的是顏色，不受空白與壓縮影響（Next 的 cssnano 會改空白，字串比對失效，V3）。consumer 在 `:root` 覆寫 hover 時兩者不等，條件不成立（AC-16）。反過來，覆寫值與預設加深式同色時兩者相等，條件成立、仍提亮——比顏色就分不出「沒覆寫」與「覆寫成同一個顏色」（revision 4 的已知限制；revision 5 起只在主色是預設墨色時發生，其他主色已被條件二排除）。查詢值不能寫死 `hsl(24 10% 13%)`：Tailwind 4.2.1 會把它預先算成另一個值（V5）                      |
| container 是 `<body>`，覆寫寫在 `body > *`                                 | 覆寫往下繼承到 `<body>` 的所有後代，含 portal 到 `<body>` 的浮層 | container style query 查祖先；Safari 18 的 document element 不能當 container。`<body>` 自己不會套到（它沒有 `hover:bg-primary-hover`）                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `@layer base`                                                              | consumer 不分層的規則仍勝出                                      | 與 `@theme` 同屬分層樣式                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 往白混 12%                                                                 | 預設主題 light：亮度比 1.07 → 1.37，前景對比 16.32 → 11.10       | 與 revision 1 公式在 L < 門檻時的結果相同                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

- `--color-destructive-hover` 不動。
- Tailwind 編譯時會替覆寫的宣告加 sRGB fallback 與 `@supports (color: color-mix(in lab, red, red))`，行為相同。
- 填色與 hover 一致：`--color-primary` 在 `:root` 解析（松煙 F-1），所以 `<body>` 以下的巢狀 `.dark` 或 `applyTheme(theme, 子元素)` 裡，按鈕仍是松煙 light 的填色，hover 跟著提亮是一致的。
- `src/theme/contrast.ts`：`hoverLuminance()` 對松煙 light 值往白混 12%，其餘往黑混 12%；松煙 light 值取自 `defaultTheme.light.primary`，不另寫字串。樣式表結構測試斷言 `@container` 條件裡的值等於 `defaultTheme.light.primary`，三處（`:root`、`defaultTheme`、`@container`）任一處改動都會轉紅。
- 被否決的機制與理由見第 8 節。

### 3.3 目前位置標記

共同規格：2px 寬、實心；目前位置是 `primary` 色（D1，方向 A），Tree 選取列是 `accent-foreground` 色（revision 3，Q6：標記畫在 `accent` 底色上，用該主題配給 `accent` 的前景色）；以邏輯方向定位（`start`），RTL 自動鏡射；不佔版面，不改變項目的內容位置。Sidebar、導覽列、Tree 的項目寬高也不變；Navbar 的項目依下文撐高（revision 2）。

| 元件                         | 標記位置                                                                                          | 尺寸                               | 其他                                                                                                                                                                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SidebarItem`                | 項目盒內，行首邊緣，垂直置中                                                                      | 寬 2px、高為項目高度的 50% 到 100% | `active` 時輸出 `aria-current="page"`，放在 `{...props}` 之前，所以 consumer 傳的值會蓋過。既有的 `bg-primary/5 text-primary` 不動                                                                                                            |
| `AdminLayout` 收合導覽列群組 | 同上                                                                                              | 同上                               | 既有的 `bg-primary/10`、`aria-current` 不動。`renderLink` 路徑只能把標記寫進傳出去的 `className`                                                                                                                                              |
| `NavbarLink`、`NavbarItem`   | **Navbar 的底緣**（revision 2，tab 式）：標記的下緣與 `Navbar` 根元素 border box 的下緣相差 ≤ 1px | 高 2px、寬等於該項目               | `NavbarLink` 以原生 `<a>` 渲染時輸出 `aria-current="page"`。作用中的 `NavbarItem` 內含作用中的 `NavbarLink` 時，只有外層畫標記（S4 以模組內的 React context 去重）。`NavbarLink` 的內容包在一個 `<span>` 裡，focus 外框由這個 span 畫（見下） |
| `Tree` 選取節點列            | 列的行首邊緣（不是縮排後的內容起點）                                                              | 寬 2px、高等於列高                 | 顏色 `accent-foreground`（revision 3）。既有的 `bg-accent`、`aria-selected` 不動。`showLines` 的 `border-l` 與標記並存。hover 中的選取列底色是 `accent/50`（既有），標記對它在 neutral dark 只有 2.95:1，是已知限制                           |

**Navbar 的作法（revision 2）。** 標記要貼 Navbar 底緣，項目盒就必須延伸到那裡：`NavbarContent` 改為撐滿 Navbar 的內容高度（`self-stretch`），其中的 `NavbarItem`、`NavbarLink` 也撐滿、內容仍垂直置中，標記畫在項目盒底部；`bordered` 時往下延伸 1px，疊在 `border-b` 上。結果：文字位置不變；Navbar 連結的點擊範圍延伸到內容高度（Proposal 3.3 第 6 項）；`height` 是任意值都成立。限制：項目不在 `NavbarContent` 裡、而是包在 consumer 自己沒有撐高的容器裡時，標記退回項目盒的底部（等於 revision 1 的位置），不在 AC-24 的保證內，`DESIGN.md` 要寫明。Build 若找到不改點擊範圍、又滿足 AC-24 的作法可以替換，但要在 `03-build.md` 記錄並同步 Proposal 3.3 第 6 項。

**Navbar 連結的內層 `<span>` 與 focus 外框（revision 3，Q13、Q14）。** 連結撐高後是 `inline-flex` 容器，帶來兩個連帶結果，S5b 以同一個結構處理：

- Q13：圖示與文字變成各自的 flex item，兩者之間的空白消失。`NavbarLink` 把 `children` 包進一個 `<span>`，讓它成為連結唯一的 flex item，內容維持行內排版；純文字連結的寬度與文字位置不變。`renderLink` 路徑收到的 `children` 就是這個 span（`className` 相同）。
- Q14：瀏覽器預設外框畫在撐滿 Navbar 高的連結外緣，Navbar 在頁面頂端時上緣被視窗切掉。連結加 `focusGroup` 並拿掉自己的外框（`focus-visible:outline-none`），由 span 以 `focusRingInGroupTight` 畫 2px、實線、`ring` 色、offset 0 的外框（條件是連結符合 `:focus-visible`）。外框的高度是文字行高，可點擊範圍仍是整個 Navbar 高。外框不畫在連結本身的原因：連結撐滿高度時，`focusRingTight` 的上緣仍落在 y = −2 被切掉；改成內縮又會壓到文字。原始碼掃描把這一處列為附錄 C 的「指示畫在內層」（`OUTLINE_ON_CONTENT`，恰 1 處）。

實作手段（pseudo-element 或 inset `box-shadow`）由 Build 決定，但有兩個限制：`SidebarItem` 與 `Tree` 列的 `box-shadow` 在松煙基準是 `none`，若用 inset `box-shadow`，AC-33 的允許差異清單就必須含這些元素的 `box-shadow`；用 pseudo-element 則逐元素比對看不到它，要靠截圖取樣（AC-19 的驗法）。兩者擇一後在 `03-build.md` 記錄。

`renderLink` 路徑的 `aria-current` 無法由元件庫設定（連結由 consumer 渲染）。revision 3（Q10 已裁決採建議，AC-20 不改）：`DESIGN.md` 依版面分開寫——`AdminLayout` 收合導覽列與 `NavbarLink` 的 `renderLink`，`active` 為 true 時請 consumer 在連結上設 `aria-current="page"`；`AdminLayout` classic 版面的 `renderLink`，內層 `SidebarItem` 的按鈕已經有 `aria-current`，consumer 不要再設。這段只影響文件說明。

### 3.4 連結外觀

`Button` 與 `CopyButton` 的 `link` variant、`DatePicker` 的「今天」、`DateRangePicker` 的兩個「今天」（共 5 處）：

| 狀態     | 樣式                                                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 常態     | `text-primary underline underline-offset-4`                                                                                                                                                                        |
| hover    | 加上 `decoration-2`                                                                                                                                                                                                |
| focus    | `Button`、`CopyButton` 的 `link` variant：`focusRing`（S1 已實作）。三個「今天」文字鈕：沿用瀏覽器預設外框（Proposal D7；revision 1 這裡寫 `focusRing` 與 D7 矛盾，revision 2 依 D7 改正，revision 3 Q7 定案不加） |
| disabled | 底線保留，`opacity-50`                                                                                                                                                                                             |

`DateRangePicker` 頁尾的「清除」是 `text-muted-foreground` 的文字鈕，不是連結外觀，本 change 不動。

**連結沒有按鈕的盒子（revision 3，Q9、AC-47）。** `Button` 的 `link` variant 把 `h-auto rounded-none p-0` 寫在 size class 之後，所以只留 size 的字級。`CopyButton` 原本把這三個 class 放在 variant 字串裡、size 之前，被 `cn()` 以 size 的高度、內距、圓角蓋掉（md 高 40px、左右內距 16px）。S5b 比照 `Button`，在 size 之後以 `variant === 'link'` 條件加上這三個 class；`buttonVariantStyles.link` 只剩 `linkText`。

### 3.5 日期選擇器的今天

`DatePicker`、`DateRangePicker`：今天且非選取日的那一格，由 `bg-muted` 改為與 `Calendar` 相同的 `border border-primary text-primary font-medium`（外框取代底色，不是多一圈外框）。今天落在 `DateRangePicker` 的選取範圍內時，外框與範圍的 `bg-primary/10` 並存（S5 決策 6）。三個元件的今天那一格輸出 `aria-current="date"`。

### 3.6 公開契約

| 面向                                                         | 變動                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 匯出、型別、Props（`api-report.txt`）                        | 無                                                                                                                                                                                                                                                                            |
| `ThemeTokens`、`themePresets`、`createTheme()`、`theme-file` | 無                                                                                                                                                                                                                                                                            |
| CLI（`init`、`theme apply`）                                 | 無                                                                                                                                                                                                                                                                            |
| `themes/violet.css`、`package.json` 的 `exports`             | 無                                                                                                                                                                                                                                                                            |
| CSS 變數                                                     | `@theme` 內的 `--color-primary-hover` 宣告不變；revision 2 新增一段 `@container` 規則與一個內部註冊屬性 `--arkite-primary-hover-probe`（不是 token，見 Proposal Q11），revision 5 再加同性質的 `--arkite-primary-probe`；預設主題 light 下 `<body>` 的後代得到不同的 hover 值 |
| DOM                                                          | `SidebarItem`、`NavbarLink` 新增 `aria-current`；月曆的今天新增 `aria-current="date"`；`NavbarContent` 與其中的項目撐滿 Navbar 內容高度（revision 2）；`NavbarLink` 的內容包一層 `<span>`，`renderLink` 收到的 `children` 是這個 span（revision 3）                           |
| 視覺                                                         | Proposal 3.3 節的各項（revision 3 為第 1 到 17 項，第 9 項已刪除）                                                                                                                                                                                                            |

## 4. 身分、授權、資源邊界

不適用。純樣式與 ARIA 屬性，沒有資源、租戶或權限邊界。

## 5. 相容性與遷移

- **不需要 consumer 改程式碼。** 沒有 API 變動，沒有資料遷移。
- **會影響 consumer 的情況：**
  1. 自己把元件包在 `overflow: hidden` 的窄容器裡：外推的 focus 框（共 4px）可能被裁掉。處理方式是給容器 2px 以上的內距，或在該元件的 `className` 傳 `focus-visible:outline-offset-0`。
  2. 自己在元件上傳了 `focus-visible:ring-*`：會與新的 `outline` 同時出現。移除自己的 `ring` 即可。
  3. 照抄元件庫舊寫法的自訂元件（`ring-ring/40`）：不會自動更新。
  4. 快照測試記錄 class 字串或 `aria-current`：需要更新快照。
  5. 依賴「滑鼠點擊後留下外框」的行為：不再成立（D3）。
  6. （revision 2）在 `Button`、`CopyButton`、`TabsTrigger` 上以 `className` 轉場寬、高、內距等版面屬性：`transition-all` 已改為 `transition`，這些屬性不再有動畫；需要時自己加 `transition-[…]`。
  7. （revision 2）在 `<body>` 上覆寫 `--color-primary-hover`：預設主題 light 下會被 `body > *` 的覆寫蓋掉；請改寫在 `:root`。（revision 4；revision 5 縮小）主色是預設墨色時，寫在 `:root` 但值與預設加深式同色的覆寫不會被偵測，請寫其他值。（revision 5；rev 5 補記 F-4 限定位置）品牌色直接設在 `:root`／`html` 層級的 `--color-primary`（不分層、`@theme`、`@layer base`、在樣式表之前）不需要額外處理，hover 一律加深。設在 `<body>` 以下的元素（例如 `#root`、某個區塊）上不支援：填色會變，hover 不依它重新計算；預設主題 light 下 `body > *` 上的品牌色會被提亮（`#2563eb` 白字 3.83:1），之前的版本在這裡是墨色加深。
  8. （revision 2）把 `NavbarLink`／`NavbarItem` 包在自己的容器裡而不是 `NavbarContent`：標記退回項目底部，不貼 Navbar 底緣。
  9. （revision 3）`renderLink` 依賴 `children` 是字串（例如拿來當 `title` 或做字串處理）：`children` 現在是包住內容的 `<span>` 元素；以 `getByText` 取 Navbar 連結的測試會取到這個 span，要改用 `getByRole('link')`。
  10. （revision 3）`NavbarContent`／`NavbarItem` 放進直向 flex 容器（例如自製的行動版選單）：`self-stretch` 會讓它們撐滿寬度。
  11. （revision 3）用 `CopyButton variant="link"` 的地方：盒子由按鈕大小縮為文字大小，周圍版面會變緊。
- **`violet.css` 不還原這些改變**（D17）。`MIGRATION.md` 松煙那一段的「切回」說明要加上這個但書。
- **松煙的保證繼續成立**：AC-31 與 AC-36 把松煙的 token、輸出與常駐測試釘住。

## 6. 失敗語意

| 情況                                                                             | 行為                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 瀏覽器不支援自訂屬性的 style query（Chrome ≤ 110、Firefox ≤ 150、Safari ≤ 17.x） | `style()` 是未知條件，整條規則不套用；hover 等於松煙基準（預設主題 light 仍是加深，AC-17）。（rev 5 補記 F-4）版本號出自 MDN，只有 Chromium 145 與 Playwright WebKit 26 實測過；對外文件不列版本號，只寫「已在 Chromium 與 WebKit 實測」                                                                                                                                                          |
| 瀏覽器不支援 `@container`（更舊）                                                | 整個 at-rule 被忽略，同上                                                                                                                                                                                                                                                                                                                                                                         |
| 瀏覽器不支援 `color-mix`                                                         | 與現狀相同：Tailwind 產生的 sRGB fallback                                                                                                                                                                                                                                                                                                                                                         |
| consumer 的主色寫法與 `24 10% 13%` 不同（`24deg 10% 13%`、多餘空白）             | 條件一不成立，維持加深（安全的失敗方向）                                                                                                                                                                                                                                                                                                                                                          |
| 建置流程改寫或刪掉 `@container`／`@property`                                     | 條件不成立或規則消失，維持加深；不會讓 hover 變透明                                                                                                                                                                                                                                                                                                                                               |
| `forced-colors: active`                                                          | 外框保留，顏色由系統決定；標記與底色由系統色取代，`aria-current` 與底線仍在                                                                                                                                                                                                                                                                                                                       |
| consumer 覆寫 `--ring` 成對比不足的顏色                                          | 外框結構不變，對比跟著 consumer 的顏色；不在保證範圍（與 `createTheme()` 相同，D5）                                                                                                                                                                                                                                                                                                               |
| consumer 在 `:root` 覆寫 `--color-primary-hover`                                 | 使用 consumer 的值，包含預設主題 light（條件二不成立，AC-16）；主色是預設墨色、值與預設加深式同色時條件三成立、仍提亮（revision 4 已知限制，revision 5 縮小）；寫在 `<body>` 上則在預設主題 light 下被蓋掉（第 5 節第 7 點）                                                                                                                                                                      |
| consumer 把品牌色直接設在 `--color-primary`（revision 5）                        | 條件二不成立，hover 等於松煙基準（加深），不論 `--primary` 是否同時設、寫在 `:root`／`html` 層級的哪一層（不分層、`@theme`、`@layer base`、在樣式表之前；rev 5 補記 F-4 限定）；寫在 `<body>` 上時 hover 是 `:root` 算好的墨色加深，與松煙基準相同                                                                                                                                                |
| consumer 把品牌色設在 `<body>` 以下元素的 `--color-primary`（rev 5 補記 F-4）    | **不支援（已知限制）**：條件只能在 `<body>` 評估，hover 不依該元素的主色重新計算。預設主題 light 下，寫在 `body > *`（例如 `#root`）時 hover 是品牌色提亮（`#2563eb` → `[64,120,240]`，白字 3.83）；寫在更下層時是墨色提亮 `[59,55,52]`；松煙基準在兩處都是墨色加深 `[29,26,23]`。文件寫明品牌色只支援 `:root`／`html` 層級；常駐測試 `known limitation (F-4)` 鎖定目前行為，日後修正時要刻意翻轉 |
| `--primary` 設在 `<html>` 以下的巢狀元素                                         | `--color-primary` 與 `--color-primary-hover` 仍以 `:root` 的主色計算（既有限制，松煙 O-1）。revision 2 的條件看 `<body>` 的 `--primary`：主色寫在 `<body>` 上時條件一不成立、維持加深；寫在更下層時條件以 `<body>` 為準，hover 與 `:root` 解析出的填色一致                                                                                                                                        |
| 元件被放在四種底色以外的表面（例如品牌色的橫幅）                                 | 外框結構不變，對比不保證                                                                                                                                                                                                                                                                                                                                                                          |
| Shadow DOM 內的元件                                                              | `:host` 重新宣告 `@theme` 變數與探針，`body > *` 的覆寫不進入；維持加深（沒有實測）                                                                                                                                                                                                                                                                                                               |

## 7. 觀測與回退

- 沒有 runtime 的開關或遙測。
- 回退以切片為單位：focus、hover、目前位置、連結與小型選中訊號各自是獨立的 commit，可以單獨 revert。hover 的回退是把 `@property` 與 `@container` 區塊、`contrast.ts` 的松煙分支拿掉（revision 2）。
- 發版後的回退與松煙綁在同一個 minor；consumer 可以停在 0.23.x（revision 2 改正：本 change 與松煙一起發 0.24.0）。

## 8. 被否決的方案

| 方案                                                          | 否決理由                                                                                                                                                             |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| focus 維持 `box-shadow`，只改成 2px 不透明                    | `forced-colors` 下仍無指示；品牌主題聚焦主要按鈕時外框與按鈕同色相連                                                                                                 |
| 雙色 focus 框（內圈底色、外圈 `ring` 色）                     | 內圈寫死 `background`，在 `card`／`muted` 上會露出錯的顏色；`outline-offset` 的間距是透明的，沒有這個問題                                                            |
| 在 `styles.css` 的 base 層對所有元素設 `:focus-visible` 外框  | 會改到 consumer 自己的元素；品牌色偏亮時，把瀏覽器保證可見的預設框換成可能不到 3:1 的 `ring` 色，是退步                                                              |
| 新增 `--focus-ring` 之類的 token                              | 需求偏好不新增 API；`ring` 已經是這個用途                                                                                                                            |
| hover 用新的方向變數，由預設主題設成「往白」                  | `applyTheme()`、`themeToCSS()`、手寫 `--primary` 覆寫都不會帶這個變數，品牌主題會掉到 AA 以下（Proposal 坑 4）；`ThemeTokens` 新增 token 則動到公開 API 與松煙 AC-19 |
| 預設主題直接在 `:root` 寫死一個 hover 色，或在 `:root` 往白混 | 同上：`applyTheme(createTheme(...))` 只換 `--primary`，按鈕 hover 會變成暖墨色或往白混（violet 白字 5.11 → 4.03）                                                    |
| （revision 1 的方案）依主色明度切換方向的 relative color 公式 | Chrome 119 到 121 與 Safari 16.4 到 17.x 部分支援、運算不照規格，發版前無法驗證；最壞情況 hover 底色變透明（Proposal 坑 15）                                         |
| container 用 `<html>`、覆寫寫在 `body`（V1）                  | Safari 18 的 document element 不能當 container；consumer 在 `:root` 覆寫 hover 時被蓋掉                                                                              |
| 只有條件一（V2）                                              | consumer 在 `:root` 覆寫 hover 時被蓋掉（AC-16）                                                                                                                     |
| 條件二以字串比對 hover 宣告（V3）                             | Next 的 cssnano 改寫宣告的空白，條件永遠不成立，修正無聲地消失                                                                                                       |
| `:root` 上的 `if(style(...))`（V4）                           | AC-16 成立、不需要探針，但 `if()` 只有 Chrome 137、Safari 27.3，Firefox 不支援                                                                                       |
| 探針查詢裡寫死 `hsl(24 10% 13%)`（V5）                        | Tailwind 4.2.1 把查詢裡的 `color-mix` 預先算成另一個值，比對永遠不成立                                                                                               |
| hover 改用陰影、外框等非填色的回饋                            | 改變所有 preset 的 hover 語言；需求只要求修好墨色下的失效                                                                                                            |
| 以字重表示目前位置                                            | 文字寬度改變；多數 preset 的 Sidebar 項目已經是 `font-medium`，差一級不夠明顯                                                                                        |
| 連結改用赭色                                                  | `ring` 當文字色對白底 4.46:1，不到 AA                                                                                                                                |
| 讓主題用 CSS 變數關掉底線與標記（使 `violet.css` 能還原）     | 多出公開 token，並讓 violet 保留只靠顏色的訊號                                                                                                                       |
| `createTheme()` 自動加深 `ring`                               | 與松煙 AC-19 衝突；屬於品牌色政策，另案（待問 Q2）                                                                                                                   |
| 把約 40 個沿用瀏覽器預設外框的元素一併換掉                    | 範圍擴大約 15 個檔；在品牌色偏亮的主題可能是退步（D7）                                                                                                               |

## 9. 測試策略

### 9.1 純運算與原始碼掃描（vitest `unit` project，已在 CI）

| 測試                                             | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                         | 對應                               |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| focus 原始碼掃描（新）                           | 掃 `src/components/` 的非 story、非 test 檔：禁止帶透明度的 `ring-ring`／`outline-ring`；禁止 focus 前綴的 `ring-*`；每個 `outline-none`／`outline-hidden` 必須在例外表內；例外表恰 9 加 2 項（revision 3 再加「指示畫在內層」1 項），逐項寫明檔案與理由                                                                                                                                                                                     | I-3、AC-08                         |
| hover 算法（改寫 `presets.test.ts` 的 hover 段） | 五個 preset × 兩個模式：hover 上的前景 ≥ 4.5:1；default light 的亮度比 ≥ 1.3、其餘與 `HOVER_MIX` 往黑混的結果相同；`hoverLuminance()` 只對 `defaultTheme.light.primary` 往白混（`fast-check` 產生任意其他主色：結果等於往黑混）                                                                                                                                                                                                              | I-5、I-6、I-7、AC-13、AC-14、AC-18 |
| ~~`createTheme()` 的 hover~~                     | revision 2 刪除：任意 hex 的 hover 前景對比在松煙基準就不成立（Proposal 附錄 A.7、Q12），本 change 不改其他主題的 hover                                                                                                                                                                                                                                                                                                                      | —                                  |
| 樣式表結構（新）                                 | 讀 `index.css` 原始碼：`@theme` 內兩個 hover 宣告與基準字串相同；往白混只出現在 `@container style(...)` 內；`@container` 條件裡的主色值等於 `defaultTheme.light.primary`；`@property --arkite-primary-hover-probe` 的 `syntax` 是 `<color>`；（revision 5）`@property --arkite-primary-probe` 同樣是 `<color>`、設在 `<body>`，條件裡除 `hsl(var(--primary))` 外不含字面顏色；不含 relative color 語法；`:root`／`.dark` 區塊與 fixture 相同 | AC-17、AC-18、AC-31                |
| 元件單元測試（擴充既有檔）                       | `SidebarItem`、`NavbarLink` 的 `aria-current`（預設、consumer 覆寫、非作用中）；月曆今天的 `aria-current="date"`                                                                                                                                                                                                                                                                                                                             | AC-20、AC-24、AC-30                |
| 松煙的既有測試                                   | 不改斷言，照跑                                                                                                                                                                                                                                                                                                                                                                                                                               | AC-36                              |

### 9.2 真瀏覽器、真鍵盤（vitest `style-browser` project，已在 CI 的 `keyboard:browser` job）

這一層就是「focus 指示 ≥ 3:1 成為常駐測試」。松煙已經建立這個 project（載入真正的樣式表、Chromium）。

**量測方法**（寫成共用的測試輔助函式）：

1. 把元件渲染在一個底色為指定 token 的容器裡；以 `applyTheme()`／`.dark` 切換主題。
2. 用真正的 Tab（或該元件的方向鍵）聚焦，斷言 `matches(':focus-visible')`。
3. 找到指示元素（附錄 B），讀 computed `outline-style`、`outline-width`、`outline-offset`、`outline-color`。
4. 把 `outline-color` 與容器的 `background-color` 畫到 canvas 取 8-bit sRGB，用 `contrast.ts` 的公式算對比。
5. 斷言結構（I-1）與對比 ≥ 3:1（I-2）。

**涵蓋範圍：**

| 測試                           | 矩陣                                                                                                                                                                                                                                                                                                                                       | 對應                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| focus 結構與對比               | 附錄 B 每一列至少一個元件 × 五個 preset × light／dark × 四種底色（底色與主題的矩陣可只對代表元件跑全，其餘元件跑 default 與 violet）                                                                                                                                                                                                       | AC-01、AC-02、AC-03                      |
| 滑鼠點擊不出框                 | `Button`、`Modal` 關閉鈕、日期格；文字輸入類仍出框                                                                                                                                                                                                                                                                                         | AC-04                                    |
| 錯誤狀態                       | AC-05 列的元件                                                                                                                                                                                                                                                                                                                             | AC-05                                    |
| 兩個清除鈕與抽樣的瀏覽器預設框 |                                                                                                                                                                                                                                                                                                                                            | AC-06                                    |
| `createTheme()`                | `fast-check` 取若干 hex，套用後量 `Button` 與 `Input`                                                                                                                                                                                                                                                                                      | AC-09                                    |
| hover 的 computed 值           | Proposal 附錄 A.5 的情境中挑出常駐的一組：預設 light（提亮）、預設 dark、`violet.css`、`applyTheme()` 五個 preset 與兩個品牌色、`themeToCSS()` 的輸出、巢狀 `.dark`、`<body>` 直接子元素與 portal 位置；真的把指標移上去讀 `background-color`、`opacity`，與 S0 的基準 fixture 逐字比對（default light 除外）；與 `contrast.ts` 的結果比對 | AC-11、AC-12、AC-14、AC-15、AC-18、AC-34 |
| consumer 覆寫 hover            | 在測試樣式後加不分層的 `:root` 規則，預設主題 light 與 violet 各一次                                                                                                                                                                                                                                                                       | AC-16                                    |
| 標記                           | Sidebar（展開、收合、RTL）、導覽列、Navbar、Tree：截圖在標記位置與對照位置取樣；量項目的 bounding rect                                                                                                                                                                                                                                     | AC-19、AC-21 到 AC-25、AC-29             |
| 連結外觀與今天                 | computed `text-decoration-*`、`border-*`                                                                                                                                                                                                                                                                                                   | AC-26 到 AC-28、AC-30                    |
| 選中狀態不變                   | AC-35 的清單，對照從松煙基準產生的 fixture                                                                                                                                                                                                                                                                                                 | AC-35                                    |

矩陣大小要控制：完整的 5 × 2 × 4 只對 `Button`、`Input`、`Checkbox` 三個代表元件跑（120 個組合），因為 I-1 保證其餘元件用的是同一個顏色、同一種結構，而 I-3 保證沒有元件繞過共用定義。

建置路徑（AC-46）：五條路徑不適合常駐。S3 以 tarball 解開成拋棄式 consumer app 實測一次，結果記在 `03-build.md`；S7 的證據 harness 再以候選版的 tarball 重跑。

`forced-colors`（AC-07）：vitest 的瀏覽器模式不一定能切換這個媒體特性（S0 已確認可以，見 `03-build.md`）。可行性在 S0 確認；不行的話，AC-07 改由證據腳本（Playwright 的 `emulateMedia({ forcedColors: 'active' })`）驗證，並在 `03-build.md` 記錄它不是常駐測試。結構上，AC-01 的 `outline-style: solid` 已經保證 `forced-colors` 下有框。

### 9.3 視覺證據（一次性，不進 CI）

重用松煙 `04-verify/evidence/` 的作法（拋棄式 consumer app、打包後的 tarball、真的指標與鍵盤、固定時鐘、轉場歸零），**複製到本 change 的 `04-verify/evidence/` 再修改，不動松煙的目錄**：

- 兩組套件：松煙基準（在分出點的 worktree build 後 `pnpm pack`）與候選版。
- 主題維度：default、default 加 `violet.css`、以 `applyTheme()` 套用的 neutral／ocean／forest、`createTheme({ primary: '#2563eb' })`。
- 畫面清單依 AC-44 擴充：Tree、Navbar、AdminLayout 導覽列、DateRangePicker、清除鈕、錯誤輸入、RTL、`forced-colors`。
- 逐元素比對的屬性加上 `outline-style`、`outline-width`、`text-decoration-line`、`font-weight`。
- 允許差異改為以 `data-ev` 標記的元素清單（AC-33）；對照組是聚焦與 hover 的畫面，必須有差異（AC-45）。
- 產出並排的 `index.html`（前、後），供閘門 B 目視。Q1 的 A 與 A′ 對照已在 `04-verify/q1-marker/` 完成並裁決，證據不必再出 A′。
- （revision 2）主要按鈕 hover 的畫面涵蓋 Proposal 附錄 A.5 的主題套用方式（`violet.css`、`applyTheme()`、`themeFileToCSS()` 的輸出），作為 AC-11、AC-46 的一次性證據。

### 9.4 既有閘門

`lint`、`typecheck`、`unit`、`keyboard-browser`、`format:check`、`size`、`verify:treeshake`、`smoke:next`、`api-surface`、`changeset:check`。`keyboard-browser` 的既有測試不改（AC-37）。

## 10. 風險

| 風險                                                                                | 緩解                                                                                                                                         |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| （revision 2）`@container`／`@property` 在某條 consumer 建置路徑被改寫或刪除        | 失敗方向是維持加深（安全）；S3 以 tarball 重驗 AC-46 的五條路徑，S7 再驗一次                                                                 |
| 覆寫的條件或層級寫錯，蓋掉 consumer 的覆寫                                          | AC-16 的瀏覽器測試（預設主題 light 下也要測）                                                                                                |
| `outline` 在 Safari 的圓角、在 `<tr>` 等元素上的呈現不同                            | 附錄 B 沒有把框畫在 `<tr>` 上；Safari 未驗證，列入 Verify 的未驗證範圍                                                                       |
| `transition-all` 讓外框淡入                                                         | 3.1 的規則；AC-01 聚焦後立即量測                                                                                                             |
| 外推的框在元件庫自己的容器裡被裁掉                                                  | 附錄 B 逐一指定幾何；AC-03 以截圖驗四邊                                                                                                      |
| 掃描式測試被例外表架空                                                              | 例外表固定為 9 加 2 加 1 項（revision 3），數量寫死在測試裡；Verify 做定向突變（新增一個 `outline-none`、把一處改回 `ring-ring/40`）確認會紅 |
| `style-browser` 的矩陣拖慢 CI                                                       | 9.2 的矩陣上限；實測時間記在 `03-build.md`                                                                                                   |
| 標記用 pseudo-element 時，consumer 傳的 `className` 含 `relative`／`before:` 會衝突 | Build 選實作手段時檢查 `cn` 的合併結果；必要時改用 inset `box-shadow`                                                                        |
| 松煙分支變動                                                                        | rebase 後以新的分出點重產 fixture 與證據                                                                                                     |
