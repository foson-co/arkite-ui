# 01 Design：第二批公開 API 擴充

revision: 2
based_on_proposal_revision: 2

本檔依 Proposal 的建議選項（D1 到 D30）撰寫。閘門 A 若改選，回到對應小節修訂。路徑相對於 repo 根目錄，以 symbol 定位、不引用行號。

## 1. 現行架構

```text
DataTable（function component，非 forwardRef，無 ...props）
  state: expandedRows（內部 Set，functional updater）        ← 與新 prop 撞名
  selection: isSelectionControlled / uncontrolledSelectedRows / updateSelection
  <Table wrapperProps={stickyHeader ? {data-testid} : undefined}>   ← consumer 無入口
    body <tr onClick/tabIndex/onKeyDown 只在 onRowClick 時>
         展開鈕 stopPropagation → toggleExpand
    isExpanded && <tr id=expandedRowId>                           ← 收合即卸載

Steps <div ref {...props}> → 每步 <div>：圓點 div、連接線 div、標籤 <p>、說明 <p>
  status = f(index, currentStep)；連接線 = index < currentStep
Timeline <div ref {...props}> → 每項 <div>：圓點、線、date <p>、title <p>、description <div>

CollapsibleSection <div ref {...props}>
  <div row> <button aria-expanded aria-controls?> chevron <div><span title/><p desc/></div> </button> rightSlot
  isOpen && <div id=contentId>

Modal: !open → null；open → createPortal(<div role=dialog …><panel ref {...props}/></div>)
Drawer: isVisible state（transitionend 後 false）→ null
AnimatedModal/AnimatedDrawer: createPortal(<AnimatePresence>{open && …}</AnimatePresence>)
TabsContent: !forceMount && !isActive → null；否則 <div role=tabpanel hidden={!isActive}>

Combobox（forwardRef<HTMLButtonElement>，props 不含 HTML 屬性）
  Trigger <button role=combobox aria-labelledby=valueId aria-describedby=errorId?>
  Content（Radix，role=dialog，無名稱）→ 搜尋 <input placeholder> → listbox → option aria-selected=isHighlighted

DateRangePicker calendar variant / TenantSwitcher：<div ref {...rest(含 id, aria-*)}> <button trigger/> …
```

## 2. 不變量

- **I-1 展開狀態的單一來源**：`DataTable` 畫面上的展開集合 = `isExpandControlled ? expandedRows : uncontrolledExpandedRows`；元件從不修改 consumer 傳入的 `Set`；每次 `onExpandChange` 的參數是新 `Set`，且等於該次切換後的集合（AC-01 到 AC-05）。
- **I-2 列的啟動過濾**（延伸第一批 I-4、I-5）：對列 R 的 click 事件 e，展開切換或 `onRowClick` 被呼叫 ⇔ 該功能啟用 ∧ `!isInteractiveTarget(e.target, R)`；對 keydown，被呼叫 ⇒ `e.target === R`（AC-07 到 AC-10）。
- **I-3 `aria-controls` 可解析**（延伸第一批 I-7）：每個 `aria-controls` token 都指向存在的元素；`keepMounted` 時被控制內容一直存在，所以一直輸出（AC-12、AC-13、AC-40）。
- **I-4 保持掛載**：`keepMounted` 下，內容從第一次 client render 起掛載一次、直到外層卸載前不卸載；關閉時內容在 `hidden` 祖先內、不在無障礙樹、Tab 走不到；開啟時不在 `hidden` 祖先內（AC-12、AC-40、AC-44 到 AC-46、AC-49）。
- **I-5 不加新 props 時 DOM 不變**：每個元件在沒有新 props 時的 `outerHTML`（去除 `useId` id）與基準相同；例外只有 Proposal 明列的行為改變（`Steps` 根 `<ol>`、`ConfirmDialog` `<h2>`、`CollapsibleSection` 說明的標籤與 `aria-*`、`Combobox` 多選 `aria-selected`、`Alert` 關閉鈕名稱）（AC-06、AC-21、AC-33、AC-41、AC-48、AC-73、AC-93）。
- **I-6 SSR 安全**：portal 型元件在伺服器端與 hydration 前的首次 render 不呼叫 `createPortal`（AC-47）。
- **I-7 `Steps` 狀態函數**：有效狀態 `eff(i) = steps[i].status ?? derive(i, currentStep)`；圓點樣式、圓點內容、連接線顏色、`aria-current`、狀態文字都只是 `eff` 的函數；沒有任何狀態只靠顏色區分（AC-21 到 AC-26）。
- **I-8 一項一個互動元素**：可互動的 `Steps` 步驟與 `Timeline` 項目恰有一個互動元素（`a` 或 `button`），名稱只來自標籤（及狀態文字），說明類文字以 `aria-describedby` 關聯且 token 都可解析；不可互動者沒有互動元素（AC-26 到 AC-30、AC-32、AC-33）。
- **I-9 trigger 命名**：`Combobox`、`DateRangePicker` calendar variant、`TenantSwitcher` 的 trigger：`aria-labelledby`／`aria-describedby` 的每個 token 可解析；名稱非空；有 consumer 標籤來源時名稱以標籤文字開頭、以目前值（或 placeholder）結尾；consumer 的五個命名相關屬性不出現在根元素（AC-70 到 AC-78、AC-90 到 AC-95）。
- **I-10 公開面**：`api-report.txt` 的差異恰為 Proposal AC-80 所列；新增的內部 helper（`src/utils/item-action.tsx`、`src/utils/trigger-naming.ts`、`src/utils/use-has-mounted.ts`）不經 `src/index.ts` 或任何元件 `index.ts` 匯出；`bundle-isolation.txt` 不變（AC-80、AC-81）。

