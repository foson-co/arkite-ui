# 00 Proposal：DateRangePicker 日曆彈出層命名、對話框 SSR 不丟錯

revision: 1

來源：0.26.0 驗證的兩項觀察（見 README）。本 change **只修缺陷，不新增功能 API**。兩項都已對照程式碼與實際執行查證；查證時發現第二項的範圍比觀察記錄的大（2.2），一併納入並附證據。base：`e58f2fc`（main，v0.26.0）。

## 1. 需求理解

### 1.1 使用情境

- **日期區間彈出層聽不出是哪個欄位**：報表篩選列放兩個 `DateRangePicker variant="calendar"`，標籤分別是「統計期間」「比較期間」。trigger 的名稱已經正確（「統計期間 2026-12-01 ~ 2026-12-09」，0.26.0 api-extensions D26）。但按下去打開的彈出層，兩個都念「Select date range，對話框」，螢幕閱讀器使用者進到日曆後無法確認自己在改哪一個期間。同一頁的 `DatePicker` 會念「到期日 December 2026」，`DateRangePicker` 的 input variant 會念「Start December 2026」，只有 calendar variant 不一致。
- **Next.js／Remix 的 SSR 頁面直接 500**：consumer 在伺服器端渲染的頁面放了 `AnimatedModal`（關閉狀態），或一個 `open` 由 URL query 決定、初始即開啟的 `Modal`／`ConfirmDialog`（例如「`?confirm=delete` 進來就跳確認框」）。伺服器端渲染時元件呼叫 `createPortal(…, document.body)`，伺服器沒有 `document`，整頁丟 `ReferenceError: document is not defined`。consumer 目前只能自己包 `dynamic(() => import(…), { ssr: false })` 或「mounted 之後才渲染」的 wrapper。

### 1.2 為什麼有價值

- 命名：WCAG 2.1 AA 4.1.2 Name, Role, Value 與 2.4.6 Headings and Labels。有無障礙採購要求的客戶逐項檢查時，「同頁兩個彈出層同名」是會被記的項目；元件庫已經有欄位名稱，修在元件庫等於一次修好所有 consumer。0.26.0 已建好共用機制（`src/utils/label-text.ts`、`src/utils/trigger-naming.ts`、`src/utils/use-has-label.ts`），這次是補上最後一個沒接上的彈出層。
- SSR：`@arkite-ui/core` 的 peer 允許 React 18／19，Ark 產品有 SSR 的 consumer（`AdminLayout` 已有 `layout-contract.ssr.acceptance.test.tsx` 守 SSR）。對話框是 SSR 頁面最常見的元件之一，「放進去就 500」是阻斷級的體驗；修在元件庫可以拿掉各 consumer 的 workaround。

### 1.3 期望結果

- `DateRangePicker` calendar variant 的彈出層名稱帶欄位名稱，與 `DatePicker` 的「<欄位名稱> <情境>」同一結構；沒有任何欄位名稱來源時與 0.26.0 完全相同。
- 對話框家族（`Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`，以及包 `Modal` 的 `ConfirmDialog`／`DeleteConfirmDialog`）在任何 `open`／`keepMounted` 組合下伺服器端渲染都不丟錯、不印 `console.error`；hydration 無 mismatch；hydration 後開啟中的對話框才出現，行為與 client 端直接開啟相同。
- 純 client 端（不經 SSR）的行為與 0.26.0 相同，包含「開啟中的對話框在第一次 commit 就在 DOM」。
- `api-report.txt` 逐字不變（AC-40）。

## 2. 現況與落差

### 2.1 `DateRangePicker` calendar variant 彈出層名稱

