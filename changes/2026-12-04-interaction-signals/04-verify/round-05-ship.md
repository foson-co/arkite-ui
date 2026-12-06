# 04 Verify round-05：互動訊號（F-4 方案 a 複驗：文件、規格、常駐測試）

verdict: SHIP

- 被驗證 commit：`f60b6f2`（分支 `feat/interaction-signals`，本機、未 push）；基底 `origin/main`＝`59db6bf`；前一輪 `a5e7f51`（`round-04-fix.md`，FIX：F-4）
- 驗證者：獨立對抗驗證者（未參與實作）。範圍：`b0d3fd7`（常駐測試）、`d6c1e62`（文件與規格 rev 5 補記）、`f60b6f2`（建置紀錄）
- 日期：2026-12-06
- 瀏覽器：Playwright Chromium（vitest `style-browser`／`keyboard-browser`）。本輪產品碼沒有變動，所以 WebKit 與五條建置路徑的矩陣不重跑，沿用 round-04 的結果（理由見第 1 節）
- 本輪的新檔案：
  - `acceptance/r05v-mutate.py`：突變腳本。檔名加 `v`，是為了不和開發者的 `r05-mutate.py`、`results/r05-mutations.json` 撞名
  - `acceptance/results/r05v-mutations.json`
  - `acceptance/results/r05v-adhoc-placements.json`：在 HEAD 上用暫時測試量了五個位置。暫時檔已刪除，`git status -- src` 乾淨
- 工作紀錄：跑突變腳本時，結果第一次寫到了開發者已提交的 `results/r05-mutations.json`。已經用 `git checkout --` 還原，本輪結果另存 `r05v-mutations.json`。收尾時 `git status` 只剩本輪新增的檔案，以及 orchestrator 未提交的 `README.md`

## 結論

F-4 依方案 a 處理。驗證結果：

- 產品碼沒有變動。
- 四份對外文件的新寫法都和實測一致。HEAD 上重量的五個位置都和文件寫的相符。
- 新常駐測試能擋下改變「`<body>` 子元素」行為的機制突變，round-04 存活的 N6 也在內。
- 閘門全過。
- AC-38、AC-39 由 FAIL 轉為 PASS。

沒有 FIX 級發現。

AC-11、AC-12 這次加上了範圍註記，屬於 **AC 文字變更**。被排除的位置雖然本來就不受支援，但在那裡提亮後的對比確實比基準差（見第 3 節）。所以閘門 B 需要使用者**明確簽核**這兩則註記，不能只當作措辭修正帶過。

## 1. 產品碼沒有變動，round-04 的量測仍然有效

`git diff --stat a5e7f51..f60b6f2 -- src` 只動了兩個檔：

```
 src/stories/docs/ThemeSystem.mdx       | 14 +++++++---
 src/theme/primary-hover.style.test.tsx | 47 +++++++++++++++++++++++++++++++---
```

- `src/styles/index.css` 與其他產品碼都沒有變動，所以 round-04 的結果都還有效：
  - 656 列 hover 矩陣
  - WebKit 的 328 列
  - 真的 `next build`
  - shadow 與 iframe 的量測
- 測試檔的改動只有兩處：`read()` 多一個 `container` 參數（預設 `undefined`，行為與之前相同），以及新增一個 `describe`。既有 72 個測試的斷言沒有被改寫。
- `#root` 是新測試自己建的容器。RTL 的 cleanup 會把掛在 `<body>` 下的 container 移除，`addStyle` 由 `afterEach` 清掉。後面的 destructive 與 AC-18 測試仍然通過，沒有洩漏的跡象。

## 2. 文件是否誠實

### 2.1 HEAD 上的實測

`results/r05v-adhoc-placements.json` 記錄了五個位置。品牌色 `#2563eb` 設在 `--color-primary`，按鈕放在 `#root` 裡，量 hover 時的顏色。

| 位置                                  | hover                       | 白字對比 | 文件寫的                                           |
| ------------------------------------- | --------------------------- | -------- | -------------------------------------------------- |
| `html`                                | 品牌色加深                  | 6.44     | `:root`／`html` 層級會加深：相符                   |
| `body`                                | 墨色加深                    | 16.32    | 「On `<body>` itself… default ink darkened」：相符 |
| `#root`（`body > *`），預設 light     | 品牌色提亮 `≈[64,120,240]`  | 3.83     | 「brand itself lightened… 3.83:1」：相符           |
| `#root > .wrap`（更下層），預設 light | 墨色提亮 `[59,55,52]`       | 11.10    | 「the hover there is lightened」：相符             |
| `#root`，violet（`applyTheme`）       | violet 主色加深，不隨品牌色 | 6.76     | 「the hover is not recalculated for it」：相符     |

