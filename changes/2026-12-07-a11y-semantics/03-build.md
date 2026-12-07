# 03 Build：無障礙語意三修

based_on_proposal_revision: 2
based_on_design_revision: 2
based_on_plan_revision: 2

- Repository：`arkite-ui`，分支 `feat/a11y-semantics`（自規格 commit `1009d8c`，其父為 main `1b6b106`／0.24.0）
- 工作樹：獨立 git worktree（並行開發隔離）
- 未 push；以切片為單位 commit

## 進度

| 切片 | 狀態 | Commit                                                | 備註                                                                                                                                                                 |
| ---- | ---- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1   | 完成 | `c4f7819`                                             | classic `renderLink` 單一連結、`aria-current` 注入、停用項目、收合 `sr-only`                                                                                         |
| S2   | 完成 | `5b48072`、`3705949`、`86bfa74`、`53670a1`、`69640c9` | helper；13 個會轉送屬性的元件；`86bfa74` 是 axe `label-title-only` 的修正，`53670a1` 依 round-01 FIX-1 改寫它，`69640c9` 依 round-02 裁決還原 0.24.0 DOM（見偏離 1） |
| S3   | 完成 | `370aa7d`                                             | Combobox、ColorPicker、DateRangePicker（兩種 variant）、ImageUpload                                                                                                  |
| S4   | 完成 | `1dfbcff`                                             | `FormControl` 注入、`FormMessage` id、`DESIGN.md` 錯誤一點、Accessibility 頁 CI 保證表一列                                                                           |
| S5   | 完成 | `7551e7c`                                             | 三個上傳元件的隱藏 input、drop zone 外框與 `focusRingPeerFocus`、`DESIGN.md` Focus 一節                                                                              |
| S6   | 完成 | `ba81237`                                             | changeset、`MIGRATION.md` 0.25.0、`llms-full.txt` 重產                                                                                                               |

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

1. **`Checkbox`、`Radio`、`Toggle` 的 axe `label-title-only`（Design 未列）。** 加上 `aria-describedby` 後，Storybook axe 的 `label-title-only` 對這三個元件報錯：axe 只讀第一個 `<label for>`，而它是 input 旁邊那個沒有文字的方框 label（`Toggle` 是包住 input 的軌道 label），於是判定「只有 describedby 命名」。
   - ~~原作法（`86bfa74`）：有 `label` 時 input 以 `aria-labelledby` 指向文字 label，宣稱「computed accessible name 不變」「FormField 路徑不受影響」。~~ **這兩句是錯的**：`aria-labelledby` 優先於所有 `<label for>`，`FormLabel` 經 `FormControl` 連過來的名稱、consumer 自寫的 `<label htmlFor>` 都會被蓋掉（Verify round-01 FIX-1）。
   - 現行作法（`69640c9`，見「round-02 FIX 修正」）：DOM 回到 0.24.0（方框／圓圈／軌道保留 `<label for>`，input 不加 `aria-labelledby`），axe `label-title-only` 列為已證實誤判，只在 `Checkbox` `Error`、`Toggle` `WithError` story 關閉這一條（Proposal rev 2 的 AC-36）。
   - 舊作法（`53670a1`，已由 `69640c9` 取代）：不加 `aria-labelledby`；讓文字 label 成為元件內唯一指向 input 的 `<label for>`。`Checkbox` 方框與 `Radio` 圓圈的 label 拿掉 `for`，點擊由 `activatePreviousInput`（`src/utils/field-a11y.ts`）轉給 input；`Toggle` 軌道 label 拿掉 `for`，靠包住 input 關聯。tag 與 class 不變，accessible name 在所有情境都與 0.24.0 相同。`CheckboxCard` 的 label 包住 input 且有文字，不需要。
