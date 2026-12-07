# 01 Design：對比與 focus 收尾

revision: 4
based_on_proposal_revision: 4

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                            | 受影響下游            |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 1        | 2026-12-07 | 初版，依 Proposal revision 1 的建議（閘門 A 前的假設）                                                                                                                                                                                                                                                                          | —                     |
| 2        | 2026-12-07 | 依 Proposal rev 2：S0 spike 結論寫入第 6 節；`DropdownMenu` 改依 Radix 高亮（`data-highlighted`）出框（2.1、3.1、3.5）；固定欄限制                                                                                                                                                                                              | Plan rev 2（S4）      |
| 3        | 2026-12-07 | 依 Proposal rev 3：3.1 `focusRingOnAccent` 註明 Tree 展開鈕現況不可聚焦（`tabIndex={-1}`），常數為「若可聚焦」備妥；契約、不變量、檔案清單不變                                                                                                                                                                                  | Plan rev 3（S3 註記） |
| 4        | 2026-12-07 | 依 Proposal rev 4（verify round-01 FIX-1、使用者裁決「兩個模式都輸出 `link`」）：I-6 改為 `link` 兩模式成對、新增 I-11（CSS 交付與執行期的連結色相同）；3.2 `createTheme()` 的 `link` 成對輸出；3.3 三個 preset 的另一模式寫 `link: <該模式 primary>`、`violet.css` `:root` 加 `--link`、`themeToCSS()` 不改；3.6、5、8、9 同步 | Plan rev 4（S8）      |

## 1. 現行架構

- **Token 流**：主題值是 HSL 三元字串（`"H S% L%"`）。預設主題寫在 `src/styles/index.css` 的 `:root`／`.dark`，鏡像於 `src/theme/presets.ts` 的 `defaultTheme`（`default-sync.test.ts` 鎖定）；`violetTheme` 鏡像於 `src/styles/themes/violet.css`（`violet-sync.test.ts`）。`@theme` 把 `--input` 等映射為 `--color-input: hsl(var(--input))`，Tailwind 由此產生 `border-input`、`bg-input`、`text-primary` 等 utility。`--color-*` 在 `:root` 解析（松煙 F-1 的既有限制）。
- **執行期套用**：`applyTheme()`／`applyDarkTheme()`（`src/theme/apply-theme.ts`）以 `element.style.setProperty('--<key>', value)` 寫入 token 物件裡有的 key；`themeToCSS()` 產生 `:root {…} .dark {…}`。`themeFileToCSS()`（`src/theme/theme-file.ts`）＝ `themeToCSS(createTheme(parseThemeFile(json)))`，CLI `theme apply` 使用它。
- **品牌主題**：`createTheme()`（`src/theme/create-theme.ts`）展開 `violetTheme.light`／`.dark`，覆寫 `primary`、`primary-foreground`（`pickForeground()`）、`accent`、`accent-foreground`、`ring: primaryHsl`、`radius`。dark 的主色為 light 明度 +8。
- **Focus 作法**：`src/utils/focus.ts` 的 `focusRing`（外推）、`focusRingTight`（緊貼）、`focusRingPeer`、`focusRingWithin`、`focusRingWithinTight`、`focusGroup`／`focusRingInGroupTight`，全部是 `:focus-visible` 時 2px `outline-ring`。
- **常駐防線**：`src/theme/__fixtures__/focus-source-scan.ts`（字串字面量層級的 class 掃描：`translucent-ring`、`focus-shadow`、`outline-removed`）與 `src/theme/focus-source.test.ts`（例外表 9／2／1）；`focus*.style.test.tsx`、`interaction-*.style.test.tsx` 在真瀏覽器量 computed 值；`presets.test.ts` 量 token 對比；`create-theme.test.ts` 以 `create-theme-0.23.1.ts` 鎖定輸出。

## 2. 目標模型與不變量

### 2.1 模型

- **Focus 指示**：仍是一種外框（2px、實線、不透明），三種幾何（外推、緊貼、**內縮**），顏色為 `ring`，具名例外色兩種（圖片遮罩上的白色、Tree 選取列裡的 `accent-foreground`）。
- **選單的作用中項目**：與 focus 同一個外框（緊貼、`ring`）。三者都依「作用中」狀態：`DropdownMenu` 依 Radix 的 `data-highlighted`（rev 2），`Combobox` 依 `highlightedIndex`，`CommandPalette` 依 cmdk 的 `data-selected`；鍵盤與指標造成的高亮一律出框。
- **控制項邊界**：`input` token，對 `background`、`card` ≥ 3:1。
- **主色文字**：`link` token（選用）。解析規則：`--color-link = hsl(var(--link, var(--primary)))`。preset 與 `createTheme()` 的 `link` 兩個模式成對出現（rev 4）。
- **品牌主題的衍生色**：`createTheme()` 以單一演算法 `ensureContrast()` 由主色衍生 `ring`（≥ 3:1 對八種底色）與 `link`（≥ 4.5:1 對三種底色）。