## 3. 契約

### 3.1 `DataTable`（S1，D1 到 D5、D8）

新增 props（`DataTableProps<T>`）：

```text
expandedRows?: Set<string | number>
defaultExpandedRows?: Set<string | number>
onExpandChange?: (expanded: Set<string | number>) => void
expandOnRowClick?: boolean
keepMounted?: boolean
wrapperProps?: TableProps['wrapperProps']     // HTMLAttributes<HTMLDivElement> & DataAttributes
```

內部（取代現有的 `expandedRows` state 與 `toggleExpand`）：

```text
isExpandControlled       = expandedRows !== undefined
[uncontrolledExpandedRows, set] = useState(() => new Set(defaultExpandedRows))
expandedSet              = isExpandControlled ? expandedRows : uncontrolledExpandedRows
updateExpanded(next)     = { if !isExpandControlled: set(next); onExpandChange?.(next) }
toggleExpand(key)        = { next = new Set(expandedSet); toggle key; updateExpanded(next) }

expandsOnRowClick        = expandOnRowClick && isExpandable
rowActivatable           = onRowClick != null || expandsOnRowClick
activateRow(row, key, gi) = { if expandsOnRowClick: toggleExpand(key); onRowClick?.(row, gi) }   // D2 順序

body <tr>:
  onClick   = rowActivatable ? e => { if isInteractiveTarget(e.target, e.currentTarget) return; activateRow(...) } : undefined
  onKeyDown = rowActivatable ? e => { if e.target !== e.currentTarget return; Enter/Space → preventDefault; activateRow(...) } : undefined
  tabIndex  = rowActivatable ? 0 : undefined
  className = rowActivatable && cn('cursor-pointer', focusRingInset)  // 其餘不變

展開鈕：onClick 照舊 stopPropagation + toggleExpand(rowKey)
  aria-controls = (isExpanded || keepMounted) ? expandedRowId : undefined

展開列：渲染條件 isExpanded || (isExpandable && keepMounted)
  hidden = keepMounted && !isExpanded ? true : undefined

forwarded = stickyHeader === 'page'
            ? omit(wrapperProps, ['tabIndex', 'role', 'aria-label', 'aria-labelledby'])   // D30；有被略過的鍵時 warnUsage('DataTable', 'wrapper-focus-without-scroll', …)
            : wrapperProps
<Table wrapperProps = stickyHeader ? { 'data-testid': 'sticky-scroll-container', ...forwarded } : forwarded>   // stickyHeader truthy 含 C 的 'page'

dev：expandOnRowClick && !isExpandable → warnUsage('DataTable', 'expand-on-row-click-without-expandable', …)
```

- `rowActivatable` 為 false 時，列的屬性與基準完全相同（I-5）。只有 `onRowClick` 時，`activateRow` 等於基準的 `onRowClick(row, globalIndex)`。
- `toggleExpand` 不再用 functional updater，與 `toggleRow` 相同取 render 當下的集合；同一個 event loop 內連續兩次切換的行為與選取相同（不在 AC 範圍）。
- 受控模式下傳入的 key 不在資料中：不渲染、照樣保留在 `onExpandChange` 的參數中（「目前集合加減一個 key」）。
- 展開列 id 沿用第一批的 `${tableId}-expanded-${globalIndex}`。
- `stickyHeader` 的型別（`boolean | 'page'`）由 change C 的 S5 提供；S1 在其合併後實作（D30）。`Table.tsx` 不動。