2. **eslint `jsx-a11y/role-supports-aria-props` 以 disable 註解放行。** `eslint-plugin-jsx-a11y` 依 aria-query（跟 ARIA 1.3 草案）不允許 `aria-invalid` 用在 `radio` 與 `button`。依 Proposal D8（以 Storybook axe 為現行裁決）與 AC-26，在 `Radio` 的 input、`SheetSelect` trigger、`DateRangePicker` calendar trigger、`ImageUpload` 的三個選圖按鈕上加 `eslint-disable-next-line` 並附理由。axe 對這些 story 0 violation，**D8 不需要退回**，Proposal 不需改版。這就是 Proposal R3 的具體出現，列為風險。
3. **收合時 `renderLink` 項目的 `children` 只放 `label`。** AC-05 要求收合時 accessible name 等於 `label`；`NavItemContent` 會把 badge 一起放進去，名稱會變成「標籤＋badge 文字」。收合時改傳 `item.label`（包在 `sr-only`），展開時與 Design 相同。沒有 `renderLink` 的 `SidebarItem` 按鈕照 AC-06（名稱＝文字內容）不變。
4. **`SidebarItemContent` 收合時一律輸出 `sr-only` 的 span**（即使 children 為空），與展開時一律輸出 `truncate` span 對稱。
5. **`ColorPicker` 的「色票按鈕」解讀為開原生選色器的色塊按鈕**（`pickColor`），不含預設色票按鈕。色塊按鈕只帶 `aria-describedby`，`aria-invalid` 在色碼 input（表 T）。
6. **`PinInput`、`DateRangePicker` 的 rest props 落在外層 `div`**：consumer 若傳 `aria-invalid`／`aria-describedby` 會落在 div，元件不另外處理（表 T 已標為「外層 div」，AC-24 不涵蓋）。`RadioGroup`、`Combobox`、`ColorPicker`、`ImageUpload` 沒有 rest props，`aria-invalid` 直接由 `error` 決定。
7. **Story 調整：** `Input`、`Textarea` 的 `WithError` story 原本沒有任何名稱（只有 placeholder），加了 `describedby` 後同樣觸發 `label-title-only`；補 `aria-label`。`DateRangePicker` 的 `WithError` 補 `errorMessage`。新增 `Toggle` `WithError`、`ColorPicker` `WithError`、`DateRangePicker` `CalendarRangeWithError`（AC-36）。`PinInput`、`SheetSelect`、`Combobox`、`ImageUpload` 已有錯誤 story。
8. **`focusRingPeerFocus` 與 `focusRing` 合用時，`tailwind-merge` 會把重複的 `outline-ring` 合成一個**，結果 class 正確，實際外框見「瀏覽器 smoke」。
9. **既有斷言的修改（AC-12 例外）：** `src/components/sidebar/Sidebar.test.tsx` 的「hides text when sidebar is collapsed」原本斷言收合時 `queryByText('Hidden Text')` 不存在，改為斷言該文字有 `sr-only`（AC-06 的新行為）。`AdminLayout.test.tsx`、`current-marker.style.test.tsx` 的既有斷言未修改即通過。

## round-01 FIX 修正（2026-12-07）

Verify round-01（`04-verify/round-01-fix.md`）裁決 FIX，唯一必修項 FIX-1：偏離 1 的 `aria-labelledby` 讓 `Checkbox`／`Radio`／`Toggle` 的其他 label 不再併入名稱，而 changeset 與 `MIGRATION.md` 寫「accessible name 不變」。協調者裁決採 (a)：保住名稱，換一種不覆寫其他 label 的作法解 axe `label-title-only`。回退路徑：純實作，Verify → Build → Verify；Proposal／Design／Plan 不變。接手者：另一個開發者 session（原實作 session 已結束）。