round-04 的基準量測：`body > *` 與更下層的松煙基準都是墨色加深 `[29,26,23]`，白字 16.32。所以文件裡「earlier versions showed the default ink's darkened hover there」這句成立。

### 2.2 逐句核對

| 文件                                | 新寫法                                                                                                                                                               | 判定 |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `.changeset/interaction-signals.md` | 「every brand color set at `:root` / `html` level … keep the darkening」；Worth knowing 一項寫明 `<body>` 內不支援、`#root` 3.83:1、之前的版本是墨色加深             | 相符 |
| `DESIGN.md` Hover                   | 「a brand color set straight on `--color-primary` at `:root` / `html` level」；「A brand color on `--color-primary` of an element inside `<body>` is not supported」 | 相符 |
| `DESIGN.md` Theming                 | 列出 `@theme`、`:root`／`html`、`@layer base` 的 `:root`、樣式表之前四種寫法（round-04 都實測過）；`<body>` 內不支援、`#root` 3.83、`body` 本身是墨色加深            | 相符 |
| `MIGRATION.md` 第 17 列與品牌色一項 | 與 DESIGN 同義；影響範圍改為「已在 Chromium 與 WebKit 實測」                                                                                                         | 相符 |
| `ThemeSystem.mdx`                   | 與 DESIGN Theming 同義（沒提 `body` 本身，屬省略，不是錯誤）；瀏覽器改為「verified in Chromium and WebKit」                                                          | 相符 |

另外檢查了三件事：

- **殘留說法**：已經沒有「每個直接設在 `--color-primary` 的品牌色都會加深」這類句子。`DESIGN.md:63`、`llms-full.txt:260` 的「any brand color yields AA-passing pairs」講的是 `createTheme()` 的前景色挑選，與 hover 無關，不算。
- **未實測的瀏覽器版本**：changes/ 以外已經沒有「Chrome and Edge 111」「Firefox 151」「Safari 18」（`git grep` 0 筆）。
- **連結**：本輪 diff 新增的連結只有 `https://github.com/foson-co/arkite-ui/issues/18`。
- **生成檔**：
  - `llms-full.txt`：`pnpm build` 後工作樹乾淨，內容等於生成結果。
  - `api-report.txt`：`origin/main..HEAD` 與 `a5e7f51..HEAD` 都 0 diff。`node scripts/verify-tree-shaking.mjs` 重寫後也沒有 diff。

## 3. AC-11／AC-12 的範圍註記

**判定：沒有削弱任何先前驗過的情境。不過被排除的位置在對比上確實比基準差，需要使用者在閘門 B 明確簽核。**

**沒有削弱之前驗過的情境**

- 註記只排除一種寫法：「consumer 把 `--color-primary` 設在 `<body>` 以下的元素上」。round-01 到 round-04 的 AC-11、AC-12 證據裡，沒有一個情境落在這個範圍。
  - 那些情境是 preset、`applyTheme` 於 `html`／`body`、`themeToCSS`、`createTheme`、CLI、`violet.css`、巢狀 `.dark`，以及設在 `:root`／`html`／各層／樣式表之前的品牌色。
  - `applyTheme(theme, element)` 只寫 `--primary` 等 token，不寫 `--color-primary`（`src/theme/apply-theme.ts:26-29`），不受註記影響。
  - `#root { --primary: 品牌色 }` 寫的也是 `--primary`，不在排除範圍。
- 「從來不受支援」這個說法屬實：松煙基準在這個位置也不是品牌色的 hover。`body > *` 與更下層都顯示墨色加深 `[29,26,23]`，填色是品牌色，hover 卻是墨色。

**但這不是零成本的排除**

