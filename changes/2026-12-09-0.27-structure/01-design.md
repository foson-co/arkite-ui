# 01 Design：0.27 結構性無障礙修正

revision: 2
based_on_proposal_revision: 1

所有路徑相對於 repo 根目錄，以 symbol 定位、不引用行號。

## 1. 現行架構

- **`Card`**（`src/components/card/Card.tsx`）：`forwardRef<HTMLDivElement>`，根 `div` 外包 `CardDensityContext` 與 `CardSurfaceContext`。`isInteractive = onClick != null` 同時決定 `role="button"`、`tabIndex`、`onKeyDown` 的 Enter／Space、`cursor-pointer`／hover 陰影與 `focusRing`。點擊以 `isInteractiveTarget` 過濾。`CardHeader` 以 `headingLevel` 渲染標題，`action`／`actions` 是右側 slot。
- **共用 helper**：`src/utils/interactive-target.ts`（`INTERACTIVE_SELECTOR`、`isInteractiveTarget`）；`src/utils/item-action.tsx`（`renderItemAction`、`withItemAttrs`、`ItemRenderLink`）；`src/utils/focus.ts`（外框 recipe，`focus-source.test.ts` 守門）；`src/utils/deprecate.ts`（`warnUsage`／`warnDeprecated`，`process.env.NODE_ENV === 'production'` 時提早 return；Rollup 會把空函式的呼叫連同字串參數一起移除，實測 production bundle 沒有 `warnUsage` 字串）。
- **`Tree`**（`src/components/tree/Tree.tsx`）：`Tree` 持有三組受控／非受控狀態（`expandedSet`、`checkedSet`、`selectedKey`），`parentMap`／`nodeMap` 由 `data` 建立；`renderNodes(nodes, level)` 以 `flatMap` 平鋪輸出 `TreeNodeRow`。`TreeNodeRow` 是 `role="treeitem"`、`tabIndex={0}`，內含展開 `<button>`（`tabIndex={-1}`）、`TreeCheckbox`（`<button role="checkbox">`）、icon、label。
- **`Tabs`**（`src/components/tabs/Tabs.tsx`）：`TabsContext` 提供 `value`、`onChange`、`variant`、`size`、`orientation`、`idPrefix`（`useId`）。`TabsTrigger` 是 `<button role="tab">`，id `` `${idPrefix}tab-${value}` ``、roving `tabIndex`、`moveFocus` 以 DOM 順序移動；`TabsContent` 以 `aria-labelledby` 指回 trigger。
- **測試基礎設施**：`vitest.config.ts` 的 `unit`（jsdom）、`keyboard-browser`（`*.keyboard.test.tsx`，Chromium，`fileParallelism: false`）、`style-browser`（載入真 CSS）、`storybook`（axe）。`src/test-commands.ax.ts` 的 `getAXName` 經 CDP `Accessibility.getPartialAXTree` 回傳 `{ role, name, description }`。

## 2. 不變量

