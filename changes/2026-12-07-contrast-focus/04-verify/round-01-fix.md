# 04 Verify round-01：對比與 focus 收尾 — FIX

verdict: FIX

- 被驗證 commit：`b97d3b4`（`feat/contrast-focus`；父 `2a75735` = hover-signals rev 3 HEAD）
- 依據：Proposal rev 3（AC-01–AC-44、附錄 A）、Design rev 3、Plan rev 3；`global/ark/change-lifecycle.md` 04 Verify
- 驗證者：獨立 agent（未參與實作）；不重用實作者的測試，只共用 repo 既有的測試基礎設施（`theme-matrix`、`interaction.ts` 的 `withForcedColors`/`whileHovered`、`browser-color`）
- 比較基準：`2a75735`（B 的父）。「基準」量測一律以 `git checkout 2a75735 -- src/components src/styles src/utils src/theme/{presets,create-theme,apply-theme,contrast}.ts src/tailwind-preset.ts` 暫時換入基準產品碼後跑同一份測試，跑完 `git checkout HEAD -- …` 還原（每次還原後 `git status` 乾淨）
- 瀏覽器矩陣：Chromium（repo 的 `style-browser` project）＋ WebKit（`acceptance/vitest.r01.config.ts`，快取的 `webkit-2359` 以 `executablePath` 指定，同實作者 S0 與 hover-signals 驗證者）。WebKit 以 Option+Tab 走訪（Safari 預設 Tab 只到表單欄位）

## 裁決摘要

**FIX，1 項必修（FIX-1）**。其餘 43 條 AC 以獨立測試驗證通過（Chromium＋WebKit），16 個定向突變全部被抓到。

| #     | 嚴重度                        | 摘要                                                                                                                                                                                                                      |
| ----- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FIX-1 | 高（#16 回歸，影響 CLI 路徑） | 以 CSS 交付的主題（`themeFileToCSS()`＝`arkite-ui theme apply` 產物、`themeToCSS()`），light 有 `link`、dark 沒有時，light 的 `--link` 在 `.dark` 下仍生效：dark 模式連結文字掉到 2.66–3.7:1，比 0.24（用 dark 主色）更差 |

## FIX-1：light 的 `--link` 洩漏到 dark 模式（CSS 交付路徑）

**位置**：`src/theme/create-theme.ts` `withLink()`（只在未達標的模式輸出 `link`）＋ `src/theme/apply-theme.ts` `themeToCSS()`（只寫有的 key）＋ `src/theme/theme-file.ts` `themeFileToCSS()`。Design D16／AC-33 第二句規定「`themeToCSS()` 與 `themeFileToCSS()` 只在 token 有 `link` 時輸出 `--link` 一行」。

**機制**：產物是 `:root { …; --link: X } .dark { …（無 --link）}`。`.dark` 與 `:root` 落在同一個 `<html>`，`.dark` 沒有覆寫 `--link`，所以 dark 模式 `--color-link: hsl(var(--link, var(--primary)))` 取到的是 light 的 `X`，而不是 dark 的 `--primary`。這正是坑 9（「沒有 `link` 的主題繼承了前一個的 `--link`」）在 CSS 路徑上的重現；AC-33 只修了 `applyTheme()` 路徑。hover-signals 對 `primary-hover-mix` 遇過同一個問題，當時的解法是「需要時兩個模式都寫」（`create-theme.ts` 的 #17 註解）。

**影響**：4096 個三位色碼中 **2449 個**是「light 有 `link`、dark 沒有」（主色偏亮時 light 要加深、dark 主色 L+8 已達標）。這些主題經 `theme apply` 後，dark 模式的 `link` variant 按鈕、「今天」、`SidebarItem`／`NavbarItem` 作用中、`Steps` 目前步驟全部畫成 light 的加深色：最低 **2.66:1**（`#680`）。實際 consumer：ark-shield `#10b981` dark 由 0.24 的 `160 84% 47%`（高對比）變成 `160 84% 27%`，對 `background`／`card`／`muted` **3.54／3.28／2.80**。MIGRATION 要求品牌 consumer 重跑 `theme apply`——重跑後就踩到。preset 經 `themeToCSS()` 輸出同理：ocean dark 3.73、forest dark 3.59。`applyTheme()`＋`applyDarkTheme()` 的執行期路徑不受影響（`applyTokens` 會移除 `--link`）。

