# 01 Design：無障礙第一批修正

revision: 1
based_on_proposal_revision: 1

本檔依 Proposal 的建議選項（D1、D2-A、D3、D4、D5-A、D6、D7-(b)、D8 到 D19）撰寫。閘門 A 若改選，回到對應小節修訂。

## 1. 現行架構

```text
ConfirmDialog
  └ Modal(title=undefined, showCloseButton=false)          ← header 不渲染
      <div role=dialog aria-modal>                         ← 無 labelledby／describedby（#21）
        <div backdrop/>
        <div 面板 ref className {...props}>                ← consumer 的 aria-* / role 落在這裡
          body: <h3>{title}</h3> <p>{description}</p>      ← 無 id

Drawer／AnimatedModal／AnimatedDrawer：同上結構
SheetSelect → Drawer(無 title) → <div>{title}</div> + <div role=listbox aria-label=字串 title 才有>

DataTable <tr onClick=onRowClick(無條件) onKeyDown=(target===currentTarget 才處理)>
Card      <div role=button onClick=consumer(無條件) onKeyDown=(target===currentTarget 才處理)>
Tree      <div role=treeitem onClick=select onKeyDown=select(無 target 檢查，preventDefault)>
FileUpload <div role=button onClick=input.click() onKeyDown=input.click()(皆無 target 檢查)>

React 合成事件沿 React 樹冒泡：portal（Modal、ConfirmDialog、Radix 選單）內的點擊會冒到上述容器。
```

## 2. 不變量

- **I-1** 對話框家族與 `ConfirmDialog`、`SheetSelect` 開啟時：對話框元素的 `aria-labelledby`、`aria-describedby` 每個 token 都指向文件中存在的元素（AC-04、AC-11、AC-12）。
- **I-2** 四個語意屬性（`aria-label`、`aria-labelledby`、`aria-describedby`、`role`）只出現在對話框元素，不出現在面板元素；其他 consumer 屬性只出現在面板元素（AC-06 到 AC-11、AC-13）。
- **I-3** 對話框名稱只有一個來源，優先序：consumer `aria-labelledby` > consumer `aria-label` > 內部標題 id；說明為合併，consumer token 在前（AC-07 到 AC-09）。
- **I-4** 對任何容器 C 與 click 事件 e：外層動作（`onRowClick`、`Card` `onClick`、`Tree` `onSelect`、`FileUpload` 開檔）被呼叫 ⇔ `!isInteractiveTarget(e.target, C)`（AC-20 到 AC-22、AC-30、AC-31、AC-34、AC-36）。
- **I-5** 對任何容器 C 與 keydown 事件 e：外層動作被呼叫 ⇒ `e.target === C`（AC-23、AC-32、AC-33、AC-36）。
- **I-6** `isInteractiveTarget` 是純函式：只讀 DOM，不改 DOM、不依賴 React；容器本身是否符合選擇器 S 不影響結果（AC-27）。
- **I-7** 每個 `aria-controls` token 都指向存在的元素；被控制內容卸載時不輸出 `aria-controls`（AC-24、AC-50 到 AC-53、AC-55）。
- **I-8** 本 change 產生的 id 都來自 `useId()`（或 consumer 給的 `id`），同頁唯一、SSR 與 hydration 一致（AC-25、AC-51、AC-55）。
- **I-9** 公開型別與匯出不變：不新增 props、不新增 locale 鍵、`useSidebar()` 回傳值不變、helper 不匯出（AC-56、AC-60）。

## 3. 契約

### 3.1 對話框屬性路由（S1）

四個元件（`Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`）在解構 props 時，把四個語意屬性從 rest 中取出：

