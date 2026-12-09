# 00 Proposal：0.27 結構性無障礙修正

revision: 1

來源：0.26.0 閘門 A 延後的三項。

- `2026-12-09-api-extensions` D23：`Card` 內含互動元素的結構性解法（第一批 `2026-12-09-a11y-naming-click` D10 只做點擊過濾、在 `DESIGN.md` 寫「可點卡片不要放互動元素」）。
- `2026-12-09-api-extensions` D24：`Tree` 勾選框結構與 roving tabindex（第一批 D12 只做點擊過濾與鍵盤嚴格 target 檢查）。
- `2026-12-09-layout-sticky-sidebar` D18：`TabsTrigger` 的 `badge`，以及路由 tabs（`href`／`renderLink`）。後者是語意問題，本 Proposal 評估後建議另案（D20）。

base：main `e58f2fc`（v0.26.0）。第一批的 `isInteractiveTarget`（`src/utils/interactive-target.ts`）與第二批的 `renderItemAction`（`src/utils/item-action.tsx`）都已在 main，本 change 重用兩者，不新增依賴。

## 1. 需求理解

### 1.1 使用情境

- **卡片清單點進詳情頁**：博物館後台的批次卡、機構卡、典藏品卡，整張卡點下去進詳情頁。使用者常要「在新分頁開」比對兩筆資料，但卡片現在是 `role="button"`，按住 Cmd／Ctrl 點、按滑鼠中鍵、右鍵「在新分頁開啟連結」都不能用；螢幕閱讀器念「按鈕」，聽不出這是去另一頁。
- **卡片上還有自己的按鈕**：同一張批次卡右上角有「衝突 3」「可交付」兩個深連結按鈕（直接跳到該批次的衝突分頁）。卡片本身是 `role="button"`，裡面再放按鈕違反 axe `nested-interactive`：按鈕的子元素對輔助科技是 presentational，螢幕閱讀器把卡片整段文字（含「衝突 3」）念成一個按鈕的名稱，內層按鈕在某些閱讀器裡根本找不到。下游在程式註解裡寫著它知道這個問題、只能 `stopPropagation` 繞過。
- **樹狀選單用鍵盤操作**：權限樹、分類樹有幾十到上百個節點。現在每個節點都是 Tab 停點，勾選模式下每個節點還多一個勾選框停點；鍵盤使用者要按上百次 Tab 才能離開這棵樹，方向鍵完全沒作用。螢幕閱讀器聽不到「第 2 層、共 5 項中的第 3 項」。
- **分頁標籤上的數量**：「衝突 (3)」「盤點任務 283」這類分頁，下游自己把 `Badge` 塞進 `TabsTrigger` 的 children。螢幕閱讀器把分頁名稱念成「衝突3」（沒有間隔），只有圓點、沒有文字的「有新項目」提示則完全念不出來。

### 1.2 為什麼有價值

`@arkite-ui/core` 是所有 Ark 前端共用的元件庫（ark-crm、ark-museum、ark-finance、ark-shield、ark-rendoc-web 等），付費客戶每天在用。

- `Card`：axe `nested-interactive` 是 WCAG 4.1.2（Name, Role, Value）的失敗；整卡是按鈕而不是連結，讓「在新分頁開啟」這個後台高頻動作無法使用。0.26.0 的點擊過濾只修了誤觸發，沒修語意。
- `Tree`：每個節點一個 Tab 停點不違反 2.1.1，但違反 APG 的單一停點慣例，讓鍵盤使用者的成本隨資料量線性成長；勾選框作為 `treeitem` 內的停點，又是一個 `nested-interactive`。節點沒有層級資訊是 1.3.1（Info and Relationships）的缺口。
- `TabsTrigger`：badge 文字黏進名稱、純圖示提示沒有文字替代，是 1.1.1（Non-text Content）與 2.4.6（Headings and Labels）的缺口；收進元件庫後名稱與描述的規則一致。

### 1.3 期望結果

- 卡片的主要動作是一個真正的 `<a>`（或 `<button>`），放在卡片標題上；點卡片其他空白處等於點它；卡片裡的其他按鈕各自獨立，沒有巢狀互動。
- `Tree` 照 WAI-ARIA APG Tree View：整棵樹一個 Tab 停點（roving tabindex），方向鍵／Home／End 操作，節點帶 `aria-level`、`aria-setsize`、`aria-posinset`；勾選狀態在 `treeitem` 的 `aria-checked` 上，樹裡沒有 Tree 自己產生的內層停點。0.26.0 的點擊過濾語意不變。
- `TabsTrigger` 有 `badge`（視覺）與 `badgeLabel`（文字替代）；分頁名稱只有標籤，badge 是描述。

## 2. 現況與落差

### 2.1 `Card`

| 現況                                                                                                                                                                                                                          | 證據                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 有 `onClick` 時根 `div` 是 `role="button"`、`tabIndex={0}`、Enter／Space 觸發、`focusRing`、`cursor-pointer`、hover 陰影。這是唯一的「可點」形態，沒有連結形態                                                                | `src/components/card/Card.tsx`，`Card` 的 `isInteractive`                                |
| 點擊以 `isInteractiveTarget(e.target, e.currentTarget)` 過濾（內層互動後代與 portal 的點擊不觸發卡片）；鍵盤只在 `e.target === e.currentTarget` 時觸發                                                                        | 同上；`src/utils/interactive-target.ts`                                                  |
| `interactive` prop 已棄用、不再讀取（v0.23 起 `onClick` 本身就給按鈕語意）                                                                                                                                                    | `CardProps.interactive` JSDoc                                                            |
| `CardHeader` 的 `title` 是 `ReactNode`，以 `` `h${headingLevel}` `` 渲染；`action`／`actions` slot 放右側按鈕                                                                                                                 | `CardHeader`                                                                             |
| `CardSurfaceContext`（`createContext(false)`）已存在，讓後代知道自己在 Card 裡（`DataTable` 用它警告雙框）                                                                                                                    | `Card.tsx` `CardSurfaceContext`                                                          |
| `DESIGN.md`「Clickable containers」寫明可點卡片不要放互動元素；選型表寫 `Card onClick (button semantics, keyboard included)`                                                                                                  | `DESIGN.md`「Clickable containers ignore clicks…」、「Whole card/row clickable」         |
| 函式庫已有「列表項目的主要動作」helper：`renderItemAction({ href, onClick, renderLink, className, children })`，`href`＋`renderLink` 走 consumer 的路由連結、只有 `href` 出 `<a>`、只有 `onClick` 出 `<button type="button">` | `src/utils/item-action.tsx`（`Steps`、`Timeline` 使用；內部 helper，不匯出）             |
| `ItemRenderLink` 的簽名 `({ href, children, className, active })` 明確把 `className` 交給 consumer 的連結元件                                                                                                                 | 同上 `ItemRenderLink`                                                                    |
| focus 外框來源由 `src/theme/focus-source.test.ts` 守門：外框畫在外層的內層元素列在 `OUTLINE_ON_WRAPPER`（現有 `TagInput`、`ColorPicker`），新增一筆是設計決策                                                                 | `focus-source.test.ts` `OUTLINE_ON_WRAPPER`；`src/utils/focus.ts` `focusRingWithinTight` |

### 2.2 `Tree`