`WideTable` story：兩個有 `minWidth` 的 story 傳 `wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': '台股法人榜' }}`，story 頂端註解說明這是寬表格的鍵盤可達作法；`money()` 維持 `580cdf5` 的寫法不動（D5 於 revision 2 取消）。`DataTable.stories.tsx` 新增 `ControlledExpansion`、`ExpandOnRowClick`（含 play）。

### 3.2 `Steps`（S2，D9 到 D13）

型別：

```text
export type StepsStatus = 'complete' | 'current' | 'upcoming' | 'warning' | 'destructive'
export interface StepItem { label; description?; icon?; status?: StepsStatus; hint?: ReactNode; href?: string; onClick?: () => void }
export interface StepsProps extends HTMLAttributes<HTMLOListElement> { …既有…; renderLink?: (props: { href: string; children: ReactNode; className?: string; active?: boolean }) => ReactNode }
export const Steps = forwardRef<HTMLOListElement, StepsProps>
```

結構（class 只列與基準不同處；未列者與基準逐字相同）：

```text
<ol ref className={與基準根 div 相同} {...props}>
  <li key className={與基準每步 div 相同}>
    <div 圓點欄（同基準）>
      <div aria-hidden="true" className={dot(eff)}>{dotContent(eff, step.icon, i)}</div>
      {!isLast && <div className={connector(eff)} />}
    </div>
    <div 標籤欄（同基準）>
      <p className={同基準：upcoming 才 text-muted-foreground}>
        {action ?? labelContent}
      </p>
      {description && <p id={descId} className=同基準>}
      {hint && <p id={hintId} className="text-muted-foreground mt-0.5 text-xs">}
    </div>
  </li>
```

- `labelContent = <>{step.label}{srText && <span className="sr-only"> {srText}</span>}</>`；`srText = locale.steps[eff]`，只在 `eff ∈ {complete, warning, destructive}`。
- `dot(eff)`：`complete` → 基準的 `bg-primary text-primary-foreground`；`current`、`upcoming` → 基準；`warning` → `bg-warning text-warning-foreground`；`destructive` → `bg-destructive text-destructive-foreground`。
- `dotContent`：`complete` → `icon ?? <CheckIcon/>`；`warning` → `icon ?? <AlertTriangle/>`（lucide，與 `Alert` 同一圖示，`h-3.5 w-3.5`）；`destructive` → `icon ?? <X/>`；其他 → `icon ?? i + 1`。
- `connector(eff)`：見 Proposal D13；不給 `status` 時等於基準。
- `aria-current="step"`：`eff === 'current'` 時，互動步驟放在 `action`（3.3），否則放在 `<li>`。
- 有效狀態為 `current` 的步數 > 1 時 `warnUsage('Steps', 'multiple-current', …)`。
- `action` 由 3.3 的 helper 產生，`describedBy = [descId, hintId]`（存在者），`className = cn(focusRing, 'rounded-sm underline underline-offset-4 hover:decoration-2')`，`active = eff === 'current'`、`current = 'step'`。

### 3.3 共用 helper `src/utils/item-action.tsx`（S2，內部）

```text
renderItemAction({ href, onClick, renderLink, className, children, active, current, describedBy }): ReactNode | null
  若 !href && !onClick → null（呼叫端渲染靜態內容）
  若 href && renderLink：
     el = renderLink({ href, children, className, active })
     return withItemAttrs(el, { 'aria-current': active && current ? current : undefined, 'aria-describedby': describedBy })
  若 href：<a href onClick className aria-current aria-describedby>{children}</a>
  否則：<button type="button" onClick className aria-current aria-describedby>{children}</button>

withItemAttrs(el, attrs)：el 是單一、非 Fragment 的 React 元素時 cloneElement，只補 el.props 中未定義的鍵；
  aria-describedby 若 consumer 已設則以 mergeDescribedBy(consumer, ours) 合併；其他型別原樣回傳
```