**重現**（任一即可）：

```sh
# 1) 單元（token → CSS cascade 模擬）：4 個測試失敗
./changes/2026-12-07-contrast-focus/04-verify/acceptance/r01-run.sh unit src/__verify_r01__/r01-fix1-link-leak.test.ts
#   × themeFileToCSS({ primary: "#10b981" }): expected { link: '160 84% 27%' } to deeply equal { link: '160 84% 47%' }
#   × every createTheme() hex: expected { count: 2449, … } to deeply equal { count: 0 }
#   × themeToCSS(oceanTheme): expected 3.726 ≥ 4.5      × themeToCSS(forestTheme): expected 3.590 ≥ 4.5

# 2) 真實瀏覽器 cascade（注入 themeFileToCSS 產物、<html class="dark">，量 Button variant="link" 的 computed color）
./changes/2026-12-07-contrast-focus/04-verify/acceptance/r01-run.sh style src/__verify_r01__/r01-components.style.test.tsx -t "FIX-1"
#   #10b981: color [11,127,88] 應為 [19,221,153]，對 dark background 3.55
#   #f59e0b: color [152,98,6] 應為 [246,174,49]，3.46      #06b6d4: color [4,123,143] 應為 [13,212,248]，3.59
#   WebKit（matrix 模式）結果相同
```

目視：`04-verify/evidence/index.html` 的 FIX-1 段（`fix1-base-10b981-dark.png` vs `fix1-cand-10b981-dark.png`）。

**回退層級**：契約錯誤（D16／AC-33 規定的輸出形式本身造成洩漏）→ **Verify → Design（D16、AC-33）→ Plan → Build → Verify**。修法供參考（由開發者／協調者決定）：(a) 任一模式需要 `link` 時兩個模式都輸出（達標的模式寫自己的 `primary`），等同 #17 的作法，但要修 AC-32「`link` 只在 `primary` 未達標時存在」；(b) `themeToCSS()` 在 `.dark` 區塊為缺少的選用 token 寫 `--link: initial`（guaranteed-invalid，`var(--link, var(--primary))` 會退回主色），同時涵蓋 preset 與品牌主題。不論哪一種，都要重產 0.25.0 快照並補「CSS 交付、dark 模式」的常駐測試；本輪的 `r01-fix1-link-leak.test.ts` 與 `r01-components` 的 FIX-1 段可直接當回歸測試。

## 逐條 AC

測試檔都在 `04-verify/acceptance/`，以 `r01-run.sh` 複製到 `src/__verify_r01__/` 執行後刪除。