| 現況                                                                                                                                                                                                                                                                                                                                                                                   | 證據                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| calendar variant 彈出層是 `<div role="dialog" id={popoverId} aria-label={locale.dateRangePicker.selectRange} data-testid="calendar-popover">`，名稱固定是 locale 字串，與欄位無關                                                                                                                                                                                                      | `src/components/date-picker/DateRangePicker.tsx`，`renderDualMonthCalendar` 的 return                                                  |
| trigger 已經用 `resolveTriggerNaming`（`src/utils/trigger-naming.ts`）命名：consumer `aria-labelledby` > `aria-label` > `id`＋`<label for>`（`useHasLabel`）> 只有值。**`resolveTriggerNaming` 已經回傳彈出層命名（`popup`、`nameSpan`），calendar variant 沒有用**；呼叫時也沒有傳 `labelText`、`fallbackName`                                                                        | `DateRangePicker` calendar variant render 區段的 `resolveTriggerNaming` 呼叫；對照 `Combobox.tsx` 用 `naming.popup`／`naming.nameSpan` |
| `DatePicker` 彈出層名稱「<欄位名稱> <月份>」：consumer `aria-labelledby` 原樣引用，否則 `aria-label`，否則開啟時以 `labelText(inputRef.current)` 讀 `<label>` 文字（排除 `aria-hidden` 星號），放進隱藏 `<span hidden title>`；沒有來源時只有月份                                                                                                                                      | `src/components/date-picker/DatePicker.tsx`，`DatePicker` 的 `consumerLabelledBy`／`labelName`／`dialogLabelledBy`                     |
| `Combobox` 彈出層名稱只有欄位名稱（沒有來源時是 placeholder），以同一組 helper 實作                                                                                                                                                                                                                                                                                                    | `src/components/combobox/Combobox.tsx`，`triggerLabelText`、`naming.popup`                                                             |
| input variant 彈出層「<開始／結束欄位標籤> <月份>」，以隱藏 `<span hidden title>`（`startNameId`／`endNameId`）＋月份 span 命名                                                                                                                                                                                                                                                        | `DateRangePicker.tsx` input variant 的 `startNameId`、`monthLabelId`                                                                   |
| 0.26.0 文件明寫 calendar variant 名稱是「Select date range」：`MIGRATION.md` v0.25.x → v0.26.0 第 8 列、`src/stories/docs/Accessibility.mdx` 的 Enforced by CI 表                                                                                                                                                                                                                      | 兩檔                                                                                                                                   |
| 斷言「Select date range」的既有測試：`DateRangePicker.test.tsx`（`makes the calendar variant popup a named dialog…`，無標籤）、`popup-naming.acceptance.test.tsx`（AC-37 兩條，無標籤）、`src/components/integration-0.26.keyboard.test.tsx`（**有**標籤「統計期間」，Chromium）、`src/stories/form/DateRangePicker.stories.tsx` 的 `CalendarRange` play（**有** `aria-label="Stay"`） | 各檔                                                                                                                                   |

### 2.2 對話框伺服器端渲染（查證結果）

以 `// @vitest-environment node`＋`renderToString` 實測 `e58f2fc`（暫時探針，未提交）：

| 元件與 props                                                                                              | 結果                                             |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `Modal` `open={false}`                                                                                    | 正常，輸出空字串                                 |
| `Modal` `open`（有無 `keepMounted` 皆同）                                                                 | **丟 `ReferenceError: document is not defined`** |
| `ConfirmDialog` `open`                                                                                    | **丟錯**（內部是 `Modal`）                       |
| `Drawer` `open`／`open={false}`／`keepMounted`                                                            | 正常，輸出空字串                                 |
| `AnimatedModal` `open={false}`（無 `keepMounted`）                                                        | **丟錯**（觀察 4 記錄的情況）                    |
| `AnimatedModal` `open`（無 `keepMounted`）                                                                | **丟錯**                                         |
| `AnimatedModal` `open={false} keepMounted`                                                                | 正常（`useHasMounted`，api-extensions AC-47）    |
| `AnimatedModal` `open keepMounted`                                                                        | **丟錯**                                         |
| `AnimatedDrawer` 同上四種組合                                                                             | 與 `AnimatedModal` 相同                          |
| `SheetSelect`（內部 `Drawer`）、`CommandDialog open`、`Popover open`、`Tooltip open`、`DropdownMenu open` | 正常                                             |

原因：

| 現況                                                                                                                                                                                                               | 證據                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `Modal`：`if (!open && !(keepMounted && hasMounted)) return null`，之後一律 `createPortal(modalContent, document.body)`。**開啟中就在伺服器端碰 `document`**                                                       | `src/components/modal/Modal.tsx`，`Modal` 的 return                       |
| `Drawer`：以 `isVisible` state（初值 `false`，在 `useEffect` 裡依 `open` 設為 true）決定是否渲染，所以伺服器端與 hydration 那一輪一律 `return null`；開啟後焦點 effect 相依 `[open, isVisible]`                    | `src/components/drawer/Drawer.tsx`，`isVisible`、焦點 effect              |
| `AnimatedModal`／`AnimatedDrawer`：沒有 `keepMounted` 時一律 `createPortal(<AnimatePresence>{open && dialog}</AnimatePresence>, document.body)`——**連關閉時都碰 `document`**；`keepMounted` 只擋「關閉且未 mount」 | `src/components/motion/AnimatedModal.tsx`、`AnimatedDrawer.tsx` 的 return |
| `useHasMounted`：`useState(false)`＋`useEffect` 設 true。伺服器端與 client 第一次 render 都是 false                                                                                                                | `src/utils/use-has-mounted.ts`                                            |
| 既有 SSR 測試只涵蓋「`keepMounted`＋關閉」（`keep-mounted.ssr.acceptance.test.tsx`、`keep-mounted.hydration.acceptance.test.tsx`），`src/components/date-picker/ssr.test.tsx` 的清單沒有對話框家族                 | 各檔                                                                      |
| 其他 `createPortal` 呼叫只有 `src/components/admin-layout/nav-hint.tsx` 的 `NavHintPopup`：以 `useSyncExternalStore`＋`serverSnapshot = () => null` 確保伺服器端不渲染，安全                                       | `nav-hint.tsx`                                                            |
| Radix 的 `Popover`／`Tooltip`／`DropdownMenu`／`Combobox` portal 自己處理 SSR；`CommandDialog` 不用 portal（內嵌渲染）                                                                                             | 探針結果                                                                  |
| 其餘 render 期間讀 `window`：`useReducedMotion` 的 `useState` 初值有 `typeof window` 守門，不丟錯                                                                                                                  | `src/components/motion/use-reduced-motion.ts`                             |