| ID   | 不變量                                                                                                                                                                    | 對應 AC        |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| I-1  | `Card` 的一次 click 事件最多使主要動作元素收到一次 click；目標是互動後代或來自 portal 時為零次；非純點擊時為零次                                                          | AC-02 到 AC-05 |
| I-2  | 沒有 `CardLink` 也沒有 `onClick` 的 `Card`：沒有 role、沒有 `tabindex`、不派發任何 click；有 `onClick` 的 `Card`：與 v0.26.0 完全相同                                     | AC-13、AC-15   |
| I-3  | `Tree` 有節點時，可見 `treeitem` 中恰有一個 `tabindex="0"`；若 DOM 焦點在樹內的 `treeitem` 上，它就是停點                                                                 | AC-20、AC-21   |
| I-4  | 每個 `treeitem` 的 `aria-level`／`aria-setsize`／`aria-posinset` 只由資料結構決定，與展開狀態、選取、勾選無關                                                             | AC-30          |
| I-5  | 鍵盤導覽是「可見清單（DOM 順序）＋目前節點」的純函式：ArrowDown／Up／Home／End／Left（往父）只移動焦點，ArrowRight／Left（展開收合）只呼叫 `toggleExpand`，不同時做兩件事 | AC-22 到 AC-25 |
| I-6  | 勾選模式下 `treeitem` 的 `aria-checked` 恆等於 `getCheckState(node)` 的對應值；勾選的唯一入口是 `handleCheck`（滑鼠點勾選框、Space 都經它）                               | AC-27、AC-32   |
| I-7  | Tree 自己產生的元素在 `treeitem` 內不含任何符合 `INTERACTIVE_SELECTOR` 的元素                                                                                             | AC-33          |
| I-8  | `TabsTrigger` 的名稱不含 badge；有 badge 時描述的最後一段恰為 `badgeLabel ?? badge 文字`                                                                                  | AC-50 到 AC-53 |
| I-9  | 沒有新 props 的使用方式（`Card` 無 `CardLink`、`TabsTrigger` 無 `badge`）輸出與 v0.26.0 相同（`Card` 只多 Design 3.1 的 class）                                           | AC-15、AC-55   |
| I-10 | `full` 情境 ≤ 77,000 gzip bytes；新程式不拉進任何 optional peer                                                                                                           | AC-65          |

## 3. 契約

### 3.1 `CardLink` 與 `Card` 的代理點擊（S1，D1 到 D7）

**新增公開型別與元件**（`src/components/card/Card.tsx`，由 `card/index.ts` 的 `export *` 帶出）：

```ts
export interface CardLinkProps {
  /** Destination. With `renderLink`, passed to it; otherwise rendered as `<a href>`. */
  href?: string
  /** Without `href`: rendered as `<button type="button">`. With `href` and no `renderLink`: also called on the `<a>`. */
  onClick?: () => void
  /** The library's Navigation convention (`Breadcrumb`, `Steps`, `Timeline`); must apply `className`. */
  renderLink?: ItemRenderLink
  className?: string
  children: ReactNode
}
export function CardLink(props: CardLinkProps): ReactNode
```

- `CardLink` 不是 `forwardRef`（`renderLink` 的回傳不保證能轉 ref；與 `renderItemAction` 一致）。`api-report.txt` 出現 `value CardLink` 與 `type CardLinkProps`。
- 實作：`renderItemAction({ href, onClick, renderLink, className: cn(CARD_LINK_CLASS, inCard ? 'outline-none' : focusRing, 'rounded-sm', className), children })`。`CARD_LINK_CLASS = 'arkite-card-link'`（模組內常數；名稱是公開契約，寫進 JSDoc 與 `DESIGN.md`）。`active` 不傳（`renderLink` 收到的物件沒有 `active` 鍵，AC-10）。
- `inCard = useContext(CardSurfaceContext)`（既有 context，零新增）。`inCard` 為 false 時以 `warnUsage('CardLink', 'outside-card', …)` 警告（AC-11）；`href` 與 `onClick` 都沒有時 `renderItemAction` 回 `null`，`CardLink` 改回傳 `children` 並警告（AC-12）。
- 為什麼不用 `data-*`：`withItemAttrs` 只能 clone 到「單一元素」的回傳；`className` 是 `ItemRenderLink` 已要求 consumer 套用的欄位，覆蓋面較大（Proposal D3）。

**`Card` 根元素**：

- 有 `onClick`：路徑與 v0.26.0 相同（I-2）。另在 `onClick` 包裝函式的**最前面**加 dev 檢查（以 `process.env.NODE_ENV !== 'production' &&` 包住，production 整段移除）：第一次 click 時若 `e.currentTarget.querySelector(INTERACTIVE_SELECTOR)` 有結果，`warnUsage('Card', 'nested-interactive', …)`（AC-14）。`INTERACTIVE_SELECTOR` 已由 `interactive-target.ts` 匯出（目前標「Exported for tests only」，JSDoc 改為「tests and the Card dev check」）。
- 沒有 `onClick`：根元素一律掛一個 click 處理器 `proxyToCardLink`：

