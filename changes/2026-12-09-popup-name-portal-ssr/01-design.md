# 01 Design：DateRangePicker 日曆彈出層命名、對話框 SSR 不丟錯

revision: 1
based_on_proposal_revision: 1

本檔以 Proposal 第 3 節的**建議值**撰寫（D1-A 到 D7-A）。閘門 A 若改選其他選項，回到本檔對應小節修訂。

## 1. 現行架構

```text
DateRangePicker variant="calendar"
  root <div {...rootProps}>
    <button ref=calendarTriggerRef {...triggerNaming} aria-haspopup=dialog aria-expanded aria-controls>
      <CalendarIcon/> <span id=valueId>{range text | selectRange}</span>
    </button>
    {open && <div role=dialog id=popoverId aria-label={selectRange} data-testid=calendar-popover>…</div>}
  naming = resolveTriggerNaming({ id, ariaLabel, ariaLabelledBy, hasLabel: useHasLabel(triggerRef), … })
           → naming.trigger 已使用；naming.popup / naming.nameSpan 未使用

DatePicker      popup aria-labelledby = [consumer ids | nameSpanId(title=aria-label|labelText)] + monthLabelId
Combobox        popup {...naming.popup} + <span id hidden title={naming.nameSpan.title}/>（labelText 開啟時讀）

Modal           if (!open && !(keepMounted && hasMounted)) return null; return createPortal(…, document.body)
Drawer          if (!isVisible && !(keepMounted && hasMounted)) return null; return createPortal(…)   // isVisible 由 effect 設定
AnimatedModal   keepMounted ? (!open && !hasMounted ? null : createPortal(dialog))
/AnimatedDrawer             : createPortal(<AnimatePresence>{open && dialog}</AnimatePresence>)   // 關閉也 portal
nav-hint        useSyncExternalStore(subscribe, getSnapshot, () => null) → null 時不 portal
```

焦點 effect：`Modal`、`AnimatedModal`、`AnimatedDrawer` 相依 `[open]`，effect 內 `modalRef.current` 為 null 就 return；`Drawer` 相依 `[open, isVisible]`。

## 2. 不變量

- **I-1** calendar 彈出層名稱 = 「<欄位名稱> <selectRange>」，沒有欄位名稱時 = selectRange；欄位名稱來源與優先序和 trigger 相同（consumer `aria-labelledby` > `aria-label` > `<label for>` 文字）（AC-01 到 AC-04）。
- **I-2** calendar 彈出層的 `aria-labelledby` 不引用 trigger id，也不引用值 span id；名稱不含目前值（AC-01、AC-05）。
- **I-3** 沒有欄位名稱來源時，calendar 彈出層 DOM 與基準逐屬性、逐子元素相同（AC-08）。
- **I-4** 每個 `aria-labelledby` token 都指向文件中存在的元素；元件新增的名稱元素是 `<span hidden title>`、沒有文字子節點（AC-05）。
- **I-5** 伺服器輸出與 client 第一次（hydration）render 對同一組 props 產生相同 DOM：凡依賴 DOM 讀取（`labels`、`document`）的值，伺服器端與 hydration 那一輪都取「未知」值（AC-07、AC-21）。
- **I-6** 對話框家族在伺服器端渲染不觸碰 `document`／`window`，不輸出對話框（AC-20）。
- **I-7** 凡依賴對話框 DOM 節點的 effect（初始焦點、focus trap、焦點還原），在節點第一次出現的 commit 之後一定執行一次——不論節點是在初次 commit（純 client 端）還是 hydration 後的重新渲染出現（AC-22、AC-23）。
- **I-8** 公開型別與匯出不變：不新增 props、locale 鍵、匯出；新 hook 與守門測試為內部（AC-40）。

## 3. 契約

### 3.1 calendar 彈出層命名（S1，D1-A、D2-A）

沿用 `resolveTriggerNaming` 的輸出，不改它的既有欄位語意：