### 2.2 不變量

| ID   | 不變量                                                                                                                                                                                                                 | 驗證                |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| I-1  | 元件庫內每一個可聚焦元素被鍵盤聚焦時呈現元件庫外框（或由宣告的指示元素呈現）；沒有瀏覽器預設外框                                                                                                                       | AC-04、AC-10        |
| I-2  | focus 外框的顏色是 `ring`，只有兩個具名例外色；`ring` 不用於 focus 以外                                                                                                                                                | AC-01、AC-07、AC-17 |
| I-3  | 十個主題：`ring` 對其所在底色 ≥ 3:1；`input` 對 `background`、`card` ≥ 3:1；`link` 色對 `background`、`card`、`muted` ≥ 4.5:1                                                                                          | AC-02、AC-23、AC-27 |
| I-4  | 任意 `createTheme()` 主題：`ring` ≥ 3:1（八種底色）、`input` ≥ 3:1（兩種）、link 色 ≥ 4.5:1（三種）                                                                                                                    | AC-11、AC-24、AC-32 |
| I-5  | `ensureContrast()` 的最小性：已達標的顏色原樣回傳；未達標時只動明度，取方向上第一個達標整數                                                                                                                            | AC-12、AC-32        |
| I-6  | `link` 值不等於 `primary` ⇔ 該模式 `primary` 當文字未達標；preset 與 `createTheme()` 的 `link` key 兩模式成對：任一模式需要時兩模式都有（達標的模式值等於其 `primary`），否則兩模式都沒有（rev 4）                     | AC-29、AC-32、AC-34 |
| I-7  | 元素上的 `--link` 只來自目前套用的 token：`applyTheme()` 套用不含 `link` 的 token 時移除它                                                                                                                             | AC-33               |
| I-8  | 本 change 不改任何 preset 的 `primary`、`primary-foreground`，也不改 hover 機制                                                                                                                                        | AC-30、AC-36、AC-38 |
| I-9  | 「刻意不畫外框」的例外恰為 3 處                                                                                                                                                                                        | AC-21               |
| I-10 | `createTheme()` 同一輸入同一輸出；與 0.24.0 只在 `ring`、`input`、`link` 不同                                                                                                                                          | AC-15、AC-16        |
| I-11 | 以 CSS 交付的主題（`themeToCSS()`、`themeFileToCSS()`、`theme apply`）在 light 與 dark 模式畫出的連結色，等於以 `applyTheme()`／`applyDarkTheme()` 套用同一主題時的顏色；light 的 `--link` 不在 dark 模式生效（rev 4） | AC-45               |

## 3. 契約

### 3.1 Focus 作法（`src/utils/focus.ts`，內部）

新增常數（命名為建議，Build 可調整但須維持語意）：

| 常數                | 內容                                                                                                                                                | 用途                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `focusRingInset`    | `outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2`                                                   | 附錄 A 標「內縮」的列                                                                  |
| `focusRingOnImage`  | 同 `focusRingTight` 但顏色為 `outline-white`                                                                                                        | `ImageUpload` 遮罩上的三個按鈕（例外色 a）                                             |
| `focusRingOnAccent` | 同 `focusRing`，但在選取列內（由 Tree 以條件 class 套用）顏色為 `outline-accent-foreground`                                                         | Tree 選取列的展開鈕（例外色 b；rev 3：展開鈕現況 `tabIndex={-1}`，為「若可聚焦」備妥） |
| `activeItemRing`    | `outline-ring outline-2 outline-offset-0`（不帶 focus variant，由狀態控制何時套用）                                                                 | `Combobox` 作用中選項、`CommandPalette` `data-[selected=true]:`                        |
| `menuItemRing`      | `outline-ring data-[highlighted]:outline-ring data-[highlighted]:outline-2 data-[highlighted]:outline-offset-0`（rev 2；rev 1 為 `focusRingTight`） | `DropdownMenu` 四種項目                                                                |

規則：

- 外框一律是 `outline`，不使用 `ring-*`（box-shadow）。不寫 `outline-none`（除 AC-21 的 3 處）。`DropdownMenu` 四種項目現有的 `outline-none` 移除（套用 `focusRingTight` 後掃描器視為已補回）；`Combobox` 選項的 `outline-none` 移除（它 `tabIndex={-1}`、從不取得 DOM focus）；`CommandItem` 的 `outline-none` 移除（cmdk 項目不取得 DOM focus）。
- `ImageUpload` 遮罩加 `group-focus-within:opacity-100`（或 `has-[:focus-visible]:opacity-100`，Build 擇一並在測試鎖定）；遮罩維持 `bg-black/50` 以上。
- `Toast`／`AnimatedToast` 關閉鈕加 `focus-visible:opacity-100`。
- C（a11y-semantics）也會在 `focus.ts` 檔尾新增一個內部常數；兩邊都只「新增」常數，不改既有常數。