```text
{ 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy, role, ...props }      // props 照舊灑在面板

headerRendered    = title || description || showCloseButton   // D5-A（原為 title || showCloseButton）
titleRendered     = headerRendered && title
descRendered      = headerRendered && description             // 等於 description（D5-A 後）

對話框元素：
  role              = role ?? 'dialog'
  aria-label        = ariaLabel
  aria-labelledby   = ariaLabelledBy                         // consumer 給了：整個取代
                    ?? (ariaLabel ? undefined                // consumer 只給 aria-label：不輸出內部值
                        : titleRendered ? titleId : undefined)
  aria-describedby  = mergeDescribedBy(ariaDescribedBy, descRendered && descriptionId)
```

- `mergeDescribedBy` 沿用 `src/utils/field-a11y.ts`（已存在、內部）。
- header 條件改成 `title || description || showCloseButton`。只有 `description` 時 header 內只有說明 `<p>`，沒有標題與關閉鈕；有 `title` 或有關閉鈕時 header 的 DOM 與 class 不變（AC-13）。
- 型別不變：四個屬性本來就在 `HTMLAttributes<HTMLDivElement>` 中。
- 元件 JSDoc（不進 `api-report.txt`）補一句：這四個屬性落在對話框元素，其他屬性落在面板。

**`ConfirmDialog`（D1、D2-A）**

```text
titleId = useId(); descriptionId = useId()
<Modal role="alertdialog" aria-labelledby={titleId}
       aria-describedby={description ? descriptionId : undefined} …既有 props>
  … <h3 id={titleId} className=(不變)>{title}</h3>
    {description && <p id={descriptionId} className=(不變)>{description}</p>}
```

`ConfirmDialog` 不接受 consumer 的 `aria-*`（型別不變），所以不會和 D4 衝突。初始焦點仍由 `Modal` 的 focus trap 決定（第一個可聚焦元素＝取消鈕，符合 APG alertdialog「聚焦最不具破壞性的動作」）。

**`SheetSelect`（D6）**

```text
headingId = useId()
title 存在：
  <Drawer aria-labelledby={headingId} …>
    <div id={headingId} className=(不變)>{title}</div>
    <div role=listbox aria-labelledby={headingId}>
title 不存在：
  name = trigger 的 consumer aria-labelledby ? { 'aria-labelledby': 同值 }
       : trigger 的 consumer aria-label     ? { 'aria-label': 同值 }
       : { 'aria-label': placeholder ?? locale.sheetSelect.placeholder }
  <Drawer {...name}> … <div role=listbox {...name}>
```

`SheetSelect` 目前把 `aria-label`／`aria-labelledby` 留在 `...props` 灑給 trigger；實作時從 props 讀值（不從 rest 移除，trigger 行為不變）。

### 3.2 `isInteractiveTarget`（S2）

檔案：`src/utils/interactive-target.ts`（新，內部；不經 `src/index.ts`、元件 `index.ts` 匯出，與 `field-a11y.ts` 同一慣例）。

```ts
export function isInteractiveTarget(target: EventTarget | null, container: Element): boolean
```

語意：

1. `target` 不是 `Element`（含 `null`）：回 `false`。（click 事件的 target 一定是 Element；防禦用。）
2. `!container.contains(target)`：回 `true`（來自 portal，Proposal 坑 5）。
3. 從 `target` 起，沿 `parentElement` 往上，**在到達 `container` 前**，任一元素 `matches(S)` 即回 `true`。
4. 否則回 `false`。

選擇器 S（單一常數字串，同檔匯出給測試）：

```text
a[href], button, input:not([type="hidden"]), select, textarea, label, summary,
[contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"]),
[role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"],
[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"],
[role="tab"], [role="combobox"], [role="textbox"], [role="searchbox"], [role="slider"],
[role="spinbutton"]
```

- 停用的 `button`／`input` 仍符合 S（Proposal D8）。
- 不含 `[data-*]` 退出屬性（D8）。
- 第 3 步不含 container：可點列（`tabindex="0"`）、`Card`（`role="button"`）、`treeitem`（`tabindex="0"`）、拖放區（`role="button"`）本身都符合 S（坑 7）。

### 3.3 事件處理矩陣（S2、S3）

