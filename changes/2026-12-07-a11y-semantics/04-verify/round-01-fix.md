# 04 Verify round-01：無障礙語意三修（#12、#14、#19）

verdict: FIX

- 被驗證 commit：`e12db3b`（`e12db3bd9ec2451b67cff6330d54ede70c25c6b9`，分支 `feat/a11y-semantics`，本機、未 push）；比較基準 main `1b6b106`（0.24.0）
- 驗證者：獨立對抗驗證者（未參與實作）
- 日期：2026-12-07
- 依據：`00-proposal.md` rev 1（AC-01–12、AC-20–37、AC-40–49、AC-60–63）、`01-design.md` rev 1（I-1–I-10、突變建議）、`02-plan.md`、`03-build.md`
- 環境：vitest 4.1.2；`unit`（jsdom）、`keyboard-browser` 與 `style-browser`（Playwright Chromium）、`storybook`；repo 的 React 為 18.3.1。基準樹用 `git worktree add --detach <scratchpad>/base 1b6b106` 另外建立，驗完即刪
- 收尾時 `git diff -- src` 為空，`src/__verify_*` 已刪除

## 結論

44 條 AC 全部 PASS，每條都有獨立的可執行證據；17 個定向突變中 16 個被擋下，剩下 1 個是等價突變（O-1）。

但有一個 **FIX 級回歸**，來自 Build 偏離 1：`Checkbox`、`Radio`、`Toggle` 有 `label` 時一律加上 `aria-labelledby`，把 input 其他 `<label for>` 提供的名稱蓋掉了，而 changeset 與 `MIGRATION.md` 對 consumer 寫的是「accessible name 不變」。實測與 0.24.0 不同，見 FIX-1。

## 1. 執行的命令與結果

| 命令                                        | 結果                                                                                   |
| ------------------------------------------- | -------------------------------------------------------------------------------------- |
| `pnpm lint`                                 | exit 0                                                                                 |
| `pnpm typecheck`                            | exit 0                                                                                 |
| `pnpm test`（unit 全套）                    | 104 檔通過、1 檔略過；1603 通過、10 略過                                               |
| `vitest run --project keyboard-browser`     | 7 檔、74 個測試，全過                                                                  |
| `vitest run --project style-browser`        | 16 檔、526 個測試，全過                                                                |
| `vitest run --project storybook`（e12db3b） | 414 過、7 敗                                                                           |
| `vitest run --project storybook`（1b6b106） | 411 過、7 敗，失敗清單與 e12db3b **逐字相同**（`evidence-r01/storybook-fails-*.txt`）  |
| `pnpm build` 後看工作樹                     | 只多出 `04-verify/` 新檔：`llms.txt`、`llms-full.txt`、`api-report.txt` 與提交版本一致 |
| `pnpm verify-changesets`                    | 6 過、3 警告（環境性）、0 敗                                                           |
| `pnpm format:check`                         | 通過（含本輪新檔）                                                                     |
| `acceptance/r01-run.sh all`                 | unit 6 檔 315 個、keyboard-browser 1 檔 8 個、style-browser 1 檔 24 個，全過           |
| `acceptance/r01-ac12.sh`                    | 見 AC-12                                                                               |
| `WITH_FIX1=1 acceptance/r01-run.sh unit`    | `r01-fix1-names.test.tsx` 5 例中 4 敗（FIX-1）；同一檔在 1b6b106 上 5 例全過           |

storybook 的 7 個既有失敗：`DataTable` 的「cellStyle heatmap」與「Compact + rowClassName」、`Table` 的「Frozen Columns」、`WideTable` 三個 story、`ScrollFade` 的「Full Bleed」，都不在本 change 的元件內。e12db3b 多出的 3 個通過，就是新增的 `Toggle` `WithError`、`ColorPicker` `WithError`、`DateRangePicker` `CalendarRangeWithError` 三個錯誤 story。

## 2. 驗收測試（`acceptance/`）

