# 03 Build：對比與 focus 收尾

based_on_proposal_revision: 4
based_on_design_revision: 4
based_on_plan_revision: 4

- Repository：`arkite-ui`，分支 `feat/contrast-focus`（自 `feat/hover-signals` HEAD `2425b90` 開出；2026-12-07 已 rebase 到 hover-signals rev 3 的 `2a75735`，見「rebase 到 hover-signals rev 3」一節。本表與下文的 commit 已換成 rebase 後的 hash）
- 工作樹：獨立 git worktree（agent 專屬），未 push
- 發版目標：0.25.0（minor，D19）

## 進度

| 切片   | 狀態                  | Commit               | 備註                                                                                             |
| ------ | --------------------- | -------------------- | ------------------------------------------------------------------------------------------------ |
| S0     | 完成（spike 推翻 D7） | `cdf1f38`            | baseline、重量測、三項 spike；拋棄式產物在 session scratch，未進 repository                      |
| rev 2  | 完成                  | `fcc554e`            | 規格升 revision 2（D7 採退路、AC-18 改寫、附錄 A 第 12 列固定欄限制、Design 第 6 節）            |
| S1     | 完成                  | `fd1e298`            | `ensureContrast()`、`createTheme()` 的 `ring`                                                    |
| S2     | 完成                  | `7bf4a4e`            | `focus.ts` 新常數、第一批 12 檔、掃描規則 `focusable-without-recipe`（PENDING 列 S3 的 5 檔）    |
| S3     | 完成                  | `fd7d6b6`            | 第二批（DataTable、Tree、ImageUpload、FileUpload 移除鈕、VirtualList、Table）；PENDING 清空      |
| S4     | 完成                  | `ef8630a`            | 選單高亮外框；例外表 9 → 3                                                                       |
| S5     | 完成                  | `5848c12`、`afff939` | `input` token；Control Borders story 與 Q2 截圖                                                  |
| S6     | 完成                  | `7a1f9fd`            | `link` token、`createTheme()` 的 `link`、0.25.0 凍結快照、CLI、api-report                        |
| S7     | 完成                  | `b1e94ad`            | DESIGN、MIGRATION、ThemeSystem／Accessibility／README、changeset、llms-full；本檔                |
| rebase | 完成                  | —                    | rebase 到 hover-signals rev 3（`2a75735`）；無衝突、無重產差異                                   |
| rev 3  | 完成                  | `3064248`            | 規格升 revision 3（AC-07 後半、坑 4、附錄 A 第 45 列加註；Q2 定案）                              |
| rev 4  | 完成                  | `5866fb2`            | 規格升 revision 4（verify round-01 FIX-1：`link` 兩模式成對、坑 13、AC-29／32／33 改、AC-45 新） |
| S8     | 完成                  | `7189c65`            | FIX-1 修正：`createTheme()`／preset 的 `link` 成對、`violet.css`、快照重產、AC-45 常駐測試       |

## 開工前 baseline

2026-12-07，於 `2425b90`（工作樹乾淨，`pnpm install --frozen-lockfile`、`pnpm build` 後）。

| 指令                                                                 | 結果                                                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過（0 warning）                                                                     |
| `pnpm typecheck`                                                     | 通過                                                                                  |
| `pnpm test`（`unit`，含 `dist/`）                                    | 通過：105 檔、1591 測試                                                               |
| `pnpm vitest run --project style-browser --project keyboard-browser` | 通過：23 檔、613 測試                                                                 |
| `pnpm format:check`                                                  | 通過                                                                                  |
| `pnpm build`                                                         | 通過                                                                                  |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 965 B、`tokens.js` 1.29 kB、`theme.js` 3.71 kB（brotli）   |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,841、lazy-route 11,543、full 67,510、motion 13,483（gzip bytes） |
| `pnpm verify-changesets`                                             | Failed 0、Warned 3（與 hover-signals 收尾時相同的三個警告）                           |
| `check-changes changes/`                                             | 10 個 lifecycle change，錯誤 0                                                        |

沒有既有失敗。

## S0：重量測

以 hover-signals 合入後的 `src/theme/presets.ts` 重算 Proposal 2.1、2.2、2.4（8-bit，腳本在 session scratch）。hover-signals 沒有改任何 preset token（它的 `--color-secondary-hover` 是 CSS 層的 `color-mix`，`primary-hover-mix` 不在 preset 裡），所以數字與 Proposal 相同（差 ≤ 0.03）：

- `input` 建議值（D8）對 `background`／`card`：最低 ocean light 3.25／3.33；對 `muted` 只有 violet dark 2.99 未達（Proposal 已列為資訊，D9）。
- `link` 建議值（D10）對 `background`／`card`／`muted`：violet dark 6.06／5.62／4.78、ocean light 4.82／4.94／4.52、forest light 4.94／5.04／4.55。
- `ring` 對 `card`／`secondary`：十個主題最低 violet dark 3.57／3.03；`ring` 對 `accent` 五個 preset 1.02–2.89（坑 4 成立）；`accent-foreground` 對 `accent` 最低 neutral light 4.65。

建議值全部成立，不需回到 Proposal。

## S0 spike

拋棄式；測試檔與 config 跑完即刪。

### (1) Radix `DropdownMenu` 的 `:focus-visible`（D7）——**不成立**

做法：`pnpm build-storybook` 出靜態檔（base `2425b90`），以 Playwright 1.58.2 開 `overlay-dropdownmenu--default` 的 `iframe.html`（每個情境一個新頁面），以真指標點 trigger 開選單、真指標移到「Settings」，讀 `:focus` 與 `:focus-visible`；Chromium（headless shell）與 WebKit（快取中的 `webkit-2359`，以 `executablePath` 指定，與 hover-signals S0 相同作法）。另在 `style-browser`（vitest，Chromium）以 testing-library 渲染同樣的選單交叉驗證。