### 2.3 測試為什麼沒抓到

- 命名：0.26.0 的 AC-37（a11y-remaining）**明定** calendar variant 名稱等於 `selectRange`，當時刻意的設計；api-extensions 把 trigger 改成帶標籤時，彈出層命名沒有同步重新檢視。integration 測試把「Select date range」當成通過條件。
- SSR：api-extensions 只為新功能（`keepMounted`）寫 SSR 測試，沒有對對話框家族做全組合的 SSR 掃描；`ssr.test.tsx` 只列 a11y-remaining 動過的元件。

### 2.4 naive 假設會踩的坑

1. **「把 calendar 彈出層改成 `aria-labelledby` 指向 trigger 就好」**：Chromium 以 combobox／button 的**值**命名被它標示的元素（accname 2E；api-extensions spike 已踩過，`trigger-naming.ts` 開頭註解、突變 M32）。trigger 的名稱是「統計期間 2026-12-01 ~ 2026-12-09」，彈出層會被念成目前值。彈出層**不得**引用 trigger id 或值 span id（I-2）。
2. **「`toHaveAccessibleName` 綠了就代表 Chromium 也對」**：jsdom 的 accname 是 JavaScript 近似（`dom-accessibility-api`），對 `hidden` 元素被 `aria-labelledby` 引用、`title` 當名稱等情況與 Chromium 不一定一致。名稱 AC 必須以 `commands.getAXName`（`src/test-commands.ax.ts`，CDP `Accessibility.getPartialAXTree`）在 `keyboard-browser` 驗證。
3. **「`<label>` 文字在 render 時讀就好」**：伺服器端與 hydration 那一輪讀不到 DOM。render 期間讀 `trigger.labels` 會讓伺服器輸出與 client 第一次 render 不同 → hydration mismatch。要像 `DatePicker`／`Combobox` 一樣，開啟時以 isomorphic layout effect 讀、存進 state，初值為空（I-5）。
4. **「沒有標籤時也改用 `aria-labelledby`」**：沒有欄位名稱來源時，0.26.0 的 DOM 是 `aria-label="Select date range"`、沒有 `aria-labelledby`。改結構會讓 consumer 的 DOM／SSR 快照無故變動。沒有來源時 DOM 必須與基準逐屬性相同（AC-08）。
5. **「只給 `id`（`FormField` 沒有 label）也算有標籤」**：api-extensions round-01 F1 的教訓——沒有 `<label>` 時 self reference 會讓 Chromium 唸兩次值。彈出層命名同理：`labelText` 為空就視為沒有來源。
6. **「SSR 修法就是 `useHasMounted` 包一下」**：`useHasMounted` 在**純 client 端**第一次 render 也是 false，等於所有 client 端開啟中的對話框都晚一個 commit 出現。後果：(a) `Modal`／`AnimatedModal`／`AnimatedDrawer` 的焦點 effect 相依 `[open]`，第一次 commit 時 `modalRef.current` 為 null 直接 return，之後 `open` 沒變就不會再跑——**初始即開啟的對話框失去初始焦點與 focus trap**；(b) consumer 在同一個 commit 的 layout effect 裡找對話框會找不到。必須用「hydration 那一輪是 false、純 client 端一開始就是 true」的判定（Design 3.3），並讓依賴對話框節點的 effect 把該判定列入相依（I-7）。
7. **「伺服器端改成內嵌渲染（不經 portal）比較好，SEO 看得到」**：client 端一定是 portal 到 `body`，伺服器端內嵌會讓 hydration 的樹結構不同 → mismatch、React 丟棄伺服器 HTML 重建。伺服器端只能不渲染（D5）。
8. **「`Drawer` 已經安全，照抄 `isVisible` 就好」**：`Drawer` 的 `isVisible` 也是 effect 後才 true，純 client 端開啟中的 `Drawer` 同樣晚一個 commit 出現（既有行為，不在本 change 改，見 non-goals）。照抄到 `Modal` 會改變 `Modal` 純 client 端的時序（坑 6）。
9. **「`ConfirmDialog` 要另外修」**：它只是把 props 傳給 `Modal`（`role="alertdialog"`），修 `Modal` 即修好；但要有自己的 SSR／hydration 測試，避免日後換實作時回歸。

### 2.5 本機 consumer 盤點

不另做跨 repo 盤點；兩項都是元件庫內部行為。命名項的影響面是「以 `getByRole('dialog', { name: 'Select date range' })` 查詢**有標籤**的 calendar variant」的 consumer 測試，changeset 與 `MIGRATION.md` 寫明。SSR 項只會把「丟錯」改成「不丟錯」，唯一可見差異是「伺服器 HTML 沒有開啟中的 `Modal`」——原本這種情況整頁丟錯，不存在可依賴的舊輸出。

