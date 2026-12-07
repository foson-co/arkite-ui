# 03 Build：對比與 focus 收尾

based_on_proposal_revision: 2
based_on_design_revision: 2
based_on_plan_revision: 2

- Repository：`arkite-ui`，分支 `feat/contrast-focus`（自 `feat/hover-signals` HEAD `2425b90` 開出；hover-signals 仍在獨立驗證，之後若有修正本分支要 rebase）
- 工作樹：獨立 git worktree（agent 專屬），未 push
- 發版目標：0.25.0（minor，D19）

## 進度

| 切片  | 狀態                  | Commit | 備註                                                                        |
| ----- | --------------------- | ------ | --------------------------------------------------------------------------- |
| S0    | 完成（spike 推翻 D7） | 本節   | baseline、重量測、三項 spike；拋棄式產物在 session scratch，未進 repository |
| S1–S7 | 進行中                | —      | 規格 rev 2（D7 採退路、固定欄限制）後自 S1 繼續                             |

## 開工前 baseline

2026-12-07，於 `2425b90`（工作樹乾淨，`pnpm install --frozen-lockfile`、`pnpm build` 後）。

| 指令                                                                 | 結果                                                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過（0 warning）                                                                     |
| `pnpm typecheck`                                                     | 通過                                                                                  |
| `pnpm test`（`unit`，含 `dist/`）                                    | 通過：105 檔、1591 測試                                                               |
| `pnpm vitest run --project style-browser --project keyboard-browser` | 通過：23 檔、613 測試                                                                 |
| `pnpm format:check`                                                  | 通過                                                                                  |
| `pnpm build`                                                         | 通過                                                                                  |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 965 B、`tokens.js` 1.29 kB、`theme.js` 3.71 kB（brotli）   |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,841、lazy-route 11,543、full 67,510、motion 13,483（gzip bytes） |
| `pnpm verify-changesets`                                             | Failed 0、Warned 3（與 hover-signals 收尾時相同的三個警告）                           |
| `check-changes changes/`                                             | 10 個 lifecycle change，錯誤 0                                                        |

沒有既有失敗。

## S0：重量測

以 hover-signals 合入後的 `src/theme/presets.ts` 重算 Proposal 2.1、2.2、2.4（8-bit，腳本在 session scratch）。hover-signals 沒有改任何 preset token（它的 `--color-secondary-hover` 是 CSS 層的 `color-mix`，`primary-hover-mix` 不在 preset 裡），所以數字與 Proposal 相同（差 ≤ 0.03）：

- `input` 建議值（D8）對 `background`／`card`：最低 ocean light 3.25／3.33；對 `muted` 只有 violet dark 2.99 未達（Proposal 已列為資訊，D9）。
- `link` 建議值（D10）對 `background`／`card`／`muted`：violet dark 6.06／5.62／4.78、ocean light 4.82／4.94／4.52、forest light 4.94／5.04／4.55。
- `ring` 對 `card`／`secondary`：十個主題最低 violet dark 3.57／3.03；`ring` 對 `accent` 五個 preset 1.02–2.89（坑 4 成立）；`accent-foreground` 對 `accent` 最低 neutral light 4.65。

建議值全部成立，不需回到 Proposal。

## S0 spike

拋棄式；測試檔與 config 跑完即刪。

### (1) Radix `DropdownMenu` 的 `:focus-visible`（D7）——**不成立**

做法：`pnpm build-storybook` 出靜態檔（base `2425b90`），以 Playwright 1.58.2 開 `overlay-dropdownmenu--default` 的 `iframe.html`（每個情境一個新頁面），以真指標點 trigger 開選單、真指標移到「Settings」，讀 `:focus` 與 `:focus-visible`；Chromium（headless shell）與 WebKit（快取中的 `webkit-2359`，以 `executablePath` 指定，與 hover-signals S0 相同作法）。另在 `style-browser`（vitest，Chromium）以 testing-library 渲染同樣的選單交叉驗證。

| 情境（Storybook 新頁面）                   | Chromium `:focus-visible` | WebKit `:focus-visible` |
| ------------------------------------------ | ------------------------- | ----------------------- |
| 載入後直接點 trigger，指標移到項目         | **true**                  | **true**                |
| 先點頁面空白處，再點 trigger，指標移到項目 | **true**                  | **true**                |
| 點開、Escape、再點開，指標移到項目         | **true**                  | **true**                |
| 以鍵盤（Tab、Enter）開啟，第一項           | true                      | （未取得）              |

vitest（Chromium）交叉驗證：

| 情境                                          | `:focus-visible` |
| --------------------------------------------- | ---------------- |
| 第一個測試，直接點 trigger，指標移到項目      | true             |
| 先以指標點一個 `<button>`，再點 trigger、移入 | **false**        |
| 先點純文字，再點 trigger、移入                | false            |
| 以鍵盤開啟、方向鍵                            | true             |
| 以鍵盤開啟後改用指標移到別項                  | true             |

