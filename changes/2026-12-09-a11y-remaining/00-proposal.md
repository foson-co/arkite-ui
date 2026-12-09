# 00 Proposal：無障礙其餘缺陷（live region、彈出層語意、欄位命名、在地化）

revision: 2

來源：無障礙稽核的其餘項目（第一批 `changes/2026-12-09-a11y-naming-click/` 之外）。本 change 和第一批一樣**只修缺陷，不新增功能 API**。稽核列出的每一項都已對照程式碼查證，查證時另外找到稽核漏掉的同類缺陷，一併納入並附證據（2.3、2.4、2.6）。base：`335d9b8`（`fix/a11y-naming-click`，第一批 build 已收斂、驗證中）。本 change 與第一批預計合併發版，不另寫 Release 文件。

## 1. 需求理解

### 1.1 使用情境

- **資訊提示被當成警報**：清單頁頂端常駐「此功能為 beta」「資料每小時同步一次」這類 `Alert variant="info"`。SPA 換頁時它被插進 DOM，螢幕閱讀器立刻**插話**念出來，打斷使用者正在聽的內容。成功訊息（`variant="success"`）也一樣。`Toast` 的成功／一般通知也是 `role="alert"`。這些是「有空再念」的訊息，不是警報。
- **關閉鈕念英文**：繁中後台裡，`Alert` 的關閉鈕念「Dismiss」，`Toast` 的關閉鈕念「Close」。locale 已經有 `toast.close`，`Toast` 卻沒有用。（revision 2：`Alert` 的部分移到 change B，見 D2。）
- **命令面板不是 modal**：`CommandDialog` 蓋了遮罩、看起來是 modal，但沒有 `aria-modal`，螢幕閱讀器的瀏覽模式仍會讀到背後的頁面。
- **日期選擇器的彈出層沒有用途**：`DatePicker` 打開時念「December 2026，對話框」，聽不到這是「到期日」還是「開始日」。`DateRangePicker` 的彈出層連 role 和名稱都沒有，兩顆日曆鈕都叫「Open calendar」，分不出哪顆是開始、哪顆是結束。
- **租戶切換器宣稱自己是 listbox**：trigger 帶 `aria-haspopup="listbox"`，打開後卻是一般按鈕清單，沒有 `option`、沒有「目前選取」狀態；搜尋框沒有名稱；按 Escape 關不掉，選完後焦點掉到 `body`。
- **載入遮罩的文字沒接上**：`LoadingOverlay label="儲存中"` 畫面上寫「儲存中」，螢幕閱讀器卻念「載入中」。
- **篩選群組沒有名稱**：`FilterBarGroup` 的 `label` 是 ReactNode（例如帶圖示）時，群組沒有名稱，畫面上的標籤文字明明就在旁邊。
- **Popover 沒有名稱**：`PopoverContent` 是 Radix 的 `role="dialog"`，元件庫文件沒說要命名，consumer 幾乎都沒命名。

### 1.2 為什麼有價值

`@arkite-ui/core` 是 Ark 各產品共用的元件庫；本機盤點（2.7）`Alert` 在四個 repo 共 280 個檔案使用，`Toast` 經 `AdminLayout` 進到每個後台。修在元件庫等於一次修好所有 consumer。對應的 WCAG 2.1 AA 項目：4.1.3 Status Messages（狀態訊息以 status 而非 alert 呈現、Toast 要有 live region）、4.1.2 Name, Role, Value（彈出層名稱、`aria-expanded`、選取狀態、假 listbox）、1.3.1 Info and Relationships（可見標籤沒接到名稱）、3.1.2 Language of Parts 的實務延伸（繁中介面念英文）、2.4.3 Focus Order（選取或關閉後焦點掉到 `body`、modal 外可以 Tab 出去）。有無障礙採購要求的客戶會逐項檢查。

### 1.3 期望結果

- 一般資訊與成功訊息以 polite 方式播報（`role="status"`）；警告與錯誤維持 assertive（`role="alert"`）。`Toast` 容器是常駐的 live region。
- `Toast` 的關閉鈕名稱來自 locale（`Alert` 關閉鈕由 change B 以 `alert.dismiss` 處理，revision 2）。
- 每個彈出層的 role 與宣告一致：modal 帶 `aria-modal` 且焦點不會跑出去；日期彈出層有 role、有含欄位用途的名稱；觸發鈕有 `aria-expanded`／`aria-haspopup`；租戶切換器不再宣稱 listbox，選取項有狀態，Escape 可關閉、焦點回到 trigger。
- 可見標籤一定接到 accessible name（`LoadingOverlay`、`FilterBarGroup`）。
- `api-report.txt` 逐字不變（AC-60）。

## 2. 現況與落差

### 2.1 Live region（`Alert`、`Toast`、`AnimatedToast`）

| 現況                                                                                                                                                                                                                                                                           | 證據                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `Alert` 根元素寫死 `role="alert"`，五種 `variant`（含預設 `info`）都一樣                                                                                                                                                                                                       | `src/components/alert/Alert.tsx`，`Alert` 的 return                                                        |
| `role="alert"` 寫在 `{...props}` **之前**，所以 consumer 傳 `role="status"` 本來就能覆寫。**「可設定」不需要新 prop**，只是沒有文件、沒有測試釘住                                                                                                                              | 同上（屬性順序）                                                                                           |
| `Alert` 關閉鈕名稱是寫死的 `<span className="sr-only">Dismiss</span>`。locale 沒有 `alert` 區段                                                                                                                                                                                | 同上；`src/locale/types.ts` `ArkiteLocale`                                                                 |
| `Toast` 根元素寫死 `role="alert"`，六種 `variant`（含 `default`、`success`、`info`）與 `isLoading` 都一樣；className 不可由 role 覆寫（`ToastProps` 沒有繼承 HTML 屬性）                                                                                                       | `src/components/toast/Toast.tsx`，`Toast`                                                                  |
| `Toast` 關閉鈕名稱寫死 `Close`，但 locale **已有** `toast.close`（en「Close」、zh-TW「關閉」），`AnimatedToast` 有用、`Toast` 沒用                                                                                                                                             | `Toast.tsx`；`src/components/motion/AnimatedToast.tsx` `AnimatedToastItem`；`src/locale/en.ts`、`zh-tw.ts` |
| `ToastContainer` 根元素是常駐的 `div`（沒有 toast 時也渲染），但沒有任何 live 屬性。`AdminLayout` 在 `hideToast` 為 false 時一律渲染它                                                                                                                                         | `Toast.tsx` `ToastContainer`；`src/components/admin-layout/AdminLayout.tsx`                                |
| `AnimatedToastItem` 同樣寫死 `role="alert"`；`AnimatedToastContainer` 同樣沒有 live 屬性                                                                                                                                                                                       | `AnimatedToast.tsx`                                                                                        |
| 單元測試把 `role="alert"` 當成查詢鍵：`Alert.test.tsx`（info／success 的樣式測試）、`Toast.test.tsx`（`accepts a custom className`、`renders toasts added via the imperative API`、`ImperativeToastContainer`）、`src/theme/elevation.style.test.tsx`（`Toast`，預設 variant） | 各檔                                                                                                       |
| `src/theme/focus-composite.style.test.tsx` 以 `getByRole('button', { name: 'Dismiss' })` 找 `Alert` 關閉鈕（兩處）                                                                                                                                                             | 同檔                                                                                                       |

### 2.2 彈出層語意（`CommandDialog`、`TenantSwitcher`、`PopoverContent`）

