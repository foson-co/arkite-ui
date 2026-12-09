# 04 Verify round-02：SHIP

verdict: SHIP

- 被驗證 commit：`5cab0bf`（`feat/0.26` HEAD；含 round-01 修正 `a20b544`（合併 `a169781`）與 `b6b8cca` 建置紀錄，以及 change C 的 round-01 修正）。驗證分支 `verify/b`（重設到 `feat/0.26`，round-01 的 `a54ce04` 已在其中）
- 驗證者：獨立 agent，沒有參與修正
- 範圍：round-01 F1、F2 的修正（`src/utils/trigger-naming.ts` 的 `hasLabel`、新 `src/utils/use-has-label.ts`、`src/utils/use-isomorphic-layout-effect.ts`、`Combobox`／`DateRangePicker`／`TenantSwitcher` 的接線）＋全部 78 條 AC 的回歸

## 結論

F1、F2 都已修正，可執行證據如下；78 條 AC 維持 PASS；沒有新的 FIX。

## round-01 的 `it.fails` 翻轉

`git diff a54ce04 a20b544` 只動這 4 條的 `it.fails` → `it` 與 prettier 重排，斷言內容逐字未變：

- `src/components/date-picker/trigger-naming.acceptance.keyboard.test.tsx` 的 `review: id with no <label>` 三條（Combobox、DateRangePicker calendar、TenantSwitcher）
- `src/components/modal/keep-mounted.ssr.acceptance.test.tsx` 的 `Combobox renders to a string with no console.error`

四條在本輪都通過。

## F1 再驗證（本輪新增的測試，驗證者撰寫）

| 檔案                                                                             | project                               | 內容                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/date-picker/trigger-naming.round02.acceptance.keyboard.test.tsx` | keyboard-browser（CDP）               | 三元件 ×：只有 `id`、沒有 `<label>` → 名稱為值一次；不帶 label 的 `FormField`＋`FormControl` → 值一次；`id`＋`<label for>` 經 `renderToString`＋`hydrateRoot` → 「欄位 值」，hydration 無 `console.error`／`onRecoverableError`；`<label>` 之後才出現（再 render）→ 升級為「標籤 值」，移除 → 回到值；無閃爍（見下） |
| `src/components/date-picker/trigger-naming.hydration.acceptance.test.tsx`        | unit（jsdom）                         | 三元件 × 有 label／不帶 label 的 FormField：server HTML 的 trigger 是基準的「只有值」形式（沒有自我參照），hydration 無 `console.error`／`onRecoverableError`，有 label 時 mount 後 `aria-labelledby` 以 `fld` 開頭、名稱以「欄位 」開頭                                                                             |
| `src/components/date-picker/trigger-naming.ssr.acceptance.test.tsx`              | unit（`// @vitest-environment node`） | 真正沒有 DOM 的 server pass：三元件有 label／不帶 label 的 FormField 都沒有 `console.error`，consumer `id` 在 `<button>` 上，任何 `aria-labelledby` 都不含 `fld` 或第二個 token                                                                                                                                      |

Chromium（getAXName）結果：

| 情境                                             | Combobox        | DateRangePicker calendar           | TenantSwitcher  |
| ------------------------------------------------ | --------------- | ---------------------------------- | --------------- |
| 只有 `id`，沒有 label                            | 台灣            | 2026-12-01 ~ 2026-12-09            | Acme            |
| 不帶 label 的 FormField＋FormControl             | 台灣            | 2026-12-01 ~ 2026-12-09            | Acme            |
| `id`＋`<label for>`，hydration 前（server HTML） | 台灣            | 欄位                               | 欄位            |
| 同上，hydration 後                               | 欄位 台灣       | 欄位 2026-12-01 ~ 2026-12-09       | 欄位 Acme       |
| label 之後才出現並 re-render                     | 後來的標籤 台灣 | 後來的標籤 2026-12-01 ~ 2026-12-09 | 後來的標籤 Acme |

