# 01 Design：無障礙語意三修

revision: 2
based_on_proposal_revision: 2

rev 2（2026-12-07）：依 Proposal rev 2 更新第 8 節 AC-36 列（`label-title-only` 誤判除外、名稱常駐測試）；`Checkbox`／`Radio`／`Toggle` 的方框／圓圈／軌道維持 0.24.0 的 `<label for>`，input 不加 `aria-labelledby`。

本檔依 Proposal 的建議選項（D1-A、D2-B、D3、D4、D5、D7、D8、D9 到 D12）撰寫。閘門 A 若改選，回到對應小節修訂。

## 1. 現行架構

```text
AdminLayout（classic）
  └ Sidebar（Provider：collapsed）
      └ SidebarGroup
          ├ 無 renderLink：SidebarItem → <button aria-current>
          └ 有 renderLink：<div> renderLink({ className:'block', children: <SidebarItem/> }) → <a><button/></a>   ← #12

AdminLayout（rail）
  └ 有 renderLink 且 group.path：<div> renderLink({ className: itemClassName, children: itemContent }) → <a>（無巢狀）

表單元件：<control …error class… {...props}/> + {errorMessage && <p class="text-destructive">}   ← 無 aria-invalid、無 id（#14）
FormField（Provider：id、errorMessage）→ FormLabel htmlFor=id；FormControl cloneElement(first, { id })；FormMessage <p>

FileUpload：<input type=file sr-only {...props} ref/>（Tab 停點）＋ <div role=button tabIndex=0>（瀏覽器預設外框）   ← #19
```

## 2. 不變量

- **I-1**（#12）側欄內沒有互動元素巢狀在另一個互動元素裡，對任何導覽設定成立（AC-01，property test）。
- **I-2**（#12）`renderLink` 路徑的項目與 `SidebarItem` 在同一 `active`／收合狀態下的 class token 集合相同（兩者由同一個內部函式產生）；樣式只有一個來源（AC-03）。
- **I-3**（#12）側欄裡至多一個元素帶 `aria-current="page"`，且就是作用中項目的可聚焦元素（AC-08）；consumer 已設的 `aria-current` 永不被覆寫（AC-09）。
- **I-4**（#14）`aria-describedby` 是**合併**：最終 token 清單＝consumer 給的 token（保序）＋ FormMessage id ＋ 元件自身錯誤訊息 id，去重、去空白；清單為空時不輸出屬性（AC-21、AC-25、AC-32、AC-33）。
- **I-5**（#14）`aria-invalid` 只有兩種狀態：`"true"` 或不存在；consumer 明確給值時以 consumer 為準（AC-20、AC-24、AC-33）。
- **I-6**（#14）每個 `aria-describedby` token 都指向文件中實際存在的元素——元件自己的錯誤訊息 id 只在訊息元素渲染時加入（AC-21）。`FormMessage` 的例外見 R4。
- **I-7**（#14）錯誤訊息 id 由 `useId()` 產生，同頁唯一、SSR 與 hydration 一致（AC-22）。
- **I-8**（#14）加入 a11y 屬性不改任何 `className` 與 DOM 結構（AC-35）。
- **I-9**（#19）`FileUpload` 對鍵盤只有一個控制項（drop zone）；任何讓隱藏 input 取得焦點的方式都使 drop zone 顯示外框（AC-40、AC-43）。
- **I-10**（#19）focus 外框遵守 `src/utils/focus.ts` 的作法：只有 `outline`，不用 `ring-*` box-shadow、不寫 `outline-none`、不加 `transition-all`（AC-42、AC-48）。

## 3. 契約

### 3.1 #12 AdminLayout classic `renderLink`

**樣式單一來源。** 把 `SidebarItem` 的 class 組合與內容排版抽到 sidebar 目錄內的**內部模組**（例如 `src/components/sidebar/sidebar-item-parts.tsx`，不由 `sidebar/index.ts` 匯出，因此不進公開 API）：