| AC    | 結果               | 證據（round-01）                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS               | `r01-appendix-a.style.test.tsx`：附錄 A 49 列（第 45 列 Tree 展開鈕依 rev 3 在 AC-07 驗）＋ 4 個子情境（NavbarBrand renderLink、SheetSelect 選取列、TenantSwitcher 兩個選取列）共 53 個場景× 指定底色 × 十個主題；元件庫外框、`outline-color` = `--ring` 解析色（例外色三列 = 白）。Chromium、WebKit 全綠                                                                                                                                       |
| AC-02 | PASS               | 同上：外推／緊貼量元素外側實際畫出的底色，內縮量元素自身底色含 hover 與選取（DataTable `primary/5`、TenantSwitcher `secondary`）；元素 `opacity` 合成進外框（Toast 關閉鈕、DataTable 未啟用篩選鈕）；Toast／AnimatedToast × `card`＋四種 `*-soft` × 十個主題                                                                                                                                                                                    |
| AC-03 | PASS               | 同上：`outline-offset` = 幾何；**四邊中點以真實截圖取樣**（`r01-lib` `fourSides`，外框中心線上 ±1px 有外框色即算），Chromium、WebKit。固定欄限制（rev 2 已知限制）未測                                                                                                                                                                                                                                                                          |
| AC-04 | PASS（附觀察 O-3） | `r01-walk.style.test.tsx`：一頁渲染附錄 A 全部元件＋互動訊號附錄 B 元件，Tab 走完（305 站），再逐一開啟每個浮層走訪（共 704 站），每站十個主題。沒有可見元素呈現瀏覽器預設外框、每站都有元件庫外框；例外只有 AC-21 三處，以及 Q4／Q5 劃給 a11y-semantics 的 FileUpload 拖放區與兩個隱藏檔案輸入（見 O-3）。Chromium、WebKit                                                                                                                     |
| AC-05 | PASS               | `r01-appendix-a` 「AC-05」：按鈕／連結類以指標點擊後 `outline-style: none`（Chromium；WebKit 點擊不聚焦按鈕）                                                                                                                                                                                                                                                                                                                                   |
| AC-06 | PASS               | 每列在 `forced-colors: active` 模擬下 `solid`、≥ 2px（Chromium、WebKit）                                                                                                                                                                                                                                                                                                                                                                        |
| AC-07 | PASS               | `r01-components` 「AC-07」：更換／移除鈕白框、遮罩 `rgba(0,0,0,0.5)` 且 `opacity: 1`、截圖上外框外側像素對白 ≥ 3:1；多圖移除鈕（無遮罩，實作決策的 50% 黑光暈）四邊外側像素 ≥ 3:1。Tree 展開鈕依 rev 3：`tabIndex=-1`（不在 Tab 順序），class 層級確認選取列 `focusRingOnAccent`、未選取列 `focusRing`；另以「按一次 Tab 後 `focus()`」取得 `:focus-visible`（不改 Tab 順序）量 computed：選取列 `accent-foreground`、十個主題對 `accent` ≥ 3:1 |
| AC-08 | PASS               | 遮罩在內部按鈕鍵盤聚焦時 `opacity: 1`、焦點移出後回 0（指標停在畫面外）                                                                                                                                                                                                                                                                                                                                                                         |
| AC-09 | PASS               | Toast、AnimatedToast 關閉鈕鍵盤聚焦時 `opacity: 1`                                                                                                                                                                                                                                                                                                                                                                                              |
| AC-10 | PASS               | `r01-theme.test.ts` 「AC-10」：獨立寫的 JSX 開頭標籤掃描與實作者允許清單（8 筆）逐檔一致（`results/ac10-scan.json`）；突變 M2、M15 被抓                                                                                                                                                                                                                                                                                                         |
| AC-11 | PASS               | 4096 × 2 窮舉＋fast-check 3000 次（3／6 位、大小寫）：`ring` 對八種底色 ≥ 3:1（以獨立 HSL→sRGB 公式計算）                                                                                                                                                                                                                                                                                                                                       |
| AC-12 | PASS               | 達標時 `ring` 字串 = `primary`；否則同色相飽和度、方向正確、第一個達標整數明度（改變的模式恰為 **2872**）；`ensureContrast()` 另以格點窮舉（色相 33 × 飽和度 11 × 明度 101 × 4 組底色 × 2 門檻）驗證原樣回傳／最小步／端點行為                                                                                                                                                                                                                  |
| AC-13 | PASS               | `#2563eb`／`#4263EB`／`#635bff` 兩模式 `ring = primary`；`#10b981` light `160 84% 34%`、dark = dark `primary`                                                                                                                                                                                                                                                                                                                                   |
| AC-14 | PASS               | `#10b981`／`#f59e0b`／`#06b6d4` × `applyTheme`／`themeFileToCSS` × light／dark × background／card；Button、Input、Breadcrumb、Toast 關閉、Tree 列、DataTable 排序：實際畫出的外框 ≥ 3:1、顏色 = 該主題 `--ring`。Chromium、WebKit                                                                                                                                                                                                               |
| AC-15 | PASS               | fast-check 2000 次：同輸入深度相等、`createTheme()` 與 `themeFileToCSS()`（預設與自訂 `source`／`selector`）逐字等於 0.25.0 快照；快照只 import 型別，不引用現行模組                                                                                                                                                                                                                                                                            |
| AC-16 | PASS               | 與 0.24.0 輸出（= 0.23.1 凍結 fixture，AC-19 當時鎖定）相比，只有 `ring`、`input`、`link`（及 hover-signals 的 `primary-hover-mix`）不同；2000 次含 `accent`                                                                                                                                                                                                                                                                                    |
| AC-17 | PASS               | `r01-menus` 「AC-17」：四種項目＋子選單，以鍵盤開啟＋方向鍵；十個主題；元件庫外框、`--ring`、offset 0、對 `card` 與項目底色（含 `destructive/10` 疊 `card`）≥ 3:1；只有一項有框；四邊截圖未被選單容器裁掉。Chromium、WebKit                                                                                                                                                                                                                     |
| AC-18 | PASS               | 指標移入的項目出同樣外框、其他項目無框、底色 = `secondary`；**另加「先以指標點另一個按鈕」的情境**（此時 Radix 程式移入的 focus 不是 `:focus-visible`），確認外框不靠 focus-visible（突變 M3 因此被抓）                                                                                                                                                                                                                                         |
| AC-19 | PASS               | `aria-activedescendant` 指向的選項（方向鍵與指標）有框、其他無框、十個主題 ≥ 3:1、四邊未裁                                                                                                                                                                                                                                                                                                                                                      |
| AC-20 | PASS               | `data-selected="true"` 的項目有框、其他無框、底色 = `secondary`                                                                                                                                                                                                                                                                                                                                                                                 |
| AC-21 | PASS               | `src/components` 中 `outline-none`／`outline-hidden` 只剩 Combobox 搜尋輸入、CommandPalette 輸入、Popover 內容容器三處「不畫框」，另三處由外層／內容畫框（NavbarLink span、TagInput、ColorPicker，附錄 C）；選單項目、Combobox 選項、CommandPalette 項目都已移除                                                                                                                                                                                |
| AC-22 | PASS               | repo `keyboard-browser`（7 檔 74 測試）與 `unit` 全綠；`r01-menus` 「AC-22」Combobox 方向鍵＋Enter 選取                                                                                                                                                                                                                                                                                                                                         |
| AC-23 | PASS               | 十個主題 `input` = D8 值；對 `background`、`card` ≥ 3:1（浮點與 8-bit）                                                                                                                                                                                                                                                                                                                                                                         |
| AC-24 | PASS               | 8192 模式＋property                                                                                                                                                                                                                                                                                                                                                                                                                             |
| AC-25 | PASS               | `r01-components` 「AC-25」：Input、Textarea、Select、Combobox trigger、DatePicker 輸入框、未勾 Checkbox、未選 Radio 的邊線 = `--input` 且 ≥ 3:1；Switch 關閉軌道 = `--input`、≥ 3:1、滑塊對軌道 ≥ 3:1；background／card × 十個主題 × 兩引擎                                                                                                                                                                                                     |
| AC-26 | PASS               | 解析 `index.css`、`violet.css` 的 `--input`（及 violet `.dark` 的 `--link`）與 `defaultTheme`／`violetTheme` 一致                                                                                                                                                                                                                                                                                                                               |
| AC-27 | PASS               | 十個主題 `link ?? primary` 對 `background`／`card`／`muted` ≥ 4.5（浮點與 8-bit）                                                                                                                                                                                                                                                                                                                                                               |
| AC-28 | PASS               | 10 處文字 computed `color` = `--color-link`、十個主題 ≥ 4.5（SidebarItem 量 `primary/5` 疊底色）；DatePicker／DateRangePicker 兩 variant 的「今天」與今天日期                                                                                                                                                                                                                                                                                   |
| AC-29 | PASS               | `link` 恰在 violet dark、ocean light、forest light，值 = D10                                                                                                                                                                                                                                                                                                                                                                                    |
| AC-30 | PASS               | 十個主題 `primary`／`primary-foreground` 與基準 fixture 逐字相同；主要按鈕常態與 hover 的 computed `background-color`、`color` 與基準 build 相同（`r01-compare`，兩引擎）                                                                                                                                                                                                                                                                       |
| AC-31 | PASS               | SheetSelect 勾號、DataTable 作用中篩選圖示、Steps 目前步驟外框仍 = `--color-primary`                                                                                                                                                                                                                                                                                                                                                            |
| AC-32 | PASS               | token 層級：8192 模式（4434 個帶 `link`）＋property——`link` 只在主色未達標時存在、同色相飽和度、最小步。CSS 交付路徑見 FIX-1                                                                                                                                                                                                                                                                                                                    |
| AC-33 | **FAIL**           | `applyTheme()`／`applyDarkTheme()` 移除殘留 `--link`：PASS。但本條要防的坑 9 在 CSS 路徑重現（FIX-1）                                                                                                                                                                                                                                                                                                                                           |
| AC-34 | PASS               | `:root`／`.dark` 無 `--link`；只覆寫 `--primary` 的 0.24 式 CSS 下 `--color-link` = `--color-primary`（兩模式、真實瀏覽器）                                                                                                                                                                                                                                                                                                                     |
| AC-35 | PASS               | `r01-compare`：附錄 B 的每個 Tab 站（按鈕、欄位、選項、導覽四區）在十個主題的 `outline-style`／`width`／`offset`／`color` 與基準 build 逐一相同，Chromium、WebKit                                                                                                                                                                                                                                                                               |
| AC-36 | PASS               | preset 除 `input`／`link` 外全部 token（含順序）、`index.css` `:root`／`.dark` 除 `--input`、`violet.css` 除 `--input`／`--link`、`@container` 區塊與兩個 `@property` 探針與基準逐字相同；`index.css` 與基準的差異只有 `--input` 值與 `--color-link` 一段                                                                                                                                                                                       |
| AC-37 | PASS               | DropdownMenu 項目（含 destructive）、Combobox 選項、CommandPalette 項目指標停留時的底色與基準 build 相同（十個主題、兩引擎）                                                                                                                                                                                                                                                                                                                    |
| AC-38 | PASS（附觀察 O-6） | repo `style-browser` 18 檔 575 測試（含 hover-signals 的 `HoverSignals.style`、`primary-hover*.style`）在 `b97d3b4` 全綠。hover-signals AC-20 亮度比：`secondary`／`background`／`card`／`secondary-foreground` 在 preset 與 `createTheme()` 都未改（AC-36、AC-16 測試），O-5 的最低 1.213 不變                                                                                                                                                 |
| AC-39 | PASS               | `DESIGN.md`：Exceptions 改為 3 處、兩個例外色、三種幾何（含內縮與適用條件、固定欄限制）、Contrast 段 `createTheme()` 的 `ring` ≥ 3:1、`link`／`text-link`、`input` ≥ 3:1；「約四十個」與「與 v0.23.x 相同」已移除                                                                                                                                                                                                                               |
| AC-40 | PASS               | `MIGRATION.md` 「對比與 focus」(a)–(f) 齊全（FIX-1 修正後「重跑 `theme apply`」一段的說法需隨之確認）                                                                                                                                                                                                                                                                                                                                           |
| AC-41 | PASS               | api-report 有 `link?: string`；`tailwind-preset` `colors.link`；`llms-full.txt` 有；`pnpm build` 後無未提交差異                                                                                                                                                                                                                                                                                                                                 |
| AC-42 | PASS               | `.changeset/contrast-focus.md` `@arkite-ui/core: minor`，列出 (a)–(f)                                                                                                                                                                                                                                                                                                                                                                           |
| AC-43 | PASS               | `04-verify/evidence/index.html`：108 組基準／候選對照（7 主題 × 2 模式的 1440×900 全頁 14 組；附錄 A 19 個檔各一元素 × 4 主題；Combobox／CommandPalette；ImageUpload；Tree 展開鈕；FIX-1）                                                                                                                                                                                                                                                      |
| AC-44 | PASS               | lint、typecheck、`pnpm test`（106 檔 1627 測試）、`style-browser`（18 檔 575）、`keyboard-browser`（7 檔 74）、`format:check`、`size`（`theme.js` 4.17 kB ≤ 10 kB）全綠                                                                                                                                                                                                                                                                         |