```text
proxyToCardLink(e):
  if e.button !== 0 or e.ctrlKey or e.metaKey or e.shiftKey or e.altKey: return
  link = e.currentTarget.querySelector('.arkite-card-link')
  if link is null: return
  if isInteractiveTarget(e.target, e.currentTarget): return     // 含 link 本身、portal
  if window.getSelection()?.toString(): return
  (link as HTMLElement).click()
```

consumer 傳的 `onClick` 不存在時，consumer 也可能透過 `...props` 傳 `onClickCapture` 等，不受影響。根元素仍沒有 `role`／`tabIndex`。

- class：根元素的 `className` 恆加三組（不論有無 `CardLink`，因為由 CSS 判斷，SSR 第一次輸出就正確）：
  - `has-[.arkite-card-link]:cursor-pointer`
  - `has-[.arkite-card-link]:transition-shadow has-[.arkite-card-link]:hover:shadow-md`（與 `onClick` 卡片的 hover 陰影相同）
  - 外框：新 recipe `focusRingCardLink`（`src/utils/focus.ts`）＝ `'outline-ring has-[.arkite-card-link:focus-visible]:outline-ring has-[.arkite-card-link:focus-visible]:outline-2 has-[.arkite-card-link:focus-visible]:outline-offset-2'`，與 `focusRingWithinTight` 同型（outset 幾何，Card 屬於「buttons, cards…」）。
  - **revision 2（使用者 2026-12-09 核准）：AC-15 的例外**。「每個 Card 根元素恆加 `has-[.arkite-card-link]:hover:shadow-md`」與 AC-15「`Card.test.tsx` 既有斷言不改即通過」互相矛盾——`Card.test.tsx`「has no shadow by default」斷言根元素 `className` 不含任何 `shadow-` 子字串。處理：該斷言收窄為略過以 `has-[.arkite-card-link` 開頭的 class token（commit `b9193c1`），其他 token 仍不得含 `shadow-`；原意（一般卡片沒有靜止陰影）由 `Card.style.test.tsx` 的 computed 陰影斷言與 AC-08 守住。AC-15「既有斷言不改」不含這一條，其餘照舊。
  - 有 `onClick` 時 `focusRing` 照舊，兩組並存沒有衝突（`onClick` 路徑沒有 `.arkite-card-link` 的外框需求；D7 的組合會同時出現兩個外框條件，屬於被警告的錯誤用法）。
- `focus-source.test.ts`：`OUTLINE_ON_WRAPPER` 新增 `'card/Card.tsx': { count: 1, why: 'CardLink inside a Card: the Card draws the frame around the whole clickable surface' }`；`focus-source-scan` 的 helper 名單加 `focusRingCardLink`。

**焦點與鍵盤**：Card 本身不可聚焦；Tab 依 DOM 順序到 `CardLink`（一個停點）與其他互動後代。Enter 由原生 `<a>`／`<button>` 處理，Space 只對 `<button>` 有效（原生行為，不另加）。

**JSDoc**：`Card` 元件說明加「選用規則」（D5）：導覽或卡片內有自己的控制項 → `CardLink`；整卡單一動作、內無控制項 → `onClick`。`CardLinkProps` 寫 D6 的代理範圍、`renderLink` 必須套用 `className`、巢狀卡片不支援。

### 3.2 `Tree` 的 roving tabindex 與按鍵狀態機（S2，D8、D13 到 D17）

**可見清單**：`renderNodes` 改為兩段——先以既有遞迴產生 `rows: { node, level, setsize, posinset, parentKey }[]`（只含可見節點，`level` 從 1 起算；`setsize = nodes.length`、`posinset = index + 1`），再 `rows.map` 渲染 `TreeNodeRow`。`parentKey` 由遞迴參數直接帶，不必查 `parentMap`。

