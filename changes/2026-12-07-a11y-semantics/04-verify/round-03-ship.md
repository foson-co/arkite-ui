# 04 Verify round-03：無障礙語意三修（#12、#14、#19）

verdict: SHIP

- 被驗證 commit：`032b917`（分支 `feat/a11y-semantics`，本機、未 push）；受驗修正 `69640c9`（round-02 FIX-2／FIX-3），規格 `032b917`（Proposal／Design／Plan rev 2）；比較基準 `1b6b106`（0.24.0）
- 驗證者：獨立對抗驗證者（未參與實作，也不是 round-01／round-02 的驗證者）
- 日期：2026-12-07
- 依據：`00-proposal.md` rev 2（AC-35、AC-36 rev 2）、`01-design.md` rev 2（表 T、第 8 節）、`03-build.md`「round-02 FIX 修正」、`round-02-fix.md`
- 環境：vitest 4.1.2；`unit`（jsdom）、`keyboard-browser`、`style-browser`（Playwright Chromium，真樣式表）、`storybook`；axe-core 4.11.1。基準樹以 `git worktree add --detach <scratchpad>/base 1b6b106` 建立（另曾切到 `37e35fe` 確認新測試抓得到 FIX-2），驗完即刪
- 收尾時 `git diff -- src` 為空，`src/__verify_*` 已刪除，README status 未改

## 協調者裁定（本輪採用）

`RadioGroup` 為錯誤訊息 id 多呼叫一次 `useId()`，React 依樹路徑產生 id，子孫 radio 的 `id`／`for` 值因此位移（例如 `:R1:` → `:R3:`）。協調者裁定這屬於 AC-35「除新增 `aria-*`、`id` 外 DOM 結構相同」的允許範圍。本輪 SSR 比對因此把 `id` 與所有 id 參照屬性（`for`、`aria-describedby`、`aria-labelledby`、`aria-controls`、`aria-owns`）以「基準 → 變更」的一對一映射比對（依出現順序建立，衝突即失敗），而不是逐字比對；並另外確認 hydration 沒有 id mismatch 警告。

## 結論

round-02 的 FIX-2、FIX-3 都已解決，沒有新的 FIX：

- 三元件 DOM 回到 0.24.0：100 個 SSR 情境逐節點比對，只多出 `aria-*`／`id`（id 值依上述裁定映射）；hydration 100 例 0 警告。
- 名稱在 jsdom 與真 Chromium accessibility tree 都與 0.24.0 相同（100/100）；錯誤訊息在 description，不在 name（wrapping `<label>` 與 `CheckboxCard` 例外，0.24.0 的名稱本來就含訊息文字，見 O-3）。
- `label-title-only` 只在 `Checkbox` `Error`、`Toggle` `WithError` 關閉，只關這一條；storybook 失敗清單等於基準 7 個。誤判論點在 Chromium 實測成立。
- 滑鼠點方框／圓圈／軌道／文字 label 不出外框，鍵盤 Tab 出 2px 實線外框（含錯誤狀態）；`focus.style` 的 pointer-click 測試單獨跑與全檔跑都過。

## 1. 執行的命令與結果

| 命令                                                                                                                  | 結果                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `WITH_FIX1=1 acceptance/r01-run.sh unit`                                                                              | 7 檔、320 全過                                                                                                         |
| `acceptance/r01-run.sh all`                                                                                           | unit 315、keyboard-browser 8、style-browser 24，全過                                                                   |
| `acceptance/r02-run.sh all`                                                                                           | style 40 全過（FIX-2 已解）；unit 101 中 99 過、2 敗＝`RadioGroup` 兩例 `for` 的 useId 值位移（依裁定由 r03 取代）     |
| `acceptance/r03-run.sh all`（本輪新增）                                                                               | unit＋static 304 過（1 略過＝probe）；style-browser 24 全過                                                            |
| `r03-focus.style` 在 `1b6b106`／`37e35fe`                                                                             | 1b6b106：24 全過；37e35fe：8 敗（Checkbox／Radio 點方框／圓圈出框）→ 測試確實能抓 FIX-2                                |
| `vitest run --project style-browser src/theme/focus.style.test.tsx -t "pointer click on a checkbox, radio or switch"` | 1 過（單獨執行）                                                                                                       |
| `vitest run --project style-browser src/theme/focus.style.test.tsx`                                                   | 52 全過                                                                                                                |
| `vitest run --project storybook`                                                                                      | 414 過、7 敗；清單與 `evidence-r01/storybook-fails-1b6b106.txt` 逐字相同（`evidence-r03/storybook-fails-032b917.txt`） |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                                                                    | exit 0                                                                                                                 |
| `pnpm test`                                                                                                           | 104 檔過＋1 略過；1613 過＋10 略過                                                                                     |
| `vitest run --project keyboard-browser`                                                                               | 7 檔、74 全過                                                                                                          |
| `vitest run --project style-browser`                                                                                  | 16 檔、526 全過                                                                                                        |
| `pnpm build` 後 `git diff HEAD -- llms.txt llms-full.txt api-report.txt`                                              | 無差異（`api-report.txt` 與 `1b6b106` 亦無差異）                                                                       |
| `pnpm verify-changesets`                                                                                              | build 後 Failed 0（3 個警告為版本／tag 等發布前項目）；build 前跑會因 `dist/` 不存在而失敗，屬執行順序                 |
| `/Users/wilson/ai-memory/shared/bin/check-changes changes/`                                                           | 9 個 lifecycle change，錯誤 0（單獨檢查本 change 亦錯誤 0）                                                            |