- Commit：`53670a1`（分支 `feat/a11y-semantics`，未 push）
- 作法：axe 的 `label-title-only` 只看 `aria-labelledby`、`aria-label`、**第一個** `label[for=id]`、最近的外層 `label`（axe-core 4.11.1 `labelVirtual2`）。所以只要讓第一個 `<label for>` 是有文字的那個即可，不必動 accname 的優先序：
  - `Checkbox`、`Radio`：方框／圓圈的 `<label>` 拿掉 `htmlFor`，加 `onClick={activatePreviousInput}`——對前一個兄弟 input 依序 `focus()`、`click()`，等同瀏覽器的 label 點擊；停用的 input 兩者都不理會。鍵盤操作的是 input 本身，所以不需要 key handler（`jsx-a11y` 三條規則以 disable 註解放行並附理由）。
  - `Toggle`：軌道 `<label>` 拿掉 `htmlFor`；它本來就包住 input，隱含關聯與原生點擊行為不變。
  - 移除 `aria-labelledby` 與文字 label 的 `id`（`86bfa74` 新增的）。
- 為何不選其他作法：在方框裡放隱藏文字會改 AC-35 的文字樹且名稱重複；讓 `aria-labelledby` 也指向 input 自己會讓名稱重複；在 effect 裡偵測 `input.labels` 再移除 `aria-labelledby` 無法涵蓋後來才出現的 label，SSR 首屏也不同；把 input 疊到方框上接點擊要改 class（AC-35）。
- AC-35 的解讀：`r01-baseline.json` 的 tag＋class＋文字樹不變（驗證腳本重跑通過）。被拿掉的是 `for` 屬性、新增的是 React `onClick`（不輸出屬性），兩者都不是 tag、class 或結構。若閘門 B 認為「拿掉 `for`」也算 AC-35 的「DOM 結構」，這裡需要另外裁決。
- consumer 可見的差異：方框／圓圈／軌道不再帶 `for`。用 `label[for=…]` 找方框的測試會找不到它（repo 內 `src/theme/radius.style.test.tsx` 一處，選擇器改為 `#agree + label`，斷言未改）。changeset 與 `MIGRATION.md` 第 6 列、「測試」一點已改寫成與實作一致。
- 常駐回歸測試（元件既有測試檔）：`Checkbox.test.tsx`、`Radio.test.tsx`、`Toggle.test.tsx` 各新增 name 測試——verify 的 4 個情境（Checkbox＋FormLabel、Checkbox＋consumer `<label htmlFor>`、Toggle＋FormLabel、Radio＋FormLabel）、第一個 `label[for]` 有文字且 input 沒有 `aria-labelledby`、點方框／圓圈／軌道恰好觸發一次 `onChange`（方框與圓圈另斷言焦點落在 input）。

### 修正後檢查（`53670a1`）