| 情境（Storybook 新頁面）                   | Chromium `:focus-visible` | WebKit `:focus-visible` |
| ------------------------------------------ | ------------------------- | ----------------------- |
| 載入後直接點 trigger，指標移到項目         | **true**                  | **true**                |
| 先點頁面空白處，再點 trigger，指標移到項目 | **true**                  | **true**                |
| 點開、Escape、再點開，指標移到項目         | **true**                  | **true**                |
| 以鍵盤（Tab、Enter）開啟，第一項           | true                      | （未取得）              |

vitest（Chromium）交叉驗證：

| 情境                                          | `:focus-visible` |
| --------------------------------------------- | ---------------- |
| 第一個測試，直接點 trigger，指標移到項目      | true             |
| 先以指標點一個 `<button>`，再點 trigger、移入 | **false**        |
| 先點純文字，再點 trigger、移入                | false            |
| 以鍵盤開啟、方向鍵                            | true             |
| 以鍵盤開啟後改用指標移到別項                  | true             |

原因：Radix 的 trigger 在 `pointerdown` 呼叫 `preventDefault()`（`@radix-ui/react-dropdown-menu` 2.1.16 `index.mjs` 第 74–79 行），trigger 不會以滑鼠取得焦點；選單開啟後 Radix 以程式 `focus()` 內容容器，指標移入時再以程式 `focus()` 項目。瀏覽器對程式移入的 focus 是否算 focus-visible，取決於「前一個 focus 是不是滑鼠造成的」：只有在指標點過**可聚焦元素**之後才是 false，其餘（新頁面、點空白處、重開）都是 true，WebKit 一律 true。

結論：Proposal 坑 7 的前提（「Chromium 對指標操作後由程式移入的 focus 不判定為 focus-visible」）只在部分情境成立。依 D7 的寫法套用 `focusRingTight`，滑鼠使用者在多數情境下也會看到外框跟著游標跑，**AC-18 無法成立**，而且出不出框取決於使用者先前點過什麼，行為不一致。D7 寫明「spike 不成立時退為『Radix 高亮即出框』並回到本表修訂」，AC-18 寫明「S0 spike 不成立時本條改寫，Proposal revision 加一」——這需要上游修訂，Build 不自行改寫。

### (2) `<tr>` 的內縮外框（附錄 A 第 12 列）——成立，另有一個限制

做法：純 HTML（不含元件庫），`overflow: auto` 外層內的 `table`（`border-collapse: separate`，與 `Table` 相同），`tr[tabindex=0]:focus-visible { outline: 2px solid red; outline-offset: -2px }`，真 Tab 聚焦後以 1 image px／CSS px 截圖取四邊中點。另在 `style-browser` 對 `DataTable onRowClick` 的列設同樣的 inline 外框，computed 值為 `solid 2px -2px`。

| 情況                                              | Chromium                                   | WebKit               |
| ------------------------------------------------- | ------------------------------------------ | -------------------- |
| 列在捲動外層內、未超出寬度                        | 四邊都是外框色                             | 四邊都是外框色       |
| 列寬於捲動外層（`minWidth`）                      | 右邊在捲動範圍外（捲過去才看得到，非裁切） | 同左                 |
| 第一欄 `position: sticky` 且有底色（`pinned` 欄） | **左邊被固定欄蓋住**                       | **左邊被固定欄蓋住** |

結論：附錄 A 第 12 列的幾何可行，不需改指示元素。限制：`DataTable` 有固定欄（`Column.pinned`）時，固定欄的儲存格（自帶底色、`sticky` 自成圖層）會蓋住列外框靠固定欄的那一邊。附錄 A 未指定固定欄的放置方式，AC-03 的測試放置以無固定欄為準；此限制列為風險，交 orchestrator 決定是否回寫附錄 A（例如固定欄儲存格在列 `:focus-visible` 時補畫邊）。

### (3) 捲動容器的緊貼外框（附錄 A 第 48–50 列）——成立

`overflow: auto` 的捲動容器（`VirtualList` 的結構）以 `outline-offset: 0` 聚焦，外側 1px 取樣四邊都是外框色（Chromium、WebKit）。外框畫在容器外側 2px，只有在 consumer 把它放進 `overflow: hidden` 且無內距的父層時才會被裁，與既有 `focusRingTight` 的限制相同。

## S0 後的裁決（rev 2）

Wilson，2026-12-07：D7 採下列選項 1（Radix 高亮即出框，AC-18 改寫）；固定欄限制列為已知限制，寫入附錄 A 第 12 列與 `DESIGN.md`。規格升 revision 2。

### 當時列出的選項

（S0 後回報時列出的選項，保留作紀錄。）

1. **採 D7 預先寫好的退路「Radix 高亮即出框」**：`DropdownMenu` 四種項目改以 `data-[highlighted]:`（或 `focus:`）套外框，指標與鍵盤一致出框，與 `Combobox`／`CommandPalette`（D7 已定為一律出框）一致；AC-18 改寫為「指標移到的項目也出框」。程式改動量與原 D7 相同。
2. 維持 `focus-visible:`：出不出框取決於先前點過什麼，AC-18 只在部分情境成立。不建議。
3. 自行追蹤輸入方式（`pointermove` 與 `keydown` 設內容容器的 data 屬性）：新增狀態，屬 Design 第 8 節否決過的同類方案（「區分鍵盤與指標來源」），範圍擴大。

另請一併確認 spike (2) 的固定欄限制是否需要回寫附錄 A。

## 實作決策（實作層，未動範圍／合約／AC）

