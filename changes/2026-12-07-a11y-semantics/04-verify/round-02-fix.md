# 04 Verify round-02：無障礙語意三修（#12、#14、#19）

verdict: FIX

- 被驗證 commit：`37e35fe`（分支 `feat/a11y-semantics`，本機、未 push）；受驗修正 `53670a1`（round-01 FIX-1）；比較基準 `1b6b106`（0.24.0）
- 驗證者：獨立對抗驗證者（未參與實作，也不是 round-01 的驗證者）
- 日期：2026-12-07
- 依據：`00-proposal.md` rev 1（含第 3 節「不得改變」欄）、`01-design.md` rev 1（I-8）、`03-build.md`「round-01 FIX 修正」、`round-01-fix.md`
- 環境：vitest 4.1.2；`unit`（jsdom）、`keyboard-browser`、`style-browser`（Playwright Chromium，真樣式表）、`storybook`；axe-core 4.11.1。基準樹以 `git worktree add --detach <scratchpad>/r02v/base 1b6b106` 建立，驗完即刪
- 收尾時 `git diff -- src` 為空，`src/__verify_*` 已刪除

## 結論

FIX-1 已修好：名稱在 50 種名稱來源組合下與 0.24.0 相同（jsdom 與真 Chromium accessibility tree 兩種量法），storybook 失敗清單仍等於 baseline 的 7 個。

但改寫的作法（方框／圓圈的 `<label>` 拿掉 `for`、改用 `activatePreviousInput` 以 script `focus()`＋`click()`）帶來兩個新問題：

- **FIX-2（中）**：滑鼠點 `Checkbox` 方框或 `Radio` 圓圈後，會畫出鍵盤 focus 外框。0.24.0 不會。repo 既有測試 `focus.style.test.tsx`「a pointer click on a checkbox, radio or switch draws no frame」**單獨執行時會失敗**；全檔執行會過，只是因為前面測試留下的焦點狀態剛好讓它過。
- **FIX-3（AC-35）**：拿掉 `for` 屬性不屬於 AC-35 唯一允許的例外（「新增的 `aria-*`、`id`」），所以照字面讀 AC-35 是 FAIL。要嘛改實作，要嘛在閘門由使用者同意修訂 AC-35。

## 1. 執行的命令與結果

| 命令                                                                                                                  | 結果                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `WITH_FIX1=1 acceptance/r01-run.sh unit`                                                                              | 7 檔、320 測試全過（含 `r01-fix1-names` 5 例）                                                                              |
| `acceptance/r01-run.sh all`                                                                                           | unit 315、keyboard-browser 8、style-browser 24，全過（AC-35 的 125 棵 tag＋class＋文字樹仍相同）                            |
| `pnpm test`                                                                                                           | 104 檔過＋1 略過；1613 過＋10 略過                                                                                          |
| `vitest run --project keyboard-browser`                                                                               | 7 檔、74 全過                                                                                                               |
| `vitest run --project style-browser`                                                                                  | 16 檔、526 全過（但見 FIX-2：其中一例只在全檔執行時過）                                                                     |
| `vitest run --project storybook`                                                                                      | 414 過、7 敗；失敗清單與 `evidence-r01/storybook-fails-1b6b106.txt` 相同（DataTable 2、Table 1、WideTable 3、ScrollFade 1） |
| `pnpm lint`、`pnpm typecheck`                                                                                         | exit 0                                                                                                                      |
| `pnpm build` 後 `git status`                                                                                          | 只有 `04-verify/` 新檔；`llms*.txt`、`api-report.txt` 沒有差異                                                              |
| `vitest run --project style-browser src/theme/focus.style.test.tsx -t "pointer click on a checkbox, radio or switch"` | **37e35fe：1 敗**（`expected 'solid' to be 'none'`）；**1b6b106：1 過**                                                     |
| `acceptance/r02-run.sh all`                                                                                           | unit：FIX-1 的 51 例全過、AC-35 strict 50 例全敗；style：7 敗（FIX-2）；在 1b6b106 跑，style 全過                           |

## 2. 驗收測試（`acceptance/`，本輪新增 `r02-*`）

