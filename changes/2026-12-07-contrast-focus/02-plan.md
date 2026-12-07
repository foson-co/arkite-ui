# 02 Plan：對比與 focus 收尾

revision: 4
based_on_design_revision: 4

全部切片在 repository `arkite-ui`，分支 `feat/a11y-0.25`。**開工條件**：閘門 A 通過，且 `2026-12-07-hover-signals` 已合入本分支（Design 11.2）。每個切片從 token 或元件一路做到可驗證的呈現（unit／`style-browser` 測試、Storybook 可見），不水平切。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                         | 受影響 |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| 1        | 2026-12-07 | 初版                                                                                                                                                                                                         | —      |
| 2        | 2026-12-07 | 依 Design rev 2：S0 spike 已完成（結論見 `03-build.md`）；S4 的 `DropdownMenu` 改用 `data-[highlighted]:` 外框，AC-18 依 rev 2 條文                                                                          | S4     |
| 3        | 2026-12-07 | 依 Design rev 3：S3 的 Tree 展開鈕註明現況不可聚焦，AC-07 後半依 rev 3 條文（「若可聚焦則需符合」，以 class 層級確認備妥）；切片與完成定義其餘不變                                                           | S3     |
| 4        | 2026-12-07 | 依 Design rev 4（verify round-01 FIX-1）：新增修正切片 S8——`createTheme()` 與 preset 的 `link` 兩模式成對、`violet.css` `:root` 的 `--link`、0.25.0 快照重產、AC-45 常駐測試；readiness check 加 AC-45、I-11 | S8     |

## 切片總覽

| 切片 | 內容                                                                                | 相依             | 可並行                |
| ---- | ----------------------------------------------------------------------------------- | ---------------- | --------------------- |
| S0   | 基準、rebase、重量測、spike、測試基礎                                               | 閘門 A、A 合入   | —                     |
| S1   | `createTheme()` 的 `ring` 保證                                                      | S0               | 與 S2 的 fixture 工作 |
| S2   | #15 第一批：focus 常數擴充與 12 個檔                                                | S0、S1           | 與 S5                 |
| S3   | #15 第二批：DataTable、Tree、ImageUpload、FileUpload 移除鈕、捲動容器；掃描收緊到零 | S2               | 與 S5                 |
| S4   | #10 選單的鍵盤外框                                                                  | S2（`focus.ts`） | 與 S5                 |
| S5   | #11 `input` token                                                                   | S1               | 與 S2、S3、S4         |
| S6   | #16 `link` token；`createTheme()` 的 `link`；新快照                                 | S5               | 與 S3、S4（不同檔）   |
| S7   | 收斂：不變性、文件、遷移、changeset、生成檔、hover-signals 回歸、視覺證據           | S1 到 S6         | —                     |
| S8   | verify round-01 FIX-1：`link` 兩模式成對輸出（rev 4）                               | S6、S7           | —                     |

S1 → S5 → S6 必須序列（同改 `create-theme.ts`、`presets.ts`、`create-theme.test.ts`）。S2 → S3、S2 → S4 序列（`focus.ts`、`focus-source-scan.ts`）。

## S0 基準、可行性、測試基礎

- **Rebase**：確認 hover-signals 已合入；記錄基準 commit 與 `unit`、`keyboard-browser`、`style-browser`、`lint`、`typecheck` 的結果（`03-build.md` baseline）。
- **重量測**：以合入後的 token 重跑 Proposal 2.1、2.2、2.4 的表與 `createTheme()` 取樣。任何數字使建議值不成立時，停下回到 Proposal 修訂。
- **Spike（時限半天，可拋棄）**：(1) Chromium 與 WebKit 下，Radix `DropdownMenu` 由指標移入的項目是否不符合 `:focus-visible`、方向鍵後是否符合（D7）；(2) `outline` 在 `<tr>` 上是否畫出、內縮幾何在 `Table` 捲動外層內是否完整（附錄 A 第 12 列）；(3) `VirtualList` 捲動容器的緊貼外框。結論寫回 Design 第 6 節；不成立的項目回到 Proposal 附錄 A／D7 修訂。
- **測試基礎**：`src/theme/__fixtures__/focus-catalog.tsx`（附錄 A 全部元件）、`readOutline` 支援負 offset、Tab 走訪 helper；`focus-source-scan.ts` 新增 `focusable-without-recipe` 規則（先以 PENDING ratchet 列出附錄 A 的 19 個檔）。
- 檔案：`src/theme/__fixtures__/*`、`src/theme/focus-source.test.ts`。
- 完成定義：baseline 記錄；spike 結論；catalog 能渲染；掃描規則在 PENDING 下綠燈。
- Rollout／rollback：不適用（測試基礎）。