| 現況                                                                                                                                                                                     | 證據                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 每個 `treeitem` 都是 `tabIndex={0}`，沒有 roving、沒有方向鍵、Home／End、type-ahead                                                                                                      | `src/components/tree/Tree.tsx`，`TreeNodeRow`                                                                                                                                                                                                                      |
| 節點平鋪渲染（`renderNodes` 以 `flatMap` 把展開的子節點接在父節點後面），沒有 `role="group"`、沒有 `aria-level`／`aria-setsize`／`aria-posinset`；縮排只靠 `paddingLeft: level * 24 + 8` | `Tree` 的 `renderNodes`；`TreeNodeRow` 的 `style`                                                                                                                                                                                                                  |
| 展開鈕是 `treeitem` 裡的 `<button tabIndex={-1} aria-label="Expand <label>">`，用 `focusRing`，被選取列用 `focusRingOnAccent`；它仍是 `role="button"` 的可聚焦後代                       | `TreeNodeRow` 的 Expand toggle                                                                                                                                                                                                                                     |
| 勾選模式下每列有 `TreeCheckbox`：`<button role="checkbox" aria-checked aria-label>`，是 Tab 停點（沒有 `tabIndex`）。`treeitem` 本身沒有 `aria-checked`                                  | `TreeCheckbox`                                                                                                                                                                                                                                                     |
| `aria-selected={isSelected}`：沒選的節點全部輸出 `aria-selected="false"`；樹沒有 `aria-multiselectable`                                                                                  | `TreeNodeRow`                                                                                                                                                                                                                                                      |
| 點擊：`isInteractiveTarget` 過濾 label 內的互動內容與 portal；disabled 不選取；展開鈕、勾選框各自 `stopPropagation`。鍵盤：只在 `e.target === e.currentTarget` 時 Enter／Space 選取      | `TreeNodeRow` 的 `onClick`／`onKeyDown`；0.26.0 AC-33 到 AC-35                                                                                                                                                                                                     |
| 勾選連動（往下全選、往上依子節點推算）、受控／非受控三組狀態（展開 `expandedKeys`、勾選 `checkedKeys`、選取 `selectedKey`）、`onCheckChange` 棄用別名                                    | `Tree` 的 `handleCheck`、`getCheckState`、`toggleExpand`、`handleSelect`                                                                                                                                                                                           |
| 已有 `parentMap`（`buildParentMap`）與 `nodeMap`，可直接求父節點                                                                                                                         | `Tree` 的 `parentMap`、`nodeMap`                                                                                                                                                                                                                                   |
| locale `tree.expand`／`tree.collapse`／`tree.toggle` 只用在展開鈕與勾選框的 `aria-label`                                                                                                 | `src/locale/en.ts` `tree`；`TreeNodeRow`                                                                                                                                                                                                                           |
| 既有測試大量以 `getAllByRole('checkbox')`、`getByRole('checkbox', { name })`、`getByRole('button', { name: /Parent/ })` 找 Tree 的內層控制項，`aria-selected="false"` 也被斷言           | `Tree.test.tsx`、`Tree.keyboard.test.tsx`、`card/click-filtering.acceptance.test.tsx`（Tree 區塊）、`tree/click-filtering.acceptance.keyboard.test.tsx`、`src/theme/focus-composite.style.test.tsx`（「Tree checkbox」）、`src/theme/link-selected.style.test.tsx` |
| `Tabs` 已有一套 DOM 順序的 roving（`moveFocus`：查 `[role="tablist"]` 下的 `[role="tab"]:not([disabled])`）                                                                              | `src/components/tabs/Tabs.tsx` `moveFocus`                                                                                                                                                                                                                         |

### 2.3 `TabsTrigger`

| 現況                                                                                                                                                      | 證據                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `TabsTriggerProps extends HTMLAttributes<HTMLButtonElement>`，只有 `value`、`disabled`、`icon`；內容是 `{icon}{children}`                                 | `Tabs.tsx` `TabsTriggerProps`、`TabsTrigger` |
| trigger id 為 `` `${idPrefix}tab-${value}` ``（`idPrefix` 來自 `useId`），panel 以 `aria-labelledby` 指回 trigger——所以 trigger 的名稱同時是 panel 的名稱 | `TabsTrigger`、`TabsContent`                 |
| 沒有 `href`；tab 是 `<button role="tab">`，`TabsContent` 是 `role="tabpanel"`                                                                             | 同上                                         |

### 2.4 Fleet consumer 盤點（AST，2026-12-09）

以 TypeScript parser 掃 `/Users/wilson/workspace/work` 下 import `@arkite-ui/core` 的主 checkout（排除 worktree、封存、`node_modules`、`dist`）：

| Repo           | `<Card onClick>` | 其中內含互動後代 | 其中是導覽（呼叫 `nav(…)`／`navigate(…)`） | `<Tree>` | `TabsTrigger` | 其中 children 含數量／`Badge` |
| -------------- | ---------------- | ---------------- | ------------------------------------------ | -------- | ------------- | ----------------------------- |
| ark-museum     | 9                | 1                | 9                                          | 0        | 31            | 3                             |
| ark-finance    | 6                | 0                | 0（選取、開抽屜、改 query）                | 0        | 7             | 2                             |
| ark-shield     | 4                | 0                | 1 明確、3 經 `handleViewDetail`            | 0        | 3             | 0                             |
| ark-rendoc-web | 3                | 0                | 0（開使用者、選取）                        | 0        | 4             | 0                             |
| ark-crm        | 0                | 0                | 0                                          | 0        | 96            | 2                             |
| 其他 6 個      | 0                | 0                | 0                                          | 0        | 0 到 40       | 0                             |

- 22 個 `Card onClick`，只有 1 個（ark-museum `apps/web/src/pages/Dashboard.tsx` `AdminBatchCard`）內含互動後代——正是 1.1 的批次卡，註解寫著已知問題。其餘 21 個 role 正確、沒有缺陷，但其中至少 10 個其實是導覽，用連結更好。
- `Tree` 在 fleet 沒有使用點：改 Tab 順序與 role 的 consumer 風險低，主要成本在本 repo 的測試改寫。
- `TabsTrigger` 有 7 個使用點自己塞數量或 `Badge`；沒有任何 `Tabs onChange` 在呼叫路由（`navigate`／`router.push`），有幾處同步 `?tab=` query（仍是同一頁的 tabs，符合 APG）。路由 tabs 沒有 consumer 證據（D20）。

### 2.5 預算（實測）

`pnpm verify:treeshake --scenario full` 在 main `e58f2fc`：**75,619／77,000 gzip bytes（98.2%，餘 1,381）**；`button-only` 10,908／15,000、`lazy-route` 11,636／16,000，不受本 change 影響。

估算方法：以與 `verify-tree-shaking.mjs` 的 `bundleFixture` 相同的 Vite 設定把 `full` fixture 建到磁碟（75,636，與工具的 75,619 差在 gzip 標頭），再把各項的原型程式（esbuild minify）接在 bundle 後面重新 gzip，取差值作為**邊際**成本（字典與既有程式共享，比單獨 gzip 準）。

| 項目                                                                           | 原型 minified | 單獨 gzip | 邊際 gzip | 備註                                                                                                   |
| ------------------------------------------------------------------------------ | ------------- | --------- | --------- | ------------------------------------------------------------------------------------------------------ |
| Card：`CardLink`＋根元素代理點擊＋`has-[…]` class                              | 968           | 482       | **+323**  | 重用 `renderItemAction`、`isInteractiveTarget`，兩者已在 bundle                                        |
| Tree：roving、方向鍵／Home／End、`aria-level`／`setsize`／`posinset`、勾選語意 | 1,488         | 754       | **+603**  | 未扣除拿掉 `TreeCheckbox` `<button>`、展開鈕 `aria-label`、`focusRingOnAccent` 的節省（估 −40 到 −80） |
| Tree type-ahead（選配）                                                        | 349           | 273       | +153      | 建議延後（D15）                                                                                        |
| TabsTrigger `badge`／`badgeLabel`                                              | 448           | 312       | **+141**  | 不 import `Badge`                                                                                      |

