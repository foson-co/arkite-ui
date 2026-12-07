# 00 Proposal：無障礙語意三修（#12、#14、#19）

revision: 2

來源：公開 issue foson-co/arkite-ui#12、#14、#19（都是 interaction-signals change 盤點時記下、Wilson 授權開的既有問題，見 `changes/2026-12-04-interaction-signals/00-proposal.md` 第 7 節「建議另開的 issue」第 4、6 項，#19 為後續新增）。base：main `1b6b106`（0.24.0）。

## 1. 需求理解

### 1.1 使用情境

- **#12**：Consumer 用 React Router／Next.js 時會把 `renderLink` 傳給 `AdminLayout`，讓側欄項目變成真的 `<a>`（可以中鍵開新分頁、預取）。現在 classic 版面（預設）的每個項目是「consumer 的 `<a>` 裡包一個 `SidebarItem` `<button>`」。鍵盤使用者每個項目要按兩次 Tab（先到連結、再到按鈕），螢幕閱讀器把同一項念成「連結」再念「按鈕」，HTML 規格也不允許互動內容放進 `<a>`。
- **#14**：表單送出後，欄位顯示紅框與錯誤訊息，但螢幕閱讀器使用者 Tab 到欄位時只聽到標籤，聽不到「無效」也聽不到錯誤訊息，只能靠猜或回頭逐字瀏覽。`src/stories/docs/Accessibility.mdx` 的人工檢查第 1 項（「Tab 到有錯誤的欄位，標籤、必填與錯誤訊息都要被念出」）以目前實作必定不通過。
- **#19**：`FileUpload` 的隱藏 `<input type="file">` 在 Tab 順序裡。鍵盤使用者 Tab 到它時畫面上什麼都沒有變，不知道焦點在哪；下一次 Tab 才到 drop zone，等於同一個控制項有兩個 Tab 停點，其中一個看不見。

### 1.2 為什麼有價值

`@arkite-ui/core` 是所有 Ark 前端共用的元件庫，付費客戶的後台（ark-crm 三個後台、ark-museum、ark-finance、starter 範本）直接用這些元件。三個問題都落在每天都會碰到的地方：每一頁的側欄、每一張表單、每一個上傳欄位。修在元件庫等於一次修好所有 consumer；而且這三項都是 WCAG 2.1 AA 的缺口（4.1.2 Name, Role, Value、3.3.1 Error Identification、2.4.7 Focus Visible／2.4.3 Focus Order），對有無障礙採購要求的客戶是硬性項目。

### 1.3 期望結果

- 側欄每個項目只有一個可聚焦元素；使用 `renderLink` 時它就是 consumer 的連結，外觀、目前位置標記與 focus 外框與沒用 `renderLink` 時相同。
- 每個有 `error` 的表單元件在錯誤時輸出 `aria-invalid="true"`，錯誤訊息透過 `aria-describedby` 成為欄位的 accessible description；`FormField` 組合路徑同樣成立。
- `FileUpload` 只有 drop zone 一個 Tab 停點，聚焦時有標準 2px 外框；隱藏 input 被程式聚焦時，外框畫在 drop zone 上。

## 2. 現況與落差

### 2.1 #12 AdminLayout `renderLink`

| 現況                                                                                                                                                                     | 證據                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| classic 版面有 `renderLink` 且項目不是 `external` 時，呼叫 `renderLink({ href, active, className: 'block', children: <SidebarItem …/> })`，`SidebarItem` 渲染 `<button>` | `src/components/admin-layout/AdminLayout.tsx`，`AdminLayout` 的 classic 分支（`renderLink && !item.external`） |
| rail 版面早就做對了：`renderLink` 收到項目的完整 class 與內容，沒有內層按鈕                                                                                              | 同檔 rail 分支（`renderLink && group.path`）                                                                   |
| `SidebarItem` 的 class 組合寫在元件內，依賴 `useSidebar()` 的 `collapsed`                                                                                                | `src/components/sidebar/Sidebar.tsx`，`SidebarItem` 的 `itemClassName`                                         |
| `SidebarItem` 在 `active` 時輸出 `aria-current="page"`；文件因此要求 classic `renderLink` 的 consumer **不要**再設，rail 與 `NavbarLink` 則要 consumer 自己設            | `DESIGN.md`「You are here」的 `aria-current` 一點；`MIGRATION.md` v0.24.0 一節；interaction-signals Q10        |
| 現有測試只覆蓋 rail 的 `renderLink`，classic 的 `renderLink` 沒有任何測試                                                                                                | `src/components/admin-layout/AdminLayout.test.tsx`                                                             |

**本機 consumer 盤點**（`/Users/wilson/workspace/work` 下各 repo 的主分支 checkout，grep `renderLink`）：

| Repo                 | 檔案                                                    | 版面    | 傳 `className` | 在連結上設 `aria-current`                                                           |
| -------------------- | ------------------------------------------------------- | ------- | -------------- | ----------------------------------------------------------------------------------- |
| ark-crm              | `apps/platform-admin/src/layouts/PlatformLayout.tsx`    | classic | 是             | 否                                                                                  |
| ark-crm              | `apps/platform-admin/src/layouts/CompanyViewLayout.tsx` | classic | 是             | 否                                                                                  |
| ark-crm              | `apps/company-admin/src/layouts/CompanyLayout.tsx`      | classic | 是             | 否                                                                                  |
| ark-museum           | `apps/web/src/components/AppShell.tsx`                  | classic | 是             | 否（另在手機 Drawer 裡刻意改用 `SidebarItem` 按鈕，註解寫明是為了避開這個巢狀問題） |
| arkite-admin-starter | `app/shell.tsx`                                         | classic | 是             | 否                                                                                  |
| ark-finance          | `frontend/src/layouts/AppLayout.tsx`                    | rail    | 是             | 否                                                                                  |