## 定向突變（`acceptance/r01-mutate.py`，結果 `results/mutations.txt`）

16 個突變，**全部被抓到**；每個跑完 `git checkout` 還原，最後 `git diff -- src` 為空。

| #   | 突變                                                          | 抓到的測試                                                      |
| --- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| M1  | `ensureContrast()` 直接回傳輸入                               | r01-theme AC-11／12／32、格點窮舉（6 失敗）                     |
| M2  | Breadcrumb 項目連結拿掉 `focusRing`                           | r01-appendix-a row 1、r01-theme AC-10                           |
| M3  | `menuItemRing` 由 `data-[highlighted]:` 改回 `focus-visible:` | r01-menus AC-18（**首輪漏抓**，加入「先點別的按鈕」情境後抓到） |
| M4  | default light `input` 改回 0.24（presets＋index.css）         | r01-theme AC-23／26、r01-components AC-25                       |
| M5  | 移除 ocean light 的 `link`                                    | r01-theme AC-27／29、r01-components AC-28                       |
| M5b | 移除 `@theme` 的 `--color-link`                               | r01-components AC-28／34、r01-theme AC-34                       |
| M6  | `createTheme()` light `ring = primary`                        | r01-theme AC-11／13、r01-components AC-14                       |
| M7  | `applyTheme()` 不再移除 `--link`                              | r01-theme AC-33                                                 |
| M8  | Toast 關閉鈕拿掉 `focus-visible:opacity-100`                  | r01-components AC-09                                            |
| M9  | ImageUpload 遮罩不跟鍵盤 focus                                | r01-components AC-07／08                                        |
| M10 | 內縮幾何 offset −2 → 0                                        | r01-appendix-a row 6／12／41／43                                |
| M11 | Tree 選取列展開鈕改用 `focusRing`                             | r01-components Tree                                             |
| M12 | Combobox 作用中選項拿掉 `activeItemRing`                      | r01-menus AC-19                                                 |
| M13 | `createTheme()` 永不輸出 `link`                               | r01-theme AC-32                                                 |
| M14 | 多圖移除鈕拿掉暗色光暈                                        | r01-components multi-image                                      |
| M15 | Toast 動作鈕拿掉 `focusRing`                                  | r01-walk AC-04、r01-theme AC-10                                 |

