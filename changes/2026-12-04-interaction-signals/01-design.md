# 01 Design：互動訊號

revision: 1
based_on_proposal_revision: 1

本文件假設閘門 A 採納 Proposal 第 3 節的全部建議（D1 到 D19）。任一項改判時先修訂 Proposal，再修訂本文件。受改判影響最大的是 D1（標記顏色）、D2（focus 用 `outline`）、D5（`createTheme()` 的保證範圍）、D8 與 D9（hover 公式與門檻）。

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

## 2. 目標模型與不變量

### 2.1 模型

- **Focus 指示**＝一個共用的定義，兩種幾何。畫法是 `outline`：2px、實線、不透明、`ring` 色，只在 `:focus-visible` 出現，不參與轉場。顏色永遠是 `ring`，包含錯誤狀態。
- **主要按鈕 hover**＝主色自身明度的函式。OKLab L ≥ 0.35 時往黑混 12%（現行），低於時往白混 12%。只有 `--color-primary-hover` 這一個 token 的定義改變。
- **目前位置**＝一條 2px 的 `primary` 色標記，加上 `aria-current`。用在 Sidebar 項目、AdminLayout 收合導覽列、Navbar。
- **選取列**（Tree）＝同一種行首標記，加上既有的 `aria-selected`。
- **連結外觀**＝常態底線，hover 加粗。
- **赭色（預設主題的 `ring`）只出現在 focus 指示。**

### 2.2 不變量

| ID   | 不變量                                                                                                                                       | 對應 AC               |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| I-1  | 元件庫以外框表示的 focus 指示，結構恆為：`outline-style: solid`、寬 ≥ 2px、不透明、顏色＝`ring`                                              | AC-01、AC-05、AC-09   |
| I-2  | 五個 preset、兩個模式、四種底色：focus 外框對底色 ≥ 3:1                                                                                      | AC-02                 |
| I-3  | 元件原始碼裡，拿掉 `outline` 的地方不是帶著 focus 定義，就是在固定數量的例外清單裡；沒有帶透明度的 `ring` 色，沒有以 `box-shadow` 畫的 focus | AC-08                 |
| I-4  | focus 指示只在 `:focus-visible` 出現                                                                                                         | AC-04                 |
| I-5  | 主色 OKLab L ≥ 0.35 時，`--color-primary-hover` 與松煙基準相同                                                                               | AC-11、AC-34          |
| I-6  | 任何主色：hover 色上的 `primary-foreground` ≥ 4.5:1；hover 不使用不透明度                                                                    | AC-13、AC-15          |
| I-7  | `contrast.ts` 的 hover 算法與 CSS 的結果一致                                                                                                 | AC-18                 |
| I-8  | 「目前位置」與 Tree 選取列都有一條對底色 ≥ 3:1 的標記，且有對應的 ARIA 狀態；非作用中的項目沒有標記                                          | AC-19 到 AC-25、AC-29 |
| I-9  | token、`createTheme()`、theme file、CLI、`violet.css`、公開 API 與松煙基準逐字相同                                                           | AC-31、AC-32          |
| I-10 | 靜止狀態下，只有標了記號的元素與松煙基準不同                                                                                                 | AC-33、AC-35          |
| I-11 | 生成檔只由生成流程產生，重跑後無差異                                                                                                         | AC-41                 |

I-3 是讓 I-1、I-2 能長期成立的關鍵：對比測試只能量到清單裡的元件，原始碼掃描則擋住任何新寫的、不在清單裡的淡外框。

## 3. 契約

### 3.1 Focus 定義

內部模組（暫名 `src/utils/focus.ts`，與 `cn` 同層；**不從 `src/index.ts` 匯出**）提供 class 字串常數。Tailwind 透過 `@source '../../dist'` 掃到打包後的字串，不需要額外設定。