### 2.2 #14 錯誤狀態

- `src/components/` 裡 `aria-invalid`、`aria-errormessage` 出現 0 次；`aria-describedby` 只出現在 Modal／Drawer 的說明文字。
- 有 `error` prop 的公開元件（依 `api-report.txt`）：`Input`、`PasswordInput`（包 `Input`）、`Textarea`、`Select`、`Checkbox`、`CheckboxCard`、`Radio`、`RadioGroup`、`Toggle`（`Switch` 是它的別名）、`NumberInput`、`PinInput`（沒有 `errorMessage`）、`TagInput`、`Combobox`、`ColorPicker`、`DatePicker`、`DateRangePicker`（`input`、`calendar` 兩種 variant）、`SheetSelect`、`ImageUpload`（`error` 可為 boolean 或已棄用的字串）。另有 `FormField`／`FormMessage` 的 `errorMessage`（字串）。`SearchInput`、`FileUpload` 沒有 `error`。
- 錯誤訊息都是 `<p className="text-destructive …">`，沒有 id。
- `FormField` 只提供 `id` 與 `errorMessage` 的 context；`FormControl` 用 `cloneElement` 把 `id` 注入第一個子元素；`FormMessage` 沒有 id（`src/components/form/Form.tsx`）。
- 專案 recipe 與 story 的主流寫法是 `FormField errorMessage` ＋ `FormMessage` ＋ 控制項自己的 `error`（`src/stories/recipes/FormPage.demo.tsx`、`src/stories/form/Form.stories.tsx`）；`Form.stories.tsx` 的「agree」勾選框只在 `FormField` 設 `errorMessage`，`Checkbox` 本身沒有 `error`。

### 2.3 #19 FileUpload

- `FileUpload` 的隱藏 input 是 `className="sr-only"`，沒有 `tabIndex`，所以在 Tab 順序裡；`{...props}` 與 forwarded `ref` 都落在這個 input（`src/components/file-upload/FileUpload.tsx`）。
- drop zone 是 `div role="button" tabIndex={0}`，**沒有套用元件庫的 focus 作法**（檔案有 import `focusRing`，只用在 `FileUploadButton`），聚焦時是瀏覽器預設外框；`disabled` 時只加 `pointer-events-none`，仍可 Tab 到。
- 同一缺陷也在 `FileUploadButton`（同檔，隱藏 input 沒有 `tabIndex`）與 `ImageUpload`（`ImageUpload.tsx` 的 `hiddenInput`）。
- 前例：`FileTrigger` 與 `ColorPicker` 的隱藏原生 input 已經是 `tabIndex={-1}` ＋ `aria-hidden="true"`（`FileTrigger.tsx`、`ColorPicker.tsx`）。

### 2.4 naive 假設會踩的坑

1. **「把 `SidebarItem` 的 class 字串傳給 `renderLink` 就好」**：class 依賴收合狀態，而收合狀態在 `Sidebar` 的 context 裡；`AdminLayout` 本身在 `Sidebar` 之外渲染，拿不到。必須在 `Sidebar` 內多一層內部元件呼叫 `renderLink`（Design 3.1）。
2. **「照現行文件，classic 改成由 consumer 設 `aria-current`」**：2.1 的盤點顯示 5 個 classic call site 沒有一個設，因為文件叫他們不要設。只改文件，升版後這些後台的目前頁面會**失去** `aria-current`，是無障礙退步。見 D2。
3. **`disabled` 項目在 `renderLink` 路徑現在其實可以導覽**：內層按鈕是 `pointer-events-none`，點擊會穿透到外層連結；連結本身可 Tab、可按 Enter。拿掉按鈕後若照樣把 disabled 項目交給 `renderLink`，就變成一個看起來停用、實際可點的連結。見 D3。
4. **收合狀態的項目沒有 accessible name**：`SidebarItem` 收合時把文字整個拿掉（`{!collapsed && …}`），只剩圖示。現在的按鈕已經如此；改成連結後會變成沒有名稱的連結。見 D4。
5. **`error` 與 `errorMessage` 互相獨立**：元件可以只有其中一個；`FormField` 只有 `errorMessage`，沒有 boolean。`aria-invalid` 的觸發條件必須分層定義（D5）。
6. **consumer 的 HTML 屬性在多數元件是最後 spread**：把 `aria-describedby` 寫在 spread 之前，consumer 自己的值會把錯誤訊息 id 蓋掉；寫在之後又會蓋掉 consumer 的值。必須合併（I-4）。
7. **`FormControl` 的 `cloneElement` 只到得了會把 HTML 屬性轉給控制項的元件**：`Combobox`、`ColorPicker`、`RadioGroup`、`ImageUpload` 沒有 rest props（注入的屬性被丟掉）；`PinInput`、`DateRangePicker` 的 rest props 落在外層 `div`。這幾個在 `FormField` 裡仍須自己傳 `error`（Design 3.2 表）。
8. **「把隱藏 input 改成 `tabIndex={-1}` 就好」**：forwarded `ref` 指向這個 input，react-hook-form 的 `shouldFocusError` 會呼叫 `ref.focus()`；原生 `required` 驗證也會把焦點移到它。`tabIndex={-1}` 擋不住程式聚焦，焦點仍可能落在看不見的元素上，所以 drop zone 也要跟著 input 的 focus 畫框（D9）。
9. **issue #19 是 B（#15）範圍的一部分**：drop zone 現在用瀏覽器預設外框，正是 #15 的「約 40 個元素」之一。兩個 change 都會碰 `FileUpload.tsx`，需要明確分工（D12）。