## 程式碼審查與實作層決策

| 項目                                                                         | 結論                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ImageUpload 多圖移除鈕的 50% 黑光暈                                          | 成立。父層 `overflow-hidden`、按鈕 `top-1 right-1`（4px），光暈 4px 剛好不被裁；截圖上外框外側 2–4px 的像素對白 ≥ 3:1（白圖、兩引擎）。forced-colors 下光暈消失但 outline 仍在（AC-06 通過）                                                                                                         |
| DataTable 未啟用篩選鈕 `focus-visible:opacity-100`                           | 必要且正確：AC-02 測試把元素 `opacity` 合成進外框，0.5 時不到 3:1                                                                                                                                                                                                                                    |
| `createTheme()` 去掉從 `violetTheme.dark` 繼承的 `link`                      | 正確：8192 窮舉中「主色已達標卻帶 `link`」為 0（AC-32 測試）                                                                                                                                                                                                                                         |
| `interaction-baseline.json` 逐場景白名單而非重產                             | 審過 diff：只把 fixture 中 0.24 `input` 的 8-bit 色字串換成現值，並斷言替換確實發生；其他值仍逐字比對。不會掩蓋 focus 外框的變化。AC-35 另由本輪的基準對照獨立驗證                                                                                                                                   |
| 0.25.0 凍結快照                                                              | 只 import 型別；property 2000 次逐字相等。FIX-1 修正後需重產                                                                                                                                                                                                                                         |
| 實作者風險：`DropdownMenuContent`、Combobox 浮層取得 focus 無 `outline-none` | **不成立**。以指標開啟 DropdownMenu 時內容容器取得 focus 且符合 `:focus-visible`，但 computed `outline-style` 為 `none`（Chromium、WebKit 都是；`results/walk-*-*.json` 的 `menuContentAfterPointerOpen`）。Combobox 開啟時 focus 在搜尋輸入（AC-21 例外）。AC-04 走訪沒有任何浮層容器呈現瀏覽器外框 |

