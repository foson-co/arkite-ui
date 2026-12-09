# Migration Guide

## v0.x → v1.0 Codemod

v1.0 移除所有 v0.7 起標記棄用的 API。本 repo 內建 codemod（`src/codemod/`，不進 npm 打包），消費端專案跑一條指令即可完成大部分遷移：

```bash
# 在 arkite-ui repo 根目錄執行，目標指向消費端專案根目錄
pnpm codemod:v1 ~/workspace/work/<專案>            # 直接改檔
pnpm codemod:v1 ~/workspace/work/<專案> --dry-run  # 只列報告與將變更的檔案，不寫檔
```

### 行為

- 優先載入目標的 `tsconfig.json`；找不到（或沒列出任何檔案，如 monorepo 根目錄）時，改掃描整個目標資料夾的 `*.{ts,tsx}`（略過 node_modules / dist / build 等；不限定 `src/`，根目錄 `app/`、`pages/` 的 Next.js 專案也掃得到）。
- **安全第一**：只轉換確定 import 自 `@arkite-ui/core`（或消費端自己 re-export 該名稱的模組）的元件與 API，同名的專案自有元件不會被動到。
- 無法安全自動化的用法會插入 `// TODO(arkite-v1): <說明>` 註解並在報告中計數——**不會用猜的**。
- 結束時印出每條規則的變更數與 TODO 標記數。codemod 可重跑（冪等，TODO 註解不會重複插入）。

### 涵蓋的轉換

| 元件 / API                                  | 轉換                                                                                                                                                                          |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alert`                                     | `variant="error"` → `"destructive"`；`onDismiss` → `onClose`                                                                                                                  |
| `Progress` / `CircularProgress`             | `variant="error"` → `"destructive"`                                                                                                                                           |
| `CircularProgress`                          | `size={數值}` → `diameter={數值}`（`size="sm"⎮"md"⎮"lg"` 不動）                                                                                                               |
| `Tabs`                                      | `onValueChange` → `onChange`                                                                                                                                                  |
| `LoadingOverlay`                            | `visible` → `open`                                                                                                                                                            |
| `Toggle`                                    | → `Switch`（import 與 JSX 一起改；檔內已有 `Switch` 則合併）                                                                                                                  |
| `ImperativeToastContainer(Props)`           | → `ToastContainer(Props)`（import、JSX、型別註記）                                                                                                                            |
| `FormField` / `FormMessage` / `ImageUpload` | `error={字串字面量/模板}` → `errorMessage={同值}`                                                                                                                             |
| `DataTable`                                 | `expandable={函式/識別字}` → `renderExpandedRow={同值}`（布林形式不動）                                                                                                       |
| `Tree`                                      | `onCheckChange` → `onSelectionChange`                                                                                                                                         |
| `Pagination`                                | `mode=` → `variant=`                                                                                                                                                          |
| `Timeline`                                  | 內聯 `items` 陣列字面量中的 `variant: 'default'` → `'muted'`                                                                                                                  |
| `TenantSwitcher`                            | `currentTenant` → `value`；`onSelect` → `onChange`                                                                                                                            |
| toast API                                   | `.clear()` → `.dismissAll()`（含解構）；`toast.success/error/warning/info/show(t, 字串/模板/JSX)` → 第二參數包成 `{ description: ... }`。`toast.error()` 等便捷方法名保留不變 |

### 一律標 TODO（需人工處理）

- `CommandDialog` 的 `onOpenChange`：簽名由 `(open: boolean) => void` 改為 `onClose: () => void`，需手動改寫。
- `error={非字面量表達式}`：可能已是 v1.0 的 boolean 新契約，不動。
- `Timeline items={變數}`：無法檢查變數內容是否含 `variant: 'default'`。
- `CircularProgress size={無法判定型別的表達式}`、`DataTable expandable={無法判定的表達式}`、無法判定的 toast 第二參數。
- 元素上新舊 prop 同時存在（自動改會產生重複 prop）。

### 跑完之後

1. 全域搜尋 `TODO(arkite-v1)`，逐一人工處理後刪除註解。
2. 在目標專案跑 typecheck / lint / prettier（codemod 保留原格式，少數插入處的排版交給 prettier 收尾）。

---

## toast.fromError 採用（選用，非破壞性）

v0.14 起 `toast` 提供 `fromError`，把 `catch` 區塊的錯誤 toast 收斂成一行（title = prefix、解析訊息進 description）。採用分兩步：

**1. app 啟動處註冊解析器（一次）** — 錯誤物件怎麼轉訊息是 app 層知識，元件庫不內建解析：

```ts
import { toast } from '@arkite-ui/core'
import { getErrorMessage } from '@arkite/utils' // 或專案自己的 parser

toast.configure({ formatError: getErrorMessage })
```

**2. 呼叫點改寫** — 手動或跑採用型 codemod（獨立規則集，與 v1.0 破壞性遷移分開）：

```bash
pnpm codemod:from-error ~/workspace/work/<專案>            # 直接改檔
pnpm codemod:from-error ~/workspace/work/<專案> --dry-run  # 只列報告
```

認得的形狀（其他一律不動，不用猜的）：

| Before                                                      | After                                              |
| ----------------------------------------------------------- | -------------------------------------------------- |
| ``toast.error(`儲存失敗：${getErrorMessage(err)}`)``        | `toast.fromError(err, { prefix: '儲存失敗' })`     |
| `toast.error('儲存失敗: ' + getErrorMessage(err))`          | `toast.fromError(err, { prefix: '儲存失敗' })`     |
| `toast.error(getErrorMessage(err))`                         | `toast.fromError(err)`                             |
| ``toast.error(`X:${getErrorMessage(e)}`, { duration: 0 })`` | `toast.fromError(e, { prefix: 'X', duration: 0 })` |

注意：

- 只認 `getErrorMessage` 這個函式名；prefix 尾端的冒號／頓號會自動去掉（prefix 現在是 title，不該帶冒號）。
- 多插值模板、插值後還有文字、第二參數非物件字面量 → 一律跳過，保持原樣。
- 視覺變化：原本一行長字串變成「title + description」兩層，資訊相同、層次更清楚。
- 未註冊 `formatError` 時只有零知識 fallback（`Error#message`、純字串）；解析不出來就只顯示 prefix — `fromError` 不會發明文案。

---

## v0.26.x → v0.27.0

### 結構性無障礙修正：`CardLink`、`Tree` 鍵盤模型、`TabsTrigger` badge

只新增 export 與 props（`CardLink`、`CardLinkProps`、`TabsTriggerProps.badge`／`badgeLabel`），沒有移除或改名任何 export、prop、型別或 locale 鍵，程式碼不需要修改就能編譯與執行。`Card` 與 `TabsTrigger` 不用新 API 時行為不變；`Tree` 的鍵盤操作、Tab 順序與 role／`aria-*` 改依 WAI-ARIA APG Tree View。

#### `Tree` 的行為變更

| #   | 改變                                                                                                                                                                     | 0.26.x                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| 1   | **一棵樹只有一個 Tab 停點**：最後聚焦的節點，沒有時是被選取的節點，再沒有時是第一個節點。其他節點 `tabindex="-1"`，以方向鍵移動                                          | 每個節點、勾選框都是 Tab 停點                         |
| 2   | 方向鍵：Down／Up 下一個／上一個可見節點，Home／End 第一個／最後一個；Right 展開收合中的節點、已展開時進入第一個子節點；Left 收合已展開的節點、否則移到父節點             | 沒有方向鍵                                            |
| 3   | Enter 選取節點。**`checkable` 時 Space 切換節點的勾選**（與點勾選框相同的 `onSelectionChange`）；沒有 `checkable` 時 Space 照舊選取                                      | Space 一律選取                                        |
| 4   | **勾選框不再是 `role="checkbox"`**：勾選狀態在 `treeitem` 本身的 `aria-checked`（`true`／`false`／`mixed`），勾選框是 `aria-hidden` 的 `span`，只供滑鼠點擊              | 每個勾選框是 `<button role="checkbox">`，有自己的名稱 |
| 5   | **展開鈕不再是按鈕**：改為 `aria-hidden` 的 `span`（點它照舊展開／收合），鍵盤用 Right／Left。`locale.tree.expand`／`collapse`／`toggle` 不再被讀取（鍵保留，v1.0 移除） | `<button tabindex="-1">`，以 locale 命名              |
| 6   | **未選取的節點不再輸出 `aria-selected="false"`**；被選取的節點照舊 `aria-selected="true"`                                                                                | 每個節點都有 `aria-selected`                          |
| 7   | 每個節點新增 `aria-level`（1 起算）、`aria-setsize`、`aria-posinset`                                                                                                     | 沒有                                                  |
| 8   | 外部收合使聚焦中的節點被藏起時，Tab 停點移到最近的可見祖先                                                                                                               | —                                                     |
| 9   | 選取列在聚焦時的外框改由 `treeitem` 本身畫（`ring`）；選取列內展開鈕的 `accent-foreground` 外框不再存在                                                                  | 展開鈕在選取列上以 `accent-foreground` 畫框           |

`label` 內不建議放控制項：它們會在節點內多出 Tab 停點，焦點在它們身上時 Tree 的按鍵不作用（點擊照舊不會選取節點）。

測試改寫範例：

```tsx
// 0.26.x
await user.click(screen.getByRole('checkbox', { name: '文件' }))
expect(screen.getByRole('checkbox', { name: '文件' })).toHaveAttribute('aria-checked', 'true')

// 0.27.0：找 treeitem、讀它的 aria-checked；鍵盤用 Space
const item = screen.getByRole('treeitem', { name: '文件' })
item.focus()
await user.keyboard(' ')
expect(item).toHaveAttribute('aria-checked', 'true')

// 未選取節點：不要再斷言 aria-selected="false"
expect(screen.getByRole('treeitem', { name: '圖片' })).not.toHaveAttribute('aria-selected')

// 展開：getByRole('button', { name: /Expand/ }) 找不到了，改用鍵盤
screen.getByRole('treeitem', { name: '文件' }).focus()
await user.keyboard('{ArrowRight}')
```

要用滑鼠點勾選框或展開符號的測試，在 `treeitem` 內以 `container.querySelector` 或自己的 `data-testid` 定位那個 `aria-hidden` 的 `span`。以 Tab 逐一走過節點的測試要改成 Tab 到停點後用方向鍵。

#### `Card`：導覽卡片、卡片內有自己的按鈕 → `CardLink`

`Card onClick` 照舊（不棄用），適合「整卡一個動作、裡面沒有控制項」。卡片要導覽，或卡片內有自己的按鈕／連結時，改用 `CardLink`：卡片本身不設 `onClick`，把標題包進 `CardLink`。點卡片的非互動區域會轉給 `CardLink`（只有主鍵、沒有 Ctrl／Meta／Shift／Alt、沒有選取文字時），卡片照舊有手指游標、hover 浮起，鍵盤聚焦 `CardLink` 時外框畫在整張卡片上；其他按鈕各自是 Tab 停點。開發模式下，可點 `Card` 第一次被點時若內含互動元素會警告一次。

```tsx
// 0.26.x：整張卡片是 role="button"，裡面又有按鈕（axe nested-interactive）
<Card onClick={() => navigate(`/projects/${p.id}`)}>
  <CardHeader
    title={p.name}
    action={
      <Button variant="ghost" size="sm" onClick={() => navigate(`/projects/${p.id}/settings`)}>
        設定
      </Button>
    }
  />
  <CardContent>{p.summary}</CardContent>
</Card>

// 0.27.0：標題是主要動作連結；右上角的深連結按鈕是自己的停點
<Card>
  <CardHeader
    title={
      <CardLink
        href={`/projects/${p.id}`}
        renderLink={({ href, children, className }) => (
          <Link to={href} className={className}>
            {children}
          </Link>
        )}
      >
        {p.name}
      </CardLink>
    }
    action={
      <Button variant="ghost" size="sm" onClick={() => navigate(`/projects/${p.id}/settings`)}>
        設定
      </Button>
    }
  />
  <CardContent>{p.summary}</CardContent>
</Card>
```