### 3.2 `createTheme()` 的衍生色

新增內部函式（`src/theme/contrast.ts`，不從套件入口匯出）：

```
ensureContrast(hsl, surfaces: string[], min: number, direction: 'darker' | 'lighter'): string
```

- 若 `hsl` 對每個 `surfaces` 的對比（`hslLuminance` 與 `contrastRatio`）≥ `min`，回傳**原字串**（不重新格式化）。
- 否則保持 H、S，明度以 1 個百分點往 `direction` 移動，回傳第一個達標的 `"H S% L%"`。明度到 0（或 100）時必達標（對 light 的白底或 dark 的深底），迴圈必終止。
- `createTheme()`：
  - `ring = ensureContrast(primary, 八種底色值, 3, light ? 'darker' : 'lighter')`（底色取自同一模式的 token 物件，也就是 violet 的中性色與狀態色）。
  - `link = ensureContrast(primary, [background, card, muted], 4.5, 同上)`，兩個模式各算一次。**rev 4：成對輸出**——任一模式的 `link !== primary` 時，兩個模式的輸出物件都放 `link`（達標的模式值就是該模式的 `primary` 字串）；兩個模式都等於 `primary` 時都不放。從 `violetTheme` 繼承來的 `link` 一律先移除。理由：`themeToCSS()` 的 `.dark` 與 `:root` 落在同一個 `<html>`，只寫在 `:root` 的 `--link` 會在 dark 模式生效（Proposal 坑 13）；與 hover-signals #17 `primary-hover-mix` 的「需要時兩個模式都寫」相同。
  - `input` 不另算：取自新的 `violetTheme`。
- 輸出 key 的順序：既有 key 順序不變；`link` 放在 `ring` 之後（影響 `themeToCSS()` 的行序，快照鎖定）。

### 3.3 `link` token

- `ThemeTokens` 新增 `link?: string`（JSDoc：主色當文字用的顏色，缺席時等於 `primary`）。
- `src/styles/index.css` `@theme` 新增 `--color-link: hsl(var(--link, var(--primary)));`。`:root`、`.dark` **不**宣告 `--link`（Proposal 坑 10）。
- `violet.css` 的 `.dark` 新增 `--link: 250 100% 76%;`；rev 4 起 `:root` 也寫 `--link: 250 100% 65%;`（＝ light `primary`，與 `violetTheme.light.link` 一致）。`violet-sync.test.ts` 的比對規則：兩邊都有或都沒有 `link`。`default-sync.test.ts`：`defaultTheme` 沒有 `link`，`index.css` 也沒有。
- `ocean.light.link = '210 100% 43%'`、`forest.light.link = '152 60% 31%'`、`violet.dark.link = '250 100% 76%'`（D10 的值）。rev 4：另一模式 `ocean.dark.link = '210 100% 60%'`、`forest.dark.link = '152 60% 48%'`、`violet.light.link = '250 100% 65%'`（各等於該模式 `primary`）；default、neutral 不寫。`link` 一律放在 `ring` 之後。
- `applyTokens()`：寫入後，若 token 物件沒有 `link`，`element.style.removeProperty('--link')`。只處理 `link` 這一個選用 key（不一般化）。
- `themeToCSS()`：維持 `Object.entries`，不含 `link` 的物件自然不輸出（rev 4 不改；洩漏由 token 成對避免，見 3.2）。自組 `ThemeTokens` 只在一個模式設 `link` 時仍會洩漏，`ThemeTokens.link` 的 JSDoc 註明「以 `themeToCSS()` 輸出時兩個模式都要設」。
- `src/tailwind-preset.ts`：colors 加 `link: 'hsl(var(--link, var(--primary)))'`。
- 元件改用 `text-link`：`src/utils/link-text.ts` 的 `linkText`；`Calendar`、`DatePicker`、`DateRangePicker` 今天的日期數字；`SidebarItem` 作用中（`bg-primary/5 text-link`）；`NavbarItem` 作用中；`Steps` 目前步驟（外框維持 `border-primary`）。

### 3.4 `input` token

| 主題          | 值            |
| ------------- | ------------- |
| default light | `35 10% 53%`  |
| default dark  | `24 7% 44%`   |
| violet light  | `220 13% 57%` |
| violet dark   | `220 15% 48%` |
| neutral light | `220 13% 57%` |
| neutral dark  | `220 15% 45%` |
| ocean light   | `210 18% 56%` |
| ocean dark    | `210 18% 44%` |
| forest light  | `150 12% 52%` |
| forest dark   | `150 15% 42%` |