## 觀察（不擋 SHIP，無可執行的 AC 違反）

- **O-1** `DropdownMenuTrigger` 是 Radix `Trigger` 的直接 re-export，不加 `asChild` 時渲染一個無樣式的 `<button>`，聚焦時是瀏覽器預設外框（本輪走訪初版就是這樣量到的）。基準相同、不在附錄 A，文件用法是 `asChild` 包 `Button`；AC-10 的原始碼掃描看不到 re-export 的 primitive。可考慮在 DESIGN 註明或另案。
- **O-2** 主題切換時，`transition-colors`／`transition` 會讓 `outline-color` 漸變 150–200ms（測試讀值需等動畫結束）。聚焦當下外框顏色立即正確（常態已是 `outline-ring`），對使用者無影響。
- **O-3** FileUpload 拖放區（`role="button"`）仍是瀏覽器預設外框，FileUpload／ImageUpload 的隱藏檔案輸入（`sr-only`）聚焦時沒有可見指示。兩者依閘門 A Q4／Q5 劃給 `2026-12-07-a11y-semantics`（#19，在另一分支，未併入本分支）。AC-04 條文的例外只寫 AC-21，與 Q4／Q5 的劃分不一致；建議 Proposal 修訂時補上這兩類例外（行為不變的澄清）。
- **O-4** WebKit 在元件剛掛載、主題剛切換時，第一次 `getComputedStyle` 偶爾回傳切換前的底色（AC-14 首輪 12 個假失敗）；等一個 frame 後正確。屬測試環境現象，已在測試中處理並註明。
- **O-5** 8-bit 實際畫出的對比與 token 浮點計算在門檻邊界可能差一點（AC 以浮點定義）。本輪 preset 的 `input`／`link` 兩種算法都 ≥ 門檻；`createTheme()` 窮舉的 8-bit 最低值在本輪只以「> 2.9／> 4.3」的資訊性斷言記錄。
- **O-6** hover-signals 驗證者的 `04-verify/acceptance/r01-run.sh` 在本分支有 3 個失敗：`createTheme()` 「除 `primary-hover-mix` 外與 0.23.1 相同」（2 個）與「api-report 只多一行」（1 個）。差異只在 `ring`／`input`／`link` 與 `ThemeTokens.link?` 一行，正是 Proposal 3.3 取代的承諾，由 AC-16 接手。兩個 change 合併發版時，hover-signals 的驗證紀錄應註明這三條已被取代。