- `sidebarItemClassName({ active, disabled, collapsed, className })`：回傳現行 `SidebarItem` 的 class 字串（順序與內容與 0.24.0 相同）。
- `SidebarItemContent({ icon, collapsed, children })`：圖示＋文字；收合時文字包在 `sr-only` 的 `<span>`，不移除（D4）。展開時與現行完全相同（`<span className="truncate">`）。

`SidebarItem` 改用這兩者，`<button>`／`<a>` 兩個分支外觀與屬性不變；唯一可見於 DOM 的差異是收合時多一個 `sr-only` 文字節點（AC-06）。

**呼叫 `renderLink` 的位置。** `AdminLayout.tsx` 新增未匯出的內部元件（例如 `SidebarRenderedLink`），在 `SidebarGroup` 之內渲染，所以能用 `useSidebar()` 拿 `collapsed`：

```text
classic 項目分派（每個 item）：
  item.external            → SidebarItem 按鈕 + window.open（不變，AC-11）
  !renderLink              → SidebarItem 按鈕 + onNavigate（不變，AC-12）
  renderLink && disabled   → SidebarItem 按鈕，disabled，無 onClick（D3，AC-10）
  renderLink               → SidebarRenderedLink：
        element = renderLink({
          href: resolvePath(item.path),
          active,
          className: sidebarItemClassName({ active, collapsed }),
          children: <SidebarItemContent icon collapsed><NavItemContent item/></SidebarItemContent>,
        })
        return withAriaCurrent(element, active)
```

外層 `<div key>` 保留（`SidebarGroup` 的 `space-y-1` 依賴每項一個區塊子元素）。

**`withAriaCurrent(element, active)`（內部函式，classic 與 rail 共用，D2-B）：**

- `active` 為 false → 原樣回傳。
- `isValidElement(element)` 為 false，或 `element.type === Fragment` → 原樣回傳（AC-09）。
- `'aria-current' in element.props` 且值不是 `undefined` → 原樣回傳（consumer 優先，AC-09）。
- 否則 `cloneElement(element, { 'aria-current': 'page' })`。

rail 分支的 `renderLink(...)` 也包上 `withAriaCurrent`；rail 原本傳出的 `className`、`children` 不變。

**`renderLink` 參數型別不變**（`{ href, children, className?, active? }`），`api-report.txt` 不變。傳出去的 `className` 內容由 `'block'` 變成完整項目 class——這是行為改變，列入 changeset（AC-63）。

### 3.2 #14 錯誤語意

**內部 helper**（新檔 `src/utils/field-a11y.ts`，不從 `src/index.ts` 匯出，與 `focus.ts` 同類）：

- `mergeDescribedBy(...parts: (string | undefined | false)[]): string | undefined`：以空白切開每個 part，保序去重，空清單回傳 `undefined`（I-4）。
- `invalidAttr(error: unknown, consumer?: AriaAttributes['aria-invalid'])`：consumer 有值（`!== undefined`）回傳 consumer 的值；否則 `error` truthy 回傳 `true`（React 輸出 `"true"`），falsy 回傳 `undefined`（I-5）。

每個元件：`const errorId = useId()`（若已有 `useId` 就由它衍生，例如 `${baseId}-error`）；錯誤訊息 `<p>` 加 `id={errorId}`；值控制項加 `aria-invalid`；被描述控制項加 `aria-describedby={mergeDescribedBy(props['aria-describedby'], errorMessage ? errorId : undefined)}`。consumer 的 `aria-invalid`／`aria-describedby` 從 rest props 取出後，由元件計算的結果放在 spread **之後**（避免 spread 覆蓋合併結果）。

**表 T：元件對照**