## 3. 範圍決策（閘門 A 要拍板的）

| #   | 決策點                                                  | 選項                                                                                                                                                                                                    | 建議 | 理由                                                                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | calendar 彈出層名稱格式                                 | **A**「<欄位名稱> <selectRange>」（例：「統計期間 Select date range」）；B「<欄位名稱>」（同 `Combobox`）；C 維持現狀、只補文件                                                                         | A    | 與 `DatePicker`「<欄位名稱> <月份>」、input variant「<欄位標籤> <月份>」同結構（欄位＋情境）；雙月曆沒有單一月份，`selectRange` 是最接近的情境字；沒有來源時退化成「Select date range」，**與 0.26.0 完全相同**，B 沒有來源時也得退回 `selectRange`，兩種形狀切換反而不一致 |
| D2  | 欄位名稱來源與優先序                                    | **A** 與 trigger 相同：consumer `aria-labelledby`（原樣引用）> `aria-label` > `<label for>` 文字（開啟時讀，排除 `aria-hidden`）> 無；B 另訂                                                            | A    | 重用 `resolveTriggerNaming` 已回傳的 `popup`／`nameSpan`，與 `Combobox`、`DatePicker` 一致，不寫第二套                                                                                                                                                                      |
| D3  | SSR 修正範圍                                            | **A** 對話框家族全組合：`AnimatedModal`、`AnimatedDrawer`（全部 `open`×`keepMounted`）＋ `Modal` `open`（含 `ConfirmDialog`／`DeleteConfirmDialog`）；B 只修觀察 4 字面（`Animated*` 無 `keepMounted`） | A    | 查證發現 `Modal open` 與 `Animated* open keepMounted` 是同一缺陷（2.2）；只修字面會留下「初始開啟的確認框讓 SSR 頁 500」這個更常見的情況                                                                                                                                    |
| D4  | 伺服器端（與 hydration 那一輪）對開啟中的對話框輸出什麼 | **A** 不輸出（`null`），hydration 後才 portal 到 `body`；B 內嵌輸出                                                                                                                                     | A    | 與 `Drawer`、`keepMounted` 的既有行為一致；B 必然 hydration mismatch（坑 7）                                                                                                                                                                                                |
| D5  | 「可以 portal 了」的判定                                | **A** 新內部 hook（`useSyncExternalStore`，server snapshot false、client snapshot true）：hydration 那一輪 false、純 client 端第一次 render 即 true；B 沿用 `useHasMounted`                             | A    | B 讓純 client 端的開啟中對話框晚一個 commit，破壞初始焦點與 focus trap（坑 6），是行為改變；A 只影響 hydration，純 client 端與 0.26.0 相同（AC-23）。`nav-hint.tsx` 已用同一手法                                                                                            |
| D6  | `keepMounted` 關閉時的閘門                              | **A** 維持 `useHasMounted`（不動）；B 一併改用 D5 的 hook                                                                                                                                               | A    | 不在缺陷範圍；改 B 會讓純 client 端「關閉的保留內容」提早一個 commit 掛載，屬 api-extensions AC-44／AC-47 的語意，另開 change 再談                                                                                                                                          |
| D7  | changeset 等級                                          | **A** `minor`（0.27.0）；B `patch`                                                                                                                                                                      | A    | 0.x 階段 consumer 可見的名稱改變（有標籤的 calendar 彈出層名稱）會讓以舊名稱查詢的測試失效，依 repo 慣例（0.26.0 的 a11y 行為改變皆為 minor）走 minor                                                                                                                       |

### 3.1 明確不在本 change（non-goals）

- `DateRangePicker` input variant 的彈出層名稱**不**加上外層欄位名稱（例如 `FormField` 標籤「統計期間」）。input variant 的 consumer 命名屬性落在根 `div`（兩個 input 各有自己的開始／結束標籤），要接外層名稱需要新的命名契約，另開 change（Q4）。
- `DatePicker`、`Combobox`、`TenantSwitcher` 的命名不動。
- `Drawer` 純 client 端「開啟中晚一個 commit 出現」的既有時序不動（坑 8）；本 change 只為它補 SSR／hydration 回歸測試。
- `keepMounted` 的掛載時序不動（D6）。
- 不為對話框新增「伺服器端輸出」的 prop（例如 `ssr` 或 `container`），不新增 `portalContainer` 之類的 API。
- `useReducedMotion` 初值在 hydration 時可能與伺服器不同（只影響動畫長度，不在 DOM），不處理。
- 不處理其他 SSR 警告以外的效能議題，不改動畫。

## 4. 驗收條件

用語：