| 常數（暫名）      | 幾何   | 等價的 class                                                                        | 用在哪                                                       |
| ----------------- | ------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `focusRing`       | 外推   | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring` | 被聚焦的元素自己畫框，周圍有空間                             |
| `focusRingTight`  | 緊貼   | `focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring` | 文字輸入類；排在窄容器或彼此相鄰的項目                       |
| `focusRingPeer`   | 外推   | 同 `focusRing`，前綴為 `peer-focus-visible:`                                        | `Checkbox`、`Radio`：原生輸入隱藏，框畫在相鄰元素            |
| `focusRingWithin` | 依元件 | 同上，前綴為 `has-[:focus-visible]:`                                                | `CheckboxCard`、`Toggle`、`TagInput`、`ColorPicker` 的色碼欄 |

規則：

- 不再寫 `outline-none`。未聚焦時元素本來就沒有 `outline`；拿掉它只會讓 `forced-colors` 失去指示。
- `outline-style` 由 `outline-2` 帶出 `solid`。`forced-colors` 下瀏覽器會把顏色換成系統色，寬度與樣式保留（AC-07）。
- `Button` 等元件的 `transition-all` 會把 `outline` 一起納入轉場。定義裡要讓外框立即出現（例如把轉場屬性限縮到顏色、陰影與 transform，或在 focus 時不轉場），實作方式由 Build 選擇，結果以 AC-01 在聚焦後立即量測為準。
- `ColorPicker` 的色碼欄目前用 `focus-within:`；改用 `has-[:focus-visible]:` 以符合 I-4。
- 輸入類元件既有的 `focus-visible:border-primary` 保留（預設主題下是墨色邊線外面一圈赭色）。錯誤狀態的 `border-destructive` 保留；錯誤狀態的 `focus-visible:ring-destructive` 移除，不以任何東西取代（D4）。
- 每個位置用哪一種幾何，以 Proposal 附錄 B 為準。

**兩個擬似 focus：**

- `DateRangePicker` 的作用中欄位（月曆開啟時標示正在編輯起日或迄日）：畫出與 `focusRingTight` 相同的外框，但條件是狀態而不是 `:focus-visible`。
- `ColorPicker` 的已選色票：這是選取，不是焦點。改用 2px、不透明、`primary` 色、外推 1px 的 `outline`；色票被鍵盤聚焦時另外套用 `focusRing`，以 focus 的框為準。色票 hover 時的 `ring` 色框同樣改為 `primary` 色。

**給 consumer 的說法**（寫進 `DESIGN.md`）：自訂元件要對齊時寫 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`；不要寫 `outline-none`，不要在 `ring` 色後面加透明度。

### 3.2 主要按鈕 hover（`src/styles/index.css`）

`@theme` 內的宣告維持現行公式，作為所有瀏覽器的預設值：

```css
--color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black);
```

另外在 `@supports (color: oklab(from red l a b))` 內，以有分層的規則覆寫同一個變數：

```css
--color-primary-hover: oklab(
  from var(--color-primary) calc(l * 0.88 + 0.12 * clamp(0, (0.35 - l) * 1000, 1)) calc(a * 0.88)
    calc(b * 0.88)
);
```

- 往黑混 12% 與往白混 12%，a、b 都是乘 0.88；兩者只差在 L 多不多加 0.12。所以一個式子就能表達兩個方向，`clamp(...)` 是 0 或 1 的開關。
- L ≥ 0.35 時式子化簡為 OKLab（0.88L、0.88a、0.88b），與 `color-mix(in oklab, c 88%, black)` 是同一個運算。Chromium 145 的探測結果連 computed 字串都相同（Proposal 附錄 A.2）。
- 覆寫必須放在有分層的規則裡（`@layer theme` 或 `@layer base`），並寫在 `:root, :host` 上，這樣 consumer 在不分層的 `:root` 設定 `--color-primary-hover` 時仍然勝出（AC-16）。
- `--color-destructive-hover` 不動。
- `src/theme/contrast.ts`：`hoverLuminance()` 改為同一個分段函式，門檻以具名常數匯出給測試用（模組內部，不進公開 API）。`HOVER_MIX` 的註解同步更新。

門檻 L ＝ 0.35 的切換是不連續的：L 0.349 的主色 hover 會提亮，0.351 的會加深。這是刻意的；兩邊的文字對比都遠高於 4.5:1（取樣最低 7.97:1），而且任何一個主色的 hover 回饋都不比現行弱（Proposal 附錄 A.2）。