原因：Radix 的 trigger 在 `pointerdown` 呼叫 `preventDefault()`（`@radix-ui/react-dropdown-menu` 2.1.16 `index.mjs` 第 74–79 行），trigger 不會以滑鼠取得焦點；選單開啟後 Radix 以程式 `focus()` 內容容器，指標移入時再以程式 `focus()` 項目。瀏覽器對程式移入的 focus 是否算 focus-visible，取決於「前一個 focus 是不是滑鼠造成的」：只有在指標點過**可聚焦元素**之後才是 false，其餘（新頁面、點空白處、重開）都是 true，WebKit 一律 true。

結論：Proposal 坑 7 的前提（「Chromium 對指標操作後由程式移入的 focus 不判定為 focus-visible」）只在部分情境成立。依 D7 的寫法套用 `focusRingTight`，滑鼠使用者在多數情境下也會看到外框跟著游標跑，**AC-18 無法成立**，而且出不出框取決於使用者先前點過什麼，行為不一致。D7 寫明「spike 不成立時退為『Radix 高亮即出框』並回到本表修訂」，AC-18 寫明「S0 spike 不成立時本條改寫，Proposal revision 加一」——這需要上游修訂，Build 不自行改寫。

### (2) `<tr>` 的內縮外框（附錄 A 第 12 列）——成立，另有一個限制

做法：純 HTML（不含元件庫），`overflow: auto` 外層內的 `table`（`border-collapse: separate`，與 `Table` 相同），`tr[tabindex=0]:focus-visible { outline: 2px solid red; outline-offset: -2px }`，真 Tab 聚焦後以 1 image px／CSS px 截圖取四邊中點。另在 `style-browser` 對 `DataTable onRowClick` 的列設同樣的 inline 外框，computed 值為 `solid 2px -2px`。

| 情況                                              | Chromium                                   | WebKit               |
| ------------------------------------------------- | ------------------------------------------ | -------------------- |
| 列在捲動外層內、未超出寬度                        | 四邊都是外框色                             | 四邊都是外框色       |
| 列寬於捲動外層（`minWidth`）                      | 右邊在捲動範圍外（捲過去才看得到，非裁切） | 同左                 |
| 第一欄 `position: sticky` 且有底色（`pinned` 欄） | **左邊被固定欄蓋住**                       | **左邊被固定欄蓋住** |

結論：附錄 A 第 12 列的幾何可行，不需改指示元素。限制：`DataTable` 有固定欄（`Column.pinned`）時，固定欄的儲存格（自帶底色、`sticky` 自成圖層）會蓋住列外框靠固定欄的那一邊。附錄 A 未指定固定欄的放置方式，AC-03 的測試放置以無固定欄為準；此限制列為風險，交 orchestrator 決定是否回寫附錄 A（例如固定欄儲存格在列 `:focus-visible` 時補畫邊）。

### (3) 捲動容器的緊貼外框（附錄 A 第 48–50 列）——成立

`overflow: auto` 的捲動容器（`VirtualList` 的結構）以 `outline-offset: 0` 聚焦，外側 1px 取樣四邊都是外框色（Chromium、WebKit）。外框畫在容器外側 2px，只有在 consumer 把它放進 `overflow: hidden` 且無內距的父層時才會被裁，與既有 `focusRingTight` 的限制相同。

## S0 後的裁決（rev 2）

Wilson，2026-12-07：D7 採下列選項 1（Radix 高亮即出框，AC-18 改寫）；固定欄限制列為已知限制，寫入附錄 A 第 12 列與 `DESIGN.md`。規格升 revision 2。

### 當時列出的選項

D7 需要修訂後才能做 S4；其餘切片（S1、S2、S3、S5、S6）技術上與 D7 無關，但依交辦規則一併暫停。可選方向（供 Proposal revision 參考）：

1. **採 D7 預先寫好的退路「Radix 高亮即出框」**：`DropdownMenu` 四種項目改以 `data-[highlighted]:`（或 `focus:`）套外框，指標與鍵盤一致出框，與 `Combobox`／`CommandPalette`（D7 已定為一律出框）一致；AC-18 改寫為「指標移到的項目也出框」。程式改動量與原 D7 相同。
2. 維持 `focus-visible:`：出不出框取決於先前點過什麼，AC-18 只在部分情境成立。不建議。
3. 自行追蹤輸入方式（`pointermove` 與 `keydown` 設內容容器的 data 屬性）：新增狀態，屬 Design 第 8 節否決過的同類方案（「區分鍵盤與指標來源」），範圍擴大。

另請一併確認 spike (2) 的固定欄限制是否需要回寫附錄 A。

## 實作決策

（尚無：S1 起未開工。）