## 2. 驗收測試（`acceptance/`，本輪新增 `r03-*`）

| 檔案                                              | project          | 內容                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `r03-cases.tsx`                                   | —                | 100 情境：r02 的 50 例＋`Checkbox`／`CheckboxCard`／`Radio`／`Toggle` 各 11 例（只有 error、只有 errorMessage、空 errorMessage、FormField＋FormMessage、FormField＋元件自身錯誤（AC-32）、FormField 無錯誤、consumer `<label htmlFor>`＋錯誤（有／無 label）、consumer `aria-describedby`、同頁兩實例、外層 label＋錯誤）、兩個 story 原樣、`RadioGroup` 4 例。每例附預期 description |
| `r03-probe.test.tsx`、`r03-baseline-1b6b106.json` | unit             | 在 1b6b106 擷取 `renderToString` 與 jsdom（`dom-accessibility-api`）name／description（`R03_OUT` 才執行）                                                                                                                                                                                                                                                                             |
| `r03-dom.test.tsx`                                | unit             | 「AC-35」逐節點比對（tag、文字、既有屬性值與順序；新增屬性只能是 `aria-*`／`id`；id 類屬性一對一映射；`aria-describedby` 允許在 consumer token 後追加），附比對器自測（拿掉 `for`、改 class、`for` 指錯、加 `data-*` 都會被抓）；「AC-36/20/21」名稱＝基準、描述＝預期、訊息不入名稱；「hydration」`hydrateRoot` 0 警告                                                               |
| `r03-axe-scope.test.ts`                           | unit             | 載入全部 `*.stories.tsx`，a11y 覆寫須恰等於 0.24.0 的 2 個＋本 change 的 2 個；`.storybook/` 無全域關規則；兩處註解含 False positive 與證據路徑                                                                                                                                                                                                                                       |
| `r03-focus.style.test.tsx`                        | style-browser    | 三元件 × 有／無錯誤：首次點方框／圓圈／軌道、先 Tab 再點、點文字 label 都不出框；真 Tab 出 2px 實線外框且 input 符合 `:focus-visible`。每例先放一個按鈕，避免依賴前一個測試的焦點狀態（round-02 O-4）                                                                                                                                                                                 |
| `r03-run.sh`                                      | —                | `unit`／`style`／`static`／`jsdom`／`probe`／`all`                                                                                                                                                                                                                                                                                                                                    |
| `r03-mutate.py`、`r03-mutations.json`             | —                | 定向突變                                                                                                                                                                                                                                                                                                                                                                              |
| `chromium-ax.mjs`（round-02，沿用）               | node＋Playwright | 兩邊 100 例 SSR 載入真 Chromium，讀 CDP accessibility tree 與 axe（`evidence-r03/chromium-ax-{1b6b106,032b917}.json`）                                                                                                                                                                                                                                                                |

## 3. 逐條驗證重點

### 3.1 三元件 DOM 與 1b6b106：PASS（AC-35，依裁定）

- `r03-dom`「AC-35」100/100 通過。差異只有：input 上新增 `aria-invalid`／`aria-describedby`、錯誤訊息 `<p>` 新增 `id`、`role="radiogroup"` 新增 `aria-invalid`／`aria-describedby`；`RadioGroup` 子孫 id 值一致位移。方框／圓圈／軌道的 `<label for>` 全部存在且指向 input。
- consumer 自己傳 `aria-describedby` 時，基準已有該屬性，變更版在 consumer token 之後追加錯誤 id（AC-25），比對器只容許這種追加。
- `hydrateRoot` 於變更版自己的 SSR 輸出上：100 例 `console.error`／`console.warn` 0 次、`onRecoverableError` 0 次。

