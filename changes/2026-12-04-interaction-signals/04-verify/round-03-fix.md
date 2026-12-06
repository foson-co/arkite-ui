# 04 Verify round-03：互動訊號（F-2 複驗）

verdict: FIX

- 被驗證 commit：`a3ce252`（分支 `feat/interaction-signals`，本機、未 push）；基底 `origin/main`＝`59db6bf`；前一輪 `ff703aa`（`round-02-fix.md`）
- 驗證者：獨立對抗驗證者（未參與實作）。範圍是 F-2 的修正：`64cbe57`（文件、規格 revision 4）、`a3ce252`（常駐測試）。不是整輪重驗
- 日期：2026-12-05；瀏覽器只有 Playwright 1.58.2 的 Chromium 145
- 新增腳本：`acceptance/r03-remedy.mjs`（自寫，不用開發者的 `f2-remedy.mjs`）、`acceptance/r03-mutate.py`；結果 `acceptance/results/r03-*`
- `ff703aa..a3ce252` 的 `src` 只動了 `src/stories/docs/ThemeSystem.mdx` 與 `src/theme/primary-hover.style.test.tsx`，產品碼沒變。所以**本輪不重跑 AC-33／capture**，AC-01 到 AC-15、AC-17 到 AC-37、AC-43 到 AC-45、AC-47 沿用 round-02 的結果

## 結論

F-2 的機制部分已依裁決處理：AC-16 的修訂範圍與實測一致，已知限制的描述也正確。文件給的補救寫法（`:root { --color-primary: X; --primary: <X 的 HSL> }`）在四條建置路徑、六個品牌色上都會加深，結果與松煙基準逐值相同。常駐測試守得住。

**FIX 1 項（F-3，只需改文件）**：補救句沒有寫 `--primary` 要放在哪裡。changeset 的寫法最容易讓人放錯。consumer 若把 `--primary` 放在三個常見位置之一：跟 `--color-primary` 一起寫進 `@theme`、寫在 `@layer base` 裡、放在 `styles.css` 之前，它都會被元件庫自己的 `:root { --primary }` 蓋掉，`--color-primary` 卻仍然生效。結果品牌色看得到，hover 卻照樣提亮，白字 3.83:1。補救要避免的正是這個結果。同樣的 CSS 在松煙基準上是 6.44:1。

## 1. 補救寫法：tarball consumer、真指標 hover

**作法**：

- 在 `a3ce252` 上執行 `pnpm build` 與 `pnpm pack`，產生新的 tarball。松煙基準用 round-01 的 `origin/main` tarball。
- consumer 的 CSS 直接寫進建置的入口檔，不是在執行期注入。這樣每個壓縮器都會處理到 consumer 的宣告，也會處理到元件庫的 `style()` 條件。
- 建置路徑：`@tailwindcss/vite` 加 Vite，`cssMinify` 分別為不壓縮、esbuild、lightningcss；另一條是 `@tailwindcss/postcss` 加 Next 的 cssnano-simple（`next-css.cjs`）。
- 量測：預設主題，滑鼠真的移到主要按鈕上（`hovered` 全部為 true）。同一頁內以 `color-mix(in oklab, <靜止色> 88%, black/white)` 算出加深與提亮的參考色，用來分類。
- 共建置 202 個產物；另外以松煙 tarball 跑同一套案例，作為基準（`results/r03-rows-soot-all.json`）。

重跑方式：`node r03-remedy.mjs <a3ce252 tgz> <soot tgz> <work>`。

### 1a. 文件寫法（`:root` 不分層、`styles.css` 之後）

四條路徑結果逐值相同，下表每格同時代表四條路徑：