## 3. 範圍決策（閘門 A 要拍板的）

| #   | 決策點                                                                                                                       | 建議                                                                                                                                                                                                                                                   | 理由／其他選項                                                                                                                                                                                                                                                                                                                                                                                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | #12 的作法                                                                                                                   | **A：classic 版面比照 rail，`renderLink` 直接收到項目的完整 class 與內容（圖示、文字、badge），不再有內層按鈕。全部是內部實作，不新增匯出**                                                                                                            | 與 rail 同一套模式，consumer 程式不用改（5 個 call site 都已把 `className` 傳下去）。B：`SidebarItem` 加 `asChild`（Slot），issue 有提到，但是新公開 API、要處理 ref 合併，且 consumer 仍要改寫成 `asChild`，會升 Full。C：`renderLink` 參數加 `'aria-current'` 欄位，consumer 都只解構 `href／children／className`，不改程式拿不到好處，也違反 DESIGN.md「所有導覽元件同一個 `renderLink` 形狀」 |
| D2  | `renderLink` 回傳的連結由誰設 `aria-current`                                                                                 | **B：`AdminLayout`（classic 與 rail）在 `active` 時把 `aria-current="page"` 加到 `renderLink` 回傳的元素上；consumer 自己設了就不動；回傳的不是單一元素（Fragment、字串、陣列、null）就不加。`NavbarLink`、`Breadcrumb` 維持由 consumer 設，不在範圍** | 2.1 盤點：5 個 classic call site 升版後不改程式就保有 `aria-current`，ark-finance 的 rail 也順便補上。React Router 的 `Link`、Next.js 的 `Link` 都會把 `aria-current` 轉到 `<a>`。A：只改文件、要 consumer 自己設——與 rail／Navbar 規則一致，但上述後台會退步，必須逐一改 consumer。B′：只對 classic 注入——保留現狀最精準，但同一個元件兩種版面兩種規則                                           |
| D3  | `disabled` 項目在 `renderLink` 路徑                                                                                          | **不交給 `renderLink`，改渲染停用的 `SidebarItem` 按鈕（`disabled`，不可聚焦、不可點）**                                                                                                                                                               | 與沒有 `renderLink` 時的行為相同，修掉 2.4 坑 3。其他選項：仍給 `renderLink`、另傳 `aria-disabled`——要擴充參數（D1-C 的問題），且 consumer 的 `<Link>` 仍可導覽                                                                                                                                                                                                                                   |
| D4  | 收合時項目沒有 accessible name                                                                                               | **納入：收合時文字改為 `sr-only` 保留（`SidebarItem` 按鈕與 `renderLink` 連結都是），畫面不變**                                                                                                                                                        | 修 #12 會重寫同一段，順手補上代價最小；不補的話改成連結後就是「沒有名稱的連結」，axe 的 `link-name` 會報錯。其他選項：另開 issue                                                                                                                                                                                                                                                                  |
| D5  | `aria-invalid` 何時為 `"true"`                                                                                               | **元件層：`error` 為 truthy（`ImageUpload` 的已棄用字串 `error` 也算）。`FormField` 層：`errorMessage` 非空字串。兩者都不成立時不輸出屬性（不是輸出 `"false"`）**                                                                                      | 語意跟著畫面：紅框的欄位才宣告無效；`FormField` 沒有 boolean，只能看訊息。其他選項：元件層 `error \|\| errorMessage`——只有訊息沒有紅框的欄位也宣告無效，語意與外觀不一致                                                                                                                                                                                                                          |
| D6  | #14 盤點範圍                                                                                                                 | **2.2 列出的 18 個元件（含兩種 `DateRangePicker` variant）加 `FormField`／`FormControl`／`FormMessage` 全部納入**                                                                                                                                      | issue 要求盤點所有有 `error` 的表單元件；分批會讓「哪些元件有」變成 consumer 要背的清單                                                                                                                                                                                                                                                                                                           |
| D7  | `FormField` 路徑                                                                                                             | **納入：`FormField` 有 `errorMessage` 時，`FormControl` 對第一個子元素注入 `aria-invalid="true"` 與指向 `FormMessage` 的 `aria-describedby`；`FormMessage` 取得穩定 id**                                                                               | recipe 的主流寫法就是這條路（2.2）；只修元件層，`Form.stories.tsx` 的勾選框這類「只在 FormField 設錯誤」的欄位仍然沒有。其他選項：只修元件層，FormField 另案                                                                                                                                                                                                                                      |
| D8  | 只是按鈕的控制項（`SheetSelect` trigger、`DateRangePicker` calendar trigger、`ImageUpload` 選圖按鈕）要不要設 `aria-invalid` | **設 `aria-invalid` 與 `aria-describedby`**；若 Storybook 的 axe（error-based）報錯，退為只設 `aria-describedby`，並在 Build 記錄、回 Proposal revision                                                                                                | ARIA 1.2（現行 Recommendation）`aria-invalid` 是全域屬性；統一規則「錯誤時，使用者會聚焦的那個值控制項帶 `aria-invalid`」最好記。ARIA 1.3 草案把它限縮到特定 role，列為風險                                                                                                                                                                                                                       |
| D9  | #19 的作法                                                                                                                   | **隱藏 input 改 `tabIndex={-1}`、`aria-hidden="true"`（比照 `FileTrigger`、`ColorPicker`）；drop zone 成為唯一可聚焦控制項，鍵盤聚焦時畫元件庫的外推外框；隱藏 input 被程式聚焦時，drop zone 畫同一個外框**                                            | issue 的第二個預期（drop zone 是唯一控制項）。最後一項處理 2.4 坑 8。其他選項：input 留在 Tab 順序、只讓 drop zone 跟著 input 的 focus 畫框——issue 的第一個預期，但同一控制項仍有兩個 Tab 停點                                                                                                                                                                                                    |
| D10 | `FileUploadButton`、`ImageUpload` 的同一缺陷                                                                                 | **納入隱藏 input 的 `tabIndex={-1}`／`aria-hidden`**；`ImageUpload` 被程式聚焦時的外框不納入（它的選圖按鈕不是 input 的相鄰元素，見風險 R5）                                                                                                           | 同一缺陷、同一目錄，分開修會留下同樣的看不見停點                                                                                                                                                                                                                                                                                                                                                  |
| D11 | 停用的 drop zone                                                                                                             | **`disabled` 時 drop zone 移出 Tab 順序（`tabIndex={-1}`）並設 `aria-disabled="true"`**                                                                                                                                                                | 現在停用的 drop zone 可 Tab 到、按 Enter 沒反應；既然它是唯一控制項，停用語意要正確                                                                                                                                                                                                                                                                                                               |
| D12 | drop zone 外框的歸屬（與 B／#15 的分工）                                                                                     | **drop zone 的 focus 外框歸本 change（#19 明文要求）；`FileUpload` 檔案清單的移除鈕、`ImageUpload` 的各按鈕、`AdminLayout` 收合時的品牌展開鈕等其他沿用瀏覽器預設外框的元素仍歸 B**                                                                    | 需要 orchestrator 轉告 B 把 drop zone 從 B 的清單拿掉；兩邊在同一檔的不同元素，合併順序見 Plan                                                                                                                                                                                                                                                                                                    |
| D13 | 版本與 changeset                                                                                                             | **minor（0.25.0）changeset，列出三項修正與 consumer 要注意的行為改變；`MIGRATION.md` 的 0.25.0 一節加一小段**                                                                                                                                          | 行為改變（classic `renderLink` 的 DOM、Tab 停點數量）會影響 consumer 的測試與自訂樣式，依 0.x 慣例走 minor                                                                                                                                                                                                                                                                                        |