### 3.2 可及名稱與描述：PASS（AC-20/21/23/25/26/30/32、AC-36 名稱部分）

- jsdom：100 例名稱與 1b6b106 逐一相同，例如 FormLabel「Group Inner」、consumer label「Outside Inner」、錯誤狀態「Inner」。描述與 `r03-cases` 的預期逐例相同（「Req」、「Bad」、「Bad Req」、「Hint Req」、E1/E2、RadioGroup P1/P2）。
- 真 Chromium accessibility tree：名稱 100/100 相同；描述差異 37 例，全部是預期新增的錯誤訊息。
- 沒有 consumer 傳入時，任何 input 都沒有 `aria-labelledby`。

### 3.3 `label-title-only` 範圍與誤判論點：PASS（AC-36）

- `r03-axe-scope`：story a11y 覆寫恰為 `tokens/Tokens#default`（color-contrast，0.24.0 既有）、`overlay/CommandPalette#default`（aria-required-children，既有）、`form/Checkbox#Error` 與 `primitives/Toggle#WithError`（各只關 `label-title-only`）。`.storybook/preview.ts` 仍只有 `a11y: { test: 'error-based' }`。
- storybook 失敗清單＝基準 7 個（DataTable 2、Table 1、WideTable 3、ScrollFade 1），沒有任何 `label-title-only`。
- 誤判論點實測：同一份 SSR 載入 Chromium，`Checkbox` `Error` story 的 input 名稱「Accept terms」、描述「You must accept the terms」；`Toggle` `WithError` 名稱「Accept the terms」、描述「You must accept the terms to continue」；axe 卻對同一頁報 `label-title-only`。名稱確實存在，axe 只看第一個 `label[for]`（無文字的方框／軌道），誤判成立。
- 常駐名稱測試：`Checkbox`／`Radio`／`Toggle` `*.test.tsx` 的 `* name` describe 含 FormLabel、consumer `<label htmlFor>`、`input + label`（或軌道）`for`＝input id、無 `aria-labelledby`。

### 3.4 FIX-2 回歸：PASS

`r03-focus.style` 24 例全過（含錯誤狀態），同一檔在 `37e35fe` 有 8 例失敗，在 `1b6b106` 全過；`r02-pointer-frame`／`r02-click` 40 例全過；`focus.style` pointer-click 測試單獨跑與全檔跑都通過。

### 3.5 其餘 AC 回歸：PASS

r01 腳本（含 `WITH_FIX1=1`）與全套測試都通過。從 round-02（`37e35fe`）到 `032b917`，src 只改了 `Checkbox`／`Radio`／`Toggle`、它們的測試、兩個 story、`radius.style.test.tsx` 選擇器還原與 `field-a11y.ts` 移除 `activatePreviousInput`，#12、#19 的程式碼沒有變動。

## 4. 突變（`acceptance/r03-mutations.json`、`evidence-r03/mutate-run.txt`）

以未突變的 `032b917` 為基準，任一檢查的結果摘要改變即算擋下；每次以 `git checkout -- <file>` 還原。

| #   | 突變                                                            | 結果 | 抓到的檢查                                                 |
| --- | --------------------------------------------------------------- | ---- | ---------------------------------------------------------- |
| M1  | `Checkbox` 方框 `<label>` 拿掉 `htmlFor`                        | 擋下 | 元件測試 3、r02-unit 18、r03 28                            |
| M2  | `Radio` 圓圈 `<label>` 拿掉 `htmlFor`                           | 擋下 | 元件測試 3、r02-unit 18、r03 33                            |
| M3  | `Toggle` 軌道 `<label>` 拿掉 `htmlFor`                          | 擋下 | 元件測試 1、r02-unit 18、r03 28                            |
| M4  | `Checkbox` `aria-describedby` 不再加錯誤 id                     | 擋下 | 元件測試 1、r01 4、r02-unit 3、r03 7                       |
| M5  | `Toggle` 拿掉 `aria-describedby`                                | 擋下 | 元件測試 1、r01 9、r02-unit 3、r03 9                       |
| M6  | `RadioGroup` 拿掉 radiogroup 的 `aria-describedby`              | 擋下 | 元件測試 1、r01 4、r03 3                                   |
| M7  | `.storybook/preview.ts` 全域關 `label-title-only`               | 擋下 | **只有** r03-axe-scope（storybook 仍全過，見 O-4）         |
| M8  | `Checkbox` `Error` 的關閉擴到 `label` 規則                      | 擋下 | **只有** r03-axe-scope                                     |
| M9  | `Toggle` `WithError` 拿掉關閉                                   | 擋下 | storybook 1 敗、r03-axe-scope                              |
| M10 | `Checkbox` input 加回 `aria-labelledby`（round-01 FIX-1 回歸）  | 擋下 | 元件測試 4、r01 2、r02-unit 18、r03 20                     |
| M11 | `RadioGroup` 錯誤 id 在 server／client 不同（hydration 不一致） | 擋下 | r03 hydration 1 敗（React 每個行程只警告一次 prop 不一致） |