## 既有測試回歸

`b97d3b4` 上：`pnpm lint`、`pnpm typecheck`、`pnpm test`（106 檔 1627 測試，含 `dist/`）、`vitest --project style-browser`（18 檔 575）、`--project keyboard-browser`（7 檔 74）、`pnpm format:check`、`pnpm build`（產物與 commit 無差異）、`pnpm verify-changesets`（build 後：Passed 6、Warned 3、Failed 0，與 baseline 相同的三個警告）、`pnpm verify:treeshake`（PASS：button-only 10,843、lazy-route 11,573、full 68,126、motion 13,488）、`pnpm size`（979 B／1.29 kB／4.17 kB）、`check-changes changes/`（10 個 lifecycle change，錯誤 0）全部通過，與 `03-build.md` 收尾紀錄一致。無回歸。

## 未驗證範圍

- Firefox 未測（repo 與本 change 的矩陣都只有 Chromium、WebKit）。
- WebKit 使用快取的 `webkit-2359`，非 Playwright 1.58.2 對應的版本；Safari 實機未測。
- AC-05 在 WebKit 為空集合（WebKit 點擊不聚焦按鈕）。
- AC-03 的固定欄情境（rev 2 已知限制）未測；`Table` 捲動外層只測了 consumer 傳 `tabIndex` 的情境。
- Windows 高對比只以 Playwright `forced-colors` 模擬。
- AC-43 的焦點圖庫只取 4 個主題（default light／dark、violet dark、`#10b981` light）；全頁對照涵蓋全部 7 × 2。
- 構建出的套件（tarball）在 consumer 專案中的 CSS 路徑，只以 `themeFileToCSS()` 輸出注入的方式驗證，未打包成 consumer app。