- **calendar 彈出層**：`DateRangePicker variant="calendar"` 開啟時的 `data-testid="calendar-popover"` 元素。
- **selectRange**：目前 locale 的 `dateRangePicker.selectRange`（en「Select date range」、zh-TW「選擇日期範圍」）。
- **欄位名稱來源**：consumer 的 `aria-labelledby`、`aria-label`、或 trigger 經 `id` 關聯的 `<label for>`（由 `FormField`＋`FormControl` 提供亦同）。
- **Chromium 名稱**：在 `keyboard-browser` project 以 `commands.getAXName`（`src/test-commands.ax.ts`）取得的名稱；**名稱類 AC 凡寫「Chromium 名稱」者必須以它驗證**，jsdom 的 `toHaveAccessibleName` 只能作輔助。
- **對話框家族**：`Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`、`ConfirmDialog`、`DeleteConfirmDialog`。
- **SSR**：`// @vitest-environment node` 下的 `renderToString`（`typeof document === 'undefined'`）。**hydration**：jsdom 下把該字串放進容器後以 `hydrateRoot`，並傳 `onRecoverableError`。
- **基準**：`e58f2fc`。
- 所有既有測試 project（`unit`、`keyboard-browser`、`style-browser`、`storybook`）、`pnpm lint`、`pnpm typecheck`、`pnpm build`，以及 React 19 的 `pnpm ci:react19`（`typecheck:react19`、`test:react19`、`keyboard:browser:react19`）通過，是每條 AC 的前提，不另列。AC 中列明要修改的既有斷言（AC-09）以外，既有斷言一律不改。

### 4.1 S1 `DateRangePicker` calendar 彈出層命名（bug：三欄）

| 現行行為                                                           | 預期行為                                                                                 | 不得改變的行為                                                                                                                                                                                                       |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| calendar 彈出層名稱永遠是 selectRange，不論 trigger 有沒有欄位標籤 | 有欄位名稱來源時為「<欄位名稱> <selectRange>」；沒有來源時為 selectRange；永遠不含目前值 | 沒有來源時彈出層的 DOM 屬性；trigger 的屬性與 Chromium 名稱；`role="dialog"`、`id`、`data-testid`、無 `aria-modal`、`className`；選取／開關／`onOpenChange`／清除；input variant 全部；`DatePicker`、`Combobox` 全部 |