建議範圍（不含 type-ahead）合計約 **+1,000 到 +1,070**，落地後約 76,600 到 76,700（99.5% 到 99.6%），餘約 300。dev 警告不計：`warnUsage`／`warnDeprecated` 在 production build 內被整段移除（實測 bundle 內只剩一個 throw 訊息，沒有任何 `warnUsage` 字串），所以新警告不增加預算。

### 2.6 Chromium 實測（CDP spike，2026-12-09）

以 Playwright 1.58.2 的 Chromium，`Accessibility.getFullAXTree` 讀靜態 HTML（拋棄式 spike，不是產品程式）：

| 標記                                                                                                  | Chromium 結果                                                                          |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 平鋪 `treeitem` 帶 `aria-level`、`aria-checked="mixed"`、內含 `aria-hidden` 的展開符號與勾選框 `span` | role `treeitem`、name 只有標籤文字、`level` 正確、`checked: "mixed"`、`expanded: true` |
| `treeitem` `aria-checked="true"`／`"false"`                                                           | `checked: "true"`／`"false"`                                                           |
| 只有被選取節點有 `aria-selected="true"`，其他節點不輸出                                               | 被選取者 `selected: true`，其他節點沒有 `selected` 屬性                                |
| `<button role="tab" aria-describedby="b1">衝突<span id="b1" aria-hidden="true">3</span></button>`     | name「衝突」、description「3」                                                         |
| 描述指向 `hidden` 的 `<span>有新項目</span>`                                                          | name「待審」、description「有新項目」                                                  |
| consumer 的 `aria-describedby="x"` 在前、badge id 在後                                                | description「consumer 12」（依序串接）                                                 |
| `<h3><a class="arkite-card-link" href>Batch 12</a></h3>`                                              | role `link`、name「Batch 12」                                                          |

`aria-setsize`／`aria-posinset` 不在 CDP `AXProperty` 名稱列舉裡，Chromium 是否採用只能以 DOM 屬性斷言（Design 8）。

### 2.7 naive 假設會踩的坑

1. **「Card 加 `href` 就好：根元素改成 `<a>`」**：卡片裡有按鈕時，`<a>` 包 `<button>` 是無效 HTML，`nested-interactive` 照樣失敗，只是換了外層 role。主要動作必須是卡片**裡面**的一個元素，不能是卡片本身。
2. **「stretched link：在標題連結上加 `::after { inset: 0 }` 蓋住整張卡」**：蓋上去之後卡片裡其他按鈕都在偽元素底下點不到，必須把它們一個個 `position: relative; z-index` 拉上來。函式庫只控制得到 `CardHeader` 的 `action`／`actions` slot，`CardContent` 裡 consumer 自己放的按鈕要嘛 consumer 自己加 class，要嘛函式庫用後代選擇器強制 `position: relative`——後者的特異度會蓋掉 consumer 的 `absolute`（例如角落的關閉鈕）。另外整張卡的文字都選不起來（D1 列為被否決的替代方案）。
3. **「把 `Card onClick` 標棄用，大家改用新 API」**：22 個使用點只有 1 個有缺陷，其餘 21 個是正確的「整卡一個動作、裡面沒有控制項」。全面棄用會讓 21 個沒問題的地方出現棄用警告（D5）。
4. **「Tree 的方向鍵用 React 狀態算下一個節點」**：平鋪渲染時 DOM 順序就是可見順序，`aria-level` 就是層級；上／下／Home／End／父節點都能從 DOM 推出，與 `Tabs` 的 `moveFocus` 同一套作法，不必另建一份可見節點清單（省 bytes，也不會和畫面不同步，Design 3.2）。
5. **「勾選框改成 `tabIndex={-1}` 就不是停點了」**：`<button role="checkbox" tabIndex={-1}>` 仍是可聚焦的互動後代，axe `nested-interactive` 照樣報；而且使用者的勾選狀態仍不在 `treeitem` 上，閱讀器在樹裡移動時聽不到。勾選框要變成純視覺（`aria-hidden`），狀態搬到 `treeitem` 的 `aria-checked`（2.6 已實測 Chromium 支援）。
6. **「勾選模式下 Space 照舊選取節點」**：勾選框不再能聚焦之後，鍵盤只剩 `treeitem` 本身。如果 Space 和 Enter 都是「選取」，鍵盤使用者就再也勾不了任何東西（D10）。
7. **「`aria-selected="false"` 留著比較安全」**：APG 單選樹只在被選取節點放 `aria-selected="true"`；每個節點都帶 `false` 會讓閱讀器在每個節點念「未選取」，而且 Chromium 會把每個節點當成可選取（D11）。
8. **「展開鈕拿掉之後 `tree.expand`／`collapse`／`toggle` 也刪掉」**：`ArkiteLocale` 是匯出型別，以物件字面值自行提供完整 locale 的 consumer 多一個鍵會有 excess property 錯誤，少一個鍵沒事、但刪鍵後對方的字面值會報錯。鍵保留、標註不再讀取（D12）。
9. **「badge 放進 children 就好」**：放進 children 的文字會變成 tab 名稱，而 tab 名稱同時是 `tabpanel` 的名稱（`aria-labelledby`）。「衝突3」會變成分頁內容區的名稱。badge 要從名稱裡拿出來，改當描述（D18）。
10. **「`TabsTrigger` 加 `href` 就能做路由 tabs」**：`role="tab"` 的元素不是連結，閱讀器不會念「連結」，Cmd＋點擊不會開新分頁；換頁之後也沒有 `tabpanel` 可以對應。換頁的「分頁列」在語意上是導覽（連結＋`aria-current="page"`），應是另一個元件（D20）。
11. **「Tree 的 label 裡有按鈕，roving 之後就不能 Tab 到了」**：roving 只管 `treeitem` 的 `tabIndex`；consumer 放在 label 裡的連結／按鈕是原生可聚焦元素，仍是 Tab 停點（0.26.0 AC-34 的行為保留）。它們不屬於方向鍵模型，文件寫明不建議（D17）。
12. **「新的 focus 外框直接寫在 Card 裡」**：`focus-source.test.ts` 會掃到；`CardLink` 在 Card 內不畫自己的外框、由 Card 畫，屬於 `OUTLINE_ON_WRAPPER` 類，要以設計決策新增一筆（D4）。

## 3. 範圍決策（閘門 A 要拍板的）