### 3.3 目前位置標記

共同規格：2px 寬、實心、`primary` 色（D1；改判為 A′ 時，Sidebar、導覽列、Navbar 的標記改 `ring` 色，其餘不變）；以邏輯方向定位（`start`），RTL 自動鏡射；不佔版面，不改變項目的寬高與內容位置。

| 元件                         | 標記位置                             | 尺寸                               | 其他                                                                                                                               |
| ---------------------------- | ------------------------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `SidebarItem`                | 項目盒內，行首邊緣，垂直置中         | 寬 2px、高為項目高度的 50% 到 100% | `active` 時輸出 `aria-current="page"`，放在 `{...props}` 之前，所以 consumer 傳的值會蓋過。既有的 `bg-primary/5 text-primary` 不動 |
| `AdminLayout` 收合導覽列群組 | 同上                                 | 同上                               | 既有的 `bg-primary/10`、`aria-current` 不動。`renderLink` 路徑只能把標記寫進傳出去的 `className`                                   |
| `NavbarLink`、`NavbarItem`   | 自身盒子的底部                       | 高 2px、寬等於自身                 | `NavbarLink` 以原生 `<a>` 渲染時輸出 `aria-current="page"`。作用中的 `NavbarItem` 內含作用中的 `NavbarLink` 時，只有外層畫標記     |
| `Tree` 選取節點列            | 列的行首邊緣（不是縮排後的內容起點） | 寬 2px、高等於列高                 | 既有的 `bg-accent`、`aria-selected` 不動。`showLines` 的 `border-l` 與標記並存                                                     |

實作手段（pseudo-element 或 inset `box-shadow`）由 Build 決定，但有兩個限制：`SidebarItem` 與 `Tree` 列的 `box-shadow` 在松煙基準是 `none`，若用 inset `box-shadow`，AC-33 的允許差異清單就必須含這些元素的 `box-shadow`；用 pseudo-element 則逐元素比對看不到它，要靠截圖取樣（AC-19 的驗法）。兩者擇一後在 `03-build.md` 記錄。

`renderLink` 路徑的 `aria-current` 無法由元件庫設定（連結由 consumer 渲染）；`DESIGN.md` 在 `renderLink` 的說明補一句「`active` 為 true 時請自行設 `aria-current="page"`」。

### 3.4 連結外觀

`Button` 與 `CopyButton` 的 `link` variant、`DatePicker` 的「今天」、`DateRangePicker` 的兩個「今天」（共 5 處）：

| 狀態     | 樣式                                        |
| -------- | ------------------------------------------- |
| 常態     | `text-primary underline underline-offset-4` |
| hover    | 加上 `decoration-2`                         |
| focus    | `focusRing`                                 |
| disabled | 底線保留，`opacity-50`                      |

`DateRangePicker` 頁尾的「清除」是 `text-muted-foreground` 的文字鈕，不是連結外觀，本 change 不動。

### 3.5 日期選擇器的今天

`DatePicker`、`DateRangePicker`：今天且非選取日的那一格，由 `bg-muted` 改為與 `Calendar` 相同的 `border border-primary text-primary font-medium`。三個元件的今天那一格輸出 `aria-current="date"`。

### 3.6 公開契約

| 面向                                                         | 變動                                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| 匯出、型別、Props（`api-report.txt`）                        | 無                                                                                    |
| `ThemeTokens`、`themePresets`、`createTheme()`、`theme-file` | 無                                                                                    |
| CLI（`init`、`theme apply`）                                 | 無                                                                                    |
| `themes/violet.css`、`package.json` 的 `exports`             | 無                                                                                    |
| CSS 變數                                                     | `--color-primary-hover` 的預設定義改變（名稱與覆寫方式不變）                          |
| DOM                                                          | `SidebarItem`、`NavbarLink` 新增 `aria-current`；月曆的今天新增 `aria-current="date"` |
| 視覺                                                         | Proposal 3.3 節的十項                                                                 |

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
- **`violet.css` 不還原這些改變**（D17）。`MIGRATION.md` 松煙那一段的「切回」說明要加上這個但書。
- **松煙的保證繼續成立**：AC-31 與 AC-36 把松煙的 token、輸出與常駐測試釘住。