- `renderLink` 必須把收到的 `className` 套在回傳的元素上，卡片才找得到主要動作。
- 一張卡片一個 `CardLink`；不支援巢狀卡片；有 `onClick` 的卡片不轉送給內部的 `CardLink`。`CardLink` 不在 `Card` 裡時是一般連結，開發模式下警告。
- 想在新分頁開啟：對標題連結本身按 Cmd／Ctrl／中鍵（卡片其他區域的修飾鍵點擊不轉送）。
- 所有 `Card` 根元素多了三組 `has-[.arkite-card-link]:…` class（沒有 `CardLink` 時不作用）；比對 `className` 或 DOM 快照的測試要更新。

#### `TabsTrigger`：把 children 裡的 `Badge` 移到 `badge`

```tsx
// 0.26.x：數字是名稱的一部分（tab 與 panel 都被念成「訂單 3」）
<TabsTrigger value="orders">
  訂單 <Badge variant="count">3</Badge>
</TabsTrigger>

// 0.27.0：名稱是「訂單」，數字是描述
<TabsTrigger value="orders" badge={<Badge variant="count">3</Badge>}>
  訂單
</TabsTrigger>

// 沒有文字的 badge（圓點）要給 badgeLabel
<TabsTrigger value="inbox" badge={<span className="bg-primary h-2 w-2 rounded-full" />} badgeLabel="有新項目">
  收件匣
</TabsTrigger>
```

`badge` 為 `null`／`undefined`／`false` 時不渲染，`0` 會渲染。用了 `badge` 時，你傳的 `aria-describedby` 排在 badge 的描述之前。

**字串快照**：你給 `TabsTrigger` 傳 `aria-describedby`、但沒有 `badge` 時，屬性值不變，但它在 `outerHTML` 裡的位置移到屬性最後（語意相同）；做 `outerHTML`／SSR 字串快照的測試要更新。

### 缺陷修正：`DateRangePicker` 日曆彈出層名稱、對話框 SSR

沒有新增、移除或改名任何 export、prop、型別或 locale 鍵。

| #   | 改變                                                                                                                                                                                                                                                                     | 影響元件                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| 1   | `variant="calendar"` 的彈出層名稱改為「欄位名稱 Select date range」（例：「統計期間 Select date range」／「統計期間 選擇日期範圍」），欄位名稱依序取你的 `aria-labelledby`、`aria-label`、`<label>`（含 `FormField label`）；沒有欄位名稱時照舊只有「Select date range」 | `DateRangePicker`                                                                                           |
| 2   | 伺服器端渲染不再丟 `ReferenceError: document is not defined`：開啟中、`keepMounted` 都一樣，伺服器端不輸出對話框，hydration 後下一個 commit 才出現（焦點、捲動鎖定照舊），沒有 hydration 警告。純 client 端 render 的時序不變                                            | `Modal`、`ConfirmDialog`、`DeleteConfirmDialog`、`AnimatedModal`、`AnimatedDrawer`（`Drawer` 原本就不丟錯） |

#### 需要你處理或確認的情況

- **以 `getByRole('dialog', { name: 'Select date range' })` 找「有欄位名稱」的 calendar 彈出層的測試要改**：改成新名稱，或用正規式 `{ name: /Select date range$/ }`。沒有欄位名稱者不受影響。
- **為 SSR 加的 workaround 可以移除**：例如 Next.js 的 `dynamic(() => import(…), { ssr: false })`、自己包 `useEffect` 才渲染對話框（保留也無害）。

---

## v0.25.x → v0.26.0

### 無障礙第一批修正：對話框命名、互動後代點擊、展開／收合 ARIA（#21、#22）

沒有移除或改名任何 export、prop、型別或 locale 鍵，程式碼不需要修改就能編譯與執行；改變的是 role、`aria-*` 的落點與點擊的判斷。

| #   | 改變                                                                                                                                                                                                                                                                                                   | 影響元件                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 1   | 確認框改成 `role="alertdialog"`，名稱來自 `title`、說明來自 `description`                                                                                                                                                                                                                              | `ConfirmDialog`、`DeleteConfirmDialog`                                           |
| 2   | `aria-label`、`aria-labelledby`、`aria-describedby`、`role` 改落在 `role="dialog"` 元素（原本落在內層面板）。你給的 `aria-labelledby` 取代標題 id；只給 `aria-label` 時以它為名；你給的 `aria-describedby` 排在說明 id 之前。其他 props（`ref`、`className`、`id`、`style`、`data-*`、事件）仍在面板上 | `Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`                             |
| 3   | 只有 `description`、沒有 `title`、`showCloseButton={false}` 時照樣渲染 header，說明文字看得到，`aria-describedby` 指向存在的元素                                                                                                                                                                       | `Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`                             |
| 4   | 底部面板與 listbox 一定有名稱：有 `title` 時指向標題（標題元素有 id），否則依序用 trigger 的 `aria-labelledby`、`aria-label`，最後用 placeholder                                                                                                                                                       | `SheetSelect`                                                                    |
| 5   | 點擊落在互動後代（按鈕、連結、表單控制項、`label`、有互動 role 或 `tabindex` 的元素，停用的也算），或從容器內開啟的 portal（列上按鈕開的 `ConfirmDialog`、下拉選單）冒泡上來時，不觸發容器的動作；Enter／Space 只在容器本身有焦點時作用                                                                | `DataTable` `onRowClick`、`Card` `onClick`、`Tree` 節點選取、`FileUpload` 拖放區 |
| 6   | 節點的勾選框可以用鍵盤切換                                                                                                                                                                                                                                                                             | `Tree`                                                                           |
| 7   | `children` 是展示內容：互動 children 自己處理點擊與 Enter，不會開檔案選擇器                                                                                                                                                                                                                            | `FileUpload`                                                                     |
| 8   | 展開鈕加 `aria-expanded`，展開時加指向展開列的 `aria-controls`；`aria-label` 照舊在「Expand row」／「Collapse row」間切換                                                                                                                                                                              | `DataTable`                                                                      |
| 9   | `SidebarToggle` 加 `aria-expanded`、`aria-controls`；`<aside>` 有 id（你傳的 `id` 優先）。`AdminLayout` 收合時的品牌鈕以 locale 的「Expand menu」命名並帶 `aria-expanded`／`aria-controls`；按下收合／展開鈕時若焦點在該鈕上，焦點移到取代它的按鈕，不再掉到 `body`                                    | `Sidebar`、`SidebarToggle`、`AdminLayout`                                        |
| 10  | 展開時內容有 id，標題鈕帶 `aria-controls`                                                                                                                                                                                                                                                              | `CollapsibleSection`                                                             |

#### 需要你處理或確認的情況

- **測試裡用 `getByRole('dialog')` 找確認框的要改成 `getByRole('alertdialog')`**（`ConfirmDialog`、`DeleteConfirmDialog`）。`Modal`、`Drawer` 仍是 `dialog`。
- **從面板讀這四個屬性的測試或樣式要改讀對話框元素**：`aria-label`、`aria-labelledby`、`aria-describedby`、`role`。`ref` 拿到的仍是面板。
- **靠點擊「穿過」內層控制項觸發外層的寫法要改**：例如列內沒有 handler 的按鈕原本會順便觸發 `onRowClick`，現在要在那個按鈕上明確呼叫要做的事。
- **可點的 `Card` 不要放互動元素**；要放就讓卡片本身不可點，改用卡片內的連結或按鈕（`DESIGN.md`「Clickable containers」）。`FileUpload` 拖放區內放「瀏覽」按鈕的，改讓拖放區本身當控制項，或用 `FileUploadButton`／`FileTrigger`。
- **為 #21／#22 寫的 workaround 可以移除**：以 ref callback 替確認框補 `aria-label`、在列內按鈕或卡片內按鈕加 `stopPropagation` 只為了不觸發外層（保留也無害）。
- **快照**：記錄了上述屬性、或這些元件內 `useId` 自動 id 的 DOM／SSR 快照要更新。

### 無障礙其餘修正：狀態訊息、彈出層語意、欄位命名、Toast 在地化

沒有移除或改名任何 export、prop、型別或 locale 鍵，程式碼不需要修改就能編譯與執行；改變的是 role、`aria-*` 屬性與焦點處理。

| #   | 改變                                                                                                                                                                                                                                                                                                                                                                                        | 影響元件                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| 1   | `info`（預設）與 `success` 改為 `role="status"`；`warning`、`destructive`、已棄用的 `error` 仍是 `role="alert"`。你傳的 `role` 優先。關閉鈕文字不在本列；同版改讀新的 `alert.dismiss`（英文「Dismiss」、zh-TW「關閉」），見下方 API 擴充小節第 14 列                                                                                                                                        | `Alert`                                    |
| 2   | `default`、`success`、`info`（含 `toast.loading()`）改為 `role="status"`；`warning`、`destructive`、`error` 仍是 `role="alert"`。不提供覆寫                                                                                                                                                                                                                                                 | `Toast`、`AnimatedToast`                   |
| 3   | 容器是常駐的 polite live region（`aria-live="polite"`、`aria-relevant="additions text"`、`aria-atomic="false"`），沒有 toast 時也渲染，新 toast 會被念出、不搶焦點                                                                                                                                                                                                                          | `ToastContainer`、`AnimatedToastContainer` |
| 4   | 關閉鈕名稱走 locale 的 `toast.close`（「Close」／「關閉」），與 `AnimatedToast` 一致                                                                                                                                                                                                                                                                                                        | `Toast`                                    |
| 5   | 加 `aria-modal="true"`；Tab／Shift+Tab 在對話框內循環；關閉後焦點回到開啟前的元素（該元素已離開頁面時略過）                                                                                                                                                                                                                                                                                 | `CommandDialog`                            |
| 6   | 改為 disclosure：trigger 拿掉 `aria-haspopup="listbox"`，開啟時帶指向面板的 `aria-controls`；搜尋框以 placeholder（`searchPlaceholder` 或 locale）命名；目前選取的租戶（或「全部租戶」）帶 `aria-current="true"`，`renderTenant` 的按鈕也是；面板內按 Escape 關閉、清空搜尋、焦點回 trigger（外層 `Modal` 不關）；選取後焦點回 trigger。外點關閉不移動焦點（與之前相同）                    | `TenantSwitcher`                           |
| 7   | 彈出層（`role="dialog"`）名稱為「欄位名稱 月份」，欄位名稱依序取你的 `aria-labelledby`、`aria-label`、input 的 `<label>`，都沒有時只有月份（與之前相同）；名稱放在彈出層內的隱藏 `<span>`。日曆鈕加 `aria-haspopup="dialog"`、`aria-expanded`，開啟時加 `aria-controls`                                                                                                                     | `DatePicker`                               |
| 8   | 彈出層改為 `role="dialog"`。輸入框版本：名稱為「目前欄位標籤 月份」，兩顆日曆鈕名稱為「Open calendar 標籤」（例：「Open calendar Start」／「開啟日曆 開始」），各自帶 `aria-haspopup`、`aria-expanded`、`aria-controls`。`variant="calendar"`：名稱為 locale 的「Select date range」（0.27.0 起帶欄位名稱，見 v0.26.x → v0.27.0），trigger 帶同樣三個屬性。另有兩個隱藏 `<span>` 放欄位標籤 | `DateRangePicker`                          |
| 9   | 有 `label`、沒有 `children` 時，狀態以可見的 `label` 命名（「Saving…」），不再是通用的「Loading」                                                                                                                                                                                                                                                                                           | `LoadingOverlay`                           |
| 10  | `label` 不是字串（圖示加文字等節點）時，群組以 `aria-labelledby` 指向可見標籤命名；字串照舊用 `aria-label`；你傳的 `aria-label`／`aria-labelledby` 優先                                                                                                                                                                                                                                     | `FilterBarGroup`                           |
| 11  | 內容是 `role="dialog"`，應該命名：以 `aria-labelledby` 指向內容中的標題，沒有標題時用 `aria-label`。元件不替你加任何屬性、不警告；JSDoc 與 story 有範例                                                                                                                                                                                                                                     | `PopoverContent`（只有文件）               |

