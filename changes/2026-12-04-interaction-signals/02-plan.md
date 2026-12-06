# 02 Plan：互動訊號

revision: 5
based_on_design_revision: 5

全部切片都在 repository `arkite-ui`，分支 `feat/interaction-signals`（自 `feat/default-theme-soot` 的 `ea1832a` 開出，之後已 rebase 到含松煙的 `main`）。本計畫依 Proposal 與 Design revision 5；改判時依 Proposal → Design → 本文件的順序修訂。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                                         | 受影響的切片                                                                                            |
| -------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 1        | 2026-12-04 | 初版                                                                                                                                                                                                                                                                                                                                                                                         | —                                                                                                       |
| 2        | 2026-12-05 | S3 依 Design 3.2 revision 2 重寫（container style query、只修預設主題 light，AC-11 到 AC-18、AC-46）；新增 S4b（Navbar 標記改貼底緣，AC-24）與 S5b（視 Q6、Q7、Q9 的裁決）；S6 改為 `v0.23.x → v0.24.0`，`MIGRATION.md` 補 3.3 節第 11 到 14 項與 `transition` 的影響，並補 AC-04 的 `<select>` 測試；S7 拿掉 A′、加入 hover 的主題套用方式；readiness check 與建議順序更新                  | S3 重做；S4 的 Navbar 部分由 S4b 重做；S1、S2、S5 已完成的內容不需重做（revision 2 對它們只有措辭修訂） |
| 3        | 2026-12-05 | 依 Proposal／Design revision 3（Q6 到 Q14 裁決）：S5b 表補 Q13、Q14 兩列，Q7 標為不加；切片總覽的狀態更新；readiness check 加 AC-47，I-3 的例外表為 9 加 2 加 1 項                                                                                                                                                                                                                           | S5b（已完成）；S6 的文件內容                                                                            |
| 4        | 2026-12-05 | 依 Proposal／Design revision 4（Verify round-02 F-2）：切片不變；S3 的常駐測試補三項（同時設 `--primary` 的補救、與預設加深式同色的已知限制、不同比例的覆寫勝出），S6 的四處文件改寫補救寫法。由 Build「F-2 修正（revision 4）」一節實作                                                                                                                                                     |
| 5        | 2026-12-06 | 依 Proposal／Design revision 5（Verify round-03 F-3，GitHub #18）：切片不變；S3 的機制加第二個內部探針（條件改看實際畫出的主色），常駐測試把 revision 4 的「同時設 `--primary`」補救改為「品牌色設在 `--color-primary` 的四種寫法都加深」，已知限制縮小為預設墨色；S6 的四處文件移除補救寫法。由 Build「revision 5（F-3／#18）」一節實作；開頭內文「依 revision 3」一併改正（round-03 O-15） | S3、S6                                                                                                  |

每個切片從元件或 token 一路做到可驗證的呈現（單元測試、`style-browser` 的真瀏覽器測試、Storybook 可見結果），不以「先改全部 class、再補全部測試」的方式水平切。

## 切片總覽

| 切片 | 內容                                              | 狀態（2026-12-05）               | 相依           | 可並行                                              |
| ---- | ------------------------------------------------- | -------------------------------- | -------------- | --------------------------------------------------- |
| S0   | 基準、可行性確認、測試基礎                        | 完成                             | 閘門 A         | —                                                   |
| S1   | Focus 定義與核心控制項（按鈕、表單）              | 完成                             | S0             | —                                                   |
| S2   | Focus：其餘元件，掃描測試收緊到零待辦             | 完成                             | S1             | —                                                   |
| S3   | 主要按鈕 hover（revision 2 機制）                 | 完成（`4f9baab`）                | S0；Q11        | 與 S4b、S5b                                         |
| S4   | 目前位置：Sidebar、AdminLayout 導覽列、Navbar     | 完成（Navbar 的位置由 S4b 修改） | S1             | —                                                   |
| S4b  | Navbar 標記改貼 Navbar 底緣（revision 2 新增）    | 完成（`c610e1b`）                | S4             | 與 S3；S5b 要排在它之後（同改 `current-marker.ts`） |
| S5   | 連結外觀、Tree 選取、日期選擇器的今天             | 完成（AC-29 由 S5b 補完）        | S1、S2         | —                                                   |
| S5b  | 依 Q6、Q9、Q13、Q14 的裁決補做（revision 2 新增） | 完成（`5a5ff20` 到 `ba4ecd7`）   | S5、S4b        | 與 S3                                               |
| S6   | 不變性收斂、文件、遷移、changeset、生成檔         | 未開始                           | S1 到 S5b；Q10 | 否                                                  |
| S7   | 視覺證據                                          | 未開始                           | S6             | 否（由獨立驗證者在被驗證的 commit 上重跑）          |