| 元件         | click                                                                                                    | keydown（Enter／Space）                                                   | 既有的 `stopPropagation` |
| ------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------ |
| `DataTable`  | `(e) => { if (isInteractiveTarget(e.target, e.currentTarget)) return; onRowClick(row, globalIndex) }`    | 不變（`target !== currentTarget` 即 return）                              | 保留（勾選框、展開鈕）   |
| `Card`       | `onClick` 存在時包一層：互動後代或 portal 即 return，否則呼叫 consumer `onClick(e)`；沒有 `onClick` 不包 | 不變                                                                      | 無                       |
| `Tree`       | `treeitem`：互動後代或 portal 即 return；停用即 return；否則 `onSelect`                                  | **新增** `target !== currentTarget` 即 return（在 `preventDefault` 之前） | 保留（展開鈕、勾選框）   |
| `FileUpload` | 拖放區：互動後代或 portal 即 return；否則 `handleClick()`                                                | **新增** `target !== currentTarget` 即 return（在 `preventDefault` 之前） | 保留（移除鈕在拖放區外） |

注意：`Tree` 的展開鈕本身是 `button`，被點時已 `stopPropagation`，即使沒有也會被 helper 擋下；兩者並存無害。`Card` 傳給 consumer 的事件物件與 0.25.0 相同（同一個合成事件）。

### 3.4 展開／收合控制項（S2、S4）

**`DataTable`（D13）**：`tableId = useId()`；每一可展開列的展開列 id 為 `` `${tableId}-expanded-${globalIndex}` ``，放在展開列的 `<TableRow>`（`<tr>`）。展開鈕：`aria-expanded={isExpanded}`、`aria-controls={isExpanded ? 該 id : undefined}`。用 `globalIndex` 而不是 `rowKey`，是因為 `rowKey` 可能含空白等不適合放進 id 的字元；排序後 id 會跟著索引變，但 `aria-controls` 每次渲染一起重算，兩者永遠一致。

**`Sidebar`／`SidebarToggle`（D14）**：

```text
Sidebar: sidebarId = props.id ?? useId()
  <SidebarIdContext.Provider value={sidebarId}>       // 新的內部 context，不匯出
    <aside id={sidebarId} …>
SidebarToggle: id = useContext(SidebarIdContext)
  <button aria-expanded={!collapsed} aria-controls={id} … {...props}>
```

`SidebarContextValue`、`useSidebar()` 不變。consumer 的 `{...props}` 仍在最後，consumer 若自己傳 `aria-expanded`／`aria-controls` 以 consumer 為準（與現行 spread 順序一致）。

**`AdminLayout` `SidebarBrand`（D15、D16）**：

```text
收合：<button aria-label={locale.adminLayout.expandMenu} aria-expanded={false}
              aria-controls={sidebarId} title=(不變) ref={expandRef} …>
展開：<SidebarToggle ref={toggleRef} />            // aria-* 由 SidebarToggle 自己帶

焦點移交：
  按下時若 document.activeElement === 被按的按鈕 → 記下 pendingFocus = 'toggle' | 'expand'
  collapsed 改變後的 effect：pendingFocus 對應的 ref 存在 → focus()，清除 pendingFocus
  程式呼叫 setCollapsed（沒有經過按鈕）→ pendingFocus 為空 → 不移動焦點（AC-54）
```

`SidebarBrand` 在 `Sidebar` 內渲染，`sidebarId` 經 `SidebarIdContext` 取得。`pendingFocus` 的狀態必須放在 `SidebarBrand` 兩個分支共用的位置（`SidebarBrand` 本身不會卸載，只有它回傳的子樹換掉），用 `useRef` 保存。

**`CollapsibleSection`（D17）**：`contentId = useId()`；內容 `<div id={contentId}>`（只在 `isOpen` 時渲染，與現行相同）；按鈕 `aria-controls={isOpen ? contentId : undefined}`。