### 3.1 明確不在本 change（non-goals）

- #15 的其他元素（約 40 個沿用瀏覽器預設外框的元素），包括 `FileUpload` 的移除鈕、`ImageUpload` 的按鈕、`AdminLayout` 收合時的品牌展開鈕——歸 B。
- `NavbarLink`、`Breadcrumb` 的 `renderLink` 與 `aria-current` 規則。
- `aria-errormessage`、把錯誤訊息做成 live region（`role="alert"`／`aria-live`）、送出時自動聚焦第一個錯誤欄位。
- `FormDescription` 接到 `aria-describedby`。
- 讓 `Combobox`、`ColorPicker`、`RadioGroup`、`ImageUpload`、`PinInput`、`DateRangePicker` 自動讀 `FormField` context（會讓這些元件依賴 `Form` 模組，拉高 per-component bundle；見 Design 第 7 節被否決方案）。
- `ImageUpload` 的取代／移除按鈕平常 `opacity-0`、只在 hover 顯示，鍵盤聚焦時看不見——另一個問題，建議另開 issue（待問 Q3）。
- `SheetSelect` trigger 改成 `role="combobox"`。
- `FileUpload` 用 `FormControl` 時，label 只連到隱藏 input、不會成為 drop zone 名稱的問題。

## 4. 驗收條件

用語：**互動元素**＝`a[href]`、`button`、`input`（非 `type="hidden"`）、`select`、`textarea`、`[tabindex]` 不為 `-1` 的元素、`[role=button|link|combobox|switch|checkbox|radio|textbox|spinbutton]`。**Tab 停點**＝以真實鍵盤 Tab 依序經過的元素。**錯誤訊息元素**＝元件渲染出來的錯誤文字 `<p>`。

### 4.1 #12 AdminLayout `renderLink`（bug：三欄）

| 現行行為                                                                                                                                                           | 預期行為                                                                                                       | 不得改變的行為                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| classic ＋ `renderLink`：連結裡包 `<button>`，每項兩個 Tab 停點；`className` 只給 `'block'`；`aria-current` 在內層按鈕；停用項目仍可經連結導覽；收合時項目沒有名稱 | 每項一個互動元素（consumer 的連結），帶完整項目樣式；`aria-current` 在連結上；停用項目不可導覽；收合時名稱仍在 | 沒有 `renderLink` 的 classic 與 rail 的行為；`external` 項目；rail ＋ `renderLink` 已有的 class 與標記；`onNavigate`、權限過濾、`visibleWhen`、`activeMatch` 的判定 |