## 6. 失敗語意

| 情況                                             | 行為                                                                                      |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| 瀏覽器不支援 relative color 語法                 | `@supports` 不成立，`--color-primary-hover` 維持現行公式；hover 與松煙基準相同（AC-17）   |
| 瀏覽器不支援 `color-mix`                         | 與現狀相同：Tailwind 產生的 sRGB fallback                                                 |
| `forced-colors: active`                          | 外框保留，顏色由系統決定；標記與底色由系統色取代，`aria-current` 與底線仍在               |
| consumer 覆寫 `--ring` 成對比不足的顏色          | 外框結構不變，對比跟著 consumer 的顏色；不在保證範圍（與 `createTheme()` 相同，D5）       |
| consumer 覆寫 `--color-primary-hover`            | 使用 consumer 的值（AC-16）                                                               |
| `--primary` 設在 `<html>` 以下的巢狀元素         | `--color-primary-hover` 仍以 `:root` 的主色計算（既有限制，松煙 O-1）；不在本 change 範圍 |
| 元件被放在四種底色以外的表面（例如品牌色的橫幅） | 外框結構不變，對比不保證                                                                  |

## 7. 觀測與回退

- 沒有 runtime 的開關或遙測。
- 回退以切片為單位：focus、hover、目前位置、連結與小型選中訊號各自是獨立的 commit，可以單獨 revert。hover 的回退是把 `@supports` 區塊與 `contrast.ts` 的分段拿掉。
- 發版後的回退與松煙綁在同一個 minor；consumer 可以停在 0.24.x。

## 8. 被否決的方案

| 方案                                                         | 否決理由                                                                                                       |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| focus 維持 `box-shadow`，只改成 2px 不透明                   | `forced-colors` 下仍無指示；品牌主題聚焦主要按鈕時外框與按鈕同色相連                                           |
| 雙色 focus 框（內圈底色、外圈 `ring` 色）                    | 內圈寫死 `background`，在 `card`／`muted` 上會露出錯的顏色；`outline-offset` 的間距是透明的，沒有這個問題      |
| 在 `styles.css` 的 base 層對所有元素設 `:focus-visible` 外框 | 會改到 consumer 自己的元素；品牌色偏亮時，把瀏覽器保證可見的預設框換成可能不到 3:1 的 `ring` 色，是退步        |
| 新增 `--focus-ring` 之類的 token                             | 需求偏好不新增 API；`ring` 已經是這個用途                                                                      |
| hover 用新的方向變數，由預設主題設成「往白」                 | `applyTheme()`、`themeToCSS()`、手寫 `--primary` 覆寫都不會帶這個變數，品牌主題會掉到 AA 以下（Proposal 坑 4） |
| 預設主題直接在 `:root` 寫死一個 hover 色                     | 同上：`applyTheme(createTheme(...))` 只換 `--primary`，按鈕 hover 會變成墨灰色                                 |
| hover 改用陰影、外框等非填色的回饋                           | 改變所有 preset 的 hover 語言；需求只要求修好墨色下的失效                                                      |
| 以字重表示目前位置                                           | 文字寬度改變；多數 preset 的 Sidebar 項目已經是 `font-medium`，差一級不夠明顯                                  |
| 連結改用赭色                                                 | `ring` 當文字色對白底 4.46:1，不到 AA                                                                          |
| 讓主題用 CSS 變數關掉底線與標記（使 `violet.css` 能還原）    | 多出公開 token，並讓 violet 保留只靠顏色的訊號                                                                 |
| `createTheme()` 自動加深 `ring`                              | 與松煙 AC-19 衝突；屬於品牌色政策，另案（待問 Q2）                                                             |
| 把約 40 個沿用瀏覽器預設外框的元素一併換掉                   | 範圍擴大約 15 個檔；在品牌色偏亮的主題可能是退步（D7）                                                         |

## 9. 測試策略

### 9.1 純運算與原始碼掃描（vitest `unit` project，已在 CI）