#### 需要你處理或確認的情況

- **測試裡用 `getByRole('alert')` 找一般層級 `Alert`、`Toast`、`AnimatedToast`（info／success／default，含 loading toast）的要改成 `getByRole('status')`。** `warning`、`destructive`、`error` 仍是 `alert`。
- **動態出現、必須立刻念出來的成功訊息**：`Alert` 傳 `role="alert"`，或放進頁面上已經存在的 live region；跟著內容一起插入的 polite region 常常不會被念。`Toast` 的容器已經是常駐 live region，讓 `ToastContainer`／`AnimatedToastContainer` 在 app 裡一直掛著，不要等第一個 toast 才掛。
- **`DateRangePicker` 的彈出層現在是 `dialog`**：同一頁斷言「只有一個 `getByRole('dialog')`」的測試開著日曆時可能多找到一個；用名稱 `getByRole('button', { name: 'Open calendar' })` 精確比對日曆鈕的要加上欄位標籤。
- **讀 `TenantSwitcher` trigger 的 `aria-haspopup="listbox"` 的測試或選擇器要改**；要找目前選取的租戶可用 `aria-current`。
- **`PopoverContent` 請自己命名**，否則螢幕閱讀器只念「dialog」。
- **快照**：記錄了上述 role、屬性、隱藏 `<span>`，或這些元件內 `useId` 自動 id 的 DOM／SSR 快照要更新。

### AdminLayout 版面契約：sticky 頁首、版面 CSS 變數、側欄 header slot、導覽項說明（#23、#24）

只新增 props、型別與一個 hook，沒有移除任何 export；`AdminLayoutContext` 改名但保留 alias。不用新 props 時，看得到的改變只有 `BulkActionBar` 在 `AdminLayout` 內的位置。

| #   | 改變                                                                                                                                                                                                                                                                                                                                              | 影響元件              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 1   | 新增 `sticky`：整個頁首（含放在 `children` 的 tabs 列）黏在捲動容器頂端，不透明背景加底部分隔線。在 `AdminLayout` 內黏在 `<main>` 頂端邊緣、延伸到 main 左右邊緣（`classNames.main` 怎麼改 padding 都對齊），並回報高度，讓聚焦的控制項與錨點捲到頁首下方。每個 `AdminLayout` 一個（第二個在開發模式警告）                                        | `PageHeader`          |
| 2   | `stickyHeader` 型別改為 `boolean \| 'page'`。`'page'`：整頁捲動時表頭黏在 sticky 頁首正下方，表格不建自己的捲動框，所以 `maxHeight`、`fillHeight`、`minWidth` 不作用並在開發模式警告；`wrapperProps` 的 `tabIndex`、`role`、`aria-label`、`aria-labelledby` 不套用並警告。`true` 照舊                                                             | `Table`、`DataTable`  |
| 3   | 版面 CSS 變數（只讀，以 `var(--x, 0px)` 讀）：main 上的 `--arkite-main-padding-top`／`-right`／`-bottom`／`-left`、`--arkite-sticky-top`，根元素上的 `--arkite-layout-inset-left`／`-right`／`-bottom`。值是量測結果；`AdminLayout` 外、SSR、沒有 `ResizeObserver` 時不設定。詳見 `DESIGN.md`「Layout variables」                                 | `AdminLayout`         |
| 4   | 新 hook `useAdminLayout()`：在 `AdminLayout` 內任何位置（頁面、`navbarLeft`、`sidebarHeader`、`bottomNav`…）回傳 `{ mainRef, sidebarCollapsed, setSidebarCollapsed }`，外面回傳 `null`。`mainRef` 是版面唯一的捲動容器                                                                                                                            | `AdminLayout`         |
| 5   | 受控收合：`sidebarCollapsed`／`onSidebarCollapsedChange`／`defaultSidebarCollapsed`。受控時側欄按鈕與 `setSidebarCollapsed` 只是請求；你不接受時焦點留在原處                                                                                                                                                                                      | `AdminLayout`         |
| 6   | 新 slot `sidebarHeader`：在品牌與導覽之間、導覽捲動區外，classic 與 rail 都有；容器 class 走 `classNames.sidebarHeader`。傳函式時收到 `{ collapsed, variant }`                                                                                                                                                                                    | `AdminLayout`         |
| 7   | `AdminNavItem.description`（rail 項目用 `AdminNavGroup.description`）成為項目的 accessible description（`aria-describedby`，`renderLink` 回傳的元素也會加），並在 hover 與鍵盤聚焦時以內建提示顯示。classic 收合與 rail 時每個項目都以提示顯示標籤。提示不需要 `TooltipProvider`、不拉任何 optional peer；`renderLink` 須回傳單一元素才掛得上說明 | `AdminLayout`         |
| 8   | 在 `AdminLayout` 內改以內容區（main）水平置中、位在 `bottomNav` 上方，原本是整個 viewport 置中；`AdminLayout` 外位置不變。你的 `className` 設定 `left`、`right`、`bottom` 時仍以你的為準                                                                                                                                                          | `BulkActionBar`       |
| 9   | 型別 `AdminLayoutContext` 改名 `AdminNavVisibilityContext`（`AdminNavGroup.visibleWhen` 的參數）；舊名保留為 deprecated alias，v1.0 移除                                                                                                                                                                                                          | `AdminLayout`（型別） |
| 10  | main 加了一個 class（`scroll-padding-top` 讀 `--arkite-sticky-top`），根元素與 main 的 inline `style` 在 client 端多了上述變數                                                                                                                                                                                                                    | `AdminLayout`（DOM）  |

#### #23：sticky 頁首的 DOM 量測改成 `PageHeader sticky`

改寫前（以 `closest('main')` 找捲動容器、寫死 main 的 padding、自己量高度）：

```tsx
const ref = useRef<HTMLDivElement>(null)
useEffect(() => {
  const main = ref.current?.closest('main')
  const observer = new ResizeObserver(([entry]) => {
    main?.style.setProperty('--page-header-height', `${entry.contentRect.height}px`)
  })
  if (ref.current) observer.observe(ref.current)
  return () => observer.disconnect()
}, [])

<div ref={ref} className="sticky -top-9 z-30 -mx-6 -mt-6 bg-background px-6 pt-6">
  <PageHeader title="訂單" actions={<Button>新增</Button>} />
  <TabsList>…</TabsList>
</div>
<aside className="sticky top-[var(--page-header-height)]">…</aside>
```

改寫後（`Tabs` 根包住頁首與內容；tabs 列放在 `PageHeader` 的 `children`）：

```tsx
<Tabs defaultValue="all">
  <PageHeader sticky title="訂單" actions={<Button>新增</Button>}>
    <TabsList>…</TabsList>
  </PageHeader>
  <TabsContent value="all">
    <DataTable stickyHeader="page" data={orders} columns={columns} />
  </TabsContent>
  <aside
    style={{
      position: 'sticky',
      top: 'calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))',
    }}
  >
    …
  </aside>
</Tabs>
```

接在頁首下方的元素要扣掉 `--arkite-main-padding-top`：在有 padding 的捲動容器內，sticky 的 `top` 從 padding 內側算起。需要捲動容器本身（例如捲回頂端）時用 `useAdminLayout()?.mainRef`，不要 `closest('main')`。

#### #24：側欄 portal 改成 `sidebarHeader`，`SimpleTooltip` 包裝改成 `description`

改寫前：

```tsx
// 把篩選框 portal 進側欄的 DOM
{
  sidebarEl && createPortal(<Input placeholder="篩選選單…" />, sidebarEl)
}

;<AdminLayout
  navigation={[{ label: '營運', items: [{ path: '/stores', label: '門市' }] }]}
  renderLink={({ href, children, className }) => (
    <SimpleTooltip content="管理門市資料與營業時間">
      <Link to={href} className={className}>
        {children}
      </Link>
    </SimpleTooltip>
  )}
/>
```

改寫後：

```tsx
<AdminLayout
  sidebarHeader={({ collapsed }) =>
    collapsed ? null : <Input aria-label="篩選選單" placeholder="篩選選單…" />
  }
  navigation={[
    {
      label: '營運',
      items: [{ path: '/stores', label: '門市', description: '管理門市資料與營業時間' }],
    },
  ]}
  renderLink={({ href, children, className }) => (
    <Link to={href} className={className}>
      {children}
    </Link>
  )}
/>
```

#### 需要你處理或確認的情況

- **#23、#24 的 workaround 可以移除**：sticky 頁首的 DOM 量測與寫死的 `-mx-6 -mt-6`／`-top-9`、portal 進側欄的元素、`renderLink` 外的 `SimpleTooltip`。**不要同時保留 `SimpleTooltip` 與 `description`**，會出現兩個提示。拿掉 `SimpleTooltip` 後若別處也不用它，`TooltipProvider` 也可以一起拿掉。
- **`renderLink` 回傳單一元素**（不是 Fragment、不是陣列），`description` 才掛得上去；否則項目照常渲染、沒有說明，開發模式警告一次。
- **sticky 頁首的父元素要涵蓋整頁**：sticky 只在父元素範圍內有效。`Tabs` 根要包住頁首與內容，不要只包頁首；頁首不要放進有 `overflow` 的容器。
- **頁首下方的表格**用 `stickyHeader="page"`；寬表格（需要 `minWidth`）或要固定高度的表格仍用 `stickyHeader` 加 `maxHeight`。
- **`BulkActionBar` 的位置**：在 `AdminLayout` 內改以內容區置中。為了避開側欄或 `bottomNav` 自己加的 `left`／`bottom` 偏移可以拿掉。
- **型別 `AdminLayoutContext`** 改用 `AdminNavVisibilityContext`；舊名仍可編譯，v1.0 移除。
- **不要自己設定 `--arkite-*` 變數**：下一次量測就被覆寫，而讀它們的元件會先錯位。
- **快照**：`AdminLayout` 的 DOM 快照會多 main 的一個 class，client 端快照的 inline `style` 會多上述變數。

### 公開 API 擴充：DataTable 受控展開、Steps 逐步狀態、keepMounted、headingLevel、Combobox 命名（#22、#25）

只新增 props、型別成員與 locale 鍵，沒有移除或改名任何 export。**少數程式碼會出現型別錯誤**：`Steps` 的 ref 改為 `HTMLOListElement`、`StepsStatus` 多兩個值、`ArkiteLocale` 多了必填的鍵（見下方「需要你處理或確認的情況」）。