| 元件                         | 值控制項（`aria-invalid`）                                    | 被描述控制項（`aria-describedby`） | consumer HTML 屬性落點 | FormControl 注入可達 |
| ---------------------------- | ------------------------------------------------------------- | ---------------------------------- | ---------------------- | -------------------- |
| `Input`                      | `<input>`                                                     | 同左                               | `<input>`              | 是                   |
| `PasswordInput`              | 經 `Input`                                                    | 經 `Input`                         | `<input>`              | 是                   |
| `Textarea`                   | `<textarea>`                                                  | 同左                               | `<textarea>`           | 是                   |
| `Select`                     | `<select>`                                                    | 同左                               | `<select>`             | 是                   |
| `Checkbox`                   | 原生 checkbox                                                 | 同左                               | 原生 input             | 是                   |
| `CheckboxCard`               | 原生 checkbox                                                 | 同左                               | 原生 input             | 是                   |
| `Radio`                      | 原生 radio                                                    | 同左                               | 原生 input             | 是                   |
| `RadioGroup`                 | `role="radiogroup"` 元素＋每個 radio（經 `Radio` 的 `error`） | `radiogroup` 元素                  | 無 rest props          | 否                   |
| `Toggle`／`Switch`           | `role="switch"` 原生 input                                    | 同左                               | 原生 input             | 是                   |
| `NumberInput`                | `role="spinbutton"` input                                     | 同左                               | input                  | 是                   |
| `PinInput`                   | 每一格 input                                                  | —（沒有 `errorMessage`）           | 外層 div               | 否                   |
| `TagInput`                   | 內層文字 input                                                | 同左                               | 內層 input             | 是                   |
| `Combobox`                   | `role="combobox"` trigger                                     | 同左                               | 無 rest props          | 否                   |
| `ColorPicker`                | 色碼文字 input                                                | 色碼 input 與色票按鈕              | 無 rest props          | 否                   |
| `DatePicker`                 | 日期 input                                                    | 同左                               | input                  | 是                   |
| `DateRangePicker` `input`    | 起、迄兩個 input                                              | 同左                               | 外層 div               | 否                   |
| `DateRangePicker` `calendar` | trigger 按鈕                                                  | 同左                               | 外層 div               | 否                   |
| `SheetSelect`                | trigger 按鈕                                                  | 同左                               | trigger 按鈕           | 是                   |
| `ImageUpload`                | 目前可見的選圖按鈕（上傳／取代／新增）                        | 同左                               | 無 rest props          | 否                   |

隱藏的原生 input（`ColorPicker` 的 color input、`ImageUpload` 的 file input）不帶 `aria-invalid`：它們 `aria-hidden` 且不在 Tab 順序。

**FormField 路徑（D7）：**

- `FormMessage`：元素 `id` 為 `props.id ?? \`${field.id}-message\``（在 `FormField`內時）；不在`FormField` 內時不加 id。
- `FormControl`：在現有注入 `id` 的同一個 `cloneElement` 裡，若 context 的 `errorMessage` 為非空字串，另外注入：
  - `aria-invalid`：子元素 props 已有 `aria-invalid`（`!== undefined`）則不注入；否則 `true`。
  - `aria-describedby`：`mergeDescribedBy(child.props['aria-describedby'], \`${id}-message\`)`。
- 被注入的元件把這兩個 props 當成 consumer 屬性處理（I-4、I-5），所以元件自己的錯誤訊息 id 會接在 `FormMessage` id 之後（AC-32）。
- 不新增 context 欄位（message id 由 `id` 推導），`useFormFieldContext` 的回傳型別不變。

### 3.3 #19 FileUpload

```text
<div space-y-4>
  <input type=file class="peer sr-only" tabIndex={-1} aria-hidden="true" {...props} ref/>
  <div role=button tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined}
       class="… focusRing focusRingPeerFocus …">
```