| 現況                                                                                                                                                                                                                                                | 證據                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `CommandDialog` 的對話框元素有 `role="dialog"`、`aria-label={locale.commandPalette.label}`，**沒有 `aria-modal`**。有遮罩、Escape 關閉、開啟時聚焦搜尋框                                                                                            | `src/components/command-palette/CommandPalette.tsx`，`CommandDialog`            |
| `CommandDialog` **沒有 focus trap，也不還原焦點**：Tab 會離開對話框跑到背後頁面；關閉後焦點留在已卸載的位置（掉到 `body`）。`Modal` 有 trap 與還原（`Modal.tsx` 的 `handleTab`、`previouslyFocused`），`CommandDialog` 沒共用                       | `CommandDialog`；`src/components/modal/Modal.tsx`                               |
| `TenantSwitcher` trigger 帶 `aria-haspopup="listbox"`、`aria-expanded`；彈出層是一般 `div`，選項是 `<button>`，沒有 `role="listbox"`／`option`，選取狀態只有視覺（`bg-secondary` 與勾勾圖示），沒有 `aria-selected`／`aria-current`／`aria-pressed` | `src/components/tenant-switcher/TenantSwitcher.tsx`，`TenantSwitcher`           |
| `TenantSwitcher` 搜尋框只有 `placeholder`，沒有 label 或 `aria-label`                                                                                                                                                                               | 同上                                                                            |
| `TenantSwitcher` **沒有 Escape 處理**；選取後彈出層卸載，焦點掉到 `body`；trigger 沒有 `aria-controls`                                                                                                                                              | 同上（只有 `mousedown` 外點關閉）                                               |
| locale 的 `tenantSwitcher` 只有 `allLabel`、`allDescription`、`emptyMessage`、`searchPlaceholder`，**沒有可當對話框名稱的鍵**                                                                                                                       | `src/locale/types.ts`                                                           |
| `PopoverContent` 包 Radix `PopoverPrimitive.Content`（Radix 給 `role="dialog"`），`{...props}` 會傳下去，所以 consumer 本來就能給 `aria-label`／`aria-labelledby`；JSDoc、story、`DESIGN.md` 都沒提。四個 Popover story 的內容都沒有命名            | `src/components/popover/Popover.tsx`；`src/stories/overlay/Popover.stories.tsx` |

### 2.3 日期選擇器（`DatePicker`、`DateRangePicker`）

| 現況                                                                                                                                                                                                                       | 證據                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `DatePicker` 彈出層 `role="dialog"`、`aria-labelledby={monthLabelId}`，名稱只有月份文字（「December 2026」）                                                                                                               | `src/components/date-picker/DatePicker.tsx`，`DatePicker` 的 dropdown                |
| `DatePicker` 的欄位名稱來源：consumer 的 `aria-label`／`aria-labelledby`／`id`（`FormControl` 注入）都經 `{...props}` 落在 `<input>`。`FormLabel` 是 `<label htmlFor={id}>`，**沒有 id**                                   | `DatePicker`；`src/components/form/Form.tsx` `FormLabel`、`FormControl`              |
| **稽核漏掉**：`DatePicker` 的日曆鈕只有 `aria-label`（「Open calendar」），沒有 `aria-expanded`、`aria-haspopup`、`aria-controls`。稽核說「`DateRangePicker` 比照 `DatePicker`」，但 `DatePicker` 自己也沒有               | 同上，日曆鈕                                                                         |
| `DateRangePicker` 有兩種 `variant`。`input`：彈出層是沒有 role 的 `div`（`renderCalendar`），月份文字 `span` 沒有 id；兩顆日曆鈕都叫 `locale.datePicker.openCalendar`，**名稱相同**；沒有 `aria-expanded`／`aria-haspopup` | `src/components/date-picker/DateRangePicker.tsx`，`DateRangePicker` 的 input variant |
| `DateRangePicker` `variant="calendar"`：彈出層（`data-testid="calendar-popover"`）沒有 role；trigger（`data-testid="calendar-trigger"`）名稱是目前值或「Select date range」，沒有 `aria-expanded`／`aria-haspopup`         | 同上，`renderDualMonthCalendar`、calendar variant 的 return                          |
| `DateRangePicker` 的 `{...props}`（含 `id`、`aria-label`）落在**根 `div`**，不在 trigger 或 input 上。外部 `<label for>` 接不上 calendar variant 的 trigger。改落點是另一件事（見 3.1）                                    | 同上                                                                                 |
| 以 `getByRole('dialog')` 查 `DatePicker` 的既有測試只檢查存在，沒有查名稱                                                                                                                                                  | `DatePicker.test.tsx`                                                                |

### 2.4 可見標籤沒接到名稱（`LoadingOverlay`、`FilterBarGroup`）

| 現況                                                                                                                                                                          | 證據                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `Spinner` 是 `role="status"`、`aria-label={locale.spinner.loading}`（來自 locale，不是寫死的英文），`{...props}` 在後面，可以覆寫                                             | `src/components/spinner/Spinner.tsx`                        |
| `LoadingOverlay` 渲染 `<Spinner size={size} />`，`label` 另外畫成沒有 id 的 `<p>`，兩者沒有關聯。所以狀態名稱永遠是「Loading」／「載入中」，看不到的人聽不到「儲存中」        | `src/components/loading-overlay/LoadingOverlay.tsx`         |
| `FilterBarGroup` 在 `label` 是字串時設 `aria-label`，否則不設；可見的 `<span>{label}</span>` 沒有 id。`{...props}` 在後面，consumer 的 `aria-label`／`aria-labelledby` 會覆寫 | `src/components/filter-bar/FilterBar.tsx`，`FilterBarGroup` |
| `FilterBar.test.tsx` 有一條「omits aria-label when the label is not plain text」，只釘住「不設 `aria-label`」，沒有要求名稱                                                   | 同目錄                                                      |

### 2.5 在地化（寫死的英文）

全庫掃描 `src/components`（`sr-only` 文字、`aria-label`／`title`／`placeholder` 字面值、其他大寫開頭的英文字串，排除測試、story、註解、開發警告）只找到三處：

| 字串                            | 位置                                       | 是否 a11y 字串       | 處理                                   |
| ------------------------------- | ------------------------------------------ | -------------------- | -------------------------------------- |
| `Dismiss`                       | `Alert.tsx` 關閉鈕 `sr-only`               | 是（按鈕名稱）       | D2（revision 2：移到 change B）        |
| `Close`                         | `Toast.tsx` 關閉鈕 `sr-only`               | 是（按鈕名稱）       | D5，改用既有 `toast.close`             |
| `An unexpected error occurred.` | `ErrorBoundary.tsx` `DefaultErrorFallback` | 否（可見的備援文字） | 不在本 change（3.1），沒有合適的既有鍵 |

其餘元件的 a11y 字串都已經走 locale。

### 2.6 測試為什麼沒抓到

- Live region：測試以 `getByRole('alert')` 查詢，等於把錯誤的 role 寫成了規格。
- 名稱：`DatePicker` 只查 `getByRole('dialog')` 存在；`DateRangePicker`、`TenantSwitcher` 沒有開啟狀態的 story，axe 沒看過彈出層；Toast story 要按按鈕才出現 toast。
- 焦點：`CommandPalette.keyboard.test.tsx` 只測方向鍵與 Escape，沒有 Tab 與焦點還原。

### 2.7 本機 consumer 盤點

`/Users/wilson/workspace/work` 下各 repo 主分支 checkout，排除 `node_modules`、`dist`、`.claude/worktrees`，以 grep 估算（單行比對，會低估多行 JSX）：

| Repo                 | 含 `<Alert` 的檔案 | 其中 `variant` 為 `info`／`success` 的使用點 | `<Alert>` 未寫 `variant`（預設 info） | 以 `ByRole('alert')` 查詢的測試或 e2e 檔 | `DateRangePicker` 檔案 | `TenantSwitcher` 檔案 |
| -------------------- | ------------------ | -------------------------------------------- | ------------------------------------- | ---------------------------------------- | ---------------------- | --------------------- |
| ark-crm              | 202                | 40                                           | 3                                     | 3                                        | 5                      | 1                     |
| ark-museum           | 59                 | 35                                           | 3                                     | 13                                       | 1                      | 0                     |
| ark-finance          | 17                 | 5                                            | 1                                     | 0                                        | 0                      | 0                     |
| arkite-admin-starter | 2                  | 1                                            | 0                                     | 0                                        | 1                      | 1                     |