1. 在 `DateRangePicker` 加入與 `Combobox` 相同的「開啟時讀標籤」state：`calendarLabelText`，以 `useIsomorphicLayoutEffect` 在 `calendarOpen` 為 true、且 consumer 沒有給 `aria-labelledby`／`aria-label` 時設為 `labelText(calendarTriggerRef.current)`；相依 `[calendarOpen, ariaLabelledByProp, ariaLabelProp]`。input variant 不執行（ref 為 null 時 `labelText` 回空字串，仍以 `variant === 'calendar'` 守門）。
2. 呼叫 `resolveTriggerNaming` 時加傳 `labelText: calendarLabelText`、`fallbackName: ''`。trigger 相關輸出不受這兩個欄位影響（現有實作中 `labelText`／`fallbackName` 只用於彈出層），I-3／AC-08 的 trigger 部分因此成立。
3. 決定欄位名稱 token：

| 情況                                    | `naming` 輸出                                                | 欄位名稱 token       |
| --------------------------------------- | ------------------------------------------------------------ | -------------------- |
| consumer `aria-labelledby`              | `popup['aria-labelledby']` = consumer ids、`nameSpan` = null | consumer ids（原樣） |
| `aria-label`，或 `<label for>` 文字非空 | `nameSpan` = `{ id: \`${baseId}-name\`, title }`、title 非空 | `nameSpan.id`        |
| 其他（含只有 `id` 沒有 `<label>`）      | `nameSpan.title` 為空字串                                    | 無                   |

4. 彈出層屬性：
   - 有欄位名稱 token：`aria-labelledby = "<欄位名稱 token> <selectRangeId>"`，**不輸出 `aria-label`**；彈出層第一個子元素前渲染 `<span id={nameSpan.id} hidden title={nameSpan.title} />`（consumer `aria-labelledby` 時不渲染）與 `<span id={selectRangeId} hidden title={locale.dateRangePicker.selectRange} />`。`selectRangeId = \`${fieldId}-range-name\``。
   - 沒有欄位名稱 token：維持 `aria-label={locale.dateRangePicker.selectRange}`，不輸出 `aria-labelledby`，不渲染任何新 span（I-3）。
5. 以 `title` 承載名稱而非文字或 `aria-label`：與 `DatePicker`、`Combobox`、input variant 相同理由（`getByText`／`getByLabelText` 不會多找到一個元素；accname step 2I 在 Chromium 已驗證，api-extensions 的 S7K）。Build 時仍須以 `getAXName` 重驗 `hidden` span 被 `aria-labelledby` 引用時的 `title` 名稱（坑 2）。
6. 被否決：把欄位名稱與 selectRange 串成 `aria-label` 字串。consumer `aria-labelledby` 的情況必須引用 consumer 元素才能隨其文字更新，會變成兩條路徑；而且與 `DatePicker` 的機制不一致。
7. 被否決：引用 trigger（I-2，坑 1）；引用標題列的「Select start date／Select end date」文字（隨選取階段變動，名稱不穩定）。

SSR／hydration：`calendarLabelText` 初值 `''`，伺服器端與 hydration 那一輪都沒有 `<label>` 來源 → 兩者都走「沒有 token」或「consumer `aria-label`／`aria-labelledby`」的分支，後兩者在伺服器端就能決定，輸出一致（I-5）。`defaultOpen` 時 layout effect 在 hydration 後讀到標籤並重新渲染。

### 3.2 已知限制

- 開啟中修改 `<label>` 文字不即時反映，下次開啟才更新（與 `DatePicker` R4、`Combobox` 相同；AC-06）。
- consumer `aria-labelledby` 指向的元素文字隨時更新（引用即時）。

### 3.3 client 判定 hook（S2，D5-A）

新增 `src/utils/use-is-client.ts`（內部，不匯出）：

```ts
const subscribe = () => () => {}
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
```

語意：

| 情境                                    | 回傳                                                                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 伺服器端 render                         | `false`（server snapshot）                                                                                                           |
| hydration 那一輪                        | `false`（server snapshot），React 在 commit 後偵測 snapshot 不同，以 `true` 重新渲染（不視為 mismatch，不呼叫 `onRecoverableError`） |
| 純 client 端（`createRoot`）首次 render | `true`（client snapshot）——**與基準相同的時序**                                                                                      |