## S1 `createTheme()` 的 `ring` 保證

- `src/theme/contrast.ts`：`ensureContrast()`。
- `src/theme/create-theme.ts`：`ring` 改由 `ensureContrast(primary, 八種底色, 3, …)` 產生。
- `src/theme/create-theme.test.ts`：AC-11、AC-12、AC-13 的 property 與樣本；`vs v0.23.1` 的 describe 暫改為「除 `ring` 外相同」（S5、S6 再收斂，S6 換成新快照）。`cli/theme.test.ts` 同步。
- `src/theme/create-theme-focus.style.test.tsx`（新）：AC-14。
- 完成定義：AC-11、AC-12、AC-13、AC-14 通過；`ensureContrast` 突變（`<` 改 `<=`）至少一個測試失敗。
- Rollback：還原兩個檔。

## S2 #15 第一批

- `src/utils/focus.ts`：新增 `focusRingInset`、`focusRingOnImage`、`focusRingOnAccent`、`activeItemRing`（Design 3.1）。
- 元件（附錄 A 列號）：`Breadcrumb`（1、2）、`BulkActionBar`（3）、`Calendar`（4、5）、`CollapsibleSection`（6）、`DatePicker`（14 到 17）、`DateRangePicker`（18 到 27）、`Toast`（36、37）、`AnimatedToast`（34、35）、`Navbar` `NavbarBrand`（38）、`SheetSelect`（39）、`TenantSwitcher`（40 到 43）、`ViewToggle`（46）、`AdminLayout` `SidebarBrand`（47）。Toast 關閉鈕 `focus-visible:opacity-100`（AC-09）。
- 這些檔從 PENDING 移除。
- 測試：`focus-catalog.style.test.tsx` 對這些列跑 AC-01、AC-02、AC-03、AC-05、AC-06；`focus-composite.style.test.tsx` 的 `elements left on the browser default outline` 改寫。
- 完成定義：上述列的 AC-01、AC-02、AC-03、AC-05、AC-06、AC-09 通過；AC-35 對既有元素無差異。
- 與 C 的合併註記：`DatePicker`、`DateRangePicker`、`AdminLayout` 同檔有 C 的 `aria-*` 改動。

## S3 #15 第二批與掃描收緊

- 元件：`DataTable`（7 到 13；第 12 列依 S0 spike）、`Tree`（44、45；選取列展開鈕用 `focusRingOnAccent`；rev 3：展開鈕現況 `tabIndex={-1}`，為「若可聚焦」備妥）、`ImageUpload`（29 到 33；遮罩 `group-focus-within:opacity-100`，AC-08）、`FileUpload` 移除鈕（28）、`VirtualList`（48、49）、`Table` 捲動外層（50）。
- `focus-source.test.ts`：PENDING 清空；`focusable-without-recipe` 的允許清單定案（AC-10）。
- 測試：catalog 的 Tab 走訪（AC-04，十個主題與 forced-colors）；AC-07、AC-08。
- 完成定義：AC-01 到 AC-08、AC-10 全部通過（AC-07 後半依 rev 3）；移除任一附錄 A 元素的 focus class，AC-04 或 AC-10 失敗。
- 合併註記：`FileUpload.tsx`（C 的 drop zone）、`ImageUpload.tsx`（C 的 `aria-*`）。

## S4 #10 選單的鍵盤外框