| #   | 改變                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 影響元件                                                                                  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | 受控展開：`expandedRows`／`defaultExpandedRows`／`onExpandChange(expanded)`，型別都是 `Set<string \| number>`、key 來自 `getRowKey`（與 `selectedRows` 相同）。#22 寫的 `onExpandedChange` 是 `onExpandChange`（與 `Tree` 同名），**沒有別名**。每次傳入新的 `Set`，不修改你傳的那個；受控而沒有 `onExpandChange` 時展開鈕不改變畫面；不在本頁或不在 `data` 的 key 保留、不渲染                                                                                                        | `DataTable`                                                                               |
| 2   | `expandOnRowClick`：點列（或列本身聚焦時按 Enter／Space）切換展開，列變成可聚焦（`tabIndex=0`、pointer、focus 外框）。點列內按鈕、連結、表單控制項或 portal 不切換；展開鈕只切換一次；勾選框只選取。與 `onRowClick` 並用時兩者都觸發，先展開再呼叫 `onRowClick`。表格不可展開時沒有作用，開發模式警告 `DataTable.expand-on-row-click-without-expandable`                                                                                                                               | `DataTable`                                                                               |
| 3   | `keepMounted`：目前頁的每一列都渲染展開列，收合時以 `hidden` 隱藏，內容的 state 保留；**每一列都會呼叫 `renderExpandedRow`**（其他頁不渲染）；展開鈕一律帶 `aria-controls`                                                                                                                                                                                                                                                                                                             | `DataTable`                                                                               |
| 4   | `wrapperProps`：原樣轉給 `Table` 的捲動容器（語意同 `Table`，`className` 會取代容器 class）。寬表格建議 `wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': '…' }}`，元件不自動加。有 `stickyHeader` 時保留內部的 `data-testid="sticky-scroll-container"`（你自己傳 `data-testid` 時用你的）。`stickyHeader="page"` 時 `tabIndex`、`role`、`aria-label`、`aria-labelledby` 不套用（容器不捲動），其餘照轉，開發模式警告 `DataTable.wrapper-focus-without-scroll`               | `DataTable`                                                                               |
| 5   | 根元素改為 `<ol>`、每一步 `<li>`；`StepsProps` 改繼承 `HTMLAttributes<HTMLOListElement>`，ref 型別為 `HTMLOListElement`。`className` 與 orientation class 不變，清單符號已由 Tailwind preflight 重設                                                                                                                                                                                                                                                                                   | `Steps`                                                                                   |
| 6   | `StepItem.status` 指定單一步驟狀態，不給時照舊依 `currentStep` 推導。`StepsStatus` 新增 `warning`、`destructive`；#25 的 `pending` 對應 `upcoming`、`error` 對應 `destructive`。`warning` 圓點顯示警示三角、`destructive` 顯示 ✕（`step.icon` 優先），連接線跟著前一步的顏色；`complete`／`warning`／`destructive` 在標籤後加螢幕閱讀器狀態文字（新 locale namespace `steps`），目前步驟帶 `aria-current="step"`。超過一個 `current` 時全部標示，開發模式警告 `Steps.multiple-current` | `Steps`                                                                                   |
| 7   | 可點的步驟：`StepItem.href`、`onClick`、`hint`，`StepsProps.renderLink`（簽名同 `Breadcrumb`，`active` 表示目前步驟）。只有標籤（含狀態文字）成為連結或按鈕，說明與提示是它的 accessible description；`aria-current="step"` 移到連結或按鈕上。`renderLink` 拿不到 `onClick`，請在它回傳的元素上處理點擊                                                                                                                                                                                | `Steps`                                                                                   |
| 8   | 可點的項目：`TimelineItem.href`、`onClick`，`TimelineProps.renderLink`。只有 `title` 成為連結或按鈕，`date`、`description` 是它的 accessible description；沒有這兩個 props 的項目不變                                                                                                                                                                                                                                                                                                  | `Timeline`                                                                                |
| 9   | `keepMounted`：內容從第一次 client render 起掛載並一直保留，關閉／收合時以 `hidden` 屬性隱藏（不在無障礙樹、不可聚焦），重新打開是同一個實例。對話框在 SSR 與 hydration 那一輪不渲染，mount 後才掛；Escape、捲動鎖定、focus trap 仍只在開啟時作用，關閉時 ref 仍指向面板。不加時行為不變                                                                                                                                                                                               | `CollapsibleSection`、`Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer`、`TabsContent` |
| 10  | `forceMount` 棄用，改用 `keepMounted`（行為相同；開發模式警告；v1.0 移除）。兩者都給時以 `keepMounted` 為準。Radix passthrough 的 `forceMount` 是上游 props，與此無關、不變                                                                                                                                                                                                                                                                                                            | `TabsContent`                                                                             |
| 11  | `headingLevel?: 2 \| 3 \| 4 \| 5 \| 6`，只改元素、外觀不變。`CollapsibleSection` 給了才以標題包住切換鈕（預設沒有）；`EmptyState` 與預設元件（含 `ErrorState`）預設 `3`（與之前相同）；`Alert` 標題預設仍是 `<p>`                                                                                                                                                                                                                                                                      | `CollapsibleSection`、`EmptyState`、`Alert`                                               |
| 12  | 切換鈕的名稱只剩 `title`；`description` 仍在按鈕內、看得到，改為按鈕的 accessible description（`aria-describedby`）。按鈕內不再有 `<div>`／`<p>`                                                                                                                                                                                                                                                                                                                                       | `CollapsibleSection`                                                                      |
| 13  | 標題由 `<h3>` 改為 `<h2>`（id、class 不變），與其他對話框標題一致                                                                                                                                                                                                                                                                                                                                                                                                                      | `ConfirmDialog`、`DeleteConfirmDialog`                                                    |
| 14  | 新 locale 鍵：`steps.complete`／`warning`／`destructive`（「Completed」「Warning」「Error」／「已完成」「警告」「錯誤」）、`alert.dismiss`（「Dismiss」／「關閉」）、`emptyState.unexpectedError`（「An unexpected error occurred.」／「發生未預期的錯誤。」）。`Alert` 關閉鈕改讀 `alert.dismiss`，英文仍是「Dismiss」，不受 `toast.close` 覆寫影響；`ErrorBoundary` 預設備援畫面在錯誤沒有 `message` 時用 `emptyState.unexpectedError`                                               | `Steps`、`Alert`、`ErrorBoundary`、locale                                                 |
| 15  | 新增 `id`、`aria-label`、`aria-labelledby`、`aria-describedby`、`aria-invalid`，都落在 trigger。trigger 名稱為「欄位標籤＋目前值」（`<label for>` 對應 `id` 也可以）；`aria-describedby` 排在錯誤訊息 id 之前；你給的 `aria-invalid` 優先於 `error`。可以放進 `FormControl`（名稱、`aria-invalid`、`FormMessage` 都接得上）。彈出內容以欄位標籤命名（沒有標籤時用 placeholder），搜尋框以 placeholder 命名。不傳這些 props 時 trigger 名稱不變                                         | `Combobox`                                                                                |
| 16  | `multiple` 時選項的 `aria-selected` 表示「是否已選」，不再跟著醒目選項；單選不變                                                                                                                                                                                                                                                                                                                                                                                                       | `Combobox`                                                                                |
| 17  | `id`、`aria-label`、`aria-labelledby`、`aria-describedby`、`aria-invalid` 從根 `div` 改落在 trigger，命名規則同 `Combobox`：**`aria-label` 現在得到「標籤＋顯示文字」**（日期範圍或目前租戶）。`className`、`style`、`data-*`、事件、`ref` 仍在根元素。calendar variant 可以放進 `FormControl`。`DateRangePicker` 輸入框版本不變                                                                                                                                                       | `DateRangePicker`（`variant="calendar"`）、`TenantSwitcher`                               |

#### #22：DataTable 展開狀態由外部控制

改寫前（以 `key` 重建表格來「全部收合」）：

```tsx
const [tableKey, setTableKey] = useState(0)

<Button onClick={() => setTableKey((k) => k + 1)}>全部收合</Button>
<DataTable key={tableKey} data={orders} columns={columns} renderExpandedRow={renderDetail} />
```

改寫後：

```tsx
const [expanded, setExpanded] = useState<Set<string | number>>(new Set())

<Button onClick={() => setExpanded(new Set())}>全部收合</Button>
<DataTable
  data={orders}
  columns={columns}
  getRowKey={(order) => order.id}
  renderExpandedRow={renderDetail}
  expandedRows={expanded}
  onExpandChange={setExpanded}
  expandOnRowClick
/>
```

#### #25：`Steps` 的 ref 與逐步狀態

```tsx
// 改寫前
const ref = useRef<HTMLDivElement>(null)
<Steps ref={ref} steps={[{ label: '資料' }, { label: '價格' }]} currentStep={1} />

// 改寫後
const ref = useRef<HTMLOListElement>(null)
<Steps
  ref={ref}
  currentStep={1}
  steps={[
    { label: '資料', status: 'complete' },
    { label: '價格', status: 'destructive', hint: '缺少售價', href: '/products/1/price' },
  ]}
/>
```

#### 需要你處理或確認的情況

- **`Steps` 的 ref 與根元素事件型別**：`useRef<HTMLDivElement>` 或 `MouseEvent<HTMLDivElement>` 要改成 `HTMLOListElement`。CSS 或測試以 `div` 找 `Steps` 根元素的要改成 `ol`。
- **窮舉 `StepsStatus` 的 `switch`** 要補 `warning`、`destructive` 兩個 case。
- **自己寫完整 `ArkiteLocale` 物件的**（不是 `PartialArkiteLocale` 覆寫）要補 `steps`、`alert` 與 `emptyState.unexpectedError`，否則型別錯誤。只傳部分覆寫的不需要改。
- **覆寫 `toast.close` 來改 `Alert` 關閉鈕文字的**，改覆寫 `alert.dismiss`。
- **`TabsContent` 的 `forceMount`** 改成 `keepMounted`；不改仍可運作，開發模式會警告，v1.0 移除。
- **`keepMounted` 依賴 Tailwind preflight 的 `[hidden] { display: none !important }`**：沒有載入 preflight 時自己加這條規則，否則內容上的 `display` class 會讓關閉的內容仍然顯示。對話框加 `keepMounted` 後，SSR 輸出與 hydration 那一輪不含對話框，mount 後才出現。`DataTable` 加 `keepMounted` 時，`renderExpandedRow` 很重的話留意成本。
- **寬表格**：要讓鍵盤使用者捲動，自己傳 `wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': '…' }}`。
- **用名稱找 `CollapsibleSection` 切換鈕的測試**，名稱裡如果含說明要改成只用標題；說明改用 `toHaveAccessibleDescription` 檢查。
- **以 `getByRole('heading', { level: 3 })` 找確認框標題的測試**要改成 `level: 2`。
- **`DateRangePicker`（calendar）與 `TenantSwitcher`**：以 `#id` 選根元素的 CSS 或測試要改選 trigger（`id` 現在在 trigger 上）；有 `aria-label` 時 trigger 名稱多了顯示文字，以完整名稱比對的測試要更新。
- **`Combobox` 多選**的測試若以 `aria-selected` 判斷醒目選項，改看 `aria-activedescendant`；以 `aria-selected` 判斷已選的寫法現在才正確。
- **新的開發模式警告**：`DataTable.expand-on-row-click-without-expandable`、`DataTable.wrapper-focus-without-scroll`、`Steps.multiple-current`，以及 `TabsContent` `forceMount` 的棄用警告。
- **快照**：`Steps`、`CollapsibleSection`、`ConfirmDialog`、`Combobox`、`DateRangePicker`（calendar）、`TenantSwitcher` 的 DOM／SSR 快照，或這些元件內 `useId` 自動 id 的快照要更新。

---

## v0.24.x → v0.25.0

### 無障礙語意（#12、#14、#19）

沒有移除或改名任何 export、prop、型別，程式碼不需要修改就能編譯與執行；改變的是 DOM 屬性與 Tab 順序。