與 `useHasMounted` 的差別只在純 client 端首次 render（`useHasMounted` 為 false）。`useHasMounted` 保留給 `keepMounted` 的既有語意（D6-A），本 change 不改它。

### 3.4 portal 閘門與 effect 相依（S2，D3-A、D4-A）

各元件 return 前的閘門（以 `isClient = useIsClient()`）：

| 元件                                   | 新閘門                                                                                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `Modal`                                | `if (!isClient) return null`，其後保持原式 `if (!open && !(keepMounted && hasMounted)) return null`                                          |
| `AnimatedModal`／`AnimatedDrawer`      | `if (!isClient) return null`；`keepMounted` 分支保持 `if (!open && !hasMounted) return null`；非 `keepMounted` 分支不變（`AnimatePresence`） |
| `Drawer`                               | 不改（已安全）                                                                                                                               |
| `ConfirmDialog`／`DeleteConfirmDialog` | 不改（經 `Modal`）                                                                                                                           |

effect 相依（I-7）：

- `Modal`、`AnimatedModal`、`AnimatedDrawer` 的焦點 effect 相依改為 `[open, isClient]`。純 client 端 `isClient` 一開始就是 true，相依變化與基準相同（只隨 `open`）；hydration 情境下 `isClient` 由 false 變 true，effect 在對話框出現的 commit 後再跑一次，取得初始焦點與 trap。
- Escape effect 不依賴節點，不改。
- 捲動鎖定 effect（R4）：改為 `[open, isClient]` 且 `!isClient` 時不鎖，使「鎖定」與「對話框可見」同步。純 client 端時序與基準相同。
- `AnimatedModal`／`AnimatedDrawer` 的 `exited` state 與 `handleAnimationComplete` 不改。

hydration 情境下 `AnimatePresence` 的子元素在重新渲染時才第一次出現，`initial` 生效 → 播放進場動畫（與 client 端開啟一致）。`useReducedMotion` 初值不在 DOM，不影響 hydration。

### 3.5 portal 守門測試（S2，AC-25）

新 `src/components/portal-ssr.guard.test.ts`（`unit`，node 讀檔即可）：以 `import.meta.glob('/src/**/*.tsx', { query: '?raw' })` 或 `fs` 掃描 `src/**/*.tsx`，排除 `*.test.tsx`、`*.stories.tsx`、`__fixtures__`，找出含 `createPortal(` 的檔案，與 `ALLOWED`（檔案 → 對應 SSR 測試檔）比對：多出、缺少都失敗，訊息指示要先補 SSR 測試。作法比照 `src/components/i18n-literals.test.ts`。

## 4. Failure semantics

- 伺服器端：對話框家族不再丟錯，輸出為空（I-6）；`DateRangePicker` 在伺服器端不讀 DOM。
- hydration：若 consumer 自己在伺服器與 client 給不同的 `open`，屬 consumer 的 mismatch，不在本 change 處理；元件本身保證同一組 props 下輸出一致。
- `useSyncExternalStore` 不存在（React < 18）：peer 為 `^18 || ^19`，不支援，不需降級。
- `labelText` 讀取失敗（`labels` 為 null）：回空字串，走「沒有 token」分支（既有 helper 行為）。

## 5. Schema／migration／相容性

- 無資料層。
- DOM 相容：沒有欄位名稱來源的 calendar 彈出層 DOM 不變（I-3）；有來源者 `aria-label` → `aria-labelledby`＋兩個隱藏 span，DOM 快照要更新（`MIGRATION.md`）。
- 對話框：純 client 端 DOM 與時序不變（AC-23、AC-24）；SSR 由「丟錯」變為「空輸出」。

## 6. 授權邊界

不適用（瀏覽器端元件語意與 SSR 安全，無資源存取）。

## 7. 被否決方案

- D1-B「只有欄位名稱」：與 `DatePicker` 結構不同，且沒有來源時仍要退回 selectRange，形狀不一致。
- D5-B 沿用 `useHasMounted`：純 client 端晚一個 commit，焦點 effect 相依 `[open]` 時初始焦點丟失（坑 6）；即使補相依，也改變了 consumer 可觀察的時序（AC-23）。
- 伺服器端內嵌渲染對話框（D4-B）：hydration 必然 mismatch。
- 讓 `Modal` 也改用 `Drawer` 的 `isVisible` effect：同 D5-B 的時序問題。
- 新增 `container`／`ssr` prop：新增 API，超出缺陷範圍，且需 Full path。

