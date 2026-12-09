# 04 Verify round-01：FIX

verdict: FIX

- 被驗證 commit：`635bacf`（整合分支 `feat/0.26` HEAD；D 的 S1–S5、整合修正 `ee64ae4`、`f5a3a57`，以及 change C 的程式碼 slice）。驗證分支 `verify/d`
- 驗證者：獨立 agent（沒有參與實作）。測試依 `00-proposal.md`（revision 2）的 AC 與 `01-design.md`（revision 2）的不變量撰寫，不依實作
- 範圍：D 的檔案（`Alert`、`Toast`、`AnimatedToast`、`CommandDialog`、`TenantSwitcher`、`DatePicker`、`DateRangePicker`、`label-text`、`LoadingOverlay`、`FilterBarGroup`、`Popover`、i18n 守門測試、相關 story 與文件）。D 的程式碼在 `0417b55^1` 之前已合併，所以審查用 `git diff a19be69 635bacf -- <D 的檔案>`（`0417b55^1...635bacf` 只含 C 與第一批，不含 D 的產品碼）

## 結論

44 條有效 AC（AC-03 removed）：**42 PASS、2 FAIL（AC-11、AC-53）**。協調者指定的三項檢查都成立：Chromium 自己的 AX tree 算出的名稱正確（D-S3 偏離可接受）、axe 確實看得到開啟的 toast（D-S1 偏離必要）、Toast 容器是常駐的 polite live region。33 個定向突變中 32 個被測試抓到，剩下 1 個是等價突變。必修 2 項（F1、F2），各附可重現步驟。

## 必修（FIX）

### F1（AC-53）：`FilterBarGroup` 收到明確為 `undefined` 的命名 prop 時，群組沒有名稱

- 位置：`src/components/filter-bar/FilterBar.tsx` `FilterBarGroup`，內部的 `aria-label`／`aria-labelledby` 寫在 `{...props}` 之前
- 機制：包裝元件轉傳選填 prop 時常寫 `aria-labelledby={labelledBy}`，值為 `undefined`。`{...props}` 帶著 `'aria-labelledby': undefined` 這個 key，把內部的 `aria-labelledby={labelId}` 蓋掉，群組變成沒有名稱。元件自己用 `!= null` 判斷 consumer 有沒有命名，也就是把 `undefined` 當成「沒給」，後面的 spread 卻把它當成「給了空值」，前後不一致。字串 `label` 搭配 `aria-label={undefined}` 也一樣：`aria-label="Period"` 被蓋掉。AC-53 要求「群組名稱永遠非空」
- 重現：`src/components/filter-bar/group-naming.acceptance.test.tsx` 的 `FilterBarGroup with explicitly-undefined naming props (AC-53, round-01 F1)` 兩條 `it.fails`。把 `it.fails` 改成 `it` 後執行 `pnpm vitest run --project unit src/components/filter-bar/group-naming.acceptance.test.tsx`，兩條都失敗，訊息是 `Expected element to have accessible name: Node label / Received: ""`（字串那條是 `Period`）。另一條 property 測試 `AC-53 [property]`（key 不存在的組合）通過
- 修正方向（給開發者）：把內部命名移到 `{...props}` 之後，寫成 `aria-label={props['aria-label'] ?? (isText ? label : undefined)}`、`aria-labelledby={props['aria-labelledby'] ?? (…)}`，或者先從 props 解構出這兩個值再自行合併。修好後把兩條 `it.fails` 改成 `it`
- 嚴重度：中。名稱缺失只在 consumer 明確傳 `undefined` 時發生，但這正是包裝元件的寫法，而且元件會靜默輸出一個沒有名稱的 `role="group"`

### F2（AC-11）：在地化守門測試把字串裡的 `/*` 當成註解起點，兩個元件有大段程式碼沒有被掃