- 以 `ByRole('alert')` 查詢的檔案，抽看的案例幾乎都是錯誤訊息（`variant="destructive"` 或表單錯誤）。可能受影響的是查詢**成功／提示訊息**的案例，例如 ark-crm `forgot-password.ac.test.tsx` 的 `findByRole('alert')`（要看實際對應哪個 `Alert`）、ark-museum `verify-unified-activity.spec.ts` 的 `getByRole('alert').first()`（R1）。
- ark-museum 有 2 處對 `<Alert>` 自己傳 `role`，不受影響（consumer 的 `role` 照樣優先）。
- 沒有找到 consumer 以「Dismiss」或「Open calendar」查詢按鈕，也沒有找到依賴 `calendar-popover`／`calendar-trigger` 的 consumer 測試。

### 2.8 naive 假設會踩的坑

1. **「把 `role="alert"` 換成 `role="status"` 就好」**：`role="status"` 這類 polite live region **必須先存在於 DOM、之後內容才改變**，螢幕閱讀器才會播報；帶著內容一起插入的 `status` 元素，很多組合不會念。`role="alert"` 是例外，插入就念。所以 `Toast` 改成 `status` 時，**容器必須是常駐的 live region**（D4）。`Alert` 由 consumer 決定何時掛載，元件沒有常駐容器可用：動態出現、又必須被念出來的成功訊息，consumer 要自己傳 `role="alert"` 或放進常駐的 live region（D1、R2，文件要寫）。
2. **「可設定的 role 需要新 prop」**：`Alert` 的 `{...props}` 在 `role` 之後，consumer 本來就能覆寫。只要把這件事釘進測試與文件（D1）。`Toast` 沒有 HTML 屬性透傳，不提供覆寫（D3）。
3. **巢狀 live region 可能重複播報**：`Toast` 容器是 polite region，裡面的錯誤 toast 是 `role="alert"`，有些螢幕閱讀器會念兩次。這是常見作法（Chakra、Sonner 都是容器 live region），代價列為 R3，Verify 要人工以 VoiceOver／NVDA 確認。
4. **只加 `aria-modal="true"` 會更糟**：`aria-modal` 告訴輔助科技「對話框外的內容不存在」，但 `CommandDialog` 沒有 focus trap，鍵盤使用者 Tab 出去後，焦點落在輔助科技認為不存在的地方。`aria-modal` 必須和焦點限制、焦點還原一起做（D7）。
5. **`aria-labelledby` 指向 `<input>` 拿到的是值，不是標籤**：accname 對 `aria-labelledby` 引用到的文字框取它的**值**。用 `aria-labelledby="<input id> <month id>"` 想拿到「到期日 December 2026」，實際會是「2026-12-09 December 2026」。欄位名稱必須來自標籤本身（D10）。
6. **`FormLabel` 沒有 id，不能用 `aria-labelledby` 指過去**：也不能替 consumer 的 `<label>` 加 id（改動 consumer 擁有的元素）。只能在開啟時讀 `input.labels` 的文字，放進元件自己的隱藏 `span`（D10）。讀文字時要排除 `aria-hidden` 的必填星號。
7. **`aria-expanded` 不能放在 `<input>` 上**：`textbox` 不支援 `aria-expanded`（axe `aria-allowed-attr`）。`DatePicker`／`DateRangePicker` 的狀態屬性放在日曆鈕上，input 不動（D11、D12）。
8. **`TenantSwitcher` 改成 `role="dialog"` 需要名稱，而 locale 沒有合適的鍵**：新增鍵會改 `ArkiteLocale` 型別（公開 API）。改用 disclosure 模式就不需要名稱（D8）。
9. **只改語意不改焦點**：`TenantSwitcher` 選取後、`CommandDialog` 關閉後焦點都掉到 `body`。只修 role 與屬性，鍵盤使用者仍然迷路（D7、D9）。
10. **`FilterBarGroup` 內部 `aria-labelledby` 會蓋掉 consumer 的 `aria-label`**：accname 中 `aria-labelledby` 優先。consumer 給了 `aria-label` 或 `aria-labelledby` 時，元件不能再輸出內部的 `aria-labelledby`（D15；同第一批坑 3）。
11. **`DateRangePicker` 的日曆鈕改名會打破測試**：用 `aria-labelledby`（自己＋欄位標籤）組出「Open calendar 開始」，**保留** `aria-label="Open calendar"`，`getByLabelText('Open calendar')` 照樣找得到；只有以完整名稱 `getByRole('button', { name: 'Open calendar' })` 精確比對的測試要改（D12）。
12. ~~Alert 關閉鈕改用 `toast.close`，英文名稱會從「Dismiss」變「Close」~~（revision 2 作廢：`Alert` 關閉鈕移到 change B，以專屬鍵 `alert.dismiss` 處理，英文維持「Dismiss」，`focus-composite.style.test.tsx` 不改）。
13. **「Popover 加一個 Title 元件」**：新匯出就是公開 API 變更。consumer 本來就能傳 `aria-labelledby`，缺的是文件與範例（D16）。

## 3. 範圍決策（閘門 A 要拍板的）

