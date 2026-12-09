# 04 Verify round 02：AdminLayout 版面契約（#23、#24）

verdict: SHIP

- 被驗證 commit：`50ab60f`（`feat/0.26`，含 `d7c7829` 合併的 `fix/c-round01`：`2ef0899` FIX-1、`4d08ffb` FIX-2＋捲軸實例、`c8b2091` O-3、`e1552cc` SSR、`37581cf` O-6；change B 已在整合分支上）
- 依據：`00-proposal.md`、`01-design.md`、`02-plan.md` revision 4（AC-33 涵蓋預設登出項目；Design 3.4 inset 改以 main 可視區量測、R14）
- 驗證者沒有寫這些修正。round-01 的測試檔不改斷言重跑，另加 round-02 測試。

## 結論

76 條 AC 全部 PASS。round-01 的 FIX-1、FIX-2 都已用獨立測試確認修好，O-3、O-6 也已處理。新舊突變共 29 個，全部被抓到。

## FIX-1 複驗（AC-10、AC-38、第一批 AC-54）：已修好

- 修法：`SidebarToggle` 改用 `onClick`，在同一個 handler 裡先記錄按壓、再呼叫 `setCollapsed(true)`。按壓紀錄和收合因此落在同一次 commit。
- 以下全部用 `vitest/browser` 的 `userEvent`（Playwright 真實輸入）在 `keyboard-browser` 驗證，`layout-contract.acceptance.keyboard.test.tsx` 共 17 條通過：
  - 非受控：Enter、Space、真實滑鼠點擊都會把焦點移到品牌展開鈕，再按一次會移回 toggle。
  - 受控接受：Enter、Space、真實點擊，兩個方向都會移交焦點。
  - 受控拒絕：鍵盤和真實點擊時焦點都留在 toggle；之後由 prop 收合，焦點也不移動。
  - 連續按壓：Enter×2、Space×2、Enter×3，焦點都跟著最後一次實際生效的狀態走。
  - 程式化 `setSidebarCollapsed`：即使剛做過真實按壓、或焦點正在 toggle 上，焦點都不移動。
- round-01 的 evidence 檔已被開發者收進 `src/`，在 HEAD 跑 3 條全過。
- 突變 N1（改回 `onClickCapture`）讓 7 條轉紅；M5（刪掉拒絕清除 effect）讓拒絕情境轉紅。

## FIX-2 複驗（AC-16、AC-53、AC-54）：已修好

- 修法：`inset-left` 改成 `rect.left + clientLeft`，`inset-right` 改成 `clientWidth − (visibleLeft + main.clientWidth)`。
- 新增 `layout-contract.acceptance.scrollbar.style.test.tsx`，12 條通過。
  - 範圍：LTR 和 RTL 各 4 種側欄（classic、collapsed、rail、hidden）。驗 inset 等於 main 可視區邊界、BulkActionBar 中心誤差 ≤1px、sticky 頁首橫跨可視區（AC-41）、提示出現在項目的行尾側（RTL 時在左側）。
  - 每條都先斷言捲軸真的佔寬 15px；RTL 另斷言 `clientLeft` 等於捲軸寬加左框線。
- round-01 的 CDP project 這次 7 條全過，AC-53 那條原本失敗。
- 突變 N2（改回 `rect.right`）和 N5（`inset-left` 不加 `clientLeft`，只在 RTL 出錯）各讓 4 條轉紅。

## 新的捲軸實例（`vitest.config.ts`）

- `vitest list --filesOnly` 的結果：
  - `style-browser (chromium)` 有 23 檔，排除了 `*.scrollbar.style.test.tsx`。
  - `style-browser (chromium, scrollbars)` 有 2 檔：開發者的 `AdminLayout.scrollbar.style.test.tsx` 和本輪新增的檔。
  - 23＋2＝25，等於 repo 裡全部的 `*.style.test.tsx`，沒有重複，也沒有漏掉。
- CI 的指令原樣是 `--project keyboard-browser --project style-browser`，兩個 style 實例都會跑（19＋23＋2 檔）。
- 捲軸實例確實有佔寬捲軸：兩個檔都有前提斷言，捲軸寬為 15，不是 0。
  - 只拿掉 `--hide-scrollbars` 時，macOS 是 overlay 捲軸，寬度為 0；必須再加 `::-webkit-scrollbar` 樣式才會佔寬，兩檔都有加。

## O-3（rev 4 的 AC-33）、SSR、O-6

- 收合時，預設登出項目在鍵盤焦點下會顯示「Logout」提示。consumer 用 `sidebarFooter` 傳入的內容不顯示提示，符合 rev 4。突變 N3 會轉紅。
- SSR：node 環境下，含 `stickyHeader="page"` 的 `Table`／`TableEmpty`／`DataTable` 加 sticky 頁首的頁面做 `renderToString`，沒有 console.error。突變 N4（`Table` 改回直接用 `useLayoutEffect`）和 M18b（共用 helper 在 server 端也用 `useLayoutEffect`）都會轉紅。
- changeset 已改成 `navbarLeft`。

## 突變

| 突變                                         | 結果                          |
| -------------------------------------------- | ----------------------------- |
| M1–M17、M19–M22（round-01 那組）             | 全部 KILLED                   |
| M18 → M18b（helper 搬到 `src/utils` 後改寫） | KILLED（SSR 3 條）            |
| N1：FIX-1 改回 `onClickCapture`              | KILLED（keyboard 7 條）       |
| N2：inset-right 改回 `rect.right`            | KILLED（scrollbar 實例 4 條） |
| N3：拿掉登出提示                             | KILLED（AC-33 rev 4）         |
| N4：`Table` 改回 `useLayoutEffect`           | KILLED（node SSR）            |
| N5：inset-left 不加 `clientLeft`             | KILLED（RTL 4 條）            |

每個突變都已還原，production 檔沒有殘留。

## 回歸

| 指令                                                                               | 結果                                                                                                                              |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`、`pnpm lint`、`pnpm format:check`                                 | 通過                                                                                                                              |
| `pnpm test`                                                                        | 141 檔通過、4 檔 skip；2351 通過、44 skipped                                                                                      |
| `pnpm vitest run --project keyboard-browser --project style-browser`（與 CI 相同） | 44 檔、968 條全過。第一次執行有 3 個 keyboard 檔因 Vite 依賴重新最佳化而 reload，匯入失敗（0 條斷言失敗，屬環境問題）；第二次全過 |
| storybook（`AdminLayout`、`PageHeader` stories）                                   | 18 通過                                                                                                                           |
| CDP project（`04-verify/cdp`）                                                     | 7 通過                                                                                                                            |
| `pnpm verify:treeshake`                                                            | PASS，I-8 通過；生成檔沒有差異                                                                                                    |

## 觀察

- **bundle：** full 75,515／77,000 gzip（98.1%，已含 change B），只剩約 1.5 KB 空間，下一個新增 export 的 change 很可能撞到上限。
- **Vite 依賴重新最佳化：** 冷快取時 keyboard-browser 會被 reload。`style-browser` 已設 `optimizeDeps.force`，`keyboard-browser` 沒有。這不是本 change 造成的，但 CI 偶發失敗會由它引起。
- **round-01 的 O-1、O-5 仍維持觀察**（AC-67 的 inert class；AC-65 的 `pinned` 讀法），不擋 SHIP。

## 未驗證範圍

Safari、Firefox；真實觸控裝置；真實 Windows 捲軸（用 `::-webkit-scrollbar` 模擬）。
