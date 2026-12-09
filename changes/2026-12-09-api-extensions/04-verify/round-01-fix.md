# 04 Verify round-01：FIX

verdict: FIX

- 被驗證 commit：`a35a03e`（整合分支 `feat/0.26` HEAD：A、storybook 清理、D（含 round-01 修正）、C，以及 B 的 S1–S7 與 S6 文件／生成檔）。驗證分支 `verify/b`（從 `a35a03e` 開）
- 驗證者：獨立 agent（沒有參與實作）。測試依 `00-proposal.md` revision 3 的 AC 與 `01-design.md` revision 3 的不變量 I-1 到 I-10 撰寫，不依實作
- 審查範圍：B 的產品碼以 `git diff 93908c5 a35a03e -- src` 檢視（`93908c5` 是 B 第一個 slice 合併 `b891369` 的 first parent；區間內另含 D 的 round-01 修正 `bf2d4bf`、`bcd5a21`、`2148eeb` 與 verify/d 的測試檔，已排除）

## 結論

78 條 AC：**78 PASS**（AC 字面全部成立）。對抗式審查另有 **2 項 FIX**，都附可執行的失敗測試：

- **F1**（中）：`id` 沒有對應 `<label>` 時，三個 trigger 的 Chromium 名稱變成「值 值」（重複唸兩次）。最常見的觸發方式是不帶 `label` 的 `FormField`＋`FormControl`——consumer 沒有傳任何新 props，基準（`93908c5`）的名稱是「台灣」，現在是「台灣 台灣」
- **F2**（低）：`Combobox` 新增的 `useLayoutEffect` 讓 SSR 每個實例都印一次 `console.error`（「useLayoutEffect does nothing on the server」）。這正是 change D round-01 以 `bcd5a21` 修掉、並以 `src/components/date-picker/ssr.test.tsx` 守住的同一個問題

定向突變 42 個，41 個被測試抓到，剩下 1 個（M03）是等價突變；M05、M10 第一次存活，補強測試後重跑被抓到（見突變表）。既有測試沒有回歸；`storybook` project 全跑 0 失敗。

## 必修（FIX）

### F1：`id` 而沒有 `<label>` 時 trigger 名稱重複目前值（`Combobox`、`DateRangePicker` calendar、`TenantSwitcher`）

- 位置：`src/utils/trigger-naming.ts` `resolveTriggerNaming`，`present(ariaLabel) || present(id) ? \`${triggerId} ${valueId}\``
- 機制：只給 `id` 時一律輸出自我參照 `aria-labelledby="<triggerId> <valueId>"`，前提是文件裡有 `<label for=id>`。沒有 label 時，accname 走到 trigger 自己這個 token，跳過 `aria-labelledby`、沒有 `aria-label`、沒有 native label，Chromium 接著以內容（combobox 為其值、button 為其文字）算出名稱，再接上 `valueId` 的文字，結果是「值 值」。jsdom（dom-accessibility-api）不會這樣算，所以 unit 測試看不到
- 觸發情境（不需要 consumer 傳任何新 props）：`FormField` 的 `label` 是選填，`FormControl` 一律把 `FormField` 的 `useId()` 注入子元件 `id`。基準時 `Combobox` 丟掉這個 id、`DateRangePicker` 把它放在根 `div`，trigger 名稱是值本身；現在 id 落到 trigger，名稱變成重複兩次。`TenantSwitcher` 只要 consumer 為了 CSS／測試傳了 `id`（型別本來就接受）也一樣
- 重現：`src/components/date-picker/trigger-naming.acceptance.keyboard.test.tsx` 的 `review: id with no <label> (FormField without label)` 三條（getAXName，CDP）。三條以 `it.fails` 提交（讓本分支 CI 維持綠燈並記錄缺陷）；改成 `it` 後執行：

  ```
  pnpm vitest run --project keyboard-browser src/components/date-picker/trigger-naming.acceptance.keyboard.test.tsx
  × Combobox inside a label-less FormField keeps the baseline name "台灣"      expected '台灣 台灣' to be '台灣'
  × DateRangePicker calendar inside a label-less FormField keeps the baseline name   expected '2026-12-01 ~ 2026-12-09 2026-12-01 ~ 2026-12-09' …
  × TenantSwitcher with an id and no <label> keeps the baseline name             expected 'Acme Acme' to be 'Acme'
  ```

  同一機制、不經 `FormField` 的 `<Combobox id="lonely" value="tw" />`（無 label）在 Chromium 也是「台灣 台灣」（本輪探針實測；`naming.acceptance.keyboard.test.tsx` 的 `review: id without any <label>` 只斷言非空）