- 位置：`src/components/i18n-literals.test.ts` `stripComments`。整合修正 `ee64ae4` 加了 `/\/\*[\s\S]*?\*\//g`，這個正規式不認得字串
- 機制：`ImageUpload.tsx:55` `accept = 'image/*'` 從這一行起到下一個 `*/` 都被清成空白；`FileUpload.tsx:112` `type.endsWith('/*')` 起到第 179 行也是。這兩段包含 `ImageUpload` 的隱藏 input（`aria-label`、`sr-only` 所在處）與 JSX。AC-11 要求「在 `Alert.tsx` 以外的元件新增 `sr-only` 英文字面值時，測試失敗」，在這兩段裡不成立
- 重現（三種都只在本機暫時修改，驗證後已還原）：
  1. 在 `src/components/file-upload/ImageUpload.tsx` 的 `data-testid="image-upload-input"` 下一行加上 `title="Upload image"`，執行 `pnpm vitest run --project unit src/components/i18n-literals.test.ts`，結果 **6 passed**，沒有抓到
  2. 在同一處的 `)` 之後加上 `const _probe = <span className="sr-only">Remove image</span>`，結果 **6 passed**
  3. 在 `FileUpload.tsx` 的 `const handleRemove` 前一行加上 `const _probe = <button aria-label="Remove file" />`，結果 **6 passed**
  - 對照組：做第 1 種修改，但同時把 `accept = 'image/*'` 改寫成 `'image/' + '*'`，守門測試就會失敗並列出 `Upload image`。所以盲區的原因就是 `stripComments`
  - 腳本：`/private/tmp/claude-501/s/169898831005/scratchpad/guard_probe.py`、`guard_control.py`（本機暫存，步驟已完整寫在上面）
- 修正方向：只清掉不在字串或 template 裡的註解（最簡單的做法是逐字元掃描，追蹤 `'`、`"`、`` ` `` 的狀態），或改用 TypeScript scanner 取得註解範圍。再到 `the scanner` 自我測試補一條 `"accept = 'image/*'\n<button aria-label=\"Remove\">\n/* x */"` 必須回報 `Remove` 的案例
- 嚴重度：中。目前這兩段沒有寫死的英文（現有程式碼仍符合 I-3），但守門測試是 I-3 的 CI 機制，盲區讓這兩個元件之後的回歸不會被發現

## 協調者指定的檢查

### a. D-S3 偏離（`<span hidden title={name} />`）在真實 Chromium AX tree 的名稱

做法：`04-verify/ax/vitest.ax.config.ts` 註冊一個 browser command，透過 Playwright 開 CDP session，對每個 frame 呼叫 `Accessibility.getFullAXTree`，再用 `DOM.describeNode(backendNodeId)` 找出帶 `data-ax` 標記的節點，回傳 Chrome 計算出的 role 與 name。這是 Chrome 自己的 accname，不是 dom-accessibility-api，也不是 Playwright 注入的實作。執行方式：`pnpm vitest run --config changes/2026-12-09-a11y-remaining/04-verify/ax/vitest.ax.config.ts`（不進 CI，tsconfig、eslint、vitest 主設定都不包含這個目錄）。

| 情境                                                        | Chrome role／name                                                                                                                                     |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FormField label="Due date" required` 中的 `DatePicker`     | dialog「Due date December 2026」（不含星號）                                                                                                          |
| `DatePicker aria-label="生日"`                              | 「生日 December 2026」                                                                                                                                |
| `DatePicker aria-labelledby="ext"`                          | 「外部標籤 December 2026」                                                                                                                            |
| `DatePicker` 沒有命名來源                                   | 「December 2026」                                                                                                                                     |
| `DateRangePicker` input，`labelPlacement` top／inside／none | 日曆鈕「Open calendar Start」「Open calendar End」；開始欄位的彈出層 dialog「Start December 2026」                                                    |
| `DateRangePicker` zh-TW                                     | 「開啟日曆 開始」「開啟日曆 結束」                                                                                                                    |
| `DateRangePicker variant="calendar"`                        | dialog「Select date range」                                                                                                                           |
| 對照組（`harness-control.ax.test.tsx`）                     | hidden span 有 title 時貢獻 title，沒有 title 時不貢獻；`aria-labelledby` 指向不存在的 id 時退回 `aria-label`。證明回傳的名稱確實是 Chrome 計算的結果 |

結果：10/10 通過。**偏離 5 可以接受**。

### b. D-S1 偏離（meta `beforeEach` 清理）：axe 確實看到開啟的 toast

