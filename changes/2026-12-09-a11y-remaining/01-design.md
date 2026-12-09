# 01 Design：無障礙其餘缺陷

revision: 2
based_on_proposal_revision: 2

本檔依閘門 A 通過的選項（D1-A、D3 到 D7、D8-A、D9 到 D18 全採建議值）撰寫。revision 2：D2 移到 change B，本 change 不改 `Alert` 關閉鈕。

## 1. 現行架構

```text
Alert        <div role=alert {...props}>  … <button><X/><span sr-only>Dismiss</span></button>
Toast        <div role=alert>             … <button><X/><span sr-only>Close</span></button>
ToastContainer <div className=位置>  {toasts.map(Toast)}          ← 常駐，無 live 屬性
AnimatedToastContainer <div> <AnimatePresence> AnimatedToastItem(role=alert, locale.toast.close)

CommandDialog <div fixed> <div backdrop/> <div role=dialog aria-label=locale ref className> <Command/>
              Escape＝document keydown；開啟聚焦 [cmdk-input]；無 trap、無還原

TenantSwitcher <div root {...rest}>
                 <button aria-expanded aria-haspopup=listbox>
                 {isOpen && <div 面板> <input placeholder/> <button>全部</button> <button>租戶…</button>}
               外點 mousedown 關閉；無 Escape；選取後面板卸載 → 焦點到 body

DatePicker     <div container> <input {...props}/> <button aria-label=openCalendar/>
                 {isOpen && <div role=dialog aria-labelledby=monthLabelId>…<span id=monthLabelId>月份</span>}
DateRangePicker input:    <div root {...props}> [label?] <input id=start/> <button openCalendar/> — [label?] <input id=end/> <button openCalendar/>
                            {activeField && <div 無 role>…<span>月份</span>}
                calendar: <div root {...props}> <button trigger>值</button> {open && <div data-testid=calendar-popover 無 role>}

LoadingOverlay <div> <Spinner role=status aria-label=locale.spinner.loading/> <p>{label}</p>
FilterBarGroup <div role=group aria-label={字串才有} {...props}> <span>{label}</span> <div>{children}</div>
PopoverContent Radix Content（role=dialog），{...props} 透傳
```

## 2. 不變量

- **I-1** 一般層級訊息（`Alert` 的 `info`／`success`／未指定，`Toast` 的 `default`／`success`／`info`）在 consumer 沒有覆寫時是 `role="status"`；錯誤層級（`warning`／`destructive`／`error`）是 `role="alert"`。`Alert` 的 consumer `role` 永遠優先（AC-01、AC-02、AC-05、AC-06）。
- **I-2** Toast 容器根元素在容器掛載期間是同一個 DOM 節點，帶固定的 live 屬性，與 store 內容無關（AC-07）。
- **I-3** 元件內建的 a11y 字串全部來自 `useLocale()`；`src/components` 內沒有寫死的英文 a11y 字串，唯一例外是 `Alert.tsx` 的「Dismiss」，明列於守門測試的暫時允許清單，由 change B 移除（AC-08、AC-11；Design 3.8）。
- **I-4** 每個 `aria-labelledby`、`aria-controls` token 都指向文件中存在的元素；被控制的彈出層卸載時不輸出 `aria-controls`（AC-24、AC-30、AC-33、AC-36 到 AC-38、AC-52、AC-53）。
- **I-5** 帶 `aria-modal="true"` 的元素開啟期間，鍵盤焦點不離開該元素（AC-20、AC-21）。
- **I-6** 由元件自己關閉、且關閉時焦點在彈出層內的情況，焦點移到觸發者（`CommandDialog` 還原到開啟前的元素；`TenantSwitcher` 移到 trigger）；外點關閉不搶焦點（AC-22、AC-27）。
- **I-7** consumer 明確給的命名（`aria-labelledby` > `aria-label`）優先於元件內部的命名來源；元件不輸出會蓋掉 consumer 命名的屬性（AC-32、AC-53）。
- **I-8** 本 change 產生的 id 都來自 `useId()`（或其衍生字串），同頁唯一，SSR 與 hydration 一致（AC-24、AC-38）。
- **I-9** 公開型別與匯出不變：不新增 props、不新增 locale 鍵、不新增匯出（AC-60）。