M11 第一次執行時 hydration 測試的 console spy 在斷言失敗後沒還原，連帶 51 例失敗；改成 `afterEach` 還原後重跑為 1 例。M11 的 r02-unit「改變」是因為改用 `useState` 後子孫 id 不再位移、原本 2 敗消失，不是真的抓到。

## 5. 程式碼審查發現

沒有 FIX 級發現。`69640c9` 對 `1b6b106` 的三元件差異只剩：`aria-invalid`／`aria-describedby` 解構後寫在 `{...props}` 之後、錯誤 `<p>` 加 `id`、`Radio` input 上的 `role-supports-aria-props` disable（偏離 2）、`RadioGroup` 的 `useId`。`activatePreviousInput` 已完全移除（`field-a11y.ts` 只剩 `mergeDescribedBy`／`invalidAttr`）。

## 6. 觀察（不擋 SHIP）

- **O-1 consumer 自己跑 axe 會看到 `label-title-only`**：`Checkbox`／`Radio`／`Toggle` 有 `errorMessage`（且第一個 `label[for]` 是方框／圓圈／軌道）時，axe-core 4.11.1 新報 `label-title-only`；0.24.0 不會（`evidence-r03/chromium-ax-*.json`，12 例，例如「Checkbox story Error」「r02 Radio | label + error + errorMessage + description」）。repo 的 story 已關閉，但 consumer 用 jest-axe／Storybook a11y 測自己的表單時會新出現這個違規。changeset／MIGRATION 沒有提醒。建議補一句「這是 axe 誤判，名稱不變；可在該測試關 `label-title-only`」。AC-63 沒有要求這點，所以列為觀察。
- **O-2 `RadioGroup` 子孫自動 id 值改變**：依協調者裁定屬 AC-35 允許範圍；consumer 若有包含 `RadioGroup` 的 SSR／DOM snapshot，`:R1:` 類 id 會變。建議在 changeset 一句帶過。
- **O-3 錯誤訊息念兩次**：`CheckboxCard`（本身是包住訊息的 `<label>`）與 consumer 外層 `<label>` 包住元件時，0.24.0 的名稱本來就含錯誤訊息文字（例如「Inner Req」），現在描述也是「Req」，螢幕閱讀器會念兩次。名稱與 0.24.0 相同（AC 沒有要求改），只是記錄。
- **O-4 repo 內沒有常駐測試擋 axe 關閉範圍擴大**：M7、M8 只有本輪的 `r03-axe-scope`（驗證者測試）抓到，storybook 本身不會失敗。建議把 `r03-axe-scope.test.ts` 的檢查移進 repo（例如 `src/stories/a11y-overrides.test.ts`）。
- **O-5** `r02-names` 的「AC-35」區塊在 `032b917` 仍 2 敗（未正規化 `for` 值），依裁定改以 `r03-dom` 判定；下一輪若重跑 r02 腳本，這 2 敗是預期的。

## 7. 未驗證範圍

- Firefox／Safari、觸控、螢幕閱讀器實機朗讀：只在 Chromium 驗 accessibility tree 與外框。
- hydration 只在 jsdom 以 React 18.3.1 的 dev 警告與 `onRecoverableError` 判定；React 對同類 prop 不一致每個行程只警告一次，所以「0 警告」只能保證沒有任何一例觸發，不能逐例定位。
- #12、#19 的 AC 只做回歸（r01 腳本＋全套測試），程式碼在 round-02 之後沒有變動。

## 8. 裁決

**SHIP**。44 條 AC 全部 PASS（AC-35 依協調者對 `useId` 位移的裁定）。可進閘門 B。觀察 O-1、O-2 建議在合併前補進 changeset，O-4 建議另開小項。