- 對應規格：I-5（沒有新 props 時行為不變）與 I-9（名稱以目前值「結尾」，沒有標籤來源時應等於基準行為 `aria-labelledby={valueId}`）。AC-76／AC-95 的 property 只要求「名稱非空」，所以 AC 字面沒有抓到；Design 3.6 的演算法表也沒有考慮「有 id、沒有 label」這一格
- 修正方向（給開發者）：只給 `id` 時，在 mount／開啟前以 `trigger.labels?.length` 判斷是否真的有 `<label>`（`Combobox` 已有 `triggerRef` 與 `labelText`），沒有就退回 `aria-labelledby={valueId}`；或在 `resolveTriggerNaming` 加 `hasLabel` 輸入。注意 SSR 時讀不到 `labels`，首次 render 的屬性要能 hydrate（可先輸出自我參照，再在 isomorphic layout effect 中修正；或反過來）。修好後上述三條應轉綠
- 嚴重度：中。螢幕閱讀器把欄位值唸兩次，且是既有寫法（不帶 label 的 `FormField`）在升級後的行為改變

### F2：`Combobox` 在 SSR 印出 `useLayoutEffect` 警告

- 位置：`src/components/combobox/Combobox.tsx`，S5 新增的 `useLayoutEffect(() => { … setTriggerLabelText(labelText(triggerRef.current)) }, [open, ariaLabelledBy, ariaLabel])`
- 機制：React 18（本 repo dev 依賴 18.3.1，peer 允許 18）在伺服器端遇到直接呼叫的 `useLayoutEffect` 會以 `console.error` 警告。基準的 `Combobox` 沒有 `useLayoutEffect`，SSR 是乾淨的。change D 的 `DatePicker` 同樣情況已在 `bcd5a21` 改用 `useIsomorphicLayoutEffect`（`src/components/admin-layout/use-layout-metrics.ts`），並由 `src/components/date-picker/ssr.test.tsx` 明定「these must use the isomorphic helper instead, so the log stays clean」
- 重現：`src/components/modal/keep-mounted.ssr.acceptance.test.tsx` 的 `SSR console (review, Combobox)`，以 `it.fails` 提交；改成 `it` 後執行：

  ```
  pnpm vitest run --project unit src/components/modal/keep-mounted.ssr.acceptance.test.tsx
  × Combobox renders to a string with no console.error
    "Warning: useLayoutEffect does nothing on the server, …"
  ```

- 修正方向：改用 `useIsomorphicLayoutEffect`，並把 `Combobox` 加進 `src/components/date-picker/ssr.test.tsx` 的 `cases`
- 嚴重度：低（只在開發模式的 SSR log；不影響輸出）。列為 FIX 是因為它違反 repo 已有測試明文的規則，且修正只需一行

## 逐條 AC

證據檔（皆為本輪新增、驗證者撰寫）：

| 縮寫 | 檔案                                                                     | project                    |
| ---- | ------------------------------------------------------------------------ | -------------------------- |
| DT   | `src/components/data-table/expansion.acceptance.test.tsx`                | unit                       |
| DTK  | `src/components/data-table/expansion.acceptance.keyboard.test.tsx`       | keyboard-browser（＋unit） |
| DTS  | `src/components/data-table/expansion.acceptance.style.test.tsx`          | style-browser              |
| ST   | `src/components/steps/steps.acceptance.test.tsx`                         | unit                       |
| STK  | `src/components/steps/steps.acceptance.keyboard.test.tsx`                | keyboard-browser           |
| KM   | `src/components/collapsible-section/keep-mounted.acceptance.test.tsx`    | unit                       |
| SSR  | `src/components/modal/keep-mounted.ssr.acceptance.test.tsx`              | unit（node 環境）          |
| HYD  | `src/components/modal/keep-mounted.hydration.acceptance.test.tsx`        | unit                       |
| HL   | `src/components/empty-state/heading-level.acceptance.test.tsx`           | unit                       |
| CB   | `src/components/combobox/naming.acceptance.test.tsx`                     | unit                       |
| CBK  | `src/components/combobox/naming.acceptance.keyboard.test.tsx`            | keyboard-browser           |
| S7   | `src/components/date-picker/trigger-naming.acceptance.test.tsx`          | unit                       |
| S7K  | `src/components/date-picker/trigger-naming.acceptance.keyboard.test.tsx` | keyboard-browser           |