**停點狀態**：`Tree` 新增 `const [activeKey, setActiveKey] = useState<string>()`，在 render 時計算 `tabStopKey`：

```text
visible = Set(rows.map(r => r.node.key))
k = activeKey
while k defined and k not in visible: k = parentMap.get(k)     // 最近可見祖先（D13、AC-36）
tabStopKey = k ?? (selectedKey in visible ? selectedKey : rows[0]?.node.key)
```

`activeKey` 只在 `treeitem` 的 `onFocus`（`e.target === e.currentTarget`）時寫入；不在 render 中回寫 state（避免額外 render），所以 `activeKey` 可能暫時指向不可見或已刪除的 key，而 `tabStopKey` 一律依上式推出（I-3、AC-37）。

**按鍵處理**（`TreeNodeRow` 的 `onKeyDown`，先檢查 `e.target === e.currentTarget`，否則 return——AC-29）：

| 按鍵       | 條件                    | 動作                                                                           |
| ---------- | ----------------------- | ------------------------------------------------------------------------------ |
| ArrowDown  | —                       | 聚焦 DOM 順序下一個 `[role="treeitem"]`（同一個 `role="tree"` 內）；沒有則不動 |
| ArrowUp    | —                       | 聚焦上一個；沒有則不動                                                         |
| Home／End  | —                       | 聚焦第一個／最後一個                                                           |
| ArrowRight | 有子節點、收合          | `toggleExpand(key)`，焦點不動                                                  |
| ArrowRight | 有子節點、已展開        | 聚焦下一個 `treeitem`（＝第一個子節點，平鋪順序保證）                          |
| ArrowRight | 葉節點                  | 無                                                                             |
| ArrowLeft  | 有子節點、已展開        | `toggleExpand(key)`，焦點不動                                                  |
| ArrowLeft  | 其他、`aria-level` > 1  | 往前找第一個 `aria-level` 等於自己減 1 的 `treeitem` 並聚焦（＝父節點）        |
| ArrowLeft  | 其他、根節點            | 無                                                                             |
| Enter      | 非 disabled             | `onSelect(key, node)`（即既有 `handleSelect`）                                 |
| Space      | 非 disabled、勾選模式   | `onCheck(key)`（即既有 `handleCheck`）                                         |
| Space      | 非 disabled、非勾選模式 | `onSelect(key, node)`                                                          |
| 其他       | —                       | 不處理、不 `preventDefault`                                                    |

上表除「其他」外一律 `preventDefault`（含 disabled 節點上的 Enter／Space，避免 Space 捲動頁面）。聚焦以 `element.focus()` 完成，`onFocus` 隨之更新 `activeKey`——鍵盤與滑鼠走同一條路徑。DOM 查詢的作法與 `Tabs` 的 `moveFocus` 相同：`e.currentTarget.closest('[role="tree"]')` 下的 `querySelectorAll('[role="treeitem"]')`。巢狀 `Tree`（label 裡放另一棵樹）不支援，與 Card 的巢狀限制同理（Proposal 3.1）。

**滑鼠**：`treeitem` 的 `onClick` 不變（`isInteractiveTarget` 過濾、disabled 不選取）。點擊非可聚焦的子元素時瀏覽器把焦點交給最近的可聚焦祖先（`tabindex="-1"` 的 `treeitem` 也可聚焦），`onFocus` 更新停點（AC-35）。展開符號與勾選框的 `onClick` 保留 `stopPropagation`。

**焦點與收合**（D14）：樹內收合時焦點本來就在被收合的節點（ArrowLeft、點它的展開符號都會讓它取得焦點），不需額外處理。外部收合只透過 `tabStopKey` 的後備規則移停點。

### 3.3 `Tree` 的 ARIA 輸出與內層元素（S2，D9 到 D12）

`TreeNodeRow` 的 `treeitem`：