- `DropdownMenu.tsx`：四種項目加 `menuItemRing`（`data-[highlighted]:` 外框；rev 2，D7 退路）、移除 `outline-none`。掃描器需辨識 `data-[highlighted]:outline-2` 為「有外框」。
- `Combobox.tsx`：作用中選項加 `activeItemRing`、選項移除 `outline-none`。
- `CommandPalette.tsx`：`CommandItem` 加 `data-[selected=true]:` 外框、移除 `outline-none`。
- `focus-source.test.ts`：例外表改為 3（AC-21）。
- 測試：`menu-keyboard.style.test.tsx`（新）AC-17 到 AC-20、AC-37；既有 `*.keyboard.test.tsx` 不改並通過（AC-22），另加 `Combobox` 與 `CommandPalette` 的 `aria-activedescendant`／`aria-selected` 回歸。
- 完成定義：AC-17 到 AC-22、AC-37 通過。
- 合併註記：底色 class 以 hover-signals 合入後的版本為準（Design 11.2 第 5 列）。

## S5 #11 `input` token

- `src/styles/index.css`（`:root`／`.dark`）、`src/theme/presets.ts`（五個）、`src/styles/themes/violet.css`：Design 3.4 的值。
- `create-theme.test.ts`：AC-24；`vs v0.23.1` 暫改為「除 `ring`、`input` 外相同」。`cli/theme.test.ts` 同步。
- `presets.test.ts`：AC-23；`violet is the v0.23.1 default theme` 改為除 `input`（S6 再加 `link`）外相同。`violet-theme.style.test.tsx` 排除 `input`；`interaction-baseline.style.test.tsx` 把以 `border-input` 畫邊的列列為刻意差異（逐列白名單，**不重產** `interaction-baseline.json`，Design 11.2.1）。重跑 preset 防線與 gradient 測試。
- `form-boundary.style.test.tsx`（新）：AC-25。sync 測試：AC-26。
- Storybook：表單頁十個主題目視；產出對照截圖供待問 Q2。
- 完成定義：AC-23 到 AC-26 通過；把任一 `input` 改回 0.24.0 值時 AC-23 失敗。

## S6 #16 `link` token 與新快照

- `src/theme/presets.ts`：`ThemeTokens.link?`；violet dark、ocean light、forest light 的 `link`。
- `src/styles/index.css` `@theme`：`--color-link`；`violet.css` `.dark` 的 `--link`。
- `src/theme/create-theme.ts`：`link` 由 `ensureContrast` 產生，不等於 `primary` 時輸出。
- `src/theme/apply-theme.ts`：`applyTokens()` 對選用 key 清單（hover-signals 的 `primary-hover-mix` 與 `link`）缺席時移除（Design 11.2.1 (b)）。`api-report.txt` 重產並確認只多 `link?`。
- `src/tailwind-preset.ts`：`colors.link`。
- 元件：`src/utils/link-text.ts`、`Calendar`、`DatePicker`、`DateRangePicker`（今天的日期數字）、`Sidebar`（`SidebarItem`）、`Navbar`（`NavbarItem`）、`Steps`。
- 快照：產生 `src/theme/__fixtures__/create-theme-0.25.0.ts`（涵蓋 hover-signals 對 `createTheme()` 的改變，Design 11.2 第 3 列），`create-theme.test.ts` 的穩定性 describe 改為比對它（AC-15）；另保留 0.23.1 fixture 做 AC-16 的「只差三個 key」比對。`cli/theme.test.ts` 更新。
- 測試：AC-27 到 AC-34；`apply-theme` 的 jsdom 測試；`link-color.style.test.tsx`（新）。
- 完成定義：AC-15、AC-16、AC-27 到 AC-34 通過；刪除 `removeProperty` 時 AC-33 失敗；`:root` 加 `--link` 時 AC-34 失敗。

## S7 收斂、文件、發版準備、視覺證據