1. **`ensureContrast()` 的邊界**：明度從 0% 或 100% 起算也能往另一方向走（初版迴圈條件擋掉了 `#fff` 這類起點，單元測試抓到後修正）。`createTheme()` 窮舉 4096 × 2：`ring` 改變 2872 個模式、帶 `link` 的模式 4434 個，與 Proposal 2.4、坑 8 的數字一致。
2. **`createTheme()` 不繼承 violet dark 的 `link`**：`violetTheme.dark` 現在有 `link`，`createTheme()` 展開它當基底時會帶進品牌主題。`withLink()` 先移除繼承來的 `link`，再依品牌主色重算。這一點有專門的單元測試。
3. **`focus.ts` 新常數**：`focusRingInset`、`focusRingOnImage`、`focusRingOnAccent`、`activeItemRing`、`menuItemRing`（`data-[highlighted]:`，rev 2）、`selectedItemRing`（`data-[selected=true]:`，給 CommandPalette）。都只追加在檔尾，沒改既有常數。DropdownMenu 選 `data-[highlighted]:` 而不是 `focus:`：它就是 Radix 的「高亮」語意，和 AC-18 rev 2 的條文一致；項目取得 focus 時 Radix 一定同時設 `data-highlighted`。
4. **掃描器**：`focusable-without-recipe` 寫成 `scanFocusableElements()`，以開頭標籤為單位判斷。會被判定為可聚焦的：原生 `<button>`、帶 `href` 的 `<a>`、非 hidden 且非 `sr-only` 的 `<input>`、`<select>`、`<textarea>`，以及任何（含元件）寫了可能為 0 的 `tabIndex` 的元素（例如 `tabIndex={onRowClick ? 0 : undefined}`）。只要有 focus.ts 的常數名，或 focus／highlight variant 下的 `outline-*` class 即算有作法。允許清單共 8 筆、7 檔，各附理由；`FileUpload` 的 drop zone 歸 a11y-semantics，列在清單內。設計上兩個選項擇一：選了「讓狀態外框也算有外框」，而不是只靠移除 `outline-none`。
5. **DataTable 未啟用的篩選鈕**（`opacity-50`）：加上 `focus-visible:opacity-100`。理由與 D17（Toast 關閉鈕）相同，半透明會讓外框也只剩一半，AC-02 不成立。
6. **ImageUpload**：遮罩採 `has-[:focus-visible]:opacity-100 has-[:focus-visible]:transition-none`（Design 3.1 給的兩個選項之一；只對鍵盤 focus 反應、立即出現，滑鼠 hover 仍保留淡入）。多圖模式的移除鈕沒有遮罩，外框外側直接是圖片，所以加了 `focus-visible:shadow-[0_0_0_4px_rgb(0_0_0/0.5)]` 的暗色光暈，滿足 AC-07「外框外側 ≥ 50% 黑」。forced-colors 下光暈消失，outline 仍在。
7. **Table 捲動外層**：`focusRingTight` 放進 `scrollClass`，兩條路徑（`ScrollFade` 與一般 div）都會帶到。
8. **0.25.0 凍結快照** `src/theme/__fixtures__/create-theme-0.25.0.ts`：比照 0.23.1 fixture 的作法，是一份實作的凍結複本（內嵌 violet 0.25.0 token 與 contrast 函式），由一次性腳本從當下原始碼產生，不是資料快照，所以 property 測試能對任意輸入比對（AC-15）。0.23.1 fixture 保留，用於 AC-16「只有 `primary-hover-mix`、`ring`、`input`、`link` 不同」的比對。CLI 測試改比對 0.25.0 快照。
9. **interaction-baseline**：沒有重產 fixture。`selected` 場景裡畫到 `input` 色的 8 個場景（segmented-control、view-toggle、checkbox、radio、switch、checkbox-card、pagination、data-table）列為白名單：fixture 的每一列把 0.24 `input` 的 8-bit 色換成現值後，必須逐字相同；同時斷言替換確實改到東西。`text-link` 在預設主題等於 primary，該 fixture 不受影響。
10. **Storybook**：新增 `Foundation/Control Borders`（`src/stories/primitives/ControlBorders.stories.tsx`），每個 preset × mode 一個 story，左欄以 `--color-input` 覆寫畫 0.24.0 值，右欄畫現值。Q2 的截圖由它產生。
11. **既有測試依裁決改寫（不是為了讓它變綠）**：`focus.style` 的「createTheme 的 ring 等於 primary」（互動訊號 D5，由 AC-13 取代）；`focus-composite` 的「Tree 列／排序鈕保留瀏覽器外框」翻轉為元件庫外框；`link-selected` 的 `BELOW_AA` 清單（三個 preset 釘在 4.5 以下）翻轉為十個主題都 ≥ 4.5；`presets.test`、`violet-theme.style`、`default-sync` 的 v0.23.1 凍結改為「`input`、`link` 除外」；`focus-source` 的例外表 9 → 3。

## 與上游的偏離、發現與需要回寫的層

| #   | 內容                                                                                                                                                                                | 處理                                                                                                                                                               | 需要回寫的層                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| 1   | S0 spike 推翻 D7                                                                                                                                                                    | rev 2 已回寫（Proposal D7、坑 7、AC-18、附錄 A 第 12 列；Design 2.1、3.1、3.5、第 6 節；Plan S4）                                                                  | 已完成                                                                                      |
| 2   | **Tree 的展開鈕從來不在 Tab 順序裡**（`tabIndex={-1}`，自 `87eff7a` 起），所以 Proposal 坑 4、附錄 A 第 45 列與 AC-07 後半（「Tree 選取列裡的展開鈕被鍵盤聚焦」）描述的情境不會發生 | 仍照 D4(b) 套上 `focusRingOnAccent`／`focusRing`（零成本，日後改 Tab 順序時已備妥）。掃描器因 `tabIndex={-1}` 不檢查它。AC-07 後半在現行鍵盤模型下無法以真鍵盤觸發 | 已回寫 rev 3（`3064248`）：使用者裁決規格加註、不改程式，AC-07 後半改為「若可聚焦則需符合」 |
| 3   | 附錄 A 第 32 列（多圖移除鈕）沒有遮罩                                                                                                                                               | 改用暗色光暈滿足 AC-07（實作決策 6）                                                                                                                               | 無（在 AC 範圍內）                                                                          |
| 4   | Proposal 2.4 的 `createTheme()` 數字                                                                                                                                                | 窮舉結果一致（2872、4434）                                                                                                                                         | 無                                                                                          |

## 延期與未做