| 品牌色                       | `--primary`（四捨五入的 HSL） | 只設 `--color-primary`（重現） | `:root` 同時設兩者       | `@theme { --color-primary }` 加 `:root { --primary }` | 松煙基準    |
| ---------------------------- | ----------------------------- | ------------------------------ | ------------------------ | ----------------------------------------------------- | ----------- |
| `#2563eb`                    | `221 83% 53%`                 | 提亮 `[64,120,240]`，3.83      | 加深 `[29,82,198]`，6.44 | 加深，6.44                                            | 加深，6.44  |
| `#6b7280`（中灰）            | `220 9% 46%`                  | 提亮，3.65                     | 加深 `[89,95,107]`，6.04 | 加深，6.04                                            | 加深，6.04  |
| `#fbbf24`（淺色）            | `43 96% 56%`                  | 提亮，1.47                     | 加深，2.22               | 加深，2.22                                            | 加深，2.22  |
| `#10b981`（淺色）            | `160 84% 39%`                 | 提亮，2.10                     | 加深，3.30               | 加深，3.30                                            | 加深，3.30  |
| `#24201d`（墨色本身的 sRGB） | `26 11% 13%`                  | 提亮，11.26                    | 加深，16.44              | 加深，16.44                                           | 加深，16.44 |
| `#2a2420`（接近墨色）        | `24 14% 15%`                  | 提亮，10.54                    | 加深，15.73              | 加深，15.73                                           | 加深，15.73 |

表中數字是白字（`primary-foreground`）在 hover 底色上的對比。

- **補救成立**：每個品牌色、每條路徑都加深，且與松煙基準逐值相同。`#2563eb` 與中灰在 hover 時白字 ≥ 4.5:1。
- 兩個淺色品牌白字到不了 4.5:1，但它們靜止時本來就不到（1.57、2.39），這是品牌色本身的對比問題，不是本 change 造成的。hover 的對比比靜止時高，也與基準相同。
- **dark 模式**（`#2563eb`，兩種寫法 × 四條路徑）：加深 `[29,82,198]`。白字 2.56 是因為 dark 的 `primary-foreground` 是深色，consumer 沒有改它；結果與松煙基準相同。
- **「接近松煙」的四捨五入**：窮舉 sRGB 每個通道 0 到 79，沒有任何 8-bit 色碼的 HSL 四捨五入後恰好是 `24 10% 13%`。墨色本身（`#24201d`）會變成 `26 11% 13%`，所以依文件換算出來的 `--primary` 不可能撞上條件一。只有 consumer 照抄 `24 10% 13%` 這個字串時才會提亮（`adv/soot-channels-literal`），而這就是預設墨色本身。
- `--primary` 只設 HSL、不設 `--color-primary`（文件的第一推薦）：四條路徑都加深。

### 1b. 對抗：照文件寫，還會不會提亮？

品牌色固定為 `#2563eb`，候選版四條路徑結果都相同；最後一欄是松煙基準，只跑不壓縮：

| 案例                                                                       | 候選版 hover                    | `<body>` 看到的 `--primary` | 松煙基準                      |
| -------------------------------------------------------------------------- | ------------------------------- | --------------------------- | ----------------------------- |
| `--primary: 221, 83%, 53%`（逗號）                                         | 加深，6.44                      | `221, 83%, 53%`             | 6.44                          |
| `221.2 83.2% 53.3%`（小數）、`221deg 83% 53%`、多餘空白                    | 加深，6.44                      | 原字串                      | 6.44                          |
| **`@theme { --color-primary: X; --primary: H; }`（兩個都寫進 `@theme`）**  | **提亮 `[64,120,240]`，3.83**   | `24 10% 13%`                | 6.44                          |
| **`@layer base { :root { --color-primary: X; --primary: H; } }`**          | **提亮，3.83**                  | `24 10% 13%`                | 6.44                          |
| **寫在另一個檔、在 `styles.css` 之前 `@import`**                           | **提亮，3.83**                  | `24 10% 13%`                | 6.44                          |
| `:root { --color-primary: X }` 加 `.dark { --primary: H }`（只在 dark 設） | 提亮，3.83（light）             | `24 10% 13%`                | 6.44                          |
| `html { … }`（不是 `:root`，特異性較低）                                   | 提亮，3.83                      | `24 10% 13%`                | 6.44                          |
| `body { --color-primary: X; --primary: H }`                                | `[29,26,23]`（墨色加深），16.32 | `221 83% 53%`               | 相同 `[29,26,23]`（既有行為） |