寫在 `index.css`（default）、`presets.ts`（五個）、`violet.css`（violet）。元件程式碼不改（仍是 `border-input`、`bg-input`）。

### 3.5 選單

- `DropdownMenu.tsx`：四種項目加 `menuItemRing`（`data-[highlighted]:` 外框，rev 2）、移除 `outline-none`；`focus:bg-*` 底色不動（hover-signals 若改了 hover 底色，以其結果為準）。`DropdownMenuContent`／`SubContent` 的 `overflow-hidden` 與 `p-1` 保留（緊貼外框落在 4px 內距內）。
- `Combobox.tsx`：`isHighlighted && activeItemRing`；鍵盤與指標的行為不變。
- `CommandPalette.tsx`：`CommandItem` 加 `data-[selected=true]:` 前綴的 `activeItemRing` class；不設 `disablePointerSelection`。
- `focus-source.test.ts`：`NO_OUTLINE_BY_DESIGN` 改為 `Combobox` 1、`CommandPalette` 1、`Popover` 1，總數斷言 3。掃描器需辨識 `data-[selected=true]:outline-2` 與無 variant 的 `outline-2` 為「有外框」（`drawsFocusOutline` 只認 focus variant，需擴充一條「狀態驅動外框」規則，或讓這兩處不再出現 `outline-none` 即可不觸發 `outline-removed`，Build 擇一）。

### 3.6 公開契約變更

| 項目                                  | 變更                                                                           | 相容性                      |
| ------------------------------------- | ------------------------------------------------------------------------------ | --------------------------- |
| `ThemeTokens`                         | 新增選用 `link?: string`                                                       | 型別相容                    |
| `createTheme()` 回傳值                | `input` 改變；`ring` 可能改變；可能多 `link`（兩模式成對，rev 4）              | 值改變（D1），型別相容      |
| `themeFileToCSS()`、CLI `theme apply` | 輸出隨上一列改變                                                               | 已提交的產物需重跑          |
| `applyTheme()`／`applyDarkTheme()`    | 套用不含 `link` 的 token 時移除 `--link`                                       | 行為新增                    |
| 五個 preset 物件                      | `input` 改變；violet、ocean、forest 兩模式多 `link`（不等於 `primary` 的三處） | 值改變                      |
| CSS：`--color-link`、`text-link` 等   | 新增                                                                           | 新增                        |
| `violet.css`                          | `--input` 改變、`:root` 與 `.dark` 多 `--link`                                 | 值改變                      |
| 元件 DOM                              | 無結構改變；只改 class                                                         | 快照式測試的 class 字串會變 |

## 4. 身分、授權、資源邊界

不適用：純前端元件庫的樣式與主題衍生，無身分、權限、租戶資料。

## 5. 相容性與遷移

1. **已提交的品牌 CSS**（0.24.0 的 `theme apply` 產物）：沒有 `--link`，`--color-link` 退回其 `--primary`，連結色與 0.24.0 相同；`--input`、`--ring` 是舊值，對比維持 0.24.0 的水準（不會更糟）。重跑 `theme apply` 才拿到修正。
2. **consumer 只在 `:root` 覆寫 `--primary`**：`--ring` 是預設主題的赭色（不受影響）、`--link` 未定義 → link 色等於其主色，可能不到 4.5:1。文件建議改用 `createTheme()`，或自行設 `--link`。
3. **consumer 自己用 `text-primary` 畫連結**：不受影響；MIGRATION 建議改用 `text-link`。
4. **`violet.css` 使用者**：`input` 變深、dark 連結變亮（light 的 `--link` 等於其 `primary`，畫出的顏色不變）；其餘仍等於 0.23。
5. **快照式測試**：附錄 A 元件與選單項目的 class 字串改變。
6. **無資料 migration、無 backfill**。

## 6. 失敗語意

| 情況                                                                | 結果                                                                                                                                                                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 瀏覽器不支援 `:focus-visible`                                       | 全部支援的目標瀏覽器都有；不支援時外框不出現（與 0.24.0 的元件庫外框相同的退化）                                                                                                                                    |
| 瀏覽器對 Radix 程式移入的 focus 判定為 focus-visible（坑 7 不成立） | **S0 spike 證實會發生**（Chromium 多數情境、WebKit 一律）。rev 2 改依 `data-highlighted`，不依賴 `:focus-visible`，指標與鍵盤一致出框                                                                               |
| `outline` 畫在 `<tr>` 上不顯示                                      | **S0 spike：不會發生**——Chromium、WebKit 的 `<tr>` 內縮外框四邊都畫出（列在捲動外層內、未超出寬度時）。已知限制：固定欄（`pinned`）的 `sticky` 儲存格自帶底色，蓋住外框靠固定欄的那一邊（Proposal 附錄 A 第 12 列） |
| 捲動容器（`VirtualList`、`Table` 外層）的緊貼外框被裁               | S0 spike：容器本身的外框四邊都畫出；只有 consumer 把它放進 `overflow: hidden` 且無內距的父層才會被裁（與既有 `focusRingTight` 相同）                                                                                |
| consumer 自設 `--ring` 為淺色                                       | 不保證；consumer 的責任，文件寫明                                                                                                                                                                                   |
| `applyTheme(theme, 子容器)`                                         | 子容器的 `--link`／`--ring` 不影響已在 `:root` 解析的 `--color-*`（既有限制，不處理）                                                                                                                               |
| `ensureContrast()` 收到不合法 HSL                                   | `createTheme()` 的 hex 已由 `hexToHsl()` 正規化；函式為內部，不對外承諾                                                                                                                                             |