## 3. 契約

### 3.1 Live role 對應（S1，D1、D3、D6）

```text
isUrgent(v) = v ∈ { 'warning', 'destructive', 'error' }

Alert:          role = props.role ?? (isUrgent(variant) ? 'alert' : 'status')
                // 實作上維持「內部 role 寫在 {...props} 之前」的順序即可；以測試釘住
Toast:          role = isUrgent(variant) ? 'alert' : 'status'           // variant 未指定 = 'default'
AnimatedToastItem: 同 Toast（以原始 variant 判斷，'error' 視同 urgent）
```

- 對應表放在各元件檔內的小函式或常數，不抽共用模組（`Alert` 與 `Toast` 的 variant 集合不同，`toast` 屬 `@arkite-ui/core/motion` 入口也會用到；抽成共用會讓 motion 入口多拉一個模組，影響 `bundle-isolation.txt` 的風險不值得）。
- JSDoc（`AlertProps.variant` 或元件說明）寫一句：一般層級是 polite 的 `status`；動態出現且必須立即播報的訊息請傳 `role="alert"`，或放進常駐的 live region。

### 3.2 Toast 容器（S1，D4）

```text
ToastContainer／AnimatedToastContainer 根元素：
  aria-live="polite"  aria-relevant="additions text"  aria-atomic="false"
  （不加 role、不加 aria-label；className／ref／位置不變）
```

- 根元素本來就常駐（store 為空時也渲染），只加屬性，不改渲染條件。
- 一般層級 toast 的 `role="status"` 本身也是 polite live region；它被插入常駐的 polite 容器時，由容器負責播報「新增」。錯誤 toast 的 `role="alert"` 插入即播報。可能的重複播報見 Proposal R3。
- `toast.loading()` 之後以同 id 更新為成功（store 更新同一筆）：同一個 `status` 元素內文字改變，會被播報。

### 3.3 關閉鈕名稱（S1，D5；D2 移到 change B）

`Toast` 的關閉鈕 `sr-only` 文字改為 `locale.toast.close`（新增 `useLocale()` 呼叫）。按鈕結構、class 不變。`Alert` 的關閉鈕**不改**（revision 2：由 change B 以新鍵 `alert.dismiss` 處理，英文維持「Dismiss」）；S1 修改 `Alert.tsx` 時只動 role，不動關閉鈕那一段，降低與 change B 的合併衝突。

### 3.4 `CommandDialog`（S2，D7）

```text
對話框元素：+ aria-modal="true"

開啟時（open: false → true，含初次以 open 掛載）：
  previouslyFocused = document.activeElement（在聚焦搜尋框之前記錄）
  既有：聚焦 [cmdk-input]
  對話框元素 keydown（Tab）：
    focusables = 對話框內可聚焦元素（與 Modal 相同的選擇器，排除 disabled 與 tabindex=-1）
    Tab       在最後一個（或 focusables 只有一個）→ preventDefault，聚焦第一個
    Shift+Tab 在第一個 → preventDefault，聚焦最後一個
    focusables 為空 → preventDefault（焦點留在原處）
關閉時（open: true → false 或卸載）：
  若 previouslyFocused 仍 isConnected → focus()；否則不動作
```

- 焦點限制掛在對話框元素的 `onKeyDown`（React），不加 document 層 listener，避免與既有 Escape listener 互相干擾。
- 不 portal、不改結構、不改 `className`／`ref` 落點。
- 不鎖捲動（現況沒有，本 change 不新增）。