- **AC-01** WHEN `<label for="period">統計期間</label>` 與 `<DateRangePicker id="period" variant="calendar" value={{ start: 2026-12-01, end: 2026-12-09 }} />`（en）、按下 trigger 開啟 THE SYSTEM SHALL 使 calendar 彈出層的 Chromium 名稱為「統計期間 Select date range」，且不含「2026-12-01」；trigger 的 Chromium 名稱仍為「統計期間 2026-12-01 ~ 2026-12-09」。
- **AC-02** WHEN `DateRangePicker variant="calendar"` 放在 `<FormField label="統計期間" required><FormControl>…</FormControl></FormField>` 中開啟 THE SYSTEM SHALL 使彈出層 Chromium 名稱為「統計期間 Select date range」，不含「\*」。
- **AC-03** WHEN calendar variant 開啟，名稱來源依序為：(1) consumer `aria-labelledby="ext"`（`#ext` 文字為「外部標籤」）→ 名稱「外部標籤 Select date range」，彈出層 `aria-labelledby` 的第一個 token 為 `ext`；(2) 否則 `aria-label="住宿"` → 「住宿 Select date range」；(3) 否則有 `<label for>` → 「<標籤文字> Select date range」；(4) 都沒有（含只有 `id`、沒有 `<label>`，例如不帶 `label` 的 `FormField`＋`FormControl`）→ 「Select date range」。四種情況各一條 Chromium 名稱測試，另有 jsdom 對照。
- **AC-04** WHEN locale 為 zh-TW 且有 AC-01 的標籤 THE SYSTEM SHALL 使彈出層名稱為「統計期間 選擇日期範圍」；WHEN 以 `PartialArkiteLocale` 覆寫 `dateRangePicker.selectRange` 為「挑選期間」THE SYSTEM SHALL 使名稱為「統計期間 挑選期間」，沒有來源時為「挑選期間」。
- **AC-05** `[property]` FOR ANY consumer `aria-labelledby`（有／無，指向存在的元素）× `aria-label`（有／無）× `<label for>`（有／無，標籤含或不含 `aria-hidden` 子孫）× 值（無／只有開始／開始與結束）× locale（en／zh-TW）× 開啟方式（點 trigger／`defaultOpen`／受控 `open`），WHEN 開啟 THE SYSTEM SHALL 使：彈出層每個 `aria-labelledby` token 都以 `document.getElementById` 找得到；token 不含 trigger 的 id，也不含 trigger 內值 span 的 id；名稱以 selectRange 結尾、不含 trigger 的值文字（除非該文字也出現在欄位名稱中）；元件新增的名稱元素帶 `hidden` 屬性且沒有文字子節點（以 `title` 承載），因此 `getByText(<標籤文字>)` 恰好找到一個元素；同頁兩個實例的 id 不重複。
- **AC-06** WHEN 彈出層關閉後 `<label>` 文字由「統計期間」改為「比較期間」、再次開啟 THE SYSTEM SHALL 使彈出層名稱為「比較期間 Select date range」（開啟時讀取；開啟中改標籤不保證即時更新，同 `DatePicker` 既有限制）。
- **AC-07** WHEN 以 SSR 渲染 `<DateRangePicker variant="calendar" defaultOpen aria-label="住宿" />` THE SYSTEM SHALL 不印 `console.error`，輸出中的彈出層已帶「住宿」的名稱元素；WHEN 以 SSR 渲染 `<label for="p">統計期間</label><DateRangePicker id="p" variant="calendar" defaultOpen />` 再 hydration THE SYSTEM SHALL 不印 `console.error`、不呼叫 `onRecoverableError`，且 hydration 完成（`act` flush）後彈出層名稱為「統計期間 Select date range」。`src/components/date-picker/ssr.test.tsx` 的 `cases` 加入上述兩個 `defaultOpen` 例。
- **AC-08**（不得改變）WHEN calendar variant 沒有任何欄位名稱來源（AC-03 的 (4)）THE SYSTEM SHALL 使彈出層的屬性集合與基準逐一相同（`role="dialog"`、`id`、`aria-label`=selectRange、`className`、`data-testid`，沒有 `aria-labelledby`、沒有 `aria-modal`），子元素與基準相同（不新增隱藏元素）；WHEN 任何來源組合 THE SYSTEM SHALL 使 trigger 的屬性（`id`、`aria-label`、`aria-labelledby`、`aria-describedby`、`aria-invalid`、`aria-haspopup`、`aria-expanded`、`aria-controls`、`data-testid`）與 Chromium 名稱與基準相同；範圍選取、`onChange`／`onStartChange`／`onEndChange`／`onOpenChange`、清除、今天、上下月、外點關閉與基準相同；input variant 的整個 DOM（`useId` 正規化後）與基準相同。`DatePicker`、`Combobox` 的 DOM 不變。
- **AC-09** WHEN 執行既有測試 THE SYSTEM SHALL 只修改下列斷言即全部通過：`src/components/integration-0.26.keyboard.test.tsx` 的 calendar 例由「Select date range」改為「統計期間 Select date range」；`src/stories/form/DateRangePicker.stories.tsx` 的 `CalendarRange` play 的彈出層名稱由「Select date range」改為「Stay Select date range」。`DateRangePicker.test.tsx`、`popup-naming.acceptance.test.tsx`、`trigger-naming.*.test.tsx`、`DatePicker*.test.tsx` 既有斷言不改即通過（它們的 calendar 例都沒有欄位名稱來源）。
- **AC-10** WHEN `storybook` project 執行 THE SYSTEM SHALL 使 `DateRangePicker` 的 `CalendarRange` story（play 開啟並斷言彈出層 `getByRole('dialog', { name: 'Stay Select date range' })`）0 個 violation；`src/stories/a11y-overrides.test.ts` 的 `EXPECTED` 不變。

### 4.2 S2 對話框 SSR 與 hydration（bug：三欄）

| 現行行為                                                                                                                                                       | 預期行為                                                                                                                                                    | 不得改變的行為                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SSR 時 `Modal`／`ConfirmDialog` 開啟中、`AnimatedModal`／`AnimatedDrawer` 除「`keepMounted` 且關閉」外的所有組合，丟 `ReferenceError: document is not defined` | 任何組合 SSR 都不丟錯、不印 `console.error`、不輸出對話框；hydration 無 mismatch；hydration 後開啟中的對話框出現在 `body`，焦點、trap、Escape、捲動鎖定正常 | 純 client 端：開啟中的對話框在第一次 commit 即在 DOM、焦點與 trap 時序、Escape、遮罩點擊、捲動鎖定與還原、焦點還原、退場動畫、`keepMounted` 語意、`ref`；對話框 DOM 與 class；`Drawer` 全部行為；`api-report.txt` |