| 指令                                               | 結果                                                                                           |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `WITH_FIX1=1 04-verify/acceptance/r01-run.sh unit` | 7 檔、320 測試全過（含 `r01-fix1-names.test.tsx` 5 例；修正前 4 敗）                           |
| `04-verify/acceptance/r01-run.sh all`              | unit 6 檔 315、keyboard-browser 1 檔 8、style-browser 1 檔 24，全過（含 AC-35 的 125 棵樹）    |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check` | 通過                                                                                           |
| `pnpm test`（`unit`）                              | 104 檔通過＋1 檔略過；1613 通過＋10 略過                                                       |
| `pnpm vitest run --project keyboard-browser`       | 7 檔、74 測試，全過                                                                            |
| `pnpm vitest run --project style-browser`          | 16 檔、526 測試，全過（`focus.style` 的「pointer click 不出框」、焦點落在 input 未修改即通過） |
| `pnpm vitest run --project storybook`              | 414 過、7 敗；失敗清單與 `evidence-r01/storybook-fails-1b6b106.txt` 逐字相同                   |
| `pnpm build`                                       | 通過；`llms.txt`、`llms-full.txt`、`api-report.txt` 無差異                                     |

修正前一次 style-browser 有 2 敗：`radius.style.test.tsx` 以 `label[for="agree"]` 找方框，拿掉 `for` 後找不到元素；改選擇器後全過。

## round-02 FIX 修正（2026-12-07）

Verify round-02（`04-verify/round-02-fix.md`）裁決 FIX：FIX-2（`activatePreviousInput` 以 script `focus()` 讓滑鼠點方框／圓圈畫出鍵盤外框）、FIX-3（拿掉 `for` 不在 AC-35 允許的例外）。round-02 也證實 0.24.0 的 DOM 在 Chromium 無障礙樹中名稱正確，axe `label-title-only` 只讀第一個 `label[for]`（無文字的方框），是 axe 的誤判。使用者裁決（Wilson，2026-12-07）：還原 DOM，標註誤判。回退路徑：Verify → Proposal（rev 2，只改 AC-36）→ Design／Plan 同步 rev 2 → Build → Verify。

- Commit：`69640c9`（分支 `feat/a11y-semantics`，未 push）
- 元件：`Checkbox`、`Radio`、`Toggle` 的方框／圓圈／軌道 `<label>` 恢復 `htmlFor`；移除 `activatePreviousInput`（`src/utils/field-a11y.ts`，連同 `MouseEvent` import）與三條 `jsx-a11y` disable 註解，`Radio` 圓圈的註解與 `label-has-associated-control` disable 恢復成 0.24.0 原文。保留 #14 的 `aria-invalid`、`aria-describedby`、錯誤訊息 `id`，以及 `Radio` input 上 `role-supports-aria-props` 的 disable（偏離 2）。與 `1b6b106` 相比，三個元件的差異只剩這些。
- Story：只在實際觸發的兩個 story 以 `parameters.a11y.config.rules` 關 `label-title-only`：`src/stories/form/Checkbox.stories.tsx` 的 `Error`、`src/stories/primitives/Toggle.stories.tsx` 的 `WithError`，旁附註解（axe 只讀第一個 `label[for]`、名稱由兩個 label 串接、證據路徑）。`Radio` 的錯誤 story 是 `RadioGroup`（描述掛在 group 上），沒有觸發，不加。沒有關其他規則。
- `src/theme/radius.style.test.tsx`：選擇器還原為 `label[for="agree"]`。
- 常駐測試：`Checkbox`／`Radio`／`Toggle` 的 `* name` describe 保留 `FormLabel` 情境與 `Checkbox` consumer `<label htmlFor>` 情境，`Radio`、`Toggle` 各補一條 consumer `<label htmlFor>`（名稱＝「外層＋文字」，與 0.24.0 相同）；刪掉「第一個 `label[for]` 有文字」與「點方框／圓圈聚焦 input」兩類斷言（後者是 `activatePreviousInput` 的行為）；新增每元件一條：方框（`input + label`）／圓圈／軌道（`label:has(input)`）的 `for` 等於 input 的 `id`，名稱等於文字 label，input 沒有 `aria-labelledby`。`Toggle` 既有的「點軌道恰好觸發一次 `onChange`」保留。
- `focus.style.test.tsx`「a pointer click on a checkbox, radio or switch draws no frame」：以 `-t` 單獨執行即通過（DOM 回到原生 `<label for>`，Chromium 視為滑鼠聚焦），未修改測試。
- changeset、`MIGRATION.md` 第 6 列：改為「DOM 與 0.24.0 相同（只新增 `aria-*` 與錯誤描述 id）、名稱不變」；移除 `label[for]` 選擇器的遷移說明。
- 規格：Proposal／Design／Plan 升 revision 2（見各檔修訂紀錄），本檔 `based_on_*_revision` 同步為 2。

### 修正後檢查（`69640c9`）

| 指令                                                                                                                  | 結果                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WITH_FIX1=1 04-verify/acceptance/r01-run.sh unit`                                                                    | 7 檔、320 測試全過                                                                                                                                                                                                                 |
| `04-verify/acceptance/r01-run.sh all`                                                                                 | unit 315、keyboard-browser 8、style-browser 24，全過                                                                                                                                                                               |
| `04-verify/acceptance/r02-run.sh all`                                                                                 | style：`r02-click` ＋ `r02-pointer-frame` 40 例全過（FIX-2 已解）。unit：101 例中 99 過、2 敗，見下方「AC-35 SSR 比對」                                                                                                            |
| `vitest run --project style-browser src/theme/focus.style.test.tsx -t "pointer click on a checkbox, radio or switch"` | 1 過（單獨執行）                                                                                                                                                                                                                   |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                                                                    | 通過                                                                                                                                                                                                                               |
| `pnpm test`（`unit`）                                                                                                 | 104 檔通過＋1 檔略過；1613 通過＋10 略過                                                                                                                                                                                           |
| `vitest run --project keyboard-browser`                                                                               | 7 檔、74 測試，全過                                                                                                                                                                                                                |
| `vitest run --project style-browser`                                                                                  | 16 檔、526 測試，全過                                                                                                                                                                                                              |
| `vitest run --project storybook`                                                                                      | 414 過、7 敗；失敗清單與 `evidence-r01/storybook-fails-1b6b106.txt` 逐字相同（DataTable 2、Table 1、WideTable 3、ScrollFade 1）。關閉規則前為 9 敗，多出的 2 個就是 `Checkbox` `Error`、`Toggle` `WithError` 的 `label-title-only` |
| `pnpm build`                                                                                                          | 通過；`llms.txt`、`llms-full.txt`、`api-report.txt` 無差異                                                                                                                                                                         |