| 檔案                                                    | project          | 內容                                                                                                                                                                                                                                                         |
| ------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `r02-cases.tsx`                                         | —                | 50 個情境：Checkbox／Radio／Toggle 各 16 個（有／無 label、consumer `aria-label`、consumer `aria-labelledby`、FormLabel（含 FormField errorMessage）、consumer `<label htmlFor>`、外層包住的 `<label>`、error＋description、disabled），加上 RadioGroup 2 個 |
| `r02-names-probe.test.tsx`、`r02-baseline-1b6b106.json` | unit             | 在 1b6b106 擷取 jsdom 名稱／描述與 `renderToString` 輸出（需設 `R02_OUT`，否則略過）                                                                                                                                                                         |
| `r02-names.test.tsx`                                    | unit             | 「FIX-1」：名稱＝基準；描述＝基準，只有錯誤訊息例外（AC-20/21）；consumer 沒傳時 input 不帶 `aria-labelledby`。「AC-35」：SSR 去掉 `aria-invalid`／`aria-describedby`／`id` 後須等於基準                                                                     |
| `chromium-ax.mjs`                                       | node＋Playwright | 把兩邊的 SSR 輸出載入真 Chromium，讀 CDP accessibility tree 的 name／description，再跑 axe-core（結果在 `evidence-r02/chromium-ax-*.json`）                                                                                                                  |
| `r02-click.style.test.tsx`、`r02-snapshots/`            | style-browser    | 每種元件 13 個情境（一般點擊、雙擊、disabled、`<fieldset disabled>`、readOnly、受控（state 不更新／有更新）、表單 reset 與 FormData、外層 `<label>`、點文字 label、Tab＋Space、Radio 群組重複點）；快照在 1b6b106 錄製                                       |
| `r02-pointer-frame.style.test.tsx`                      | style-browser    | FIX-2：點方框／圓圈後 input 不應符合 `:focus-visible`，方框 outline 應為 `none`（首次互動、鍵盤 Tab 之後再點、無 label 三種情況）                                                                                                                            |
| `r02-prevent-default.style.test.tsx`                    | style-browser    | 觀察用（O-1），`r02-run.sh obs`                                                                                                                                                                                                                              |
| `r02-run.sh`                                            | —                | `unit`／`style`／`obs`／`record`（只在 1b6b106 checkout 執行）／`all`                                                                                                                                                                                        |
| `r02-mutate.py`、`r02-mutations.json`                   | —                | 定向突變；以未突變時的結果為基準比較                                                                                                                                                                                                                         |

## 3. FIX-1 複驗：PASS

- jsdom（`dom-accessibility-api`）：50 個情境的名稱與 1b6b106 逐一相同，例如「Group Inner」（FormLabel）、「Outside Inner」（consumer htmlFor）、「Wrap Inner」（外層 label）、「AL」（consumer aria-label 優先）、「Ext」（consumer aria-labelledby 優先）、無 label 為空字串。描述只有在 `error`＋`errorMessage` 時多出「Req」，這是 AC-20/21 本來要的改變。
- 真 Chromium accessibility tree：50/50 名稱相同；描述只差同樣那 3 個錯誤情境。
- axe-core（預設規則）：每個情境的違規集合兩邊相同（`page-has-heading-one` 是測試頁面造成的；`label` 只出現在無 label 的情境與「Toggle 外層包住、本身無 label」，兩邊都有）。
- consumer 沒有傳時，沒有任何 input 帶 `aria-labelledby`。

## 4. 對抗審查：點方框／圓圈／軌道與原生 label 是否等價

用 `r02-click.style` 在真 Chromium 以 Playwright 真滑鼠操作，與 1b6b106 的快照比對（Toggle 軌道本來就包住 input，行為沒變，三組全部相同）：

| 情境                                           | 結果                                                                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 一般點擊：onChange 次數、checked、焦點在 input | 相同（onChange 1 次，沒有觸發兩次；input 的 click 1 次）                                                        |
| 一般點擊：input 是否 `:focus-visible`          | **不同**：Checkbox／Radio 為 true（基準 false）→ FIX-2                                                          |
| 雙擊                                           | 相同（Checkbox／Toggle 切換兩次回到 false；Radio 1 次）                                                         |
| disabled、`<fieldset disabled>`                | 相同（0 次、焦點不移動）                                                                                        |
| readOnly                                       | 相同（原生 checkbox 本來就不理 readOnly，兩邊都會切換）                                                         |
| 受控，state 不更新／有更新                     | 相同                                                                                                            |
| 表單 reset、FormData                           | 相同                                                                                                            |
| 外層 consumer `<label>` 包住後點方框           | 相同（onChange 1 次；外層 label 不會再觸發第二次）                                                              |
| 點文字 label、Tab＋Space                       | 相同（鍵盤不受影響）                                                                                            |
| Radio 點第二顆，再點已選取的那顆               | 相同                                                                                                            |
| SSR                                            | `renderToString` 去掉 aria-\*/id 後，唯一差異就是每個控制項少一個 `for`（50/50 情境）；`onClick` 不會輸出成屬性 |
| 觸控                                           | 未驗（見第 8 節）                                                                                               |

