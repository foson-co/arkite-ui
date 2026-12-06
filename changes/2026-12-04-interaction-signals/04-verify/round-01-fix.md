# 04 Verify round-01：互動訊號

verdict: FIX

- 被驗證 commit：`7eb9f53`（分支 `feat/interaction-signals`，本機、未 push）；基底 `origin/main`＝`59db6bf`
- 驗證者：獨立對抗驗證者（未參與實作）。依據 Proposal revision 3 的 AC-01 到 AC-47 與 Design 2.2 不變量
- 日期：2026-12-05；瀏覽器只有 Playwright 1.58.2 的 Chromium 145
- 驗收腳本：`04-verify/acceptance/`（自寫，不重用實作者的 harness）；彙整結果 `04-verify/acceptance/results/`；逐條狀態 `04-verify/ac-status.json`
- S7 證據重跑結果：`04-verify/evidence-r01/computed-style-diff.md`（截圖 1,812 張未放進 repository，見「S7 證據重跑」）

## 結論

產品行為：47 條 AC 中 46 條有獨立證據 PASS，AC-42 未驗證（未 push，MR pipeline 沒有跑）。

**FIX 1 項，屬測試品質**：AC-05（錯誤欄位聚焦時邊線維持 `destructive`）在 repo 內常駐測試的守門是時序相依的，用 CI 的跑法執行時，把 `Input` 改回「聚焦時邊線變 primary」的突變不會被擋下。產品碼目前是對的；要修的是守門。

## 做法

1. **套件與 consumer**：`origin/main` 用 `git worktree` 取出、`pnpm build`、`pnpm pack`，作為松煙基準；候選版在 `7eb9f53` 乾淨工作樹上 `pnpm build`、`pnpm pack`。兩個 tarball 各自解開到 repository 外的拋棄式 consumer（`acceptance/build.mjs`、`lib.mjs`）。建置路徑有五條：
   - Vite＋`@tailwindcss/vite` 4.2.1，`cssMinify` 分別為不壓縮、esbuild、lightningcss
   - `acceptance/next-css.cjs`：`smoke/next` 的 `@tailwindcss/postcss` 4.3.3，加上 Next 15.5.23 的 `cssnano-simple`（`colormin: false`，與 `CssMinimizerPlugin` 相同設定）
2. **頁面**：`acceptance/harness/pages.jsx` 依附錄 B 與 AC 自寫。
3. **量測**：真鍵盤（Tab）、真指標，viewport 1440×900、`deviceScaleFactor` 1。像素取自 1:1 Playwright 截圖，不是 vitest iframe。
4. **focus 的判定不依清單**：每個 Tab 停點都掃描整頁所有元素的 computed `outline`，找出畫框的元素，再判定它與被聚焦元素的關係（自身、祖先、`peer`、後代）。
5. **對照組**：同一支 `focus.mjs` 跑在松煙基準上，default light 的 70 種元素全部量不到 outline 外框（基準用的是 `box-shadow`），所以腳本確實分得出兩者。

## 逐條 AC

詳細證據見 `ac-status.json`。