- **驗收測試**（AC-01 到 AC-06 的 catalog Tab 走訪與逐列量測、十個主題矩陣、AC-14 的 `create-theme-focus.style.test.tsx`、AC-17 到 AC-20 的完整矩陣、AC-25、AC-28 的全部元素、AC-11／AC-24／AC-32 的 8192 窮舉、突變檢查）屬獨立驗證者。實作者只放了基本回歸測試：`src/theme/contrast.test.ts`、`create-theme.test.ts` 的 ring／link 抽樣與 0.25.0 快照 property、`presets.test.ts` 的 input／link 對比、`apply-theme.test.ts` 的 `--link` 移除、`focus-source.test.ts` 的掃描規則，以及 `src/theme/contrast-focus.style.test.tsx`（每類幾何抽樣、Toast／ImageUpload 可見性、三種選單外框、link 色、控制項邊線）。
- **AC-43 視覺證據**（`04-verify/evidence/`，基準與候選版 × 7 主題 × 2 模式的完整畫面）屬閘門 B。本 change 只產生 Q2 用的控制項邊線對照圖（`03-build-evidence/`）。
- **AC-03 的截圖四邊中點**：只在 S0 spike 以純 HTML 驗過 `<tr>` 與捲動容器（Chromium、WebKit），元件層的四邊取樣屬 Verify。
- **WebKit**：repo 的 vitest browser 只有 Chromium；S0 spike 以快取的 `webkit-2359` 跑過，正式驗證屬 Verify。

## #11 截圖（Q2）

`03-build-evidence/control-borders-<preset>-<mode>.png`，五個 preset × light／dark 共 10 張，每張左欄是 0.24.0 的 `input`、右欄是 0.25.0（Design 3.4 的值）。畫面包含空白 `Input`、`Checkbox`、`Radio`、關閉的 `Switch`、`outline` 按鈕、`SegmentedControl`，分別放在 `background` 與 `card` 上。重拍方式：`pnpm build-storybook -o <dir>` 後執行 `node changes/2026-12-07-contrast-focus/03-build-evidence/shoot-control-borders.mjs <dir>`。若 Q2 改值，只需改 `presets.ts`、`index.css`、`violet.css` 的 `input`（限 ≥ 3:1）、`default-sync.test.ts` 的 SOOT 表、interaction-baseline 白名單（自動跟 `themePresets.default`），並重產 0.25.0 快照（快照內嵌 violet 的 `input`）。

## 收尾檢查（`b1e94ad`）

| 指令                                                                 | 結果                                                                                                                                                                 |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過（0 warning）                                                                                                                                                    |
| `pnpm typecheck`                                                     | 通過                                                                                                                                                                 |
| `pnpm test`（`unit`，含 `dist/`）                                    | 通過：106 檔、1626 測試                                                                                                                                              |
| `pnpm vitest run --project style-browser --project keyboard-browser` | 通過：24 檔、628 測試（含 hover-signals 的常駐測試，AC-38）                                                                                                          |
| `pnpm format:check`                                                  | 通過                                                                                                                                                                 |
| `pnpm build`                                                         | 通過；`api-report.txt` 只多 `link?: string \| undefined` 一行；`llms-full.txt` 由生成流程重產（ThemeTokens 與 DESIGN.md）；`llms.txt`、`bundle-isolation.txt` 無差異 |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 979 B、`tokens.js` 1.29 kB、`theme.js` 4.17 kB（+0.46 kB，上限 10 kB）                                                                    |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,843、lazy-route 11,573、full 68,126（+616）、motion 13,488                                                                                      |
| `pnpm verify-changesets`                                             | Passed 6、Warned 3、Failed 0（與 baseline 相同的三個警告）                                                                                                           |
| `check-changes changes/`                                             | 10 個 lifecycle change，錯誤 0                                                                                                                                       |
| 突變抽查                                                             | `ensureContrast()` 不調整（直接回傳輸入）時 10 個測試失敗；`>=` 改 `>` 屬等價突變（恰好等於門檻的情況不存在），未被抓到                                              |

## 收斂比對（AC ↔ diff）

「已實作」= 產品碼與文件已涵蓋該 AC 的行為；驗收測試仍由 Verify 撰寫。