## 5. 程式碼審查發現

### FIX-2（中）：滑鼠點 Checkbox 方框／Radio 圓圈後出現鍵盤 focus 外框

- 位置：`src/utils/field-a11y.ts` 的 `activatePreviousInput`（`input.focus()`），由 `Checkbox.tsx`、`Radio.tsx` 的方框／圓圈 `<label onClick>` 呼叫。
- 原因：原生 `<label for>` 點擊時，Chromium 把它當成滑鼠聚焦，input 不符合 `:focus-visible`。改成 script 呼叫 `focus()` 之後，Chromium 依 script 聚焦的規則判斷：頁面上還沒有滑鼠聚焦過，或上一個焦點是鍵盤聚焦（使用者先 Tab、再改用滑鼠，這很常見），input 就會符合 `:focus-visible`，`peer-focus-visible:outline-2` 就畫出外框。
- 違反：Proposal 第 3 節「不得改變」欄的「外觀（class 與畫面）」，以及已出貨的「focus 外框只給鍵盤焦點」規則（`focus.style.test.tsx` 既有斷言）。
- 重現：
  1. `pnpm exec vitest run --project style-browser src/theme/focus.style.test.tsx -t "pointer click on a checkbox, radio or switch"` → 37e35fe 失敗 `expected 'solid' to be 'none'`；同一指令在 1b6b106 通過。
  2. `acceptance/r02-run.sh style` → `r02-pointer-frame` 6 例中 5 例失敗，在 1b6b106 6 例全過；`r02-click` 的「plain click」快照差 `"focusVisible": false → true`（Checkbox、Radio）。
- 補充：既有測試全檔執行會過，是因為前一個測試以滑鼠點了按鈕，焦點狀態剛好讓它過。這個測試對順序敏感，所以 Build 的「未修改即通過」不能當作這個行為的證據。
- 修正方向（只是建議，由開發者決定）：P1 探測把 `input.focus()` 改成 `input.focus({ focusVisible: false })` 後，`r02-pointer-frame` 全過、元件測試全過、`focus.style` 全過（`r02-mutations.json`「P1」）。不過 `FocusOptions.focusVisible` 的瀏覽器支援度要另外查（Safari）。另一條路是恢復原生 `for`，這也會一併解決 FIX-3，但要另外處理 axe `label-title-only`。

### FIX-3（AC-35）：拿掉 `for` 屬性不在 AC-35 允許的例外裡

- AC-35：「每個元素的 `className` 與 0.24.0 相同，**除新增的 `aria-*`、`id` 外** DOM 結構相同」；Proposal 第 3 節「不得改變」欄同樣寫「元件的 DOM 結構（除新增屬性與 id 外）」。這個例外把屬性列為比對對象，只容許**新增** `aria-*`／`id`。`53670a1` 移除了既有屬性 `for`，不在例外裡。
- 不是「只有字面問題」：consumer 看得到這個差異。repo 自己的 `radius.style.test.tsx` 就因為它失敗而必須修改，changeset／MIGRATION 也因此加了「用 `label[for=…]` 找不到方框」的遷移說明；此外，hydration 前（純 SSR 首屏）點方框／圓圈不會切換（基準是原生 label，可以切換）。
- 證據：`acceptance/r02-run.sh unit` 的「AC-35」50/50 失敗；diff 一律是方框／圓圈／軌道的 `<label>` 少了 ` for="…"`（`evidence-r02/r02-all-37e35fe.summary.txt`）。`className` 部分（r01 的 125 棵樹）仍 PASS。
- 解法二選一：(a) 實作保留 `for`；(b) 回 Proposal 修訂 AC-35，明確允許「裝飾用方框／圓圈／軌道 label 移除 `for`」，並由使用者在閘門同意（需求層回退：Verify → Proposal → … → Verify，影響只限 AC-35 文字）。實作者在 `03-build.md` 已預留這個裁決點。

### `radius.style.test.tsx` 選擇器改動：斷言強度不變