- **AC-20** `[property]` FOR ANY 對話框家族元件 × `open`（true／false）× `keepMounted`（true／false／未指定；`ConfirmDialog`／`DeleteConfirmDialog` 以其可接受的 props 為準）× 有無 `title`／`description`／`footer`，WHEN 在 SSR 渲染 `<div id="root"><p>before</p>{element}<p>after</p></div>` THE SYSTEM SHALL 不丟錯、不呼叫 `console.error`，輸出恰好等於 `<div id="root"><p>before</p><p>after</p></div>`（不含對話框的任何內容、title、`role="dialog"`／`alertdialog`）。
- **AC-21** `[property]` FOR ANY AC-20 的組合，WHEN 以 AC-20 的伺服器輸出 hydration THE SYSTEM SHALL 不呼叫 `console.error`、不呼叫 `onRecoverableError`；`act` flush 後：`open` 為 true → `document.body` 內恰好一個 `role="dialog"`（`ConfirmDialog` 系列為 `alertdialog`），名稱等於 `title`，位於 `#root` 之外；`open` 為 false 且沒有 `keepMounted` → 沒有對話框；`open` 為 false 且 `keepMounted` → 恰好一個帶 `hidden` 的對話框（與 api-extensions AC-47 相同）。
- **AC-22** WHEN `Modal`、`AnimatedModal`、`AnimatedDrawer`、`Drawer` 以 `open` 為 true 經 SSR＋hydration 出現後 THE SYSTEM SHALL：`document.activeElement` 在對話框內（第一個可聚焦元素）；從最後一個可聚焦元素按 Tab 回到第一個、從第一個按 Shift+Tab 到最後一個；按 Escape 呼叫 `onClose` 一次；`document.body.style.overflow` 為 `hidden`；之後以 `open={false}` 重新渲染 → `overflow` 還原為 hydration 前的值，（`Animated*` 退場動畫結束後）對話框離開 DOM。jsdom 一組；Tab 循環另以 `keyboard-browser` 真實鍵盤驗證 `Modal` 與 `AnimatedModal`。
- **AC-23**（不得改變）WHEN 對話框家族元件以 `open` 為 true 在**純 client 端**（`createRoot`／Testing Library `render`，不經 hydration）首次渲染 THE SYSTEM SHALL 使對話框在**同一個 commit** 即在 `document.body`：與對話框並列渲染的探針元件，其 `useLayoutEffect` 第一次執行時就能以 `document.querySelector('[role=dialog]')`（`ConfirmDialog` 系列為 `alertdialog`）找到它——`Modal`、`AnimatedModal`、`AnimatedDrawer`、`ConfirmDialog` 成立（與基準相同）；`Drawer` 與基準相同（第一次 commit 找不到、effect 之後才出現）。同時 `Modal`、`AnimatedModal`、`AnimatedDrawer` 的初始焦點在第一個可聚焦元素（與基準相同）。
- **AC-24**（不得改變）WHEN 對話框家族元件在純 client 端渲染與操作 THE SYSTEM SHALL 與基準相同：開啟中對話框的 `outerHTML`（`useId` 正規化、屬性排序）；`keepMounted` 關閉時「第一次 client render 不掛、mount 後 hidden 掛載」；`ref` 指向面板；`AnimatePresence` 退場動畫後卸載。`Modal.test.tsx`、`Modal.keyboard.test.tsx`、`dialog-naming.test.tsx`、`dialog-routing.test.tsx`、`Drawer` 測試、`Motion.test.tsx`、`ConfirmDialog.test.tsx`、`SheetSelect.test.tsx`、`keep-mounted.*.acceptance.test.tsx` 既有斷言不改即通過。
- **AC-25** WHEN 執行新的 portal 守門測試（掃描 `src/**/*.tsx`，排除測試、story 與 `__fixtures__`）THE SYSTEM SHALL 通過，且找到的 `createPortal(` 呼叫所在檔案恰為允許清單 `{ Modal.tsx, Drawer.tsx, AnimatedModal.tsx, AnimatedDrawer.tsx, nav-hint.tsx }`，清單每一項都註明對應的 SSR 測試檔；IF 新增一個 `createPortal(` 呼叫於清單外的檔案 THEN THE SYSTEM SHALL 使測試失敗，訊息提示「加入 SSR 測試後再加入允許清單」；IF 清單中的檔案已不含 `createPortal(` THEN THE SYSTEM SHALL 使測試失敗（避免過期例外）。
- **AC-26** WHEN 執行 `src/components/date-picker/ssr.test.tsx`（或其後繼的共用 SSR 掃描檔）THE SYSTEM SHALL 包含對話框家族的開啟與關閉例，全部不印 `console.error`；並以 Verify 定向突變確認：把 D5 的 hook 改成永遠回傳 true（等於伺服器端也 portal）時，AC-20 的測試失敗；把它改成 `useHasMounted` 時，AC-23 的測試失敗；拿掉焦點 effect 對該判定的相依時，AC-22 的測試失敗。
- **AC-27** WHEN 在 React 19 依賴下（`pnpm ci:react19`）執行 AC-20 到 AC-25 的測試 THE SYSTEM SHALL 全部通過（`useId` 格式差異以既有正規化處理）。

### 4.3 S3 文件、生成檔、發版