| AC    | 狀態                          | 依據（diff）                                                                                                                                                                               |
| ----- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | 已實作                        | 附錄 A 50 列全部套用 focus.ts 常數（S2 `7bf4a4e`、S3 `fd7d6b6`）；回歸：`contrast-focus.style` 抽樣                                                                                        |
| AC-02 | 已實作                        | 幾何依附錄 A；preset `ring` 對比見 S0 重量測；Toast／篩選鈕不透明化；量測屬 Verify                                                                                                         |
| AC-03 | 已實作（四邊截圖屬 Verify）   | `focusRingInset`／`focusRingTight`／`focusRing`；固定欄已知限制（rev 2）                                                                                                                   |
| AC-04 | 已實作（Tab 走訪屬 Verify）   | 掃描 PENDING 清空；`focus-composite` 翻轉                                                                                                                                                  |
| AC-05 | 已實作                        | 全部是 `focus-visible:`；回歸：月曆鈕點擊不出框                                                                                                                                            |
| AC-06 | 已實作                        | outline（非 box-shadow），forced-colors 保留                                                                                                                                               |
| AC-07 | 已實作（依 rev 3）            | ImageUpload 三鈕白框、遮罩 `bg-black/50`、多圖光暈：已實作。Tree 展開鈕：rev 3 條文為「若可聚焦則需符合」；現況 `tabIndex={-1}`，選取列已套 `focusRingOnAccent`、未選取列 `focusRing` 備妥 |
| AC-08 | 已實作                        | `has-[:focus-visible]:opacity-100`；回歸測試                                                                                                                                               |
| AC-09 | 已實作                        | Toast、AnimatedToast 的 `focus-visible:opacity-100`；回歸測試（Toast）                                                                                                                     |
| AC-10 | 已實作                        | `scanFocusableElements()`＋允許清單 8 筆（附理由）＋單元測試                                                                                                                               |
| AC-11 | 已實作                        | `ringFor()`；抽樣測試；窮舉 2872                                                                                                                                                           |
| AC-12 | 已實作                        | `ensureContrast()` 原樣回傳／最小步；單元測試                                                                                                                                              |
| AC-13 | 已實作                        | 測試：`#2563eb`／`#4263EB`／`#635bff` ring＝primary、`#10b981` light `160 84% 34%`                                                                                                         |
| AC-14 | 已實作（瀏覽器驗收屬 Verify） | `focus.style` 的 createTheme property 仍確認外框色＝主題 ring                                                                                                                              |
| AC-15 | 已實作                        | `create-theme-0.25.0.ts`＋property 測試（含 `themeFileToCSS`）＋CLI                                                                                                                        |
| AC-16 | 已實作                        | property 測試對 0.23.1 只差四個 key（另含 #17 的 `primary-hover-mix`）                                                                                                                     |
| AC-17 | 已實作                        | `menuItemRing`；回歸測試（方向鍵、destructive）                                                                                                                                            |
| AC-18 | 已實作（rev 2 條文）          | `data-[highlighted]:`；回歸測試（指標移入也出框、其他項無框）                                                                                                                              |
| AC-19 | 已實作                        | `isHighlighted && activeItemRing`；回歸測試                                                                                                                                                |
| AC-20 | 已實作                        | `selectedItemRing`；回歸測試                                                                                                                                                               |
| AC-21 | 已實作                        | `NO_OUTLINE_BY_DESIGN` 總數 3                                                                                                                                                              |
| AC-22 | 已實作                        | 鍵盤邏輯未改；既有 `*.keyboard.test.tsx` 全綠                                                                                                                                              |
| AC-23 | 已實作                        | 五個 preset 的 `input`；`presets.test` 對比測試                                                                                                                                            |
| AC-24 | 已實作                        | 隨 violet；快照 property                                                                                                                                                                   |
| AC-25 | 已實作（矩陣屬 Verify）       | 回歸：預設主題兩模式 Input／Checkbox／Switch 畫出 `--input`                                                                                                                                |
| AC-26 | 已實作                        | `default-sync`、`violet-sync` 全綠                                                                                                                                                         |
| AC-27 | 已實作                        | `presets.test` link 對比（十個主題）                                                                                                                                                       |
| AC-28 | 已實作                        | 10 處改 `text-link`；`link-selected` 翻轉；回歸                                                                                                                                            |
| AC-29 | 已實作                        | `presets.test` 精確清單                                                                                                                                                                    |
| AC-30 | 已實作                        | `primary`／`primary-foreground` 未動（presets 凍結測試）；interaction-baseline hover 列全綠                                                                                                |
| AC-31 | 已實作                        | 圖示、標記、`border-primary` 未改                                                                                                                                                          |
| AC-32 | 已實作                        | `withLink()`；抽樣測試；窮舉 4434                                                                                                                                                          |
| AC-33 | 已實作                        | `OPTIONAL_TOKENS` 移除；jsdom 測試；`themeToCSS` 只寫有的 key                                                                                                                              |
| AC-34 | 已實作                        | `--color-link` 退回；`default-sync` 斷言無 `--link`；瀏覽器回歸（只覆寫 `--primary`）                                                                                                      |
| AC-35 | 已實作                        | 附錄 B 元素未改；`focus*.style` 既有測試全綠                                                                                                                                               |
| AC-36 | 已實作                        | preset 凍結測試（除 `input`、`link`）；`@container`／`@property` 未動                                                                                                                      |
| AC-37 | 已實作                        | 選單底色 class 未改                                                                                                                                                                        |
| AC-38 | 已實作                        | hover-signals 常駐測試全綠                                                                                                                                                                 |
| AC-39 | 已實作                        | `DESIGN.md`（Core 表、Contrast、Focus 三幾何／選單／兩例外色／三例外、Links、Theming）                                                                                                     |
| AC-40 | 已實作                        | `MIGRATION.md` 「對比與 focus」(a)–(f)                                                                                                                                                     |
| AC-41 | 已實作                        | `api-report.txt`、`llms-full.txt`、`tailwind-preset.ts` `colors.link`                                                                                                                      |
| AC-42 | 已實作                        | `.changeset/contrast-focus.md` minor                                                                                                                                                       |
| AC-43 | 未實作（屬閘門 B）            | 只有 Q2 對照圖；完整證據由 Verify 產生                                                                                                                                                     |
| AC-44 | 已實作                        | 收尾檢查全綠；`theme.js` 4.17 kB                                                                                                                                                           |

未實作：AC-43（閘門 B 證據，交 Verify）。部分：無（AC-07 後半依 rev 3 已收斂）。

## 給 Verify 的提示與風險

- **Q2 已定案**（Wilson，2026-12-07）：採用 S5 的 `input` 值，不改值。
- 已 rebase 到 hover-signals rev 3（見下一節）。hover-signals 若再修正需要再 rebase：衝突點可能在 `create-theme.ts`、`create-theme.test.ts`、`cli/theme.test.ts`、`apply-theme.ts`、`MIGRATION.md`；**rebase 後要確認 0.25.0 快照**（`create-theme-0.25.0.ts` 內嵌 hover-signals 的 `primaryHoverMix()`；比對方法見下一節）。
- AC-07 後半（rev 3）：Tree 展開鈕不可聚焦，以 class 層級確認 `focusRingOnAccent`／`focusRing` 備妥即可，不得為了驗收改 Tab 順序。
- 選單的高亮外框：滑鼠移過 `DropdownMenu`、`Combobox`、`CommandPalette` 的項目也會出框（rev 2 裁決）。
- `DropdownMenuContent`、`Combobox` 浮層取得 focus 時沒有 `outline-none`，維持 0.24 的行為（Radix 內容容器，不在附錄 A）。Tab 走訪（AC-04）若在這兩個容器上量到瀏覽器外框，要回報。
- 已知限制：固定欄蓋住列外框的一邊；Table 捲動外層只有在 consumer 傳 `tabIndex` 時才會聚焦。
- `full` bundle +616 B gzip、`theme.js` +0.46 kB brotli。

## rebase 到 hover-signals rev 3（2026-12-07）