**無閃爍**：以 `createRoot().render()`（不經 `act`）讓 React 自行排程，(1) `MutationObserver` 在插入 trigger 那個 task 結束後的 microtask（瀏覽器還不能 paint）讀到的 `aria-labelledby` 已以 `nf` 開頭；(2) 之後每個 `requestAnimationFrame`（paint 前）讀到的值都相同。名稱升級發生在第一次 paint 之前。

## F2 再驗證

`Combobox` 改用 `src/utils/use-isomorphic-layout-effect.ts`。node 環境 `renderToString` 無 `console.error`：round-01 的 Combobox 一條、本輪 `trigger-naming.ssr.acceptance.test.tsx`、實作者擴充的 `src/components/date-picker/ssr.test.tsx` 都通過。

註：在 jsdom 或瀏覽器裡呼叫 `renderToString` 時 `window` 存在，isomorphic helper 會走 `useLayoutEffect`，React 會在那一輪印警告。這是測試環境的假象（真實 SSR 沒有 `window`），所以本輪的 hydration 測試只在 hydration 時監看 `console.error`，server pass 一律在 node 環境驗證。

## 突變

round-01 的 42 個突變（M34 錨點依新程式碼更新）全部重跑，加上 6 個新突變，共 48 個：46 個被抓到，2 個（M03、M46）為等價突變。新突變對應協調者指定：還原 `hasLabel` 條件（M41）、`useHasLabel` 初值 `true`（M42，server HTML 出現自我參照且 hydration 不一致）、`Combobox` 改回 `useLayoutEffect`（M43）。