| #   | 決策點                                                    | 建議                                                                                                                                                                                                                                                                                                                              | 理由／其他選項                                                                                                                                                                                                                                                                                                                      |
| --- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | `Alert` 的 role                                           | **A：`info`（含預設）、`success` → `role="status"`；`warning`、`destructive`、`error`（已棄用）→ `role="alert"`。consumer 傳的 `role` 一律優先（現況屬性順序，補測試與 JSDoc）。JSDoc 與 `DESIGN.md` 寫明：動態出現、必須被念出來的成功訊息，傳 `role="alert"` 或放進常駐 live region**                                           | 4.1.3：狀態訊息應是 polite。B：維持全部 `alert`，只在文件教 consumer 傳 `role="status"`，零行為改變，但預設仍是錯的。C：新增 `live`／`politeness` prop，公開型別變更，改 Full；而 `role` 覆寫已能達到同樣效果。A 的代價：查詢提示／成功訊息的 consumer 測試要改成 `'status'`（2.7、R1），以及動態成功訊息可能較少被播報（坑 1、R2） |
| D2  | `Alert` 關閉鈕名稱在地化                                  | **（revision 2）移出本 change：由 change B 新增專屬 locale 鍵 `alert.dismiss`（en 維持「Dismiss」）並改 `Alert`。本 change 不碰 `Alert` 關閉鈕的文字與名稱**                                                                                                                                                                      | 協調裁決（orchestrator，2026-12-09）：語意精確、英文名稱不變；新鍵屬公開型別變更，放在本來就是 Full 的 change B。原建議 (b) 沿用 `toast.close` 作廢。B 合併前，`Alert.tsx` 的「Dismiss」是在地化守門測試的明文暫時例外（AC-11、Design 3.8），由 B 移除                                                                              |
| D3  | `Toast`／`AnimatedToast` 的 role                          | **依解析後的 variant：`warning`、`destructive`、`error` → `role="alert"`；`default`、`success`、`info` → `role="status"`。`isLoading` 不影響 role（`toast.loading()` 是 `default`）。不提供覆寫**                                                                                                                                 | 與 D1 同一規則。`ToastProps` 沒有 HTML 屬性透傳，加覆寫就是新 prop                                                                                                                                                                                                                                                                  |
| D4  | `ToastContainer`／`AnimatedToastContainer` 的 live region | **常駐根元素加 `aria-live="polite"`、`aria-relevant="additions text"`、`aria-atomic="false"`；不加 role、不加名稱。toast 增減時根元素是同一個 DOM 節點**                                                                                                                                                                          | 坑 1：沒有常駐容器，改成 `status` 的 toast 可能不會被念。容器本來就常駐（無 toast 時也渲染）。否決：`role="region"`＋`aria-label`（需要新 locale 鍵）；不做容器 live region（`status` 插入不可靠）。巢狀播報風險見坑 3、R3                                                                                                          |
| D5  | `Toast` 關閉鈕名稱                                        | **改用既有 `locale.toast.close`**                                                                                                                                                                                                                                                                                                 | 鍵已存在、`AnimatedToast` 已在用；英文名稱不變                                                                                                                                                                                                                                                                                      |
| D6  | `AnimatedToast` 是否納入                                  | **納入，與 `Toast` 同規則（D3、D4）**                                                                                                                                                                                                                                                                                             | 同一個 store、同一種元件，只修一邊會讓兩個入口行為不同。`AnimatedToastItem` 用未解析的 `variant` 索引，`error` 要和 `destructive` 同樣算 `alert`                                                                                                                                                                                    |
| D7  | `CommandDialog`                                           | **加 `aria-modal="true"`，同時補焦點限制（Tab／Shift+Tab 不離開對話框）與焦點還原（關閉後回到開啟前的焦點元素）。不改成 portal、不改結構**                                                                                                                                                                                        | 坑 4：單獨加 `aria-modal` 讓鍵盤與輔助科技認知不一致。純內部實作，與 `Modal` 行為對齊。其他選項：只加 `aria-modal`（否決）；改用 `Modal` 包 cmdk（結構與樣式大改）                                                                                                                                                                  |
| D8  | `TenantSwitcher` 的彈出層語意                             | **A：disclosure 模式。拿掉 `aria-haspopup`；trigger 加 `aria-controls`（開啟時）；彈出層不加 role；搜尋框 `aria-label` = 實際顯示的 placeholder（`searchPlaceholder ?? locale.tenantSwitcher.searchPlaceholder`）；目前選取的那一項（含「全部租戶」）加 `aria-current="true"`，`renderTenant` 的按鈕也一樣**                      | 不需要新增 locale 鍵、不改型別，按鈕清單本身就是正確語意。B：`role="dialog"`＋名稱，需要新鍵（Full）。C：完整 APG combobox＋listbox（`aria-activedescendant`、方向鍵、`aria-selected`），是重寫，歸第二批以後。`aria-current` 比 `aria-pressed` 合適：這是「一組中的目前項目」，不是可切換的開關                                    |
| D9  | `TenantSwitcher` 的 Escape 與焦點                         | **納入：開啟時在元件內按 Escape 關閉並清空搜尋、焦點回到 trigger；選取後焦點回到 trigger。外點關閉不移動焦點（與現況相同）**                                                                                                                                                                                                      | 坑 9。純內部實作                                                                                                                                                                                                                                                                                                                    |
| D10 | `DatePicker` 彈出層名稱                                   | **`aria-labelledby` = 欄位名稱來源 ＋ `monthLabelId`。欄位名稱來源依序：consumer 的 `aria-labelledby`（原樣沿用其 id）→ consumer 的 `aria-label`（寫進元件自己的隱藏 `span`）→ input 關聯的 `<label>`（開啟時讀 `input.labels` 的文字，排除 `aria-hidden` 子孫，寫進同一個隱藏 `span`）→ 都沒有時只用月份（與現況相同）**         | 坑 5、6。名稱例：「到期日 December 2026」。隱藏 `span` 用 `hidden` 屬性（`aria-labelledby` 可以引用隱藏元素），不影響版面。否決：引用 input id（拿到值）；替 consumer 的 label 加 id                                                                                                                                                |
| D11 | `DatePicker` 日曆鈕                                       | **加 `aria-haspopup="dialog"`、`aria-expanded`（開／關）、`aria-controls`（開啟時指向彈出層 id，關閉時不輸出）。`aria-label` 不變。input 不加**                                                                                                                                                                                   | 稽核漏掉的同類缺陷；坑 7                                                                                                                                                                                                                                                                                                            |
| D12 | `DateRangePicker` input variant                           | **彈出層加 `role="dialog"`，名稱 =「目前欄位的標籤 ＋ 月份」（`resolvedStartLabel`／`resolvedEndLabel`，三種 `labelPlacement` 都一樣）。兩顆日曆鈕各加 `aria-haspopup="dialog"`、`aria-expanded`（自己那一欄開啟時為 true）、`aria-controls`（同上），並以 `aria-labelledby`（自己＋該欄標籤）組出不同的名稱，保留 `aria-label`** | 坑 7、11。名稱例：「Open calendar Start」／「開啟日曆 開始」。不新增 locale 鍵                                                                                                                                                                                                                                                      |
| D13 | `DateRangePicker` calendar variant                        | **彈出層加 `role="dialog"`、`aria-label={locale.dateRangePicker.selectRange}`；trigger 加 `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`（開啟時）。trigger 名稱不變。外部 label 連不到 trigger（`id` 落在根 `div`）不在本 change**                                                                                   | 彈出層用途固定是「選擇日期範圍」，既有鍵正好。trigger 命名要改 `id`／`aria-*` 的落點，屬 consumer 可見的屬性路由變更，和 `Combobox` 命名同一類，建議併入 change B（Q3）                                                                                                                                                             |
| D14 | `LoadingOverlay`                                          | **有 `label`、沒有 `children` 時：`<p>` 加 `useId()` id，`Spinner` 傳 `aria-labelledby` 指向它。沒有 `label` 時不變（名稱 = `locale.spinner.loading`）。有 `children` 時不變**                                                                                                                                                    | 可見文字就是名稱，一個來源。其他選項：`aria-label={label}`＋`<p aria-hidden>`（把可見文字藏起來，瀏覽模式讀不到），否決                                                                                                                                                                                                             |
| D15 | `FilterBarGroup`                                          | **`label` 不是字串時：可見 `span` 加 `useId()` id，群組 `aria-labelledby` 指向它。字串時維持 `aria-label`（不變）。consumer 給了 `aria-label` 或 `aria-labelledby` 時，不輸出內部 `aria-labelledby`**                                                                                                                             | 坑 10。字串情況不動，降低回歸面。也可以一律改用 `aria-labelledby`（機制統一），但會改動字串情況的屬性                                                                                                                                                                                                                               |
| D16 | `PopoverContent` 未命名                                   | **只補文件：JSDoc、`DESIGN.md` 一句、Popover story 全部示範以 `aria-labelledby` 命名，並加一個開啟狀態的 story（play 打開、斷言名稱）。不加預設屬性、不新增 `PopoverTitle` 匯出、不加開發警告**                                                                                                                                   | 坑 13。開發警告會讓既有未命名的 consumer 主控台大量輸出，先以文件引導                                                                                                                                                                                                                                                               |
| D17 | 開啟狀態 story（讓 axe 看得到）                           | **`TenantSwitcher`、`DatePicker`、`DateRangePicker`（兩種 variant）、`Popover`、`Toast`、`AnimatedToast`、`CommandPalette` 的 `Dialog` 各至少一個 story 加 play：打開或觸發、等動畫、斷言 role 與名稱。初始 render 不變。不新增 a11y override**                                                                                   | 沿用第一批 D19 的作法（play 中開啟，autodocs 不被遮住）                                                                                                                                                                                                                                                                             |
| D18 | 版本與 changeset                                          | **`minor` changeset，與第一批合併發版；`MIGRATION.md` 的 v0.25.x → v0.26.0 一節補充。不寫本 change 的 Release 文件**                                                                                                                                                                                                              | role 改變會影響 consumer 測試，依 0.x 慣例走 minor                                                                                                                                                                                                                                                                                  |

### 3.1 明確不在本 change（non-goals）

**change B（第二批，Full）**：`Combobox` 命名、`DataTable` 受控展開、`Steps`、`CollapsibleSection`、`headingLevel`。依本 change 盤點，建議 change B 一併考慮（Q3、Q4）：