hover-signals 經 verify round-01 FIX 修正（規格 rev 3），HEAD 由 `2425b90` 變為 `2a75735`（`54d8cca` 規格 rev 3、`30fbbe9`、`94c5e87` S6：`src/styles/index.css` 新增 `:root` 的 `--color-primary-hover-mix` 並改讀它、`primary-hover*.test`、DESIGN／ThemeSystem／MIGRATION／changeset／llms-full；`397a6f5` S7：HoverSignals story 與測試；`2a75735` 紀錄）。本分支以 `git rebase feat/hover-signals` 把 11 個 commit 疊上去，未動 `feat/hover-signals`。

### commit 對照

| 舊        | 新        | 內容                    |
| --------- | --------- | ----------------------- |
| `51dabf3` | `cdf1f38` | S0                      |
| `5ddd8db` | `fcc554e` | 規格 rev 2              |
| `03453be` | `fd1e298` | S1                      |
| `b20aa0a` | `7bf4a4e` | S2                      |
| `2cf16de` | `fd7d6b6` | S3                      |
| `bf3611d` | `ef8630a` | S4                      |
| `a20384e` | `5848c12` | S5                      |
| `c43402e` | `afff939` | S5 story／Q2 截圖       |
| `d4d4a83` | `7a1f9fd` | S6                      |
| `222855e` | `b1e94ad` | S7                      |
| `13955d0` | `30a844f` | build 紀錄              |
| —         | `3064248` | 規格 rev 3（rebase 後） |

### 衝突與處理

- **沒有文字衝突**：兩邊重疊的檔（`DESIGN.md`、`MIGRATION.md`、`ThemeSystem.mdx`、`src/styles/index.css`、`src/theme/contrast.ts`、`llms-full.txt`）改的是不同段落，git 自動合併成功。rebase 不重跑中間 commit 的 hook（未用 `--no-verify`）；rebase 後與本節之後的 commit 都跑了 hook。
- **語意檢查**（逐段讀合併結果）：`index.css` 的 `--color-link`（`@theme`）與 A 的 `--color-primary-hover-mix`（獨立 `:root` 區塊）互不相干，B 的 `--input` 改值仍在 `:root`／`.dark`；`contrast.ts` A 只改 `hoverLuminance()` 的 JSDoc，B 的 `WCAG_NON_TEXT`／`ensureContrast()` 在後面；DESIGN／ThemeSystem／MIGRATION 的 A 新段落（`--color-primary-hover-mix`、子樹方向）與 B 的段落（`link`、`input`、`ring`、三種幾何）並存，沒有互相矛盾的敘述。
- **產物**：rebase 後 `pnpm build` 重產 `llms-full.txt`、`llms.txt`、`api-report.txt` 等，與 commit 內容**無差異**，不需要 `chore: regenerate`。

### 重產項目

- **`create-theme-0.25.0.ts` 凍結快照：確認後不需改動。** A 的 S6 只動 CSS 與 `hoverLuminance()` 的註解，`createTheme()` 的輸出不變（`94c5e87` 訊息亦載明 `createTheme()`／`themeToCSS()` 輸出與 api-report 不變）。比對方式（session scratch 的一次性腳本）：(1) 快照內每個 `function`／`const` 與 `contrast.ts`、`create-theme.ts`、`apply-theme.ts` 的現行原始碼逐字相同（`themeFileToCSSSnapshot` 與 `theme-file.ts` 的 `themeFileToCSS` 函式本體相同，只有檔頭說明過的型別內嵌）；(2) 內嵌的 violet token 與現行 `violetTheme` 深度相等；(3) 4096 個三位 hex ×｛只給 `primary`、另帶 `accent`／`radius`／`name`｝共 8192 組輸入，`createTheme()` 與 `themeFileToCSS()` 和快照逐字相同（差異 0）。
- **B 的測試與 fixture**：A 的 S6 新增的測試（`primary-hover*.test`、`HoverSignals.style.test`）在 B 的變更上全綠，B 的測試不需因 A 的 S6 調整。

### rebase 後收尾檢查（`3064248` 之上，本檔更新前）

| 指令                                    | 結果                                                                                           |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm lint`                             | 通過（0 warning）                                                                              |
| `pnpm typecheck`                        | 通過                                                                                           |
| `pnpm test`（`unit`）                   | 通過：106 檔、1627 測試                                                                        |
| `vitest run --project style-browser`    | 通過：18 檔、575 測試（含 hover-signals rev 3 的 `primary-hover.style`、`HoverSignals.style`） |
| `vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                                                            |
| `pnpm build`                            | 通過；產物無未提交差異                                                                         |
| `pnpm format:check`                     | 通過                                                                                           |
| `pnpm verify-changesets`（build 後）    | Passed 6、Warned 3、Failed 0（與 baseline 相同的三個警告）                                     |
| `pnpm verify:treeshake`                 | PASS：button-only 10,843、lazy-route 11,573、full 68,126、motion 13,488（與 rebase 前相同）    |
| `pnpm size`                             | 通過：`tailwind-preset.js` 979 B、`tokens.js` 1.29 kB、`theme.js` 4.17 kB                      |
| `check-changes changes/`                | 10 個 lifecycle change，錯誤 0；本檔 `based_on_*` 更新為 3 後無 stale WARN                     |

## verify round-01 FIX 修正（S8，2026-12-07）

依 `04-verify/round-01-fix.md` FIX-1 與 Gate A rev 4（使用者選「兩個模式都輸出 `link`」）。分支同上（`feat/contrast-focus`，獨立 worktree，未 push、未 rebase；`feat/hover-signals` 未動）。

| Commit    | 內容                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------- |
| `5866fb2` | 規格 rev 4：Proposal（坑 13、2.4、2.6、D10／D14／D15／D16、3.3、AC-29／32／33、AC-45）、Design、Plan S8 |
| `7189c65` | 修正切片：產品碼、快照、測試、文件、`llms-full.txt`                                                     |

### baseline（`944cb07`，修正前）

`pnpm build`、`pnpm lint`、`pnpm typecheck` 通過；`pnpm test` 106 檔、1627 測試全綠（與 round-01 紀錄相同）。驗證者的 `r01-fix1-link-leak.test.ts` 以 `r01-run.sh` 重現 4 敗（orchestrator 已確認）。