`label[for="agree"]` 改成 `#agree + label`。該樣本是 `<Checkbox id="agree" />`（無 label），在 0.24.0 兩個選擇器選到的是同一個元素（方框）；選不到時 `!` 之後的 `radiusOf` 會讓測試失敗，不會變成靜默通過；斷言 `toBe(4)` 沒有改。這個改動是範圍外檔案，但只是跟著 FIX-3 的 DOM 改變調整，本身沒有問題。

## 6. 突變（`acceptance/r02-mutations.json`）

以未突變時（37e35fe）各檢查的結果為基準：只要有任何一項檢查的失敗數改變就算擋下。每次突變後都以 `git checkout -- <file>` 還原。

| #   | 突變                                                   | 結果 | 抓到的檢查                                                                                            |
| --- | ------------------------------------------------------ | ---- | ----------------------------------------------------------------------------------------------------- |
| M1  | `activatePreviousInput` 只 click、不 focus             | 擋下 | 元件測試 2、r02-style 8（多 1）、focus.style 1                                                        |
| M2  | click 兩次                                             | 擋下 | 元件測試 3、r02-style 14                                                                              |
| M3  | Checkbox 恢復 `aria-labelledby`                        | 擋下 | 元件測試 4、r01 fix1 2、r02-unit 57（多 7）                                                           |
| M4  | Checkbox 方框加回 `htmlFor`（onClick 保留）            | 擋下 | 元件測試 4、r02-style 13（雙重觸發）                                                                  |
| M5  | Toggle 軌道加回 `htmlFor`                              | 擋下 | 元件測試 1（第一個 `label[for]` 須有文字）                                                            |
| M6  | 改看 `nextElementSibling`                              | 擋下 | 元件測試 6、r02-style 21、focus.style 1                                                               |
| P1  | （修正探測，不是突變）`focus({ focusVisible: false })` | —    | 元件測試、focus.style 全過；r02-style 剩 2（只是事件順序，之後已從快照移除）→ 改完後 FIX-2 的測試全過 |

## 7. 觀察（不擋 SHIP）

- **O-1 `preventDefault` 不再擋得住**（`r02-run.sh obs`，6 例中 3 例與基準不同）：ancestor 的 `onClickCapture` 呼叫 `preventDefault()` 時，原生 label 不會啟動 input；新作法仍然呼叫 `input.click()`。Checkbox 最後雖然沒有勾選（巢狀的 click 也被 preventDefault，瀏覽器還原了狀態），但 `onChange` 多被呼叫一次；Radio 圓圈本身的 click 被 preventDefault 時仍會選取。consumer 這樣用的情況很少見。
- **O-2 事件順序**：input 的 click／change 現在在方框的 click 冒泡到祖先之前就先執行（基準是方框 click 冒泡完才啟動 input）。祖先 onClick 的次數相同（2 次）。
- **O-3 hydration 前**：SSR 首屏點方框／圓圈沒有作用（已併入 FIX-3 的理由）。
- **O-4** `focus.style.test.tsx` 的「pointer click on a checkbox, radio or switch」對測試順序敏感，建議在測試開頭先把焦點狀態重設成已知狀態（或至少單獨跑一次），否則保護不了 FIX-2 這類回歸。

## 8. 未驗證範圍

- 觸控（tap）與 Firefox／Safari：只在 Chromium 驗過。FIX-2 在 Safari 的表現（以及 `focusVisible` 選項的支援度）未驗。
- 螢幕閱讀器實機朗讀：只比對了 accessibility tree 的 name／description。
- 其餘 41 條 AC 只做回歸（r01 腳本＋全套測試），沒有重新設計測試；這些 AC 的程式碼在 round-01 之後只有 `53670a1` 改動 Checkbox／Radio／Toggle。

## 9. 裁決

**FIX**。必修：

1. **FIX-2**：滑鼠點方框／圓圈不得畫出 focus 外框（`r02-pointer-frame` 與單獨執行的 `focus.style` 斷言要通過）。純實作，Verify → Build → Verify。
2. **FIX-3**：AC-35 與移除 `for` 的衝突，擇一處理：改實作保留 `for`，或由使用者在閘門同意修訂 AC-35（Proposal revision）。

下一輪：`WITH_FIX1=1 r01-run.sh unit`、`r01-run.sh all`、`r02-run.sh all`（若選 (b) 修訂 AC-35，`r02-names` 的「AC-35」區塊要依新文字調整）、單獨執行 `focus.style` 的 pointer-click 測試、storybook 失敗清單比對。