- **AC-40** WHEN 執行 `src/api-surface.test.ts` THE SYSTEM SHALL 使 `api-report.txt` 與基準逐字相同（新 hook 與守門測試為內部，不由任何 `index.ts` 匯出）。
- **AC-41** WHEN 執行 `pnpm verify:treeshake`（含 `pnpm build`）THE SYSTEM SHALL 通過，`bundle-isolation.txt` 不變（不新增 optional peer），重新產生的 `llms.txt`／`llms-full.txt` 與提交版本一致。
- **AC-42** WHEN 檢查 `.changeset/` THE SYSTEM SHALL 有一個 `minor` changeset（D7），列出：calendar 彈出層名稱改為「<欄位名稱> <selectRange>」（以舊名稱查詢**有標籤**彈出層的測試要改；沒有標籤者不變）；對話框家族 SSR 不再丟錯、伺服器端不輸出對話框、hydration 後才出現（可移除 `ssr: false` 之類的 workaround）。`pnpm verify-changesets` 通過。
- **AC-43** WHEN 閱讀 `MIGRATION.md` THE SYSTEM SHALL 找到「v0.26.x → v0.27.0」一節，內容同 AC-42，並把 v0.25.x → v0.26.0 第 8 列中 calendar variant 的名稱描述加註「0.27.0 起帶欄位名稱」；WHEN 閱讀 `src/stories/docs/Accessibility.mdx` 的 Enforced by CI 表 THE SYSTEM SHALL 看到 calendar variant 的描述改為「<field name> Select date range」，並新增一列「對話框家族可伺服器端渲染（SSR 不丟錯、hydration 無警告）」與執行方式（node 環境 `renderToString`＋`hydrateRoot` 測試、portal 守門測試）；WHEN 閱讀 `DESIGN.md` 的 overlay／keepMounted 規則 THE SYSTEM SHALL 看到「元件在 render 期間不得碰 `document`／`window`；portal 只在 client 判定為 true 後呼叫」一句與守門測試名稱。
- **AC-44** WHEN 執行 `src/theme/focus-source.test.ts`、`src/stories/a11y-overrides.test.ts`、`src/components/i18n-literals.test.ts` THE SYSTEM SHALL 不改即通過（不新增 focus 例外、不新增 a11y override、不新增寫死字串）。
- **AC-45** WHEN 比較 `pnpm build` 產物與基準 THE SYSTEM SHALL 使 `DateRangePicker` 所在 chunk 的 gzip 增量 ≤ 0.5 KB、`Modal`／`AnimatedModal`／`AnimatedDrawer` 所在 chunk 的 gzip 增量各 ≤ 0.3 KB（Build 記錄實測值，見 Plan 估算）。

## 5. 資安觸發標注

無。兩項都是瀏覽器端元件的 ARIA 命名與伺服器端渲染安全，不涉及認證／token（§3）、資源存取控制（§2.1）、CI 憑證（十三）、CSRF（十四）、上傳／webhook（十五）、AI/LLM（十六）。SSR 不輸出對話框內容，反而避免把對話框內的資料寫進伺服器 HTML（`keepMounted` 已是如此）。

## 6. 風險／未決

- **R1 consumer 測試以舊名稱查詢有標籤的 calendar 彈出層**：改成新名稱或以正規式查詢。沒有標籤的不受影響。changeset 與 `MIGRATION.md` 寫明（AC-42、AC-43）。
- **R2 有 `aria-label` 而沒有值時，trigger 與彈出層同名**：例如 `aria-label="Stay"`、未選日期時，trigger 為「Stay Select date range」，彈出層也是「Stay Select date range」。role 不同（button／dialog），螢幕閱讀器會念出 role，可接受；D1-B 也有同樣問題（「Stay」對「Stay Select date range」）。
- **R3 SEO／首屏**：伺服器 HTML 不含初始開啟的對話框，hydration 後才出現（一個 effect 之後）。初始即開啟、且需要被搜尋引擎看到的對話框不是本元件庫的使用情境；changeset 寫明。
- **R4 hydration 後才出現的對話框的捲動鎖定時序**：捲動鎖定 effect 相依 `open`，hydration 那一輪對話框尚未 portal 時就已鎖定（一個 effect 間隔）。Design 決定是否把捲動鎖定也列入判定相依（Design 3.4）；AC-22 只要求出現後是 `hidden`、關閉後還原。
- **R5 React 18／19 的 `useSyncExternalStore` hydration 行為**：兩版都會在 hydration 那一輪用 server snapshot、之後以 client snapshot 重新渲染，不視為 mismatch。AC-27 以 `ci:react19` 確認。
- **R6 `Drawer` 純 client 端時序與其他三者不同**（既有）：本 change 不統一，只在 AC-23 寫明現狀並守住；若要統一另開 change。
- **舊資料相容**：無資料層。

## 7. 待問清單

| #   | 問題                                                                                                   | 建議                                                                 |
| --- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Q1  | D1：calendar 彈出層名稱用「<欄位名稱> <selectRange>」（A）還是只有「<欄位名稱>」（B）？                | A                                                                    |
| Q2  | D3：SSR 修正是否擴大到查證新發現的 `Modal open`（含 `ConfirmDialog`）與 `Animated* open keepMounted`？ | 納入（A）                                                            |
| Q3  | D5：接受新增一個內部 hook（`useSyncExternalStore` 判定 client），而不是沿用 `useHasMounted`？          | 接受（A）；沿用 `useHasMounted` 會改變純 client 端時序並弄壞初始焦點 |
| Q4  | input variant 彈出層是否也要帶外層欄位名稱（`FormField` 標籤）？需要新的命名契約                       | 不在本 change，另開                                                  |
| Q5  | D7：changeset 走 `minor`（0.27.0）？                                                                   | `minor`                                                              |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
