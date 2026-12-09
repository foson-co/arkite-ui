# 04 Verify round 01：AdminLayout 版面契約（#23、#24）

verdict: FIX

- 被驗證 commit：`93908c5`（`feat/0.26` HEAD：change A、D、C 全部 slice 含 S6；change B 尚未合併）
- 驗證分支：`verify/c`（自 `93908c5`）；base 對照：`f7eee5f`（Plan 定義的 Build base，以 `git archive` 展開到暫存目錄執行）
- 依據：`00-proposal.md` revision 3（AC-01 到 AC-78，AC-52、AC-59 保留）、`01-design.md` revision 3（3.4、3.5、3.9、R12、R13、I-1 到 I-10、突變建議）
- 驗證者沒有寫這段程式碼；以下測試全部依 AC 撰寫，版面類 AC 一律使用真實 `AdminLayout`（不用 stand-in provider）

## 裁決摘要

**FIX**。76 條 AC：73 條 PASS、3 條 FAIL（AC-10、AC-38、AC-53）。

| #     | 嚴重度 | 摘要                                                                                                                                                          | 影響 AC                                    |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| FIX-1 | 高     | 收合焦點移交在真實瀏覽器完全失效（受控與非受控、Enter／Space／滑鼠點擊），焦點掉到 `<body>`；相對 `f7eee5f` 是回歸，第一批 a11y-naming-click AC-54 同時被打破 | AC-10、AC-38（及 a11y-naming-click AC-54） |
| FIX-2 | 中低   | main 有傳統（佔寬）捲軸時，`BulkActionBar` 中心偏離 main 可視區中心「捲軸寬 ÷ 2」（15px 捲軸偏 7.49px），違反 AC-53 對「main 可視區（扣掉捲軸）」的定義       | AC-53（AC-54 同機制）                      |

## FIX-1：收合焦點移交在真實輸入下失效（回歸）

**位置**：`src/components/admin-layout/AdminLayout.tsx`，`SidebarBrand`：`recordPress`（在 `SidebarToggle` 的 `onClickCapture` 呼叫 `setPresses`）與「每次 commit」的拒絕清除 effect（`if (pendingFocus.current?.from === collapsed) pendingFocus.current = null`）。

**根因**（以暫時插入的 log 確認，已還原）：React 18 在 root 上分別掛 capture 與 bubble 兩個原生 listener。瀏覽器派送的真實 click（鍵盤 Enter／Space 或滑鼠）在兩個 listener 之間有 microtask checkpoint，所以 `onClickCapture` 裡的 `setPresses` 先單獨 commit 一次。那次 commit 時 `collapsed` 還沒變，拒絕清除 effect 就把它當成「請求被拒絕」清掉 `pendingFocus`；接著 bubble 階段的 `onClick` 才真的收合，`[collapsed]` effect 看到的 `pendingFocus` 已是 `null`，不移交焦點，被按的鈕卸載後焦點落到 `<body>`。紀錄順序：`REC expand true` → `E2 false {"target":"expand","from":false}`（清掉）→ `E1 true null`。

既有測試沒抓到：`AdminLayout.keyboard.test.tsx`（change A 的 AC-54 與 C-S1 的受控測試）用 `@testing-library/user-event`，事件由 script `dispatchEvent` 派送，整個派送過程沒有 microtask checkpoint，兩個 listener 的更新被合併成一次 commit。

**重現**（可執行）：

1. `changes/2026-12-09-layout-sticky-sidebar/04-verify/evidence/focus-handoff-real-keys.keyboard.test.tsx`（只用兩邊都有的 API）。複製到受測樹的 `src/components/admin-layout/` 後執行 `pnpm vitest run --project keyboard-browser src/components/admin-layout/focus-handoff-real-keys.keyboard.test.tsx`：
   - `f7eee5f`：`Tests 3 passed (3)`
   - `93908c5`：`Tests 3 failed (3)`（Enter、Space、真實滑鼠點擊：`expected <body> to be <button aria-label="Expand menu">`）