| #   | 改變                                                                                                                                                                                                                                                                      | 影響元件                                                                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | classic 版面的 `renderLink`：每個項目只剩你的連結，`className` 收到完整的項目 class（版面、hover、目前位置標記、focus 外框），`children` 是圖示、文字與 badge；**不再有內層 `SidebarItem` 按鈕**，每項一個 Tab 停點。`disabled` 項目不交給 `renderLink`，改渲染停用的按鈕 | `AdminLayout`                                                                                                                                                                                                                                          |
| 2   | `AdminLayout`（classic 與 rail）在作用中項目的 `renderLink` 回傳元素上加 `aria-current="page"`；你已設 `aria-current` 則不動；回傳 Fragment、字串、陣列時原樣渲染                                                                                                         | `AdminLayout`                                                                                                                                                                                                                                          |
| 3   | 收合時項目文字改為 `sr-only` 保留（原本整個移除），只顯示圖示的項目仍有名稱                                                                                                                                                                                               | `SidebarItem`、`AdminLayout`                                                                                                                                                                                                                           |
| 4   | 有 `error` 時，使用者會聚焦的控制項帶 `aria-invalid="true"`（否則沒有這個屬性）；`errorMessage` 有 id，接在控制項 `aria-describedby` 裡你傳入的 id 之後；你傳的 `aria-invalid` 優先                                                                                       | `Input`、`PasswordInput`、`Textarea`、`Select`、`Checkbox`、`CheckboxCard`、`Radio`、`RadioGroup`、`Toggle`／`Switch`、`NumberInput`、`PinInput`、`TagInput`、`Combobox`、`ColorPicker`、`DatePicker`、`DateRangePicker`、`SheetSelect`、`ImageUpload` |
| 5   | `FormField` 有 `errorMessage` 時，`FormControl` 對第一個子元素加 `aria-invalid` 與指向 `FormMessage` 的 `aria-describedby`；`FormMessage` 有 id                                                                                                                           | `Form` 系列                                                                                                                                                                                                                                            |
| 6   | `Checkbox`、`Radio`、`Toggle` 的 DOM 與 0.24.0 相同（只新增 `aria-*` 與錯誤描述 id）：不加 `aria-labelledby`，方框／圓圈／軌道仍是指向 input 的 `<label for>`。accessible name 不變，同一 input 上的 `FormLabel` 或你自己的 `<label htmlFor>` 照樣併入名稱                | `Checkbox`、`Radio`、`Toggle`                                                                                                                                                                                                                          |
| 7   | 隱藏的 file input 移出 Tab 順序（`tabindex="-1"`、`aria-hidden`）；`FileUpload` 的 drop zone 是唯一停點，鍵盤聚焦時畫元件庫的 2px 外推外框，隱藏 input 被程式聚焦時外框畫在 drop zone；停用時 drop zone 移出 Tab 順序並帶 `aria-disabled`                                 | `FileUpload`、`FileUploadButton`、`ImageUpload`                                                                                                                                                                                                        |

#### 需要你處理或確認的情況

- **classic `renderLink` 要把 `className` 傳到 `<a>`。** 不傳的話項目會失去樣式（之前只給 `'block'`，現在是完整的項目 class）。React Router、Next.js 的 `Link` 照常傳即可。
- **`renderLink` 的 `aria-current` 不用再自己設**（classic 與 rail 都是）。你的元件必須把 `aria-current` 轉到 `<a>`；自訂元件若丟掉未知 props，就不會有。`NavbarLink` 的 `renderLink` 規則不變：`active` 時自己設。
- **測試**：用 `getByRole('button')` 找 classic `renderLink` 側欄項目的要改 `getByRole('link')`；數 `FileUpload`／`FileUploadButton`／`ImageUpload` Tab 停點的會少一個；斷言收合時「沒有文字」的會找到 `sr-only` 文字；記錄了屬性的快照要更新。
- **自己跑 axe（jest-axe、Storybook a11y addon）時，帶 `errorMessage` 的 `Checkbox`、`Radio`、`Toggle` 會新出現 `label-title-only`。** 這是 axe 誤判：axe 只讀第一個 `label[for]`（方框／圓圈／軌道），沒看到文字 label。accessible name 與 0.24.0 相同，可在該測試關掉這條規則。
- **`FormField` 可能顯示錯誤時要渲染 `FormMessage`**，且不要覆寫它的 `id`，`FormControl` 指向的就是它。`RadioGroup`、`PinInput`、`Combobox`、`ColorPicker`、`DateRangePicker`、`ImageUpload` 拿不到 `FormControl` 注入的屬性，放在 `FormField` 裡時請自己傳 `error`。
- **為了避開連結包按鈕而寫的 workaround 可以移除**，例如在手機選單改用 `SidebarItem` 按鈕取代 `renderLink`。

### Hover 訊號（#20、#17、#13、#9）

沒有移除或改名任何 export、prop、型別，程式碼不需要修改就能編譯與執行；改變的是 hover 的顏色、`createTheme()` 的輸出、`applyTheme(theme, el)` 套在子容器時寫入的值，以及 `variant="gradient"` 的外觀。

| #   | 改變                                                                                                                                                                                                                                                                                                                                                      | 影響範圍                                                                                                       |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | **子樹品牌色有自己的 hover**（#20）：把 `--color-primary` 設在 `<body>` 裡的元素上（`#root`、租戶區塊、巢狀區塊），該元素之內的主要按鈕 hover 是這個品牌色的加深（`#2563eb`：白字由 3.83:1 變 6.44:1）；元素之外（例如掛在 `<body>` 下的 portal）維持頁面的 hover                                                                                         | 支援自訂屬性 style query 的瀏覽器（已在 Chromium 與 WebKit 實測）；不支援時與 0.24.0 相同，用 `:root` 的 hover |
| 2   | **寫在 `<body>` 上的 `--color-primary-hover` 覆寫改為勝出**；0.24.0 在預設主題 light 下會被元件庫的提亮蓋掉。寫在子樹（例如 `#root`）上的覆寫只影響該子樹                                                                                                                                                                                                 | 在 `<body>` 上覆寫 hover 的專案                                                                                |
| 3   | **`createTheme()` 主題的 hover 文字對比**（#17）：某個模式的前景對加深後的 hover 不到 4.5:1 時（多半是亮色品牌、dark 模式的黑字），該模式改為提亮；`#2563eb` dark 由 4.04 變 6.62、`#4263EB` dark 由 4.41 變 7.17。4096 個三位色碼裡 1095 個受影響，其餘輸出與之前逐字相同                                                                                | `createTheme()`、`arkite.theme.json`、`arkite-ui theme apply`                                                  |
| 4   | **`ThemeTokens` 新增選用 key `primary-hover-mix`**（`--primary-hover-mix`，HSL 三個值，未設定等於黑＝加深）。只有 `createTheme()` 會在需要時輸出（兩個模式都帶）；五個 preset 不帶。樣式表在 `:root` 把它解析成新的公開 CSS 變數 `--color-primary-hover-mix`（不是主題 token）                                                                            | 型別；`api-report.txt` 多一個選用 key                                                                          |
| 5   | **`secondary`、`outline`、`ghost` 按鈕的 hover 看得出來**（#13）：hover 底色改為新 token `--color-secondary-hover`（`secondary` 往前景色混 10%：light 變深、dark 變亮），取代幾乎看不出的 `bg-secondary/80`；`outline`／`ghost` 的 hover 也由 `bg-secondary` 改為它                                                                                       | `Button`、`CopyButton`                                                                                         |
| 6   | **`variant="gradient"` 棄用**（#9）：外觀與行為等同 `primary`（主題的主色、hover、對比保證），不再是寫死的紫色漸層；開發模式在主控台警告一次；1.0 移除                                                                                                                                                                                                    | `Button`、`CopyButton` 的 `variant="gradient"`                                                                 |
| 7   | **`applyTheme(theme, el)`／`applyDarkTheme(theme, el)` 套在 `<body>` 內的元素時，連同子樹的主色一起換**：除了主題 token，另在 `el` 的 inline style 寫入 `--color-primary`、`--color-primary-foreground`、`--color-primary-hover-mix` 三個字面色，子樹內主要按鈕的填色、前景與 hover 方向都跟該主題走。0.24.0 只寫原始 token，子樹的主要按鈕仍是頁面的主色 | 在 `<body>` 內的子容器上呼叫 `applyTheme(theme, el)` 的專案；套在 `<html>`（預設）或 `<body>` 時行為不變       |

沒有改的：`gradient-primary`、`gradient-accent`、`gradient-mesh` 三個 utility（不跟主題、不保證文字對比的品牌裝飾，未標棄用）；`destructive` 與 `link` variant；選單、清單、`Combobox` 選項等其他元件的 `hover:bg-secondary` 高亮；五個 preset 與 `:root`／`html` 層級品牌色的主要按鈕 hover。唯一的例外是主色恰為內建墨色、只是寫法不同的主題（例如 `:root { --primary: 24deg 10% 13%; }`，或其他與 `hsl(24 10% 13%)` 等值的寫法）：0.24.0 只認 `24 10% 13%` 這個字面，其他寫法的 hover 是加深；0.25.0 依實際畫出的顏色判斷，改為與預設主題相同的提亮。兩個方向的白字都過 AA（提亮 11.10:1），但 hover 的顏色看得出不同。

#### 需要你處理或確認的情況

- **已提交的 `arkite-theme.css` 要重跑 `npx arkite-ui theme apply`** 才拿得到第 3 項的修正。不重跑時維持舊行為（往黑加深），不會更糟。用 `applyTheme(createTheme(…))` 在執行期套用的專案不需要做任何事。
- **自建 preset 不需要改**：`primary-hover-mix` 是選用的，沒有這個 key 的主題照舊加深。`applyTheme()`／`applyDarkTheme()` 遇到沒有這個 key 的主題時會移除前一個主題留下的 `--primary-hover-mix`。
- **子樹品牌色要設在外層元素，不要設在按鈕本身**（第 1 項的限制）：hover 的方向取自父元素，`<Button style={{ '--color-primary': '#2563eb' }}>` 這種寫法在預設主題 light 下 hover 會是品牌色提亮。把品牌色設在包住按鈕的元素上。只在子樹設 `--primary` 不會換色（`--color-primary` 在 `:root` 解析）；要用 HSL 三個值時寫 `--primary: …; --color-primary: hsl(var(--primary));`。
- **子樹品牌色要不同的 hover 方向時設 `--color-primary-hover-mix`（不是 `--primary-hover-mix`）**：hover 的方向和填色、前景一樣在 `:root` 解析成 `--color-primary-hover-mix`（`hsl(var(--primary-hover-mix, 0 0% 0%))`）再繼承，所以 `--primary-hover-mix` 設在子樹上沒有作用，巢狀 `.dark`（例如 light 頁面裡的深色側欄）也不會改變 hover 方向。若頁面主題的某個模式是提亮（`primary-hover-mix: 0 0% 100%`），子樹會沿用；子樹品牌色用白字時，在子樹上一併設 `--color-primary-hover-mix: black`（任一 CSS 顏色）：

  ```css
  .tenant {
    --color-primary: #7c3aed;
    --color-primary-hover-mix: black;
  }
  ```

- **子樹整套換主題用 `applyTheme(theme, el)`／`applyDarkTheme(theme, el)`，不必自己寫 CSS**（第 7 項）：套在 `<body>` 內的元素（`#root`、租戶區塊等）時，它們會在 `el` 的 inline style 寫入 `--color-primary: hsl(<primary>)`、`--color-primary-foreground: hsl(<primary-foreground>)`、`--color-primary-hover-mix: hsl(<primary-hover-mix>)`（主題沒有 `primary-hover-mix` 時為 `hsl(0 0% 0%)`）。寫的是字面色，所以頁面的主題、主題檔的 `.dark` 規則、`el` 自己帶的 `dark` class 與樣式表的先後順序都改變不了子樹的 hover；墨色主題照常提亮。對同一個 `el` 再套另一個主題會覆蓋這三個值；要拿掉子樹主題，移除這三個 inline 屬性（或整個 `style` 屬性）。只換這三個值：其他 token（`ring`、`input`、`link`、背景、邊框、`secondary` 等）仍沿用頁面，`el` 內的連結與導覽的目前項目（`text-link`）仍是頁面的連結色；掛在 `<body>` 下的 portal（Modal、Popover、Toast 等）不在 `el` 的子樹內，維持頁面的主色與 hover。套在 `<html>` 或 `<body>` 本身時只寫主題 token、不寫這三個值，與 0.24.0 相同：整頁主題套在 `<html>`，子樹主題套在 `<body>` 內的元素。

  不用 JavaScript（伺服器端輸出的 CSS）時，在子樹的規則裡直接寫這三個字面色，不要寫 `hsl(var(--primary))`：

  ```css
  /* violet preset 的 light 模式 */
  .tenant {
    --color-primary: hsl(250 100% 65%);
    --color-primary-foreground: hsl(0 0% 100%);
    --color-primary-hover-mix: hsl(0 0% 0%);
  }
  ```