| 測試                                                    | 內容                                                                                                                                                                                                              | 對應                     |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| focus 原始碼掃描（新）                                  | 掃 `src/components/` 的非 story、非 test 檔：禁止帶透明度的 `ring-ring`／`outline-ring`；禁止 focus 前綴的 `ring-*`；每個 `outline-none`／`outline-hidden` 必須在例外表內；例外表恰 9 加 2 項，逐項寫明檔案與理由 | I-3、AC-08               |
| hover 算法（改寫 `presets.test.ts` 的 hover 段）        | 五個 preset × 兩個模式：hover 上的前景 ≥ 4.5:1、亮度比 ≥ 1.3；`fast-check` 產生任意主色：L ≥ 0.35 時等於舊算法、L < 0.35 時等於往白混、兩邊前景都 ≥ 4.5:1                                                         | I-5、I-6、AC-11 到 AC-14 |
| `createTheme()` 的 hover（擴充 `create-theme.test.ts`） | 任意合法 hex：hover 上的前景 ≥ 4.5:1                                                                                                                                                                              | AC-13                    |
| 樣式表結構（新）                                        | 讀 `index.css`：`--color-destructive-hover` 的宣告與基準字串相同；新公式只出現在 `@supports` 內；`:root`／`.dark` 區塊與 fixture 相同                                                                             | AC-17、AC-18、AC-31      |
| 元件單元測試（擴充既有檔）                              | `SidebarItem`、`NavbarLink` 的 `aria-current`（預設、consumer 覆寫、非作用中）；月曆今天的 `aria-current="date"`                                                                                                  | AC-20、AC-24、AC-30      |
| 松煙的既有測試                                          | 不改斷言，照跑                                                                                                                                                                                                    | AC-36                    |

### 9.2 真瀏覽器、真鍵盤（vitest `style-browser` project，已在 CI 的 `keyboard:browser` job）

這一層就是「focus 指示 ≥ 3:1 成為常駐測試」。松煙已經建立這個 project（載入真正的樣式表、Chromium）。

**量測方法**（寫成共用的測試輔助函式）：

1. 把元件渲染在一個底色為指定 token 的容器裡；以 `applyTheme()`／`.dark` 切換主題。
2. 用真正的 Tab（或該元件的方向鍵）聚焦，斷言 `matches(':focus-visible')`。
3. 找到指示元素（附錄 B），讀 computed `outline-style`、`outline-width`、`outline-offset`、`outline-color`。
4. 把 `outline-color` 與容器的 `background-color` 畫到 canvas 取 8-bit sRGB，用 `contrast.ts` 的公式算對比。
5. 斷言結構（I-1）與對比 ≥ 3:1（I-2）。

**涵蓋範圍：**

| 測試                           | 矩陣                                                                                                                                 | 對應                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| focus 結構與對比               | 附錄 B 每一列至少一個元件 × 五個 preset × light／dark × 四種底色（底色與主題的矩陣可只對代表元件跑全，其餘元件跑 default 與 violet） | AC-01、AC-02、AC-03               |
| 滑鼠點擊不出框                 | `Button`、`Modal` 關閉鈕、日期格；文字輸入類仍出框                                                                                   | AC-04                             |
| 錯誤狀態                       | AC-05 列的元件                                                                                                                       | AC-05                             |
| 兩個清除鈕與抽樣的瀏覽器預設框 |                                                                                                                                      | AC-06                             |
| `createTheme()`                | `fast-check` 取若干 hex，套用後量 `Button` 與 `Input`                                                                                | AC-09                             |
| hover 的 computed 值           | 五個 preset × 兩個模式加兩個品牌色：真的把指標移上去，讀 `background-color`、`opacity`；與 `contrast.ts` 的結果比對                  | AC-11、AC-12、AC-15、AC-18、AC-34 |
| consumer 覆寫 hover            | 在測試樣式後加不分層的 `:root` 規則                                                                                                  | AC-16                             |
| 標記                           | Sidebar（展開、收合、RTL）、導覽列、Navbar、Tree：截圖在標記位置與對照位置取樣；量項目的 bounding rect                               | AC-19、AC-21 到 AC-25、AC-29      |
| 連結外觀與今天                 | computed `text-decoration-*`、`border-*`                                                                                             | AC-26 到 AC-28、AC-30             |
| 選中狀態不變                   | AC-35 的清單，對照從松煙基準產生的 fixture                                                                                           | AC-35                             |