2. 本輪驗收測試 `src/components/admin-layout/layout-contract.acceptance.keyboard.test.tsx`（`pnpm vitest run --project keyboard-browser src/components/admin-layout/layout-contract.acceptance.keyboard.test.tsx`）：4 failed——「AC-38: uncontrolled — Enter／Space／a real mouse click」與「AC-10: accepted — Enter on SidebarToggle…」。
3. 反證：突變 M5（刪掉拒絕清除 effect）時，上述「accepted」與三條 AC-38 全部轉綠、只有拒絕情境轉紅——問題就在這個 effect 與 capture 階段 commit 的互動。

**修正方向**（交開發者決定）：記錄按壓與送出請求要在同一個事件階段完成（例如在 toggle 的 `onClick` 內、呼叫 `setCollapsed` 之前記錄，而不是 `onClickCapture`＋state bump），或把「請求被拒絕」的判斷綁在 `requestCollapsed` 已處理之後的 commit。修正後的回歸測試必須用 `vitest/browser` 的 `userEvent`（Playwright 真實輸入），不能只用 `@testing-library/user-event`。回退路徑：純實作 bug，Verify → Build → Verify。

## FIX-2：傳統捲軸下 `BulkActionBar` 沒有對齊 main 可視區中心

**位置**：`src/components/admin-layout/use-layout-metrics.ts`，`--arkite-layout-inset-right = document.documentElement.clientWidth - rect.right`（main 的 border-box 右緣，含捲軸）；即 Design 3.4 的 inset 公式。

**AC 依據**：Proposal 4 用語「main 可視區：main 的 padding box 扣掉捲軸，左緣 `rect.left + clientLeft`、寬 `clientWidth`」；AC-53「bar 水平中心等於 main 可視區的水平中心（±1px）」。

**重現**：`pnpm vitest run --config changes/2026-12-09-layout-sticky-sidebar/04-verify/cdp/vitest.cdp.config.ts -t AC-53`（此 project 拿掉 Playwright 的 `--hide-scrollbars`，並以 `::-webkit-scrollbar{width:15px}` 讓 macOS 也出現佔寬捲軸，等同 Windows／Linux 桌面的傳統捲軸）：

```
AssertionError: scrollbar=15px barCentre=759.9921875 visibleCentre=752.5: expected 7.4921875 to be less than or equal to 1
```

repo 的 `style-browser` 以隱藏捲軸執行，所以同一 AC 在 CI 條件下通過（`layout-contract.acceptance.style.test.tsx`「AC-53/54」）。sticky 頁首不受影響（它以 padding box 定位，捲軸在 padding box 外）。

**修正方向**：inset-right 改量 main 可視區右緣（`clientWidth - (rect.left + main.clientLeft + main.clientWidth)`），或回 Design 修訂 AC-16 的「main 右緣」與 AC-53 的定義使兩者一致。AC-16 目前的驗收值（1280 寬、無捲軸時 right 為 `0px`）在兩種寫法下都成立。回退路徑：契約（Design 3.4）→ Build → Verify。

## 逐條 AC

完整證據見 `04-verify/ac-status.json`。測試檔：

- `src/components/admin-layout/layout-contract.acceptance.test.tsx`（`unit`，53 個 `it`，含參數化共 76 條）
- `src/components/admin-layout/layout-contract.acceptance.style.test.tsx`（`style-browser`，真實 `AdminLayout`＋真實 stylesheet，76 條）
- `src/components/admin-layout/layout-contract.acceptance.keyboard.test.tsx`（`keyboard-browser`，Playwright 真實鍵盤／滑鼠，11 條；jsdom `unit` 下整檔 skip）
- `src/components/admin-layout/layout-contract.ssr.acceptance.test.tsx`（`// @vitest-environment node`，真 Node `renderToString`＋jsdom `hydrateRoot`）
- `src/components/admin-layout/__fixtures__/layout-contract-base-f7eee5f.json`（在 `f7eee5f` 以同一組情境渲染擷取：aside innerHTML、navbar、subNav、bottomNav、main class、`PageHeader` 非 sticky、`Table`／`DataTable` 布林 `stickyHeader` 的 DOM）
- `changes/…/04-verify/cdp/`（驗證者專用 vitest project：CDP `Accessibility.getPartialAXTree` 取 Chromium 自己的 accname，與捲軸模擬）