| AC             | 結果         | 摘要                                                                                                                                                                                                                                                                    |
| -------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01          | PASS         | 5 preset × 2 模式 × 4 底色共 5,800 個停點；5,200 個 solid 外框全部 2px、alpha 1、顏色等於 `--ring`。overlay、navbar、alert 頁另 248 個停點                                                                                                                              |
| AC-02          | PASS         | 最低 violet dark 3.03；`Alert` soft 底最低 3.16（violet dark）；modal、drawer、popover 內最低 3.57                                                                                                                                                                      |
| AC-03          | PASS         | 四邊筆畫中點在 1:1 截圖上都是外框色（4 個為 `TagInput` 圓形移除鈕的反鋸齒，色差 26，不是裁切）；offset 只有 0 與 2，與附錄 B 一致；Navbar 在 y=0 時 span 外框四邊可見                                                                                                   |
| AC-04          | PASS         | 74 個元素逐一以滑鼠點擊，276 項通過。腳本另標了 12 項，逐一查證都不是違反：8 項是 DRP 的作用中框被我的腳本歸成「狀態框」而沒算進去；4 項是 Combobox 開啟後焦點移到附錄 C 的搜尋輸入。原生 `<select>` 點擊會出框；三個例外（`<select>`、色票、calendar trigger）另有驗證 |
| AC-05          | PASS（產品） | 10 個主題 × 11 類 error 欄位，聚焦時邊線等於 `--destructive`、外框等於 `--ring`，90/90。**常駐守門有缺口，見 F-1**                                                                                                                                                      |
| AC-06          | PASS         | 兩個清除鈕有外框；Tree 列、DataTable 排序鈕、Breadcrumb、Toast、ViewToggle 都是 `auto`                                                                                                                                                                                  |
| AC-07          | PASS         | `forced-colors: active` 下 solid 2px，截圖上看得到（系統色）；Navbar span 外框同樣成立                                                                                                                                                                                  |
| AC-08          | PASS         | 掃描測試擋下突變 M01、M01b、M02、M12、M12b、M20                                                                                                                                                                                                                         |
| AC-09          | PASS         | 5 個 `createTheme()` 品牌色的外框結構與顏色等於 `ring`；`#10b981`、`#f59e0b` light 對比 2.36、1.94，屬 D5 已文件化的範圍                                                                                                                                                |
| AC-10          | PASS         | DRP 正在編輯的欄位與 calendar trigger 有框，月曆關閉後沒有；`ColorPicker` 已選色票是 2px `primary`、offset 1，鍵盤聚焦時改為 `ring`、offset 2                                                                                                                           |
| AC-11          | PASS         | 368 列（4 條路徑 × 46 情境 × 2 模式）。主色不是松煙 light 值的情境，在 5 個量測位置都與松煙基準逐字相同；Shadow DOM 與 iframe 也相同                                                                                                                                    |
| AC-12          | PASS         | 四條路徑都得到 `oklab(0.339176 …)`＝[59,55,52]，亮度比 1.37，文字對比 11.10                                                                                                                                                                                             |
| AC-13          | PASS         | 真指標量測，最低 5.16（ocean dark）                                                                                                                                                                                                                                     |
| AC-14          | PASS         | default light 1.37；其他九個逐字不變（neutral light 1.136）                                                                                                                                                                                                             |
| AC-15          | PASS         | hover 時 opacity 1、alpha 1                                                                                                                                                                                                                                             |
| AC-16          | PASS         | consumer 在 `:root` 覆寫時勝出（default 與 `violet.css`、四條路徑）                                                                                                                                                                                                     |
| AC-17          | PASS         | 原始碼斷言成立；模擬不支援 style query 時 92 列都沒有提亮                                                                                                                                                                                                               |
| AC-18          | PASS         | `contrast.ts` 與瀏覽器的亮度差最大 0.0011                                                                                                                                                                                                                               |
| AC-19 到 AC-25 | PASS         | 標記幾何、像素、對比、`aria-current`、RTL、收合、版面不變、Navbar 三種高度與 bordered，共 1,010 項檢查                                                                                                                                                                  |
| AC-26 到 AC-28 | PASS         | 底線、offset 4px、hover 2px、disabled opacity 0.5 與基準相同                                                                                                                                                                                                            |
| AC-29          | PASS         | 10 個主題、含 `showLines`；hover 中的未選取列沒有標記                                                                                                                                                                                                                   |
| AC-30          | PASS         | 時鐘固定在 2026-12-04；三個元件都輸出 `aria-current="date"`；外框 1px `primary`、沒有 `muted` 底                                                                                                                                                                        |
| AC-31、AC-32   | PASS         | `git diff` 為空；`api-surface.test.ts` 12/12                                                                                                                                                                                                                            |
| AC-33          | PASS         | `evidence-r01` 在 `7eb9f53` 重跑：0 個不允許的差異                                                                                                                                                                                                                      |
| AC-34、AC-35   | PASS         | 見 AC-11；基準 fixture 的突變會被擋下                                                                                                                                                                                                                                   |
| AC-36          | PASS（附註） | 松煙的 change 目錄對 `origin/main` 有 2 檔差異，來自 `1434376`，見「需要人裁決」第 2 點                                                                                                                                                                                 |
| AC-37          | PASS         | `*.keyboard.test.tsx` 無 diff                                                                                                                                                                                                                                           |
| AC-38 到 AC-41 | PASS         | 文件、changeset、生成檔；`pnpm build` 後工作樹乾淨                                                                                                                                                                                                                      |
| AC-42          | **未驗證**   | 未 push，MR pipeline 與 React 19 矩陣沒有跑；本機等價指令全過（見「全閘門複跑」）                                                                                                                                                                                       |
| AC-43          | PASS         | 405 個檔，不含 `changes/`                                                                                                                                                                                                                                               |
| AC-44、AC-45   | PASS         | 重跑可重現；竄改一筆紀錄後比對器判 FAIL                                                                                                                                                                                                                                 |
| AC-46          | PASS（附註） | 五條路徑中，Next 是等價管線，不是真的 `next build`；`pnpm smoke:next` PASS，但它不量 hover                                                                                                                                                                              |
| AC-47          | PASS         | sm、md、lg、icon 四個尺寸逐值相等                                                                                                                                                                                                                                       |