### 3.5 `TenantSwitcher`（S2，D8、D9）

```text
panelId = useId()

trigger:  aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          （移除 aria-haspopup）
          ref → triggerRef

面板 div: id={panelId}，onKeyDown: Escape → 關閉、清空搜尋、triggerRef.focus()
          （不加 role）

搜尋框:   aria-label={searchPlaceholder ?? locale.tenantSwitcher.searchPlaceholder}
          （placeholder 不變）

選項:     selected 的判斷沿用現有（全部：!selectedTenant；租戶：selectedTenant?.id === tenant.id）
          aria-current={selected ? 'true' : undefined}
          renderTenant 的外層 <button> 也套用

handleSelect: 既有行為後 → triggerRef.focus()
外點關閉:     不變（不移動焦點）
```

- Escape 掛在面板（React `onKeyDown`）上，只在焦點於面板內時生效；不掛 document，避免頁面上其他 Escape 行為（例如外層 `Modal`）被一起觸發。處理後 `stopPropagation`，讓外層 `Modal` 不會同時關閉。
- `aria-current` 的 `selected` 值與 `renderTenant(tenant, selected)` 收到的第二參數一致。

### 3.6 日期選擇器（S3，D10 到 D13）

**`DatePicker`**

```text
dialogId   = useId()
nameSpanId = useId()

fieldName（開啟時決定）：
  1. props['aria-labelledby'] 有值 → nameTokens = 其 token（原樣），不渲染隱藏 span
  2. 否則 props['aria-label'] 有值 → nameText = 該字串
  3. 否則 inputRef.current.labels 非空 → nameText = 各 label 的文字（排除 [aria-hidden="true"] 子孫，trim，以空白串接）
  4. 否則 → 無
  2、3：渲染 <span id={nameSpanId} hidden>{nameText}</span>（在彈出層內），nameTokens = [nameSpanId]

彈出層:  role="dialog" id={dialogId}
         aria-labelledby = [...nameTokens, monthLabelId].join(' ')
日曆鈕:  aria-haspopup="dialog"  aria-expanded={isOpen}  aria-controls={isOpen ? dialogId : undefined}
input:   不變（consumer 的 aria-label／aria-labelledby 照舊經 {...props} 落在 input）
```

- 解構時**不要**把 `aria-label`／`aria-labelledby` 從 `props` 取出後就不傳給 input；只讀取它們的值，`{...props}` 照舊整包給 input（AC-34 的 input 屬性不得改變）。
- 第 3 步在 `isOpen` 變為 true 的 layout effect 中讀取並存入 state（一次額外 render）；彈出層第一個 frame 若尚未有 nameText，隱藏 span 先以空字串渲染，effect 後補上。測試以開啟後的穩定狀態斷言。
- 讀 label 文字的小函式（clone 後移除 `[aria-hidden="true"]`，取 `textContent`）放在 `src/components/date-picker/` 內部檔案，不匯出。

**`DateRangePicker` input variant**

```text
popoverId      = `${fieldId}-calendar`
monthLabelId   = `${fieldId}-month`        // 加在 renderCalendar 的月份 span
startNameId    = `${fieldId}-start-name`   // <span hidden>{resolvedStartLabel}</span>
endNameId      = `${fieldId}-end-name`     // <span hidden>{resolvedEndLabel}</span>
startBtnId     = `${fieldId}-start-btn`；endBtnId 同理

隱藏名稱 span：一律渲染（不論 labelPlacement），放在根元素內、彈出層外
彈出層:   role="dialog" id={popoverId}
          aria-labelledby = `${activeField === 'start' ? startNameId : endNameId} ${monthLabelId}`
開始日曆鈕: id={startBtnId} aria-label={openCalendar}（不變）
          aria-labelledby = `${startBtnId} ${startNameId}`
          aria-haspopup="dialog"
          aria-expanded={effectiveActiveField === 'start'}
          aria-controls={effectiveActiveField === 'start' ? popoverId : undefined}
結束日曆鈕: 同理
```