- **在 `<body>` 上覆寫 hover 的專案**（第 2 項）：覆寫現在會生效；若你原本依賴它「在預設主題 light 下不生效」，請改寫在需要的範圍。
- **次要按鈕外觀改變**（第 5 項）：想還原舊的 hover，用 `className` 覆寫，例如 `secondary` 傳 `className="hover:bg-secondary/80"`，`outline`／`ghost` 傳 `className="hover:bg-secondary"`。要整站調整則在 `:root` 覆寫 `--color-secondary-hover`。
- **`variant="gradient"`**（第 6 項）：1.0 之前改成省略 `variant` 或 `variant="primary"`，行為與現在相同、不會再警告。需要舊的紫色漸層外觀時改寫 `className="gradient-primary text-white"`，並自行確認文字對比（較亮的一端白字只有 3.66:1）。
- **快照測試** 若記錄了 `Button`／`CopyButton` 的 class 字串，升版後需要更新。

### 對比與 focus（#10、#11、#15、#16）

沒有移除或改名任何 export、prop、型別，程式碼不需要修改就能編譯與執行；改變的是表單控制項的邊線、focus 外框、選單高亮、連結文字色，以及 `createTheme()` 的輸出。

| #   | 改變                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 影響範圍                                                      |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| a   | **`input` token 變深（dark 變亮）**（#11）：五個 preset 的 `--input` 改為對 `background` 與 `card` ≥ 3:1（例：預設 light `35 10% 80%` → `35 10% 53%`、violet light `220 13% 91%` → `220 13% 57%`）。邊線用 `input` 的元件一起變深：`Input`、`Textarea`、`Select`、`SearchInput`、`NumberInput`、`PinInput`、`TagInput`、`Combobox` trigger、`SheetSelect`、`DatePicker`、`DateRangePicker`、`ColorPicker`、`FilterBar`、`Pagination` 每頁筆數、未勾選的 `Checkbox`／`CheckboxCard`／`Radio`、`DataTable` 與 `Tree` 的勾選框、`TenantSwitcher` 搜尋框、關閉的 `Switch` 軌道，以及 `Button`／`CopyButton` 的 `outline`、`ViewToggle`、`SegmentedControl` 的外框                                                                                                                                                                      | 全部主題；`createTheme()` 主題（隨 violet）                   |
| b   | **其餘可聚焦元素改用元件庫 focus 外框**（#15）：約 50 處原本是瀏覽器預設外框的元素（`Breadcrumb` 連結、`Toast`／`AnimatedToast` 的按鈕、`DataTable` 的排序／篩選鈕、欄位選單、可點擊列、`Tree` 列、`ViewToggle` 選項、`TenantSwitcher`、月曆的月份鈕、日期選擇器的「今天」與圖示鈕、`ImageUpload`、`FileUpload` 的移除鈕、`VirtualList` 與 `Table` 的捲動區等）改為 2px `ring` 色外框；滑鼠點擊按鈕類不再留框。全寬列（`DataTable` 可點擊列、`TenantSwitcher` 選項、`CollapsibleSection` 標題）的外框畫在元素內側。`ImageUpload` 的圖片按鈕以鍵盤聚焦時會顯示遮罩、外框為白色；`Toast` 關閉鈕與 `DataTable` 未啟用的篩選鈕在鍵盤聚焦時改為不透明。**選單高亮多一個外框**（#10）：`DropdownMenu` 被高亮的項目、`Combobox` 作用中的選項、`CommandPalette` 選中的項目，在原本的底色之外加上 `ring` 色緊貼外框，鍵盤與滑鼠移入都會出現 | 全部                                                          |
| c   | **`createTheme()` 的輸出改變**：`input` 隨 violet 變深；主色對八種底色（`background`、`card`、`muted`、`secondary`、四種 `*-soft`）任一不到 3:1 時，`ring` 改為同色相、同飽和度、明度最少移動的達標色（例：`#10b981` light `160 84% 39%` → `160 84% 34%`），否則仍等於 `primary`；任一模式的主色當文字不到 4.5:1 時，兩個模式都多一個 `link`（不需要調整的模式等於其主色，見 d）。其他 key 與 0.24 逐字相同                                                                                                                                                                                                                                                                                                                                                                                                                        | `createTheme()`、`arkite.theme.json`、`arkite-ui theme apply` |
| d   | **新增選用 token `link`**（#16）：主色當文字用的顏色，`--color-link: hsl(var(--link, var(--primary)))`、Tailwind `text-link`。violet dark（`250 100% 76%`）、ocean light（`210 100% 43%`）、forest light（`152 60% 31%`）是調整過的值；這三個 preset 的另一個模式也寫 `link`，值等於該模式的主色。`createTheme()` 在任一模式需要時兩個模式都輸出（理由：`theme apply` 產物的 `:root` 與 `.dark` 落在同一個 `<html>`，只寫在 `:root` 的 `--link` 會在 dark 模式生效）；default、neutral 不設，`text-link` 等於主色。`link` variant 的按鈕、日期選擇器的「今天」、今天的日期數字、`SidebarItem`／`NavbarItem` 作用中、`Steps` 目前步驟改用 `text-link`。按鈕的主色與文字色不變；圖示、標記、邊框仍是 `primary`                                                                                                                       | 用這三個 preset 或 `createTheme()` 的專案                     |
| e   | **`violet.css` 不再等於 0.23**：`--input` 變深、`.dark` 多一行 `--link: 250 100% 76%`（`:root` 也多一行 `--link: 250 100% 65%`，等於 light 主色，畫出的顏色不變）；其餘 token 仍等於 0.23                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 用 `violet.css` 還原舊外觀的專案                              |
| f   | **`ThemeTokens` 新增選用 key `link`**；`applyTheme()`／`applyDarkTheme()` 遇到沒有 `link` 的主題時，會移除前一個主題留在元素上的 `--link`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 型別；`api-report.txt` 多一個選用 key                         |

#### 需要你處理或確認的情況

- **已提交的 `arkite-theme.css` 要重跑 `npx arkite-ui theme apply`** 才拿得到 c 的修正（`input`、`ring`、`link`）。不重跑時維持 0.24 的值，不會更糟：沒有 `--link` 時 `text-link` 退回主色。用 `applyTheme(createTheme(…))` 在執行期套用的專案不需要做任何事。
- **自己用 `text-primary` 畫連結或「目前位置」文字的元件**：建議改為 `text-link`，主色偏淡的主題才會達到 4.5:1。圖示、邊框、標記不需要改。
- **自建 `ThemeTokens` 物件**：`link` 是選用的，不寫就等於主色。若你的主色當文字不到 4.5:1，可以加上 `link`；要用 `themeToCSS()` 輸出 CSS 時，兩個模式都要寫（不需要調整的模式寫它的主色），否則 `:root` 的 `--link` 會在 dark 模式生效。只在 `:root` 覆寫 `--primary` 的專案同理，可另設 `--link`。
- **控制項邊線變深**（a）：這是無障礙修正（WCAG 2.2 SC 1.4.11），建議保留。若要局部調整，在 `:root` 覆寫 `--input`，請維持對頁面與卡片 ≥ 3:1。
- **選單的高亮外框**（b）：是鍵盤所在位置的訊號，沒有開關。
- **`DataTable` 有固定欄（`Column.pinned`）時**，可點擊列的外框靠固定欄的那一邊會被固定欄的底色蓋住（已知限制）。
- **快照測試** 若記錄了上述元件的 class 字串（focus 外框、`text-link`），升版後需要更新。

---

## v0.23.x → v0.24.0

這個版本有兩組視覺上的改變：新的預設主題（松煙），以及「互動訊號」——focus 外框、主要按鈕 hover、目前位置、連結與選中的外觀。兩者都不需要改程式碼。

### 預設主題改版（視覺上的 breaking change）

只 `@import '@arkite-ui/core/styles.css'`、沒有做任何主題設定的專案，升版後外觀會改變：主色由紫色改為暖墨色、中性色由冷灰改為暖灰、圓角由 8px 改為 2px、卡片不再帶陰影。API、props、型別都沒有移除或改名，程式碼不需要修改就能編譯與執行。

0.x 版本的 caret 範圍不跨 minor（例如 `^0.23.1` 不會解析到之後的 minor），要主動改版本範圍才會拿到這次變更。

#### 改了什麼

| 項目                      | 之前                                            | 現在                                                                                                                                 |
| ------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 主色 `--primary`          | light `250 100% 65%`、dark `250 100% 67%`（紫） | light `24 10% 13%`（暖墨）、dark `40 15% 94%`（暖白）                                                                                |
| 中性色                    | 冷灰（色相 220）                                | 暖灰（色相 24–40）。涵蓋 `secondary`、`muted`、`border`、`input`、`foreground`、`card-foreground`，以及 dark 的 `background`、`card` |
| `--ring`（focus 外框）    | 等於 `--primary`                                | light `30 70% 40%`、dark `32 75% 55%`（赭色）。**不再等於 `--primary`**                                                              |
| `--radius`                | `0.5rem`（8px）                                 | `0.125rem`（2px）                                                                                                                    |
| `Card` 的 `shadow` 預設值 | `'sm'`                                          | `'none'`。`bordered` 仍預設 `true`，卡片以 1px 邊線分層                                                                              |
| `--accent`                | light `168 80% 45%`、dark `168 80% 50%`（青綠） | light `40 12% 93%`、dark `24 7% 17%`（與 `secondary` 相同的暖灰）                                                                    |
| `--chart-1`               | light `250 100% 65%`、dark `250 100% 70%`（紫） | light `30 70% 42%`、dark `28 65% 48%`（赭色）                                                                                        |
| `--chart-3`               | light `38 92% 50%`、dark `38 92% 55%`（琥珀）   | light `70 45% 38%`、dark `70 45% 55%`（橄欖）                                                                                        |

沒有改的：四組狀態色（`success`／`warning`／`destructive`／`info` 的 solid、soft、border）、`status-*`、`chart-2`／`chart-4`／`chart-5`、字體、全部 `--shadow-*` token 的值。浮層（`Popover`、`DropdownMenu`、`Modal`、`Drawer`、`Toast`、`Tooltip`、`CommandPalette`）的陰影，以及你自己寫的 `shadow-sm` 等 class，都跟之前一樣。

另外兩項跟圓角有關、不論用哪個主題都會生效：

- **`rounded-md`／`rounded-sm` 的公式加了下限。** 之前是 `--radius − 2px`、`--radius − 4px`；現在兩者都不會低於 `min(--radius, 2px)`。`--radius` ≥ 6px 時結果完全相同。`--radius` 小於 6px 的自訂主題，`rounded-sm`（以及 `--radius` 小於 4px 時的 `rounded-md`）會比之前大，最多 2px——之前在這個區間算出來是 0 或負值。
- **元件內的裸 `rounded` 改成 `rounded-sm`**（`Checkbox`、`CheckboxCard`、`Kbd`、`InlineCode`、`Skeleton`、`Stat` 的載入狀態、`CommandPalette` 的按鍵提示、`DatePicker`／`DateRangePicker` 的月份切換鈕）。裸 `rounded` 是 Tailwind 寫死的 4px，不跟主題走。`--radius` 為 8px 時仍是 4px；`neutral` preset（6px）下這些元素由 4px 變為 2px。