- 隱藏 input 加 `peer`，`tabIndex={-1}`、`aria-hidden="true"` 寫在 `{...props}` **之前**（consumer 若刻意傳 `tabIndex` 仍可覆寫，與其他屬性一致）。
- drop zone 用 `focusRing`（外推，鍵盤聚焦，AC-42），另加一個新的內部常數（`src/utils/focus.ts` 末尾追加，例如 `focusRingPeerFocus = 'peer-focus:outline-ring peer-focus:outline-2 peer-focus:outline-offset-2'`）：前一個兄弟（隱藏 input）只要有焦點就畫同一外框（AC-43）。用 `:focus` 而非 `:focus-visible`，因為 input 不會被滑鼠直接聚焦（drop zone 的點擊只呼叫 `input.click()`，不移動焦點），能聚焦它的只有程式與表單驗證，而這兩者在滑鼠操作後不一定符合 `:focus-visible`。
- `disabled`：drop zone `tabIndex={-1}`、`aria-disabled="true"`（AC-44）；既有的 `pointer-events-none` 不變。
- `FileUploadButton`、`ImageUpload` 的隱藏 input：加 `tabIndex={-1}`、`aria-hidden="true"`（AC-46、AC-47）。`ImageUpload` 不加 peer 外框（R5）。
- 移除鈕的 focus 樣式**不在本 change**（歸 B）。

## 4. Failure semantics

- `renderLink` 丟例外：與現行相同（React 錯誤邊界處理），不吞掉。
- `renderLink` 回傳非元素：原樣渲染（I-3 對該項目不成立，屬 consumer 責任，文件寫明）。
- 元件拿不到 `errorMessage`（空字串）：不輸出 describedby token（I-6）。
- `FormMessage` 未渲染：`FormControl` 的 token 指向不存在的 id——AT 忽略，不念錯內容（Proposal R4），文件要求渲染 `FormMessage`。

## 5. Schema／migration／相容性

- 無資料、無 token、無匯出變更。`api-report.txt` 預期逐字不變（AC-62）。
- DOM 行為改變（consumer 可見）：classic `renderLink` 項目由 `a > button` 變 `a`、`className` 內容；收合 `SidebarItem` 多 `sr-only` 文字；`AdminLayout` 會在 `renderLink` 回傳的元素加 `aria-current`；三個上傳元件少一個 Tab 停點；表單元件多 `aria-*` 與錯誤訊息 id。全部列入 changeset（AC-63）與 `MIGRATION.md` 0.25.0 一節。
- Rollback：revert 對應 slice 的 commit 即可，無資料殘留。

## 6. 授權邊界

不適用（純 UI 元件，無身分、租戶或資源存取）。

## 7. 被否決方案

- `SidebarItem` 加 `asChild`（D1-B）：新公開 API，需 Slot 與 ref 合併；consumer 仍要改程式。
- 擴充 `renderLink` 參數（D1-C）：consumer 不改程式拿不到好處，且違反「所有導覽元件同一 `renderLink` 形狀」。
- 只改文件要 consumer 設 `aria-current`（D2-A）：本機 5 個 classic call site 會退步。
- 表單元件直接讀 `FormField` context：每個元件都要 import `Form` 模組，per-component ESM split 之後會把 `Form` 拉進每個輸入元件的 chunk；且 `useFormFieldContext` 在 `FormField` 外會丟例外，需另做不丟例外的內部 accessor。`FormControl` 的 `cloneElement` 已是現有機制，沿用。
- 隱藏 input 聚焦時把焦點轉給 drop zone（`onFocus` → `dropzone.focus()`）：程式移焦後 `:focus-visible` 不一定成立，外框照樣可能不出現；且原生驗證的提示框錨點會錯位。
- `aria-errormessage`：AT 支援仍不一致，issue 要求 `aria-describedby`。

## 8. 測試策略