| #   | 決策點                                             | 建議                                                                                                                                                                                                                                                                                                                                           | 理由                                                                                                                                                                                                                                         |
| --- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | `Card` 結構性解法的模式                            | **主要動作＋代理點擊**：卡片裡放一個 `CardLink`（真的 `<a>` 或 `<button>`，通常包在標題文字外）。卡片本身沒有 role、不是停點；點卡片的非互動區域（且沒有 `onClick`）時，Card 對 `CardLink` 的元素呼叫 `.click()`。替代方案 A（stretched link `::after`）列入被否決                                                                             | 不需要 z-index 契約、不需要後代選擇器強制 `position`，卡片文字可選取；重用已在 bundle 的 `isInteractiveTarget` 與 `renderItemAction`，邊際約 +323 B；與 0.26.0「可點容器忽略打給內層的點擊」同一條規則                                       |
| D2  | 新 API 形狀                                        | **新增匯出 `CardLink`（`CardLinkProps`：`href?`、`onClick?: () => void`、`renderLink?: ItemRenderLink`、`className?`、`children`）**，經 `renderItemAction` 輸出；`Card` 不加 `href` prop。典型寫法 `<CardHeader title={<CardLink href=…>名稱</CardLink>} actions={…} />`，自訂版面也能把它放在任何標題裡                                      | 主要動作要包住標題文字，名稱才是標題；`Card` 不知道標題在哪（ark-museum 的卡片多半自己寫 `<h3>`，不用 `CardHeader title`），所以放在 `Card` 上的 `href` 找不到要包的文字。與 `Steps`／`Timeline` 的 `href`／`onClick`／`renderLink` 寫法一致 |
| D3  | Card 找到主要動作的方式                            | **穩定 class `arkite-card-link`**（`CardLink` 一律加，經 `renderLink` 的 `className` 傳給 consumer 的連結元件）；Card 以 `querySelector('.arkite-card-link')` 取第一個                                                                                                                                                                         | `ItemRenderLink` 的契約本來就要求 consumer 套用 `className`；`data-*` 只有在 `renderLink` 回傳單一元素時才 clone 得上。不需要 context 註冊與 state，SSR 第一次輸出就正確                                                                     |
| D4  | 鍵盤外框畫在哪                                     | **Card 畫**：Card 加 `has-[.arkite-card-link:focus-visible]` 的外框（新 focus helper，與 `focusRingWithinTight` 同型）；`CardLink` 在 Card 裡不畫自己的外框（`outline-none`），`focus-source.test.ts` 的 `OUTLINE_ON_WRAPPER` 加 `card/Card.tsx` 一筆。`CardLink` 不在 Card 裡時用自己的 `focusRing`                                           | 外框框住的是滑鼠可點的整個範圍；只框標題文字會讓鍵盤與滑鼠看到不同的目標                                                                                                                                                                     |
| D5  | `Card onClick` 要不要棄用                          | **不棄用**。`onClick` 維持「整卡一個動作、內含互動後代時不建議」的語意與 0.26.0 行為；JSDoc 與 `DESIGN.md` 改寫：導覽一律用 `CardLink`，卡片裡有自己的按鈕時用 `CardLink`。新增 dev 警告：可點 Card 第一次收到 click 時若含互動後代，`warnUsage` 一次（production 移除）                                                                       | fleet 22 個使用點只有 1 個有缺陷（2.4）；全面棄用會讓 21 個正確的地方出警告。警告只在真正有缺陷的組合出現，且不花 production bytes                                                                                                           |
| D6  | 代理點擊的範圍                                     | **只代理「主鍵、無修飾鍵、沒有選取文字」的 click**：`button === 0` 且沒有 Ctrl／Meta／Shift／Alt，且 `getSelection()` 為空；其他情況 Card 什麼都不做。想在新分頁開啟就對標題連結本身按 Cmd／中鍵／右鍵                                                                                                                                         | 合成的 `.click()` 帶不了修飾鍵語意，也不該在使用者拖曳選字時跳頁；標題連結本身的原生行為完整保留                                                                                                                                             |
| D7  | `Card onClick` 與 `CardLink` 同時存在              | **`onClick` 優先**（維持 0.26.0 的 `role="button"` 路徑），不代理，dev 警告一次                                                                                                                                                                                                                                                                | 不在既有寫法上偷偷改變行為；這個組合本身就是巢狀互動，警告引導改寫                                                                                                                                                                           |
| D8  | `Tree` DOM 結構                                    | **維持平鋪**，每個 `treeitem` 加 `aria-level`（1 起算）、`aria-setsize`（同層兄弟數）、`aria-posinset`（1 起算）；不改成 `role="group"` 巢狀                                                                                                                                                                                                   | ARIA 允許平鋪 `treeitem` 以屬性表達層級；Chromium 實測 `level` 正確（2.6）。DOM 與既有 class／縮排／`selectedMarkerStart` 不動，style 測試不受影響，bytes 最少                                                                               |
| D9  | `Tree` 勾選語意                                    | **`treeitem` 帶 `aria-checked`（`true`／`false`／`mixed`），勾選框改為 `aria-hidden` 的純視覺 `span`（滑鼠點它仍切換勾選、不選取）；樹不加 `aria-multiselectable`，勾選與選取是兩個獨立狀態**                                                                                                                                                  | APG：勾選狀態在節點本身；Chromium 實測 `treeitem` 的 `checked` 三態都正確（2.6）。`aria-multiselectable` 是給「多選＝`aria-selected`」的模型，本元件的選取仍是單選                                                                           |
| D10 | 勾選模式下 Space 的意義                            | **勾選模式：Space 切換勾選（與點勾選框同一套連動），Enter 選取。非勾選模式：Enter、Space 都選取（不變）**                                                                                                                                                                                                                                      | 勾選框不再能聚焦之後，鍵盤只剩 `treeitem`；APG 的多選樹以 Space 切換。這是勾選模式下的行為變更，列在 `MIGRATION.md`                                                                                                                          |
| D11 | `aria-selected` 的輸出                             | **只在被選取節點輸出 `aria-selected="true"`，其他節點不輸出**（不再輸出 `"false"`）                                                                                                                                                                                                                                                            | APG 單選樹的規定；避免閱讀器每個節點念「未選取」                                                                                                                                                                                             |
| D12 | 展開鈕                                             | **改為 `aria-hidden` 的 `span`**（滑鼠點它仍只切換展開、不選取；不是停點、沒有 role）。`aria-expanded` 留在 `treeitem`。locale `tree.expand`／`collapse`／`toggle` 保留在 `ArkiteLocale`、JSDoc 標「0.27 起不再讀取，v1.0 移除」；內部的 `focusRingOnAccent` 失去唯一使用者，一併移除                                                          | 鍵盤以 ArrowRight／ArrowLeft 展開收合；`treeitem` 裡不留任何 Tree 產生的可聚焦後代。保留 locale 鍵避免型別破壞                                                                                                                               |
| D13 | 初始與後備停點                                     | **停點＝「上次聚焦的節點」若可見；否則它最近的可見祖先；否則被選取節點若可見；否則第一個根節點**。disabled 節點可以是停點                                                                                                                                                                                                                      | APG：進入樹時回到上次的位置或被選取節點；disabled 節點仍可聚焦（APG 建議），閱讀器才找得到它                                                                                                                                                 |
| D14 | 外部收合時的焦點                                   | **只移停點、不搬 DOM 焦點**：受控 `expandedKeys` 從外部收合、使焦點所在節點消失時，停點依 D13 移到最近的可見祖先，不呼叫 `focus()`。樹內的鍵盤與滑鼠收合本來就把焦點留在被收合的父節點上                                                                                                                                                       | 外部收合的時機不一定是使用者在樹裡操作，搶焦點可能把焦點從別處拉走；省下追蹤「焦點是否在樹內」的程式                                                                                                                                         |
| D15 | Type-ahead 與 `*`（展開同層全部）                  | **延後**                                                                                                                                                                                                                                                                                                                                       | APG 標為選配；type-ahead 實測邊際 +153 B，預算只剩約 300（2.5）。label 是 `ReactNode`，非字串 label 的比對規則也要另外決定                                                                                                                   |
| D16 | disabled 節點                                      | **可聚焦（在 roving 裡）、`aria-disabled="true"`；Enter／Space 不選取、不勾選；ArrowRight／Left 仍可展開收合**（與現在點展開鈕的行為一致）                                                                                                                                                                                                     | 現行 disabled 只擋選取與勾選、不擋展開；維持同一條規則                                                                                                                                                                                       |
| D17 | label 內的互動內容                                 | **保留 0.26.0 行為**：label 裡的連結／按鈕仍是 Tab 停點、點擊與 Enter 交給它自己；它們不屬於方向鍵模型。`DESIGN.md` 寫明不建議                                                                                                                                                                                                                 | 0.26.0 AC-34 是已發布的承諾；強制改 consumer 內容的 `tabIndex` 會破壞它                                                                                                                                                                      |
| D18 | `TabsTrigger` badge 的 API 與無障礙語意            | **`badge?: ReactNode`（視覺，包在 `aria-hidden` 的 `span` 裡）＋`badgeLabel?: string`（文字替代）**。tab 名稱只含 `icon`＋`children`；trigger 的 `aria-describedby` 加上 badge 的 id（接在 consumer 的 id 之後），描述＝`badgeLabel` 有值時為它，否則為 badge 的文字。`badge` 為 `null`／`undefined`／`false` 時不渲染、不加描述；`0` 照樣渲染 | 名稱同時是 `tabpanel` 的名稱，不該含數量；Chromium 實測描述從 `aria-hidden`／`hidden` 的元素都算得出來（2.6）。純圖示的提示一定要有 `badgeLabel`                                                                                             |
| D19 | badge 是否內建 `Badge` 樣式                        | **不內建**：`badge` 接 `ReactNode`，consumer 傳 `<Badge variant="count">3</Badge>`                                                                                                                                                                                                                                                             | 不讓 `Tabs` 拉進 `Badge`（`lazy-route` 情境的 route chunk 也較小）；邊際 +141 B                                                                                                                                                              |
| D20 | 路由 tabs（`TabsTrigger` 的 `href`／`renderLink`） | **延後，另開 change**；不在 `TabsTrigger` 上加 `href`。建議的方向是另一個元件（暫名 `TabsNav`）：`<nav aria-label>` 裡的連結列，目前頁 `aria-current="page"`，沿用 `Tabs` 的視覺 variant 與 `renderLink` 慣例，沒有 `tablist`／`tabpanel`                                                                                                      | APG tabs 是「同一頁內切換 panel」；換頁是導覽，語意、鍵盤（Tab 逐一 vs 方向鍵）、Cmd＋點擊都不同。fleet 沒有任何 `Tabs onChange` 在換路由（2.4），沒有 consumer 證據；新元件的預算也放不進本 change                                          |
| D21 | 預算政策                                           | **本 change 不改 `LIMITS.full`**。每個 slice 的完成定義含「`full` 邊際 ≤ 上限」：S1 ≤ 400、S2 ≤ 700、S3 ≤ 180（Plan）。任一 slice 超出、或三片合併後 `full` 超過 77,000，停下回報 orchestrator，與平行的預算 change 一起決定（縮範圍或調上限）                                                                                                 | `verify-tree-shaking.mjs` 寫明 LIMITS「是範圍決策，不是調校旋鈕」；估算合計約 +1,000 到 +1,070，還在餘額內，但只剩約 300                                                                                                                     |
| D22 | 發布與相容性分類                                   | **0.27.0 minor**。沒有移除或改名任何匯出、prop、型別或 locale 鍵；行為變更（Tree 的 Tab 順序、勾選框 role、`aria-selected="false"`、勾選模式的 Space、Card 內 `CardLink` 的外框）全部列在 `MIGRATION.md`                                                                                                                                       | 與 0.26.0 的分類一致（0.x 的行為變更走 minor 並寫遷移說明）                                                                                                                                                                                  |
| D23 | `TreeProps`／`TreeNode` 是否新增 props             | **不新增**                                                                                                                                                                                                                                                                                                                                     | 鍵盤模型與 ARIA 是元件內部行為；不新增 props 讓 API 面不變                                                                                                                                                                                   |