矩陣大小要控制：完整的 5 × 2 × 4 只對 `Button`、`Input`、`Checkbox` 三個代表元件跑（120 個組合），因為 I-1 保證其餘元件用的是同一個顏色、同一種結構，而 I-3 保證沒有元件繞過共用定義。

`forced-colors`（AC-07）：vitest 的瀏覽器模式不一定能切換這個媒體特性。可行性在 S0 確認；不行的話，AC-07 改由證據腳本（Playwright 的 `emulateMedia({ forcedColors: 'active' })`）驗證，並在 `03-build.md` 記錄它不是常駐測試。結構上，AC-01 的 `outline-style: solid` 已經保證 `forced-colors` 下有框。

### 9.3 視覺證據（一次性，不進 CI）

重用松煙 `04-verify/evidence/` 的作法（拋棄式 consumer app、打包後的 tarball、真的指標與鍵盤、固定時鐘、轉場歸零），**複製到本 change 的 `04-verify/evidence/` 再修改，不動松煙的目錄**：

- 兩組套件：松煙基準（在分出點的 worktree build 後 `pnpm pack`）與候選版。
- 主題維度：default、default 加 `violet.css`、以 `applyTheme()` 套用的 neutral／ocean／forest、`createTheme({ primary: '#2563eb' })`。
- 畫面清單依 AC-44 擴充：Tree、Navbar、AdminLayout 導覽列、DateRangePicker、清除鈕、錯誤輸入、RTL、`forced-colors`。
- 逐元素比對的屬性加上 `outline-style`、`outline-width`、`text-decoration-line`、`font-weight`。
- 允許差異改為以 `data-ev` 標記的元素清單（AC-33）；對照組是聚焦與 hover 的畫面，必須有差異（AC-45）。
- 產出並排的 `index.html`（前、後），供閘門 B 目視。另外為待問 Q1 出一組 A 與 A′ 的 Sidebar／Navbar 對照（A′ 以 harness 內的一行 CSS 覆寫模擬，不進產品程式碼）。

### 9.4 既有閘門

`lint`、`typecheck`、`unit`、`keyboard-browser`、`format:check`、`size`、`verify:treeshake`、`smoke:next`、`api-surface`、`changeset:check`。`keyboard-browser` 的既有測試不改（AC-37）。

## 10. 風險

| 風險                                                                                | 緩解                                                                                                                      |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| relative color 語法在 Tailwind 編譯、Next 建置、Vite 壓縮後不被保留                 | S0 三條建置路徑各驗一次（`style-browser`、`smoke:next`、證據 harness）。任何一條失敗就停在 S0，回本文件改 3.2             |
| `@supports` 覆寫的層級寫錯，蓋掉 consumer 的覆寫                                    | AC-16 的瀏覽器測試                                                                                                        |
| `outline` 在 Safari 的圓角、在 `<tr>` 等元素上的呈現不同                            | 附錄 B 沒有把框畫在 `<tr>` 上；Safari 未驗證，列入 Verify 的未驗證範圍                                                    |
| `transition-all` 讓外框淡入                                                         | 3.1 的規則；AC-01 聚焦後立即量測                                                                                          |
| 外推的框在元件庫自己的容器裡被裁掉                                                  | 附錄 B 逐一指定幾何；AC-03 以截圖驗四邊                                                                                   |
| 掃描式測試被例外表架空                                                              | 例外表固定為 9 加 2 項，數量寫死在測試裡；Verify 做定向突變（新增一個 `outline-none`、把一處改回 `ring-ring/40`）確認會紅 |
| `style-browser` 的矩陣拖慢 CI                                                       | 9.2 的矩陣上限；實測時間記在 `03-build.md`                                                                                |
| 標記用 pseudo-element 時，consumer 傳的 `className` 含 `relative`／`before:` 會衝突 | Build 選實作手段時檢查 `cn` 的合併結果；必要時改用 inset `box-shadow`                                                     |
| 松煙分支變動                                                                        | rebase 後以新的分出點重產 fixture 與證據                                                                                  |