- 粗體三列就是 F-3。原因相同：`--primary` 落在 `@layer theme`、`@layer base`，或出現在元件庫不分層的 `:root { --primary: 24 10% 13% }` 之前，所以輸給元件庫；`--color-primary` 卻贏過 `@layer theme` 裡元件庫的值，品牌色照樣出現。consumer 看到品牌色已經套上，hover 卻悄悄提亮。
- 寫在 `.dark`、`html` 上不算照文件寫，記為觀察。
- 寫在 `body` 上時，hover 是墨色加深：`--color-primary-hover` 在 `:root` 就已經算好了。這在松煙基準上也一樣，不是本 change 造成的，對比也沒有問題，記為觀察。

## 2. AC-16（revision 4）與已知限制：四條路徑

預設主題 light，`:root` 不分層、寫在 `styles.css` 之後；四條路徑結果逐值相同：

| consumer 寫的值                                                              | 候選版                  | 松煙基準          | 判定                                 |
| ---------------------------------------------------------------------------- | ----------------------- | ----------------- | ------------------------------------ |
| 無                                                                           | 提亮 `[59,55,52]`，11.1 | 加深 `[29,26,23]` | AC-11（設計如此）                    |
| `:root` `rgb(200, 30, 30)`、`#1d4ed8`、`… 85%, black)`                       | consumer 的值           | 同                | AC-16 PASS                           |
| `:root` `color-mix(in oklab, var(--color-primary) 88%, black)`，以及 `88.0%` | 提亮 `[59,55,52]`       | 加深              | 已知限制，AC-16 已排除，文件已寫明   |
| `body` `rgb(200, 30, 30)`                                                    | 提亮（被蓋掉）          | consumer 的值     | 與文件「寫在 `<body>` 會被蓋掉」相符 |
| `#root`（`<body>` 更下層）`rgb(200, 30, 30)`                                 | consumer 的值           | 同                | 與 MIGRATION「更下層仍勝出」相符     |
| 品牌色 `:root --color-primary` 加 `… 85%, black)`                            | `[28,78,189]`，6.88     | 同                | AC-16 PASS                           |
| 品牌色 `:root --color-primary` 加預設加深式                                  | 提亮，3.83              | 加深，6.44        | 已知限制（文件已寫明）               |
| 補救（同時設 `--primary`）加預設加深式                                       | 加深，6.44              | 同                | 與文件一致                           |

AC-16 的修訂只排除「與預設加深式同色」的值。AC-11、AC-12 沒有改動。AC-46 要求每條路徑上 AC-16 都成立，這裡以修訂後的範圍逐路徑驗過，沒有別的 AC 跟著被放寬。

## 3. 常駐測試與突變

`acceptance/r03-mutate.py` 只改 `src/styles/index.css`，跑 `style-browser` 的 `primary-hover.style.test.tsx`，每次結束都以 `git checkout --` 還原，結束時 `git status -- src` 為空。結果記在 `results/r03-mutations.json`：

| ID  | 突變                                                           | 失敗數 | 擋下突變的新測試                                                                                  |
| --- | -------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| M1  | 拿掉 `style(--primary: 24 10% 13%)` 條件                       | 50     | `#2563eb with --primary set to 'its HSL channels'`、`'any non-default value'`（補救的前提被破壞） |
| M2  | 拿掉探針條件                                                   | 3      | `a value other than the default darkening (85 percent) wins` × 2                                  |
| M3  | 條件一改成對任何主色都成立 `(not style(--primary: r03-never))` | 50     | 同 M1 兩個                                                                                        |
| M4  | 提亮規則改為混黑（完全不提亮）                                 | 6      | `known limitation (#18) … stays lightened` × 2                                                    |
| M5  | 探針不設值（模擬一個假的 #18 修正）                            | 6      | 同 M4 兩個（#18 若真的修好，這兩個測試會依註解的指示被刻意改寫）                                  |
| M6  | 探針改註冊為 `syntax: '*'`                                     | 0      | 無（見觀察 O-13）                                                                                 |