| 屬性            | 值                                                                                     |
| --------------- | -------------------------------------------------------------------------------------- |
| `tabIndex`      | `key === tabStopKey ? 0 : -1`                                                          |
| `aria-level`    | `row.level`                                                                            |
| `aria-setsize`  | `row.setsize`                                                                          |
| `aria-posinset` | `row.posinset`                                                                         |
| `aria-expanded` | 有子節點時 `expanded`，否則不輸出（不變）                                              |
| `aria-selected` | `isSelected ? true : undefined`（D11）                                                 |
| `aria-checked`  | 勾選模式：`checked`→`true`、`unchecked`→`false`、`indeterminate`→`'mixed'`；否則不輸出 |
| `aria-disabled` | `node.disabled`（不變）                                                                |

- 展開符號：`<span aria-hidden="true" className="… inline-flex h-5 w-5 …" onClick={stop; onToggleExpand}>`＋`ChevronRight`。class 去掉 `focusRing`／`focusRingOnAccent`（不再可聚焦），`hover:bg-accent` 保留。`jsx-a11y/click-events-have-key-events` 與 `no-static-element-interactions` 以註解停用一行，理由：鍵盤路徑是 `treeitem` 的 ArrowRight／ArrowLeft。
- 勾選框：`TreeCheckbox` 改為 `<span aria-hidden="true">`，保留尺寸、邊框、填色與 `Check`／`Minus` 圖示，去掉 `role`、`aria-checked`、`aria-label`、`disabled`、`focusRing`、`disabled:` variant（disabled 的視覺改由 `treeitem` 的 `opacity-50` 提供，與現在整列 `opacity-50` 一致）。`onClick` 保留 `stopPropagation` 與 `onChange`；`handleCheck` 本來就擋 disabled。
- locale：`tree.expand`／`collapse`／`toggle` 不再被讀取；`src/locale/types.ts` 的 `tree` 欄位 JSDoc 加「Not read since 0.27 — removed in v1.0」，`en.ts`／`zh-tw.ts` 不動（D12）。`useLocale()` 在 `TreeNodeRow` 內不再需要，移除呼叫。
- `focusRingOnAccent`：從 `src/utils/focus.ts` 移除（內部 helper，不在 `src/index.ts` 匯出——S2 開工時以 `api-report.txt` 確認），同步移除 `src/theme/__fixtures__/focus-source-scan.ts` 名單與 `DESIGN.md` 對應描述。若有任何對比測試直接 import 它，改為測 `treeitem` 本身的外框。

### 3.4 `TabsTrigger` 的 badge（S3，D18、D19）

```ts
export interface TabsTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  value: string
  disabled?: boolean
  icon?: ReactNode
  /** Visual count or indicator after the label. Hidden from the accessible name; exposed as the tab's description. */
  badge?: ReactNode
  /** Text alternative for `badge`, used as the description instead of the badge's own text. Required when `badge` has no text (a dot). */
  badgeLabel?: string
}
```

渲染：

```text
hasBadge = badge != null && badge !== false
badgeId  = `${idPrefix}tab-${value}-badge`            // 由既有 trigger id 衍生，跨 Tabs 實例唯一（AC-54）
descId   = hasBadge ? (badgeLabel ? `${badgeId}-label` : badgeId) : undefined
<button … aria-describedby={mergeDescribedBy(props['aria-describedby'], descId)}>
  {icon}{children}
  {hasBadge && <span id={badgeLabel ? undefined : badgeId} aria-hidden="true" className="inline-flex shrink-0">{badge}</span>}
  {hasBadge && badgeLabel && <span id={`${badgeId}-label`} hidden>{badgeLabel}</span>}
</button>
```