| AC                         | 結果 | 摘要                                                                                                                                                                                                                                              |
| -------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 到 AC-09、AC-11      | PASS | slot × variant 12 組、受控／非受控、hook setter；AC-09 fast-check 60 runs                                                                                                                                                                         |
| AC-10                      | FAIL | 拒絕情境（unit 3 條、真實鍵盤 2 條）通過；**接受情境在真實鍵盤失敗**（FIX-1）                                                                                                                                                                     |
| AC-12、AC-13、AC-15、AC-16 | PASS | 真實 `AdminLayout`；p-4／px-0、bottomNav 1280→375（24→96px）、收合 transition 後 64px、rail 72、hidden 0、375 mobile bottom = bottomNav 高；I-3 render 計數不變                                                                                   |
| AC-14、AC-23、AC-40        | PASS | 對 `f7eee5f` 基準逐字比對（8 組 `AdminLayout` 設定含收合；main 只多 `scroll-pt-[…]` 一個 class）                                                                                                                                                  |
| AC-17、AC-18、AC-51        | PASS | 無 `ResizeObserver` 時全文件無 `--arkite-*`；SSR 無錯誤、無 inline 變數、hydrate 無 mismatch（sanity：竄改 server HTML 時 6 個 console.error，測試會紅）；瀏覽器內 hydrate 後變數出現                                                             |
| AC-19、AC-68               | PASS | `pnpm typecheck`（既有 type test）＋`@deprecated` JSDoc 原文檢查                                                                                                                                                                                  |
| AC-20 到 AC-28             | PASS | DOM 順序、捲動後 input rect 不變（classic、rail）、函式參數、null／undefined／false、`classNames.sidebarHeader`、名稱與說明、`mergeDescribedBy` 順序、四種非單一元素各警告一次；AC-28 fast-check 80 runs（含同頁兩個 `AdminLayout`）              |
| AC-29 到 AC-37             | PASS | 真實 hover（300ms 前後）、真實 Tab 立即顯示、真實滑鼠點擊不因 focus 顯示、Escape 不 preventDefault 且之後不重現、移到 popup 保持、離開 ≤160ms 消失、收合／rail 兩行內容、viewport 底部夾擠、四種關閉觸發、最多一個（property）、touch 與 disabled |
| AC-38                      | FAIL | onNavigate、window.open、renderLink 參數鍵、aria-current、`useSidebar()` keys 通過；**第一批收合焦點移交在真實輸入下失效**（FIX-1）                                                                                                               |
| AC-39、AC-71               | PASS | `pnpm verify:treeshake` PASS；`bundle-isolation.txt`、`llms*.txt` 重產後無差異                                                                                                                                                                    |
| AC-41 到 AC-50             | PASS | 4 variant × 3 padding（p-6、p-0、p-4）的黏頂幾何；`<h1>` 位置與非 sticky 相同；tabs；高度在同一 frame 的 RO 步驟內更新；rail 公式；scrollIntoView 與真實 Shift+Tab；computed 樣式、`elementFromPoint`、Modal；`AdminLayout` 外；兩個頁首          |
| AC-53                      | FAIL | 隱藏捲軸（CI）時通過；傳統捲軸時偏 7.49px（FIX-2）                                                                                                                                                                                                |
| AC-54 到 AC-58             | PASS | 收合 transition 後、rail、375×700＋bottomNav（bar 底 = nav 頂 − 24）、`AdminLayout` 外、`bottom-20` 內外皆勝出。AC-54 在傳統捲軸下與 FIX-2 同機制                                                                                                 |
| AC-60 到 AC-67、AC-69      | PASS | computed overflow／top（外 0、內 −24／0／−16、有頁首 H−24）；Table、DataTable × 3 padding 黏在頁首底緣與 main 頂緣；警告；`wrapperProps` 四屬性；布林模式對基準                                                                                   |
| AC-70、AC-72 到 AC-78      | PASS | api-report 差異逐行對照；DESIGN／Accessibility.mdx／MIGRATION／changeset 人工核對；storybook 2 檔 18 通過；`verify-changesets`、focus-source、registry 通過                                                                                       |