#### 切回之前的外觀

在 `styles.css` **之後**多 import 一行：

```css
@import '@arkite-ui/core/styles.css';
@import '@arkite-ui/core/themes/violet.css';
```

這會在 light 與 dark 還原全部主題 token（顏色與 8px 圓角）以及 `--chart-1`、`--chart-3`，不需要任何 JavaScript。（v0.25.0 起 `--input` 與 dark 的 `--link` 依無障礙調整，不再等於 0.23，見 v0.25.0 的「對比與 focus」。）

**但書：它不會還原互動訊號。** focus 外框、連結底線、目前位置與選取列的標記是元件的行為，不是主題 token；加了 `violet.css` 之後仍是新的外觀（顏色換成 violet 的主色）。所以「加一行切回」得到的是 v0.23 的顏色與圓角，不是逐元素等於 v0.23。見下方「互動訊號」。

- **順序不能反。** 兩個檔案用同樣權重的選擇器設定同一批變數，後面的才會生效；放在 `styles.css` 之前等於沒有 import，也不會報錯。
- **卡片陰影不會還原。** 那是 `Card` 的預設 prop，不是 CSS 變數，主題檔碰不到。需要陰影的卡片要逐處傳 `shadow="sm"`：

  ```tsx
  <Card shadow="sm">…</Card>
  ```

  原本就明確傳了 `shadow` 的卡片不受影響。

- **`violet.css` 的 `.dark` 區塊也設了 `--radius: 0.5rem`。** 如果你另外覆寫 `--radius`，請寫在 `violet.css` 之後的 `:root`；`dark` class 掛在 `<html>` 時，這個覆寫在 light 與 dark 都會生效。`.dark` 的這一行不會改變 `rounded-lg`／`rounded-md`／`rounded-sm`（三者都在 `:root` 解析）；它只影響一種情況：把 `dark` class 掛在 `<html>` 以下的元素，而且你自己的 CSS 在那個區域裡直接寫 `var(--radius)`——那裡會讀到 `0.5rem`，而不是你在 `:root` 的覆寫值。有這種寫法時，`.dark` 也要一併覆寫。

執行期的 `applyTheme(themePresets.violet)` 也能換回紫色，但不完整：它只寫入 light 的主題 token（dark 要另外呼叫 `applyDarkTheme`），而且 **不會還原 `--chart-1`、`--chart-3`**——圖表色不在 `ThemeTokens` 裡。要完整還原請用上面的 CSS 檔。

#### 已經有品牌主題的專案

`createTheme()`、`arkite.theme.json`、`npx arkite-ui theme apply` 的輸出**沒有改變**：同樣的輸入會得到與 v0.23.1 逐字相同的結果。`createTheme()` 的中性色、`radius` 預設值（`0.5rem`）、`ring`＝`primary` 都維持以 violet preset 為底，不跟著新預設走。已提交的 `arkite-theme.css` 不需要重新產生。

所以這類專案的主題 token（顏色、圓角）不受影響，但下面三項不屬於主題 token，仍然會變：

| 接法                                      | 主題 token | `chart-1`／`chart-3` | 未傳 `shadow` 的 `Card` |
| ----------------------------------------- | ---------- | -------------------- | ----------------------- |
| 只 import `styles.css`                    | 變         | 變                   | 無陰影                  |
| 再加 `themes/violet.css`                  | 還原       | 還原                 | 無陰影                  |
| 疊一份 `theme apply` 產生的 CSS           | 不變       | 變                   | 無陰影                  |
| 執行期 `applyTheme(createTheme(...))`     | 不變       | 變                   | 無陰影                  |
| 自帶整份 `@theme`、不 import `styles.css` | 不變       | 不變                 | 無陰影                  |

要讓圖表色維持原樣，在自己的 CSS 覆寫 `--chart-1`、`--chart-3`（值見上表「之前」欄），或 import `violet.css` 後再疊自己的主題檔。

#### 升版後建議檢查

- **用主色當「作用中」訊號的地方。** 主色現在接近文字色，`text-primary`、`bg-primary/10` 這類寫法不再醒目。元件庫內建的目前位置與選中狀態已補上不靠顏色的訊號（見下方「互動訊號」）；你自己用顏色表示作用中的地方，請在自己的頁面目視確認可辨識，必要時加上標記、底線或外框。
- **自己寫的 `ring-primary`。** 預設主題的 focus 外框是 `ring`（赭色），不是 `primary`。自訂元件的 focus 請改用下方「互動訊號」的 `outline` 寫法。
- **在子元素上覆寫 `--radius`。** `rounded-lg`、`rounded-md`、`rounded-sm` 的值都是在 `:root` 算好再往下繼承的，所以在子元素上覆寫 `--radius`，那個區域裡這三個 class 的圓角都不會變；只有你自己直接寫 `var(--radius)` 的地方會讀到新值。要換圓角請把 `--radius` 設在 `:root`（也就是 `<html>`）。這個行為之前就是如此，只是 2px 的預設值讓它比較容易被注意到。
- **`arkite-ui init` 產生的檔案。** 新版 `init` 不再把紫色主題寫進 `src/lib/theme.ts`。既有專案裡先前產生的 `theme.ts` 不會被改動；如果它呼叫了 `createTheme({ primary: '#635bff', … })` 並在啟動時套用，你的專案會維持紫色主色（中性色與圓角也維持原樣），直到你移除那段呼叫。

### 互動訊號（focus、hover、目前位置、連結、選中）

主色變成墨色後，「這是選中的」「這是可以點的」不能再只靠紫色表示，所以這一版讓這些訊號都有形狀（外框、標記、底線），並把 focus 外框改成不透明的 2px。API、props、型別、token 的值都沒有改；以下改變**不隨主題切換**，在每個 preset、每個 `createTheme()` 主題、加了 `violet.css` 之後都會出現（顏色是各主題自己的 `ring`／`primary`）。

#### 改了什麼

| #   | 改變                                                                                                                                                                                                                                                                                                                                                               | 影響範圍                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 1   | focus 外框由 1px、30–40% 透明的 `box-shadow`，改為 2px、實線、不透明、`ring` 色的 `outline`。按鈕類外推 2px；輸入類與排在窄容器裡的項目緊貼（offset 0）。Windows 高對比模式下也看得到                                                                                                                                                                              | 全部用元件庫外框的元件                                                                                     |
| 2   | 用滑鼠點擊按鈕類元件（浮層與 `Alert` 的關閉鈕、日期格、分頁、勾選框等）後不再留下外框；只有鍵盤聚焦（`:focus-visible`）才畫。文字輸入與原生 `<select>` 被點擊時仍會出框                                                                                                                                                                                            | 原本用 `focus:` 的 13 處                                                                                   |
| 3   | 錯誤狀態的輸入框，focus 外框由紅色改為 `ring` 色；**聚焦時邊線維持紅色**（之前聚焦時邊線會變成主色）                                                                                                                                                                                                                                                               | `Input`、`Textarea`、`Select`、`NumberInput`、`SheetSelect`、`DatePicker`、`DateRangePicker` 等輸入類      |
| 4   | `SearchInput`、`DatePicker` 的清除鈕開始有 focus 外框（之前沒有任何指示）                                                                                                                                                                                                                                                                                          | 這兩個元件                                                                                                 |
| 5   | 作用中的 `SidebarItem`、`AdminLayout` 收合導覽列的群組在行首多一條 2px `primary` 色標記；`SidebarItem` 在 `active` 時輸出 `aria-current="page"`                                                                                                                                                                                                                    | `Sidebar`、`AdminLayout`                                                                                   |
| 6   | 作用中的 `NavbarLink`／`NavbarItem` 在 Navbar 底緣多一條 2px 標記（tab 式）；`NavbarContent` 與其中的項目撐滿 Navbar 高度，**連結的點擊範圍變成整個 Navbar 高**，文字位置不變；原生 `<a>` 的 `NavbarLink` 輸出 `aria-current="page"`                                                                                                                               | `Navbar`                                                                                                   |
| 7   | `NavbarLink` 的內容多包一層 `<span>`；`renderLink` 收到的 `children` 變成這個 `<span>`                                                                                                                                                                                                                                                                             | `Navbar`，特別是 `renderLink`                                                                              |
| 8   | Navbar 連結的 focus 外框由瀏覽器預設外框改為畫在內層 `<span>` 上的 `ring` 色緊貼外框：點擊範圍是整個 Navbar 高，外框只框住文字，左右留 4px、上下留 2px 間距，不貼字；連結寬度與文字位置不變                                                                                                                                                                        | `Navbar`                                                                                                   |
| 9   | `Tree` 的選取列在行首多一條 2px 標記，顏色是 `accent-foreground`                                                                                                                                                                                                                                                                                                   | `Tree`                                                                                                     |
| 10  | `link` 外觀的文字鈕常態就有底線，hover 時底線加粗到 2px                                                                                                                                                                                                                                                                                                            | `Button variant="link"`、`CopyButton variant="link"`、日期選擇器的「今天」                                 |
| 11  | `CopyButton variant="link"` 不再有按鈕的盒子：高度由按鈕高（sm 32、md 40、lg 48、icon 40px）變為文字高（16、20、24、16px），內距與圓角歸 0，與 `Button variant="link"` 相同                                                                                                                                                                                        | `CopyButton variant="link"`                                                                                |
| 12  | `DatePicker`、`DateRangePicker` 的「今天」由 `bg-muted` 底色改為 1px `primary` 色外框，日期文字改為 `text-primary`、`font-medium`（與 `Calendar` 相同）；三者的今天輸出 `aria-current="date"`                                                                                                                                                                      | 日期元件                                                                                                   |
| 13  | `DateRangePicker` 正在編輯的欄位由 1px 淡框改為 2px 不透明外框；`calendar` variant 的 trigger 在月曆開啟時畫同一個框（滑鼠點擊開啟時也會出現）                                                                                                                                                                                                                     | `DateRangePicker`                                                                                          |
| 14  | `ColorPicker` 已選的色票由 `ring` 色的 `box-shadow` 改為 2px `primary` 色的 `outline`；色票 hover 的框改為 `primary` 色                                                                                                                                                                                                                                            | `ColorPicker`                                                                                              |
| 15  | `Alert` 關閉鈕被鍵盤聚焦時 `opacity` 由 0.7 變 1（X 圖示同時變深），讓外框不是半透明                                                                                                                                                                                                                                                                               | `Alert` 的 `dismissible`                                                                                   |
| 16  | `Button`、`CopyButton`、`TabsTrigger` 的轉場由 `transition-all` 改為 `transition`                                                                                                                                                                                                                                                                                  | 在這些元件上以 `className` 轉場寬、高、內距的 consumer                                                     |
| 17  | 主要按鈕的 hover：**只有預設主題 light** 由加深改為提亮（亮度比 1.07 → 1.37）；只在實際畫出的主色恰好是預設墨色時才提亮；其他主題、預設主題 dark、設在 `:root`／`html` 層級的品牌色（不論設在 `--primary`、`createTheme()` 或直接設 `--color-primary`）都與之前逐字相同。把 `--color-primary` 設在 `<body>` 裡的元素（例如 `#root`）上不支援，見下方「品牌色」一項 | 預設主題 light，且瀏覽器支援自訂屬性的 style query（已在 Chromium 與 WebKit 實測）；不支援的瀏覽器維持加深 |
| 18  | `TagInput` 的 focus 外框：游標在文字輸入時框住整個欄位；鍵盤聚焦到標籤的移除鈕時只框移除鈕，欄位外框不出現（一個焦點只有一個框）                                                                                                                                                                                                                                   | `TagInput`                                                                                                 |