| 檔案                                                  | project                  | 涵蓋                                                                                         |
| ----------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| `r01-admin-layout.test.tsx`                           | unit                     | AC-01（fast-check 120 組）、AC-02、03、05、06、08、09（spy `console.error`／`warn`）、10、11 |
| `r01-fields.test.tsx`                                 | unit                     | 表 T 22 列，AC-20、21 為 property test（每列 40 組），以及 AC-22 到 AC-34                    |
| `r01-ac35-classname.test.tsx`、`r01-baseline.json`    | unit                     | AC-35：基準在 `1b6b106` 以 `AC35_CAPTURE` 擷取，比對 125 棵 tag＋class＋文字樹               |
| `r01-file-upload.test.tsx`                            | unit                     | AC-41、44、45、46、47                                                                        |
| `r01-tab-order.keyboard.test.tsx`                     | unit 與 keyboard-browser | AC-07、40、44、46、47 的 Tab 序列                                                            |
| `r01-focus.style.test.tsx`                            | style-browser            | AC-04、AC-42（五個 preset × light／dark、forced-colors、滑鼠點擊）、AC-43                    |
| `r01-ac12.sh`                                         | unit 與 style-browser    | AC-12：把 0.24.0 版的三個既有測試檔原封不動換上去跑，跑完從 HEAD 還原                        |
| `r01-fix1-names.test.tsx`、`r01-probe-names.test.tsx` | unit                     | FIX-1 的重現與兩邊 accessible name 的輸出                                                    |
| `r01-mutate.py`                                       | —                        | 突變腳本，結果在 `evidence-r01/r01-mutations.json`                                           |
| `r01-run.sh`                                          | —                        | 把規格複製到 `src/__verify_r01__/` 執行，跑完刪除                                            |

為了確認這些測試真的能分辨新舊行為，我把同一批規格放到 1b6b106 上跑：Tab 序列、表 T、FileUpload 的測試都會大量失敗，`r01-admin-layout` 的 classic 部分也一樣。也就是說，它們不是照實作寫的假綠燈。

## 3. 逐條 AC

詳細證據見 `ac-status.json`，這裡只列重點。

| AC             | 結果 | 摘要                                                                                                |
| -------------- | ---- | --------------------------------------------------------------------------------------------------- |
| AC-01          | PASS | 120 組隨機導覽設定下，側欄沒有任何巢狀互動元素                                                      |
| AC-02          | PASS | 每項呼叫 `renderLink` 一次，參數正確；項目內只有一個互動元素，沒有 button                           |
| AC-03          | PASS | 4 種 active×收合 組合下，連結 class ⊇ 同狀態 `SidebarItem` 根元素的 class                           |
| AC-04          | PASS | 10 種主題（5 preset × light／dark）：2px solid、offset 0、ring 色；行首標記 2px                     |
| AC-05          | PASS | 收合時 name＝label，有 badge 也不會帶進名稱（偏離 3 合理）                                          |
| AC-06          | PASS | 收合時文字改成 `sr-only` 保留                                                                       |
| AC-07          | PASS | Chromium 與 jsdom：停點只有可見且未停用的項目，順序與畫面相同                                       |
| AC-08          | PASS | classic 與 rail 都有 `aria-current`，且只有一個（見 O-2）                                           |
| AC-09          | PASS | consumer 設的 `step`／`false`／`location` 不被覆寫；Fragment、字串、陣列、`null` 原樣渲染，0 個警告 |
| AC-10          | PASS | 停用項目渲染成 disabled 按鈕，不是停點，不會導覽                                                    |
| AC-11          | PASS | external 項目與 0.24.0 相同                                                                         |
| AC-12          | PASS | 只有偏離 9 已列出的那條 Sidebar 斷言因 AC-06 失敗                                                   |
| AC-20、AC-21   | PASS | property test：表 T 全部元件                                                                        |
| AC-22 到 AC-29 | PASS | 例舉測試                                                                                            |
| AC-30 到 AC-34 | PASS | `FormField` 路徑：原生控制項與 12 個可達元件                                                        |
| AC-35          | PASS | 125 棵樹與 0.24.0 逐字相同                                                                          |
| AC-36          | PASS | storybook 失敗清單與基準相同，錯誤 story 0 violation                                                |
| AC-37          | PASS | 文件審閱                                                                                            |
| AC-40、AC-41   | PASS | drop zone 是唯一停點；有 n 個檔案時另停 n 個移除鈕                                                  |
| AC-42          | PASS | 10 種主題對 background 都 ≥ 3:1；forced-colors 下仍是 solid 2px；滑鼠點擊不出框；不被裁切           |
| AC-43          | PASS | `ref.focus()` 後外框畫在 drop zone，blur 後消失                                                     |
| AC-44 到 AC-47 | PASS |                                                                                                     |
| AC-48          | PASS | `src/theme` 無差異，例外表未動                                                                      |
| AC-49、AC-60   | PASS | 文件審閱                                                                                            |
| AC-61、AC-62   | PASS | build 後無差異；`api-report.txt` 逐字不變                                                           |
| AC-63          | PASS | changeset 內容齊全；其中 Checkbox／Radio／Toggle 那句說明不正確，見 FIX-1                           |