- M3 第一次寫成沒加括號的 `not style(a) and style(b)`。這個寫法語法不合法，整條規則被丟掉，結果等於 M4，不能代表「條件一恆成立」。加上括號後重跑，表中是重跑的結果。
- 未突變時：`style-browser` 加 `keyboard-browser` 共 587 個測試通過，比 round-02 多 6 個，正好是新增的 3 組 × 2。

## 4. 文件誠實

| 敘述（四處文件，llms 為生成檔）                                                       | 實測                                                                                                 | 結果    |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------- |
| 只覆寫 `--color-primary` 時 hover 提亮，`#2563eb` 白字約 3.8:1                        | 3.83，四條路徑                                                                                       | 相符    |
| `#2563eb` 的 HSL 為 `221 83% 53%`                                                     | 換算結果相同                                                                                         | 相符    |
| 同時把 `--primary` 設成同色的 HSL，hover 就會加深                                     | `:root`（不分層、在 `styles.css` 之後）成立；放在 `@theme`、`@layer`，或在 `styles.css` 之前時不成立 | **F-3** |
| 與預設加深式同色的覆寫不會被偵測，在預設 light 仍提亮；改用具體顏色或其他比例         | 88%、88.0% 仍提亮；`#1d4ed8`、`rgb(…)`、85% 勝出                                                     | 相符    |
| `:root` 覆寫在每個主題都勝出；寫在 `<body>` 會被蓋掉；更下層的元素仍勝出（MIGRATION） | 相符                                                                                                 | 相符    |
| 提亮條件（DESIGN）：「沒有在 `:root` 被覆寫成預設加深式以外的值」                     | 相符                                                                                                 | 相符    |

- 外部連結：自 `origin/main` 以來新增的文字中，只有 `github.com/foson-co/arkite-ui/issues/16`、`/17`、`/18`。#18 是 OPEN，標題 "Primary hover is lightened when only --color-primary is overridden"。
- `pnpm build` 與 `verify:treeshake` 跑完後工作樹乾淨，只剩開工前就有的 `README.md` 修改；`llms-full.txt` 與 HEAD 一致。

## 5. 規格

- README、Proposal、Design 都是 revision 4；Design `based_on_proposal_revision: 4`，Plan `based_on_design_revision: 4`，Build 三個 `based_on_*` 都是 4。
- 修訂紀錄與階段表都有記載。`check-changes` 錯誤 0（見最後）。
- AC-16 的 EARS 只多一個排除條件，AC-46 引用它的方式沒有變。

## FIX

### F-3：補救寫法沒有寫 `--primary` 的位置；三種常見放法下 hover 仍提亮、白字 3.83（文件誠實；AC-40，並涉及 AC-38、AC-39）

- **位置**：
  - `.changeset/interaction-signals.md` 第一個 "Worth knowing" 項目：只寫 "also set `--primary` to the same color's HSL channels (for `#2563eb`, `--primary: 221 83% 53%`)"，完全沒寫位置。前一句剛舉了 `@theme { --color-primary: … }`，讀者最自然的做法是把 `--primary` 一起放進同一個 `@theme`。
  - `DESIGN.md` Theming 段、`MIGRATION.md` 品牌色一項、`ThemeSystem.mdx`：範例都寫在 `:root`，但沒寫「不分層、放在 `styles.css` 之後」。同一份文件替 `--color-primary-hover` 寫了這個條件，AC-16 的 EARS 本身也是這樣限定。
- **重現**：
  - 指令：`cd changes/2026-12-04-interaction-signals/04-verify/acceptance && node r03-remedy.mjs <a3ce252 tgz> <soot tgz> <work>`
  - 看 `results/r03-remedy.txt` 的 `adv/both-in-@theme`、`adv/@layer-base`、`adv/before-styles` 三組，各四條路徑
  - 最小重現：consumer 的 `app.css` 寫 `@import '@arkite-ui/core/styles.css'; @theme { --color-primary: #2563eb; --primary: 221 83% 53%; }`。主要按鈕靜止時是 `[37,99,235]`，hover 變成 `[64,120,240]`，白字 3.83；`<body>` 的 `--primary` 仍是 `24 10% 13%`。同一份 CSS 在松煙基準是 `[29,82,198]`，6.44。