## 7. 觀測與回退

- 無 runtime 觀測（元件庫）。證據為 CI 的 `style-browser` 量測與閘門 B 的截圖。
- 回退：還原本 change 的 commits；token 與元件 class 都是局部改動，無資料殘留。已發佈後若需回退，發 patch 還原 token 值即可，consumer 重跑 `theme apply`。

## 8. 被否決的方案

| 方案                                                              | 否決理由                                                                                             |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 雙色外框（`ring` 加 `foreground` 一圈）在 CSS 層保證              | 所有主題的 focus 外觀改變；0.24.0 才剛定案。且 box-shadow 在 forced-colors 下消失，仍需 outline 主體 |
| CSS relative color／`contrast-color()` 計算對比                   | 互動訊號坑 15：部分瀏覽器算錯且發版前無法驗證；`contrast-color()` 支援不足                           |
| 調整 violet dark 的 `primary` 並改黑字按鈕                        | 主要按鈕外觀大改（Proposal 坑 1）                                                                    |
| 新增 `control-border` token                                       | 多一個公開 token；`outline` 按鈕等仍低對比；分界難定                                                 |
| 加深選單高亮底色                                                  | 與 hover-signals 改同一個值；中灰實心列觀感重                                                        |
| `Combobox`／`CommandPalette` 區分鍵盤與指標來源                   | 需新增狀態並改 cmdk 指標選取行為（行為改變）                                                         |
| `link` 必填                                                       | consumer 自組 `ThemeTokens` 型別錯誤                                                                 |
| `index.css` 的 `:root` 宣告 `--link`                              | 0.24.0 的品牌 CSS 升版後連結變墨色（Proposal 坑 10）                                                 |
| `link` 只在需要的模式輸出（rev 1–3）                              | CSS 交付時 light 的 `--link` 在 dark 模式生效（Proposal 坑 13，verify round-01 FIX-1）               |
| `themeToCSS()` 在 `.dark` 為缺少的選用 token 寫 `--link: initial` | 改 `themeToCSS()` 輸出形式、與 #17 作法不一致；使用者裁決採成對輸出（rev 4）                         |
| 只修 issue 點名的 #15 元素                                        | 外觀仍不一致；沒有 I-1 的防線                                                                        |

## 9. 測試策略

### 9.1 純運算與原始碼掃描（`unit` project）

- `contrast.test`（新）：`ensureContrast()` 的最小性與原樣回傳（I-5），property 測試以 4096 個三位 hex × light／dark 窮舉（與既有 `create-theme.test.ts` 的取樣方式相同）。
- `create-theme.test.ts`：AC-11、AC-12、AC-24、AC-32 的窮舉 property；AC-13 的四個品牌色；AC-15 以新 fixture（`create-theme-0.25.0.ts`，由實作產生後凍結）取代 0.23.1 快照；AC-16 以 0.23.1 fixture（＝ 0.24.0 輸出）比對「只差三個 key」。`holds for the theme files consumers have committed` 改為比對新快照。
- `presets.test.ts`：AC-23（`input` 對比與值）、AC-27（link 色）、AC-29（`link` 出現位置）、AC-30（`primary` 不變）；`violet is the v0.23.1 default theme, token for token` 改寫為「除 `input`、`link` 外 token for token」。
- `default-sync.test.ts`、`violet-sync.test.ts`：AC-26、AC-34（`:root`／`.dark` 無 `--link`）。
- `apply-theme` 測試（jsdom）：AC-33。
- `link-css-delivery.test.ts`（新，rev 4）：AC-45——`themeFileToCSS()` 4096 個三位 hex 窮舉與五個 preset 的 `themeToCSS()`，以 `:root`→`.dark` 的串接模擬 `<html class="dark">`，比對 `applyTheme()`／`applyDarkTheme()` 寫在元素上的值與 4.5:1；`cli/theme.test.ts` 對 `theme apply` 產物補一例。
- `focus-source.test.ts`／`focus-source-scan.ts`：新增規則 `focusable-without-recipe`（AC-10）與允許清單；例外表 3（AC-21）。
- `cli/theme.test.ts`：快照更新。
- `api-surface.test.ts`、`tailwind-preset.test.ts`：AC-41。
- **突變檢查（Verify 用）**：`ensureContrast()` 把 `<` 改 `<=`／移除迴圈、`applyTokens()` 刪除 `removeProperty`、任一附錄 A 元素移除 focus class、`input` 值改回 0.24.0——各至少有一個測試失敗。