- 用隱藏 span 而不是指向可見 `<label>`：`labelPlacement` 為 `inside`／`none` 時沒有可見 label，統一用隱藏 span 讓三種情況同一條路徑。
- `aria-labelledby` 引用按鈕自己時，accname 取它的 `aria-label`，所以名稱是「Open calendar Start」。

**`DateRangePicker` calendar variant**

```text
popoverId = `${fieldId}-calendar`
trigger:   aria-haspopup="dialog" aria-expanded={calendarOpen} aria-controls={calendarOpen ? popoverId : undefined}
           （名稱、aria-invalid、aria-describedby、data-testid 不變）
彈出層:    role="dialog" id={popoverId} aria-label={locale.dateRangePicker.selectRange}
           （data-testid、className 不變）
```

- 兩種彈出層都不加 `aria-modal`（非 modal，焦點行為不變）。
- 現有 `fieldId = useId()` 已存在，衍生 id 沿用它（I-8）。

### 3.7 命名接線（S4，D14 到 D16）

```text
LoadingOverlay（無 children 且有 label 時）:
  labelId = useId()
  <Spinner size aria-labelledby={labelId} />   // Spinner 的 {...props} 在 aria-label 之後；
                                               // aria-labelledby 優先於 aria-label，名稱 = label
  <p id={labelId} className=不變>{label}</p>

FilterBarGroup:
  labelId = useId()
  consumerNamed = props['aria-label'] != null || props['aria-labelledby'] != null
  aria-label      = typeof label === 'string' ? label : undefined        // 不變；consumer 值經 {...props} 覆寫
  aria-labelledby = (typeof label !== 'string' && !consumerNamed) ? labelId : undefined
                    // consumer 的 aria-labelledby 經 {...props} 覆寫
  <span id={labelId} className=不變>{label}</span>
```

- `LoadingOverlay` 的 `Spinner` 仍保有 `aria-label={locale.spinner.loading}` 屬性；有 `aria-labelledby` 時名稱取後者。AC-50 以 accessible name 判定，不以屬性判定。
- `FilterBarGroup` 字串標籤時不加 `aria-labelledby`，屬性集合與基準相同（AC-52）。`label` 為字串但 consumer 傳了 `aria-labelledby`：兩者都輸出，accname 取 `aria-labelledby`（consumer 優先，I-7）。
- `PopoverContent`：只改 JSDoc（範例：`<PopoverContent aria-labelledby="filters-title"><h3 id="filters-title">篩選</h3>…`）。執行期程式不動。

### 3.8 在地化守門

新增一條 `unit` 測試掃描 `src/components/**/*.tsx`（排除 `*.test.tsx`、`*.stories.tsx`），斷言沒有 `<span className="sr-only">` 後面緊接英文字面值、沒有 `aria-label="<英文>"`／`aria-label={'<英文>'}`、沒有 `title="<英文>"` 的寫法（正規式掃描原始碼，比照 `focus-source.test.ts` 的作法）。這把 I-3 變成 CI 守門，避免新元件再寫死英文。`ErrorBoundary` 的可見備援文字不是 a11y 屬性，不在掃描樣式內（Proposal 3.1）。

**暫時例外（revision 2）**：測試檔頂端的允許清單恰有一項 `{ file: 'src/components/alert/Alert.tsx', literal: 'Dismiss', reason: 'pending change B: alert.dismiss' }`，註解寫明由 change B 在改用 `locale.alert.dismiss` 時刪除。測試同時檢查每個允許項目仍然命中；檔案已不含該字面值時測試失敗並要求刪除該項，確保例外不會在 B 合併後殘留。允許清單只能經 change design 新增項目（比照 `a11y-overrides.test.ts` 的規則）。

### 3.9 開啟狀態 story（D17）