## FIX

### F-1：AC-05 的常駐守門時序相依，CI 跑法擋不住「錯誤欄位聚焦時邊線變 primary」（測試品質）

- **位置**：`src/theme/focus.style.test.tsx` 的「focus frame: error state」，`expect(borderColor(frame)).toEqual(tokenColor(DEFAULT_LIGHT.destructive))`。
- **原因（推斷）**：`Input` 帶 `transition-colors duration-200`。測試在 Tab 之後立即讀 `border-color`，此時邊線還在從 destructive 轉場到 primary 的途中，讀到的仍接近 destructive，所以斷言在正常跑法下等於沒有作用；只有單獨跑、轉場已經結束時才會失敗。
- **重現**（在 `7eb9f53`；每次都要先還原）：

  ```bash
  python3 - <<'EOF'
  f='src/components/input/Input.tsx'; s=open(f).read()
  open(f,'w').write(s.replace("error ? 'border-destructive focus-visible:border-destructive' : 'border-input'","error ? 'border-destructive' : 'border-input'",1))
  EOF
  pnpm -s vitest run --project style-browser src/theme/focus.style.test.tsx                 # Tests 51 passed (51)
  pnpm -s vitest run --project keyboard-browser --project style-browser                     # Tests 579 passed (579)
  pnpm -s vitest run --project style-browser src/theme/focus.style.test.tsx -t 'error state' # × 'Input': ring-colored frame, destructive border — 1 failed
  git checkout -- src/components/input/Input.tsx
  ```

  `mutate.py` 跑了兩次（`results/mutations.json`、`results/mutations-rerun.json`），M17 兩次都是 unit 1558 通過、browser 579 通過。

- **影響**：這個突變確實違反 AC-05。把同一份程式碼打包後跑 `acceptance/signals.mjs --only errorBorder`（轉場歸零），量到 default light 的邊線是 `[36,32,30]`、`--destructive` 是 `[220,40,40]`，判 FAIL。也就是說，AC-05 回歸時 CI 不會變紅。
- **建議**：讀邊線前讓轉場結束（例如在該測試注入 `transition: none`，或等 `transitionend`），並對其他帶 `transition-colors` 的 error 案例一起檢查。修完後以本節的突變確認：用一般跑法執行就會變紅。

## 定向突變

工具是 `acceptance/mutate.py`。每個突變跑 unit 加 keyboard-browser、style-browser，跑完以 `git checkout --` 還原；結束時 `git status -- src` 為空。