凡宣稱 Chromium 名稱／描述的斷言（AC-26、AC-27、AC-32、AC-43、AC-70 到 AC-74、AC-76 搜尋框、AC-78、AC-90 到 AC-94、AC-97）都經 `commands.getAXName`（CDP `Accessibility.getPartialAXTree`），放在 `describe.skipIf(!realBrowser)`；`toHaveAccessibleName`／`ariaSnapshot` 只用在 jsdom 的 JavaScript accname 斷言。逐條證據見 `ac-status.json`。

| AC                        | 結果 | 主要證據                                                                                                                                                                                                                                       |
| ------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 到 AC-04            | PASS | DT；受控點擊時參數為新 `Set`、prop `Set` 內容不變、畫面維持；連點兩次仍以 prop 為準（I-1）                                                                                                                                                     |
| AC-05 `[property]`        | PASS | DT 非受控 60 runs（跨頁、對稱差參考模型、每次 callback＝累計集合）＋受控 100 runs（S 含幽靈 key 與他頁 key）                                                                                                                                   |
| AC-06                     | PASS | DT；既有三個 DataTable 測試檔相對 `93908c5` 只增不改；I-5 outerHTML 比對見下節                                                                                                                                                                 |
| AC-07 到 AC-11            | PASS | DT（儲存格、td、tr、列內按鈕、chevron 恰一次、勾選框、portal、`globalIndex` 跨頁、warnUsage 一次、production 靜默）＋DTK 真實 Enter／Space（Space 不捲動頁面、列內按鈕不觸發）                                                                 |
| AC-12、AC-13 `[property]` | PASS | DT（renderer 每列一次、hidden、`aria-controls` 恆可解析、輸入保留且為同一節點、他頁不渲染；property 80 runs 兩表 id 唯一）＋DTS computed `display: none`                                                                                       |
| AC-14、AC-15、AC-96       | PASS | DT（有無 `minWidth` 兩種容器、`maxHeight` 與 `style` 合併、testid 合併與 consumer 優先、page 模式略過四鍵且警告一次）                                                                                                                          |
| AC-16                     | PASS | DTS：`keyboard-browser` 不載入樣式表（`overflow-x-auto` 無效、`scrollLeft` 恆 0），改在 `style-browser` 的真實 Chromium 量測：Tab 到 region、ArrowRight 後 `scrollLeft` 增加。實作者沒有 AC-16 的測試（repo 內無 `scrollLeft` 斷言），本輪補上 |
| AC-17、AC-18              | PASS | `storybook` 全跑 0 失敗                                                                                                                                                                                                                        |
| AC-19                     | PASS | DT 讀 JSDoc                                                                                                                                                                                                                                    |
| AC-20 到 AC-25            | PASS | ST（`<ol>`／`<li>`、ref、class 不變、狀態推導、圖示互異、property 150 runs：連接線恰一個顏色 class、`aria-current` 數＝current 數）                                                                                                            |
| AC-26、AC-27              | PASS | ST＋STK Chromium：link「價格 已完成」、description「定價 請確認幣別」；button「圖片 警告」「審核 錯誤」                                                                                                                                        |
| AC-28 到 AC-31            | PASS | ST（`renderLink` 參數鍵、clone 與不覆寫、Fragment／字串／陣列原樣、`<button type=button>`、`href`＋`onClick`、`@ts-expect-error`）＋STK 真實 Enter／Space、Tab 只停互動步驟                                                                    |
| AC-32、AC-33              | PASS | ST＋STK Chromium：name「Paid」、description「2026-12-02 NT$100」；非互動項目無 id／互動屬性；I-5 outerHTML 相同                                                                                                                                |
| AC-34、AC-35              | PASS | storybook；ST locale 與 `PartialArkiteLocale` 單鍵覆寫                                                                                                                                                                                         |
| AC-40 到 AC-43            | PASS | KM＋STK（真實 Tab 跳過收合內容；Chromium name「進階設定」description「只有管理員能改」，R12 成立）                                                                                                                                             |
| AC-44、AC-45、AC-48       | PASS | KM ×4 元件（hidden、portal、無捲動鎖、Escape 無效、ref 指向面板；開啟後焦點、trap、Escape、遮罩、捲動鎖、焦點還原、輸入保留同一節點；無 keepMounted 時關閉即卸載）                                                                             |
| AC-46 `[property]`        | PASS | KM ×6 元件 asyncProperty（mount 1、unmount 0、關閉時 hidden 且 `userEvent.tab()` 走不到）                                                                                                                                                      |
| AC-47                     | PASS | SSR（`// @vitest-environment node`：無 DOM、不丟錯、輸出無內容、無 `console.error`）＋HYD（`hydrateRoot` 無 `console.error`、無 `onRecoverableError`，mount 後才出現 hidden 對話框）                                                           |
| AC-49、AC-50              | PASS | KM（別名、優先序雙向、警告一次、production 靜默、`forceMount` 不落 DOM）＋DTK 真實鍵盤；storybook                                                                                                                                              |
| AC-60 到 AC-66            | PASS | HL（各層級、class 不變、預設元件、`<h2>` 命名 alertdialog、locale 與覆寫、`toast.close` 不影響、原始碼無字面、`ALLOWED = []`）                                                                                                                 |
| AC-70 到 AC-75、AC-77     | PASS | CB＋CBK Chromium（trigger 三分支「國家 台灣」、FormField 名稱與錯誤描述）                                                                                                                                                                      |
| AC-76 `[property]`        | PASS | CB 120 runs（九個維度含星號、locale、placeholder、searchPlaceholder；popup 不含 trigger id、hidden 無文字 span 的 `title`、搜尋框名稱、consumer `<label>` 屬性不變）＋開啟時讀取 label                                                         |
| AC-78、AC-97              | PASS | CBK（getAXName）：popup 四分支「國家」「國家」「國家」「Select...」且不含「台灣」；AC-97 對照組得「台灣」、找不到回 `null`                                                                                                                     |
| AC-79                     | PASS | storybook                                                                                                                                                                                                                                      |
| AC-90 到 AC-95            | PASS | S7（含 property 150 runs：兩元件×五屬性×值×錯誤）＋S7K Chromium（「統計期間 2026-12-01 ~ 2026-12-09」「切換租戶 Acme」「租戶 Acme」、FormField 錯誤描述）                                                                                      |
| AC-80                     | PASS | `api-surface.test.ts` 通過；`api-report.txt` 差異逐項對照（觀察 3）                                                                                                                                                                            |
| AC-81                     | PASS | `pnpm verify:treeshake`（含 `pnpm build`）後，`llms.txt`、`llms-full.txt`、`bundle-isolation.txt`、`api-report.txt` 的工作樹狀態無差異                                                                                                         |
| AC-82 到 AC-86            | PASS | changeset 逐項對照、`pnpm verify-changesets` 通過（6 通過、3 個環境警告、0 失敗）；DESIGN／MIGRATION 對照；`focus-source.test.ts`、`a11y-overrides.test.ts` 相對 `93908c5` 未改且通過；storybook 0 失敗                                        |