- **AC-01** `[property]` WHEN `AdminLayout` 以 classic 版面（`sidebarVariant` 省略或 `"classic"`）搭配一個回傳 `<a href={href} className={className}>{children}</a>` 的 `renderLink` 渲染，WHILE 導覽設定為任意組合（群組數、項目數、`icon`、`badge`、`disabled`、`external`、`permissions`、`activeMatch`、`basePath`、`currentPath`、收合與否）THE SYSTEM SHALL 使側欄內沒有任何互動元素是另一個互動元素的後代。
- **AC-02** WHEN classic ＋ `renderLink` 渲染一個未停用、非 `external` 的項目 THE SYSTEM SHALL 對該項目呼叫 `renderLink` 恰好一次，參數為 `href`＝`basePath + item.path`、`active`＝該項目是否為目前位置、`className`、`children`；且該項目渲染結果中恰有一個互動元素（consumer 的連結），不含 `<button>`。
- **AC-03** WHEN classic ＋ `renderLink` 渲染項目 THE SYSTEM SHALL 使傳入的 `className` 包含同一 `active`、同一收合狀態下 `SidebarItem` 根元素的每一個 class token（作用中時包含目前位置標記與 `bg-primary/5 text-primary`，任何時候都包含元件庫的緊貼 focus 作法）。
- **AC-04** WHEN 使用者以鍵盤聚焦 classic ＋ `renderLink` 的連結 THE SYSTEM SHALL 在連結本身畫出 2px、實線、`ring` 色、`outline-offset: 0` 的外框（與 interaction-signals 的 AC-01 同一量法）；作用中的連結在行首有 2px 目前位置標記（與 `SidebarItem` 相同量法）。
- **AC-05** WHEN 側欄展開 THE SYSTEM SHALL 使 classic ＋ `renderLink` 的連結內可見圖示、文字與 badge；WHEN 側欄收合 THE SYSTEM SHALL 只顯示圖示，文字以 `sr-only` 保留，使連結的 accessible name 等於項目的 `label`。
- **AC-06** WHEN 側欄收合 THE SYSTEM SHALL 使沒有 `renderLink` 的 `SidebarItem` 按鈕（`AdminLayout` 內與單獨使用的 `SidebarItem` 皆同）的 accessible name 等於其文字內容，文字不可見（`sr-only`）；展開時與現行相同。
- **AC-07** WHEN 使用者從側欄第一個項目之前的元素開始按 Tab，WHILE classic ＋ `renderLink`、側欄展開 THE SYSTEM SHALL 在項目區域停留的次數等於可見且未停用的項目數，順序與畫面順序相同。
- **AC-08** WHEN classic 或 rail ＋ `renderLink` 渲染作用中的項目，WHILE `renderLink` 回傳單一 React 元素且該元素沒有 `aria-current` prop THE SYSTEM SHALL 使渲染出的連結帶 `aria-current="page"`；非作用中的項目不帶 `aria-current`；整個側欄恰有一個元素帶 `aria-current="page"`。
- **AC-09** IF `renderLink` 回傳的元素的 props 已有 `aria-current` 且值不是 `undefined`（例如 `"step"`、`false`）THEN THE SYSTEM SHALL 保留 consumer 的值不覆寫；IF `renderLink` 回傳 Fragment、字串、陣列或 `null` THEN THE SYSTEM SHALL 原樣渲染、不加任何屬性、不產生 React 警告。
- **AC-10** WHEN classic ＋ `renderLink` 渲染 `disabled` 項目 THE SYSTEM SHALL 不為該項目呼叫 `renderLink`，改渲染一個帶 `disabled` 屬性、文字為項目 `label` 的按鈕；該按鈕不是 Tab 停點，點擊不呼叫 `onNavigate`、也不導覽。
- **AC-11**（不得改變）WHEN classic ＋ `renderLink` 渲染 `external` 項目 THE SYSTEM SHALL 與 0.24.0 相同：渲染 `SidebarItem` 按鈕、點擊以 `window.open(href, '_blank', 'noopener,noreferrer')` 開啟、不呼叫 `renderLink`。
- **AC-12**（不得改變）WHEN `AdminLayout` 沒有 `renderLink`（classic 或 rail），或 rail 有 `renderLink` THE SYSTEM SHALL 使 `AdminLayout.test.tsx`、`Sidebar.test.tsx`、`src/theme/current-marker.style.test.tsx` 中 0.24.0 既有的斷言全部不經修改即通過（AC-06 對收合文字的新增行為除外，若既有斷言依賴收合時「沒有文字節點」需在 Build 列出）。

### 4.2 #14 錯誤狀態的 `aria-invalid` 與 `aria-describedby`（bug：三欄）

元件與目標元素見 Design 3.2 表 T（**值控制項**＝帶 `aria-invalid` 的元素；**被描述控制項**＝帶 `aria-describedby` 的元素）。

| 現行行為                                                                                  | 預期行為                                                                                                                                       | 不得改變的行為                                                                                          |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 任何元件在錯誤時都沒有 `aria-invalid`；錯誤訊息沒有 id，不是欄位的 accessible description | 依 D5 輸出 `aria-invalid="true"`；錯誤訊息有唯一 id，經 `aria-describedby` 成為被描述控制項的 accessible description；`FormField` 路徑同樣成立 | 錯誤與非錯誤時的外觀（class 與畫面）；元件的 DOM 結構（除新增屬性與 id 外）；consumer 自己傳的 `aria-*` |