### 3.5 開啟狀態 story（S1，D19）

- 每個 story 的 render 初始仍為關閉（觸發鈕＋`useState(false)`），在 story 物件加 `play`：
  1. `await userEvent.click(canvas.getByRole('button', { name: <觸發鈕文字> }))`。
  2. 對話框 portal 到 `body`，所以用 `within(document.body)`（或 `screen`）`findByRole('dialog' | 'alertdialog', { name })`。
  3. 等動畫結束：等面板元素的 `getAnimations()` 全部 `finished`（`Modal` 的 `animate-in`、`Drawer` 的 transform transition、framer-motion 的 WAAPI 動畫都會出現在 `getAnimations()`）。若某元件的動畫不經 WAAPI，退為等該元件的動畫時間（`Modal` 200ms、`Drawer` 300ms）並在 Build 記錄。
  4. `expect(dialog).toHaveAccessibleName(<名稱>)`。
- `@storybook/addon-a11y` 的 `afterEach` 只在 `viewMode === 'story'` 執行，play 結束後才跑 axe（`node_modules/@storybook/addon-a11y/dist/_browser-chunks/chunk-2FVV6YOY.js`），context 是整個 `body`，涵蓋 portal。
- 不加任何 `parameters.a11y`（`a11y-overrides.test.ts` 的 `EXPECTED` 不變）。

## 4. Failure semantics

- consumer 同時給 `aria-labelledby` 與 `aria-label`：照 accname，`aria-labelledby` 生效，兩者都輸出（與原生 HTML 行為一致）。
- consumer 的 `aria-labelledby` 指向不存在的 id：原樣輸出（consumer 責任），I-1 對 consumer token 不作保證；AC-11 的 property 測試只產生存在的 id。
- consumer `role` 不是 `dialog`／`alertdialog`：原樣輸出（R7）。
- `isInteractiveTarget` 收到非 Element target：回 `false`，外層動作照常（與 0.25.0 相同）。
- 焦點移交時目標按鈕不存在（例如 consumer 以 `classNames` 隱藏、或 `collapsible` 被改成 false）：不移動焦點，不丟例外。
- play function 失敗（找不到對話框或名稱不符）：story 測試失敗，等同 AC-17 不通過，不以 override 繞過。

## 5. Schema／migration／相容性

- 無資料、無 token、無匯出、無型別變更。`api-report.txt` 預期逐字不變（AC-60），`bundle-isolation.txt` 不變（AC-61）。
- consumer 可見的 DOM／行為改變：`ConfirmDialog` role、四個語意屬性的落點、只有說明時 header 會渲染、四個容器的點擊與鍵盤過濾、展開控制項的 `aria-*`、`<aside>`／展開列／收合內容新增 id、品牌展開鈕的名稱、焦點移交。全部列入 changeset 與 `MIGRATION.md`（AC-62、AC-63）。
- Rollback：revert 對應 slice 的 commit 即可，無資料殘留。

## 6. 授權邊界

不適用（純 UI 元件，無身分、租戶或資源存取）。

## 7. 被否決方案

- `ConfirmDialog` 改把 `title`／`description` 傳給 `Modal`：版面改變（Proposal 坑 1）。
- 整包 `{...props}` 搬到對話框元素，或新增 `dialogProps`：破壞 `ref`／`className` 落點，或改型別。
- `isInteractiveTarget` 只用 `target.closest(S)`：會把容器本身算進去（坑 7），也抓不到 portal（坑 5）。
- 用 `e.nativeEvent.composedPath()` 判斷 portal：React 合成事件的 portal 冒泡不反映在原生路徑上，判斷不出「經 React 樹冒上來」的事件；`container.contains(target)` 正好就是要的條件。
- 鍵盤也改用 helper：會讓被程式聚焦的非互動後代重新觸發外層動作（D9）。
- `useSidebar()` 回傳值加 `id`：公開回傳值變動（坑 10）。
- `aria-controls` 在收合時仍輸出（指向不存在的 id）：違反 I-7；axe 對懸空 IDREF 的處理隨規則版本不同，不依賴。
- 開啟狀態 story 以初始開啟實作：autodocs 頁被遮罩蓋住（坑 13）。
- `SheetSelect` 無標題時以 `aria-labelledby` 指向 trigger：名稱含選取值，且跨瀏覽器追溯 `<label for>` 不一致（D6）。