### 3.1 明確不在本 change（non-goals）

- 路由 tabs／`TabsNav`（D20）→ 另開 change，需 consumer 證據與預算。
- `Tree` type-ahead、`*` 展開同層、多選（`aria-multiselectable`＋Shift 範圍選取）、虛擬化、拖放（D15）。
- `Tree` 改成 `role="group"` 巢狀 DOM（D8）。
- 巢狀卡片（Card 裡再放有 `CardLink` 的 Card）的代理與外框：外層 Card 的 `querySelector` 與 `has-[…]` 會看到內層的連結；文件寫明不支援，不做額外判斷。
- `Card` 新增 `href` prop、改變 `Card onClick` 的語意或棄用它（D2、D5）。
- badge 數量變動的即時播報（live region）。
- 調整 `verify:treeshake` 的任何 LIMITS（D21）。
- 改寫 consumer repo：只在 `MIGRATION.md` 寫建議做法（ark-museum `AdminBatchCard` 改 `CardLink` 是範例）。

## 4. 驗收條件

用語：

- **非互動區域點擊**：`isInteractiveTarget(e.target, card)` 為 false 的點擊（0.26.0 第一批 AC-20 到 AC-22 的定義之外）。
- **純點擊**：`button === 0`，`ctrlKey`、`metaKey`、`shiftKey`、`altKey` 皆為 false，且點擊當下 `window.getSelection()?.toString()` 為空字串。
- **主要動作元素**：`CardLink` 輸出、帶 class `arkite-card-link` 的元素。
- **可見節點**：所有祖先都在展開集合裡的節點（根節點一律可見）。
- **停點**：`tabindex="0"` 的 `treeitem`。
- **基準**：main `e58f2fc`（v0.26.0）。
- **Chromium 名稱／描述／狀態**：以 CDP 讀取（`commands.getAXName`，Design 8 擴充後的版本）；`toHaveAccessibleName` 只作輔助。
- **真實輸入**：`vitest/browser` 的 `userEvent`，在 `keyboard-browser` project（序列執行）。

### 4.1 S1 `Card`：`CardLink` 與代理點擊