- 與 `AdminLayout` 的 `withAriaCurrent` 同一規則（consumer 已設則不動、Fragment／字串／陣列原樣），但值可為 `'step'`。`AdminLayout.tsx` 不改（Proposal 3.1 non-goal，避免與 change C 重疊）。
- `Timeline`（D14）：`title` 經同一 helper，`active` 與 `current` 皆不給；`date`、`description` 元素加 id 作為 `describedBy`；`className` 同 `Steps`。根元素與無互動項目的 DOM 不變。

### 3.4 `keepMounted`（S3、S1，D6 到 D8）

共同規則：

```text
useHasMounted(): false 於 SSR 與第一次 client render；mount effect 後為 true   // src/utils/use-has-mounted.ts，內部
隱藏方式：被控制內容的最外層元素加 hidden 屬性（Tailwind v4 preflight：[hidden] { display: none !important }）
開啟中：不加 hidden（屬性不存在，不是 hidden={false} 以外的值）
```

| 元件                              | 渲染條件（原 → 新）                                                                           | 隱藏的元素與時機                                                                       | 不變的部分                                                                                                                |
| --------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Modal`                           | `open` → `open \|\| (keepMounted && hasMounted)`                                              | 外層 `role=dialog` 元素；`!open` 立即                                                  | Escape、捲動鎖定、focus trap 的 effect 仍以 `open` 為條件；焦點還原在 `open` 由 true 變 false 時的 cleanup 執行（R4）     |
| `Drawer`                          | `isVisible` → `isVisible \|\| (keepMounted && hasMounted)`                                    | 外層元素；`!isVisible`（transitionend 之後）                                           | 進場用既有雙 `requestAnimationFrame`；從 `display: none` 回到可見後 transition 照常                                       |
| `AnimatedModal`／`AnimatedDrawer` | `AnimatePresence` + `open &&` → `keepMounted` 時不經 `AnimatePresence`，以 `animate` 狀態切換 | 外層元素；exit 動畫的 `onAnimationComplete` 之後（reduced motion 時 duration 0，立即） | 不加 `keepMounted` 時沿用 `AnimatePresence`，程式路徑不變                                                                 |
| `CollapsibleSection`              | `isOpen` → `isOpen \|\| keepMounted`                                                          | 內容 `div`；`!isOpen` 立即                                                             | header 的 `border-b` 仍跟 `isOpen`                                                                                        |
| `TabsContent`                     | `forceMount \|\| isActive` → `keep \|\| isActive`，`keep = keepMounted ?? forceMount`         | 同基準（`hidden={!isActive}`）                                                         | `forceMount` 給了就 `warnDeprecated('TabsContent', 'forceMount', 'keepMounted')`；`forceMount` 從 rest 解構掉，不灑到 DOM |
| `DataTable` 展開列                | 3.1                                                                                           | 展開列 `<tr>`；`!isExpanded` 立即                                                      | 3.1                                                                                                                       |

- `CollapsibleSection`、`TabsContent`、`DataTable` 不是 portal，SSR 時照常渲染（含 `hidden`），不需要 `useHasMounted`。
- forwarded `ref`：對話框家族在 `keepMounted` 下關閉時仍指向面板（AC-44）；沒有 `keepMounted` 時與基準相同（關閉為 null）。

### 3.5 `CollapsibleSection` 標題與說明（S3，D15、D16）

```text
props 新增：keepMounted?: boolean; headingLevel?: 2 | 3 | 4 | 5 | 6
descId = useId()
button = <button type=button aria-expanded aria-controls={isOpen || keepMounted ? contentId : undefined}
                aria-describedby={description ? descId : undefined} …同基準>
           <ChevronRight …同基準/>
           <span className="block min-w-0 flex-1">                         // 基準為 <div className="min-w-0 flex-1">
             <span className="text-sm font-medium">{title}</span>
             {description && <span id={descId} aria-hidden="true" className="text-muted-foreground mt-0.5 block text-xs">}
           </span>                                                          // 基準為 <p className="text-muted-foreground mt-0.5 text-xs">
         </button>