**AC-35 SSR 比對**：`r02-names` 的「AC-35」區塊 50 例中 48 例相同；Checkbox／Radio／Toggle 的 48 例全部相同（`for` 已恢復）。2 例失敗的是 `RadioGroup | label + options`、`RadioGroup | FormLabel + error`，差異**只有** `for` 屬性的 `useId` 值（例如 `:R1:` → `:R3:`）：`RadioGroup` 為錯誤訊息 id 新增了一次 `useId()`（AC-21／AC-26 要求），React 的 SSR id 依樹路徑產生，元件內呼叫 `useId` 會讓子孫的 id 值位移。驗證腳本的 `strip` 去掉了 `id` 屬性但沒有去掉指向它的 `for` 值。以暫時 spec（不提交）把 `for` 值依出現順序正規化後，50 例全部相同。53670a1 時這兩例本來就會因為少 `for` 而失敗，所以這個差異之前被蓋住。是否算 AC-35 的「新增 id」範圍，交 Verify／協調者判斷；若要求 id 值逐字相同，需要讓 `RadioGroup` 不呼叫 `useId`（例如從 `name` 推導錯誤 id），那會是另一個實作取捨。

## 瀏覽器 smoke（暫時 spec，未提交）

`style-browser`，預設主題 light：

- drop zone 真鍵盤 Tab 聚焦：`solid`、2px、offset 2px、`ring` 色、對白底 4.47:1；`ref.current.focus()` 聚焦隱藏 input：drop zone 同一外框；blur 後 `none`；滑鼠點擊 drop zone：`none`（焦點在 drop zone，但不符合 `:focus-visible`）。
- classic `renderLink` 連結 Tab 聚焦：`solid`、2px、offset 0；作用中連結的 `::before` 標記 2px。

## 收斂比對