- **AC-01** WHEN `Card`（沒有 `onClick`）內含 `<CardLink href="/batches/12">Batch 12</CardLink>` THE SYSTEM SHALL 輸出一個 `<a href="/batches/12">`，class 含 `arkite-card-link`，Chromium 的 role 為 `link`、名稱為「Batch 12」；Card 根元素沒有 `role`、沒有 `tabindex`。
- **AC-02** WHEN 使用者對 AC-01 的 Card 做非互動區域的純點擊（`CardContent` 的文字、卡片空白處）THE SYSTEM SHALL 對主要動作元素派發恰好一次 click：`<a>` 的 click 監聽器被呼叫一次；`CardLink` 只有 `onClick` 時輸出 `<button type="button">` 且 `onClick` 被呼叫一次；有 `renderLink` 時 consumer 連結元件的 `onClick` 被呼叫一次。
- **AC-03** WHEN 使用者直接點主要動作元素本身 THE SYSTEM SHALL 只發生該元素的原生 click 一次（Card 不再派發第二次）。
- **AC-04** IF 點擊目標是卡片內的互動後代（`CardHeader` `actions` 裡的 `Button`、`CardContent` 裡 consumer 的按鈕或連結）或來自卡片內開啟的 portal（`ConfirmDialog` 的確認鈕）THEN THE SYSTEM SHALL 只觸發該後代自己的處理器，主要動作元素不收到 click。
- **AC-05** IF 非互動區域的點擊不是純點擊（帶 Ctrl／Meta／Shift／Alt、或點擊當下有選取的文字）THEN THE SYSTEM SHALL 不對主要動作元素派發 click，也不呼叫 `preventDefault`。
- **AC-06** WHEN 以真實輸入從卡片前一個可聚焦元素按 Tab THE SYSTEM SHALL 使焦點依 DOM 順序落在主要動作元素、再按 Tab 落在卡片內下一個互動後代；Card 根元素從不取得焦點；焦點在 `<a>` 主要動作上按 Enter 觸發它恰好一次。
- **AC-07** WHEN 主要動作元素以鍵盤取得焦點（`:focus-visible`）THE SYSTEM SHALL 使 Card 根元素的 computed `outline-style` 為 `solid`、`outline-width` 為 `2px`、`outline-offset` 為 `2px`、顏色為 `--color-ring`，主要動作元素本身的 `outline-style` 為 `none`（`style-browser`）；以滑鼠點擊使其聚焦時 Card 沒有外框。
- **AC-08** WHEN Card 內含主要動作元素 THE SYSTEM SHALL 使 Card 根元素的 computed `cursor` 為 `pointer`，hover 時有與 `onClick` 卡片相同的 hover 陰影（`style-browser`）；沒有主要動作元素也沒有 `onClick` 的 Card 的 `cursor` 不是 `pointer`。
- **AC-09** WHEN `storybook` project 執行 `Card.stories.tsx` 新增的 `LinkCard`（標題 `CardLink`＋`CardHeader actions` 兩顆按鈕＋內容區一個連結）THE SYSTEM SHALL 回報 0 個 axe violation（含 `nested-interactive`），play function 驗證點內容文字會觸發主要動作、點 actions 按鈕不會；`src/stories/a11y-overrides.test.ts` 的 `EXPECTED` 不改。
- **AC-10** WHEN `CardLink` 的 `renderLink` 被呼叫 THE SYSTEM SHALL 傳入 `{ href, children, className }`（沒有 `active` 鍵），`className` 含 `arkite-card-link` 與 consumer 傳給 `CardLink` 的 `className`；`renderLink` 回傳的元件若套用 `className`，AC-02 成立。
- **AC-11** IF `CardLink` 不在任何 `Card` 裡 THEN THE SYSTEM SHALL 照樣輸出主要動作元素並使用自己的 `focusRing`（鍵盤聚焦時它自己的 `outline-style` 為 `solid`），且在非 production 環境以 `warnUsage` 警告一次；production 不警告。
- **AC-12** IF `CardLink` 既沒有 `href` 也沒有 `onClick` THEN THE SYSTEM SHALL 原樣渲染 `children`（沒有 `<a>`、`<button>`、沒有 `arkite-card-link`），Card 不代理任何點擊，非 production 環境警告一次。
- **AC-13**（不得改變）WHEN `Card` 有 `onClick` THE SYSTEM SHALL 與基準相同：`role="button"`、`tabindex="0"`、Enter／Space 觸發、點擊過濾、consumer `onKeyDown` 先執行且 `defaultPrevented` 時不觸發；`Card.test.tsx` 的「Card interactive」「Card click filtering」區塊與 `card/click-filtering.acceptance.test.tsx` 的 Card 區塊（0.26.0 AC-30 到 AC-32）、`tree/click-filtering.acceptance.keyboard.test.tsx` 的 AC-32 不改即通過。
- **AC-14** WHEN `Card` 有 `onClick` 且在非 production 環境第一次收到 click，IF 根元素內有符合 `INTERACTIVE_SELECTOR` 的後代 THEN THE SYSTEM SHALL 以 `warnUsage` 警告一次（訊息指向 `CardLink`），行為與 AC-13 相同；production 不警告；同時含 `CardLink` 時（D7）不代理點擊、主要動作元素只在被直接點擊時觸發。
- **AC-15**（不得改變）WHEN `Card` 沒有 `onClick` 也沒有 `CardLink` THE SYSTEM SHALL 沒有 `role`、`tabindex`，點擊任何位置都不派發額外 click；`outerHTML` 與基準相比只多出 Design 3.1 列出的 `has-[.arkite-card-link…]` class；`Card.test.tsx`、`Card.style.test.tsx` 既有斷言不改即通過。
- **AC-16** WHEN 以 `renderToString` 渲染含 `CardLink` 的 Card、再於瀏覽器 `hydrateRoot` THE SYSTEM SHALL 不出現 hydration 警告，伺服器輸出已含 `<a class="… arkite-card-link …">` 且 Card 根元素沒有 `role`。

### 4.2 S2 `Tree`：APG Tree View