## 4. 突變（`evidence-r01/r01-mutations.json`）

M1 到 M5 是 Design 第 8 節建議的突變，M6 以後是我另外加的。每個突變做完都 `git checkout HEAD -- <file>` 還原，最後 `git diff -- src` 為空。

| ID  | 突變                                              | 結果                         | 擋下它的測試           |
| --- | ------------------------------------------------- | ---------------------------- | ---------------------- |
| M1  | `withAriaCurrent` 拿掉「consumer 已設就跳過」     | 擋下                         | AC-09 ×3               |
| M2  | `mergeDescribedBy` 只回傳錯誤 id                  | 擋下                         | AC-25 等 28 個         |
| M3  | 刪掉 drop zone 的 peer 外框                       | 擋下                         | AC-43                  |
| M4  | 刪掉 FileUpload 隱藏 input 的 `tabIndex={-1}`     | 擋下                         | AC-41、AC-40 ×2        |
| M5  | classic 分支改回包 `SidebarItem`（0.24.0 的形狀） | 擋下                         | AC-01、02、03 等 12 個 |
| M6  | Fragment 也 clone                                 | **存活**（等價突變，見 O-1） | —                      |
| M7  | 沒有錯誤時 `invalidAttr` 回傳 `false`             | 擋下                         | AC-20 ×22              |
| M8  | 停用項目照樣交給 `renderLink`                     | 擋下                         | AC-10、AC-07           |
| M9  | `FormControl` 沒有錯誤訊息也注入                  | 擋下                         | AC-31 ×2               |
| M10 | 收合時直接移除文字，不改 `sr-only`                | 擋下                         | AC-05、AC-06 ×2        |
| M11 | 停用的 drop zone 仍 `tabIndex=0`                  | 擋下                         | AC-44 ×2               |
| M12 | DateRangePicker 迄 input 沒有 `aria-describedby`  | 擋下                         | AC-21、22、23          |
| M13 | Input 錯誤 `<p>` 多一個 class                     | 擋下                         | AC-35 ×9               |
| M14 | `FormControl` 忽略子元素自己的 `aria-invalid`     | 擋下                         | AC-33 ×2               |
| M15 | 刪掉 drop zone 的鍵盤 `focusRing`                 | 擋下                         | AC-42 ×10 等 11 個     |
| M16 | Checkbox 的 describedby 改成取代而不是合併        | 擋下                         | AC-25                  |
| M17 | rail 不包 `withAriaCurrent`                       | 擋下                         | AC-08 rail             |

`[property]` 的 AC-01、AC-20、AC-21 都至少有一個突變被 property test 擋下（M5、M7、M12）。本 change 沒有資安觸發，`00-proposal.md` 第 5 節的判斷成立：不碰伺服器端上傳，也不改驗證邏輯。

## 5. 程式碼審查發現

### FIX-1（中）：`Checkbox`／`Radio`／`Toggle` 加了 `aria-labelledby` 後，input 其他 label 提供的名稱被蓋掉