- **AC-20** `[property]` FOR EACH 表 T 的元件，WHEN 以任意組合的 `error`（true／false／省略）、`errorMessage`（非空字串／空字串／省略）、`disabled`、`size` 渲染 THE SYSTEM SHALL 使值控制項在 `error` 為 truthy 時帶 `aria-invalid="true"`，否則**沒有** `aria-invalid` 屬性。
- **AC-21** `[property]` FOR EACH 表 T 中有 `errorMessage` 的元件，WHEN 以任意組合渲染 THE SYSTEM SHALL：`errorMessage` 為非空字串時，錯誤訊息元素有 id，且每個被描述控制項的 `aria-describedby` token 清單包含該 id；`errorMessage` 省略或為空字串時，被描述控制項的 `aria-describedby` 不含任何指向不存在元素的 token（沒有其他來源時不輸出該屬性）。
- **AC-22** WHEN 同一頁渲染兩個以上同一元件的實例且都有 `errorMessage` THE SYSTEM SHALL 使每個錯誤訊息元素的 id 在文件中唯一，且每個控制項只指向自己的訊息。
- **AC-23** WHEN `Input` 以 `error` 與 `errorMessage="必填"` 渲染並取得 accessible name（例如 `aria-label="Email"`）THE SYSTEM SHALL 使該 input 的 computed accessible description 為「必填」（Testing Library `toHaveAccessibleDescription('必填')`）。表 T 每個有 `errorMessage` 的元件各有一條同類斷言。
- **AC-24** IF consumer 對會轉送 HTML 屬性的元件（表 T「consumer 屬性落點」為控制項者）明確傳入 `aria-invalid`（包括 `false`）THEN THE SYSTEM SHALL 以 consumer 的值為準。
- **AC-25** IF consumer 對上述元件傳入 `aria-describedby="hint-1"` 且元件有 `errorMessage` THEN THE SYSTEM SHALL 使控制項的 `aria-describedby` 同時包含 `hint-1` 與錯誤訊息 id，各出現一次，`hint-1` 在前。
- **AC-26** WHEN `RadioGroup` 以 `error` 渲染 THE SYSTEM SHALL 使 `role="radiogroup"` 元素與其中每個 radio 帶 `aria-invalid="true"`；有 `errorMessage` 時 `radiogroup` 元素的 `aria-describedby` 指向訊息。
- **AC-27** WHEN `PinInput` 以 `error` 渲染 THE SYSTEM SHALL 使每一格 input 帶 `aria-invalid="true"`。
- **AC-28** WHEN `DateRangePicker` 以 `error`／`errorMessage` 渲染 THE SYSTEM SHALL：`variant="input"` 時起、迄兩個 input 都是值控制項與被描述控制項；`variant="calendar"` 時 trigger 按鈕是值控制項與被描述控制項。
- **AC-29** WHEN `ImageUpload` 的 `error` 為 `true` 或非空字串（已棄用）THE SYSTEM SHALL 使目前可見的選圖按鈕（單張空白時的上傳按鈕、單張有圖時的「取代」按鈕、多張模式的新增按鈕）帶 `aria-invalid="true"`；錯誤訊息（`errorMessage` 或已棄用字串）存在時這些按鈕的 `aria-describedby` 指向它。
- **AC-30** WHEN `FormField` 的 `errorMessage`（或已棄用的 `error`）為非空字串，WHILE `FormControl` 的第一個子元素是原生 `input`／`select`／`textarea`，或表 T 中「FormControl 注入可達」為「是」的元件，且 `FormMessage` 有渲染 THE SYSTEM SHALL 使該控制項帶 `aria-invalid="true"`、`aria-describedby` 包含 `FormMessage` 元素的 id，且控制項的 accessible description 包含錯誤文字。
- **AC-31** WHEN `FormField` 沒有 `errorMessage`（省略或空字串）THE SYSTEM SHALL 不因 `FormField` 而對子元素加 `aria-invalid` 或指向 `FormMessage` 的 token（子元素自己的 `error` 照 AC-20 運作）。
- **AC-32** WHEN `FormField` 有 `errorMessage` 且 `FormControl` 的子元素本身也有 `error` 與 `errorMessage` THE SYSTEM SHALL 使 `aria-invalid="true"` 只有一個屬性值，`aria-describedby` 包含兩個訊息的 id，各一次。
- **AC-33** IF `FormControl` 的子元素明確傳入 `aria-invalid` 或 `aria-describedby` THEN THE SYSTEM SHALL 以子元素的 `aria-invalid` 為準，並把子元素的 `aria-describedby` token 保留在 `FormMessage` id 之前。
- **AC-34** WHEN `FormField` 渲染 THE SYSTEM SHALL 使 `FormMessage` 元素（有內容時）帶 id，且同一頁兩個 `FormField` 的 `FormMessage` id 不同；`FormLabel` 的 `htmlFor` 與 `FormControl` 注入的 `id` 與 0.24.0 相同（不得改變）。
- **AC-35**（不得改變）WHEN 表 T 的元件與 `FormMessage` 在錯誤與非錯誤狀態渲染 THE SYSTEM SHALL 使每個元素的 `className` 字串與 0.24.0（`1b6b106`）相同，除新增的 `aria-*`、`id` 外 DOM 結構相同。
- **AC-36** WHEN Storybook 測試（`storybook` project，axe error-based）執行 THE SYSTEM SHALL 對所有表單元件的錯誤狀態 story 回報 0 個 violation，但已證實為誤判的 `label-title-only`（僅限 `Checkbox`／`Radio`／`Toggle` 的錯誤 story，story 上以 a11y parameters 只關這一條並附註解與證據路徑）除外，且這三個元件須有 accessible name 的常駐測試（`FormLabel`、consumer `<label htmlFor>` 併入名稱，input 無 `aria-labelledby`，方框／圓圈／軌道 `<label>` 的 `for` 指向 input）。（rev 2：axe 只讀第一個 `label[for]`，即無文字的方框／圓圈／軌道；Chromium 無障礙樹中名稱由兩個 label 串接、與 0.24.0 相同，證據 `04-verify/round-02-fix.md`）`SheetSelect`、`DateRangePicker`（兩種 variant）、`ImageUpload`、`Combobox`、`ColorPicker`、`PinInput`、`Toggle` 若沒有錯誤狀態 story 須補上。
- **AC-37** WHEN 閱讀 `DESIGN.md` 的 API conventions THE SYSTEM SHALL 在「Error display on form controls」一點說明：`error` 輸出 `aria-invalid`、`errorMessage` 經 `aria-describedby` 連到控制項、`FormField` 的 `errorMessage` 經 `FormControl` 連到第一個子元素，以及注入到不了的元件清單（須自己傳 `error`）。