- `DateRangePicker` calendar variant 的 trigger 連不到外部 label（`id`／`aria-label` 落在根 `div`），以及 `TenantSwitcher` 的 consumer `aria-label` 落在根 `div` 而非 trigger。
- `Alert` 關閉鈕在地化：新增 `alert.dismiss` locale 鍵（en「Dismiss」），並移除本 change 在地化守門測試對 `Alert.tsx` 的暫時例外（revision 2 裁決，見 D2）。
- `ErrorBoundary` 預設備援文字「An unexpected error occurred.」在地化（需要新鍵）。

**change C**：`AdminLayout`、`PageHeader`、`Sidebar`、`BulkActionBar`、`Table` sticky。本 change 不改這些檔案；`AdminLayout` 只是渲染 `ToastContainer`，會自動得到 D4 的 live region。

**其他不做**

- `TenantSwitcher` 改成完整 combobox／listbox（D8-C）。
- `LoadingOverlay` 讓背景 `inert` 或加 `aria-busy`。
- `Toast` 自動消失的時間限制（WCAG 2.2.1）與暫停。
- `Toast` 按鈕缺 `type="button"`（不在表單內，無行為影響）。
- `DatePicker`／`DateRangePicker` 的鍵盤格狀導覽差異（`DateRangePicker` 沒有 `useGridKeyboard`）。
- `PopoverContent` 的 Title 元件或預設命名（D16）。

## 4. 驗收條件

用語：

- **錯誤層級 variant**：`warning`、`destructive`、`error`（已棄用，等同 `destructive`）。**一般層級 variant**：其餘（`Alert` 的 `info`、`success`；`Toast` 的 `default`、`success`、`info`）。
- **彈出層**：日期選擇器、`TenantSwitcher` 開啟時顯示的浮動面板元素。
- **基準**：`335d9b8`。
- 每條 AC 的「名稱」指 accessible name，以 Testing Library 的 `getByRole(role, { name })` 或 `toHaveAccessibleName` 判定。

### 4.1 S1 Live region 與關閉鈕在地化（bug：三欄）

| 現行行為                                                                                                                             | 預期行為                                                                                                                                                                 | 不得改變的行為                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alert`、`Toast`、`AnimatedToast` 所有 variant 都是 `role="alert"`；Toast 容器沒有 live 屬性；`Toast` 關閉鈕念「Close」，不隨 locale | 一般層級為 `role="status"`、錯誤層級為 `role="alert"`；`Alert` 的 consumer `role` 優先；Toast 容器是常駐 polite live region；`Toast` 關閉鈕名稱來自 `locale.toast.close` | `Alert` 關閉鈕的文字與名稱（「Dismiss」，由 change B 處理）；樣式 class、圖示、`ref`、`onClose`／`onDismiss`、自動消失與 200ms 退場、`action` 按鈕、位置、`toast` API 與 store、`ImperativeToastContainer`、`useToast`／`useAnimatedToast` 的行為與回傳值 |

- **AC-01** `[property]` FOR ANY `Alert` 的 `variant`（`info`、`success`、`warning`、`destructive`、`error`、未指定）× `dismissible` × `icon` × 有無 `title`，WHEN 渲染且 consumer 沒有傳 `role` THE SYSTEM SHALL 使根元素的 `role` 為：一般層級（含未指定）→ `status`，錯誤層級 → `alert`；且整個渲染結果中恰好一個帶 `role="status"` 或 `role="alert"` 的元素。
- **AC-02** `[property]` FOR ANY `variant` × consumer `role`（`alert`、`status`、`note`、`region`），WHEN consumer 傳入 `role` THE SYSTEM SHALL 使根元素的 `role` 等於 consumer 的值。
- **AC-03**（removed，revision 2）原為「`Alert` 關閉鈕名稱等於 `locale.toast.close`」。`Alert` 關閉鈕在地化移到 change B（D2）；本 change 期間 `Alert` 關閉鈕名稱維持「Dismiss」，由 AC-04 守住。
- **AC-04**（不得改變）WHEN `Alert` 渲染 THE SYSTEM SHALL 與基準相同：根元素與各子元素的 `className` 字串；`ref` 指向根元素；點關閉鈕呼叫 `onClose` 一次，只有 `onDismiss` 時呼叫它；關閉鈕的 `sr-only` 文字為「Dismiss」且不隨 locale 改變（revision 2：留給 change B）；`variant="error"`／`onDismiss` 的棄用警告。`Alert.test.tsx` 中以 `getByRole('alert')` 查詢 `info`／`success`／預設 variant 的斷言改為 `getByRole('status')`，其餘斷言不改即通過。
- **AC-05** `[property]` FOR ANY `Toast` 的 `variant`（`default`、`success`、`info`、`warning`、`destructive`、`error`、未指定）× `isLoading` × 有無 `action`，WHEN 渲染 THE SYSTEM SHALL 使根元素的 `role` 為：錯誤層級 → `alert`，其餘（含未指定與 `isLoading`）→ `status`。
- **AC-06** WHEN 經 `toast.success()`、`toast.info()`、`toast.show()`、`toast.loading()` 新增 toast 到已渲染的 `ToastContainer` THE SYSTEM SHALL 使該 toast 為 `role="status"`；經 `toast.error()`、`toast.warning()`、`toast.fromError()` 新增時為 `role="alert"`。`AnimatedToastContainer` 搭配 `useAnimatedToast()` 的 `success`／`info`／`error`／`warning` 同樣依此對應，`addToast({ variant: 'error' })` 為 `alert`。
- **AC-07** WHEN `ToastContainer` 或 `AnimatedToastContainer` 在 store 沒有任何 toast 時渲染 THE SYSTEM SHALL 使其根元素存在於文件中，且帶 `aria-live="polite"`、`aria-relevant="additions text"`、`aria-atomic="false"`，沒有 `role` 屬性；WHEN 之後新增兩個 toast、再關閉其中一個 THE SYSTEM SHALL 使根元素始終是同一個 DOM 節點（參照相等），toast 元素都是它的後代。`ImperativeToastContainer` 同樣成立。
- **AC-08** WHEN `Toast`（以及 `AnimatedToast` 的項目）渲染 THE SYSTEM SHALL 使關閉鈕名稱等於目前 locale 的 `toast.close`（en「Close」、zh-TW「關閉」、覆寫值）。
- **AC-09**（不得改變）WHEN `Toast`／`ToastContainer`／`AnimatedToastContainer` 渲染與操作 THE SYSTEM SHALL 與基準相同：各元素 `className` 字串（含 `ToastContainer` 的位置 class 與 `className`）；`duration` 到期後先套退場 class、200ms 後呼叫 `onClose`；點關閉鈕同上；`action.onClick` 呼叫一次；`ToastContainer` 的 forwarded `ref` 指向根元素；`useToast()`／`useAnimatedToast()` 回傳物件的鍵集合不變。`Toast.test.tsx` 的 `accepts a custom className`、`renders toasts added via the imperative API`、`ImperativeToastContainer` 三處、`src/theme/elevation.style.test.tsx` 的 `Toast` 由 `getByRole('alert')` 改為 `getByRole('status')`，其餘斷言不改即通過。
- **AC-10** WHEN `storybook` project 執行 THE SYSTEM SHALL 使 `Alert` 全部 story，以及 `Toast`、`AnimatedToast` 各至少一個在 play 中觸發一則一般層級與一則錯誤層級 toast、斷言兩者 role 的 story，回報 0 個 violation；`a11y-overrides.test.ts` 的 `EXPECTED` 不變。
- **AC-11**（revision 2 調整）WHEN 執行新的在地化守門測試（掃描 `src/components/**/*.tsx`，排除測試與 story）THE SYSTEM SHALL 通過，且除了允許清單中唯一一項暫時例外（`src/components/alert/Alert.tsx` 的 `Dismiss`，清單註明「pending change B: alert.dismiss」，由 change B 移除）之外，沒有任何 `sr-only` 元素直接包英文字面值、沒有英文字面值的 `aria-label`／`title` 屬性；IF 把 `Toast` 的關閉鈕文字暫時改回字面值 `Close`，或在 `Alert.tsx` 以外的元件新增 `sr-only` 英文字面值 THEN THE SYSTEM SHALL 使該測試失敗（Verify 以突變確認）；IF 允許清單中的檔案已不含該字面值 THEN THE SYSTEM SHALL 使測試失敗並提示移除過期例外（避免 change B 合併後例外殘留）。

### 4.2 S2 彈出層語意：`CommandDialog`、`TenantSwitcher`（bug：三欄）

| 現行行為                                                                                                                                                          | 預期行為                                                                                                                                                                                                          | 不得改變的行為                                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CommandDialog` 沒有 `aria-modal`，Tab 可離開，關閉後焦點掉到 `body`；`TenantSwitcher` 宣稱 listbox、選取無狀態、搜尋框無名稱、Escape 無效、選取後焦點掉到 `body` | `CommandDialog` 為 modal：`aria-modal="true"`、焦點不離開、關閉還原焦點；`TenantSwitcher` 為 disclosure：無 `aria-haspopup`、有 `aria-controls`、選取項 `aria-current`、搜尋框有名稱、Escape 關閉、焦點回 trigger | `CommandDialog`：名稱、開啟聚焦搜尋框、Escape／遮罩關閉的開關、cmdk 鍵盤行為、DOM 位置；`TenantSwitcher`：外點關閉、搜尋與 `onSearch`、選取回呼、載入、樣式 |