### 9.2 真瀏覽器、真鍵盤（`style-browser` project）

- 新 fixture `focus-catalog.tsx`：渲染附錄 A 全部元件（浮層、月曆、選單開啟；Tree 含選取列；DataTable 含 `onRowClick` 與篩選；`ImageUpload` 單圖與多圖）。
- 新測試 `focus-catalog.style.test.tsx`：AC-04 的 Tab 走訪（十個主題各跑一次、forced-colors 一次）；AC-01、AC-02、AC-03、AC-05、AC-06 逐列以 `readOutline`、`paintedBackground`、截圖四邊中點量測。
- `focus-composite.style.test.tsx` 的 `elements left on the browser default outline` 改寫為「不再有瀏覽器預設外框」。
- `menu-keyboard.style.test.tsx`（新）：AC-17 到 AC-20、AC-37（指標停留時底色同基準）。
- `form-boundary.style.test.tsx`（新）：AC-25。
- `link-color.style.test.tsx`（新）：AC-28、AC-31、AC-34（只覆寫 `--primary` 的 consumer CSS）。rev 4：AC-45 的真實瀏覽器例（注入 `themeFileToCSS()`／`themeToCSS()` 產物、`<html class="dark">`，量 `Button variant="link"` 的 computed `color`）。
- `create-theme-focus.style.test.tsx`（新）：AC-14。
- `interaction-baseline.style.test.tsx`：AC-35、AC-36 的基準改為本 change 開工時的 `main`，排除 `input`、`link` 兩個 token。
- hover-signals 的常駐測試原樣執行（AC-38）。

### 9.3 視覺證據（一次性，不進 CI）

AC-43：沿用互動訊號 `04-verify/evidence/` 的腳本作法（Playwright、1440×900），存於本 change 的 `04-verify/evidence/`。

### 9.4 既有閘門

`lint`、`typecheck`、`format:check`、`size:check`、`changeset:check`、三個 vitest project（AC-44）。

## 10. 風險

見 Proposal 第 6 節。另：`dist/theme.js` 的 size-limit 是 10 kB，`ensureContrast()` 與 `link` 只增加數百位元組，S7 量測。

## 11. 會改的檔案與 token；與其他並行 change 的衝突點

### 11.1 本 change 會改的檔案

| 類別          | 檔案                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 樣式與 token  | `src/styles/index.css`（`:root`／`.dark` 的 `--input`；`@theme` 新增 `--color-link`）、`src/styles/themes/violet.css`、`src/theme/presets.ts`（`ThemeTokens.link?`、五個 `input`、三個 `link`）、`src/tailwind-preset.ts`                                                                                                                                                                                  |
| 主題程式      | `src/theme/contrast.ts`（`ensureContrast`）、`src/theme/create-theme.ts`、`src/theme/apply-theme.ts`                                                                                                                                                                                                                                                                                                       |
| 工具          | `src/utils/focus.ts`（新增常數）、`src/utils/link-text.ts`                                                                                                                                                                                                                                                                                                                                                 |
| 元件          | 附錄 A 的 19 個檔；`dropdown-menu/DropdownMenu.tsx`、`combobox/Combobox.tsx`、`command-palette/CommandPalette.tsx`；`calendar/Calendar.tsx`、`sidebar/Sidebar.tsx`、`steps/Steps.tsx`（`text-link`）                                                                                                                                                                                                       |
| 測試／fixture | `src/theme/__fixtures__/focus-source-scan.ts`、新 `focus-catalog.tsx`、新 `create-theme-0.25.0.ts`；`focus-source.test.ts`、`focus-composite.style.test.tsx`、`presets.test.ts`、`create-theme.test.ts`、`default-sync.test.ts`、`violet-sync.test.ts`、`violet-theme.style.test.tsx`、`interaction-baseline.style.test.tsx`、`cli/theme.test.ts`、`api-surface.test.ts` 與快照、`tailwind-preset.test.ts` |
| 文件          | `DESIGN.md`、`MIGRATION.md`、`.changeset/*.md`；生成的 `llms*.txt`                                                                                                                                                                                                                                                                                                                                         |