## 8. 測試策略

| 不變量／AC               | 測試                                                                                                                                                                                                                                                                                    | project                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| AC-01 到 AC-03、AC-05    | `ConfirmDialog.test.tsx`：`getByRole('alertdialog', { name })`、`toHaveAccessibleDescription`、`queryByRole('dialog')` 為 null、ReactNode 標題、`DeleteConfirmDialog`（en 與 zh-TW locale）、初始焦點、`loading` 時 Escape、`className`／`ref` 落點、`className` 字串與 0.25.0 基準相同 | `unit`                     |
| I-1／AC-04               | fast-check：`variant` × `icon` × `description` × `loading` × `size`，斷言 role、名稱、每個 IDREF token 都找得到；`numRuns` ≥ 100                                                                                                                                                        | `unit`                     |
| I-2、I-3／AC-06 到 AC-10 | 以四個元件為資料的參數化例舉測試（`describe.each`）：屬性落點（對話框元素 vs `ref` 指向的面板）、優先序、合併順序                                                                                                                                                                       | `unit`                     |
| I-1、I-2、I-3／AC-11     | fast-check：四元件 × `title`／`description`／`showCloseButton`／四個 consumer 屬性的有無組合；斷言 IDREF 存在、面板沒有四屬性、有名稱來源時名稱非空                                                                                                                                     | `unit`                     |
| AC-12、AC-13             | 例舉：只有說明時可見且為 description；有 `title`／關閉鈕時 header DOM 與 class 與 0.25.0 基準相同（實作者在 `54af28f` 擷取 `outerHTML` 基準，去除 `useId` 產生的 id 後比對）；既有測試檔不改                                                                                            | `unit`                     |
| AC-14 到 AC-16           | `SheetSelect.test.tsx`：字串／ReactNode 標題、無標題四種 fallback、trigger 屬性與選取行為不變                                                                                                                                                                                           | `unit`                     |
| AC-17、AC-18             | story 加 play；`storybook` project 的 axe；`a11y-overrides.test.ts` 不改即通過；AC-18 以一條 `unit` 測試 `composeStories` 渲染該 story（不執行 play），斷言文件中沒有 `role="dialog"`／`"alertdialog"`                                                                                  | `storybook`、`unit`        |
| I-6／AC-27               | `src/utils/interactive-target.test.ts`：fast-check 產生 DOM 樹（容器 1 到 4 層、每層隨機取 S 內或 S 外的標籤／屬性、隨機 portal 節點），以獨立的參考實作（逐層 `matches`）比對；另有例舉表涵蓋 S 的每一項、停用按鈕、容器本身符合 S、非 Element target                                  | `unit`                     |
| I-4／AC-20、AC-21、AC-22 | `DataTable.test.tsx`：fast-check 從 AC-20 的元素集合抽 E（含子孫 `svg`／`span`）放進 `render` 欄，點擊斷言 `onRowClick` 呼叫次數；例舉：非互動內容、跨頁 `globalIndex`、停用按鈕（`fireEvent.click`）、列內按鈕開 `Modal` 後點其按鈕、`ActionButtons` 的選單項目                        | `unit`                     |
| I-5／AC-23               | 既有 `DataTable.keyboard.test.tsx` 不改；新增 `<tr>` 沒有 `role` 的斷言                                                                                                                                                                                                                 | `unit`、`keyboard-browser` |
| I-7、I-8／AC-24 到 AC-26 | `DataTable.test.tsx`：`aria-expanded`、`aria-controls` 指向的 `<tr>` 存在且含內容、收合時無屬性、兩表 id 唯一、名稱切換不變                                                                                                                                                             | `unit`                     |
| I-4、I-5／AC-30 到 AC-32 | `Card.test.tsx`：內層按鈕點擊、portal（卡片內按鈕開 `ConfirmDialog`，點確認）、非互動區點擊（斷言收到同一 click 事件）、既有測試不改                                                                                                                                                    | `unit`                     |
| I-5／AC-33、AC-34、AC-35 | `Tree.test.tsx`（`unit`）＋新 `Tree.keyboard.test.tsx`（`unit`＋`keyboard-browser`）：勾選框聚焦按 Enter／Space 切換且不選取（真實瀏覽器驗證 `preventDefault` 不再擋掉原生 click）；`label` 內連結的點擊與 Enter                                                                        | `unit`、`keyboard-browser` |
| I-4、I-5／AC-36、AC-37   | `FileUpload.test.tsx`：`children` 內按鈕點擊與 Enter／Space（spy `HTMLInputElement.prototype.click`）、拖放區點擊與鍵盤不變；keyboard 案例同樣放進 `keyboard-browser`                                                                                                                   | `unit`、`keyboard-browser` |
| I-7、I-8／AC-50、AC-51   | `Sidebar.test.tsx`：`aria-expanded` 切換、`aria-controls` 指向 `<aside>`、consumer `id`、兩個 `Sidebar` id 不同                                                                                                                                                                         | `unit`                     |
| AC-52、AC-53             | `AdminLayout.test.tsx`：收合時品牌展開鈕的名稱（en、zh-TW，有／無 `collapsedLogo`）、`aria-expanded`、`aria-controls`、`title`；展開時 toggle 的屬性                                                                                                                                    | `unit`                     |
| AC-54                    | 新 `AdminLayout.keyboard.test.tsx`：Tab 到 toggle、Enter、斷言 `activeElement`；再 Enter；程式切換不移焦點                                                                                                                                                                              | `unit`、`keyboard-browser` |
| I-7、I-8／AC-55          | `CollapsibleSection.test.tsx`：開合時 `aria-controls` 有無與指向、兩實例 id 不同、根元素 consumer `id`                                                                                                                                                                                  | `unit`                     |
| I-9／AC-56               | `Sidebar.test.tsx`：`Object.keys(useSidebar())`；各元件 `className` 字串與 0.25.0 基準比對；既有測試不改                                                                                                                                                                                | `unit`                     |
| I-9／AC-60、AC-61        | 既有 `api-surface.test.ts`；`pnpm build` 後 `git diff --exit-code llms.txt llms-full.txt bundle-isolation.txt`                                                                                                                                                                          | `unit`、CI                 |
| AC-64                    | 既有 `focus-source.test.ts`                                                                                                                                                                                                                                                             | `unit`                     |

**突變建議（給 Verify）**：把 `isInteractiveTarget` 的 `container.contains` 判斷刪掉；把第 3 步改成包含 container；從 S 拿掉 `label`；拿掉 `Tree` 新增的 target 檢查；讓對話框元素的 `aria-labelledby` 在 consumer 給 `aria-label` 時照樣輸出內部 id；把 header 條件改回 `title || showCloseButton`；讓 `CollapsibleSection` 收合時仍輸出 `aria-controls`；拿掉 `AdminLayout` 的焦點移交。每個都應至少讓一條測試失敗。

## 9. 風險

見 Proposal 第 6 節 R1 到 R8。設計層額外兩點：

- `Card` 包一層 click 處理器後，consumer 拿到的仍是同一個合成事件，但 `Card` 的 `onClick` 不再是 consumer 傳入的同一個函式參照；consumer 若以 `ref.current.onclick` 之類方式檢查（不支援的用法）會不同。
- AC-13 的 header 基準比對需要去除 `useId` 產生的 id 才穩定；實作者擷取基準時記錄去除方式。