| ID   | 突變                                                            | project          | 結果         | 失敗的測試（節錄）                                                                                                            | 備註                                |
| ---- | --------------------------------------------------------------- | ---------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| M01  | controlled expansion ignores the prop                           | unit             | **KILLED**   | AC-01: expandedRows={a} expands a only；AC-02: controlled click -> one call with a new Set {a,b}; sc                          |                                     |
| M02  | toggleExpand mutates the consumer Set in place                  | unit             | **KILLED**   | AC-02: controlled click -> one call with a new Set {a,b}; sc；AC-02: a second click before the prop changes still reports     |                                     |
| M03  | updateExpanded also writes internal state in controlled mode    | unit             | **SURVIVED** | —                                                                                                                             | 等價突變（round-01 觀察 2）         |
| M04  | expandOnRowClick does not filter interactive targets            | unit             | **KILLED**   | AC-08: inner button, chevron (exactly once), selection check；AC-08: a click from a portal opened from the row does not to    |                                     |
| M05  | row keydown handled from any descendant                         | unit             | **KILLED**   | AC-09: rows are tabindex=0, cursor-pointer + inset ring, no                                                                   |                                     |
| M06  | onRowClick called before toggling (D2 order)                    | unit             | **KILLED**   | AC-10: with onRowClick, one qualifying click/key toggles onc                                                                  |                                     |
| M07  | DataTable keepMounted rows rendered visible (no hidden)         | unit             | **KILLED**   | AC-12: every row on the page renders a hidden expanded row; ；AC-13 [property]: visible expanded rows == set ∩ page; aria-    |                                     |
| M08  | aria-controls only while expanded under keepMounted             | unit             | **KILLED**   | AC-12: every row on the page renders a hidden expanded row;                                                                   |                                     |
| M09  | wrapperProps overrides the sticky testid order (internal wins)  | unit             | **KILLED**   | AC-15: stickyHeader=true merges data-testid with consumer ke；AC-15: stickyHeader=page merges data-testid with consumer ke    |                                     |
| M10  | page mode forwards focus keys                                   | unit             | **KILLED**   | AC-96: page mode drops tabindex/role/aria-label, keeps data-                                                                  |                                     |
| M11  | expandOnRowClick without expandable: no warning                 | unit             | **KILLED**   | AC-11: no renderExpandedRow -> inert, no tabindex, one dev w；AC-11: expandable={false} -> inert, no tabindex, one dev war    |                                     |
| M12  | Steps ignores explicit status                                   | unit             | **KILLED**   | AC-22: explicit status wins, others derive (complete, warnin；AC-23: warning/destructive dots — colors, distinct svg icons    |                                     |
| M13  | connector colored by the next step                              | unit             | **KILLED**   | AC-21: without status, dot/label/connector classes follow cu；AC-24 [property]: n-1 connectors; connector i colored by eff    |                                     |
| M14  | connector back to index < currentStep                           | unit             | **KILLED**   | AC-24 [property]: n-1 connectors; connector i colored by eff                                                                  |                                     |
| M15  | aria-current always on the <li>                                 | unit             | **KILLED**   | AC-24 [property]: n-1 connectors; connector i colored by eff；AC-25: aria-current on the link/button for interactive steps    |                                     |
| M16  | sr-only status text removed                                     | unit             | **KILLED**   | AC-22: explicit status wins, others derive (complete, warnin；AC-26 (en): sr-only status text after the label; dot aria-hi    |                                     |
| M17  | withItemAttrs overrides consumer aria-current                   | unit             | **KILLED**   | AC-28: Fragment / string / array / consumer aria-current are                                                                  |                                     |
| M18  | CollapsibleSection keepMounted content not hidden               | unit             | **KILLED**   | AC-40: content rendered from the first render (defaultOpen=f；AC-46: random open/close -> probe mounts once, never unmount    |                                     |
| M19  | CollapsibleSection headingLevel ignored                         | unit             | **KILLED**   | AC-42: headingLevel=2 wraps only the toggle button；AC-42: headingLevel=3 wraps only the toggle button                        |                                     |
| M20  | CollapsibleSection description back in the name                 | unit             | **KILLED**   | AC-43: description is the description, not the name; visible                                                                  |                                     |
| M21  | Modal keepMounted closed not hidden                             | unit             | **KILLED**   | AC-44: closed at mount -> hidden dialog in body, no scroll l；AC-45: open -> as without keepMounted; close -> hidden after    |                                     |
| M22  | Drawer keepMounted closed not hidden                            | unit             | **KILLED**   | AC-44: closed at mount -> hidden dialog in body, no scroll l；AC-45: open -> as without keepMounted; close -> hidden after    |                                     |
| M23  | AnimatedModal keepMounted never hidden                          | unit             | **KILLED**   | AC-44: closed at mount -> hidden dialog in body, no scroll l；AC-45: open -> as without keepMounted; close -> hidden after    |                                     |
| M24  | dialog rendered on the SSR pass (useHasMounted always true)     | unit             | **KILLED**   | AC-47: Modal renders without throwing, without content, with；AC-47: Drawer renders without throwing, without content, wit    |                                     |
| M25  | forceMount takes precedence over keepMounted                    | unit             | **KILLED**   | AC-49: both given -> keepMounted wins (either direction)                                                                      |                                     |
| M26  | forceMount not warned                                           | unit             | **KILLED**   | AC-49: forceMount alone behaves the same and warns once via                                                                   |                                     |
| M27  | EmptyState headingLevel ignored                                 | unit             | **KILLED**   | AC-60: headingLevel=2 -> <hN>, same class as the default <h3；AC-60: headingLevel=4 -> <hN>, same class as the default <h3    |                                     |
| M28  | Alert headingLevel ignored                                      | unit             | **KILLED**   | AC-61: headingLevel=2 -> <hN> with the <p> class；AC-61: headingLevel=3 -> <hN> with the <p> class                            |                                     |
| M29  | ConfirmDialog back to <h3>                                      | unit             | **KILLED**   | AC-62: ConfirmDialog title is an <h2> (id + class kept) nami；AC-62: DeleteConfirmDialog title is an <h2> (id + class kept    |                                     |
| M30  | alert.dismiss reverts to the literal                            | unit             | **KILLED**   | AC-65 (zh-TW): close button name = alert.dismiss；AC-65 (override): close button name = alert.dismiss                         |                                     |
| M31  | ErrorBoundary fallback back to the literal                      | unit             | **KILLED**   | AC-64 (zh-TW): empty message -> locale emptyState.unexpected；AC-64 (override): empty message -> locale emptyState.unexpec    |                                     |
| M32  | popup aria-labelledby -> trigger id (rev 2 design)              | keyboard-browser | **KILLED**   | AC-78: popup via 'aria-label' -> "'國家'", never the value；AC-78: popup via '<label for> with an aria-hidden aster…' ->      |                                     |
| M32j | popup aria-labelledby -> trigger id (rev 2 design), jsdom suite | unit             | **KILLED**   | AC-76: IDREFs resolve; popup never references the trigger; h；AC-76: the label text is read at open time (later label edit    |                                     |
| M33  | labelText keeps the aria-hidden asterisk                        | unit             | **KILLED**   | AC-76: IDREFs resolve; popup never references the trigger; h                                                                  |                                     |
| M33b | labelText keeps the aria-hidden asterisk (Chromium)             | keyboard-browser | **KILLED**   | AC-78: popup via '<label for> with an aria-hidden aster…' ->；AC-78: popup in FormField is the field label                    |                                     |
| M34  | aria-label only still outputs aria-labelledby={valueId}         | unit             | **KILLED**   | AC-91: aria-label / aria-labelledby on the trigger, not the ；AC-92: aria-label -> trigger name "切換租戶 Acme", root without |                                     |
| M35  | aria-invalid ignores the consumer value                         | unit             | **KILLED**   | AC-91: aria-describedby="hint" + errorMessage -> [hint, erro；AC-94: FormField + FormControl + errorMessage -> name starts    |                                     |
| M36  | TenantSwitcher forwards naming attrs to the root as well        | unit             | **KILLED**   | AC-92: aria-label -> trigger name "切換租戶 Acme", root without ；AC-92: id + <label for> and aria-labelledby follow the same |                                     |
| M37  | DateRangePicker calendar leaves naming attrs on the root        | unit             | **KILLED**   | AC-90: id + <label for> -> trigger id, root has none, name "；AC-91: aria-label / aria-labelledby on the trigger, not the     |                                     |
| M38  | Combobox multi aria-selected back to highlight                  | unit             | **KILLED**   | AC-77: multiple -> aria-selected == chosen, independent of t                                                                  |                                     |
| M39  | search input without aria-label                                 | unit             | **KILLED**   | AC-76: IDREFs resolve; popup never references the trigger; h                                                                  |                                     |
| M40  | consumer aria-describedby dropped                               | unit             | **KILLED**   | AC-91: aria-describedby="hint" + errorMessage -> [hint, erro；AC-94: FormField + FormControl + errorMessage -> name starts    |                                     |
| M41  | hasLabel condition reverted (id alone always self-references)   | keyboard-browser | **KILLED**   | Combobox inside a label-less FormField keeps the baseline na；DateRangePicker calendar inside a label-less FormField keeps    | round-02 新增                       |
| M42  | useHasLabel starts true (server/hydration self-reference)       | unit             | **KILLED**   | Combobox with id + <label for>: no console.error, no self re；DateRangePicker calendar with id + <label for>: no console.e    | round-02 新增                       |
| M43  | Combobox back to a plain useLayoutEffect                        | unit             | **KILLED**   | Combobox with id + <label for>: no console.error, no self re；Combobox in a label-less FormField: no console.error, no sel    | round-02 新增                       |
| M44  | useHasLabel checks only once (deps [])                          | keyboard-browser | **KILLED**   | combobox: a <label> added later, then a re-render -> upgrade；drp: a <label> added later, then a re-render -> upgrades; re    | round-02 新增                       |
| M45  | TenantSwitcher drops the consumer id when unlabelled            | keyboard-browser | **KILLED**   | ts: id + <label for> after SSR + hydration -> "label value",；ts: a <label> added later, then a re-render -> upgrades; rem    | round-02 新增                       |
| M46  | useHasLabel upgrade in a passive effect (may paint first)       | keyboard-browser | **SURVIVED** | —                                                                                                                             | round-02 新增；實務上等價（觀察 2） |

## 程式碼審查

- `useHasLabel`：初值 `false`，server 與第一次 client render 輸出相同屬性，hydration 一致（M42 抓到初值 `true` 的不一致）；不帶 deps 的 isomorphic layout effect 每次 commit 重讀 `labels.length`，`setState` 相同值時 bail out，不會無限 render；label 之後才出現時，下一次 re-render 就升級（M44 抓到只讀一次）
- `TenantSwitcher`、`DateRangePicker` 沒有 label 時仍把 consumer `id` 留在 trigger 上（`<label for>` 要靠它找到 trigger；M45 抓到拿掉的情況）。input variant 的 `calendarTriggerRef` 為 null，`hasLabel` 恆為 false，行為不變
- 沒有發現影響正確性、安全或 AC 的新問題

## 觀察（不擋 SHIP）

1. **hydration 前的名稱**：`id`＋`<label for>` 時，`DateRangePicker` calendar 與 `TenantSwitcher` 的 server HTML 讓 trigger 帶 `id`、沒有 `aria-labelledby`，在 JS 載入前 Chromium 只唸 label「欄位」（不含值）；hydration 後立刻變成「欄位 值」。基準時 `id` 在根 `div`，名稱是值。這是暫態、不重複唸值，屬可接受
2. **M46（升級改用 passive effect）存活**：Chromium 裡 React scheduler 在同一個 macrotask 內接著跑 passive effects，所以就算改成 `useEffect`，升級也在 paint 前完成，測試觀察不到差別。實作使用 isomorphic layout effect（已讀程式碼確認），符合「paint 前」的要求；此突變列為實務上等價
3. label 由 React 樹外的程式加入、而元件之後沒有再 render 時，名稱要等下一次 render 才升級（`use-has-label.ts` 的 JSDoc 已寫明）

## 檢查（CI 形式）

| 指令                                                                                                                                 | 結果                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck && pnpm lint && pnpm test && npx vitest run --project keyboard-browser --project style-browser`（一個指令，CI 形式） | exit 0。unit：152 檔通過、9 檔 skipped；2522 passed、90 skipped。keyboard-browser＋style-browser：50 檔、1019 passed                                                                                                                                                                                            |
| Vite 依賴重新最佳化                                                                                                                  | 只出現 style-browser 設定的 `optimizeDeps.force` 啟動時「Forced re-optimization of dependencies」一次；沒有「Vite unexpectedly reloaded a test」，沒有檔案因重載失敗。（開發時單獨跑新瀏覽器檔第一次曾因新匯入 `react-dom/server` 觸發重新最佳化而出現 Invalid hook call，重跑即消失；CI 形式的完整執行未發生） |
| `vitest --project storybook`（全部）                                                                                                 | 90 檔、451 passed、0 失敗                                                                                                                                                                                                                                                                                       |
| `pnpm verify:treeshake`                                                                                                              | PASS。full 75,619 B（上限 77,000，round-01 為 75,544，+75 B 為 `useHasLabel`／isomorphic helper）；button-only 10,908 B；lazy-route 11,636 B；motion 13,950 B（`degraded run ✗` 是腳本刻意拿掉 `sideEffects` 的反向檢查，預期失敗）                                                                             |
| build 後生成檔                                                                                                                       | `llms.txt`、`llms-full.txt`、`bundle-isolation.txt`、`api-report.txt` 無差異                                                                                                                                                                                                                                    |
| `pnpm verify-changesets`                                                                                                             | 6 通過、3 個環境警告、0 失敗                                                                                                                                                                                                                                                                                    |
| `check-changes changes/2026-12-09-api-extensions`                                                                                    | 0 錯誤                                                                                                                                                                                                                                                                                                          |

## 未驗證範圍

同 round-01：Firefox／WebKit、實際螢幕閱讀器、React 19 下的 SSR。