- `aria-describedby` 的合併沿用 `src/utils/field-a11y.ts` 的 `mergeDescribedBy`（consumer 在前；已在 bundle）。`{...props}` 目前灑在 `onKeyDown` 之前，`aria-describedby` 要放在 `{...props}` **之後**才不會被 consumer 的值覆蓋，同時解構出 `aria-describedby`、`badge`、`badgeLabel` 不讓它們落進 `...props`。
- 沒有 badge 時不輸出 `aria-describedby`（`mergeDescribedBy` 對全空回 `undefined`），`outerHTML` 與基準相同（AC-55）。
- `badge` 的 `span` 放在 children 之後、仍在 `<button>` 內：點它就是點 trigger（AC-55）；trigger 既有的 `gap-2` 提供間距。
- `TabsContent` 以 `aria-labelledby` 指 trigger，名稱只取 trigger 的名稱計算（不含描述），所以 panel 名稱不含 badge（AC-50）。

### 3.5 公開型別差異（AC-62）

新增：`value CardLink`、`type CardLinkProps`；`TabsTriggerProps` 新增 `badge?`、`badgeLabel?`。不變：`CardProps`、`CardHeaderProps`、`TreeProps`、`TreeNode`、`ArkiteLocale`。`focusRingOnAccent`、`focusRingCardLink`、`INTERACTIVE_SELECTOR` 都是內部 helper，不在 `api-report.txt`。

## 4. Failure semantics

| 情況                                                          | 行為                                                                                                               |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `renderLink` 回傳的元件沒套 `className`                       | Card 找不到 `.arkite-card-link`：代理不發生、沒有卡片游標與外框；標題連結本身照常。不丟錯、不警告（R5）            |
| `renderLink` 回傳 Fragment／字串／null                        | 同上                                                                                                               |
| 一張 Card 內有兩個 `CardLink`                                 | 代理到 DOM 順序第一個；兩個都是停點。`DESIGN.md` 寫明一張卡一個主要動作，不加執行期檢查                            |
| 主要動作元素 disabled（consumer 的 `renderLink` 回 disabled） | `.click()` 對 disabled `<button>` 無效果，原生行為                                                                 |
| Card 的 `onClick` 與 `CardLink` 並存                          | `onClick` 路徑（v0.26.0 行為），dev 警告（AC-14）                                                                  |
| 不支援 `:has()` 的瀏覽器                                      | 代理點擊照常；卡片游標、hover、外框不出現；`CardLink` 在 Card 內是 `outline-none`，鍵盤外框消失（R6，Gate A 決定） |
| `Tree` `data` 為空                                            | 沒有 `treeitem`、沒有停點，`role="tree"` 不可聚焦（與現在相同）                                                    |
| `Tree` 受控 `expandedKeys` 沒有 `onExpandChange`              | ArrowRight／Left 呼叫 `toggleExpand`，畫面不變（與點展開符號相同）                                                 |
| 停點 key 被 `data` 刪除                                       | `tabStopKey` 依後備規則；`activeKey` 留著舊值無害                                                                  |
| `badge` 是元素但沒有文字且沒有 `badgeLabel`                   | 描述為空字串；dev 不警告（無法在 render 時可靠判斷文字），JSDoc 要求 `badgeLabel`                                  |

## 5. Schema／migration／相容性

- 無資料層、無 migration。
- 相容性：沒有移除或改名匯出、prop、型別或 locale 鍵。行為變更（D22）列在 `MIGRATION.md`：Tree 的 Tab 順序與 role／`aria-*`、勾選模式 Space、`aria-selected="false"`；Card 只新增，不改既有行為。
- consumer 測試改寫：`getByRole('checkbox', { name: 'X' })` → `getByRole('treeitem', { name: 'X' })` 並斷言 `aria-checked`；`getByRole('button', { name: /Expand/ })` → 以 ArrowRight 或點 `treeitem` 內的展開符號（`aria-hidden`，以 `container.querySelector` 或 `data-testid` 由 consumer 自行定位）。

## 6. 授權邊界

無。純前端元件行為；不涉及 tenant、權限或網路。

## 7. 被否決方案