- **AC-20** WHEN `Tree` 渲染至少一個節點 THE SYSTEM SHALL 使可見節點中恰有一個停點，其餘可見 `treeitem` 為 `tabindex="-1"`；初始停點依 D13（沒有上次聚焦的節點時：被選取節點若可見，否則第一個根節點）。
- **AC-21** `[property]` FOR ANY 樹（深度 1 到 4、每層 1 到 5 個節點、隨機 disabled）與一串隨機操作（方向鍵、Home、End、Enter、Space、點擊節點、點展開符號、外部改 `expandedKeys`）THE SYSTEM SHALL 在每一步之後使：恰有一個停點；停點是可見節點；若 DOM 焦點在樹內，焦點所在的 `treeitem` 就是停點。
- **AC-22** WHEN 焦點在某 `treeitem` 上按 ArrowDown／ArrowUp THE SYSTEM SHALL 把焦點與停點移到 DOM 順序（＝可見順序）的下一個／上一個 `treeitem`，並 `preventDefault`；在最後一個／第一個時不移動、不循環。
- **AC-23** WHEN 按 Home／End THE SYSTEM SHALL 把焦點移到第一個／最後一個可見 `treeitem`。
- **AC-24** WHEN 在有子節點且收合的節點上按 ArrowRight THE SYSTEM SHALL 展開它（非受控：畫面展開；兩種模式都以下一個集合呼叫 `onExpandChange` 一次）且焦點不動；WHEN 在已展開的節點上按 ArrowRight THE SYSTEM SHALL 把焦點移到它的第一個子節點；WHEN 在葉節點上按 ArrowRight THE SYSTEM SHALL 什麼都不做。
- **AC-25** WHEN 在已展開的節點上按 ArrowLeft THE SYSTEM SHALL 收合它（同 AC-24 的回呼規則）且焦點不動；WHEN 在收合的節點或葉節點上按 ArrowLeft THE SYSTEM SHALL 把焦點移到它的父節點；WHEN 在收合的根節點上按 ArrowLeft THE SYSTEM SHALL 什麼都不做。
- **AC-26** WHEN 焦點在非 disabled 的 `treeitem` 上按 Enter THE SYSTEM SHALL 以 `(key, node)` 呼叫 `onSelect` 一次並更新選取（非受控）；WHILE 不是勾選模式，按 Space THE SYSTEM SHALL 做同樣的事。
- **AC-27** WHILE 勾選模式（`checkable`），WHEN 焦點在非 disabled 的 `treeitem` 上按 Space THE SYSTEM SHALL 切換該節點的勾選，連動結果與點擊其勾選框完全相同（同一個 `onSelectionChange` 參數；只有 `onCheckChange` 時照舊呼叫它並警告棄用），不呼叫 `onSelect`，並 `preventDefault`（頁面不捲動）。
- **AC-28** IF 焦點所在的 `treeitem` 是 disabled THEN THE SYSTEM SHALL 對 Enter／Space 不選取、不勾選；方向鍵、Home、End 照常移動；ArrowRight／ArrowLeft 照常展開收合（D16）。
- **AC-29** IF keydown 的 target 不是 `treeitem` 本身（例如 label 內的按鈕或連結取得焦點時）THEN THE SYSTEM SHALL 不處理任何按鍵（0.26.0 AC-34 的 Enter 行為照樣成立）。
- **AC-30** WHEN 渲染任意樹 THE SYSTEM SHALL 使每個 `treeitem` 有 `aria-level`（根為 1、每深一層加 1）、`aria-setsize`（同一父節點下的兄弟數，含自己）、`aria-posinset`（在兄弟中的位置，1 起算）；`[property]` FOR ANY 樹與展開集合，這三個值等於依資料結構計算的參考模型；Chromium 的 `level` 等於 `aria-level`。
- **AC-31** WHEN 渲染任意樹 THE SYSTEM SHALL 只在被選取節點輸出 `aria-selected="true"`，其他節點沒有 `aria-selected` 屬性；`aria-expanded` 只在有子節點的節點上（與基準相同）；disabled 節點有 `aria-disabled="true"`。
- **AC-32** WHILE 勾選模式 THE SYSTEM SHALL 使每個 `treeitem` 有 `aria-checked`，值為 `true`／`false`／`mixed`，與 `getCheckState` 的 `checked`／`unchecked`／`indeterminate` 一致；Chromium 的 `checked` 屬性與之相同；樹內沒有任何 `role="checkbox"` 元素；勾選框的視覺元素 `aria-hidden="true"`。WHILE 不是勾選模式 THE SYSTEM SHALL 不輸出 `aria-checked`。
- **AC-33** WHEN 渲染任意樹 THE SYSTEM SHALL 使 Tree 自己產生的元素中，`treeitem` 之內沒有任何符合 `INTERACTIVE_SELECTOR` 的元素（展開符號與勾選框都是沒有 role、沒有 `tabindex` 的 `aria-hidden` 元素）；Chromium 的 `treeitem` 名稱只含 label 文字（不含「Expand」「Collapse」「Toggle」）。
- **AC-34** WHEN 以真實輸入從樹前面的元素按 Tab THE SYSTEM SHALL 使焦點落在停點；再按 Tab（label 裡沒有互動內容時）焦點離開樹，落在樹之後的第一個可聚焦元素；Shift+Tab 回到停點。勾選模式下也一樣（不再有勾選框停點）。
- **AC-35**（不得改變，點擊）WHEN 點擊節點的 label 文字或空白處 THE SYSTEM SHALL 選取它（disabled 不選取）並使它成為停點且取得焦點；WHEN 點展開符號 THE SYSTEM SHALL 只切換展開、不選取；WHEN 點勾選框視覺元素 THE SYSTEM SHALL 只切換勾選、不選取；IF 點擊來自 label 內的連結／按鈕或 portal THEN THE SYSTEM SHALL 不選取（0.26.0 AC-34、AC-35 的點擊部分）。
- **AC-36** IF 停點節點因祖先被收合而不再可見 THEN THE SYSTEM SHALL 把停點移到它最近的可見祖先；WHEN 收合來自樹內的 ArrowLeft 或點擊 THE SYSTEM SHALL 使 DOM 焦點在被收合的那個祖先上；WHEN 收合來自外部改變受控 `expandedKeys` THE SYSTEM SHALL 只移停點、不呼叫 `focus()`（D14）。
- **AC-37** IF `data` 改變使停點的 key 不存在 THEN THE SYSTEM SHALL 依 D13 的後備規則選出新的停點，且不丟錯。
- **AC-38**（不得改變，狀態 API）WHEN 使用 `expandedKeys`／`defaultExpandedKeys`／`onExpandChange`、`checkedKeys`／`defaultCheckedKeys`／`onSelectionChange`／`onCheckChange`、`selectedKey`／`defaultSelectedKey`／`onSelect` THE SYSTEM SHALL 與基準有相同的受控／非受控語意、回呼參數與勾選連動結果；`TreeProps`、`TreeNode` 型別不變；縮排（`paddingLeft`）、被選取列的 class（含 `selectedMarkerStart`）、`showLines` 的 class 不變。
- **AC-39** WHEN `storybook` project 執行 `Tree.stories.tsx` 的 `Default`、`WithSelection`、`Checkable`、`DisabledNodes` 與新增的 `KeyboardNavigation` THE SYSTEM SHALL 回報 0 個 axe violation（含 `nested-interactive`、`aria-required-children`），`KeyboardNavigation` 的 play function 以方向鍵展開、移到子節點、Space 勾選。
- **AC-40** WHEN 在真實瀏覽器以鍵盤聚焦 `treeitem`（`:focus-visible`）THE SYSTEM SHALL 使它的 computed 外框與基準的 `focusRingTight` 相同（`style-browser`）；被選取列的外框量測（`link-selected.style.test.tsx` 的 Tree 區塊）不變；`focus-composite.style.test.tsx` 的「Tree checkbox」案例改為斷言勾選模式的 `treeitem` 外框。
- **AC-41** WHEN 檢查 `src/locale/types.ts` 的 `tree` 型別與 `en.ts`、`zh-tw.ts` THE SYSTEM SHALL 仍有 `expand`、`collapse`、`toggle` 三個鍵（型別不變），JSDoc 註明 0.27 起不再讀取、v1.0 移除；`src/utils/focus.ts` 不再匯出 `focusRingOnAccent`，`focus-source-scan` 的 helper 名單同步移除。

### 4.3 S3 `TabsTrigger` badge

- **AC-50** WHEN `TabsTrigger` 收到 `badge={<Badge variant="count">3</Badge>}`、children 為「衝突」THE SYSTEM SHALL 在 trigger 內、children 之後渲染一個 `aria-hidden="true"` 的 `span` 包住 badge；trigger 的 `aria-describedby` 含該 `span` 的 id；Chromium 的名稱為「衝突」、描述為「3」；`TabsContent` 的 `tabpanel` 名稱為「衝突」。
- **AC-51** WHEN 同時給 `badge`（例如沒有文字的圓點）與 `badgeLabel="有新項目"` THE SYSTEM SHALL 使 Chromium 的描述為「有新項目」，名稱不變，badge 的視覺元素仍 `aria-hidden`。
- **AC-52** WHEN consumer 傳 `aria-describedby="hint"` 且有 `badge` THE SYSTEM SHALL 使 trigger 的 `aria-describedby` 為 `hint` 在前、badge 描述 id 在後，Chromium 描述依序串接。
- **AC-53** IF `badge` 為 `undefined`、`null` 或 `false` THEN THE SYSTEM SHALL 不渲染 badge 元素、不加描述 id，且 `badgeLabel` 被忽略；WHEN `badge={0}` THE SYSTEM SHALL 渲染「0」並以「0」為描述。
- **AC-54** WHEN 同一頁有兩個 `Tabs`，各有 `value` 相同且帶 badge 的 trigger THE SYSTEM SHALL 使兩個 badge 描述 id 互不相同，各自的 `aria-describedby` 只指向自己的 badge。
- **AC-55**（不得改變）WHEN `TabsTrigger` 沒有 `badge` THE SYSTEM SHALL 與基準的 `outerHTML`（去除 `useId` 產生的 id）相同；`Tabs.test.tsx` 既有斷言不改即通過；點擊 badge 區域與點 trigger 其他地方一樣切換分頁；方向鍵 roving 不變。
- **AC-56** WHEN `storybook` project 執行 `Tabs.stories.tsx` 新增的 `WithBadges`（數量 badge 與 `badgeLabel` 圓點各一）THE SYSTEM SHALL 回報 0 個 axe violation。

### 4.4 S4 文件、生成檔、changeset、預算