### 4.3 #19 FileUpload（bug：三欄）

| 現行行為                                                                                                                                                                | 預期行為                                                                                                                           | 不得改變的行為                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 隱藏 file input 是 Tab 停點且聚焦時畫面無變化；drop zone 用瀏覽器預設外框；停用的 drop zone 仍可 Tab 到；`FileUploadButton`、`ImageUpload` 的隱藏 input 同樣是 Tab 停點 | drop zone 是唯一 Tab 停點並畫元件庫外框；input 被程式聚焦時 drop zone 也畫框；停用時不可 Tab；三個元件的隱藏 input 都不是 Tab 停點 | 點擊、Enter／Space 開檔案選擇器；拖放；`accept`／`maxSize`／`maxFiles` 驗證與 `onError` 訊息；`ref` 指向隱藏 input；consumer props 落在隱藏 input |

- **AC-40** WHEN 使用者從 `FileUpload`（未停用、`value` 為空）之前的元素按 Tab 直到離開它 THE SYSTEM SHALL 在 `FileUpload` 內恰好停留一次，停在 drop zone（`role="button"`）；`value` 有 n 個檔案且 `showFileList` 時，另外依序停在 n 個移除鈕。
- **AC-41** WHEN `FileUpload` 渲染 THE SYSTEM SHALL 使隱藏 file input 帶 `tabindex="-1"` 與 `aria-hidden="true"`。
- **AC-42** WHEN 使用者以鍵盤聚焦 drop zone THE SYSTEM SHALL 在 drop zone 畫 2px、實線、`ring` 色、`outline-offset: 2px` 的外框，立即出現、不被裁切，在五個內建 preset 的 light／dark 對 `background` 至少 3:1，`forced-colors` 下仍為實線 2px（與 interaction-signals AC-01 到 AC-03 同一量法）；WHEN 以滑鼠點擊 drop zone THE SYSTEM SHALL 不畫外框。
- **AC-43** WHEN 隱藏 file input 被程式聚焦（`ref.current.focus()`）THE SYSTEM SHALL 在 drop zone 畫出與 AC-42 相同的外框，直到 input 失焦。
- **AC-44** WHEN `FileUpload` 以 `disabled` 渲染 THE SYSTEM SHALL 使 drop zone 帶 `aria-disabled="true"` 且不是 Tab 停點；隱藏 input 帶 `disabled`（不得改變）。
- **AC-45**（不得改變）WHEN drop zone 聚焦時按 Enter 或 Space，或被點擊 THE SYSTEM SHALL 對隱藏 input 觸發一次 `click()`（開檔案選擇器）；拖放檔案、經 input 選檔、`maxSize`／`accept`／`maxFiles` 的驗證與 `onError`、`onChange` 的參數與 0.24.0 相同；forwarded `ref` 指向隱藏 input；consumer 傳入的 `name`、`id`、`required` 等屬性落在隱藏 input。
- **AC-46** WHEN 使用者 Tab 經過 `FileUploadButton` THE SYSTEM SHALL 只停在可見按鈕一次；其隱藏 input 帶 `tabindex="-1"` 與 `aria-hidden="true"`；按鈕的外框與 0.24.0 相同（`focus-composite.style.test.tsx` 既有案例不改即通過）。
- **AC-47** WHEN 使用者 Tab 經過 `ImageUpload`（任一模式）THE SYSTEM SHALL 不停在隱藏 file input；其隱藏 input 帶 `tabindex="-1"` 與 `aria-hidden="true"`；選檔行為與 0.24.0 相同。
- **AC-48** WHEN `src/theme/focus-source.test.ts` 執行 THE SYSTEM SHALL 通過，且 `NO_OUTLINE_BY_DESIGN`、`OUTLINE_ON_WRAPPER`、`OUTLINE_ON_CONTENT` 三張例外表不新增項目。
- **AC-49** WHEN 閱讀 `DESIGN.md` 的 Focus 一節 THE SYSTEM SHALL 找到 drop zone 的說明：`FileUpload` 只有 drop zone 一個停點，隱藏 input 被程式聚焦（例如表單驗證）時外框畫在 drop zone；且「Exceptions」一段的瀏覽器預設外框清單不再隱含 drop zone（若 B 已改寫該段，以 B 的版本為底只動 drop zone 相關字）。

### 4.4 文件、生成檔、發版