- 不變性：AC-35、AC-36（`interaction-baseline.json` 不重產；`input` 邊框列與 `text-link` 列以白名單列為刻意差異）；AC-38（hover-signals 的常駐測試全過）。
- 文件：`DESIGN.md`（AC-39）、`MIGRATION.md` `v0.24.x → v0.25.0`「對比與 focus」小節（AC-40）、changeset minor（AC-42）。
- 生成檔：`pnpm build`、`generate:llms`、API 快照（AC-41）；`size:check`（AC-44）。
- 視覺證據：`04-verify/evidence/` 腳本與截圖（AC-43）。
- 收斂比對：逐條 AC 對照 diff，寫入 `03-build.md`。
- Rollout：與 0.25.0 一起發（D19）；release 紀錄在 `05-release.md`。Rollback：發 patch 還原 token 與 class。

## S8 verify round-01 FIX-1：`link` 兩模式成對（rev 4）

- `src/theme/create-theme.ts`：`withLink()` 拆成「算出該模式的 link 色」與「插入 `link`」兩步；`createTheme()` 先算兩個模式，任一模式不等於 `primary` 時兩個模式都插入（達標的模式值為其 `primary`），否則都不插入（Design 3.2）。繼承自 `violetTheme` 的 `link` 一律移除。
- `src/theme/presets.ts`：`violetTheme.light.link`、`oceanTheme.dark.link`、`forestTheme.dark.link`（各等於該模式 `primary`，放在 `ring` 之後）；`ThemeTokens.link` 的 JSDoc 改寫（成對、以 `themeToCSS()` 輸出時兩模式都要設）。
- `src/styles/themes/violet.css`：`:root` 加 `--link: 250 100% 65%;`（`violet-sync.test.ts` 要求與 `violetTheme` 逐 key 一致）。
- `src/theme/apply-theme.ts`、`src/theme/theme-file.ts`、`cli/`：不改（`themeToCSS()` 只寫有的 key；洩漏由 token 成對避免）。
- 快照：`src/theme/__fixtures__/create-theme-0.25.0.ts` 依新的 `create-theme.ts` 與 `violetTheme` 重產（函式本體逐字、base tokens 字面量）；`cli/theme.test.ts` 以它為準，並改寫「`link` 只在 dark」的斷言。
- 測試：`src/theme/link-css-delivery.test.ts`（新，AC-45 的 4096 窮舉與五個 preset）；`contrast-focus.style.test.tsx` 加 AC-45 的真實瀏覽器例；`create-theme.test.ts`（AC-32 成對）、`presets.test.ts`（AC-29）、`apply-theme.test.ts`（AC-33）依 rev 4 條文改寫。新測試先在修正前（`944cb07`）證明失敗。
- 文件：`DESIGN.md`、`MIGRATION.md`、`docs`／指南、`.changeset/contrast-focus.md` 中「`link` 只在需要的模式」的描述改正；生成檔（`llms*.txt`、`api-report.txt`）只以 `pnpm build` 重產。
- 完成定義：AC-29、AC-32、AC-33、AC-45 通過，AC-15、AC-16、AC-27、AC-28、AC-34、AC-36 不回歸；把 `createTheme()` 改回「只在需要的模式輸出」時 `link-css-delivery.test.ts` 失敗；移除 ocean 或 forest 的 dark `link` 時 AC-45 失敗。
- Rollback：還原 S8 commit（回到 FIX-1 的洩漏狀態，不建議）。

## Readiness check

### 每條 AC 對應的切片