**真實瀏覽器語意（CDP）**：`toHaveAccessibleName/Description` 與 Playwright ariaSnapshot 是 JS accname 近似。本輪另以 CDP `Accessibility.getPartialAXTree` 取 Chromium 自己的計算（`04-verify/cdp/accname-and-scrollbar.cdp.test.tsx`，6 條通過）：classic 項目 name「門市」、description「管理門市與營業時間」；renderLink＋consumer `aria-describedby` 的 description 為「Consumer note 管理門市與營業時間」（consumer 在前）；**收合項目**的 name 仍是 label；rail 群組 name／description；以真實 Tab 開啟的 popup 在 AX tree 為 `ignored: true`；`sidebarHeader` input name 正確。change B 的 `getAXName` 指令不在此 base，故直接用 CDP。

## 協調者指定檢查

| 項目                                    | 結果                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| (a) C-S3 首次 `setHeight` 被丟棄        | **不是 FIX**。在 rAF callback 內 mount，於同一 frame（另一個 rAF 尚未執行）由 mount 後建立的 `ResizeObserver` 讀取：`--arkite-sticky-top` 已等於頁首高度、main computed `scroll-padding-top` 等於該值。RO 在 layout 後、paint 前派送，所以第一個繪製的 frame 已有正確值，不會跳動（style 測試「C-S3 note」）。頁首自身的負 margin 只依賴 `--arkite-main-padding-*`，由 `AdminLayout` 的 layout effect 同步寫入 |
| (b) C-S1 焦點移交與受控拒絕（真瀏覽器） | 拒絕情境通過；接受情境與非受控**失敗**，見 FIX-1                                                                                                                                                                                                                                                                                                                                                               |
| (c) AC-67 inert class                   | **觀察 O-1，不是 FIX**。DOM 與 `f7eee5f` 的唯一差異是 `<thead>` 多一個 `[table[data-sticky-header][data-sticky-header=page]_&]:top-[…]` class；布林模式 `data-sticky-header="true"`、computed `top` 為 `0px`（`AdminLayout` 內有 sticky 頁首與變數時亦然）、wrapper `overflow-y: auto`、thead 黏在 wrapper 頂端，行為與 base 相同                                                                              |
| (d) bundle                              | `verify:treeshake` PASS、I-8 通過。full：`f7eee5f` 69,830 B → `93908c5` 73,369 B gzip（+3,539 B，含同區間 change D；上限 77,000，95.3%）；button-only 10,843 B、lazy-route 11,573 B 不變；motion 13,635 → 13,689 B。I-8 突變（`Table` import `admin-layout-context`）→ `✗ I-8 … Table pulls in …admin-layout-context.ts; DataTable pulls in …`，檢查不空轉                                                     |
| (e) A 的 `ALLOWED_DELTAS` stale 檢查    | 有效。突變 M19（移除 `TableHeader` 的 page class）時 `a11y-naming-click.structure.test.tsx` 失敗；此時 shape 已等於 0.25.0 基準，唯一可能的失敗來源就是 stale 檢查                                                                                                                                                                                                                                             |

## 突變測試

每個突變只在本機暫時套用、跑對應測試、以原檔還原（`git status` 確認 production 檔無殘留）。腳本：暫存目錄 `verify-c/mutate.py`。