暫時在 `Toast`／`AnimatedToastItem` 的關閉鈕後面加一顆沒有名稱的 `<button>`：

| 突變                                                                      | 結果                                                      |
| ------------------------------------------------------------------------- | --------------------------------------------------------- |
| b1 Toast 內加無名按鈕                                                     | `Toast.stories` Default **失敗**（axe `button-name`）     |
| b2 AnimatedToast 內加無名按鈕                                             | `AnimatedToast.stories` Default **失敗**（`button-name`） |
| b3 同 b1，但改回 Design 3.9 原本的做法：在 play 結尾 `toast.dismissAll()` | **通過**（axe 看不到 toast）                              |

所以 `beforeEach` 清理是必要的偏離，原本的寫法會讓 axe 漏掉 toast。都已還原。

### c. Live region

`live-region.acceptance.test.tsx` 的「AC-07」：`ToastContainer`、`ImperativeToastContainer`、`AnimatedToastContainer` 在 store 為空時就存在，帶 `aria-live="polite"`、`aria-relevant="additions text"`、`aria-atomic="false"`，沒有 `role`；新增兩筆、關閉一筆之後根節點仍是同一個（`toBe`），所有 `status`／`alert` 都是它的後代。突變 M05、M06 都會讓它失敗。

## 驗證者新增的測試

| 檔案                                                                        | 涵蓋                                                                                      | project                    |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------- |
| `src/components/toast/live-region.acceptance.test.tsx`                      | AC-01、AC-02、AC-05 為 property；AC-04（Dismiss 不隨 locale）、AC-06、AC-07、AC-08、AC-09 | `unit`                     |
| `src/components/command-palette/CommandDialog.acceptance.keyboard.test.tsx` | AC-20 到 AC-23；AC-21、AC-22 另有 Playwright 真實按鍵版本（只在 Chromium 跑）             | `unit`＋`keyboard-browser` |
| `src/components/tenant-switcher/disclosure.acceptance.keyboard.test.tsx`    | AC-24、AC-25、AC-26 property、AC-27（含包在 `Modal` 內，以及真實按鍵）                    | `unit`＋`keyboard-browser` |
| `src/components/date-picker/popup-naming.acceptance.test.tsx`               | AC-30 到 AC-38；AC-33、AC-38 為 property                                                  | `unit`                     |
| `src/components/date-picker/popup-naming.acceptance.style.test.tsx`         | AC-33 的版面部分（`hidden`、`offsetHeight` 0、`display: none`）                           | `style-browser`            |
| `src/components/filter-bar/group-naming.acceptance.test.tsx`                | AC-50 到 AC-53（AC-53 為 property＋F1 的兩條 `it.fails`）、AC-56                          | `unit`                     |
| `04-verify/ax/*`                                                            | 檢查 a（CDP AX tree）＋對照組                                                             | 獨立設定，不進 CI          |

Property 測試沿用第一批的強化做法：`numRuns` 60 到 120，每條 60 秒 timeout，`interruptAfterTimeLimit` 40 秒，每次 run 在 `finally` 中 `cleanup()`，查詢限定在該次 render 的 container。在負載 40 到 70 下，每檔都在 5 秒內跑完。

## 突變（暫時修改、已還原；`git status` 確認產品碼無變動）