- 以 `#root` 為例：基準的 hover 雖然顏色不對，對比是 16.32；候選版是 3.83，低於 AC-12 對其他情境要求的 4.5。也就是說，對這個 consumer 常用的寫法（React 的 `#root`、app 外層包裝元素），本 change 讓 hover 的可讀性從「顏色錯但可讀」變成「顏色對但不可讀」。
- AC-12 的註記等於放棄了這個子樹的 `[59,55,52]` 與白字 ≥ 4.5 的保證。
- 已有的緩解：
  - 文件四處都寫明不支援，並給出數字（3.83:1）。
  - 常駐測試鎖定目前的行為，日後修正時必須刻意翻轉。
  - 改機制另開 #20 處理。
- 規格裡標的是「revision 不升、只收窄措辭」，但實際上改了 AC 的文字。依 change-lifecycle，這應該由使用者在閘門 B 確認。

## 4. 新常駐測試與突變

`known limitation (F-4): a brand color on a child of <body> is not recalculated` 在 HEAD 上通過，整個檔案 73 個測試全過。

這個測試斷言的是：

- 靜止時的填色是 `[37,99,235]`
- hover 與 deep 都等於在 `#root` 內解析出的提亮式，數值在 `[64,120,240]` ±1 以內
- 白字對比 < 4.5
- hover 不是墨色加深
- 同一頁上其他 `<body>` 子元素仍然是墨色提亮

突變腳本 `acceptance/r05v-mutate.py` 每次執行 `style-browser src/theme/`，跑完用 `git checkout --` 還原，收尾時 `git status -- src` 乾淨。結果在 `results/r05v-mutations.json`：

| ID  | 突變                                                                                      | 失敗數 | F-4 測試 | 備註                                                      |
| --- | ----------------------------------------------------------------------------------------- | ------ | -------- | --------------------------------------------------------- |
| N6  | （round-04 N6）提亮式改用 `hsl(var(--primary))`                                           | 1      | **擋下** | round-04 存活，本輪由新測試獨力擋下                       |
| N10 | 提亮規則改寫在 `body`，不寫在 `body > *`（hover 由 body 的墨色算出後繼承）                | 6      | **擋下** | 其他提亮與 AC-18 的測試也擋下                             |
| N11 | 提亮規則改寫在 `body *`（每個子孫都重新計算）                                             | 0      | 存活     | 只改變更下層的行為，`body > *` 仍是品牌色提亮。見觀察 O-2 |
| N12 | 提亮式改混 `var(--arkite-primary-probe)`，也就是 `<body>` 畫出的顏色（類似方案 b 的改法） | 5      | **擋下** | 日後真的改機制時，這個測試會依設計翻轉                    |
| N13 | 移除提亮宣告（整個功能關閉）                                                              | 6      | **擋下** |                                                           |
| T3  | 測試本身拿掉 `#root` 的品牌色規則                                                         | 1      | **擋下** | 證明這個測試確實依賴情境，不是空斷言                      |

按任務要求，N6 與另外兩個改變 `<body>` 子元素行為的機制突變（N10、N12）都被擋下。N11 存活的原因在 O-2。

## 5. 閘門（`f60b6f2`）

| 閘門                                                   | 結果                                                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `pnpm lint`                                            | 通過（0 warning）                                                                           |
| `pnpm typecheck`                                       | 通過                                                                                        |
| `vitest --project unit`                                | 104 檔、1,559 通過                                                                          |
| `vitest --project keyboard-browser`                    | 7 檔、74 通過                                                                               |
| `vitest --project style-browser`                       | 16 檔、524 通過（round-04 為 523，多出的 1 個是新測試）                                     |
| `pnpm format:check`                                    | 通過（本輪的 JSON 已用 prettier 格式化）                                                    |
| `pnpm build`                                           | 通過；工作樹乾淨，`llms.txt`、`llms-full.txt` 沒有變動                                      |
| `node scripts/verify-tree-shaking.mjs`                 | PASS；`api-report.txt` 0 diff                                                               |
| `pnpm verify-changesets`                               | 0 失敗、3 警告（`.npmrc` 不存在、8 個待處理 changeset、版本等於最新 tag，與 round-04 相同） |
| `npm pack --dry-run`                                   | 405 個檔案，沒有任何 `changes/` 路徑                                                        |
| `check-changes changes/2026-12-04-interaction-signals` | 見文末                                                                                      |

## 6. AC 狀態變動