| ID      | 突變                                                              | 擋下的常駐測試                                                                                                                       | 結果               |
| ------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| M01     | `Button` 改回 `ring-ring/40`                                      | focus-source（unit）＋ browser 14 個                                                                                                 | 擋下               |
| M01b    | `Card` 改回 `ring-ring/40`                                        | focus-source（unit）＋ browser                                                                                                       | 擋下               |
| M02     | Breadcrumb 連結加 `focus-visible:outline-none`（沒有 focus 作法） | focus-source（unit）                                                                                                                 | 擋下               |
| M03     | `Button` 改回 `transition-all`                                    | browser 14 個                                                                                                                        | 擋下               |
| M03b    | `TabsTrigger` 改回 `transition-all`                               | browser 4 個                                                                                                                         | 擋下               |
| M04     | 探針條件拿掉第二個 `style()`                                      | primary-hover-stylesheet（unit）＋ browser                                                                                           | 擋下               |
| M05a    | 覆寫選擇器 `body > *` 改成 `:root`（在 `@container` 內）          | unit 12 個、browser 4 個                                                                                                             | 擋下               |
| M05b    | 覆寫無條件寫在 `:root`（樸素寫法）                                | unit ＋ browser 64 個                                                                                                                | 擋下               |
| M06     | Sidebar／rail 標記改 1px                                          | browser 18 個                                                                                                                        | 擋下               |
| M07     | Navbar 標記不貼底（`bottom-1`）                                   | Navbar.test ＋ browser 26 個                                                                                                         | 擋下               |
| M07b    | bordered Navbar 的標記不蓋住底邊線                                | Navbar.test ＋ browser 20 個                                                                                                         | 擋下               |
| M08     | Tree 標記改回 `primary`                                           | Tree.test ＋ browser 21 個                                                                                                           | 擋下               |
| M09     | `CopyButton` link 盒子改回原樣                                    | CopyButton.test ＋ browser                                                                                                           | 擋下               |
| M10     | 拿掉 Navbar 的 span                                               | Navbar.test ＋ browser 15 個                                                                                                         | 擋下               |
| M11a    | 拿掉 `SidebarItem` 的 `aria-current`                              | Sidebar.test、AdminLayout.test                                                                                                       | 擋下               |
| M11b    | 拿掉 `NavbarLink` 的 `aria-current`                               | Navbar.test                                                                                                                          | 擋下               |
| M11c    | 拿掉 DatePicker 今天的 `aria-current`                             | DatePicker.test ＋ browser 5 個                                                                                                      | 擋下               |
| M12     | `focus-source.test.ts` 例外數量加一（DropdownMenu 4 改 5）        | focus-source                                                                                                                         | 擋下               |
| M12b    | 例外表加一，總數期望同時改為 10                                   | focus-source（逐檔數量對不上）                                                                                                       | 擋下               |
| M13     | `interaction-baseline.json` 改一個值                              | 第一次改到 `default light` 的 `rest`：**沒擋下**，因為這一筆刻意不比對（D8）。改 violet light hover、tabs-underline 邊線後**都擋下** | 擋下（附觀察 O-6） |
| M14     | `focusRing` 改用 `focus:`（滑鼠點擊會出框）                       | browser 3 個                                                                                                                         | 擋下               |
| M15     | DatePicker 今天改回 `bg-muted`                                    | DatePicker.test ＋ browser                                                                                                           | 擋下               |
| M16     | 拿掉 `Alert` 關閉鈕聚焦時的 opacity                               | browser 1 個                                                                                                                         | 擋下               |
| **M17** | `Input` 錯誤欄位聚焦時邊線變 primary                              | **沒擋下**（unit 1558、browser 579 全過，跑兩次）                                                                                    | **F-1**            |
| M18     | 外推幾何 offset 由 2 改 1                                         | browser 18 個                                                                                                                        | 擋下               |
| M19     | `focusRing` 顏色由 `ring` 改 `primary`                            | browser 20 個                                                                                                                        | 擋下               |
| M20     | SearchInput 清除鈕拿掉 focus 作法                                 | focus-source ＋ browser                                                                                                              | 擋下               |

## hover 探針機制的對抗審查

1. **主色寫法的變體**（`primaryRaw`）：
   - 提亮的只有 `24 10% 13%` 與前後多空白兩種寫法（computed 值修剪後相同）。
   - `24  10%  13%`、`24deg …`、`24.0 …`、`13.0%`、`13.4%`、`14%`、`25 …`、`11%`、`/ 1` 都維持加深，屬安全的失敗方向。
   - 品牌 hex `#24201e`、`#231f1d`、`#3d3530` 等接近墨色的顏色，經 `createTheme()` 後也維持加深。
2. **portal**：元素直接掛在 `<body>` 下時與一般元素一致；掛在 `<html>` 下（不在 `body` 內）時維持加深，與基準相同。
3. **巢狀 `.dark`**：在預設 light 之下會提亮。這與 `bg-primary` 仍是松煙 light 的既有限制（F-1／O-1）一致，Proposal 已記錄。
4. **Shadow DOM**：連預設主題也不套用修正，維持加深，屬安全方向，Proposal 已列為已知限制。**iframe**：每個文件各自判斷，結果正確。
5. **不支援 style query**：把條件改成未知函式來模擬，92 列全部等於基準。
6. **四條建置路徑**：結果一致，產物都保留 `@container` 與 `@property`。
7. **品牌色會誤拿到提亮的情境（觀察 O-1，需要人裁決）**：consumer 不改 `--primary`，只在 `:root` 覆寫 Tailwind 層的 `--color-primary`（例如 Tailwind v4 常見的 `@theme { --color-primary: … }`）時，兩個條件都成立，品牌色因此被往白混：
   - `#2563eb` 的 hover 變成 `[64,120,240]`，白字對比 **3.83**；松煙基準是加深，對比 >5
   - `hsl(221 83% 53%)` 為 3.85，`oklch(0.55 0.2 260)` 為 3.73
   - 四條路徑都會發生，證據在 `results/hover.rows.json`，情境名 `colorPrimaryRoot:*`

   AC-11 的條件句以 `--primary` 定義，所以這不算違反 AC。不過這正是坑 4 想避免的「品牌色拿到松煙 hover、文字掉到 AA 以下」，而且 `DESIGN.md`、`MIGRATION.md` 都沒有提到這條路徑。