沿用第一批 Design 3.5：play 中以 `userEvent` 打開或觸發、`await` 等元素出現並等動畫結束（`Toast` 退場 200ms 不影響、`AnimatedToast` 進場 0.3s，以 `waitFor` 等 `opacity` 為 1 或直接等待 `findByRole`），再斷言 role 與名稱。Toast story 的 play 結尾呼叫 `toast.dismissAll()` 以免影響其他 story。不加 `parameters.a11y`。

## 4. Failure semantics

- consumer 對 `Alert` 傳非 live 的 `role`（如 `note`）：照用（consumer 責任），文件只建議 `status`／`alert`。
- `CommandDialog` 開啟前沒有焦點元素（`document.activeElement` 為 `body`）：關閉時 `body.focus()` 無效果，不丟例外。
- `CommandDialog` 以 `open` 初次掛載又立即卸載：cleanup 照樣嘗試還原，不丟例外。
- `TenantSwitcher` 選取時 consumer 在 `onChange` 中把整個元件卸載：`triggerRef.current` 為 null，不呼叫 `focus()`。
- `DatePicker` 的 `input.labels` 不可用（例如 input 不在文件中）：視為沒有標籤，走第 4 步。
- consumer 的 `aria-labelledby` 指向不存在的 id：原樣沿用（consumer 責任），I-4 不對 consumer token 作保證，property 測試只產生存在的 id。
- 在地化守門測試誤判：允許以行內註解 `// i18n-ignore` 標註例外，並在測試檔中列出允許清單（初始為空）。

## 5. Schema／migration／相容性

- 無資料、無 token、無匯出、無型別變更。
- consumer 可見的 DOM／行為改變：`Alert`／`Toast` role、Toast 容器 live 屬性、`Toast` 關閉鈕走 locale、`CommandDialog` 的 `aria-modal` 與焦點、`TenantSwitcher` 的 `aria-haspopup` 移除與 `aria-current`／Escape／焦點、日期選擇器的 role／名稱／觸發鈕屬性與新增的隱藏 span、`DateRangePicker` 日曆鈕名稱、`LoadingOverlay`／`FilterBarGroup` 名稱。全部列入 changeset 與 `MIGRATION.md`（AC-62、AC-63）。
- Rollback：revert 對應 slice 的 commit，無資料殘留。

## 6. 授權邊界

不適用（純 UI 元件）。`TenantSwitcher` 不決定可見租戶，選取回呼語意不變。

## 7. 被否決方案

- `Alert`／`Toast` 新增 `politeness`／`live` prop：公開型別變更；`Alert` 已可用 `role` 覆寫。
- Toast 容器 `role="region"`＋名稱：需要新 locale 鍵。
- 錯誤 toast 改放獨立的 assertive 容器（避免巢狀）：要拆兩個容器、打亂時間順序與版面；保留為 R3 的後備方案。
- `CommandDialog` 只加 `aria-modal`：鍵盤可離開（Proposal 坑 4）。
- `CommandDialog` 改用 `Modal` 包裝：結構、動畫、樣式全改。
- `TenantSwitcher` 改 `role="dialog"`（需新鍵）或完整 combobox（重寫）。
- `DatePicker` 以 `aria-labelledby` 引用 input id：拿到的是值（Proposal 坑 5）。
- 替 consumer 的 `<label>` 寫入 id：改動 consumer 擁有的 DOM。
- 在 `<input>` 上加 `aria-expanded`：`textbox` 不支援（Proposal 坑 7）。
- `DateRangePicker` 日曆鈕直接改 `aria-label` 為 `selectStart`／`selectEnd`：`getByLabelText('Open calendar')` 失效，且「Select start date」與 calendar variant 的標題文字同字，語意重疊。
- `LoadingOverlay` 以 `aria-label={label}`＋`<p aria-hidden>`：把可見文字從輔助科技藏起來。
- `PopoverContent` 預設 `aria-label` 或新增 `PopoverTitle`：前者沒有合適文字，後者是新匯出。