| ID  | 突變                                                                      | 結果     | 抓到的測試（節錄）                                                                        |
| --- | ------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| M01 | `Alert`：內部 role 移到 `{...props}` 之後                                 | KILLED   | AC-02 property；既有「a consumer's role wins」                                            |
| M02 | `Alert`：success → alert                                                  | KILLED   | AC-01 property；既有 2 條                                                                 |
| M03 | `Toast`：info 算成 urgent                                                 | KILLED   | AC-05 property、AC-06 toast.info；既有 2 條                                               |
| M04 | `AnimatedToast`：error → status                                           | KILLED   | AC-06 addToast(error)；既有 1 條                                                          |
| M05 | `ToastContainer`：拿掉 live 屬性                                          | KILLED   | AC-07 ×3；既有 1 條                                                                       |
| M06 | `AnimatedToastContainer`：拿掉 `aria-live`                                | KILLED   | AC-07；既有 1 條                                                                          |
| M07 | `Toast` 關閉鈕寫回字面值 `Close`                                          | KILLED   | AC-08 zh-TW／覆寫；守門測試                                                               |
| M08 | 守門允許清單刪掉 `Alert` 例外                                             | KILLED   | 守門測試「no component hard-codes…」                                                      |
| M09 | `Alert` 的 Dismiss 不再是字面值（模擬 change B）                          | KILLED   | 守門測試「every allowed literal is still there」（過期例外）                              |
| M10 | `TenantSwitcher` 新增 `sr-only` 英文字面值                                | KILLED   | 守門測試                                                                                  |
| M11 | `CommandDialog`：拿掉 Tab 限制                                            | KILLED   | AC-21 ×2；既有 2 條                                                                       |
| M12 | `CommandDialog`：拿掉焦點還原                                             | KILLED   | AC-22 ×4；既有 1 條                                                                       |
| M13 | `CommandDialog`：拿掉 `aria-modal`                                        | KILLED   | AC-20                                                                                     |
| M14 | `CommandDialog`：還原時不檢查 `isConnected`                               | SURVIVED | 等價突變：對已離開文件的元素呼叫 `focus()` 不會做任何事，也不會丟例外，行為不變。不算 FIX |
| M15 | `TenantSwitcher`：所有選項都加 `aria-current`                             | KILLED   | AC-26 property；既有 2 條                                                                 |
| M16 | `TenantSwitcher`：Escape 後不 focus trigger                               | KILLED   | AC-27 ×3；既有 1 條                                                                       |
| M17 | `TenantSwitcher`：Escape 不 `stopPropagation`                             | KILLED   | 只有本輪的「inside a Modal」抓到（開發者測試沒有涵蓋 Design 8 要求的 Modal 案例）         |
| M18 | `TenantSwitcher`：選取後不 focus trigger                                  | KILLED   | AC-27；既有 1 條                                                                          |
| M19 | `TenantSwitcher`：關閉時仍輸出 `aria-controls`                            | KILLED   | AC-24；既有 1 條                                                                          |
| M20 | `TenantSwitcher`：Escape 不清空搜尋                                       | KILLED   | AC-27 ×2；既有 1 條                                                                       |
| M21 | `label-text`：不排除 `aria-hidden`                                        | KILLED   | AC-31、AC-32(3)、AC-33；既有 2 條                                                         |
| M22 | `DatePicker`：`<label>` 優先於 `aria-label`                               | KILLED   | AC-32(2)、AC-33                                                                           |
| M23 | `DatePicker`：`aria-label` 優先於 consumer `aria-labelledby`              | KILLED   | AC-32(1)、AC-33                                                                           |
| M24 | `DatePicker`：隱藏 span 拿掉 `hidden`                                     | KILLED   | AC-33 property                                                                            |
| M25 | `DatePicker`：日曆鈕關閉時也輸出 `aria-controls`                          | KILLED   | AC-30 ×2；既有 1 條                                                                       |
| M26 | `DateRangePicker`：開啟時兩顆鈕都 `aria-expanded="true"`                  | KILLED   | AC-35/36 ×3；既有 1 條                                                                    |
| M27 | `DateRangePicker`：彈出層一律用開始欄位名稱                               | KILLED   | AC-35 ×6；既有 1 條                                                                       |
| M28 | `DateRangePicker`：結束日曆鈕不引用欄位名稱                               | KILLED   | AC-35/36、AC-38；既有 1 條                                                                |
| M29 | `DateRangePicker` calendar：彈出層拿掉 role                               | KILLED   | AC-37 ×2、AC-38；既有 1 條                                                                |
| M30 | `LoadingOverlay`：拿掉 `aria-labelledby`                                  | KILLED   | AC-50 ×3；既有 1 條                                                                       |
| M31 | `LoadingOverlay`：`aria-labelledby` 指向不存在的 id                       | KILLED   | AC-50 ×3；既有 1 條                                                                       |
| M32 | `FilterBarGroup`：consumer 給了 `aria-label` 仍輸出內部 `aria-labelledby` | KILLED   | AC-53 property；既有 1 條                                                                 |
| M33 | `FilterBarGroup`：ReactNode 標籤不輸出 `aria-labelledby`                  | KILLED   | AC-52、AC-53；既有 1 條                                                                   |