## 程式碼與文件審查

- **Proposal 3.3 與實際可見改變**：拿 `git diff origin/main..HEAD -- src` 逐項對照，只找到一項清單沒有明列：DatePicker、DateRangePicker 的「今天」除了外框，文字也改成 `text-primary`、`font-medium`。這是照抄 `Calendar` 的寫法，`MIGRATION.md` 以「與 `Calendar` 相同」帶過（觀察 O-4）。其餘都有涵蓋。
- **`MIGRATION.md` 與 changeset**：版本標題是 `v0.23.x → v0.24.0`；(a) 到 (g) 都在；新增文字沒有 WCAG、AA、1.4.11、conform 之類的宣稱（唯一出現的 AA 是既有的 #27 說明）。外部連結只有 `github.com/foson-co/arkite-ui/issues/16`、`/17`；diff 裡沒有秘密樣式的字串。
- **公開面與生成檔**：`api-report.txt`、`package.json`、`src/index.ts` 無 diff；`pnpm build` 後 `llms*.txt` 與 HEAD 一致。新增的 `src/utils/*` 沒有從 index 匯出。
- **不得動的檔案**：松煙的證據目錄與 `*.keyboard.test.tsx` 沒有改動；`interaction-baseline.json` 只在 S0（`89a602f`）建立過，之後沒有改寫。
- **測試掃描範圍縮小**：`color-utilities.test.ts` 改為跳過 `__fixtures__`，並把 4 個 `outline-*` CSS 屬性名列入允許清單（觀察 O-8）。

## S7 證據重跑

- **怎麼跑的**：`capture.mjs`、`compare.mjs`、`harness` 複製到 `04-verify/evidence-r01/`（與 `evidence/` 同深度，`REPO` 路徑才解析得對），用三個 tarball 重跑：npm 上的 0.23.1、上面打包的松煙基準、在 `7eb9f53` 打包的候選版。
- **結果**：與 S7 第一版逐字相同——PASS，8,860 個元素、620 允許、0 不允許、對照組 4,833、外框四邊 312/312、標記 108/108。
- **committed 版本也重算了**：直接以既有的 `evidence/computed/*.json.gz` 跑 `compare.mjs`，產出的 `computed-style-diff.md` 與 commit 中的檔案無差異。
- **比對器沒有空轉**：把 `violet/dark/07-tabs` 一個 h2 的背景改成 `rgb(1, 2, 3)`，`compare.mjs` 判 FAIL（1 not allowed）；還原後回到 PASS。
- **截圖不放進 repository**：1,812 張、約 23 MB，移到 session scratch（`/private/tmp/claude-501/-Users-wilson-workspace-work-arkite-ui/b1f4ca9d-ddd6-4244-ab79-a1099e6c8e51/scratchpad/evidence-r01-full/`），repository 只保留報告。

### 截圖中看到的具體問題（供閘門 B 目視，不代替人下結論）

1. **Navbar 連結的聚焦外框貼著字**：緊貼外框畫在 span 上，「Orders」的 O 與 s 碰到框線，看起來擠（`f-navbar-active.png`）。
2. **TagInput 移除鈕會出現雙框**：鍵盤聚焦移除鈕時，外層框（`has-[:focus-visible]`）與移除鈕自己的框同時出現。我的 Tab 掃描量到兩個 solid 外框（觀察 O-2）。
3. **Navbar 的品牌與第一個連結之間沒有間距**（「AcmeDashboard」）：松煙基準的截圖也一樣，屬既有的 harness 或元件現象，不是本 change 造成。
4. **forest dark 的 Tree 選取列**：墨色標記壓在橘色 `accent` 上，看得出來但很細。數字上 ≥ 3:1。
5. **RTL、收合 Sidebar、今天落在範圍內、DRP 作用中框**：外觀與 AC 相符，沒有看到錯位或裁切。