## 8. 測試策略

| 不變量／AC                 | 測試                                                                                                                                                                                                           | project                    |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| I-1／AC-01、AC-02          | `Alert.test.tsx`：fast-check `variant` × `dismissible` × `icon` × `title` × consumer `role`（含無），斷言根元素 role 與 live 元素數量；`numRuns` ≥ 100                                                         | `unit`                     |
| I-3／AC-08                 | `Toast.test.tsx`、`Motion.test.tsx`：en、`zhTW`、覆寫值三種 locale 下的 `Toast` 關閉鈕名稱；`Alert` 關閉鈕名稱維持「Dismiss」由 AC-04 的既有測試守住                                                           | `unit`                     |
| AC-04、AC-09               | 既有測試依 AC 指定處改 `status`，其餘不改；`className` 字串與基準比對（實作者在 `335d9b8` 擷取）                                                                                                               | `unit`、`style-browser`    |
| I-1／AC-05、AC-06          | `Toast.test.tsx`：fast-check `variant` × `isLoading` × `action`；例舉 `toast.*` API 與 `useAnimatedToast()` 的每個方法                                                                                         | `unit`                     |
| I-2／AC-07                 | `Toast.test.tsx`、`Motion.test.tsx`：空 store 渲染、記錄根節點、`act` 新增兩筆與關閉一筆、`toBe` 同一節點、屬性值；`ImperativeToastContainer` 一條                                                             | `unit`                     |
| I-5／AC-20、AC-21          | `CommandPalette.keyboard.test.tsx` 新增：`aria-modal`；只有搜尋框時 Tab／Shift+Tab；在 children 加兩顆按鈕後的循環                                                                                             | `unit`、`keyboard-browser` |
| I-6／AC-22                 | `CommandPalette.test.tsx`：外部按鈕開啟 → Escape／點遮罩／`rerender open={false}` 後焦點回外部按鈕；開啟中移除外部按鈕後關閉不丟例外                                                                           | `unit`                     |
| I-4、I-8／AC-24            | `TenantSwitcher.test.tsx`：屬性有無、`aria-controls` 指向面板、兩實例 id 不同                                                                                                                                  | `unit`                     |
| AC-25                      | `TenantSwitcher.test.tsx`：`queryByRole('listbox')`／`option` 為 null；搜尋框名稱（預設、`searchPlaceholder`、zhTW）                                                                                           | `unit`                     |
| AC-26                      | fast-check：租戶清單 × `value` × `showAllOption` × `renderTenant` × 搜尋字串；斷言帶 `aria-current` 的按鈕集合                                                                                                 | `unit`                     |
| I-6／AC-27                 | `TenantSwitcher.test.tsx`＋新 `TenantSwitcher.keyboard.test.tsx`：Escape（搜尋框、選項）、點擊與 Enter 選取後 `activeElement` 為 trigger；外點關閉後 `activeElement` 不變；包在 `Modal` 內按 Escape 只關切換器 | `unit`、`keyboard-browser` |
| I-4／AC-30                 | `DatePicker.test.tsx`：日曆鈕屬性（開啟方式兩種）、input 沒有新屬性                                                                                                                                            | `unit`                     |
| I-7／AC-31、AC-32          | `DatePicker.test.tsx`：`FormField`（有／無 `required`）、四種來源各一；`toHaveAccessibleName`                                                                                                                  | `unit`                     |
| I-4／AC-33                 | fast-check：來源組合 × `value`；斷言 token 存在、名稱以月份結尾、隱藏 span 有 `hidden`；`offsetHeight` 斷言放在 `style-browser`                                                                                | `unit`、`style-browser`    |
| AC-34                      | 既有 `DatePicker.test.tsx`、`DatePicker.keyboard.test.tsx` 不改                                                                                                                                                | `unit`、`keyboard-browser` |
| AC-35 到 AC-37             | `DateRangePicker.test.tsx`：三種 `labelPlacement`、自訂標籤、zhTW；日曆鈕名稱與狀態；calendar variant 屬性                                                                                                     | `unit`                     |
| I-4、I-8／AC-38            | fast-check：`variant` × `labelPlacement` × 開啟欄位 × 受控／非受控；兩實例 id 不重複                                                                                                                           | `unit`                     |
| AC-39                      | 既有 `DateRangePicker.test.tsx` 不改                                                                                                                                                                           | `unit`                     |
| AC-50、AC-51               | `LoadingOverlay.test.tsx`：有／無 `label`、`fullscreen`、`children`；`getAllByRole('status')` 長度 1                                                                                                           | `unit`                     |
| I-7／AC-52、AC-53          | `FilterBar.test.tsx`：例舉＋fast-check 組合；`toHaveAccessibleName`                                                                                                                                            | `unit`                     |
| AC-55、AC-56               | `Popover.stories.tsx` play；`Popover` 測試加「未命名時屬性集合與基準相同」                                                                                                                                     | `storybook`、`unit`        |
| AC-10、AC-29、AC-40、AC-65 | story play＋axe；`a11y-overrides.test.ts` 不改                                                                                                                                                                 | `storybook`、`unit`        |
| I-3／AC-11（守門）         | 新 `src/components/i18n-literals.test.ts`（Design 3.8）；突變：`Toast` 關閉鈕寫回 `Close`、在其他元件加 `sr-only` 英文字面值，都應失敗；暫時把 `Alert.tsx` 的 `Dismiss` 改成 locale 呼叫，應因「過期例外」失敗 | `unit`                     |
| I-9／AC-60、AC-61          | 既有 `api-surface.test.ts`；`pnpm build` 後 `git diff --exit-code llms.txt llms-full.txt bundle-isolation.txt`                                                                                                 | `unit`、CI                 |
| AC-64                      | 既有 `focus-source.test.ts`；`focus-composite.style.test.tsx` 不改即通過                                                                                                                                       | `unit`、`style-browser`    |