| AC             | 狀態     | 說明                                                                                                                                               |
| -------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01          | 已實作   | classic `renderLink` 不再包按鈕；property test 交 Verify                                                                                           |
| AC-02          | 已實作   | `SidebarRenderedLink` 每項呼叫一次 `renderLink`                                                                                                    |
| AC-03          | 已實作   | `sidebarItemClassName` 是 `SidebarItem` 與連結的唯一來源                                                                                           |
| AC-04          | 已實作   | smoke 量到 2px／offset 0／標記 2px（只量預設 light）                                                                                               |
| AC-05          | 已實作   | 收合時只顯示圖示，`label` 為 `sr-only`（偏離 3）                                                                                                   |
| AC-06          | 已實作   | `SidebarItemContent`                                                                                                                               |
| AC-07          | 已實作   | 每項一個連結；Tab 序列的瀏覽器驗證交 Verify                                                                                                        |
| AC-08、AC-09   | 已實作   | `withAriaCurrent`（classic 與 rail）；Fragment／字串／陣列／`null` 原樣                                                                            |
| AC-10          | 已實作   | 停用項目渲染 `disabled` 的 `SidebarItem`，不呼叫 `renderLink`                                                                                      |
| AC-11          | 已實作   | `external` 分支未改                                                                                                                                |
| AC-12          | 已實作   | 一條既有斷言因 AC-06 修改（偏離 9）                                                                                                                |
| AC-20 到 AC-23 | 已實作   | 表 T 全部元件（含兩種 `DateRangePicker`、`ImageUpload` 三模式）；每元件一條基本測試                                                                |
| AC-24、AC-25   | 已實作   | consumer 屬性落在控制項的元件：取出後合併，寫在 spread 之後                                                                                        |
| AC-26 到 AC-29 | 已實作   | `RadioGroup`、`PinInput`、`DateRangePicker`、`ImageUpload`                                                                                         |
| AC-30 到 AC-34 | 已實作   | `FormControl` 注入、`FormMessage` id；`FormLabel` 的 `htmlFor`／注入的 `id` 未改                                                                   |
| AC-35          | 已實作   | 自檢結構比對相同；round-02 後 DOM 回到 0.24.0，只差 `RadioGroup` 子項 `for` 的 `useId` 值（見「round-02 FIX 修正」）                               |
| AC-36          | 已實作   | rev 2：錯誤 story 0 violation，`Checkbox` `Error`／`Toggle` `WithError` 只關已證實誤判的 `label-title-only`；名稱常駐測試在三個元件的 `*.test.tsx` |
| AC-37          | 已實作   | `DESIGN.md` API conventions                                                                                                                        |
| AC-40、AC-41   | 已實作   | 隱藏 input `tabIndex={-1}`、`aria-hidden`；jsdom Tab 測試                                                                                          |
| AC-42          | 部分驗證 | 實作完成；smoke 只量預設 light，五 preset light／dark 對比與 `forced-colors` 交 Verify                                                             |
| AC-43          | 已實作   | `focusRingPeerFocus`（`peer-focus:`），smoke 通過                                                                                                  |
| AC-44 到 AC-47 | 已實作   | 既有 `FileUpload`／`ImageUpload` 測試與 `focus-composite` 案例未修改即通過                                                                         |
| AC-48          | 已實作   | `focus-source.test.ts` 通過，例外表未動                                                                                                            |
| AC-49          | 已實作   | `DESIGN.md` Focus 新增「Hidden native inputs」一點，Exceptions 一段明寫 drop zone 不在其中                                                         |
| AC-60          | 已實作   | `DESIGN.md`「You are here」；`MIGRATION.md` v0.24.0 一節加註、0.25.0 一節說明                                                                      |
| AC-61          | 已實作   | `llms-full.txt` 由 `pnpm build` 重產                                                                                                               |
| AC-62          | 已實作   | `api-report.txt` 與 `1b6b106` 相同，`api-surface.test.ts` 通過                                                                                     |
| AC-63          | 已實作   | `.changeset/a11y-semantics.md`（minor）；`pnpm verify-changesets` 通過                                                                             |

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

## Gate B 建議項（2026-12-07）

Wilson 2026-12-07 預先同意 round-03 SHIP 的觀察 O-1、O-2、O-4 收進本 change；都是文件與守門測試，不改 AC、產品程式碼與 `api-report.txt`。O-3（錯誤訊息念兩次）只是紀錄，不處理。