row 內：headingLevel ? <Heading className="flex min-w-0 flex-1">{button}</Heading> : button
```

- 標題元素依賴 preflight 的 `h1..h6 { font-size: inherit; font-weight: inherit; margin: 0 }`，視覺不變；`style-browser` 以 bounding box 比對有無 `headingLevel` 時按鈕與 `rightSlot` 的位置（AC-42）。
- **R12 fallback**：若 jsdom 或 Chromium 不從 `aria-hidden` 的被參照節點計算 description，改為：可見說明保留 `aria-hidden`，另在按鈕外渲染 `<span id={descId} className="sr-only">{description}</span>` 供參照。

### 3.6 trigger 命名（S5、S7，D20、D21、D26）

共用內部 helper `src/utils/trigger-naming.ts`：

```text
resolveTriggerNaming({ id, ariaLabel, ariaLabelledBy, ariaDescribedBy, ariaInvalid, baseId, valueId, errorId, error })
  triggerId       = id ?? `${baseId}-trigger`
  aria-label      = ariaLabel
  aria-labelledby = ariaLabelledBy            ? `${ariaLabelledBy} ${valueId}`
                  : (ariaLabel || id)          ? `${triggerId} ${valueId}`      // 自我參照：取 aria-label 或 <label for>
                  : valueId                                                    // 基準行為
  aria-describedby = mergeDescribedBy(ariaDescribedBy, errorId)               // consumer 在前
  aria-invalid    = ariaInvalid ?? invalidAttr(error)
  popupName       = ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy }
                  : ariaLabel      ? { 'aria-label': ariaLabel }
                  : id             ? { 'aria-labelledby': triggerId }          // 被參照時取 <label for>
                  : { 'aria-label': fallback }                                 // Combobox：placeholder ?? locale.combobox.placeholder