## 重跑方式

```sh
A=changes/2026-12-07-contrast-focus/04-verify/acceptance
$A/r01-run.sh unit src/__verify_r01__/r01-theme.test.ts src/__verify_r01__/r01-fix1-link-leak.test.ts src/__verify_r01__/r01-compare.test.ts
VITE_R01_TAG=cand $A/r01-run.sh style src/__verify_r01__/r01-appendix-a.style.test.tsx src/__verify_r01__/r01-menus.style.test.tsx src/__verify_r01__/r01-components.style.test.tsx src/__verify_r01__/r01-walk.style.test.tsx
VITE_R01_TAG=cand R01_ENGINES=webkit R01_INCLUDE='src/__verify_r01__/r01-{appendix-a,menus,components,walk}.style.test.tsx' $A/r01-run.sh matrix
# 基準錄製（AC-30／35／37 對照、AC-43 基準截圖）：先換入基準產品碼，跑完還原
git checkout 2a75735 -- src/components src/styles src/utils src/theme/presets.ts src/theme/create-theme.ts src/theme/apply-theme.ts src/theme/contrast.ts src/tailwind-preset.ts
VITE_R01_TAG=base $A/r01-run.sh style src/__verify_r01__/r01-walk.style.test.tsx
VITE_R01_TAG=base R01_BIG=1 R01_ENGINES=chromium R01_INCLUDE='src/__verify_r01__/r01-evidence.style.test.tsx' $A/r01-run.sh matrix
git checkout HEAD -- src/components src/styles src/utils src/theme/presets.ts src/theme/create-theme.ts src/theme/apply-theme.ts src/theme/contrast.ts src/tailwind-preset.ts
VITE_R01_TAG=cand R01_BIG=1 R01_ENGINES=chromium R01_INCLUDE='src/__verify_r01__/r01-evidence.style.test.tsx' $A/r01-run.sh matrix
node $A/make-index.mjs
python3 $A/r01-mutate.py
```

走訪錄製檔 `results/walk-<base|cand>-<chromium|webkit>.json` 每份約 2 MB，超過 repo 的大檔 hook，提交的是 `gzip -9 -n` 壓縮版（`.json.gz`）；`r01-compare.test.ts` 兩種都讀。重錄後請再壓縮。

`acceptance/fixtures/base-2a75735.json` 是基準的 preset token 與 `index.css`／`violet.css` 全文（由 `git show 2a75735:…` 產生），供 AC-30、AC-36 比對。