| 方案                                                            | 否決理由                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card stretched link（`::after { position:absolute; inset:0 }`） | 整卡都是真連結（中鍵、右鍵、狀態列網址）是優點，但卡片內每個控制項都要 `position: relative; z-index`：函式庫只管得到 `CardHeader` slot，`CardContent` 要嘛交給 consumer、要嘛用後代選擇器強制 `position`（會蓋掉 consumer 的 `absolute`）；卡片文字無法選取。Gate A 若選它，S1 重寫（Q1） |
| `Card href` prop、根元素改 `<a>`                                | 卡片內有按鈕時是無效 HTML，`nested-interactive` 照樣失敗（Proposal 2.7 第 1 點）                                                                                                                                                                                                          |
| `CardLink` 以 context 向 Card 註冊                              | 需要 state 與額外 render，SSR 第一次輸出沒有游標 class；CSS `:has()`＋`querySelector` 零 state 即可                                                                                                                                                                                       |
| 棄用 `Card onClick`                                             | 22 個使用點只有 1 個有缺陷（Proposal D5）                                                                                                                                                                                                                                                 |
| Tree 改 `role="group"` 巢狀 DOM                                 | 改動 DOM 與所有 style 測試、縮排與選取 marker 的定位；平鋪＋`aria-level` 已是合法 ARIA 且 Chromium 正確（Proposal D8）                                                                                                                                                                    |
| Tree 以 React 狀態清單計算下一個節點                            | 需另建可見節點的 index 對照，與 DOM 可能不同步；DOM 順序就是可見順序（Proposal 2.7 第 4 點）                                                                                                                                                                                              |
| 勾選框保留 `role="checkbox"` 並設 `tabIndex={-1}`               | 仍是可聚焦的互動後代；`treeitem` 本身沒有勾選狀態（Proposal 2.7 第 5 點）                                                                                                                                                                                                                 |
| 勾選模式加 `aria-multiselectable`、以 `aria-selected` 表示勾選  | 與既有的單選 `selectedKey` 衝突，一個屬性無法同時表達兩種狀態                                                                                                                                                                                                                             |
| badge 進名稱（以空白分隔）                                      | tab 名稱同時是 panel 名稱；數量變動會讓 panel 名稱跟著變                                                                                                                                                                                                                                  |
| `TabsTrigger href`                                              | `role="tab"` 不是連結；換頁沒有 panel（Proposal D20）                                                                                                                                                                                                                                     |

## 8. 測試策略

**量測工具（S2 第一個 commit）**：`src/test-commands.ax.ts` 的 `getAXName` 擴充回傳值為 `{ role, name, description, properties }`，`properties` 是 CDP `AXNode.properties` 的 `name → value` 物件（例如 `level`、`checked`、`expanded`、`selected`、`focusable`）。只擴充回傳欄位，既有呼叫端不受影響；`declare module 'vitest/browser'` 的型別同步。

**revision 2（使用者 2026-12-09 核准）**：上段「只擴充回傳欄位，既有呼叫端不受影響」的假設不成立——十幾個既有測試以 `toEqual({ role, name, description })` 比對整個回傳值，多一個鍵就全部失敗。改為 opt-in：`getAXName(selector, { properties: true })` 才回傳 `properties`，不帶選項時回傳形狀與 v0.26.0 相同（`{ role, name, description }`）。目的（讀 `level`／`checked`／`expanded`／`selected`）不變，實作見 S2 commit `f739392`。2.6 的 spike 證實 `checked`／`level`／`expanded`／`selected` 可讀；`setsize`／`posinset` 不在 CDP 屬性名稱列舉，以 DOM 屬性斷言（AC-30 的 Chromium 部分只驗 `level`）。