- **AC-20** WHEN `CommandDialog` 以 `open` 渲染 THE SYSTEM SHALL 使 `role="dialog"` 元素帶 `aria-modal="true"`，名稱等於目前 locale 的 `commandPalette.label`。
- **AC-21** WHILE `CommandDialog` 開啟，WHEN 焦點在對話框內最後一個可聚焦元素按 Tab，或在第一個可聚焦元素按 Shift+Tab THE SYSTEM SHALL 使焦點仍在對話框元素內（分別移到第一個／最後一個可聚焦元素）；WHEN 對話框內只有搜尋框可聚焦 THE SYSTEM SHALL 使 Tab 與 Shift+Tab 後焦點仍在搜尋框。在 `keyboard-browser` project 以真實按鍵驗證。
- **AC-22** WHEN `CommandDialog` 由開啟變為關閉（Escape、點遮罩、或 consumer 把 `open` 改成 false）THE SYSTEM SHALL 把焦點移回開啟前擁有焦點的元素；IF 該元素已不在文件中 THEN THE SYSTEM SHALL 不移動焦點、不丟出例外。
- **AC-23**（不得改變）WHEN `CommandDialog` 開啟與操作 THE SYSTEM SHALL 與基準相同：開啟時焦點在 `[cmdk-input]`；`closeOnEscape={false}` 時 Escape 不關閉、`closeOnBackdropClick={false}` 時點遮罩不關閉；`onClose` 優先於已棄用的 `onOpenChange`；`className` 與 forwarded `ref` 落在對話框元素；對話框不 portal（仍是渲染位置的後代）。`CommandPalette.test.tsx`、`CommandPalette.keyboard.test.tsx` 既有斷言不改即通過。
- **AC-24** WHEN `TenantSwitcher` 渲染 THE SYSTEM SHALL 使 trigger 沒有 `aria-haspopup` 屬性，`aria-expanded` 關閉時為 `"false"`、開啟時為 `"true"`；WHEN 開啟 THE SYSTEM SHALL 使 trigger 的 `aria-controls` 指向彈出層元素的 id（`document.getElementById` 找得到且就是彈出層）；WHEN 關閉 THE SYSTEM SHALL 使 trigger 沒有 `aria-controls`。兩個 `TenantSwitcher` 同時開啟時 id 不同。
- **AC-25** WHEN `TenantSwitcher` 開啟 THE SYSTEM SHALL 使彈出層內沒有 `role="listbox"`、`role="option"` 的元素；搜尋框名稱等於畫面上的 placeholder（有 `searchPlaceholder` 時為它，否則為目前 locale 的 `tenantSwitcher.searchPlaceholder`），`placeholder` 屬性值不變。
- **AC-26** `[property]` FOR ANY 租戶清單（0 到 6 筆）× `value`（`null`、清單中某筆、不在清單中的租戶）× `showAllOption` × 有無 `renderTenant` × 搜尋字串，WHEN 開啟 THE SYSTEM SHALL 使：`value` 對應的選項按鈕（`value` 為 `null` 且 `showAllOption` 時為「全部租戶」按鈕）帶 `aria-current="true"`，其他選項按鈕都沒有 `aria-current`；`value` 不在目前顯示的選項中時，沒有任何按鈕帶 `aria-current`。
- **AC-27** WHILE `TenantSwitcher` 開啟，WHEN 焦點在搜尋框或任一選項上按 Escape THE SYSTEM SHALL 關閉彈出層、清空搜尋字串（重新開啟時搜尋框為空）、焦點移到 trigger；WHEN 以點擊或 Enter 選取任一選項 THE SYSTEM SHALL 呼叫 `onChange` 一次、關閉彈出層、焦點移到 trigger。WHEN 點擊元件外部關閉 THE SYSTEM SHALL 不移動焦點（與基準相同）。
- **AC-28**（不得改變）WHEN `TenantSwitcher` 渲染與操作 THE SYSTEM SHALL 與基準相同：外點關閉並清空搜尋；本地過濾（名稱與 slug）與 `onSearch` 呼叫；`onChange` 優先於已棄用的 `onSelect`；`loading` 顯示 `Spinner`；空清單訊息；trigger 與選項的 `className` 字串；`renderTenant(tenant, selected)` 的參數。`TenantSwitcher.test.tsx` 既有斷言不改即通過。
- **AC-29** WHEN `storybook` project 執行 THE SYSTEM SHALL 使 `TenantSwitcher` 的 `WithSelected` story（play 中打開，斷言 `aria-expanded="true"`、搜尋框名稱、選取項 `aria-current`）與 `CommandPalette` 的 `Dialog` story（play 中以按鈕或快捷鍵打開，斷言 `aria-modal`）回報 0 個 violation；`EXPECTED` 不變（`overlay/CommandPalette.stories.tsx#default` 既有項目保留）。

### 4.3 S3 日期選擇器（bug：三欄）

| 現行行為                                                                                                                      | 預期行為                                                                                                                                       | 不得改變的行為                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `DatePicker` 彈出層名稱只有月份、日曆鈕沒有狀態；`DateRangePicker` 彈出層沒有 role 與名稱、兩顆日曆鈕名稱相同、觸發鈕沒有狀態 | 彈出層都是 `role="dialog"`，名稱含欄位用途；所有觸發鈕帶 `aria-haspopup="dialog"`、`aria-expanded`、開啟時 `aria-controls`；兩顆日曆鈕名稱不同 | input 的屬性與名稱；非 modal（無 `aria-modal`）；開關、選取、鍵盤導覽、焦點行為；`data-testid`；calendar variant trigger 的名稱；版面與 class |