| 不變量／AC                      | 測試                                                                                                                                                                                                                    | project                    |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| I-1／AC-01                      | fast-check 產生導覽設定（1 到 4 群組、0 到 6 項、各旗標隨機、收合隨機），渲染 classic＋`renderLink`，斷言 `aside` 內每個互動元素的祖先沒有互動元素；`numRuns` ≥ 100                                                     | `unit`                     |
| AC-02、AC-05、AC-08 到 AC-11    | 例舉測試：`renderLink` 呼叫次數與參數（`vi.fn`）、`getAllByRole('link')`／`queryByRole('button')`、`toHaveAccessibleName`、`aria-current` 計數、Fragment／字串回傳不出警告（spy `console.error`）、停用與 external 項目 | `unit`                     |
| I-2／AC-03                      | 同一 `active`／收合狀態下並排渲染 `SidebarItem` 與 `renderLink` 項目，比較 class token 集合                                                                                                                             | `unit`                     |
| AC-04                           | `current-marker.style.test.tsx` 加 classic＋`renderLink` 的行首標記案例；`focus-composite.style.test.tsx`（或同類）加 classic＋`renderLink` 連結的 focus 外框案例（`tabTo` ＋ `expectFocusFrame`，offset 0）            | `style-browser`            |
| AC-07、AC-40、AC-46、AC-47      | 新增 `*.keyboard.test.tsx`：以 `userEvent.tab()` 記錄 `document.activeElement` 序列，比較停點數與元素（jsdom 與 Chromium 各跑一次）                                                                                     | `unit`＋`keyboard-browser` |
| I-5、I-6、AC-20、AC-21          | 以表 T 為資料的參數化測試；每個元件用 fast-check 產生 `error`／`errorMessage`／`disabled`／`size`／consumer `aria-*` 組合，斷言 `aria-invalid` 存在與否、describedby 每個 token 都 `document.getElementById` 得到       | `unit`                     |
| AC-22                           | 同頁兩個實例，比較 id                                                                                                                                                                                                   | `unit`                     |
| AC-23                           | 每個有 `errorMessage` 的元件一條 `toHaveAccessibleDescription`                                                                                                                                                          | `unit`                     |
| I-4／AC-24、AC-25、AC-32、AC-33 | 例舉測試：consumer 值優先、token 順序與去重                                                                                                                                                                             | `unit`                     |
| AC-30、AC-31、AC-34             | `Form.test.tsx`：原生 input、`Input`、`Checkbox`、`Select`、`SheetSelect` 在 `FormField` 中，有／無 `errorMessage`                                                                                                      | `unit`                     |
| I-8／AC-35                      | 每個元件錯誤／非錯誤狀態的 `className` 與 0.24.0 基準比對：實作者在 `1b6b106` 擷取一次基準（寫進測試常數），之後比對                                                                                                    | `unit`                     |
| AC-36                           | 補錯誤狀態 story，跑 Storybook axe（error-based）；`Checkbox`／`Radio`／`Toggle` 錯誤 story 只關 `label-title-only`（已證實誤判，註解附證據路徑），名稱改由元件 `*.test.tsx` 的常駐測試保護（`unit`）                   | `storybook`                |
| I-9、I-10／AC-42、AC-43         | `focus-composite.style.test.tsx` 加 drop zone：鍵盤 `tabTo` 外框（offset 2，五 preset light／dark 對比、`forced-colors`）、滑鼠點擊不出框、`ref.current.focus()` 後 drop zone 外框存在、blur 後消失                     | `style-browser`            |
| AC-44、AC-45                    | `FileUpload.test.tsx`：`tabindex`、`aria-disabled`、Enter／Space 觸發 `input.click`（spy）、既有上傳與驗證測試不改即通過                                                                                                | `unit`                     |
| AC-48                           | 既有 `focus-source.test.ts`                                                                                                                                                                                             | `unit`                     |
| AC-62                           | 既有 `api-surface.test.ts`                                                                                                                                                                                              | `unit`                     |

**突變建議（給 Verify）**：拿掉 `withAriaCurrent` 的「consumer 已設則跳過」判斷；把 `mergeDescribedBy` 改成只回傳錯誤 id；把 drop zone 的 peer 外框刪掉；把隱藏 input 的 `tabIndex={-1}` 刪掉；把 classic 分支改回包 `SidebarItem`。每個都應至少讓一條測試失敗。

## 9. 風險

見 Proposal 第 6 節 R1 到 R7。設計層額外一點：`sr-only` 文字讓收合的 `SidebarItem` 多了文字節點，consumer 若以 `textContent` 判斷收合狀態的測試會變（AC-12 要求 Build 列出既有斷言是否受影響）。