| 層                                   | 內容                                                                                                                                                                                                                                                                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `unit`（jsdom）                      | Card：AC-01 到 AC-05、AC-10 到 AC-15（`fireEvent.click` 帶修飾鍵、以 `window.getSelection` 製造選取、portal 點擊）；Tree：AC-20、AC-22 到 AC-33、AC-35 到 AC-38、AC-41 的 DOM 斷言；Tabs：AC-50 到 AC-55 的 DOM 部分                                                                                       |
| `[property]`（fast-check）           | AC-21：隨機樹＋隨機操作序列，對參考模型（可見清單、停點、展開集合）逐步比對 I-3、I-5；AC-30：隨機樹＋隨機展開集合，三個屬性對參考模型。在 `keyboard-browser` 跑一份較小的 `numRuns`（真實焦點），`unit` 跑較大的 `numRuns`（`fireEvent.keyDown`＋`element.focus()`）                                       |
| `keyboard-browser`（真實輸入、序列） | Card AC-06（Tab 順序、Enter）；Tree AC-22 到 AC-28、AC-34、AC-36 的焦點落點（`vitest/browser` `userEvent`，不用 `@testing-library/user-event`——後者不在 capture／bubble 之間跑 microtask）；Chromium 名稱／狀態：Card AC-01、Tree AC-30（`level`）、AC-32（`checked`）、AC-33（名稱）；Tabs AC-50 到 AC-52 |
| `style-browser`                      | Card AC-07、AC-08（computed `outline-*`、`cursor`、hover 陰影）；Tree AC-40（`treeitem` 外框、被選取列）。revision 2：`link-selected.style.test.tsx` 的非選取列改為 Tab 到停點後以真實 `ArrowDown` 取得焦點（roving 後 Tab 到不了非停點列），bar／陰影／邊框斷言不變                                       |
| `storybook`（axe）                   | AC-09、AC-39、AC-56；`EXPECTED` 不改                                                                                                                                                                                                                                                                       |
| SSR                                  | AC-16：`renderToString`＋`hydrateRoot`，監聽 `console.error`                                                                                                                                                                                                                                               |
| 預算                                 | 每個 slice 完成時跑 `pnpm verify:treeshake`，記錄 `full` 與相對 `e58f2fc` 的差值（AC-65、Plan 上限）                                                                                                                                                                                                       |
| React 19                             | 合併前 `pnpm ci:react19`（`test:react19`、`typecheck:react19`、`keyboard:browser:react19`）；比對 HTML 的測試正規化三種 `useId` 格式（`:r5:`、`«r5»`、`_r_5_`）                                                                                                                                            |

**突變檢查（給 Verify）**：拿掉代理的 `isInteractiveTarget` 檢查（AC-04 應失敗）、拿掉修飾鍵檢查（AC-05）、把 `tabStopKey` 後備改成「第一個節點」（AC-36、AC-37）、把 Space 在勾選模式改回選取（AC-27）、把 `aria-posinset` 改成 0 起算（AC-30 property）、把 badge `span` 的 `aria-hidden` 拿掉（AC-50 的 Chromium 名稱）。

## 9. 風險

見 Proposal 第 6 節。Design 層額外一項：`renderNodes` 改兩段後，`TreeNodeRow` 的 React key 與元素順序不變，但每次 render 多一次陣列建立；節點數在後台情境為數十到數百，可忽略，不做 memo（memo 也花 bytes）。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                           | 受影響下游                                                           |
| -------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                                                                                                                                           | —                                                                    |
| 2        | 2026-12-09 | 使用者 2026-12-09 核准三項調整：(1) 3.1 新增 AC-15 例外——`Card.test.tsx`「has no shadow by default」收窄為略過 `has-[.arkite-card-link…]` class（`b9193c1`）；(2) 8 的 `style-browser` 層補記 `link-selected.style.test.tsx` 的焦點取得方式改為停點＋真實 `ArrowDown`；(3) 8 的 `getAXName` `properties` 改為 opt-in（`{ properties: true }`） | Plan revision 2（S1 完成定義、S2 改寫清單）；Build S1、S2 已照此實作 |