| AC         | round-04 | round-05     | 依據                                                                          |
| ---------- | -------- | ------------ | ----------------------------------------------------------------------------- |
| AC-38      | FAIL     | **PASS**     | DESIGN.md hover 段已限定位置，並寫明 `<body>` 內不支援；與 2.1 節的實測相符   |
| AC-39      | FAIL     | **PASS**     | MIGRATION.md 第 17 列與品牌色一項已限定位置，給出 3.83 與基準行為；與實測相符 |
| AC-40      | PASS     | PASS         | changeset Worth knowing 一句已依 round-04 的建議限定位置                      |
| AC-11      | PASS     | PASS（附註） | 註記範圍外的證據不變；**註記本身待閘門 B 簽核**                               |
| AC-12      | PASS     | PASS（附註） | 同上                                                                          |
| AC-41      | PASS     | PASS         | build 後工作樹乾淨，`api-report.txt` 0 diff                                   |
| AC-42      | 未驗證   | 未驗證       | 尚未 push，MR pipeline 與 React 19 矩陣都還沒跑                               |
| 其餘 41 條 | PASS     | PASS         | 產品碼沒有變動，沿用 round-01 到 round-04 的證據                              |

## 7. 觀察（不擋 SHIP）

- **O-1：有一句「只在畫出的主色是墨色時」沒有把例外寫進同一句。**
  - 位置：changeset 的「This applies only while the primary actually painted is exactly the default ink」、`ThemeSystem.mdx` Interaction Signals 的「only while the primary actually painted is exactly that ink」、MIGRATION 第 17 列的「只在實際畫出的主色恰好是預設墨色時才提亮」。
  - 問題：在 F-4 的位置，畫出的是品牌色，hover 卻被提亮，這幾句字面上並不完全成立。
  - 為什麼只列觀察：三份文件都在同一份文件內明確寫了這個例外（MIGRATION 就在同一格），`DESIGN.md` 也用「as seen from `<body>`」精確限定了。讀者不會被誤導成「放在哪裡都安全」。
  - 建議：下次動這幾份文件時，在這幾句加上「at `:root` / `html` level」。
- **O-2：更下層的行為沒有常駐測試。**
  - 現況：品牌色寫在更下層時，hover 是墨色提亮 `[59,55,52]`，對比 11.10。這個行為沒有常駐測試，突變 N11（`body *`）因此存活。
  - 若 N11 成真，更下層也會變成品牌色提亮，例如 `#2563eb` 會降到 3.83。
  - 文件只說「the hover there is lightened」，沒有承諾一定是墨色，所以文件仍然相符，不算 FIX。
  - 建議：#20 修機制時，一併加一個更下層的案例。
- **O-3：測試註解和文件的說法不一致。**
  - `src/theme/primary-hover.style.test.tsx` 的註解寫「Brand colors are supported at :root / html / body only」，但文件把支援範圍定為 `:root`／`html`：寫在 `body` 時，hover 是墨色加深，不是品牌色的 hover。
  - 只是註解措辭，不影響行為，也不會出現在發布套件裡（`npm pack` 不含測試檔）。

## 8. 未驗證範圍

- AC-42：尚未 push，MR pipeline（含 React 19 矩陣）還沒跑。
- 本輪沒有重跑 WebKit、Firefox、五條建置路徑與 `next build`。理由是產品碼沒有變動，round-04 的結果仍然有效。Firefox 從來沒有實測過，對外文件也已經不再宣稱 Firefox。

## 9. 閘門 B 需要人工判斷的事項

1. **AC-11、AC-12 範圍註記（AC 文字變更）的簽核**：接受「`--color-primary` 設在 `<body>` 以下元素」不在保證範圍內。代價是 `body > *`（例如 `#root`）的品牌色 hover 從基準的「墨色加深，16.32」變成「品牌色提亮，3.83」，可讀性比基準差，目前只靠文件與 #20 處理。
2. **是否接受目前的支援邊界**：文件把支援範圍定為 `:root`／`html`，不含 `body`；寫在 `body` 上的品牌色，hover 是墨色加深（與基準相同）。
3. **#20 的優先順序**：決定改機制要排在 0.24.0 之前還是之後。若排在之後，3.83 會隨 0.24.0 發布。
4. O-1 的措辭是否要在發布前補上「at `:root` / `html` level」（可選）。
5. AC-42 要等 push 之後由 MR pipeline 補驗。

## check-changes

見執行輸出：`/Users/wilson/ai-memory/shared/bin/check-changes changes/2026-12-04-interaction-signals` 0 errors。