- **為什麼是 FIX**：
  - 補救就是為了避免「品牌色看得到、hover 卻提亮到 3.8:1」，而這三種放法正好重現這個結果。
  - 失敗是無聲的：`--color-primary` 照樣生效，品牌色看起來正常。
  - `@layer base { :root { … } }` 是 shadcn 系 HSL token 的慣用寫法；本套件的 token 正是這種格式。
  - 同一份 CSS 在 0.23.x／松煙都是加深，所以對這些 consumer 而言是回歸。
- **建議（只改文件，機制不動）**：四處補救句都寫明「在 `:root`、不分層、放在 `styles.css` 之後，與 `--color-primary-hover` 的覆寫相同；寫進 `@theme` 或 `@layer` 會被元件庫自己的 `--primary` 蓋掉」。changeset 至少要補上 `:root`；改完後重新產生 llms。可另補一個常駐測試，把 `@layer base` 的寫法鎖成預期會提亮的已知行為，方便文件與行為一起維護。修完只需重跑 `r03-remedy.mjs` 的 `adv/*` 與文件對照。

## 全閘門（在 `a3ce252`）

| 指令                                                        | 結果                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| `pnpm lint`、`pnpm typecheck`                               | 通過                                                         |
| `pnpm test`                                                 | 104 個檔、1,558 個測試通過                                   |
| `vitest --project keyboard-browser --project style-browser` | 23 個檔、587 個測試通過（round-02 是 581，加上 F-2 的 6 個） |
| `pnpm format:check`                                         | 通過（含本輪新增檔）                                         |
| `pnpm build`                                                | 通過，工作樹乾淨                                             |
| `pnpm size`                                                 | 965 B／1.29 kB／3.01 kB，與 round-02 相同                    |
| `pnpm verify:treeshake`                                     | PASS：10,844／11,552／66,551／13,483，與 round-02 相同       |
| `pnpm verify-changesets`                                    | 通過（3 個警告、0 個失敗，與 round-02 相同）                 |
| `check-changes changes/`                                    | 錯誤 0                                                       |

## 觀察（不擋 SHIP）

- **O-13**：探針的 `<color>` 註冊（M6 改成 `'*'`）沒有任何常駐測試擋下。理由寫在 `index.css` 的註解：壓縮器會改寫空白。這一點只由 AC-46 的建置路徑驗收守住，本輪四條路徑都正常。屬於 F-2 之前就存在的機制，可考慮併入 #18。
- **O-14**：`MIGRATION.md` 與 `DESIGN.md` 把限制寫成「覆寫值**就是**預設加深式」。AC-16 的實際範圍是「同一個顏色」，例如品牌色寫在 `--color-primary` 時，`color-mix(in oklab, #2563eb 88%, black)` 也偵測不到（round-02 已實測）。changeset 與 mdx 寫的 "equal to" 比較接近 AC。可以順手補一句「或任何算出同一顏色的值」。
- **O-15**：`02-plan.md` 開頭內文仍寫「本計畫依 Proposal 與 Design revision 3」，標頭與修訂紀錄已是 4。
- **O-16**：品牌色寫在 `<body>` 上時，hover 是墨色加深（`--color-primary-hover` 在 `:root` 就已算好）。松煙基準也一樣，屬既有行為，文件也只教 `:root`。
- round-02 的 O-11、O-12 不變；O-1、O-5 依閘門 B 延到 #18、#19。

## 未驗證範圍

1. MR pipeline、React 19 矩陣、`types:mixed-major`（未 push，AC-42）。
2. Firefox、Safari；只跑了 Chromium 145。
3. 沒有重跑 AC-33／capture、`hover.mjs` 完整矩陣、focus／signals 掃描：自 `ff703aa` 以來 `src` 的產品碼沒有變動。
4. 截圖的人工目視（閘門 B）。

## 需要人裁決

1. F-3 的文件措辭（建議如上）。若決定只改 changeset、其他三處維持現狀，請明示，下一輪就只驗 changeset。