| AC    | 切片   | AC    | 切片   |
| ----- | ------ | ----- | ------ |
| AC-01 | S2、S3 | AC-23 | S5     |
| AC-02 | S2、S3 | AC-24 | S5     |
| AC-03 | S2、S3 | AC-25 | S5     |
| AC-04 | S3     | AC-26 | S5     |
| AC-05 | S2、S3 | AC-27 | S6     |
| AC-06 | S2、S3 | AC-28 | S6     |
| AC-07 | S3     | AC-29 | S6、S8 |
| AC-08 | S3     | AC-30 | S6     |
| AC-09 | S2     | AC-31 | S6     |
| AC-10 | S0、S3 | AC-32 | S6、S8 |
| AC-11 | S1     | AC-33 | S6、S8 |
| AC-12 | S1     | AC-34 | S6     |
| AC-13 | S1     | AC-35 | S2、S7 |
| AC-14 | S1     | AC-36 | S7     |
| AC-15 | S6     | AC-37 | S4     |
| AC-16 | S6     | AC-38 | S7     |
| AC-17 | S4     | AC-39 | S7     |
| AC-18 | S0、S4 | AC-40 | S7     |
| AC-19 | S4     | AC-41 | S6、S7 |
| AC-20 | S4     | AC-42 | S7     |
| AC-21 | S4     | AC-43 | S7     |
| AC-22 | S4     | AC-44 | S7     |
|       |        | AC-45 | S8     |

45 條 AC 全部有切片（rev 4 新增 AC-45 → S8）；每個切片的完成定義都引用 AC ID。

### Design 不變量的測試策略

| 不變量 | 測試                                                                                            |
| ------ | ----------------------------------------------------------------------------------------------- |
| I-1    | catalog Tab 走訪（AC-04）＋原始碼掃描 `focusable-without-recipe`（AC-10）                       |
| I-2    | catalog 逐列比對 `outline-color` 與 `--ring`／例外色（AC-01、AC-07）；選單測試（AC-17）         |
| I-3    | `presets.test.ts` token 運算＋`style-browser` 實際畫出的顏色（AC-02、AC-23、AC-25、AC-27）      |
| I-4    | `create-theme.test.ts` 8192 主色窮舉（AC-11、AC-24、AC-32）                                     |
| I-5    | `ensureContrast` 窮舉 property 與突變（AC-12、AC-32）                                           |
| I-6    | preset 結構測試、`createTheme` property（含成對）、consumer CSS 退回測試（AC-29、AC-32、AC-34） |
| I-7    | jsdom 的 `applyTheme` 序列測試（AC-33）                                                         |
| I-8    | preset 比對與 hover-signals 測試重跑（AC-30、AC-36、AC-38）                                     |
| I-9    | 掃描例外表總數斷言（AC-21）                                                                     |
| I-10   | 新快照與「只差三個 key」比對（AC-15、AC-16）                                                    |
| I-11   | `link-css-delivery.test.ts` 4096 窮舉＋五個 preset、style-browser 真實畫色（AC-45）             |

### 與 producer 規範的衝突檢查

- **資安規範**（`SECURITY-STANDARDS.md`）：無觸發點（Proposal 第 5 節），無衝突。
- **公開 API／相容性**：`ThemeTokens.link` 為選用，型別相容；`createTheme()` 的輸出改變與松煙 AC-19 衝突——**已列為閘門 A 決策 D1、待問 Q1**，裁決前不得開工 S1。互動訊號 D5／D6／D7、AC-06、AC-08(d)、AC-09、AC-31 的取代見 Proposal 3.3，需閘門 A 一併確認。
- **設計規範**（`DESIGN.md`「`ring` 只用於 focus」）：選單外框是 focus（或虛擬 focus），符合；兩個例外色是 focus 外框不是 `ring` 色，不違反「`ring` 只用於 focus」，但違反「focus 一律 `ring` 色」——由 D4 明文化並寫入 DESIGN（AC-39）。
- **元件庫邊界**（shared memory `library-boundaries`）：不新增元件、不新增業務語意；新增一個 token。
- **資料契約**：無資料 schema。
- **並行 change**：Design 第 11 節列出的衝突點；與 hover-signals 的 AC-19 修訂措辭須一致，新快照只產生一次（S6）。

### 尚未解決的項目

1. 閘門 A：D1 到 D19、Q1 到 Q7（Q5 已由協調者劃分，待確認）。
2. ~~S0 spike 的三項結論可能修訂 D7、附錄 A 第 12、48、49 列。~~ rev 2 已處理：D7 採退路；第 12 列加固定欄限制；第 48、49 列不變。
3. hover-signals 合入後的重量測可能修訂 `input`／`link` 建議值。