## 8. 測試策略

| 不變量／AC                 | 測試                                                                                                                                                                                                                                        | project                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| I-1、I-2（AC-01 到 AC-04） | 新 `src/components/date-picker/range-popup-naming.acceptance.keyboard.test.tsx`：四種來源＋FormField required＋zh-TW＋覆寫，以 `commands.getAXName` 斷言彈出層名稱，並斷言不含值文字；jsdom 對照放 `range-popup-naming.acceptance.test.tsx` | `keyboard-browser`、`unit` |
| I-2、I-4（AC-05）          | fast-check：AC-05 的維度，斷言 token 可解析、不含 trigger／值 span id、名稱尾為 selectRange、span `hidden` 無文字、`getByText` 唯一、雙實例 id 不重複（jsdom）；Chromium 端抽 8 組代表組合以 `getAXName` 重驗結尾與不含值                   | `unit`、`keyboard-browser` |
| AC-06                      | 改標籤後重開                                                                                                                                                                                                                                | `unit`                     |
| I-5（AC-07）               | `ssr.test.tsx` 加 `defaultOpen` 兩例；新 hydration 測試（比照 `trigger-naming.hydration.acceptance.test.tsx`）                                                                                                                              | `unit`（node／jsdom）      |
| I-3（AC-08）               | 基準 DOM 比對：在測試內以固定 props 渲染，與「基準快照常數」比對（`useId` 正規化、屬性排序）；trigger Chromium 名稱沿用 api-extensions 既有測試                                                                                             | `unit`、`keyboard-browser` |
| I-6（AC-20）               | 新 `src/components/modal/portal.ssr.acceptance.test.tsx`（node）：fast-check 或完整列舉 6 元件 × `open` × `keepMounted` × 內容選項                                                                                                          | `unit`（node）             |
| I-5、I-7（AC-21、AC-22）   | 新 `portal.hydration.acceptance.test.tsx`（jsdom，`hydrateRoot`＋`onRecoverableError` spy＋`console.error` spy）；Tab 循環另寫 `portal.hydration.acceptance.keyboard.test.tsx`（Chromium 真實鍵盤，hydration 於瀏覽器內進行）               | `unit`、`keyboard-browser` |
| AC-23                      | 同層探針元件的 `useLayoutEffect` 首次執行時查詢對話框；初始焦點                                                                                                                                                                             | `unit`                     |
| AC-24                      | 既有測試不改；開啟中對話框 `outerHTML` 與基準常數比對                                                                                                                                                                                       | `unit`                     |
| AC-25                      | `portal-ssr.guard.test.ts`＋突變（清單外新增 `createPortal`、清單內移除）                                                                                                                                                                   | `unit`                     |
| AC-26                      | Verify 定向突變（`useIsClient` 永遠 true／改 `useHasMounted`／拿掉焦點 effect 相依）                                                                                                                                                        | Verify                     |
| AC-27                      | `pnpm ci:react19`                                                                                                                                                                                                                           | CI parity                  |
| I-8（AC-40、AC-41）        | `api-surface.test.ts`、`pnpm verify:treeshake`                                                                                                                                                                                              | `unit`、build              |

`keyboard-browser` project 逐檔序列執行（`fileParallelism: false`），新檔案會延長該 project 時間；Chromium 端只放名稱與真實鍵盤必要的例子，property 主體在 jsdom。

## 9. 風險

- `hidden` span 以 `title` 承載名稱的 Chromium 行為：已有三個元件依賴並以 `getAXName` 驗證，風險低；AC-01 到 AC-04 在 Chromium 重驗。
- `useSyncExternalStore` 在 hydration 後的重新渲染：React 18 與 19 都屬既定行為；AC-27 以 `ci:react19` 守。
- `AnimatedModal`／`AnimatedDrawer` 的 framer-motion 在 node 環境 import：既有 `keep-mounted.ssr.acceptance.test.tsx` 已在 node 下 import 成功，無新風險。

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