另有守門測試的盲區突變（F2）3 個，都**沒有被抓到**，列為 FIX。

## 逐條 AC

| AC             | 結果           | 證據                                                                                                                                                            |
| -------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01、AC-02   | PASS           | property 120／100 runs；M01、M02                                                                                                                                |
| AC-03          | removed        | proposal revision 2                                                                                                                                             |
| AC-04          | PASS           | `Alert.test.tsx` 只改 6 處 default／info／success 查詢；zh-TW 下仍為 Dismiss                                                                                    |
| AC-05 到 AC-08 | PASS           | 見上方新增測試與 M03 到 M07                                                                                                                                     |
| AC-09          | PASS           | `Toast.test.tsx` 只改 3 處、`elevation.style.test.tsx` 1 處，都在 AC-09 允許範圍內                                                                              |
| AC-10          | PASS           | storybook Alert／Toast／AnimatedToast 0 violation；檢查 b                                                                                                       |
| **AC-11**      | **FAIL**       | **F2**                                                                                                                                                          |
| AC-20 到 AC-27 | PASS           | 見上方；AC-21、AC-22、AC-27 有真實按鍵版本                                                                                                                      |
| AC-28          | PASS           | 既有 `TenantSwitcher.test.tsx` 沒有刪改斷言，且通過                                                                                                             |
| AC-29          | PASS           | storybook TenantSwitcher、CommandPalette 0 violation                                                                                                            |
| AC-30 到 AC-38 | PASS           | jsdom 名稱＋Chromium AX tree（檢查 a）＋style-browser                                                                                                           |
| AC-34、AC-39   | PASS           | 既有 DatePicker／DateRangePicker 測試沒有刪改斷言（unit＋keyboard-browser）                                                                                     |
| AC-40          | PASS           | storybook DatePicker InFormField、DateRangePicker Default／CalendarRange                                                                                        |
| AC-50 到 AC-52 | PASS           | M30、M31、M33                                                                                                                                                   |
| **AC-53**      | **FAIL**       | **F1**                                                                                                                                                          |
| AC-54          | PASS           | 既有 `FilterBar.test.tsx` 沒有刪改斷言                                                                                                                          |
| AC-55          | PASS           | JSDoc、`DESIGN.md`、4 個具名的 `PopoverContent`、Open story play；storybook 0 violation                                                                         |
| AC-56          | PASS           | `Popover.tsx` 執行期程式未變（diff 只有 JSDoc）；未命名時沒有新增屬性，也沒有警告                                                                               |
| AC-60          | PASS（D 範圍） | `api-surface.test.ts` 失敗，但差異全部來自 change C（AdminLayout、`useAdminLayout`、PageHeader `sticky`、Table `stickyHeader="page"`），沒有 D 元件或 locale 鍵 |
| AC-61          | PASS           | `pnpm build` 後 `git diff --exit-code llms.txt llms-full.txt bundle-isolation.txt` 為 0                                                                         |
| AC-62、AC-63   | PASS           | changeset 逐項涵蓋；`verify-changesets` 通過（Passed 6、Warned 3、Failed 0）；MIGRATION 與 Accessibility.mdx 都有                                               |
| AC-64、AC-65   | PASS           | `focus-source`、`focus-composite.style`、`a11y-overrides` 都沒有改動，且通過                                                                                    |

## 程式碼審查（D 的檔案）

除了 F1、F2，還有以下觀察，都不擋 SHIP：