## 全閘門複跑（在 `7eb9f53`）

| 指令                                                                                       | 結果                                                                                                                               |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                                                              | 通過                                                                                                                               |
| `pnpm test`                                                                                | 104 個檔、1,558 個測試通過                                                                                                         |
| `vitest --project keyboard-browser --project style-browser`                                | 23 個檔、579 個測試通過；刪 `.vite`、`.vitest` 快取後冷跑一次，同樣 579 通過                                                       |
| `pnpm verify:treeshake`                                                                    | PASS：10,844／11,552／66,526／13,483，門檻未改。松煙基準是 10,834／11,524／66,605／13,466，候選版 +10、+28、−79、+17 B（觀察 O-9） |
| `pnpm size`                                                                                | 965 B／1.29 kB／3.01 kB，與基準相同                                                                                                |
| `pnpm format:check`、`pnpm verify-changesets`、`pnpm changeset status --since=origin/main` | 通過                                                                                                                               |
| `pnpm smoke:next`                                                                          | PASS；之後 `git checkout -- smoke/next/pnpm-lock.yaml`                                                                             |
| `pnpm audit --prod`                                                                        | No known vulnerabilities                                                                                                           |
| `pnpm build-storybook`                                                                     | 通過                                                                                                                               |
| `npm pack --dry-run`                                                                       | 405 個檔                                                                                                                           |
| `check-changes changes/`                                                                   | 錯誤 0                                                                                                                             |

## 觀察（不擋 SHIP）

- **O-1**：見 hover 對抗審查第 7 點（`--color-primary` 覆寫會讓品牌色被提亮，白字 3.73 到 3.85）。**需要人裁決**。
- **O-2**：`TagInput` 移除鈕被聚焦時出現兩層外框。
- **O-3**：Navbar span 的緊貼外框碰到字形。
- **O-4**：DatePicker、DRP 今天的文字改為 `text-primary`、`font-medium`，3.3 清單與 `MIGRATION.md` 沒有明寫。
- **O-5**：`FileUpload` 的 `sr-only` file input 在 Tab 順序裡，聚焦時只有 1px 盒子上的 `auto` 外框，等於看不見。松煙基準相同，屬既有問題，可另開 issue。
- **O-6**：`interaction-baseline.style.test.tsx` 對 `default light` 整筆提早 return，連靜止填色 `rest` 也沒有比對。
- **O-7**：見「需要人裁決」第 2 點。
- **O-8**：`color-utilities.test.ts` 的掃描範圍縮小（跳過 fixtures）。
- **O-9**：tree-shaking 實測略增，門檻未動；AC-42 的字面是「門檻不高於」，成立。
- **O-10**：Shadow DOM 內不套用提亮（安全方向，已知限制）。寫在 `<body>` 的 hover 覆寫在預設 light 會被蓋掉，與文件一致。

## 未驗證範圍

1. MR pipeline、React 19 矩陣、`types:mixed-major`（未 push，AC-42）。
2. Firefox、Safari 的實機呈現；只跑了 Chromium 145。
3. 真的 `next build` 產物上的 hover 量測（用等價的 postcss 加 cssnano-simple 管線代替）。
4. Storybook 頁面的目視（只確認可以 build）。
5. 截圖的人工目視判斷（閘門 B）。

## 需要人裁決

1. **O-1**：consumer 只覆寫 `--color-primary`（不覆寫 `--primary`）時，品牌色會被提亮、白字低於 4.5。選項：
   - (a) 在 `DESIGN.md`、`MIGRATION.md` 寫明品牌色要設 `--primary`，或同時覆寫 `--color-primary-hover`
   - (b) 讓機制再多比對一個條件（例如以已註冊的探針比對 `--color-primary`）
   - (c) 接受現狀
2. **AC-36 的字面**：分支上的 `1434376`（松煙的驗證紀錄，早於本 change）使松煙 change 目錄對 `origin/main` 有 2 檔差異。這屬於松煙自己的紀錄，我判為 PASS 附註；是否接受由人決定。
3. **F-1 修好後**：只需要重跑 M17 突變與 AC-05 驗收，不必整輪重驗。
