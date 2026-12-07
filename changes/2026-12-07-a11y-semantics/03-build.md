# 03 Build：無障礙語意三修

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `feat/a11y-semantics`（自規格 commit `1009d8c`，其父為 main `1b6b106`／0.24.0）
- 工作樹：獨立 git worktree（並行開發隔離）
- 未 push；以切片為單位 commit

## 進度

| 切片 | 狀態 | Commit                          | 備註                                                                                       |
| ---- | ---- | ------------------------------- | ------------------------------------------------------------------------------------------ |
| S1   | 完成 | `c4f7819`                       | classic `renderLink` 單一連結、`aria-current` 注入、停用項目、收合 `sr-only`               |
| S2   | 完成 | `5b48072`、`3705949`、`86bfa74` | helper；13 個會轉送屬性的元件；`86bfa74` 是 axe `label-title-only` 的修正（見偏離 1）      |
| S3   | 完成 | `370aa7d`                       | Combobox、ColorPicker、DateRangePicker（兩種 variant）、ImageUpload                        |
| S4   | 完成 | `1dfbcff`                       | `FormControl` 注入、`FormMessage` id、`DESIGN.md` 錯誤一點、Accessibility 頁 CI 保證表一列 |
| S5   | 完成 | `7551e7c`                       | 三個上傳元件的隱藏 input、drop zone 外框與 `focusRingPeerFocus`、`DESIGN.md` Focus 一節    |
| S6   | 完成 | `ba81237`                       | changeset、`MIGRATION.md` 0.25.0、`llms-full.txt` 重產                                     |

S3 與 S5 都改 `ImageUpload.tsx`，依序提交（S3 先）。

## 開工前 baseline

2026-12-07，於 `1009d8c`（工作樹乾淨，`pnpm install --frozen-lockfile`）。

| 指令                                              | 結果                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                       | 通過                                                                                                                                                                                                                                                                                    |
| `pnpm typecheck`                                  | 通過                                                                                                                                                                                                                                                                                    |
| `pnpm test`（`unit`）                             | 通過：103 檔通過＋1 檔略過，1549 通過＋10 略過（略過的是需要 `dist` 的測試；先 `pnpm build` 後就會執行）                                                                                                                                                                                |
| `pnpm vitest run --project keyboard-browser`      | 通過：7 檔、74 測試                                                                                                                                                                                                                                                                     |
| `pnpm vitest run --project style-browser`         | 通過：16 檔、526 測試                                                                                                                                                                                                                                                                   |
| `pnpm vitest run --project storybook`             | **7 個既有失敗**（4 檔）：`DataTable` 的 Compact + rowClassName、cellStyle heatmap；`Table` 的 Frozen Columns；`WideTable` 的三個 story；`ScrollFade` 的 Full Bleed。axe 報 `color-contrast`（48 筆）與 `scrollable-region-focusable`（4 筆），都不在本 change 的元件內。不是計時型測試 |
| `pnpm format:check`                               | 通過                                                                                                                                                                                                                                                                                    |
| `pnpm build` 後 `git status`                      | 乾淨（`llms.txt`、`llms-full.txt`、`api-report.txt` 無差異）                                                                                                                                                                                                                            |
| AC-35 基準（表 T 各元件的 tag＋class 結構，見下） | 於本基準擷取                                                                                                                                                                                                                                                                            |

## 收尾檢查（`ba81237`）