- **AC-30** WHEN `DatePicker` 渲染 THE SYSTEM SHALL 使日曆鈕帶 `aria-haspopup="dialog"`，關閉時 `aria-expanded="false"`、沒有 `aria-controls`；WHEN 彈出層開啟（不論由日曆鈕或 input 取得焦點開啟）THE SYSTEM SHALL 使日曆鈕 `aria-expanded="true"`、`aria-controls` 指向 `role="dialog"` 彈出層的 id。日曆鈕的 `aria-label` 仍為目前 locale 的 `datePicker.openCalendar`；`<input>` 沒有 `aria-expanded`、`aria-haspopup`、`aria-controls`。
- **AC-31** WHEN `DatePicker` 放在 `<FormField label="到期日"><FormControl><DatePicker /></FormControl></FormField>` 中，`value` 為 2026-12-09、en locale，開啟彈出層 THE SYSTEM SHALL 使彈出層名稱為「到期日 December 2026」；WHEN `FormField` 有 `required`（標籤含 `aria-hidden` 星號）THE SYSTEM SHALL 使名稱不含「\*」。
- **AC-32** WHEN `DatePicker` 開啟，欄位名稱來源依序為：(1) consumer 傳 `aria-labelledby="ext"`（文件中 `#ext` 文字為「外部標籤」）→ 名稱「外部標籤 <月份>」，彈出層的 `aria-labelledby` 以 `ext` 開頭；(2) 否則 consumer 傳 `aria-label="生日"` → 名稱「生日 <月份>」；(3) 否則有 `<label for>` 關聯 → 名稱「<標籤文字> <月份>」；(4) 都沒有 → 名稱「<月份>」（與基準相同）。四種情況各一條測試。
- **AC-33** `[property]` FOR ANY `DatePicker` 的名稱來源組合（consumer `aria-labelledby`／`aria-label`／`<label for>` 各自有無、標籤含或不含 `aria-hidden` 子孫）× `value`（有／無），WHEN 開啟 THE SYSTEM SHALL 使：彈出層 `aria-labelledby` 的每個 token 都以 `document.getElementById` 找得到；名稱以月份文字結尾；元件新增的隱藏名稱元素帶 `hidden` 屬性，不佔版面（`offsetHeight` 為 0）。
- **AC-34**（不得改變）WHEN `DatePicker` 渲染與操作 THE SYSTEM SHALL 與基準相同：彈出層沒有 `aria-modal`；日曆鈕開啟時焦點移到選取日（或今天）；input 取得焦點時開啟；Escape／選取後焦點回 input 且不立即重開；`aria-invalid`、`aria-describedby` 合併；月份文字元素的文字與 `className`；彈出層的 `className`。`DatePicker.test.tsx`、`DatePicker.keyboard.test.tsx` 既有斷言不改即通過。
- **AC-35** WHEN `DateRangePicker`（`variant="input"`）的開始欄位彈出層開啟 THE SYSTEM SHALL 使彈出層為 `role="dialog"`，名稱為「<開始欄位標籤> <月份>」（預設 en「Start December 2026」；`startLabel="入住"` 時為「入住 December 2026」）；結束欄位同理用結束欄位標籤。`labelPlacement` 為 `top`、`inside`、`none` 時都成立。
- **AC-36** WHEN `DateRangePicker`（`variant="input"`）渲染 THE SYSTEM SHALL 使兩顆日曆鈕都帶 `aria-haspopup="dialog"`、`aria-label` 仍為 `datePicker.openCalendar`，名稱分別為「<openCalendar> <開始欄位標籤>」與「<openCalendar> <結束欄位標籤>」（en 預設「Open calendar Start」「Open calendar End」，zh-TW「開啟日曆 開始」「開啟日曆 結束」），兩者不同；WHEN 某一欄的彈出層開啟 THE SYSTEM SHALL 只有該欄日曆鈕 `aria-expanded="true"` 且 `aria-controls` 指向彈出層，另一顆 `aria-expanded="false"`、沒有 `aria-controls`；關閉時兩顆都是 `"false"`、都沒有 `aria-controls`。
- **AC-37** WHEN `DateRangePicker`（`variant="calendar"`）渲染 THE SYSTEM SHALL 使 trigger 帶 `aria-haspopup="dialog"`，關閉時 `aria-expanded="false"`、沒有 `aria-controls`；WHEN 開啟 THE SYSTEM SHALL 使 trigger `aria-expanded="true"`、`aria-controls` 指向彈出層，彈出層（`data-testid="calendar-popover"`）為 `role="dialog"`，名稱等於目前 locale 的 `dateRangePicker.selectRange`。trigger 的名稱（目前值或 `selectRange`）與基準相同。
- **AC-38** `[property]` FOR ANY `DateRangePicker` 的 `variant` × `labelPlacement` × 開啟中的欄位（無、開始、結束）× 受控／非受控 `open`，WHEN 渲染 THE SYSTEM SHALL 使所有 `aria-labelledby`、`aria-controls` token 都以 `document.getElementById` 找得到；開啟時恰好一個 `role="dialog"` 且名稱非空；兩個 `DateRangePicker` 同頁時 id 不重複。
- **AC-39**（不得改變）WHEN `DateRangePicker` 渲染與操作 THE SYSTEM SHALL 與基準相同：彈出層沒有 `aria-modal`；`data-testid` `calendar-popover`、`calendar-trigger`；input 的 `id`、`aria-label`、`placeholder`、`title`、`aria-invalid`、`aria-describedby`；trigger 的 `aria-invalid`、`aria-describedby`；範圍選取、`onChange`、`onOpenChange`、清除；各元素 `className`。`DateRangePicker.test.tsx` 既有斷言不改即通過。
- **AC-40** WHEN `storybook` project 執行 THE SYSTEM SHALL 使 `DatePicker` 至少一個（含 `FormField` 標籤者）、`DateRangePicker` 的 input variant 與 calendar variant 各至少一個 story 在 play 中開啟彈出層並斷言 role 與名稱，回報 0 個 violation；初始 render 為關閉；`EXPECTED` 不變。

### 4.4 S4 可見標籤接到名稱：`LoadingOverlay`、`FilterBarGroup`、`PopoverContent` 文件（bug：三欄）

| 現行行為                                                                                                             | 預期行為                                                                                               | 不得改變的行為                                                                                  |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `LoadingOverlay` 的 `label` 沒有成為狀態名稱；`FilterBarGroup` 的 ReactNode 標籤沒有成為群組名稱；Popover 無命名文件 | 狀態名稱為可見的 `label`；群組名稱為可見標籤的文字；consumer 的命名優先；Popover 文件與 story 示範命名 | 沒有 `label`／字串標籤時的屬性與名稱；`children` 自訂內容；class；`PopoverContent` 的執行期 DOM |

- **AC-50** WHEN `LoadingOverlay` 以 `label="儲存中"`、沒有 `children` 渲染 THE SYSTEM SHALL 使文件中恰好一個 `role="status"` 元素，名稱為「儲存中」，且以 `aria-labelledby` 指向畫面上顯示「儲存中」的元素；該文字仍可見。`fullscreen` 為 true 時同樣成立。
- **AC-51**（不得改變）WHEN `LoadingOverlay` 沒有 `label` THE SYSTEM SHALL 使 `role="status"` 的名稱為目前 locale 的 `spinner.loading`；WHEN 有 `children` THE SYSTEM SHALL 不渲染 `Spinner` 與 `label`；`open={false}` 時不渲染；各元素 `className` 與基準相同。`LoadingOverlay.test.tsx`、`Spinner` 測試既有斷言不改即通過。
- **AC-52** WHEN `FilterBarGroup` 的 `label` 是 ReactNode（例如 `<><Icon aria-hidden /> 期間</>`）THE SYSTEM SHALL 使 `role="group"` 元素名稱為「期間」，以 `aria-labelledby` 指向可見的標籤元素，沒有 `aria-label`；WHEN `label` 是字串「Period」THE SYSTEM SHALL 使群組帶 `aria-label="Period"`、沒有 `aria-labelledby`（與基準相同）。
- **AC-53** `[property]` FOR ANY `label`（字串／ReactNode）× consumer `aria-label`（有／無）× consumer `aria-labelledby`（有／無，指向存在的元素），WHEN 渲染 THE SYSTEM SHALL 使：consumer 給了 `aria-labelledby` 時群組的 `aria-labelledby` 恰為 consumer 的值；consumer 只給 `aria-label` 時群組帶該 `aria-label` 且沒有 `aria-labelledby`；都沒給時依 AC-52；群組名稱永遠非空。
- **AC-54**（不得改變）WHEN `FilterBarGroup` 渲染 THE SYSTEM SHALL 使群組與標籤、內容容器的 `className` 與基準相同；`FilterBar.test.tsx` 既有斷言（含「omits aria-label when the label is not plain text」）不改即通過。
- **AC-55** WHEN 閱讀 `PopoverContent` 的 JSDoc 與 `DESIGN.md` 的 overlay 規則 THE SYSTEM SHALL 寫明「內容是 `role="dialog"`，請以 `aria-labelledby`（指向內容中的標題）或 `aria-label` 命名」並附範例；`src/stories/overlay/Popover.stories.tsx` 的每個 `PopoverContent` 都有 `aria-labelledby` 或 `aria-label`，且至少一個 story 在 play 中打開並斷言 `getByRole('dialog', { name })`，`storybook` project 0 個 violation。
- **AC-56**（不得改變）WHEN `PopoverContent` 在 consumer 沒有傳命名屬性時渲染 THE SYSTEM SHALL 不新增任何屬性（DOM 屬性集合與基準相同），不輸出開發警告；`Popover` 既有測試不改即通過。