- **位置**：`src/components/checkbox/Checkbox.tsx`、`src/components/radio/Radio.tsx`、`src/components/toggle/Toggle.tsx` 的 `labelledBy`（commit `86bfa74`，Build 偏離 1）；對外文字在 `.changeset/a11y-semantics.md`（「the accessible name does not change」）、`MIGRATION.md` 0.25.0 表格第 6 列（「accessible name 不變」）、`03-build.md` 偏離 1（「computed accessible name 不變」「FormField 路徑不受影響」）。
- **問題**：只要有 `label`（不論有沒有錯誤），就設定 `aria-labelledby={labelId}`。依 accname 規則，`aria-labelledby` 優先於所有 `<label for>`，所以另一個 label 提供的名稱會消失。這個「另一個 label」可以是 `FormField` 裡 `FormLabel` 經 `FormControl` 連過來的，也可以是 consumer 自己寫的 `<label htmlFor>`。這是行為改變，而且對 consumer 公告的是「不變」。
- **重現**：
  ```
  WITH_FIX1=1 changes/2026-12-07-a11y-semantics/04-verify/acceptance/r01-run.sh unit
  ```
  e12db3b 上的實際輸出（`evidence-r01/fix1-e12db3b.txt`）：
  ```
  × Checkbox label inside FormField + FormLabel
  × Checkbox label + consumer <label htmlFor>
  × Toggle label inside FormField + FormLabel
  × Radio label inside FormField + FormLabel
  Expected element to have accessible name:  Terms I agree         Received:  I agree
  Expected element to have accessible name:  Newsletter Weekly     Received:  Weekly
  Expected element to have accessible name:  Notifications Email   Received:  Email
  Expected element to have accessible name:  Billing Monthly       Received:  Monthly
  Tests  4 failed | 1 passed (5)
  ```
  同一檔複製到 1b6b106 的 `src/__verify_r01__/` 執行：`Tests  5 passed (5)`。兩邊 `r01-probe-names.test.tsx` 的完整輸出在 `evidence-r01/probe-names-*.txt`。
- **影響**：這種組合在 Form 系列很常見，例如外層 `FormLabel` 是問題（「通知」），元件的 `label` 是選項（「Email」）。螢幕閱讀器從念「通知 Email 開關」變成只念「Email 開關」。6 個本機 consumer 目前沒有這種用法（只有 ark-museum 兩處 `<Switch label="啟用" />`，沒有外層 label），所以不會立刻在線上出錯。不過元件庫已經對外宣稱名稱不變，這句話是錯的。
- **修法交給開發者選**：
  - (a) 保住名稱：不要在 input 上用會蓋掉其他 label 的 `aria-labelledby`，另找方法處理 axe 的 `label-title-only`，再用 storybook axe 確認錯誤 story 仍是 0 violation。
  - (b) 接受這個行為改變：改寫 changeset、MIGRATION 0.25.0 第 6 列與 03-build 偏離 1，明說「有 `label` 時名稱只取自元件自己的 label，外部 `<label for>`／`FormLabel` 不再併入名稱」，並說明 consumer 要怎麼避開（例如傳 `aria-labelledby` 自己組合）。(b) 改變了 consumer 可見的語意，需要使用者在閘門 B 明確同意。
  - 不論選哪個，請把 `r01-fix1-names.test.tsx` 的情境（或依 (b) 改寫後的期望值）納入常駐測試。

### 偏離與注入規則審查

- **偏離 1**：見 FIX-1。
- **偏離 2**（`role-supports-aria-props` 的 disable 註解）：合理。ARIA 1.2 的 `aria-invalid` 是全域屬性，D8 指定以 storybook axe 裁決，而 axe 對這些 story 是 0 violation。風險 R3 已記錄。
- **偏離 3**（收合時 children 只放 label）：符合 AC-05，展開時不變，已用測試驗證。
- **偏離 4**（收合時 children 為空也輸出 `sr-only` span）：沒有可觀察的負面影響。
- **偏離 5**（ColorPicker「色票按鈕」解讀為選色器觸發鈕）：見 O-3，不違反 AC。
- **偏離 6**（PinInput／DateRangePicker 的 rest props 落在外層 div）：與表 T 一致，AC-24 本來就不涵蓋。
- **偏離 7**（story 調整）：已核對，新增的錯誤 story 在 storybook 通過。
- **公開 API**：`api-report.txt` 與 1b6b106 逐字相同；`sidebar-item-parts.tsx`、`field-a11y.ts` 都沒有被匯出。
- **`aria-current` 注入規則**（`withAriaCurrent`）：只在 `active` 時處理；不是有效元素或是 Fragment 就原樣回傳；props 已有非 `undefined` 的 `aria-current` 就原樣回傳；其餘才 `cloneElement`。classic 與 rail 共用。上述行為都有測試覆蓋（AC-08、AC-09）。