- **AC-60** WHEN 閱讀 `DESIGN.md` THE SYSTEM SHALL 找到：「Whole card/row clickable」改為「導覽或卡片內有自己的按鈕：`CardLink`；整卡單一動作且內無控制項：`Card onClick`」；「Clickable containers」一節描述 `CardLink` 的代理點擊與 D6 的範圍、巢狀卡片不支援；`Tree` 的鍵盤模型（方向鍵、Home／End、Enter 選取、勾選模式的 Space）與「label 內不建議放控制項」；`TabsTrigger` `badge`／`badgeLabel` 與「badge 不在名稱裡」；第 95 行附近 `Tree` 展開鈕的 `accent-foreground` 外框描述移除或改寫；focus 一節記錄 `CardLink` 由 Card 畫外框。
- **AC-61** WHEN 閱讀 `CardProps.onClick` 相關 JSDoc（`Card` 元件說明）與 `CardLinkProps` THE SYSTEM SHALL 寫明 D5 的選用規則、D6 的代理範圍、`renderLink` 必須套用 `className`、`CardLink` 不在 Card 裡時的行為。
- **AC-62** WHEN 以 `pnpm build` 重產 `api-report.txt` THE SYSTEM SHALL 只出現以下差異：新增 `CardLink`（value）與 `CardLinkProps`（type）；`TabsTriggerProps` 新增 `badge`、`badgeLabel`；沒有其他增刪改。
- **AC-63** WHEN 檢查 `.changeset/` THE SYSTEM SHALL 有一個 `@arkite-ui/core` minor changeset，列出 AC-62 的新增 API 與 D22 的行為變更；`pnpm verify-changesets` 通過。
- **AC-64** WHEN 閱讀 `MIGRATION.md` 新增的 `v0.26.x → v0.27.0` 一節 THE SYSTEM SHALL 找到：Tree 的行為變更表（Tab 順序、`role="checkbox"` 消失改看 `treeitem` 的 `aria-checked`、`aria-selected="false"` 不再輸出、勾選模式 Space 切換勾選、展開鈕不再是 `button`）與測試改寫範例（`getByRole('checkbox', { name })` → `getByRole('treeitem', { name })` 加 `aria-checked`）；`Card` 由 `onClick` 改 `CardLink` 的範例（以「導覽卡片＋右上角深連結按鈕」為例）；`TabsTrigger` 把 children 裡的 `Badge` 移到 `badge` 的範例。
- **AC-65** WHEN 在 S1、S2、S3 全部合併後執行 `pnpm verify:treeshake` THE SYSTEM SHALL 全部情境通過，`full` ≤ 77,000 gzip bytes，`bundle-isolation.txt` 不改（`CardLink` 不拉進任何 optional peer）；實測值與各 slice 的邊際值記錄在 `03-build.md`。
- **AC-66** WHEN 在全部 slice 合併後執行 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`keyboard-browser`、`style-browser`、`storybook` project、`pnpm build`、`pnpm ci:react19` THE SYSTEM SHALL 全部通過；`storybook` 0 個失敗；`src/stories/a11y-overrides.test.ts` 的 `EXPECTED` 不改；`src/theme/focus-source.test.ts` 的例外表只多出 D4 的 `card/Card.tsx` 一筆（`OUTLINE_ON_WRAPPER`），`tree/Tree.tsx` 不新增例外。

所有既有測試 project、`pnpm lint`、`pnpm typecheck`、`pnpm build` 通過是每條 AC 的前提（AC 本身改寫的既有斷言除外，清單見 Plan S2），不另列。

## 5. 資安觸發標注

無。全部是瀏覽器端元件的 role、`aria-*`、鍵盤與事件分派，不涉及認證／token（§3）、資源存取控制（§2.1）、CI 憑證（十三）、CSRF（十四）、上傳／webhook（十五）、AI/LLM（十六）。`CardLink` 的 `href` 由 consumer 提供，經既有的 `renderItemAction` 以 `<a href>` 或 consumer 的 `renderLink` 輸出，與 `Steps`／`Timeline`／`Breadcrumb` 相同，不做 URL 解析或導覽；代理點擊只對 Card 自己子樹內的 `.arkite-card-link` 呼叫 `.click()`，不執行任何 consumer 提供的字串。

## 6. 風險／未決

- **R1 預算**：合計估 +1,000 到 +1,070，落地後餘約 300（2.5）。估算是原型的邊際值，實作可能更大；平行的預算 change 若同時加碼，兩邊合併後可能超出。以 D21 的 per-slice 上限與合併後總檢查控管；超出時不自行調 LIMITS。
- **R2 Tree 測試改寫量**：至少 6 個測試檔以 `role="checkbox"`／`button` 找 Tree 的內層控制項或斷言 `aria-selected="false"`（2.2）。Plan S2 逐檔列出「改寫」與「不得改」，避免把回歸藏在改寫裡。
- **R3 consumer 測試**：fleet 沒有 `Tree` 使用點；`Card` 不改既有行為；`TabsTrigger` 新 props 為選用。consumer 測試風險低。
- **R4 Chromium 以外的閱讀器**：2.6 只驗證 Chromium 的 AX tree；`aria-checked` 在 `treeitem` 上，NVDA／JAWS／VoiceOver 的念法依其對 ARIA 的支援，本 change 不做真人閱讀器測試（與 0.26.0 相同的驗證邊界）。
- **R5 代理點擊與 consumer 路由連結**：`renderLink` 回傳的元件若沒有套用 `className`，Card 找不到主要動作，非互動區域的點擊沒有反應（不是錯誤，只是退化成「只有標題可點」）。JSDoc 寫明；不加執行期檢查（預算）。
- **R6 `has-[…]` 選擇器**：Card 的游標、hover 陰影與外框依賴 `:has()`；Tailwind v4 的支援瀏覽器都支援。不支援的瀏覽器退化為「沒有游標與卡片外框，`CardLink` 本身仍可用」——但 `CardLink` 在 Card 內是 `outline-none`，鍵盤外框會消失。Design 7 記錄，Gate A 若不接受則改 D4 為「`CardLink` 畫自己的外框」。
- **R7 Tree 外部收合不搬焦點（D14）**：外部收合正好藏起焦點節點時，焦點落到 `body`。這是刻意的取捨；Gate A 若要求搬焦點，估 +60 到 +100 B。
- **R8 與平行預算 change 的檔案重疊**：可能同改 `scripts/verify-tree-shaking.mjs` 或 `DESIGN.md` 的預算段落。本 change 不改該腳本；`DESIGN.md` 只改元件段落。
- **舊資料相容**：無資料層。

## 7. 待問清單

| #   | 問題                                                                                                                                             | 建議                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| Q1  | D1：Card 用「主要動作＋代理點擊」，還是 stretched link（`::after` 蓋滿整卡，整卡都是真連結、可中鍵開新分頁，但內層按鈕要 z-index、文字不可選）？ | 主要動作＋代理點擊                       |
| Q2  | D2：新匯出命名為 `CardLink`（只有 `onClick` 時它輸出 `<button>`），還是 `CardAction`（與 `CardHeader` 的 `action` slot 名稱相近）？              | `CardLink`                               |
| Q3  | D5：`Card onClick` 不棄用，只在「可點卡片含互動後代」時 dev 警告？                                                                               | 是                                       |
| Q4  | D4：Card 畫外框、`CardLink` 在 Card 內不畫，並在 `focus-source.test.ts` 新增一筆 `OUTLINE_ON_WRAPPER` 例外？                                     | 是                                       |
| Q5  | D9、D10：勾選狀態搬到 `treeitem` 的 `aria-checked`、勾選框改純視覺；勾選模式下 Space 改為切換勾選（行為變更）？                                  | 是                                       |
| Q6  | D15：`Tree` type-ahead 延後（+153 B）？                                                                                                          | 延後                                     |
| Q7  | D18：badge 作為描述（`aria-describedby`），不進名稱；純圖示 badge 要求 `badgeLabel`？                                                            | 是                                       |
| Q8  | D20：路由 tabs 不做在 `TabsTrigger` 上，另開 change 設計 `TabsNav`（連結＋`aria-current="page"`），等有 consumer 證據再排？                      | 是，另案                                 |
| Q9  | D21：接受本 change 用掉約 1.0 到 1.07 KB、餘約 300 B，且不調 LIMITS；超出時停下與平行預算 change 一起決定？若需要縮範圍，先砍哪一項？            | 接受；若需縮，先延後 S3（badge，功能性） |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