Token 改變總表：`input`（十個主題）；新增 `link`（violet dark、ocean light、forest light；rev 4 起這三個 preset 的另一模式寫等於其 `primary` 的 `link`）；`createTheme()` 的 `ring`（條件式）、`input`、`link`（條件式，兩模式成對）。**不改**：`primary`、`primary-foreground`、`secondary`、`accent`、`muted`、`border`、`ring`（preset）、hover 相關。

### 11.2 與 `2026-12-07-hover-signals`（A，先實作）的衝突點

| #   | 位置                                                                                    | 衝突內容                                                                                                                                                       | 處理                                                                                                                                                                                   |
| --- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `src/styles/index.css` `@theme`                                                         | A 可能新增 hover token（#13 的 `secondary`／`outline`／`ghost`）、改 `@container` 區塊（#20）；本 change 新增 `--color-link`、改 `:root`／`.dark` 的 `--input` | 文字衝突可解；本 change 不碰 `@container` 與 `@property`（AC-36）。S0 rebase 後確認                                                                                                    |
| 2   | `src/theme/presets.ts`、`violet.css`、sync 測試                                         | A 若新增 `ThemeTokens` key 或改 `secondary`／`accent`／`muted` 值，會改變本 change #10 的量測基準與 `ensureContrast` 的底色                                    | S0 rebase 後重跑 Proposal 2.1、2.2、2.4 的量測；若 A 改了底色值，`input`／`link` 建議值需重算並回到 Proposal 修訂                                                                      |
| 3   | `src/theme/create-theme.ts`、`create-theme.test.ts`、快照 fixture、`cli/theme.test.ts`  | A 的 #17（`createTheme()` hover 文字對比）很可能改 `createTheme()` 的輸出，也要修訂松煙 AC-19                                                                  | 兩個 change 對 AC-19 的修訂措辭要一致：「0.25.0 起以新快照鎖定」。新快照 fixture 由**本 change**（後實作）在 S6 產生一次，涵蓋兩者的改變；A 若先產生，本 change 重產並在 03-build 記錄 |
| 4   | `src/theme/contrast.ts`                                                                 | A 可能改 `HOVER_MIX`／`hoverLuminance()`／`primaryHoverLightens()`；本 change 新增 `ensureContrast()`                                                          | 只新增函式，不改既有函式                                                                                                                                                               |
| 5   | `DropdownMenu.tsx`、`Combobox.tsx`、`CommandPalette.tsx` 的項目 class                   | A 的 #13 若改選單 hover 底色（`focus:bg-secondary`、`hover:bg-secondary`）；本 change 在同一個 class 字串加外框                                                | 本 change 不改底色（AC-37 以 A 合入後為基準）；rebase 時保留 A 的底色 class                                                                                                            |
| 6   | `Button.tsx`、`CopyButton.tsx` 的 `outline` variant                                     | A 重新設計 `outline` hover；本 change 讓 `border-input` 變深                                                                                                   | 本 change 不改這兩個檔的 class；AC-38 重跑 A 的驗收測試確認 hover 仍成立                                                                                                               |
| 7   | `presets.test.ts`                                                                       | 兩邊都加 guard                                                                                                                                                 | 文字衝突可解                                                                                                                                                                           |
| 8   | `DESIGN.md` Interaction signals／Theming、`MIGRATION.md` `v0.24.x → v0.25.0`、changeset | 兩邊都寫                                                                                                                                                       | 各寫自己的小節；同一個 `v0.24.x → v0.25.0` 標題                                                                                                                                        |
| 9   | `src/utils/link-text.ts`                                                                | A 若改 `link` hover（底線加粗）                                                                                                                                | 本 change 只把 `text-primary` 改 `text-link`                                                                                                                                           |

### 11.2.1 回應 hover-signals 交件時提出的協調點