### 6 個本機 consumer 的 `renderLink`（唯讀檢查）

- ark-crm 的 `PlatformLayout.tsx`、`CompanyViewLayout.tsx`、`CompanyLayout.tsx`，ark-museum 的 `AppShell.tsx`，arkite-admin-starter 的 `app/shell.tsx`：都是 classic，都寫成 `({ href, children, className }) => <Link … className={className}>{children}</Link>`。升版後每項變成單一 `<a>`，帶完整項目 class，作用中項目帶 `aria-current="page"`。
  - react-router-dom 7.18.2 的 `Link` 會把 `...rest` 展開到 `<a>`（`react-router/dist/development/chunk-62JRHF6Z.mjs` 約第 10563 行），Next 的 `Link` 會把 `restProps` 展開到 `<a>`（`next/dist/client/link.js:425`、`app-dir/link.js:364`），所以注入的 `aria-current` 確實會落到 `<a>`。
- ark-finance `AppLayout.tsx`：rail，升版後作用中群組新增 `aria-current`，其餘不變。
- ark-museum 手機 Drawer 的 `SidebarItem` workaround 仍是按鈕，e2e `shell-narrow-layout.spec.ts` 用 `drawer.getByRole('button', { name: '典藏單位' })`，不受影響。
- 本機 consumer 沒有找到以 `getByRole('button')` 抓側欄項目的測試。

## 6. 觀察（不擋 SHIP）

- **O-1**：M6（Fragment 也 clone）在本 repo 的測試環境是等價突變。React 18.3.1 對 `cloneElement(Fragment, { 'aria-current' })` 不會警告，也不會輸出屬性；我另外做了暫時測試確認，`console.error`／`warn` 都是 0。consumer 用的是 React 19（ark-crm 為 19.2.8），在 19 下這個判斷可能才有作用（Fragment 的 props 驗證）。本 repo 沒有 React 19 的測試環境，無法驗證。實作本身是對的。
- **O-2**：AC-08 的「恰有一個 `aria-current`」只在恰好一個項目匹配時成立。導覽中若同時有 `/a` 與 `/a/b`，在 `currentPath=/a/b` 時 `isActive` 兩個都會回傳 true，兩個都帶 `aria-current`。這是 0.24.0 就有的判定（AC-12 規定不得改變），不是本 change 造成的。我的 AC-01 property test 只檢查巢狀，沒有對這點下斷言。
- **O-3**：偏離 5 讓 ColorPicker 的預設色票按鈕沒有 `aria-describedby`。Design 表 T 的「色票按鈕」原本就有歧義，現在的解讀（只描述開原生選色器的觸發鈕）不違反任何 AC。
- **O-4**：AC-42 的對比依 AC 文字只量了 `background`。10 種主題都 ≥ 3:1；本輪沒有記錄最低值。
- **O-5**：R4 的情形確實存在：`FormMessage` 沒有渲染，或 consumer 覆寫了它的 id 時，`FormControl` 的 token 會指向不存在的元素。這已經寫進文件，屬於設計上接受的取捨。

## 7. 未驗證範圍

- WebKit／Firefox 的 Tab 序列與外框：本輪只在 Chromium 驗證。
- React 19 下 AC-09 的「不產生 React 警告」（見 O-1）。
- 實際螢幕閱讀器的朗讀：只用 dom-accessibility-api 的 computed name／description 與 axe 驗證。
- consumer 實際升版後的建置與測試：只做唯讀的程式碼與函式庫原始碼審閱，沒有在 consumer repo 執行。

## 8. 裁決

**FIX**。必修項只有 FIX-1，依 (a) 或 (b) 擇一處理（選 (b) 要使用者在閘門 B 明確同意這個語意改變）。回退路徑：純實作或文件修正，Verify → Build → Verify。其餘 44 條 AC 不需要重做；下一輪只需要重跑 `r01-run.sh all`、`WITH_FIX1=1` 的重現測試與 storybook。