| #   | 突變                                                | 結果                                                                                         |
| --- | --------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| M1  | thead `top` 去掉 `− --arkite-main-padding-top`      | KILLED（style 9 條：AC-60、AC-61、AC-62）                                                    |
| M2  | `PageHeader` `top` 改 `top-0`（去掉 padding 補償）  | KILLED（style 17 條：AC-41、AC-45、AC-47…）                                                  |
| M3  | main 拿掉 `scroll-padding-top` class                | KILLED（style 5 條 AC-44、AC-46；unit 8 條 AC-14）                                           |
| M4  | 註冊表 first-wins 失效（每個頁首都寫）              | KILLED（AC-49 兩條）                                                                         |
| M5  | 拒絕時不清除 pending focus                          | KILLED（unit AC-10 兩條、keyboard 拒絕一條）                                                 |
| M6  | `BulkActionBar` 忽略 left／right inset              | KILLED（AC-53、AC-54 三條）                                                                  |
| M6b | `BulkActionBar` 忽略 bottom inset                   | KILLED（AC-55）                                                                              |
| M7  | 說明 `span` 移除                                    | KILLED（unit 6 條含 AC-28 property；CDP 4 條）                                               |
| M8  | popup 拿掉 `aria-hidden`                            | KILLED（style AC-29；CDP AC-29 `ignored`）                                                   |
| M9  | 滑鼠點擊取得焦點也開 popup（忽略 `:focus-visible`） | KILLED（keyboard AC-30 click）                                                               |
| M10 | `cloneElement` 合併順序顛倒                         | KILLED（unit AC-26；CDP AC-26）                                                              |
| M11 | `request` 相同值也呼叫 callback                     | KILLED（AC-09 property）                                                                     |
| M12 | `--arkite-sticky-top` 寫在頁首自己身上              | KILLED（style 17 條 AC-44、AC-45、AC-60、AC-61）                                             |
| M13 | 說明元素改為兄弟位置                                | KILLED（style「I-6/I-9 (AC-25)」版面不變；unit AC-25／AC-28 未抓到，屬預期：語意仍正確）     |
| M14 | `'page'` 保留 `overflow-auto`                       | KILLED（style 13 條；unit AC-60）                                                            |
| M15 | hover 延遲 0ms                                      | KILLED（AC-29）                                                                              |
| M16 | touch 不過濾                                        | KILLED（AC-37；首輪存活，原因是 beforeEach 的 viewport resize 晚到而讓測試空轉，已修測試）   |
| M17 | `'page'` 仍套用 `tabIndex`／`role`／`aria-*`        | KILLED（AC-69）                                                                              |
| M18 | `useLayoutMetrics` 在 server 也用 `useLayoutEffect` | KILLED（node SSR 兩條）                                                                      |
| M19 | 移除 page thead class（A 的 stale 檢查）            | KILLED（structure test）                                                                     |
| M20 | popup 不夾擠到 viewport                             | KILLED（AC-35；首輪存活，原因是測試的 popup 不夠高、沒有真的需要夾擠，已修測試並加前提斷言） |
| M21 | popup 不因 window scroll／resize 關閉               | KILLED（AC-36）                                                                              |
| M22 | main padding 變數不寫入                             | KILLED（style 35 條）                                                                        |
| I-8 | `Table` import `admin-layout-context`               | KILLED（`verify:treeshake` I-8 ✗）                                                           |
| SSR | sanity：hydrate 時竄改 server HTML                  | KILLED（6 個 console.error）                                                                 |

## 對抗式審查其他發現（觀察，不擋）