| 觀察 | Commit    | 內容                                                                                                                                                                                                                                         |
| ---- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O-1  | `9c5523d` | changeset 與 `MIGRATION.md`（v0.24.x → v0.25.0 無障礙語意「需要你處理或確認的情況」）各加一句：帶 `errorMessage` 的 `Checkbox`／`Radio`／`Toggle` 在 consumer 自己的 axe 會報 `label-title-only`，是誤判、名稱與 0.24.0 相同、可在該測試關掉 |
| O-2  | `f5ef570` | changeset 加一句：`RadioGroup` 內 `useId` 自動 id 值改變，DOM／SSR snapshot 會變，對應關係不變                                                                                                                                               |
| O-4  | `ad4d4fb` | 常駐測試 `src/stories/a11y-overrides.test.ts`（unit project），由驗證者的 `04-verify/acceptance/r03-axe-scope.test.ts` 改寫                                                                                                                  |

O-4 實作決策：

- 位置 `src/stories/`，與被檢查的 story 同處；跑在 `unit`（jsdom），與 `src/registry.test.ts` 等讀檔型測試同一 project。路徑以 `resolve(__dirname, …)` 取得，比照 `registry.test.ts`。
- 驗證者原版用 `import.meta.glob`；repo 的 `tsc` 沒有 `vite/client` 型別，typecheck 報 `TS2339`。不在 src 加全域 `/// <reference types="vite/client" />`（會讓整個程式看到 Vite 的 `ImportMeta` 與資源模組宣告），改用 `readdirSync(…, { recursive: true })` 列出 `*.stories.tsx`，在 `beforeAll` 逐一 `import()`；另斷言載入的模組數等於列出的檔案數。
- 斷言內容與原版相同：所有 story 與 meta 的 `parameters.a11y` 逐字等於 Tokens（`color-contrast`）、CommandPalette（`aria-required-children`）、`Checkbox#Error` 與 `Toggle#WithError`（各只關 `label-title-only`）；`.storybook/` 每個檔案不含 `label-title-only`、`enabled: false`、`rules:`，`preview.ts` 的 `a11y` 只有 `test: 'error-based'`；兩處關閉前 400 字內有 `False positive` 與 `04-verify/round-02-fix.md`。

失敗證明（突變後跑 `pnpm vitest run --project unit src/stories/a11y-overrides.test.ts`，記錄後以 `git checkout --` 還原，還原後 3 過）：

| 突變                                                                                                               | 結果                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.storybook/preview.ts` 的 `a11y` 加 `config: { rules: [{ id: 'label-title-only', enabled: false }] }`（全域關閉） | 1 敗：「.storybook does not disable any axe rule globally」——`preview.ts: expected … not to match /label-title-only\|enabled:\s*false\|rules\s*:/`       |
| `Checkbox` `Error` 的規則改成 `{ id: 'label', enabled: false }`                                                    | 2 敗：覆寫表 `toEqual` 差異 `- "id": "label-title-only"`／`+ "id": "label"`；說明註解測試 `form/Checkbox.stories.tsx: expected -1 to be greater than -1` |

收尾檢查（`ad4d4fb`）：

| 命令                                               | 結果                                                                                                                        |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check` | 通過                                                                                                                        |
| `pnpm test`                                        | 105 檔過、1 skipped；1616 過、10 skipped（baseline `7311de4`：104 檔、1613 過，多出的是本測試 3 例）                        |
| `vitest run --project style-browser`               | 16 檔、526 過                                                                                                               |
| `vitest run --project keyboard-browser`            | 7 檔、74 過                                                                                                                 |
| `vitest run --project storybook`                   | 414 過、7 敗；失敗清單與 `evidence-r01/storybook-fails-1b6b106.txt` 相同（DataTable 2、Table 1、WideTable 3、ScrollFade 1） |
| `pnpm build`                                       | 通過；`llms.txt`、`llms-full.txt`、`api-report.txt`、`bundle-isolation.txt` 無差異                                          |
| `check-changes changes/`                           | 錯誤 0                                                                                                                      |

這三個 commit 在 round-03 驗證的 `032b917` 之後；只動文件與新增測試，沒有重新送 Verify，狀態維持 `verified`。

## 下一步

合併前：交 orchestrator 決定是否需要針對 Gate B 建議項 commit 再做一次 Verify 抽查（建議不必，見上一節）。round-03 已 SHIP（`a2570b4`）。