| 指令                                         | 結果                                                                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                  | 通過                                                                                                                      |
| `pnpm typecheck`                             | 通過                                                                                                                      |
| `pnpm format:check`                          | 通過                                                                                                                      |
| `pnpm test`（`unit`）                        | 通過：105 檔、1613 測試（含 `api-surface.test.ts`、`focus-source.test.ts`）                                               |
| `pnpm vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                                                                                       |
| `pnpm vitest run --project style-browser`    | 通過：16 檔、526 測試（`focus-composite` 的 FileUploadButton、`current-marker` 既有案例未修改即通過）                     |
| `pnpm vitest run --project storybook`        | 414 通過、7 失敗——**與 baseline 同 7 個**，無新增；所有表單元件的錯誤狀態 story 0 violation                               |
| `pnpm build`                                 | 通過；`llms-full.txt` 依 `DESIGN.md` 重產並提交；`llms.txt`、`api-report.txt`、`bundle-isolation.txt` 與 `1b6b106` 無差異 |
| `pnpm verify-changesets`                     | 通過（3 個環境警告：無 `.npmrc`、有待處理 changeset、版本等於最新 tag）                                                   |
| `check-changes changes/`                     | 0 錯誤（收尾時執行）                                                                                                      |

## AC-35 的結構比對（自檢）

在 baseline 以暫時的 `unit` 測試（未提交）渲染表 T 全部元件（`ImageUpload` 三種模式、`DateRangePicker` 兩種 variant，加上 `FileUpload`、`FileUploadButton`、`FormField`＋`FormMessage`），各五種狀態（無、`error`、`error`＋`errorMessage`、只有 `errorMessage`、停用＋錯誤），把 DOM 序列化成「tag＋`class`＋子節點」樹存檔；每個切片完成後重跑比對。S2、S3、S4 後完全相同；S5 後只有 `FileUpload` 的隱藏 input（多 `peer`）與 drop zone（多 focus class）不同，皆為 S5 預期，且 `FileUpload` 不在表 T。

**偏離 Plan：** Design 第 8 節要把基準「寫進測試常數」，本次沒有提交成測試——AC-35 屬驗收，由 Verify 在 `1b6b106` 擷取基準自寫。

## 實作決策與與 Design 的偏離

1. **`Checkbox`、`Radio`、`Toggle` 加 `aria-labelledby`（Design 未列）。** 加上 `aria-describedby` 後，Storybook axe 的 `label-title-only` 對這三個元件報錯：axe 只讀第一個 `<label for>`，而它是 input 旁邊那個沒有文字的方框 label（`Toggle` 是包住 input 的軌道 label），於是判定「只有 describedby 命名」。不改 DOM 結構（AC-35）的修法：元件有 `label` 時，input 以 `aria-labelledby` 指向文字 label 的 id（新增 `id`，屬 AC-35 允許的新增）；computed accessible name 不變。consumer 傳了 `aria-label` 或 `aria-labelledby` 時不加，consumer 的 `aria-labelledby` 也一定勝出（寫在 spread 之前）。`FormField` 路徑（`FormLabel` 在前）不受影響。`CheckboxCard` 的 label 包住 input 且有文字，不需要。
2. **eslint `jsx-a11y/role-supports-aria-props` 以 disable 註解放行。** `eslint-plugin-jsx-a11y` 依 aria-query（跟 ARIA 1.3 草案）不允許 `aria-invalid` 用在 `radio` 與 `button`。依 Proposal D8（以 Storybook axe 為現行裁決）與 AC-26，在 `Radio` 的 input、`SheetSelect` trigger、`DateRangePicker` calendar trigger、`ImageUpload` 的三個選圖按鈕上加 `eslint-disable-next-line` 並附理由。axe 對這些 story 0 violation，**D8 不需要退回**，Proposal 不需改版。這就是 Proposal R3 的具體出現，列為風險。
3. **收合時 `renderLink` 項目的 `children` 只放 `label`。** AC-05 要求收合時 accessible name 等於 `label`；`NavItemContent` 會把 badge 一起放進去，名稱會變成「標籤＋badge 文字」。收合時改傳 `item.label`（包在 `sr-only`），展開時與 Design 相同。沒有 `renderLink` 的 `SidebarItem` 按鈕照 AC-06（名稱＝文字內容）不變。
4. **`SidebarItemContent` 收合時一律輸出 `sr-only` 的 span**（即使 children 為空），與展開時一律輸出 `truncate` span 對稱。
5. **`ColorPicker` 的「色票按鈕」解讀為開原生選色器的色塊按鈕**（`pickColor`），不含預設色票按鈕。色塊按鈕只帶 `aria-describedby`，`aria-invalid` 在色碼 input（表 T）。
6. **`PinInput`、`DateRangePicker` 的 rest props 落在外層 `div`**：consumer 若傳 `aria-invalid`／`aria-describedby` 會落在 div，元件不另外處理（表 T 已標為「外層 div」，AC-24 不涵蓋）。`RadioGroup`、`Combobox`、`ColorPicker`、`ImageUpload` 沒有 rest props，`aria-invalid` 直接由 `error` 決定。
7. **Story 調整：** `Input`、`Textarea` 的 `WithError` story 原本沒有任何名稱（只有 placeholder），加了 `describedby` 後同樣觸發 `label-title-only`；補 `aria-label`。`DateRangePicker` 的 `WithError` 補 `errorMessage`。新增 `Toggle` `WithError`、`ColorPicker` `WithError`、`DateRangePicker` `CalendarRangeWithError`（AC-36）。`PinInput`、`SheetSelect`、`Combobox`、`ImageUpload` 已有錯誤 story。
8. **`focusRingPeerFocus` 與 `focusRing` 合用時，`tailwind-merge` 會把重複的 `outline-ring` 合成一個**，結果 class 正確，實際外框見「瀏覽器 smoke」。
9. **既有斷言的修改（AC-12 例外）：** `src/components/sidebar/Sidebar.test.tsx` 的「hides text when sidebar is collapsed」原本斷言收合時 `queryByText('Hidden Text')` 不存在，改為斷言該文字有 `sr-only`（AC-06 的新行為）。`AdminLayout.test.tsx`、`current-marker.style.test.tsx` 的既有斷言未修改即通過。

## 瀏覽器 smoke（暫時 spec，未提交）

`style-browser`，預設主題 light：

- drop zone 真鍵盤 Tab 聚焦：`solid`、2px、offset 2px、`ring` 色、對白底 4.47:1；`ref.current.focus()` 聚焦隱藏 input：drop zone 同一外框；blur 後 `none`；滑鼠點擊 drop zone：`none`（焦點在 drop zone，但不符合 `:focus-visible`）。
- classic `renderLink` 連結 Tab 聚焦：`solid`、2px、offset 0；作用中連結的 `::before` 標記 2px。

## 收斂比對

| AC             | 狀態     | 說明                                                                                       |
| -------------- | -------- | ------------------------------------------------------------------------------------------ |
| AC-01          | 已實作   | classic `renderLink` 不再包按鈕；property test 交 Verify                                   |
| AC-02          | 已實作   | `SidebarRenderedLink` 每項呼叫一次 `renderLink`                                            |
| AC-03          | 已實作   | `sidebarItemClassName` 是 `SidebarItem` 與連結的唯一來源                                   |
| AC-04          | 已實作   | smoke 量到 2px／offset 0／標記 2px（只量預設 light）                                       |
| AC-05          | 已實作   | 收合時只顯示圖示，`label` 為 `sr-only`（偏離 3）                                           |
| AC-06          | 已實作   | `SidebarItemContent`                                                                       |
| AC-07          | 已實作   | 每項一個連結；Tab 序列的瀏覽器驗證交 Verify                                                |
| AC-08、AC-09   | 已實作   | `withAriaCurrent`（classic 與 rail）；Fragment／字串／陣列／`null` 原樣                    |
| AC-10          | 已實作   | 停用項目渲染 `disabled` 的 `SidebarItem`，不呼叫 `renderLink`                              |
| AC-11          | 已實作   | `external` 分支未改                                                                        |
| AC-12          | 已實作   | 一條既有斷言因 AC-06 修改（偏離 9）                                                        |
| AC-20 到 AC-23 | 已實作   | 表 T 全部元件（含兩種 `DateRangePicker`、`ImageUpload` 三模式）；每元件一條基本測試        |
| AC-24、AC-25   | 已實作   | consumer 屬性落在控制項的元件：取出後合併，寫在 spread 之後                                |
| AC-26 到 AC-29 | 已實作   | `RadioGroup`、`PinInput`、`DateRangePicker`、`ImageUpload`                                 |
| AC-30 到 AC-34 | 已實作   | `FormControl` 注入、`FormMessage` id；`FormLabel` 的 `htmlFor`／注入的 `id` 未改           |
| AC-35          | 已實作   | 自檢結構比對相同；基準未寫成測試常數（見上）                                               |
| AC-36          | 已實作   | 所有表單元件錯誤 story 0 violation；D8 不需退回                                            |
| AC-37          | 已實作   | `DESIGN.md` API conventions                                                                |
| AC-40、AC-41   | 已實作   | 隱藏 input `tabIndex={-1}`、`aria-hidden`；jsdom Tab 測試                                  |
| AC-42          | 部分驗證 | 實作完成；smoke 只量預設 light，五 preset light／dark 對比與 `forced-colors` 交 Verify     |
| AC-43          | 已實作   | `focusRingPeerFocus`（`peer-focus:`），smoke 通過                                          |
| AC-44 到 AC-47 | 已實作   | 既有 `FileUpload`／`ImageUpload` 測試與 `focus-composite` 案例未修改即通過                 |
| AC-48          | 已實作   | `focus-source.test.ts` 通過，例外表未動                                                    |
| AC-49          | 已實作   | `DESIGN.md` Focus 新增「Hidden native inputs」一點，Exceptions 一段明寫 drop zone 不在其中 |
| AC-60          | 已實作   | `DESIGN.md`「You are here」；`MIGRATION.md` v0.24.0 一節加註、0.25.0 一節說明              |
| AC-61          | 已實作   | `llms-full.txt` 由 `pnpm build` 重產                                                       |
| AC-62          | 已實作   | `api-report.txt` 與 `1b6b106` 相同，`api-surface.test.ts` 通過                             |
| AC-63          | 已實作   | `.changeset/a11y-semantics.md`（minor）；`pnpm verify-changesets` 通過                     |

沒有未實作項。

## 未驗證項（交 Verify）

- AC-01 的 fast-check property test、AC-07／AC-40／AC-46／AC-47 的 `keyboard-browser` Tab 序列。
- AC-04、AC-42 在五個 preset light／dark 的對比與 `forced-colors`；本次只在預設 light 量過。
- AC-09 回傳 Fragment／字串／陣列時沒有 React 警告（程式不 clone 非元素，但沒有 spy `console.error` 的測試）。
- AC-35 以 `1b6b106` 為基準的 className 測試。

## 風險與交接

- **與 B（contrast-focus）的衝突**：`FileUpload.tsx`（drop zone 依 D12 歸本 change；B 只改移除鈕）、`ImageUpload.tsx`、`src/utils/focus.ts`（本 change 只在檔尾追加 `focusRingPeerFocus`）、`DESIGN.md` Focus 一節（本 change 新增一點，並在 Exceptions 段尾加一句；B 若改寫該段，以 B 的版本為底，只保留 drop zone 那句）。
- **`MIGRATION.md`**：本 change 建立了 `## v0.24.x → v0.25.0` 標題與「無障礙語意」小節；並行 change 若也建立同一標題，合併時去重、各保留自己的小節。
- **ARIA 1.3 的 `aria-invalid` role 限縮（R3）**：lint 已依草案報錯，本次以 disable 註解放行；若日後 axe 也跟進，`Radio` 與三種按鈕型控制項要退為只設 `aria-describedby`（D8 的退路）。
- **repo 的 pre-commit（lint-staged）會用 `git stash` 備份**：stash 堆疊與其他 worktree 共用；每次 commit 都正常還原，沒有殘留。

## 下一步

Verify：依 Design 第 8 節寫驗收測試並跑突變建議；`check-changes` 0 錯誤後 README 狀態由 `built` 進 `verifying`。
