# 02 Plan：互動訊號

revision: 1
based_on_design_revision: 1

全部切片都在 repository `arkite-ui`，分支 `feat/interaction-signals`（自 `feat/default-theme-soot` 的 `ea1832a` 開出）。閘門 A 與 Plan Gate 通過前不動任何產品程式碼。本計畫假設 Proposal 第 3 節的建議全數採納；改判時依 Proposal → Design → 本文件的順序修訂。

每個切片從元件或 token 一路做到可驗證的呈現（單元測試、`style-browser` 的真瀏覽器測試、Storybook 可見結果），不以「先改全部 class、再補全部測試」的方式水平切。

## 切片總覽

| 切片 | 內容                                          | 相依     | 可並行                                     |
| ---- | --------------------------------------------- | -------- | ------------------------------------------ |
| S0   | 基準、可行性確認、測試基礎                    | 閘門 A   | —                                          |
| S1   | Focus 定義與核心控制項（按鈕、表單）          | S0       | 與 S3                                      |
| S2   | Focus：其餘元件，掃描測試收緊到零待辦         | S1       | 與 S3、S4（檔案不重疊）                    |
| S3   | 主要按鈕 hover                                | S0       | 與 S1、S2、S4、S5                          |
| S4   | 目前位置：Sidebar、AdminLayout 導覽列、Navbar | S1       | 與 S2、S3                                  |
| S5   | 連結外觀、Tree 選取、日期選擇器的今天         | S1、S2   | 與 S3、S4                                  |
| S6   | 不變性收斂、文件、遷移、changeset、生成檔     | S1 到 S5 | 否                                         |
| S7   | 視覺證據                                      | S6       | 否（由獨立驗證者在被驗證的 commit 上重跑） |

目視檢查點（非正式，不是閘門）：S1、S3、S4 完成後，以 S7 的腳本雛形出一版 default 與 violet 的 Sidebar、Navbar、按鈕 focus 與 hover 截圖給 Wilson，含 A 與 A′ 的對照（Proposal 待問 Q1）。改判為 A′ 時先修訂 Proposal 的 D1 與 AC-19、AC-24、AC-29。