1. **`DatePicker` 在 SSR 下印出 React 警告（新的回歸）**。`DatePicker.tsx` 新增的 `useLayoutEffect` 在 `renderToString` 時，每個實例都會印一次「useLayoutEffect does nothing on the server」（React 18.3.1）。重現：在 `@vitest-environment node` 下 `renderToString(<DatePicker aria-label="Due" />)`，並監看 `console.error`，會收到 2 次呼叫（已用暫時測試確認，之後刪除）。repo 其他地方都用 `useIsomorphicLayoutEffect` 避開這個警告（`PageHeader.tsx:89`、`admin-layout/use-layout-metrics.ts:17`，註解寫「no warning」）。不影響功能與 AC，建議順手改用同一個 helper。
2. **`Alert role={undefined}` 會讓 Alert 完全沒有 role**（與 F1 同一個機制）。這是基準既有的行為：`a19be69` 的順序是 `role="alert"` 在 `{...props}` 前面，Design 3.1 也明定這個順序，AC-01 只要求「沒有傳 role」的情況。建議修 F1 時一起處理，改成 `role={props.role ?? liveRole[...]}`。
3. **開發者測試的缺口**：Design 8 要求「包在 `Modal` 內按 Escape 只關切換器」，但開發者的 `TenantSwitcher` 測試沒有這個案例。M17（拿掉 `stopPropagation`）只有本輪測試抓到。現在已由本輪測試補上。
4. `CommandDialog` 的 Tab 限制沿用 `Modal` 的選擇器，沒有排除不可見的可聚焦元素（例如 `<input type="hidden">`、`display:none`）。對話框內若有這類元素放在最後，Tab 可能離開對話框。`Modal` 也有同樣的問題，現有用法裡沒有這種情況，所以不列為 FIX。
5. R2／R3 的人工螢幕閱讀器驗證（VoiceOver、NVDA）本輪沒有做，見「未驗證範圍」。

## 執行的命令（`635bacf`＋本輪測試）

| 命令                                                                                          | 結果                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`                                                                              | 通過                                                                                                                                                                                                                                                                                         |
| `pnpm lint`                                                                                   | 通過                                                                                                                                                                                                                                                                                         |
| `npx prettier --check`（本輪新增的檔案）                                                      | 通過                                                                                                                                                                                                                                                                                         |
| `pnpm test`（`unit`）                                                                         | 134 檔；2135 passed、2 failed、2 expected fail（F1 的 `it.fails`）、19 skipped（只在瀏覽器跑的真實按鍵案例）。2 個失敗都是 change C 造成的：`api-surface.test.ts`（C 的 API）、`a11y-naming-click.structure.test.tsx`（`DataTable.expanded` 的 thead 多了 C 的 `stickyHeader="page"` class） |
| `pnpm vitest run --project keyboard-browser --project style-browser`                          | 37 檔、835 通過                                                                                                                                                                                                                                                                              |
| `pnpm vitest run --project storybook`（D 的 10 個 story 檔）                                  | 10 檔、50 通過                                                                                                                                                                                                                                                                               |
| `pnpm vitest run --config changes/2026-12-09-a11y-remaining/04-verify/ax/vitest.ax.config.ts` | 2 檔、10 通過                                                                                                                                                                                                                                                                                |
| `pnpm build`                                                                                  | 通過；產生的檔案沒有變動                                                                                                                                                                                                                                                                     |
| `pnpm verify:treeshake`                                                                       | 只有 AC-15 FAIL（`useAdminLayout` 不在 `api-report.txt`，屬 C）。AC-30 `cjs-shared-state` PASS（`f5a3a57` 有效）                                                                                                                                                                             |
| `pnpm verify-changesets`                                                                      | Passed 6、Warned 3、Failed 0                                                                                                                                                                                                                                                                 |

## 未驗證範圍

- R2／R3 的人工螢幕閱讀器驗證（VoiceOver＋Safari、NVDA＋Chrome）：本環境做不到。Chrome AX tree 只能證明名稱與 role，無法證明實際播報次數。
- storybook 只跑 D 的 10 個 story 檔，沒有跑全部 story（第一批記錄的 `DataTable`、`Table` 等既有失敗不在本範圍）。

## 下一輪需要

1. 修 F1，並把 `group-naming.acceptance.test.tsx` 的兩條 `it.fails` 改成 `it`。
2. 修 F2，並在守門測試的 `the scanner` 自我測試補上字串含 `/*` 的案例。
3. 建議（不擋）：觀察 1（`useIsomorphicLayoutEffect`）、觀察 2（`Alert role={undefined}`）。