### 4.5 S5 文件、生成檔、發版

- **AC-60** WHEN 執行 `src/api-surface.test.ts` THE SYSTEM SHALL 使 `api-report.txt` 與基準逐字相同（revision 2：`alert.dismiss` 鍵由 change B 新增，不在本 change）。
- **AC-61** WHEN 執行 `pnpm build` THE SYSTEM SHALL 重新產生 `llms.txt`／`llms-full.txt`，提交的版本與產生結果一致；`bundle-isolation.txt` 不變。
- **AC-62** WHEN 檢查 `.changeset/` THE SYSTEM SHALL 有一個 `minor` changeset，列出：`Alert` 一般層級改為 `role="status"`（查詢提示／成功訊息的測試改用 `'status'`；需要立即播報的動態訊息傳 `role="alert"`）、`Toast`／`AnimatedToast` 一般層級改為 `role="status"` 且容器成為 polite live region、`Toast` 關閉鈕走 locale（`Alert` 關閉鈕在地化由 change B 的 changeset 記載）、`CommandDialog` 的 `aria-modal`／焦點限制／焦點還原、`TenantSwitcher` 改為 disclosure（不再有 `aria-haspopup="listbox"`）與 `aria-current`／Escape／焦點回 trigger、日期選擇器的 `role="dialog"` 與名稱與觸發鈕狀態、`DateRangePicker` 日曆鈕名稱、`LoadingOverlay`／`FilterBarGroup` 名稱、`PopoverContent` 命名建議。`pnpm verify-changesets` 通過。
- **AC-63** WHEN 閱讀 `src/stories/docs/Accessibility.mdx` THE SYSTEM SHALL 在「Enforced by CI」表找到兩列：「狀態訊息為 `status`、警報為 `alert`，Toast 容器是常駐 live region」與「彈出層（日期選擇器、租戶切換器、命令面板、Popover 範例）有 role、名稱與觸發鈕狀態」，並寫出執行方式；`MIGRATION.md` 的 v0.25.x → v0.26.0 一節有對應內容，同 AC-62。
- **AC-64** WHEN 執行 `src/theme/focus-source.test.ts` THE SYSTEM SHALL 通過，例外表不新增項目；`src/theme/focus-composite.style.test.tsx` 不改即通過（revision 2：`Alert` 關閉鈕名稱維持「Dismiss」）。
- **AC-65** WHEN 執行 `src/stories/a11y-overrides.test.ts` THE SYSTEM SHALL 不改即通過（`EXPECTED` 不新增、不修改）。

所有既有測試 project（`unit`、`keyboard-browser`、`style-browser`、`storybook`）、`pnpm lint`、`pnpm typecheck`、`pnpm build` 通過，是每條 AC 的前提，不另列。AC 中列明要修改的既有斷言（AC-04、AC-09）以外，既有斷言一律不改。

## 5. 資安觸發標注

無。全部是瀏覽器端元件的 ARIA 語意、live region 與焦點，不涉及認證／token（§3）、資源存取控制（§2.1）、CI 憑證（十三）、CSRF（十四）、上傳／webhook（十五）、AI/LLM（十六）。`TenantSwitcher` 只呈現 consumer 傳入的清單，租戶權限仍由 consumer 決定，本 change 不碰選取回呼。

## 6. 風險／未決

- **R1 consumer 測試以 `alert` 查詢提示／成功訊息**：2.7 中以 `ByRole('alert')` 查詢的 16 個檔案，抽看多數是錯誤訊息；查詢成功／提示訊息者要改成 `'status'`。Toast 的成功通知若被 e2e 以 `alert` 查詢也要改。changeset 寫明。
- **R2 動態插入的 `status` 不一定被播報**：`Alert` 一般層級改 `status` 後，表單送出後才出現的成功 `Alert` 在部分螢幕閱讀器可能不念（坑 1）。D1 的文件指引是緩解；閘門 A 若認為這比「插話」更糟，可改選 D1-B。
- **R3 巢狀 live region 重複播報**：Toast 容器（polite）內的錯誤 toast（`alert`）可能被念兩次。Verify 以 VoiceOver＋Safari、NVDA＋Chrome 人工確認並記錄；若重複播報嚴重，回 Design 修訂（例如錯誤 toast 改由獨立的 assertive 容器呈現）。
- **R4 `input.labels` 讀取時機**：`DatePicker` 在開啟時讀標籤文字；標籤在開啟後才改變（少見）時名稱不會更新，直到下次開啟。列為已知限制。
- **R5 `TenantSwitcher` 拿掉 `aria-haspopup`**：依賴 `aria-haspopup="listbox"` 的 consumer 測試會失效；本機沒找到。
- **R6 `CommandDialog` 焦點限制與 consumer 自訂內容**：consumer 在對話框內放其他可聚焦元素時，Tab 在其間循環（預期行為）。
- **R7 與 change B／C 的檔案重疊**：見 Plan「檔案重疊」。本 change 不改 B／C 範圍的元件檔；共用的是 `DESIGN.md`、`Accessibility.mdx`、`MIGRATION.md`、`.changeset/`。`src/locale/*` 與 `Alert.tsx` 關閉鈕由 change B 改；本 change S1 也改 `Alert.tsx`（role），兩者同檔不同段落，後合併者 rebase。
- **舊資料相容**：無資料層。

## 7. 待問清單

| #   | 問題                                                                                                                                                     | 建議                                                                                                 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Q1  | D1：`Alert` 的 `info`／`success` 改成 `role="status"`，接受少數 consumer 測試要改，以及動態成功訊息需 consumer 自行傳 `role="alert"` 的取捨嗎？          | 接受（A）                                                                                            |
| Q2  | D2：`Alert` 關閉鈕在地化的作法？                                                                                                                         | **已裁決（revision 2）**：移到 change B，新增 `alert.dismiss`（英文維持「Dismiss」），本 change 不碰 |
| Q3  | `DateRangePicker` calendar variant trigger 與 `TenantSwitcher` trigger 無法以外部 label／consumer `aria-label` 命名（屬性落在根 `div`），併入 change B？ | 併入 change B（與 `Combobox` 命名同類）                                                              |
| Q4  | `ErrorBoundary` 預設備援文字「An unexpected error occurred.」需要新 locale 鍵才能在地化，併入 change B？                                                 | 併入 change B                                                                                        |
| Q5  | D7、D9：`CommandDialog` 焦點限制／還原與 `TenantSwitcher` Escape／焦點回 trigger 超出稽核字面，納入本 change？                                           | 納入（不做的話 `aria-modal` 與 disclosure 語意不成立）                                               |

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                             | 受影響下游                                                |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                                             | —                                                         |
| 2        | 2026-12-09 | 閘門 A 通過（全採建議值；Q1 接受 `status`、Q5 納入焦點處理、Q3／Q4 移到 change B）。協調裁決：`Alert` 關閉鈕在地化移出本 change，由 change B 以 `alert.dismiss` 處理；D2 改寫、AC-03 removed、AC-04／AC-11／AC-60／AC-62／AC-64 調整、坑 12 作廢 | Design 3.3、3.8、第 5、8 節；Plan S1、檔案重疊、readiness |