| A 的協調點                                                                                                                                                      | 本 change 的回應                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A 新增 `--color-secondary-hover`（`secondary` 往 `foreground` 混 10%），選單等其他 `hover:bg-secondary` 留給本 change；#10 若採「往前景混」可否共用             | **#10 不採「往前景混」**：往前景混 10% 的底色對 `card` 仍遠低於 3:1（`secondary` 本身只有 1.08 到 1.28:1），解決不了 #10；本 change 以 `ring` 外框作為鍵盤訊號（D6）。選單的**底色**（鍵盤高亮與指標 hover 共用）本 change 維持不動（AC-37）。是否讓選單底色也改用 `--color-secondary-hover` 以求與按鈕一致，是純觀感選擇、與 #10 的合規無關，列為 Proposal 待問 Q7（建議：不在本 change 改，維持 AC-37，另案或併入 A 的後續）。若裁決要改，只動 `DropdownMenu`／`Combobox`／`CommandPalette` 的底色 class，AC-37 改寫為「等於 `--color-secondary-hover`」                                                                                                                                                                                                                                                                                                                                                                                  |
| 本 change 是否改 `--secondary`／`--foreground`／`--background`／`--card`                                                                                        | **都不改**（AC-36）。本 change 改動的 token 只有：`input`（十個主題，值見 3.4）、新增選用 `link`（violet dark `250 100% 76%`、ocean light `210 100% 43%`、forest light `152 60% 31%`）、`createTheme()` 的 `ring`（條件式）、`input`（隨 violet）、`link`（條件式）。A 的 AC-20／AC-21 以 `secondary`、`foreground`、`background`、`card` 計算者不需重算                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 若 #16 改 preset 的 `primary`，`interaction-baseline.json` 對應列需列為刻意差異                                                                                 | **#16 不改任何 preset 的 `primary`**（D10、AC-30）。但 `src/theme/__fixtures__/interaction-baseline.json` 記錄的 computed `border` 與 `color` 仍會在兩類列出現差異：(1) 以 `border-input` 畫邊的元素（`outline` 按鈕、輸入類、`SegmentedControl` 等）的 `border` 改為新 `input`；(2) 改用 `text-link` 的元素在 violet dark、ocean light、forest light 的 `color`。這些列在 `interaction-baseline.style.test.tsx` 中**列為刻意差異（逐列白名單，寫明本 change 與 token 名稱）**，**不重產 fixture**。preset 防線（`presets.test.ts`）與 gradient 測試在 S5、S6、S7 重跑                                                                                                                                                                                                                                                                                                                                                                      |
| #11 加深 `--input` 會影響 `outline` variant 的邊框                                                                                                              | 是（Proposal 坑 12、2.6 節）。本 change 不改 `Button.tsx`／`CopyButton.tsx`；`outline` 按鈕的邊線隨 token 變深。A 的 `outline` hover 條件若以邊框色計算，請以 3.4 的新值重算；本 change 的 AC-38 在 S7 重跑 A 的驗收測試                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| A 也動 `ThemeTokens`／`createTheme`／`apply-theme`／`api-report.txt`（新增選用 key `primary-hover-mix`）、`index.css` `@theme`、`Button.tsx`、DESIGN／MIGRATION | (a) `ThemeTokens`：兩邊各加一個選用 key（A 的 `primary-hover-mix`、本 change 的 `link`），rebase 時合併。(b) `apply-theme.ts`：A 的選用 key 也有 Proposal 坑 9 的殘留問題；本 change 的「缺席時 `removeProperty`」改為對一個**選用 key 清單**（`['primary-hover-mix', 'link']`，以 A 合入後的實際 key 為準）一般化，AC-33 的測試同時涵蓋兩者；若 A 已實作同樣機制，本 change 只把 `link` 加入清單。(c) `createTheme()` 輸出：A 若輸出 `primary-hover-mix`，`link` 放在 `ring` 之後、A 的 key 位置以 A 為準；新快照 fixture 由本 change 在 S6 產生一次（11.2 第 3 列）。(d) `api-report.txt`（`src/api-surface.test.ts` 的 `toMatchFileSnapshot`）：兩邊都改 `ThemeTokens`；本 change 在 rebase 後重產並逐行確認只多 `link?`。(e) `Button.tsx`：本 change 不改。(f) `index.css` `@theme`：A 新增 `--color-secondary-hover`，本 change 新增 `--color-link`，相鄰行衝突可解。(g) DESIGN Interaction signals、MIGRATION 0.25 段：各寫自己的小節 |

### 11.3 與 `2026-12-07-a11y-semantics`（C）

- `src/utils/focus.ts`：C 在檔尾新增一個內部常數；本 change 也新增常數。都只新增，不改既有常數；合併時注意相鄰行。
- C 改 `aria-*` 屬性的檔案與本 change 的 class 改動重疊：`ImageUpload.tsx`（本 change：附錄 A 第 29 到 33 列、遮罩 opacity）、`AdminLayout.tsx`（第 47 列；C 另處理 #12）、`DatePicker.tsx`、`DateRangePicker.tsx`（第 14 到 27 列）、`Combobox.tsx`（作用中選項外框）、`TagInput.tsx`、`ColorPicker.tsx`（本 change 不改這兩個，只受 AC-35 保護）。屬性與 class 不同位置，文字衝突可解。
- `FileUpload.tsx`：drop zone 與隱藏輸入歸 C（其 D12）；本 change 只改檔案移除鈕（第 28 列）。C 的 drop zone 外框應使用 `focus.ts` 既有常數，以符合本 change 的 AC-04、AC-10（掃描允許清單不列 drop zone）。合併順序：C 先合入則本 change 的掃描允許清單移除 #19 項目。
- `ImageUpload` 的隱藏輸入：Proposal Q4，建議歸 C。

### 11.4 與 `2026-12-07-legacy-preset-radius`（D）

- `src/tailwind-preset.ts`：D 改 `borderRadius`，本 change 加 `colors.link`。不同區塊。
