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

## v0.24.x → v0.25.0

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

這會在 light 與 dark 還原全部主題 token（顏色與 8px 圓角）以及 `--chart-1`、`--chart-3`，不需要任何 JavaScript。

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

- **用主色當「作用中」訊號的地方。** 主色現在接近文字色，`text-primary`、`bg-primary/10` 這類寫法不再醒目。元件庫內建的作用中狀態（`Sidebar` 的目前項目、`DataTable` 的選取列、`Steps` 的目前步驟、`Calendar` 的今天）會跟著變淡，請在自己的頁面目視確認可辨識。
- **自己寫的 `ring-primary`。** 預設主題的 focus 外框是 `ring`（赭色），不是 `primary`。自訂元件請用 `ring-ring`。
- **在子元素上覆寫 `--radius`。** `rounded-lg`、`rounded-md`、`rounded-sm` 的值都是在 `:root` 算好再往下繼承的，所以在子元素上覆寫 `--radius`，那個區域裡這三個 class 的圓角都不會變；只有你自己直接寫 `var(--radius)` 的地方會讀到新值。要換圓角請把 `--radius` 設在 `:root`（也就是 `<html>`）。這個行為之前就是如此，只是 2px 的預設值讓它比較容易被注意到。
- **`arkite-ui init` 產生的檔案。** 新版 `init` 不再把紫色主題寫進 `src/lib/theme.ts`。既有專案裡先前產生的 `theme.ts` 不會被改動；如果它呼叫了 `createTheme({ primary: '#635bff', … })` 並在啟動時套用，你的專案會維持紫色主色（中性色與圓角也維持原樣），直到你移除那段呼叫。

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