目視檢查點：Q1 的 A 與 A′ 對照已在 S4 後完成並裁決（方向 A）。S3 與 S4b 完成後，再出一版 default 與 violet 的主要按鈕 hover 與 Navbar 截圖給 Wilson（非正式，不是閘門）。

每個切片都要：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser --project style-browser` 通過；`src/index.ts` 與 `package.json` 的 `exports` 不變。rollout 一律不適用（發版在 Release 階段）；rollback 是 revert 該切片的 commit。

**建議的實作順序（revision 2）：**

1. Wilson 裁決 Q11（擋 S3）、Q6／Q7／Q9（擋 S5b）、Q10（擋 S6 的 `DESIGN.md` 文字）；Q8、Q12 只影響是否開 issue，不擋任何切片。
2. **S3 ∥ S4b**：檔案不重疊（S3 是 `src/styles/index.css`、`src/theme/contrast.ts` 與 theme 測試；S4b 是 `navbar/`、`utils/current-marker.ts` 與 Navbar 的測試）。
3. **S5b**：在 S4b 之後（Q6 的 (b) 會改 `current-marker.ts` 的 `selectedMarkerStart`）。三個問題都不需補做時跳過。
4. **S6**，再 **S7**。

## S0 基準、可行性確認、測試基礎

**目的：** 在動任何元件之前，確認 Design 的兩個技術假設成立，並備好後面每個切片都要用的量測工具。

| 項目                      | 內容                                                                                                                                                                                                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 開工前 baseline           | 在分出點跑全閘門（lint、typecheck、unit、keyboard-browser、style-browser、size、verify:treeshake、format:check、smoke:next），結果寫進 `03-build.md`                                                                                                                                             |
| 可行性 1：hover 公式      | 把 Design 3.2 的 `@supports` 區塊暫時加進 `src/styles/index.css`，確認三條建置路徑都保留它且算出正確的顏色：`style-browser`（`@tailwindcss/vite`）、`pnpm smoke:next`（Next 的 CSS 管線）、松煙的證據 harness（Vite build）。查證 relative color 語法的瀏覽器支援版本並記錄。確認後還原，留給 S3 |
| 可行性 2：真鍵盤量測      | 在 `style-browser` 寫一個最小 spec：真的按 Tab、斷言 `:focus-visible`、讀 computed `outline-*`、把顏色畫到 canvas 算對比                                                                                                                                                                         |
| 可行性 3：`forced-colors` | 確認 vitest 瀏覽器模式能否切換這個媒體特性。不能時，AC-07 改由 S7 的 Playwright 腳本驗證，並在 `03-build.md` 記錄                                                                                                                                                                                |
| 測試輔助                  | 新增 focus 量測輔助函式與主題切換輔助（測試專用，不進 tsup 入口、不從 `src/index.ts` 匯出）                                                                                                                                                                                                      |
| 基準 fixture              | 從松煙基準產生：AC-35 清單的 computed style；AC-34 清單的 hover 顏色。記錄產生指令                                                                                                                                                                                                               |

**受影響檔案：** `src/` 下新增的測試輔助與 fixture；`03-build.md`。不改任何元件。

**完成定義：** 三項可行性都有結論並寫進 `03-build.md`；最小 spec 在 CI 用的指令下通過。可行性 1 失敗時停止，回 Design 修訂 3.2（影響 AC-11、AC-12、AC-17）。本切片本身不滿足任何 AC，是 AC-01、AC-02、AC-07、AC-11、AC-34、AC-35 的前置。

**revision 2：** S0 已完成。可行性 1 的結論（relative color 公式有四個問題）導致 Design 3.2 改寫；revision 2 的新機制另以拋棄式頁面實證（Proposal 附錄 A.5），S3 不需再做可行性切片，但要以套件本身重驗 AC-46。S0 的 hover 基準 fixture（14 個主題）沿用；比對時跳過的主題由 default light 與 neutral light 兩個縮為 default light 一個。

## S1 Focus 定義與核心控制項

**受影響檔案與 symbol：**

- 新增 `src/utils/focus.ts`（暫名）：`focusRing`、`focusRingTight`、`focusRingPeer`、`focusRingWithin` 等常數。
- `src/components/button/Button.tsx`（基底 class、`transition-all` 的處理）、`copy-button/CopyButton.tsx`（三處）、`card/Card.tsx`（`isInteractive`）。
- 文字輸入類：`input/Input.tsx`、`textarea/Textarea.tsx`、`select/Select.tsx`、`number-input/NumberInput.tsx`、`search-input/SearchInput.tsx`（輸入框與**清除鈕**）、`filter-bar/FilterBar.tsx`、`sheet-select/SheetSelect.tsx`、`pin-input/PinInput.tsx`、`combobox/Combobox.tsx`（trigger）、`tag-input/TagInput.tsx`（外層框、標籤移除鈕）、`color-picker/ColorPicker.tsx`（trigger、色碼欄外層、色票與已選色票）。
- 勾選類：`checkbox/Checkbox.tsx`、`checkbox/CheckboxCard.tsx`、`radio/Radio.tsx`、`toggle/Toggle.tsx`。
- 錯誤狀態：上述輸入類移除 `ring-destructive` 的 focus class（D4）。
- 測試：新增 focus 原始碼掃描測試（先附「尚未處理的檔案」清單，S2、S4 逐步清空）；新增 `style-browser` 的 focus spec，完整矩陣跑 `Button`、`Input`、`Checkbox`。

**完成定義：** 上列元件滿足 AC-01、AC-02、AC-03、AC-04、AC-05；`SearchInput` 清除鈕滿足 AC-06 的前半；AC-09 的 `fast-check` spec 通過；`ColorPicker` 滿足 AC-10 的後半；掃描測試對已處理的檔案生效（AC-08 部分）。

## S2 Focus：其餘元件

**受影響檔案：** `tabs/Tabs.tsx`（`TabsTrigger`、`TabsContent`）、`segmented-control/SegmentedControl.tsx`、`page-header/PageHeader.tsx`、`alert/Alert.tsx`、`modal/Modal.tsx`、`drawer/Drawer.tsx`、`motion/AnimatedModal.tsx`、`motion/AnimatedDrawer.tsx`、`pagination/Pagination.tsx`、`data-table/DataTable.tsx`（勾選框、每頁筆數）、`tree/Tree.tsx`（`TreeCheckbox`）、`calendar/Calendar.tsx`（日期格）、`date-picker/DatePicker.tsx`（輸入框、日期格、**清除鈕**）、`date-picker/DateRangePicker.tsx`（輸入框、日期格、作用中欄位）、`file-upload/FileUpload.tsx`、`tenant-switcher/TenantSwitcher.tsx`（搜尋輸入）。

不含 `sidebar/`、`admin-layout/`、`navbar/`（S4）。

**修改順序：** 依元件家族分批（浮層關閉鈕、分頁與選項、日期、表格與樹），每批補上 `style-browser` 的代表案例；最後把掃描測試的「尚未處理」清單中屬於本切片的項目清空。

**完成定義：** 上列元件滿足 AC-01 到 AC-05；`DatePicker` 清除鈕滿足 AC-06 的前半，抽樣的瀏覽器預設框滿足 AC-06 的後半；`DateRangePicker` 滿足 AC-10 的前半；既有 `*.keyboard.test.tsx` 未經修改即通過（AC-37）；`forced-colors` 依 S0 的結論驗證或交給 S7（AC-07）。

## S3 主要按鈕 hover（revision 2 重寫）

**前提：** Proposal Q11（內部探針屬性）裁決為接受。不接受時回 Design 3.2 改用 V2 或放棄 hover 修正，本節作廢。

**受影響檔案與 symbol：**

- `src/styles/index.css`：在 `:root`／`.dark` 區塊之後新增 Design 3.2 的 `@property --arkite-primary-hover-probe` 與 `@layer base` 內的 `@container` 區塊，附註解。`@theme` 內兩個 hover 宣告、`:root`、`.dark` 不動。
- `src/theme/contrast.ts`：`hoverLuminance()` 對 `defaultTheme.light.primary` 往白混 12%，其餘不變；`HOVER_MIX` 的註解同步。若 `contrast.ts` 匯入 `presets.ts` 會形成循環，改由呼叫端傳入或在 `contrast.ts` 內以具名常數表示，並由樣式表結構測試釘住三處一致。
- `src/theme/presets.test.ts`：hover 一段依 Design 9.1 改寫；ring 與 14 組配對的斷言不動。
- `src/theme/interaction-baseline.style.test.tsx`：`HOVER_REDEFINED_BY_D8` 只留 default light（neutral light 回到逐字比對）；`interaction-baseline.json` 不改。
- 新增樣式表結構測試（`unit`）與 hover 的 style spec（`style-browser`，Design 9.2 的情境，含預設 light 與 violet 下的 consumer 覆寫）。
- 一次性：以 `pnpm pack` 的 tarball 解開成拋棄式 consumer app，跑 AC-46 的五條建置路徑（同 Proposal 附錄 A.5 的作法），結果寫進 `03-build.md`；`pnpm smoke:next` 跑一次。

**不要做：** 不改 `ThemeTokens`、`createTheme()`、`themeToCSS()`、`violet.css`、`theme-file`、CLI；不使用 relative color 語法；不把覆寫寫在 `:root`。

**完成定義：** AC-11 到 AC-18、AC-34、AC-46 通過；松煙的 `default-sync.test.ts`、`violet-sync.test.ts` 未經修改即通過（AC-31、AC-36）。

## S4 目前位置

**受影響檔案與 symbol：**

- `sidebar/Sidebar.tsx`：`SidebarItem`（標記、`aria-current`、focus 定義）、`SidebarToggle`（focus 定義）。
- `admin-layout/AdminLayout.tsx`：收合導覽列的群組項目（標記、focus 定義）、登出鈕（focus 定義）。
- `navbar/Navbar.tsx`：`NavbarItem`、`NavbarLink`（底部標記、`aria-current`、巢狀時只畫一條）。
- 測試：`Sidebar.test.tsx`、`Navbar.test.tsx`、`AdminLayout` 的既有測試擴充；`style-browser` 的標記 spec（展開、收合、RTL、非作用中與 hover 無標記、bounding rect 不變）。
- Story：Sidebar、Navbar、AdminLayout 的 story 要有一個作用中項，讓 Storybook 看得到。

**完成定義：** AC-19 到 AC-25 通過；這三個檔的 focus 滿足 AC-01 到 AC-04；掃描測試的「尚未處理」清單清空（AC-08 完整生效）。完成後觸發目視檢查點。（revision 2：S4 已完成；AC-24 的位置改由 S4b 達成。）

## S4b Navbar 標記改貼 Navbar 底緣（revision 2 新增）

**受影響檔案與 symbol：**

- `navbar/Navbar.tsx`：`NavbarContent` 撐滿 Navbar 內容高度；`NavbarItem`、`NavbarLink` 在 `NavbarContent` 內撐滿、內容垂直置中（Design 3.3 的作法）。`aria-current` 與巢狀去重（`NavbarItemActiveContext`）不動。
- `utils/current-marker.ts`：`currentMarkerBottom` 改為貼項目盒底部並在 `bordered` 時疊在 Navbar 的 `border-b` 上；`currentMarkerStart`、`selectedMarkerStart` 不動。
- 測試：`current-marker.style.test.tsx` 的 Navbar 案例改寫（預設 64px、自訂 48px 與 80px、`bordered` 為 true／false、`NavbarItem` 包 `NavbarLink`、非作用中與 hover 無標記、文字位置與 S4 前相同）；`Navbar.test.tsx` 視需要調整。
- Story：`Navbar.stories.tsx` 的作用中項。

**完成定義：** AC-24、AC-25 通過；AC-33 的允許清單只多出 Navbar 相關元素的盒子尺寸（不在比對屬性內）。

## S5 連結外觀、Tree 選取、日期選擇器的今天

**受影響檔案與 symbol：**

- `button/Button.tsx` 與 `copy-button/CopyButton.tsx`：`variantStyles.link`。
- `date-picker/DatePicker.tsx`、`date-picker/DateRangePicker.tsx`：「今天」文字鈕（共 3 處）、今天那一格的樣式與 `aria-current="date"`。
- `calendar/Calendar.tsx`：今天那一格的 `aria-current="date"`（樣式不動）。
- `tree/Tree.tsx`：`TreeNodeRow` 的選取標記。
- 測試：各元件單元測試擴充；`style-browser` 的 `text-decoration-*`、今天的邊框、Tree 標記。
- Story：`Button` 的 link 範例放進一段內文與表格儲存格。

**完成定義：** AC-26 到 AC-30 通過。（revision 2：S5 已完成，AC-29 的對比條件待 Q6。）

## S5b 依 Q6、Q7、Q9 補做（revision 2 新增）

只做被裁決為「要改」的項目。revision 3 的裁決：Q6 採 (b)、Q7 不加、Q9 併入、Q13 採 (b)、Q14 套用元件庫外框；實作是 `5a5ff20`、`421c33d`、`0fbf12f`，文件 `ba4ecd7`。

| 裁決                                        | 受影響檔案與 symbol                                                                                                                                                                                                                                                                                                       | 完成定義                                          |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Q6 採 (b)                                   | `utils/current-marker.ts` 的 `selectedMarkerStart` 改 `accent-foreground` 色；`link-selected.style.test.tsx` 的 Tree 區塊（含 hover 中選取列的對比）；Proposal AC-29 與 D1 的 Tree 部分先修訂                                                                                                                             | AC-29（修訂後）                                   |
| Q6 採 (a) 或 (c)                            | 不改程式；`link-selected.style.test.tsx` 的 `BAR_ON_ACCENT_AT_LEAST_3` 清單保留並改寫註解；Proposal AC-29 先修訂                                                                                                                                                                                                          | AC-29（修訂後）                                   |
| Q7 採「加」                                 | `date-picker/DatePicker.tsx`、`DateRangePicker.tsx` 的三個「今天」文字鈕加 `focusRingTight`；Proposal 附錄 B 補一列；focus 的 style spec 加三個案例                                                                                                                                                                       | AC-01 到 AC-04 對這三顆成立                       |
| Q7 採「不加」                               | 不改程式（Design 3.4 已依 D7 改正）                                                                                                                                                                                                                                                                                       | —                                                 |
| Q9 採「併入」                               | `copy-button/CopyButton.tsx` 的 `buttonVariantStyles.link` 與 size class 的順序；`CopyButton.test.tsx`；Proposal 新增 AC-47 與 3.3 節一項                                                                                                                                                                                 | AC-47                                             |
| Q13 採 (b)（revision 3）：連結內包 `<span>` | `navbar/Navbar.tsx` 的 `NavbarLink`：`children` 包進一個 `<span>`，`renderLink` 收到同一個 span；`current-marker.style.test.tsx` 的圖示加文字寬度對照行內參照、純文字寬度不變；`Navbar.test.tsx`；Proposal 3.3 節一項                                                                                                     | 圖示與文字之間的空白恢復；AC-24 不受影響          |
| Q14 採「套用元件庫外框」（revision 3）      | `utils/focus.ts` 新增 `focusGroup`、`focusRingInGroupTight`；`NavbarLink` 拿掉自己的外框、span 畫緊貼框；`focus-source.test.ts` 新增 `OUTLINE_ON_CONTENT`（恰 1 處）；`current-marker.style.test.tsx` 的 focus 外框案例（十個主題、`renderLink`、滑鼠點擊不出框、`forced-colors`）；Proposal 附錄 B 一列、附錄 C 一處、D7 | AC-01 到 AC-04、AC-07、AC-08 對 `NavbarLink` 成立 |

## S6 不變性收斂、文件、遷移、changeset、生成檔

**受影響檔案：**

- 測試：AC-35 的選中狀態 spec（對照 S0 的 fixture）；確認松煙的常駐測試除 `presets.test.ts` 的 hover 段外沒有任何 diff（AC-36）。revision 2 補：原生 `<select>`（`Pagination`、`DataTable` 的每頁筆數）被滑鼠點擊後的 AC-04 案例（S2 沒有量）；`DateRangePicker` `calendar` trigger 的 AC-04 例外案例。
- `DESIGN.md`：Contrast 一節的 focus 與 hover 兩段（hover：預設主題 light 提亮的條件、覆寫要寫在 `:root`；不列出內部探針屬性）、token 表的 `primary-hover` 說明、選中與目前位置的規則、`renderLink` 的 `aria-current` 說明（依 Q10 的裁決，Design 3.3）、Navbar 標記需要 `NavbarContent`（AC-38）。
- `MIGRATION.md`：在 `v0.23.x → v0.24.0` 一段內新增「互動訊號」小節（AC-39 的 (a) 到 (g)，含 Proposal 3.3 節第 11 到 14 項、`Button`／`CopyButton`／`TabsTrigger` 由 `transition-all` 改為 `transition` 對 consumer `className` 的影響、預設主題 light 的 hover），在松煙的「切回 violet」說明加上但書；並把松煙段落現有的 `v0.24.x → v0.25.0` 標題改為 `v0.23.x → v0.24.0`（README 的發版裁決）。
- `src/stories/docs/Accessibility.mdx`、`src/stories/docs/ThemeSystem.mdx`：與 focus、hover 有關的敘述同步。
- `.changeset/`：新增本 change 的 minor changeset，含 Downstream 段（AC-40）。
- 生成檔：`pnpm build` 重新產生 `llms.txt`、`llms-full.txt`；`api-report.txt` 應無差異（AC-32、AC-41）。
- `03-build.md`：收斂比對（AC-01 到 AC-46，加上 Q9 採納時的 AC-47，逐條對照 diff）。

**修改順序：** 先跑不變性測試，再寫文件，最後 build 與全閘門。對外文字遵守 Proposal 第 5 節的措辭限制（不寫「符合 WCAG 2.2 AA」）。

**完成定義：** AC-31、AC-32、AC-35、AC-36、AC-38 到 AC-43 通過（AC-42 需要 MR pipeline，取決於待問 Q4 的 MR 開法；未跑之前在收斂比對標為部分實作）。

## S7 視覺證據

**受影響檔案：** `changes/2026-12-04-interaction-signals/04-verify/evidence/` 下的 `capture.mjs`、`compare.mjs`、`harness/`、`README.md`、`screenshots/`、`index.html`、比對報告。自松煙的證據目錄複製後修改；**松煙的目錄不動**。

**內容：** 依 Design 9.3：兩組套件（松煙基準、候選版）× 六種主題 × 兩個模式；畫面清單依 AC-44；比對屬性加上 `outline-style`、`outline-width`、`text-decoration-line`、`font-weight`；允許差異以 `data-ev` 標記（含 revision 2 補的 `DateRangePicker` 作用中欄位與 `calendar` trigger）；對照組為聚焦與 hover 的畫面；`forced-colors` 的畫面。revision 2：A′ 的對照已不需要（Q1 已裁決）；主要按鈕 hover 的畫面加上以 `applyTheme()` 與 `themeFileToCSS()` 套用的主題，與 AC-46 的建置路徑一次性重驗。腳本在截圖前自我檢查關鍵狀態真的出現（例如確實有元素符合 `:focus-visible`、標記位置的像素不是底色），避免重演松煙 round-01 的空長條圖。

**完成定義：** 實作者交付腳本與第一版結果；正式證據由獨立驗證者在被驗證的 commit 上重跑。AC-44、AC-45 通過，AC-33 的機器判定為 PASS，AC-07 有截圖與 computed 值佐證，AC-46 有候選版 tarball 的重驗結果。

## Readiness check

### 每條 AC 對應的切片

| AC                    | 切片                                                     | AC             | 切片          |
| --------------------- | -------------------------------------------------------- | -------------- | ------------- |
| AC-01、AC-02、AC-03   | S1、S2、S4                                               | AC-26 到 AC-28 | S5            |
| AC-04                 | S1、S2、S4；`<select>` 與 `calendar` trigger 的案例在 S6 | AC-29          | S5、S5b（Q6） |
| AC-05                 | S1、S2                                                   | AC-30          | S5            |
| AC-06                 | S1、S2                                                   | AC-31          | S3、S6        |
| AC-07                 | S0、S2、S7                                               | AC-32          | S6            |
| AC-08                 | S1、S2、S4                                               | AC-33          | S7            |
| AC-09                 | S1                                                       | AC-34          | S0、S3        |
| AC-10                 | S1、S2                                                   | AC-35          | S0、S6        |
| AC-11 到 AC-18        | S3                                                       | AC-36、AC-37   | S2、S6        |
| AC-19 到 AC-23、AC-25 | S4（AC-25 的 Navbar 部分在 S4b）                         | AC-38 到 AC-41 | S6            |
| AC-24                 | S4b                                                      | AC-42、AC-43   | S6            |
| AC-46                 | S3、S7                                                   | AC-44、AC-45   | S7            |
| AC-47                 | S5b                                                      |                |               |

47 條 AC（AC-01 到 AC-47）都至少對應一個切片；revision 3 新增的 AC-47 對應 S5b。S1 到 S7 的完成定義都引用了 AC ID（S0 是前置，列出它所支撐的 AC）。

### Design 不變量的測試策略

| 不變量 | 測試                                                                                                             | 層級                    | 切片       |
| ------ | ---------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------- |
| I-1    | `style-browser` focus spec（結構）；`createTheme()` 的 `fast-check` spec                                         | 真瀏覽器，進 CI         | S1、S2、S4 |
| I-2    | `style-browser` focus spec（對比，三個代表元件跑完整矩陣）；既有的 `presets.test.ts` ring 3:1                    | 真瀏覽器加純運算，進 CI | S1         |
| I-3    | focus 原始碼掃描測試，例外表固定 9 加 2 加 1 項                                                                  | 純運算，進 CI           | S1、S2、S4 |
| I-4    | `style-browser`：滑鼠點擊不出框                                                                                  | 真瀏覽器，進 CI         | S1、S2     |
| I-5    | `style-browser` hover spec 對照 S0 的基準 fixture（逐字）；AC-46 的建置路徑重驗                                  | 真瀏覽器，進 CI；一次性 | S3、S7     |
| I-6    | `presets.test.ts`；`style-browser` 量 `opacity`、alpha 與預設 light 的亮度比                                     | 純運算加真瀏覽器，進 CI | S3         |
| I-7    | `presets.test.ts` 的 `fast-check` 性質；`style-browser`：`contrast.ts` 的結果對瀏覽器 computed 值                | 純運算加真瀏覽器，進 CI | S3         |
| I-8    | `style-browser` 標記 spec；元件單元測試的 ARIA 斷言                                                              | 真瀏覽器加 jsdom，進 CI | S4、S5     |
| I-9    | 松煙的 `default-sync`、`violet-sync`、`create-theme` fixture、`api-surface` 測試；樣式表結構測試                 | 純運算，進 CI           | S3、S6     |
| I-10   | `style-browser` 選中狀態 spec（常駐）；證據的逐元素比對（一次性）                                                | 真瀏覽器；一次性        | S6、S7     |
| I-11   | `pnpm build` 後 `git status`；`api-surface.test.ts`                                                              | 純運算，進 CI           | S6         |
| I-12   | `style-browser`：預設主題 light 與 violet 下的 consumer `:root` 覆寫；樣式表結構測試（覆寫只在 `@container` 內） | 真瀏覽器加純運算，進 CI | S3         |

標 `[property]` 的 AC（01、02、08、09、11、13、18、19、31）都有對應的矩陣或 `fast-check` 測試（revision 2：AC-12 不再是 `[property]`，改為預設主題 light 的單一情境；AC-11 的性質以情境矩陣驗證）。Verify 階段需對這些做定向突變，例如：把一處改回 `ring-ring/40`、新增一個沒有 focus 定義的 `outline-none`、拿掉 `@container` 的條件二、把覆寫改寫在 `:root`、把 `@container` 移出 `@layer`、拿掉 `SidebarItem` 的標記、把 `createTheme()` 的 `ring` 改掉。

### 與 producer 規範的衝突檢查

arkite-ui 自己就是 UI producer，適用的正式規範是本 repo 的 `DESIGN.md`、`CONTRIBUTING.md`，以及 Ark shared memory 的品牌與 Theme 規則。

| 規範                                                                         | 檢查結果                                                                                                                                                                                      |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DESIGN.md`「Solid-fill hover darkens, never fades」                         | 「不降低不透明度」維持（AC-15）；「一律加深」改為「預設主題 light 提亮、其他加深」，這是本 change 對規範的修訂，寫在 AC-38，隨同一個 MR 更新，不是衝突                                        |
| `DESIGN.md`「`ring` may differ from `primary`…Style focus with `ring-ring`」 | 精神不變（focus 用 `ring` token）；class 由 `ring-ring` 改為 `outline-ring`，AC-38 更新寫法                                                                                                   |
| `DESIGN.md` 對 focus 的限制聲明（1px、30–40% 透明度不在保證內）              | 本 change 的目的就是移除這個限制；AC-38                                                                                                                                                       |
| 元件庫收錄門檻（純 UI、不綁 router）                                         | `aria-current` 只反映既有的 `active` prop，不引入路由知識；無衝突                                                                                                                             |
| public API 變更需 changeset 與相容性評估                                     | 無 API 變更（AC-32）；視覺與 DOM 屬性變更以 minor changeset 說明（AC-40）。revision 2 新增的內部註冊屬性 `--arkite-primary-hover-probe` 不是 token、不在 `api-report.txt`，是否算公開面待 Q11 |
| 生成檔不手改                                                                 | `llms*.txt`、`api-report.txt` 只由 build 與測試產生（AC-41）                                                                                                                                  |
| 品牌與 Theme 規則（不執行 `theme apply`、不動 `--color-foson-brand`）        | 不執行 `theme apply`；不新增也不改任何 token 的值；`createTheme()` 輸出不變（AC-31）。無衝突                                                                                                  |
| 松煙已核准的 AC（AC-19 輸出穩定、AC-28／AC-29 的 ring 規則）                 | 全部保留（AC-31、AC-36）。revision 2：松煙 AC-29 的「hover 色＝主色混 12% 黑」只在預設主題 light 不成立（範圍比 revision 1 小，neutral light 不再受影響）                                     |
| 松煙 AC-39（加 `violet.css` 等於 0.23.1）                                    | 在松煙的 commit 上已驗證並保留為歷史紀錄；本 change 之後不再逐元素成立（Proposal D17、待問 Q3）。需 Wilson 明確接受                                                                           |
| 對外 claim（Ark shared memory「對外 Claim 與研究證據」）                     | 對外文字不宣稱 WCAG 符合性，只描述量得到的事實（Proposal 第 5 節）                                                                                                                            |
| 資安、API contract、資料契約                                                 | 不適用（Proposal 第 5 節六項皆無）                                                                                                                                                            |

### 尚未解決的項目（revision 2）

revision 1 列的四項：閘門 A 已過；Q1 到 Q5 已裁決；hover 的建置可行性問題由 revision 2 換機制解決（Proposal 附錄 A.5 實證，S3 以套件重驗 AC-46）；`forced-colors` 已在 S0 確認可常駐。revision 2 剩下：

1. **Q11（內部探針屬性）擋 S3。** 不接受時 Design 3.2 要改用 V2（放棄預設主題 light 下 `:root` 覆寫 hover 的 AC-16）或本 change 放棄 hover 修正，兩者都要先修訂 Proposal。
2. **Q6、Q7、Q9 擋 S5b**，Q6 同時決定 AC-29 的最終文字。
3. **Q10 擋 S6** 的 `DESIGN.md` `renderLink` 段落，不擋程式。
4. **Q8、Q12** 只決定是否開 issue（對外動作），不擋任何切片。
5. `03-build.md` 的 `based_on_*` 仍是 revision 1，下一個切片開工前要重新確認並更新。