```

- **`Combobox`**：新 props `id?`、`'aria-label'?`、`'aria-labelledby'?`、`'aria-describedby'?`、`'aria-invalid'?: AriaAttributes['aria-invalid']`（不繼承整包 HTML 屬性，D20）。`popupName` 套在 `PopoverPrimitive.Content`；搜尋 `input` 加 `aria-label={searchPlaceholder ?? locale.combobox.searchPlaceholder}`；option 的 `aria-selected = multiple ? isSelected : isHighlighted`（D22）。
- **`DateRangePicker` calendar variant**：從 `props` 解構出五個屬性，套在 trigger；trigger 內顯示範圍的文字包成 `<span id={valueId}>`（class 不變）；`aria-describedby` 與既有 `errorId` 合併，`aria-invalid` 與既有 `ariaInvalid` 合併（consumer 優先）。input variant 的解構與落點不變。`popupName` 不用（change D 已給彈出層 `aria-label`）。
- **`TenantSwitcher`**：同上，從 `rest` 解構，trigger 內顯示目前租戶名稱的元素加 `valueId`。`popupName` 不用（change D 採 disclosure，無 role）。
- **Spike（S5 第一個任務，時限半天，結果寫回本節）**：在 jsdom（`dom-accessibility-api`）與 Chromium（`keyboard-browser` 的 `expect.element(...).toHaveAccessibleName`）各驗證三種情況：(a) `aria-label` 自我參照；(b) `<label for>` 自我參照；(c) 彈出內容 `aria-labelledby={triggerId}` 經 `<label for>` 取名。
  - 全部成立：照上表。
  - (b) 或 (c) 不成立：**fallback**——只有 `id` 時不輸出 `aria-labelledby`（名稱＝原生 label，只有「國家」，不含目前值），彈出內容仍 `aria-labelledby={triggerId}`（非自我參照，計算 trigger 名稱時走一般 2D）。回修 Proposal AC-70、AC-90 的期望名稱，Design revision +1。
  - (a) 不成立：只有 `aria-label` 時不輸出 `aria-labelledby`（名稱只有標籤），同樣回修 AC-71、AC-92。

### 3.7 標題層級與 locale（S4、S2，D17 到 D19、D27、D28）

- `EmptyState`：`headingLevel = 3`，`` const Heading = `h${headingLevel}` ``，class 不變；`EmptyStatePresetProps` 繼承後自動支援。
- `Alert`：`headingLevel` 未給 → `<p>`；給了 → `<hN>`，class 相同。關閉鈕 `sr-only` 文字由寫死的「Dismiss」改為 `locale.alert.dismiss`（change D 不動此處，revision 2）；change D 的 `i18n-literals.test.ts` 若為它留了待處理例外，一併移除。
- `ConfirmDialog`：`<h3 id={titleId}>` → `<h2 id={titleId}>`，class 不變。
- `ErrorBoundary`：`error.message || locale.emptyState.unexpectedError`。
- locale（`src/locale/types.ts`、`en.ts`、`zh-tw.ts`）：

| 鍵                           | en                            | zh-TW              | 插入位置（避免平行 slice 衝突）       | slice |
| ---------------------------- | ----------------------------- | ------------------ | ------------------------------------- | ----- |
| `steps.complete`             | Completed                     | 已完成             | 新 namespace，緊接在 `sheetSelect` 後 | S2    |
| `steps.warning`              | Warning                       | 警告               | 同上                                  | S2    |
| `steps.destructive`          | Error                         | 錯誤               | 同上                                  | S2    |
| `emptyState.unexpectedError` | An unexpected error occurred. | 發生未預期的錯誤。 | `emptyState` 內，`retryLabel` 之後    | S4    |
| `alert.dismiss`              | Dismiss                       | 關閉               | 新 namespace，緊接在 `toast` 後       | S4    |

### 3.8 公開型別差異

見 Proposal AC-80。`api-report.txt` 由 `pnpm vitest run src/api-surface.test.ts -u` 產生，不手改。

## 4. Failure semantics

| 情況                                                                               | 行為                                                                                                                             |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `expandOnRowClick` 但不可展開                                                      | 不切換；dev 警告一次（AC-11）                                                                                                    |
| 受控 `expandedRows` 沒有 `onExpandChange`                                          | 畫面不變、不丟錯（AC-03）                                                                                                        |
| `expandedRows` 含不存在的 key                                                      | 不渲染，保留在下一個集合中                                                                                                       |
| `Steps` 多個 `current`                                                             | 全部標 `aria-current`；dev 警告一次（AC-25）                                                                                     |
| `renderLink` 回傳 Fragment／字串／null                                             | 原樣渲染，不補 `aria-current`／`aria-describedby`（與 `AdminLayout` 相同）；null 時該步沒有標籤文字（consumer 責任，JSDoc 寫明） |
| `headingLevel` 在 JS 中傳入 2 到 6 以外的值                                        | 不做執行期驗證（與 `CardHeader` 相同），型別擋下                                                                                 |
| `keepMounted` 於 SSR                                                               | portal 型不渲染；其他照常渲染含 `hidden`（AC-47）                                                                                |
| `keepMounted` 於未載入 Tailwind preflight 的環境                                   | `hidden` 可能被 display class 蓋掉（R5），文件寫明需要 `[hidden] { display: none !important }`                                   |
| `Drawer` 在沒有 transition 的環境（transitionend 不觸發）                          | 與基準相同（基準即依賴 transitionend 卸載）；`keepMounted` 時同樣依賴它進入 `hidden`；測試以 `fireEvent.transitionEnd` 驅動      |
| `stickyHeader="page"` 且 `wrapperProps` 有 `tabIndex`／`role`／`aria-label(ledby)` | 不轉傳這四個鍵、其餘照轉；dev 警告一次（D30、AC-96）                                                                             |
| `TabsContent` 同時給 `forceMount` 與 `keepMounted`                                 | 以 `keepMounted` 為準；仍發出 `forceMount` 棄用警告                                                                              |

## 5. Schema／migration／相容性

- 無資料層。
- consumer 可見的改變（changeset 與 `MIGRATION.md`，AC-82、AC-84）：`Steps` 根 `<ol>`／ref 型別（D10）；`StepsStatus` 擴大（D9）；新 locale namespace／鍵（D11、D27、D28）；`TabsContent` `forceMount` 棄用（D6）；`ConfirmDialog` `<h2>`（D19）；`CollapsibleSection` 按鈕名稱只剩標題（D16）；`Combobox` 多選 `aria-selected`（D22）；`DateRangePicker` calendar variant 與 `TenantSwitcher` 的 `id`／`aria-*` 落點（D26）；`Alert` 關閉鈕名稱來源（D28，英文與 0.25.0 相同）。
- 與第一批同版（0.26.0）發布；第一批的 `alertdialog` 與本 change 的 `<h2>` 在同一個 `MIGRATION.md` 標題下。

## 6. 授權邊界

無。瀏覽器端元件，不涉及身分、租戶或資源存取。`TenantSwitcher` 只改屬性落點，不改租戶清單或選取邏輯。

## 7. 被否決方案

- `onExpandedChange` 別名（D1）：一出生就兩個名字。
- 全函式庫用 `forceMount`（D6）：與 Radix、cmdk 的 `forceMount` 語意衝突。
- lazy `keepMounted`（D7）：與 `TabsContent` 既有語意不同。
- 自動給寬表格捲動容器 `tabIndex`（D4）：行為改變大、沒有名稱來源。
- 整個步驟包成連結（D12）：說明被併進名稱、連接線可點。
- `Steps` `role="list"`（D10 的替代）：保留給閘門 A 選擇。
- `Combobox` 繼承 `HTMLAttributes<HTMLButtonElement>`（D20）：與 Radix `Trigger asChild` 的 props 互相覆蓋。
- 對話框用 `inert` 取代 `hidden`：`inert` 仍佔版面與繪製（fixed 遮罩會擋住頁面），需要另外隱藏。
- `DateRangePicker`／`TenantSwitcher` 新增 `triggerProps`（D26）：同一屬性有兩個入口。

## 8. 測試策略

| 不變量／AC                               | 測試                                                                                                                                                                                           | project                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| I-1／AC-01 到 AC-04                      | `DataTable.test.tsx`：受控、非受控、無 callback；斷言 `onExpandChange` 參數為新物件、prop `Set` 未被改                                                                                         | `unit`                                      |
| I-1／AC-05                               | fast-check：資料長度、`getRowKey`、分頁大小、點擊序列；受控模式另以隨機 S rerender；以參考模型（對稱差）比對；`numRuns` ≥ 100                                                                  | `unit`                                      |
| I-5／AC-06                               | 既有三個測試檔不改；`outerHTML` 基準比對（實作者在 `335d9b8` 擷取，去除 `useId`）                                                                                                              | `unit`                                      |
| I-2／AC-07 到 AC-11                      | 例舉：列文字、展開鈕（計數恰 1）、勾選框、列內按鈕、portal（列內按鈕開 `Modal` 後點其按鈕）、兩者並存的呼叫次數與順序、`warnUsage` spy（production 以 `vi.stubEnv` 驗證不警告）                | `unit`                                      |
| I-2／AC-09、AC-10 鍵盤                   | 新增案例於 `DataTable.keyboard.test.tsx`                                                                                                                                                       | `unit`、`keyboard-browser`                  |
| I-3、I-4／AC-12、AC-13                   | 例舉：`renderExpandedRow` spy 呼叫次數＝本頁列數、`hidden`、輸入值保留；fast-check：隨機切換後未隱藏的列＝展開集合 ∩ 本頁、`aria-controls` 可解析、兩表 id 唯一                                | `unit`                                      |
| AC-14、AC-15                             | 例舉：有／無 `minWidth`、`maxHeight` 合併、`data-testid` 合併                                                                                                                                  | `unit`                                      |
| AC-96                                    | 例舉：`stickyHeader="page"` 時四鍵被略過、其他鍵與 testid 保留、`warnUsage` spy；需 change C S5 已合併                                                                                         | `unit`                                      |
| AC-16                                    | 真實瀏覽器：Tab 到捲動容器、ArrowRight、`scrollLeft` 增加                                                                                                                                      | `keyboard-browser`                          |
| AC-17、AC-18                             | story 與 play；axe                                                                                                                                                                             | `storybook`                                 |
| I-7／AC-20 到 AC-26                      | `Steps.test.tsx` 例舉；fast-check（AC-24）以 `eff` 參考實作比對連接線 class 與 `aria-current` 計數；`warnUsage` spy；en、zh-TW 狀態文字                                                        | `unit`                                      |
| I-8／AC-26 到 AC-30、AC-32               | 例舉：`<a>`、`<button>`、`renderLink`（回傳 React Router 風格元件、Fragment、已設 `aria-current`）、`toHaveAccessibleName`／`toHaveAccessibleDescription`；Enter／Space 於 `keyboard-browser`  | `unit`、`keyboard-browser`                  |
| AC-31、AC-63                             | 型別測試檔（`*.test-d.ts` 或 `@ts-expect-error` 於 `.test.tsx`，由 `pnpm typecheck` 執行）                                                                                                     | typecheck                                   |
| AC-21、AC-33、AC-41、AC-48、AC-73、AC-93 | 既有測試不改；必要時 `outerHTML` 基準比對                                                                                                                                                      | `unit`                                      |
| I-4／AC-40、AC-44 到 AC-46、AC-49        | 例舉每個元件；fast-check：元件 × 開關序列，以 mount／unmount 計數探針、`hidden` 祖先、`userEvent.tab()` 走不到；`Drawer` 以 `fireEvent.transitionEnd`、`Animated*` 以 reduced motion mock 驅動 | `unit`                                      |
| AC-45 焦點、捲動鎖定                     | `Modal.keyboard.test.tsx` 等新增 `keepMounted` 案例（開、關、焦點還原）                                                                                                                        | `unit`、`keyboard-browser`                  |
| R5／I-4                                  | `style-browser`：`keepMounted` 關閉時對話框外層與展開列 computed `display` 為 `none`                                                                                                           | `style-browser`                             |
| I-6／AC-47                               | `react-dom/server` `renderToString`＋`hydrateRoot`，spy `console.error` 無 hydration 警告                                                                                                      | `unit`                                      |
| AC-42、AC-43、R12                        | `CollapsibleSection.test.tsx`：heading 結構、名稱與描述；`keyboard-browser` 以 Chromium 再驗名稱與描述；`style-browser` bounding box 比對                                                      | `unit`、`keyboard-browser`、`style-browser` |
| AC-60 到 AC-62、AC-64 到 AC-66           | 各元件測試；`LocaleProvider` 覆寫；change D 的 `i18n-literals.test.ts`                                                                                                                         | `unit`                                      |
| I-9／AC-70 到 AC-77                      | `Combobox.test.tsx` 例舉；fast-check（AC-76）：五屬性 × 值 × `multiple`，斷言 IDREF 可解析、名稱非空、彈出內容名稱、搜尋框名稱                                                                 | `unit`                                      |
| AC-78、spike                             | `Combobox.keyboard.test.tsx` 新增 Chromium 名稱案例                                                                                                                                            | `keyboard-browser`                          |
| I-9／AC-90 到 AC-95                      | `DateRangePicker.test.tsx`、`TenantSwitcher.test.tsx` 例舉與 fast-check；`FormField` 整合                                                                                                      | `unit`                                      |
| AC-34、AC-50、AC-79                      | story 與 play；axe                                                                                                                                                                             | `storybook`                                 |
| I-10／AC-80、AC-81                       | `api-surface.test.ts`；`pnpm build` 後 `git diff --exit-code llms.txt llms-full.txt bundle-isolation.txt`；helper 不匯出（grep `src/index.ts` 與各 `index.ts`）                                | `unit`、CI                                  |
| AC-85、AC-86                             | 既有 `focus-source.test.ts`、`a11y-overrides.test.ts`                                                                                                                                          | `unit`                                      |

**突變建議（給 Verify）**：`toggleExpand` 改回修改內部 state（受控模式應失敗）；`updateExpanded` 直接 `expandedRows.add`（AC-02 應失敗）；列 `onClick` 拿掉 `isInteractiveTarget`；展開鈕拿掉 `stopPropagation`（AC-08 切換兩次）；`keepMounted` 時忘了 `hidden`；`aria-controls` 只在展開時輸出（AC-12）；`useHasMounted` 改成直接 true（AC-47）；連接線改回 `index < currentStep`（AC-24 有 status 時失敗）；拿掉 `sr-only` 狀態文字；`withItemAttrs` 覆寫 consumer 的 `aria-current`；`Combobox` 只給 `aria-label` 時仍輸出 `aria-labelledby={valueId}`（AC-71）；`TenantSwitcher` 的 `aria-label` 留在根元素（AC-95）。每個都應至少讓一條測試失敗。

## 9. 風險

見 Proposal 第 6 節 R1 到 R14。設計層額外兩點：

- `Animated*` 在 `keepMounted` 下不經 `AnimatePresence`，exit 結束的判斷改由 `onAnimationComplete`；framer-motion 10 到 12（peer 範圍）的 callback 時機需在 `Motion.test.tsx` 以 reduced motion 與一般 duration 各驗一次。
- `DataTable` 的 `wrapperProps` 原樣交給 `Table`，`Table` 把 `className` 灑在 `scrollClass` 之後（會取代捲動容器 class）。這是 `Table` 的既有行為、屬 change C 範圍；`DataTable` JSDoc 建議用 `Table` 的 `wrapperClassName` 語意（`DataTable` 不另開 prop）。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                      |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                      |
| 2        | 2026-12-09 | 依 Proposal revision 2：3.1 的 `WideTable` story 只加 `wrapperProps`（D5 取消）；3.7 的 `Alert` 關閉鈕直接由寫死字面改為 `alert.dismiss`（change D 不動） |