### 修正內容

- `src/theme/create-theme.ts`：原 `withLink(tokens, direction)` 拆成 `linkFor(tokens, direction)`（算該模式的 link 色，＝ `ensureContrast(primary, [background, card, muted], 4.5, …)`）與 `withLink(tokens, link | undefined)`（移除繼承自 `violetTheme` 的 `link`，有值時插在 `ring` 之後）。`createTheme()` 先組 `lightBase`／`darkBase`，兩模式各算 link 色；任一模式不等於 `primary` 時兩模式都插入（達標的模式值即其 `primary` 字串），否則都不插入。註解比照 #17 `primary-hover-mix` 的寫法。
- `src/theme/presets.ts`：`violetTheme.light.link = '250 100% 65%'`、`oceanTheme.dark.link = '210 100% 60%'`、`forestTheme.dark.link = '152 60% 48%'`（各等於該模式 `primary`，放在 `ring` 之後）；`ThemeTokens.link` JSDoc 改寫（兩模式成對、自組 token 以 `themeToCSS()` 輸出時兩模式都要設）。
- `src/styles/themes/violet.css`：`:root` 加 `--link: 250 100% 65%;`（`violet-sync.test.ts` 要求與 `violetTheme` 逐 key 一致）。
- **未改** `src/theme/apply-theme.ts`、`src/theme/theme-file.ts`、`cli/`：`themeToCSS()` 只寫有的 key，洩漏由 token 成對避免。`api-report.txt` 經 `pnpm build` 無差異（只有 JSDoc 改）。
- 0.25.0 凍結快照 `src/theme/__fixtures__/create-theme-0.25.0.ts` 重產：以一次性腳本把 `create-theme.ts` 的 `linkFor`／`withLink` 與 `createTheme` 本體逐字搬入（函式名加 `Snapshot` 後綴），violet 字面量加 light `link`，檔頭加一句 rev 4 重產說明。確認方式（一次性測試，已刪）：字面量與現行 `violetTheme` 深度相等且 key 順序相同；4096 個三位 hex ×｛只給 `primary`、另帶 `accent`／`radius`／`name`｝共 8192 組，`createTheme()` 與 `themeFileToCSS()` 和快照逐字相同（差異 0）。
- `cli/theme.test.ts`（以快照為 fixture）：「`link` 只在 dark」的斷言改為 light 也有 `--link`、值等於 light `--primary`；新增「`.dark` 在 `:root` 有 `--link` 時也宣告」一例（`#10b981`：light `160 84% 27%`、dark `160 84% 47%`）。
- 文件：`DESIGN.md`（Core 的 `text-link` 段、Contrast 的 `createTheme()` 段、violet.css 段）、`MIGRATION.md`（c、d、e 列與「自建 `ThemeTokens`」）、`README.md`（Theming）、`src/stories/docs/ThemeSystem.mdx`、`.changeset/contrast-focus.md`；`llms-full.txt` 由 `pnpm build` 重產。

### 永久回歸測試（先證明在 `944cb07` 下失敗）

| 測試                                                                                                                                                                           | `944cb07`（修正前）                                                                                                                                                                                | `7189c65`（修正後） |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `src/theme/link-css-delivery.test.ts`（新，unit）：`themeFileToCSS()` 4096 窮舉＋五個 preset 的 `themeToCSS()`，比對 `applyTheme()`／`applyDarkTheme()` 寫在元素上的值與 4.5:1 | 4 敗／7：`#10b981` dark `expected '160 84% 27%' to be '160 84% 47%'`；4096 窮舉 `count: 2449`；ocean dark `'210 100% 43%'` 應為 `'210 100% 60%'`；forest dark `'152 60% 31%'` 應為 `'152 60% 48%'` | 7／7 通過           |
| `src/theme/contrast-focus.style.test.tsx` 「a theme delivered as CSS, in dark mode」（style-browser，真實畫色）：注入產物、`<html class="dark">`、量 `Button variant="link"`   | 3 敗／3：channel distance 94（`#10b981`）、51（ocean）、70（forest），門檻 ≤ 1                                                                                                                     | 3／3 通過           |

`r01-fix1-link-leak.test.ts`（驗證者）在 `7189c65` 上 4／4 通過。驗證者 round-01 的 `r01-theme.test.ts` 有 5 個以 rev 1–3 條文寫的斷言在 rev 4 下預期失敗（AC-32「`link` 只在未達標時存在」、AC-29「只在三處」、AC-26 的 violet.css `:root` 無 `--link`、`applyDarkTheme(violet)` 後 `applyDarkTheme(ocean)` 移除 `--link`、`themeToCSS` 只在有的模式寫 `--link`），由 round-02 依 rev 4 改寫。

定向突變抽查：移除 `oceanTheme.dark.link` → `link-css-delivery`（themeToCSS(ocean)）與 `presets.test`（成對）失敗；`createTheme()` 回到「只在需要的模式」即 `944cb07` 的行為，上表 7 敗。

### 數字（rev 4 後）

4096 個三位 hex：4095 個至少一個模式需要 `link`（只有 light 2449、只有 dark 1307、兩者 339），兩模式成對後 8190 個模式帶 `link` key，其中值不等於 `primary` 的仍是 4434 個（與 rev 3 相同，`create-theme.test.ts` 鎖定成對與 4095）。

### 實作層決策

- `withLink()` 改為接收已算好的 link 色而非 direction：讓「兩模式都算完再決定」的流程寫在 `createTheme()` 裡，與 #17 的 `primaryHoverMix` 判斷同一層，閱讀順序一致。
- 不另寫 dedupe：達標模式的 `link` 字串直接用 `ensureContrast()` 原樣回傳的 `primary`（Design 3.2 規定原字串回傳），所以「等於該模式 `primary`」是逐字相等。
- violet.css 的 `:root` 也寫 `--link`：violet.css 單獨使用時本來不會洩漏（只有 `.dark` 有），但 `violet-sync.test.ts` 鎖定 stylesheet 與 `violetTheme` 逐 key 相同，preset 補齊後 stylesheet 跟著補齊，避免兩個載體不一致。