沒有改的：所有 token 的值；`createTheme()`、`themeFileToCSS()`、`arkite-ui theme apply` 的輸出；`themes/violet.css`；`Tabs`、`SegmentedControl`、`ViewToggle`、`Pagination`、`Steps`、`Calendar` 選取日、勾選類控制項、`DataTable` 選取列的選中外觀。

內建 preset（`default`、`violet`、`neutral`、`ocean`、`forest`，light 與 dark）的 focus 外框對 `background`、`card`、`muted`、`secondary` 都達 3:1，由真瀏覽器的常駐測試保護。選單項目的鍵盤高亮（`DropdownMenu`、`Combobox`、`CommandPalette`）與約 40 個沿用瀏覽器預設外框的元素不在這個範圍內。

#### `violet.css` 不會還原這些改變

上面的改變都是元件層的行為，`violet.css` 只換 token。加了它之後，focus 外框、連結底線、目前位置與選取列的標記仍在，只是顏色變成 violet 的 `ring`／`primary`。這些是無障礙修正，沒有提供關閉的開關。

#### 需要你處理或確認的情況

- **元件被自己的 `overflow: hidden` 窄容器包住。** 外推的外框需要 4px 空間（2px 間距＋2px 線寬），可能被裁掉。給容器 2px 以上的內距，或在該元件的 `className` 傳 `focus-visible:outline-offset-0`。
- **自己照抄的舊寫法不會自動更新。** 自訂元件裡的 `focus-visible:ring-1 ring-ring/40`、`outline-none` 請改成：

  ```tsx
  className = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
  ```

  輸入類用 `focus-visible:outline-offset-0`。元素若有 `transition-colors`，再加一個沒有前綴的 `outline-ring`，外框才不會淡入；不要在它上面用 `transition-all`。

- **在元件上傳了 `focus-visible:ring-*`。** 會與新的 `outline` 同時出現，移除自己的 `ring` 即可。
- **`transition-all` 改為 `transition`（第 16 項）。** `transition` 只轉場顏色、`opacity`、`box-shadow`、`transform`、`filter` 等；你以 `className` 加在 `Button`、`CopyButton`、`TabsTrigger` 上的寬、高、內距、`margin` 轉場不再有動畫。需要時自己加 `transition-[width]` 之類的 class。
- **覆寫 `--color-primary-hover`。** 仍然有效，在每個主題（含預設主題 light）都勝出，但要寫在 `:root`、不分層、放在 `styles.css` 之後。**寫在 `<body>` 上的覆寫，在預設主題 light 下會被元件庫的提亮蓋掉**；寫在 `<body>` 更下層的元素則仍然勝出。**限制**：只在主色是預設墨色時，覆寫值若算出來就是元件庫預設的加深色（`color-mix(in oklab, var(--color-primary) 88%, black)` 或任何算出同一顏色的值），會與預設值無從區分，不會被偵測為覆寫（仍是提亮）；請改寫成其他值，例如具體顏色或不同比例。（0.25.0 起寫在 `<body>` 上的覆寫也會勝出；見 v0.24.x → v0.25.0。）
- **品牌色要設在 `:root`／`html` 層級。** 建議設在 `--primary`（HSL 三個值，例如 `--primary: 221 83% 53%`）或用 `createTheme()` 產生。直接覆寫 Tailwind 的 `--color-primary` 也可以，但只限 `@theme { --color-primary: … }`、`:root`（或 `html`）規則、`@layer base` 裡的 `:root`，或放在 `styles.css` 之前的這幾種寫法；主要按鈕的 hover 和其他主題一樣加深。**把 `--color-primary` 設在 `<body>` 裡的元素上（例如 `#root`、某個區塊）不支援**：填色會變，hover 不會依它重新計算。預設主題 light 下，這些位置的 hover 會被提亮；寫在 `<body>` 的直接子元素（例如 `#root`）上時，提亮的是品牌色本身，`#2563eb` 的白字只剩 3.83:1。之前的版本在這些位置顯示的是預設墨色的加深 hover。寫在 `<body>` 本身時，hover 仍是預設墨色的加深，與之前相同。（0.25.0 起 `<body>` 裡的元素上的品牌色有自己的 hover；見 v0.24.x → v0.25.0。）
- **`createTheme()` 主題的 focus 對比取決於品牌色。** 品牌主題的 `ring` 等於 `primary`，外框結構相同，但對比就是品牌色對底色的對比；偏亮的品牌色不到 3:1（例如 `#10b981` 對白底 2.59:1）。需要時另外設一個較深的 `--ring`。`createTheme()` 的輸出本身沒有改。
- **`renderLink` 的 `aria-current` 依版面不同。** 元件庫只能替自己渲染的元素加 `aria-current`。`AdminLayout` 收合導覽列（rail）與 `NavbarLink` 的 `renderLink`：`active` 為 true 時請在你的連結上設 `aria-current="page"`。`AdminLayout` classic 版面的 `renderLink`：**不要**再設，內層 `SidebarItem` 的按鈕已經有。（0.25.0 起改為：`AdminLayout` 的 classic 與 rail 都會在 `renderLink` 回傳的元素上自動加 `aria-current="page"`，classic 不再有內層按鈕；見 v0.24.x → v0.25.0。）
- **`NavbarLink` 的 `renderLink` 收到的 `children` 是 `<span>`（第 7 項）。** 直接渲染它即可；若你的 `renderLink` 把 `children` 當字串用（當 `title`、做字串處理），要改成自己另外傳文字。測試裡用 `getByText` 取 Navbar 連結會取到 span，請改用 `getByRole('link')`。
- **`NavbarContent`／`NavbarItem` 放在直向 flex 容器裡**（例如自製的行動版選單）：兩者在交叉軸上撐滿，會變成撐滿寬度，原本父層 `items-center` 的置中不再生效。需要時傳 `className="self-center"`。
- **把 `NavbarLink`／`NavbarItem` 放在自己的容器、不在 `NavbarContent` 裡**：標記會畫在項目本身的底部，不貼 Navbar 底緣，點擊範圍也不會撐高。
- **快照測試** 若記錄了 class 字串或 `aria-current`，升版後需要更新。

#### 已知限制（不在這一版處理）

- **部分 preset 的連結文字對比不到 4.5:1**：violet dark、ocean light、forest light 的 `primary` 當文字色在 `background`／`card` 上是 3.57 到 4.49。這是 preset 本來的顏色，之前也一樣。追蹤：[#16](https://github.com/foson-co/arkite-ui/issues/16)。
- **`createTheme()` 主題的主要按鈕 hover 文字對比可能不到 4.5:1**：深色前景配加深的 hover，例如 `#2563eb` dark 4.04:1、`#4263EB` dark 4.41:1。之前也一樣，這一版沒有改其他主題的 hover。追蹤：[#17](https://github.com/foson-co/arkite-ui/issues/17)。（0.25.0 已修正，需重跑 `theme apply`；見 v0.24.x → v0.25.0。）
- `neutral` light 的主要按鈕 hover 仍偏弱（亮度比 1.14）；`Tree` 選取列被 hover 時，`neutral` dark 的標記對 hover 底色是 2.95:1。

---

## v0.6.x → v0.7.0

### Prop 命名統一（漸進式，非破壞性）

v0.7.0 統一了 prop 命名慣例（完整審查見 `docs/API_CONSISTENCY.md`）。**所有舊名稱仍可用**，但會在 dev mode 印出 deprecation 警告，並於 **v1.0 移除** —— 請在升級 v1.0 前完成以下取代：

| 元件                                                | 舊                | 新                                              |
| --------------------------------------------------- | ----------------- | ----------------------------------------------- |
| `Alert` / `Progress` / `CircularProgress` / `Toast` | `variant="error"` | `variant="destructive"`                         |
| `Alert`                                             | `onDismiss`       | `onClose`                                       |
| `Tabs`                                              | `onValueChange`   | `onChange`                                      |
| `LoadingOverlay`                                    | `visible`         | `open`                                          |
| `CommandDialog`                                     | `onOpenChange`    | `onClose`                                       |
| `CircularProgress`                                  | `size`（number）  | `diameter`                                      |
| `FormField` / `FormMessage`                         | `error`（string） | `errorMessage`                                  |
| `ImageUpload`                                       | `error`（string） | `errorMessage`（`error` 改為 boolean 狀態旗標） |
| `Toggle`（元件名）                                  | `Toggle`          | `Switch`                                        |

機械式取代範例（各專案可直接跑）：

```bash
# Alert variant（最大宗）
grep -rl 'variant="error"' src | xargs sed -i '' 's/<Alert variant="error"/<Alert variant="destructive"/g'
```

`toast.error(...)` 便捷方法**保留不變**（內部改為產生 destructive variant，外觀不變）。

### 新增（無需遷移）

- `errorMessage?: string`：Checkbox、Radio/RadioGroup、Combobox、DatePicker、DateRangePicker、ColorPicker、TagInput、Switch —— 對齊 Input 家族的 `error` + `errorMessage` 慣例
- `Tree.defaultCheckedKeys`（非受控勾選狀態）
- `ConfirmDialog` / `CommandDialog` 支援 `className`

---

## v0.3.x → v0.4.0

### 1. Motion 元件 import 路徑變更

動畫元件已移至獨立的 `motion` entry point，需要額外安裝 `framer-motion`。

**Before (v0.3.x):**

```tsx
import { AnimatedModal, AnimatedDrawer } from '@arkite-ui/core'
```

**After (v0.4.0+):**

```tsx
import {
  AnimatedModal,
  AnimatedDrawer,
  AnimatedToastContainer,
  useAnimatedToast,
} from '@arkite-ui/core/motion'
```

原因：將 framer-motion 設為 optional peer dependency，讓不需要動畫的專案不需要安裝此套件，減少 bundle size。

---

### 2. 新增 Peer Dependencies

v0.4.0 新增以下 optional peer dependencies，請依照使用的元件安裝：

| 元件                                                        | 需要安裝的套件                         |
| ----------------------------------------------------------- | -------------------------------------- |
| `CommandPalette`                                            | `cmdk@^1.0.0`                          |
| `VirtualList`、`DataTable`（大資料量）                      | `@tanstack/react-virtual@^3.0.0`       |
| `DropdownMenu`                                              | `@radix-ui/react-dropdown-menu@^2.0.0` |
| `Popover`、`DatePicker`、`ColorPicker` 等                   | `@radix-ui/react-popover@^1.0.0`       |
| `Tooltip`                                                   | `@radix-ui/react-tooltip@^1.0.0`       |
| `AnimatedModal`、`AnimatedDrawer`、`AnimatedToastContainer` | `framer-motion@^10 \|\| ^11 \|\| ^12`  |

安裝範例：

```bash
# 安裝全部
pnpm add cmdk @tanstack/react-virtual @radix-ui/react-dropdown-menu @radix-ui/react-popover @radix-ui/react-tooltip framer-motion

# 或只安裝需要的
pnpm add cmdk framer-motion
```

---

### 3. Tailwind CSS v4 必要設定

`@arkite-ui/core` 現在要求 Tailwind CSS v4。若尚未升級：

```bash
pnpm add tailwindcss@^4.0.0 @tailwindcss/vite
```

並在 `tailwind.config` 引入 preset：

```ts
// tailwind.config.ts
import arkitePreset from '@arkite-ui/core/tailwind'

export default {
  presets: [arkitePreset],
}
```

---

### 4. CSS 樣式 import

確保在應用程式入口 import 樣式：

```ts
import '@arkite-ui/core/styles.css'
```

---

## v0.2.x → v0.3.x

### Alert variant 名稱變更

`variant="destructive"` 已重新命名為 `variant="error"`，更語意化。

**Before:**

```tsx
<Alert variant="destructive">...</Alert>
```

**After:**

```tsx
<Alert variant="error">...</Alert>
```