每個切片都要：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser --project style-browser` 通過；`src/index.ts` 與 `package.json` 的 `exports` 不變。rollout 一律不適用（發版在 Release 階段）；rollback 是 revert 該切片的 commit。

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

## S3 主要按鈕 hover

**受影響檔案與 symbol：**

- `src/styles/index.css`：`--color-primary-hover` 的 `@supports` 覆寫與說明註解。`:root`／`.dark`、`--color-destructive-hover` 不動。
- `src/theme/contrast.ts`：`hoverLuminance()` 改為分段函式；門檻常數。
- `src/theme/presets.test.ts`：hover 一段改用新算法並加上亮度比與 `fast-check` 性質；ring 與 14 組配對的斷言不動。
- `src/theme/create-theme.test.ts`：任意 hex 的 hover 前景對比。
- 新增樣式表結構測試與 `style-browser` 的 hover spec（真的移動指標；含 consumer 覆寫的案例）。

**完成定義：** AC-11 到 AC-18、AC-34 通過；松煙的 `default-sync.test.ts` 未經修改即通過（`:root`／`.dark` 沒動）。

## S4 目前位置

**受影響檔案與 symbol：**

- `sidebar/Sidebar.tsx`：`SidebarItem`（標記、`aria-current`、focus 定義）、`SidebarToggle`（focus 定義）。
- `admin-layout/AdminLayout.tsx`：收合導覽列的群組項目（標記、focus 定義）、登出鈕（focus 定義）。
- `navbar/Navbar.tsx`：`NavbarItem`、`NavbarLink`（底部標記、`aria-current`、巢狀時只畫一條）。
- 測試：`Sidebar.test.tsx`、`Navbar.test.tsx`、`AdminLayout` 的既有測試擴充；`style-browser` 的標記 spec（展開、收合、RTL、非作用中與 hover 無標記、bounding rect 不變）。
- Story：Sidebar、Navbar、AdminLayout 的 story 要有一個作用中項，讓 Storybook 看得到。

**完成定義：** AC-19 到 AC-25 通過；這三個檔的 focus 滿足 AC-01 到 AC-04；掃描測試的「尚未處理」清單清空（AC-08 完整生效）。完成後觸發目視檢查點。

## S5 連結外觀、Tree 選取、日期選擇器的今天

**受影響檔案與 symbol：**

- `button/Button.tsx` 與 `copy-button/CopyButton.tsx`：`variantStyles.link`。
- `date-picker/DatePicker.tsx`、`date-picker/DateRangePicker.tsx`：「今天」文字鈕（共 3 處）、今天那一格的樣式與 `aria-current="date"`。
- `calendar/Calendar.tsx`：今天那一格的 `aria-current="date"`（樣式不動）。
- `tree/Tree.tsx`：`TreeNodeRow` 的選取標記。
- 測試：各元件單元測試擴充；`style-browser` 的 `text-decoration-*`、今天的邊框、Tree 標記。
- Story：`Button` 的 link 範例放進一段內文與表格儲存格。

**完成定義：** AC-26 到 AC-30 通過。

## S6 不變性收斂、文件、遷移、changeset、生成檔

**受影響檔案：**

- 測試：AC-35 的選中狀態 spec（對照 S0 的 fixture）；確認松煙的常駐測試除 `presets.test.ts` 的 hover 段外沒有任何 diff（AC-36）。
- `DESIGN.md`：Contrast 一節的 focus 與 hover 兩段、token 表的 `primary-hover` 說明、選中與目前位置的規則、`renderLink` 的 `aria-current` 提醒（AC-38）。
- `MIGRATION.md`：`v0.24.x → v0.25.0` 內新增「互動訊號」小節，並在松煙的「切回 violet」說明加上但書（AC-39）。
- `src/stories/docs/Accessibility.mdx`、`src/stories/docs/ThemeSystem.mdx`：與 focus、hover 有關的敘述同步。
- `.changeset/`：新增本 change 的 minor changeset，含 Downstream 段（AC-40）。
- 生成檔：`pnpm build` 重新產生 `llms.txt`、`llms-full.txt`；`api-report.txt` 應無差異（AC-32、AC-41）。
- `03-build.md`：收斂比對（45 條 AC 逐條對照 diff）。

**修改順序：** 先跑不變性測試，再寫文件，最後 build 與全閘門。對外文字遵守 Proposal 第 5 節的措辭限制（不寫「符合 WCAG 2.2 AA」）。

**完成定義：** AC-31、AC-32、AC-35、AC-36、AC-38 到 AC-43 通過（AC-42 需要 MR pipeline，取決於待問 Q4 的 MR 開法；未跑之前在收斂比對標為部分實作）。

## S7 視覺證據

**受影響檔案：** `changes/2026-12-04-interaction-signals/04-verify/evidence/` 下的 `capture.mjs`、`compare.mjs`、`harness/`、`README.md`、`screenshots/`、`index.html`、比對報告。自松煙的證據目錄複製後修改；**松煙的目錄不動**。

**內容：** 依 Design 9.3：兩組套件（松煙基準、候選版）× 六種主題 × 兩個模式；畫面清單依 AC-44；比對屬性加上 `outline-style`、`outline-width`、`text-decoration-line`、`font-weight`；允許差異以 `data-ev` 標記；對照組為聚焦與 hover 的畫面；`forced-colors` 的畫面；A 與 A′ 的對照。腳本在截圖前自我檢查關鍵狀態真的出現（例如確實有元素符合 `:focus-visible`、標記位置的像素不是底色），避免重演松煙 round-01 的空長條圖。

**完成定義：** 實作者交付腳本與第一版結果；正式證據由獨立驗證者在被驗證的 commit 上重跑。AC-44、AC-45 通過，AC-33 的機器判定為 PASS，AC-07 有截圖與 computed 值佐證。

## Readiness check

### 每條 AC 對應的切片

| AC                    | 切片       | AC             | 切片   |
| --------------------- | ---------- | -------------- | ------ |
| AC-01、AC-02、AC-03   | S1、S2、S4 | AC-26 到 AC-28 | S5     |
| AC-04、AC-05          | S1、S2、S4 | AC-29、AC-30   | S5     |
| AC-06                 | S1、S2     | AC-31          | S3、S6 |
| AC-07                 | S0、S2、S7 | AC-32          | S6     |
| AC-08                 | S1、S2、S4 | AC-33          | S7     |
| AC-09                 | S1         | AC-34          | S0、S3 |
| AC-10                 | S1、S2     | AC-35          | S0、S6 |
| AC-11 到 AC-18        | S3         | AC-36、AC-37   | S2、S6 |
| AC-19 到 AC-22、AC-25 | S4         | AC-38 到 AC-41 | S6     |
| AC-23                 | S4         | AC-42、AC-43   | S6     |
| AC-24                 | S4         | AC-44、AC-45   | S7     |

45 條 AC 都至少對應一個切片；S1 到 S7 的完成定義都引用了 AC ID（S0 是前置，列出它所支撐的 AC）。

### Design 不變量的測試策略

| 不變量 | 測試                                                                                             | 層級                    | 切片       |
| ------ | ------------------------------------------------------------------------------------------------ | ----------------------- | ---------- |
| I-1    | `style-browser` focus spec（結構）；`createTheme()` 的 `fast-check` spec                         | 真瀏覽器，進 CI         | S1、S2、S4 |
| I-2    | `style-browser` focus spec（對比，三個代表元件跑完整矩陣）；既有的 `presets.test.ts` ring 3:1    | 真瀏覽器加純運算，進 CI | S1         |
| I-3    | focus 原始碼掃描測試，例外表固定 9 加 2 項                                                       | 純運算，進 CI           | S1、S2、S4 |
| I-4    | `style-browser`：滑鼠點擊不出框                                                                  | 真瀏覽器，進 CI         | S1、S2     |
| I-5    | `presets.test.ts` 的 `fast-check` 性質；`style-browser` hover spec 對照基準 fixture              | 純運算加真瀏覽器，進 CI | S3         |
| I-6    | `presets.test.ts`、`create-theme.test.ts`；`style-browser` 量 `opacity` 與 alpha                 | 純運算加真瀏覽器，進 CI | S3         |
| I-7    | `style-browser`：`contrast.ts` 的結果對瀏覽器 computed 值                                        | 真瀏覽器，進 CI         | S3         |
| I-8    | `style-browser` 標記 spec；元件單元測試的 ARIA 斷言                                              | 真瀏覽器加 jsdom，進 CI | S4、S5     |
| I-9    | 松煙的 `default-sync`、`violet-sync`、`create-theme` fixture、`api-surface` 測試；樣式表結構測試 | 純運算，進 CI           | S3、S6     |
| I-10   | `style-browser` 選中狀態 spec（常駐）；證據的逐元素比對（一次性）                                | 真瀏覽器；一次性        | S6、S7     |
| I-11   | `pnpm build` 後 `git status`；`api-surface.test.ts`                                              | 純運算，進 CI           | S6         |

標 `[property]` 的 AC（01、02、08、09、11、12、13、18、19、31）都有對應的矩陣或 `fast-check` 測試。Verify 階段需對這些做定向突變，例如：把一處改回 `ring-ring/40`、新增一個沒有 focus 定義的 `outline-none`、把門檻改成 0.5、把 `@supports` 覆寫移到不分層的規則、拿掉 `SidebarItem` 的標記、把 `createTheme()` 的 `ring` 改掉。

### 與 producer 規範的衝突檢查

arkite-ui 自己就是 UI producer，適用的正式規範是本 repo 的 `DESIGN.md`、`CONTRIBUTING.md`，以及 Ark shared memory 的品牌與 Theme 規則。

| 規範                                                                         | 檢查結果                                                                                                                                                                                          |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DESIGN.md`「Solid-fill hover darkens, never fades」                         | 「不降低不透明度」維持（AC-15）；「一律加深」會改成「依主色明度加深或提亮」，這是本 change 對規範的修訂，寫在 AC-38，隨同一個 MR 更新，不是衝突                                                   |
| `DESIGN.md`「`ring` may differ from `primary`…Style focus with `ring-ring`」 | 精神不變（focus 用 `ring` token）；class 由 `ring-ring` 改為 `outline-ring`，AC-38 更新寫法                                                                                                       |
| `DESIGN.md` 對 focus 的限制聲明（1px、30–40% 透明度不在保證內）              | 本 change 的目的就是移除這個限制；AC-38                                                                                                                                                           |
| 元件庫收錄門檻（純 UI、不綁 router）                                         | `aria-current` 只反映既有的 `active` prop，不引入路由知識；無衝突                                                                                                                                 |
| public API 變更需 changeset 與相容性評估                                     | 無 API 變更（AC-32）；視覺與 DOM 屬性變更以 minor changeset 說明（AC-40）                                                                                                                         |
| 生成檔不手改                                                                 | `llms*.txt`、`api-report.txt` 只由 build 與測試產生（AC-41）                                                                                                                                      |
| 品牌與 Theme 規則（不執行 `theme apply`、不動 `--color-foson-brand`）        | 不執行 `theme apply`；不新增也不改任何 token 的值；`createTheme()` 輸出不變（AC-31）。無衝突                                                                                                      |
| 松煙已核准的 AC（AC-19 輸出穩定、AC-28／AC-29 的 ring 規則）                 | 全部保留（AC-31、AC-36）。松煙 AC-29 的「hover 色＝主色混 12% 黑」在 L ≥ 0.35 的 preset 仍成立；default light 與 neutral light 的 hover 改為提亮，是本 change 取代該句的範圍，需在閘門 A 一併確認 |
| 松煙 AC-39（加 `violet.css` 等於 0.23.1）                                    | 在松煙的 commit 上已驗證並保留為歷史紀錄；本 change 之後不再逐元素成立（Proposal D17、待問 Q3）。需 Wilson 明確接受                                                                               |
| 對外 claim（Ark shared memory「對外 Claim 與研究證據」）                     | 對外文字不宣稱 WCAG 符合性，只描述量得到的事實（Proposal 第 5 節）                                                                                                                                |
| 資安、API contract、資料契約                                                 | 不適用（Proposal 第 5 節六項皆無）                                                                                                                                                                |

### 尚未解決、會擋 Plan Gate 的項目

1. **閘門 A 未過。** D1 到 D19 需要裁決；其中 D5（`createTheme()` 的保證範圍）、D8／D9（hover 公式與門檻，連帶取代松煙 AC-29 的一部分）、D17（`violet.css` 不還原）改判會動到 Design 的主體。
2. **待問 Q1 到 Q5。** Q1 可以用預設值（方向 A）先進行，在目視檢查點定案；Q2、Q3 影響 AC-09、AC-39 的內容，需在閘門 A 回答；Q4 不擋 Build，但擋 AC-42 的取證；Q5 不擋本 change。
3. **hover 公式的建置可行性尚未實證。** 目前只有手寫最小頁面在 Chromium 145 的結果。S0 是硬性前置：三條建置路徑任何一條失敗，就回 Design。
4. **`forced-colors` 能否成為常駐測試未知。** S0 確認；不能時 AC-07 由一次性證據驗證。