### I-5：沒有新 props 時的 DOM（暫時 harness，未提交）

把 `93908c5` 的 14 個元件檔抽成同目錄的 `__base_*.tsx`，以相同 props 渲染新舊兩版，比對 `outerHTML`（`useId` 正規化、屬性排序）。結果：`DataTable`（兩組設定，含點開一列）、`Timeline`、`Modal`、`Drawer`、`AnimatedModal`、`Tabs`、`EmptyState`、`Alert`、`DateRangePicker` input variant **完全相同**。有差異者都是 Design 明定的改變：`CollapsibleSection` 標題外層 `div` → `span.block`（Design 3.5）；`Combobox` trigger 多 `id=":r…:-trigger"`（D21）；`TenantSwitcher`、`DateRangePicker` calendar 的值 `span` 多 `id`（Design 3.6）；`AnimatedDrawer` 只差動畫進度的 inline style（兩次渲染的時間差）。harness 與基準副本驗證後已刪除。

## 突變

每個突變只在本機暫時改一處產品碼、跑對應測試、再寫回原內容（腳本 `/private/tmp/claude-501/s/169898831005/scratchpad/mutate.py`，結果 `mutations.json`）。

| ID   | 突變                                                            | 檔案                                                    | project          | 結果         | 失敗的測試（節錄）                                                                                                                             | 備註                                      |
| ---- | --------------------------------------------------------------- | ------------------------------------------------------- | ---------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| M01  | controlled expansion ignores the prop                           | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-01: expandedRows={a} expands a only；AC-02: controlled click -> one call with a new Set {a,b}; screen and p                                 |                                           |
| M02  | toggleExpand mutates the consumer Set in place                  | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-02: controlled click -> one call with a new Set {a,b}; screen and p；AC-02: a second click before the prop changes still reports from the p |                                           |
| M03  | updateExpanded also writes internal state in controlled mode    | `components/data-table/DataTable.tsx`                   | unit             | **SURVIVED** | —                                                                                                                                              | 等價突變（受控時畫面只讀 prop），見觀察 2 |
| M04  | expandOnRowClick does not filter interactive targets            | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-08: inner button, chevron (exactly once), selection checkbox；AC-08: a click from a portal opened from the row does not toggle              |                                           |
| M05  | row keydown handled from any descendant                         | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-09: rows are tabindex=0, cursor-pointer + inset ring, no role; Ente                                                                         | 第一次 SURVIVED；補強測試後重跑 KILLED    |
| M06  | onRowClick called before toggling (D2 order)                    | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-10: with onRowClick, one qualifying click/key toggles once and call                                                                         |                                           |
| M07  | DataTable keepMounted rows rendered visible (no hidden)         | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-12: every row on the page renders a hidden expanded row; renderer c；AC-13 [property]: visible expanded rows == set ∩ page; aria-controls r |                                           |
| M08  | aria-controls only while expanded under keepMounted             | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-12: every row on the page renders a hidden expanded row; renderer c                                                                         |                                           |
| M09  | wrapperProps overrides the sticky testid order (internal wins)  | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-15: stickyHeader=true merges data-testid with consumer keys; consum；AC-15: stickyHeader=page merges data-testid with consumer keys; consum |                                           |
| M10  | page mode forwards focus keys                                   | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-96: page mode drops tabindex/role/aria-label, keeps data-x and test                                                                         | 第一次 SURVIVED；補強測試後重跑 KILLED    |
| M11  | expandOnRowClick without expandable: no warning                 | `components/data-table/DataTable.tsx`                   | unit             | **KILLED**   | AC-11: no renderExpandedRow -> inert, no tabindex, one dev warning；AC-11: expandable={false} -> inert, no tabindex, one dev warning           |                                           |
| M12  | Steps ignores explicit status                                   | `components/steps/Steps.tsx`                            | unit             | **KILLED**   | AC-22: explicit status wins, others derive (complete, warning, complet；AC-23: warning/destructive dots — colors, distinct svg icons, icon ove |                                           |
| M13  | connector colored by the next step                              | `components/steps/Steps.tsx`                            | unit             | **KILLED**   | AC-21: without status, dot/label/connector classes follow currentStep ；AC-24 [property]: n-1 connectors; connector i colored by eff(i), exact |                                           |
| M14  | connector back to index < currentStep                           | `components/steps/Steps.tsx`                            | unit             | **KILLED**   | AC-24 [property]: n-1 connectors; connector i colored by eff(i), exact                                                                         |                                           |
| M15  | aria-current always on the <li>                                 | `components/steps/Steps.tsx`                            | unit             | **KILLED**   | AC-24 [property]: n-1 connectors; connector i colored by eff(i), exact；AC-25: aria-current on the link/button for interactive steps, on the < |                                           |
| M16  | sr-only status text removed                                     | `components/steps/Steps.tsx`                            | unit             | **KILLED**   | AC-22: explicit status wins, others derive (complete, warning, complet；AC-26 (en): sr-only status text after the label; dot aria-hidden; curr |                                           |
| M17  | withItemAttrs overrides consumer aria-current                   | `utils/item-action.tsx`                                 | unit             | **KILLED**   | AC-28: Fragment / string / array / consumer aria-current are rendered                                                                          |                                           |
| M18  | CollapsibleSection keepMounted content not hidden               | `components/collapsible-section/CollapsibleSection.tsx` | unit             | **KILLED**   | AC-40: content rendered from the first render (defaultOpen=false), hid；AC-46: random open/close -> probe mounts once, never unmounts; closed  |                                           |
| M19  | CollapsibleSection headingLevel ignored                         | `components/collapsible-section/CollapsibleSection.tsx` | unit             | **KILLED**   | AC-42: headingLevel=2 wraps only the toggle button；AC-42: headingLevel=3 wraps only the toggle button                                         |                                           |
| M20  | CollapsibleSection description back in the name                 | `components/collapsible-section/CollapsibleSection.tsx` | unit             | **KILLED**   | AC-43: description is the description, not the name; visible inside th                                                                         |                                           |
| M21  | Modal keepMounted closed not hidden                             | `components/modal/Modal.tsx`                            | unit             | **KILLED**   | AC-44: closed at mount -> hidden dialog in body, no scroll lock, Escap；AC-45: open -> as without keepMounted; close -> hidden after exit, foc |                                           |
| M22  | Drawer keepMounted closed not hidden                            | `components/drawer/Drawer.tsx`                          | unit             | **KILLED**   | AC-44: closed at mount -> hidden dialog in body, no scroll lock, Escap；AC-45: open -> as without keepMounted; close -> hidden after exit, foc |                                           |
| M23  | AnimatedModal keepMounted never hidden                          | `components/motion/AnimatedModal.tsx`                   | unit             | **KILLED**   | AC-44: closed at mount -> hidden dialog in body, no scroll lock, Escap；AC-45: open -> as without keepMounted; close -> hidden after exit, foc |                                           |
| M24  | dialog rendered on the SSR pass (useHasMounted always true)     | `utils/use-has-mounted.ts`                              | unit             | **KILLED**   | AC-47: Modal renders without throwing, without content, without consol；AC-47: Drawer renders without throwing, without content, without conso |                                           |
| M25  | forceMount takes precedence over keepMounted                    | `components/tabs/Tabs.tsx`                              | unit             | **KILLED**   | AC-49: both given -> keepMounted wins (either direction)                                                                                       |                                           |
| M26  | forceMount not warned                                           | `components/tabs/Tabs.tsx`                              | unit             | **KILLED**   | AC-49: forceMount alone behaves the same and warns once via warnDeprec                                                                         |                                           |
| M27  | EmptyState headingLevel ignored                                 | `components/empty-state/EmptyState.tsx`                 | unit             | **KILLED**   | AC-60: headingLevel=2 -> <hN>, same class as the default <h3>；AC-60: headingLevel=4 -> <hN>, same class as the default <h3>                   |                                           |
| M28  | Alert headingLevel ignored                                      | `components/alert/Alert.tsx`                            | unit             | **KILLED**   | AC-61: headingLevel=2 -> <hN> with the <p> class；AC-61: headingLevel=3 -> <hN> with the <p> class                                             |                                           |
| M29  | ConfirmDialog back to <h3>                                      | `components/confirm-dialog/ConfirmDialog.tsx`           | unit             | **KILLED**   | AC-62: ConfirmDialog title is an <h2> (id + class kept) naming the ale；AC-62: DeleteConfirmDialog title is an <h2> (id + class kept) naming t |                                           |
| M30  | alert.dismiss reverts to the literal                            | `components/alert/Alert.tsx`                            | unit             | **KILLED**   | AC-65 (zh-TW): close button name = alert.dismiss；AC-65 (override): close button name = alert.dismiss                                          |                                           |
| M31  | ErrorBoundary fallback back to the literal                      | `components/error-boundary/ErrorBoundary.tsx`           | unit             | **KILLED**   | AC-64 (zh-TW): empty message -> locale emptyState.unexpectedError；AC-64 (override): empty message -> locale emptyState.unexpectedError        |                                           |
| M32  | popup aria-labelledby -> trigger id (rev 2 design)              | `utils/trigger-naming.ts`                               | keyboard-browser | **KILLED**   | AC-78: popup via 'aria-label' -> "'國家'", never the value；AC-78: popup via '<label for> with an aria-hidden aster…' -> "'國家'", n           |                                           |
| M32j | popup aria-labelledby -> trigger id (rev 2 design), jsdom suite | `utils/trigger-naming.ts`                               | unit             | **KILLED**   | AC-76: IDREFs resolve; popup never references the trigger; hidden titl；AC-76: the label text is read at open time (later label edits show on  |                                           |
| M33  | labelText keeps the aria-hidden asterisk                        | `utils/label-text.ts`                                   | unit             | **KILLED**   | AC-76: IDREFs resolve; popup never references the trigger; hidden titl                                                                         |                                           |
| M33b | labelText keeps the aria-hidden asterisk (Chromium)             | `utils/label-text.ts`                                   | keyboard-browser | **KILLED**   | AC-78: popup via '<label for> with an aria-hidden aster…' -> "'國家'", n；AC-78: popup in FormField is the field label                         |                                           |
| M34  | aria-label only still outputs aria-labelledby={valueId}         | `utils/trigger-naming.ts`                               | unit             | **KILLED**   | AC-91: aria-label / aria-labelledby on the trigger, not the root；AC-92: aria-label -> trigger name "切換租戶 Acme", root without aria-label   |                                           |
| M35  | aria-invalid ignores the consumer value                         | `utils/trigger-naming.ts`                               | unit             | **KILLED**   | AC-91: aria-describedby="hint" + errorMessage -> [hint, errorId]; aria；AC-94: FormField + FormControl + errorMessage -> name starts with labe |                                           |
| M36  | TenantSwitcher forwards naming attrs to the root as well        | `components/tenant-switcher/TenantSwitcher.tsx`         | unit             | **KILLED**   | AC-92: aria-label -> trigger name "切換租戶 Acme", root without aria-label；AC-92: id + <label for> and aria-labelledby follow the same rules  |                                           |
| M37  | DateRangePicker calendar leaves naming attrs on the root        | `components/date-picker/DateRangePicker.tsx`            | unit             | **KILLED**   | AC-90: id + <label for> -> trigger id, root has none, name "統計期間 <rang；AC-91: aria-label / aria-labelledby on the trigger, not the root   |                                           |
| M38  | Combobox multi aria-selected back to highlight                  | `components/combobox/Combobox.tsx`                      | unit             | **KILLED**   | AC-77: multiple -> aria-selected == chosen, independent of the highlig                                                                         |                                           |
| M39  | search input without aria-label                                 | `components/combobox/Combobox.tsx`                      | unit             | **KILLED**   | AC-76: IDREFs resolve; popup never references the trigger; hidden titl                                                                         |                                           |
| M40  | consumer aria-describedby dropped                               | `utils/trigger-naming.ts`                               | unit             | **KILLED**   | AC-91: aria-describedby="hint" + errorMessage -> [hint, errorId]; aria；AC-94: FormField + FormControl + errorMessage -> name starts with labe |                                           |

協調者指定的突變都在表內：受控忽略 prop（M01）、修改 consumer `Set`（M02）、`expandOnRowClick` 不過濾互動目標（M04）、`keepMounted` 可見／未隱藏（M07、M18、M21–M23）、SSR 那一輪渲染對話框（M24）、`forceMount` 別名優先（M25）、`Steps` 忽略明確狀態（M12）、連接線取錯步驟（M13、M14）、`aria-current` 放錯元素（M15）、`headingLevel` 被忽略（M19、M27、M28）、`ConfirmDialog` 回到 `<h3>`（M29）、`alert.dismiss` 回到字面（M30）、彈出內容 `aria-labelledby` → trigger id（M32，CDP 斷言得「台灣」而失敗；M32j 為 jsdom 側）、`labelText` 不去星號（M33、M33b）、trigger 屬性留在根元素（M36、M37）、`aria-invalid` 不尊重 consumer（M35）。M05、M10 第一次存活，原因是測試寫法弱（M05：對列內按鈕先按 Enter 再按 Space，兩次切換互相抵銷才斷言；M10：只數 `DataTable` 開頭的警告，沒數到 `Table` 的重複警告），補強測試後重跑都被抓到。

## 程式碼審查（F1、F2 以外）

只列影響正確性或 AC 的項目；沒有可執行證據者列為觀察。

- **Set 身分（I-1）**：`toggleExpand` 每次 `new Set(expandedSet)`，從不寫入 prop；受控時 `updateExpanded` 不碰內部 state。M01、M02 被抓到；連點兩次（prop 未更新）的第二次參數以 prop 為準（DT「AC-02 second click」）
- **stale closure**：`toggleExpand` 依賴 `expandedSet`，每次 render 重建；列的 `activateRow` 是 render 內閉包，取當下集合。`AnimatedModal`／`AnimatedDrawer` 的 `handleAnimationComplete` 每次 render 重建，`onAnimationComplete` 讀到的是最新 `open`，快速關→開不會誤設 `exited`
- **SSR**：對話框家族四元件在 node 環境 `renderToString` 安全、hydration 無警告（AC-47）。基準的 `AnimatedModal`／`AnimatedDrawer` 沒有 `keepMounted` 時在伺服器端照樣呼叫 `createPortal(…, document.body)`（不是本 change 引入，見觀察 4）
- **hidden 與焦點**：關閉時焦點還原在 `open` 的 effect cleanup，jsdom（KM AC-45）與 Chromium（STK、DTK 的 Tab 測試）都確認關閉內容不可聚焦、焦點回到開啟者
- **重複警告**：`warnUsage`／`warnDeprecated` 有全域去重；DT、ST、KM 以 rerender 確認只警告一次，`vi.stubEnv('NODE_ENV','production')` 下不警告

## 觀察（不擋 SHIP）

1. **測試名稱與 AC 的落差**：AC-16 寫「`keyboard-browser` project」，但該 project 不載入 CSS，寬表格不會捲動；本輪改在 `style-browser` 驗證。建議 Proposal 下次修訂時把 AC-16 的 project 改成 `style-browser`（行為不變）
2. **突變 M03（受控時也寫內部 state）是等價突變**：受控時畫面只讀 prop；只有「受控 → 非受控」切換時才可觀察，React 本身對這種切換就會警告，不在 AC 範圍
3. **AC-80 字面**：`api-report.txt` 另有 `EmptyStatePresetProps`、`ErrorStateProps` 的 `headingLevel`（繼承，AC-60 要求預設元件支援）與 `value DataTable` 解構清單更新；`StepsStatus` 在報表不展開 union。都在 `03-build.md` 記錄，屬預期
4. **既有（非本 change）**：沒有 `keepMounted` 的 `AnimatedModal`／`AnimatedDrawer` 在伺服器端呼叫 `createPortal(…, document.body)` 會丟 `ReferenceError`（基準即如此）。若要讓動畫對話框可 SSR，另開 change
5. **AC-94 需要 `FormMessage`**：`FormControl` 的 `aria-describedby` 指向 `FormMessage` 的 id；consumer 若只在 `FormField` 給 `errorMessage` 而沒放 `FormMessage`，Chromium 的 description 為空（`FormControl` 既有行為，與 `DatePicker` 相同）

## 既有測試與檢查

| 指令                                              | 結果                                                                                                                                         |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`                                  | 通過                                                                                                                                         |
| `pnpm lint`                                       | 通過（`--max-warnings 0`）                                                                                                                   |
| `pnpm test`（unit）                               | build 後：145 檔通過、6 檔 skipped（只含 CDP／真實鍵盤案例的 `*.keyboard` 檔）；2407 passed、1 expected fail（F2 的 `it.fails`）、50 skipped |
| `vitest --project keyboard-browser`（全部）       | 21 檔；168 passed、3 expected fail（F1 的 `it.fails`）                                                                                       |
| `vitest --project style-browser`（全部）          | 23 檔；716 passed                                                                                                                            |
| `vitest --project storybook`（全部）              | 90 檔；451 passed、0 失敗                                                                                                                    |
| `pnpm verify:treeshake`                           | PASS。full 75,544 B（上限 77,000）；button-only 10,908 B；lazy-route 11,636 B；motion 13,950 B                                               |
| `pnpm verify-changesets`                          | 通過（6 通過、3 個環境警告、0 失敗）                                                                                                         |
| `check-changes changes/2026-12-09-api-extensions` | 0 錯誤                                                                                                                                       |

基準（`a35a03e`、新測試加入前）：typecheck、lint 通過；unit 136 檔通過、3 檔 skipped（`cli/theme.test.ts` 需要 `dist/`，`*.keyboard` 的 CDP 案例在 jsdom skip），2248 passed、34 skipped。既有測試檔（`DataTable`、`Steps`、`Timeline`、`Modal`、`Drawer`、`Motion`、`Tabs`、`Combobox`、`TenantSwitcher`、`DateRangePicker`、`CollapsibleSection`）相對 `93908c5` 只有新增與 import 行變動，沒有刪改斷言。

## 未驗證範圍

- 其他瀏覽器（Firefox、WebKit）與實際螢幕閱讀器輸出；Chromium 名稱只經 CDP AX tree
- React 19 下的 SSR／hydration（repo dev 依賴為 18.3.1）
- `Drawer` 在沒有 CSS transition 的環境（transitionend 不觸發）時 `keepMounted` 不會進入 `hidden`：與基準「不卸載」同一依賴，Design 4 已記載，未另測

## 解除條件

F1、F2 修正後，把 `trigger-naming.acceptance.keyboard.test.tsx` 的 `review:` 三條與 `keep-mounted.ssr.acceptance.test.tsx` 的 Combobox 一條從 `it.fails` 改回 `it` 且通過（`it.fails` 在修好後會反過來失敗，提醒翻轉），其餘測試不回歸，即可進下一輪驗證。