### 收尾檢查（`7189c65` 之上）

| 指令                                    | 結果                                                                                           |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm lint`                             | 通過（0 warning）                                                                              |
| `pnpm typecheck`                        | 通過                                                                                           |
| `pnpm test`（`unit`，含 `dist/`）       | 通過：107 檔、1638 測試（+1 檔 +11）                                                           |
| `vitest run --project style-browser`    | 通過：18 檔、578 測試（+3）                                                                    |
| `vitest run --project keyboard-browser` | 通過：7 檔、74 測試                                                                            |
| `pnpm build`                            | 通過；產物無未提交差異（`llms-full.txt` 已隨 `7189c65` 提交，`api-report.txt` 無變化）         |
| `pnpm format:check`                     | 通過                                                                                           |
| `pnpm verify-changesets`（build 後）    | Passed 6、Warned 3、Failed 0（與 baseline 相同的三個警告）                                     |
| `pnpm verify:treeshake`                 | PASS：button-only 10,843、lazy-route 11,573、full 68,207（+81）、motion 13,488                 |
| `pnpm size`                             | 通過：`tailwind-preset.js` 979 B、`tokens.js` 1.29 kB、`theme.js` 4.24 kB（+0.07 kB，≤ 10 kB） |
| `check-changes changes/`                | 10 個 lifecycle change，錯誤 0；本 change 無 WARN                                              |

### 收斂比對（rev 4 受影響的 AC）

其餘 AC 的對照不變（見「收斂比對（AC ↔ diff）」）；下表只列 rev 4 改寫、新增或可能受影響者。

| AC    | 狀態   | 依據（diff）                                                                                                                           |
| ----- | ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| AC-15 | 已實作 | 快照重產後 property 500 次＋consumer 三例；CLI 對快照逐字                                                                              |
| AC-16 | 已實作 | `link` 屬「0.25.0 改變的 key」，對 0.23.1 的比對不變、全綠                                                                             |
| AC-27 | 已實作 | preset 的 `link ?? primary` 值未變（另一模式的 `link` 等於原本的退回值）                                                               |
| AC-28 | 已實作 | 元件未改；style-browser 全綠                                                                                                           |
| AC-29 | 已實作 | 三個 preset 另一模式 `link = primary`；`presets.test`「不等於 `primary` 恰三處」＋「兩模式成對」                                       |
| AC-32 | 已實作 | `linkFor()`＋成對插入；`create-theme.test` 4096 窮舉成對（4095 帶 `link`）、抽樣最小步與 `ring` 之後                                   |
| AC-33 | 已實作 | `applyTokens()` 未改（仍移除缺席的 `--link`）；`apply-theme.test` 改用 default／neutral 驗移除、ocean dark 驗寫入；`themeToCSS` 逐模式 |
| AC-34 | 已實作 | `index.css` 未改，`:root`／`.dark` 無 `--link`；`default-sync` 與瀏覽器回歸全綠                                                        |
| AC-36 | 已實作 | preset 除 `input`、`link` 外未動；`violet.css` 只多 `:root` 的 `--link`（AC-36 已排除 `--link`）                                       |
| AC-40 | 已實作 | `MIGRATION.md` (c)(d)(e) 與自建 `ThemeTokens` 改寫為成對                                                                               |
| AC-41 | 已實作 | `pnpm build` 重產 `llms-full.txt`；`api-report.txt` 無變化                                                                             |
| AC-42 | 已實作 | changeset 的 Link text、`createTheme()`、`violet.css` 三條改寫                                                                         |
| AC-45 | 已實作 | 成對輸出；`link-css-delivery.test.ts`（4096 窮舉、五個 preset）、`cli/theme.test.ts`（`theme apply` 產物）、style-browser 真實畫色     |

未實作：AC-43（閘門 B 證據，交 Verify；FIX-1 段需重錄候選版）。部分：無。

### 下一步

- 狀態 `built`，交 verify round-02。round-02 需依 rev 4 改寫 round-01 中以舊條文寫的 5 個斷言（見上），並重錄 AC-43 的 FIX-1 候選截圖。
- hover-signals 若再變動，由 orchestrator rebase；衝突點在 `create-theme.ts`（`#17` 段落緊接本次的 `#16` 段落）、`create-theme-0.25.0.ts`、`cli/theme.test.ts`、`MIGRATION.md`；rebase 後依「重產項目」一節的方法重確認快照。

## rebase 到 hover-signals rev 5（orchestrator，2026-12-07）

`feat/contrast-focus` 由 orchestrator 再次 rebase 到 `feat/hover-signals` 的 `f48db27`（hover-signals rev 5：`applyTheme(theme, el)` 在非 `<html>` 元素寫入三個 `--color-primary*`）。

- 衝突：只有 `src/theme/apply-theme.test.ts`，兩邊在同一位置各新增一個 `describe`（hover-signals 的「element other than `<html>`」與本 change 的「optional link」），兩段都保留。
- 本文件與 README 中的舊 hash 對照（舊 → 新）：S1 `fd1e298` → `2dc2692`、S2 `7bf4a4e` → `ddde1ea`、S3 `fd7d6b6` → `8e761fa`、S4 `ef8630a` → `613265c`、S5 `5848c12` → `97e7e49`、S6 `7a1f9fd` → `2223530`、S8 `7189c65` → `e5519cc`。README `implementation_commits` 已換成新 hash；本文件前面各節保留當時的 hash。
- rebase 後檢查（`0a2d119`）：lint、typecheck、build（產物無差異）、`pnpm test` 107 檔 1644、style-browser 18 檔 645、keyboard-browser 7 檔 74、format:check、verify-changesets（Failed 0、警告 3 與先前相同）、`verify:treeshake` PASS、`check-changes` 錯誤 0，全部通過。0.25.0 快照不受 hover-signals rev 5 影響（`createTheme()`／`themeFileToCSS()` 輸出未變，CLI 與快照測試全綠）。