- **AC-60** WHEN 閱讀 `DESIGN.md`「You are here」的 `aria-current` 一點 THE SYSTEM SHALL 說明：`AdminLayout`（classic 與 rail）會在 `renderLink` 回傳的元素上加 `aria-current="page"`（consumer 已設則不動，元素須把它轉到 `<a>`）；`NavbarLink` 的 `renderLink` 仍由 consumer 設；且不再出現「classic 不要設」的說法。`MIGRATION.md` v0.24.0 一節的同一說法加註「0.25.0 起改為…」或於 0.25.0 一節更正。
- **AC-61** WHEN 執行 `pnpm build` THE SYSTEM SHALL 重新產生 `llms.txt`／`llms-full.txt`，提交的版本與產生結果一致（不手改）。
- **AC-62** WHEN 執行 `src/api-surface.test.ts` THE SYSTEM SHALL 使 `api-report.txt` 與 `1b6b106` 逐字相同（建議方案不改公開型別與匯出）。若閘門 A 選了改公開 API 的選項，本條改為列出差異並升 Full。
- **AC-63** WHEN 檢查 `.changeset/` THE SYSTEM SHALL 有一個 `minor` changeset，說明三項修正與 consumer 要注意的事：classic `renderLink` 的連結現在帶完整項目 class（必須把 `className` 傳到 `<a>`）、不再有內層按鈕（以 `getByRole('button')` 找側欄項目的測試要改 `getByRole('link')`）、`aria-current` 由 `AdminLayout` 加上；`FileUpload`／`FileUploadButton`／`ImageUpload` 少一個 Tab 停點；錯誤欄位新增的 `aria-*`。`pnpm verify-changesets` 通過。

所有既有測試 project（`unit`、`keyboard-browser`、`style-browser`、`storybook`）、`pnpm lint`、`pnpm typecheck`、`pnpm build` 通過，是每條 AC 的前提，不另列。

## 5. 資安觸發標注

無。三項都是瀏覽器端元件的語意、Tab 順序與 focus 外觀，不涉及認證／token（§3）、資源存取控制（§2.1）、CI 憑證（十三）、CSRF（十四）、AI/LLM（十六）。上傳／webhook（十五）指伺服器端接收檔案；本 change 不改 `FileUpload` 的檔案驗證邏輯（AC-45 列為不得改變），也不接觸檔案內容或上傳流程，因此不觸發。

## 6. 風險／未決

- **R1 `aria-current` 注入依賴 consumer 的元素把屬性轉到 `<a>`**：React Router `Link`、Next.js `Link`、原生 `<a>` 都會；自訂元件若丟掉未知 props，就沒有 `aria-current`（與 D2-A 的失敗模式相同，不會更差）。文件寫明。
- **R2 consumer 測試與樣式**：classic `renderLink` 的側欄項目從 `button` 變 `link`；consumer 若對內層按鈕寫了 CSS 選擇器或測試會失效（`classNames` 文件早已說明不支援以內部 DOM 選擇）。changeset 列出。
- **R3 ARIA 1.3 對 `aria-invalid` 的 role 限縮**：按鈕型控制項（D8）未來可能被 validator 視為不允許；以 Storybook axe 為現行裁決，不通過就退為只設 `aria-describedby`。
- **R4 `FormMessage` 沒渲染或 consumer 自訂 id**：`FormControl` 的 `aria-describedby` 會指向不存在的 id（AT 會忽略，不會念錯）。文件要求 `FormField` 有 `errorMessage` 時渲染 `FormMessage`、不要覆寫它的 id。
- **R5 `ImageUpload` 被程式聚焦**：`ref` 指向隱藏 input，`ref.current.focus()` 後畫面不會有外框（選圖按鈕不是 input 的相鄰元素，`peer` 選擇器做不到）。本 change 只處理 Tab 順序（D10），列為已知限制，可併入待問 Q3 的後續 issue。
- **R6 隱藏 input 有 `aria-hidden` 時被程式聚焦**：螢幕閱讀器在那一刻不會念出東西（視覺上 drop zone 有外框）。與 `FileTrigger` 的既有前例相同，列為已知限制。
- **R7 與 B 的合併衝突**：同一批檔案（Plan「與並行 change 的重疊」）。
- **舊資料相容**：無資料層。

## 7. 待問清單

| #   | 問題                                                                                                                                                                                                                       | 建議                                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Q1  | D2：接受 `AdminLayout` 在 `renderLink` 回傳的元素上自動加 `aria-current`（rail 也一起）嗎？這讓 5 個 classic call site 與 ark-finance 的 rail 不改程式就保有／補上 `aria-current`，代價是 AdminLayout 與 Navbar 的規則不同 | 接受（B）；Navbar／Breadcrumb 是否比照另案 |
| Q2  | D12：drop zone 的外框歸本 change、其他 `FileUpload`／`ImageUpload`／`AdminLayout` 的預設外框元素歸 B，是否同意？需要 orchestrator 告知 B                                                                                   | 同意                                       |
| Q3  | `ImageUpload` 取代／移除按鈕在鍵盤聚焦時 `opacity-0` 看不見（以及 R5），要不要開新 GitHub issue？開公開 issue 是對外動作                                                                                                   | 開一個 issue，與 R5 合併描述               |
| Q4  | 修完後要不要在 consumer（ark-crm、ark-museum、starter）升版時順便清掉為了這個 bug 寫的 workaround（ark-museum `AppShell.tsx` 的手機 Drawer 註解）？屬 consumer repo 的工作                                                 | 不在本 change；changeset 註明可移除        |

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                  | 受影響下游                                             |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1        | 2026-12-07 | 初版                                                                                                                                                                                                                  | —                                                      |
| 2        | 2026-12-07 | AC-36：axe `label-title-only` 在 `Checkbox`／`Radio`／`Toggle` 錯誤 story 列為已證實誤判而除外，改以名稱常駐測試保護；DOM 還原為 0.24.0（只新增 `aria-*` 與錯誤描述 id）。round-02 後使用者裁決（Wilson，2026-12-07） | Design 8（AC-36 列）、Plan S2；Build round-02 FIX 修正 |