- **O-1** AC-67／Design I-9：布林 `stickyHeader` 的 thead 多一個 inert class（見上）。建議 Design I-9 與 AC-67 文字改為「除 thead 的 page 模式 class 外」，或維持現狀並在 `ALLOWED_DELTAS` 註記（已有）。
- **O-2** 既有 `keyboard-browser` 焦點測試（change A AC-54、C-S1）用 `@testing-library/user-event`，script 派送不會產生 capture／bubble 間的 microtask，正是 FIX-1 漏網原因。建議凡驗證「點擊後焦點」者改用 `vitest/browser` 的 `userEvent`。
- **O-3** classic 收合時，預設登出項目（`SidebarFooter` 內、沒有 icon）hover／focus 都沒有提示（實測 hover 0 個 popup，同條件下導覽項目 1 個）。AC-33 文字限於導覽項目（含 renderLink、external），故不列 FIX；但 Proposal 3.1 non-goal 寫「收合提示會讓它在 hover／focus 時可辨識」，與實作不符，需 Proposal 澄清或另開 change（可與 non-goal 的「靜止時看不到」合併處理）。
- **O-4** bundle headroom：full 73,369／77,000（剩 3.6 KB）。
- **O-5** AC-65「`DataTable` 含有 `Column.pinned` 時亦同」：實作依 Design 3.9，只在 `minWidth` 存在時發 `page-sticky-with-min-width`；`pinned` 而無 `minWidth` 時只發既有 `pinned-without-min-width`。AC 文字有兩種讀法，建議 Proposal 澄清。
- **O-6** `.changeset/layout-sticky-sidebar.md` 寫 `navbarStart`，實際 slot 是 `navbarLeft`（文件錯字，影響 consumer 照抄）。
- **O-7** AC-46 的 Shift+Tab 放在 `style-browser`（Playwright 真實鍵盤）而非 AC 文字寫的 `keyboard-browser`：`keyboard-browser` 不載入 stylesheet，sticky 不成立，該處無法驗收。

## 既有測試回歸

| 指令                                                                                                                       | 結果                                                                               |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm typecheck`、`pnpm lint`、`pnpm format:check`                                                                         | 通過                                                                               |
| `pnpm test`（`unit`）                                                                                                      | 131 檔通過、1 檔 skip（本輪 keyboard 檔在 jsdom 整檔 skip）；2150 通過、12 skipped |
| `pnpm vitest run --project keyboard-browser`                                                                               | 14 檔：既有 13 檔全過；本輪檔 4 失敗（FIX-1）                                      |
| `pnpm vitest run --project style-browser`                                                                                  | 22 檔：既有 21 檔全過；本輪檔 76 通過（AC-37 修測試後重跑）                        |
| `pnpm vitest run --project storybook src/stories/layout/AdminLayout.stories.tsx src/stories/layout/PageHeader.stories.tsx` | 2 檔、18 通過（含 `StickyInAdminLayout`、`NavDescriptions` play 與 axe）           |
| `pnpm vitest run --config changes/2026-12-09-layout-sticky-sidebar/04-verify/cdp/vitest.cdp.config.ts`                     | 7 條：6 通過、1 失敗（FIX-2）                                                      |
| `pnpm verify:treeshake`                                                                                                    | PASS                                                                               |
| `pnpm verify-changesets`                                                                                                   | 通過（3 個環境警告）                                                               |

既有測試沒有回歸；兩個 FIX 都由本輪新增的驗收測試抓到。

## 未驗證範圍

- Safari、Firefox（R3：`scroll-padding-top` 與焦點捲動只在 Chromium 驗）。
- RTL 的 popup 位置（Design 3.7 有 `direction: rtl` 分支，AC 未要求，未測）。
- 真實觸控裝置：AC-37 以合成 `PointerEvent`（`pointerType: 'touch'`）驗證，並以同路徑的 mouse 當正控制組。
- SSR 首次繪製偏移（R1，設計上接受）。
- 真實 Windows 捲軸：FIX-2 以 Chromium 的 `::-webkit-scrollbar` 佔寬捲軸模擬。

## 下一步

FIX-1 回 Build（純實作）；FIX-2 回 Design 3.4（inset-right 定義）再 Build，或由協調者決定以澄清 AC-53／AC-16 收窄。README 狀態依 change-lifecycle 應由協調者退回 `implementing`。修正後 round-02 需重跑本輪四個測試檔、CDP project 與 evidence 檔。