**人工驗證（Verify 記錄，不進 CI）**：VoiceOver＋Safari、NVDA＋Chrome 各跑一次 Toast story：一般 toast 是否 polite 播報一次、錯誤 toast 是否重複播報（R3）；`Alert` 動態插入的 `status` 是否播報（R2）。結果寫進 `04-verify/`，作為 R2／R3 的決策依據。

**突變建議（給 Verify）**：`Alert` 把內部 `role` 移到 `{...props}` 之後；從守門測試的允許清單刪掉 `Alert` 例外（應失敗，證明例外真的需要且有被檢查）；`Toast` 把 `info` 算成 urgent；拿掉 Toast 容器的 `aria-live`；拿掉 `CommandDialog` 的 Tab 處理或焦點還原；`TenantSwitcher` 的 `aria-current` 改為所有選項都加；拿掉 Escape 後的 `focus()`；`DatePicker` 第 3 步不排除 `aria-hidden`；`DateRangePicker` 開啟時兩顆鈕都 `aria-expanded="true"`；`FilterBarGroup` 在 consumer 給 `aria-label` 時仍輸出內部 `aria-labelledby`。每個都應至少讓一條測試失敗。

## 9. 風險

見 Proposal 第 6 節。Design 特有：

- `DatePicker` 隱藏 span 的首個 frame 為空（3.6）：螢幕閱讀器若在那一個 frame 讀取名稱會只聽到月份。以 layout effect 讀取，在瀏覽器繪製前補上，實務上不可見；若 Verify 發現問題，改為在開啟的事件處理器中同步讀取。
- 在地化守門的正規式太寬或太窄：初版只抓 Design 3.8 的三種寫法，誤判以允許清單處理。
