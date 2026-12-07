# 02 Plan：無障礙語意三修

revision: 2
based_on_design_revision: 2

rev 2（2026-12-07）：依 Design rev 2 更新 S2 的 Story 項（`label-title-only` 誤判在 story 上關閉、名稱常駐測試）。

所有路徑相對於 repo 根目錄。不引用行號；以 symbol 定位。

## Baseline（實作者開工前記錄於 `03-build.md`）

在 `feat/a11y-0.25`（自 `1b6b106`）跑一次並記錄：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser`、`pnpm vitest run --project style-browser`、`pnpm vitest run --project storybook`、`pnpm build`。計時型測試若列為既有失敗，依 change-lifecycle 附原驗收數值。另在 `1b6b106` 擷取表 T 各元件錯誤／非錯誤狀態的 `className` 基準（AC-35 用）。

## 切片

### S1 — #12 AdminLayout classic `renderLink` 單一連結

- **檔案與 symbol**
  - `src/components/sidebar/sidebar-item-parts.tsx`（新，內部；`sidebar/index.ts` 不匯出）：`sidebarItemClassName`、`SidebarItemContent`。
  - `src/components/sidebar/Sidebar.tsx`：`SidebarItem` 改用上述兩者；收合時文字 `sr-only`。
  - `src/components/admin-layout/AdminLayout.tsx`：classic 分支的項目分派；新增內部 `SidebarRenderedLink`、`withAriaCurrent`；rail 分支的 `renderLink(...)` 包 `withAriaCurrent`。
  - 測試：`AdminLayout.test.tsx`（AC-01 property、AC-02、AC-03、AC-05、AC-08 到 AC-11）、`Sidebar.test.tsx`（AC-06）、新 `AdminLayout.keyboard.test.tsx`（AC-07）、`src/theme/current-marker.style.test.tsx`（AC-04 標記）、`src/theme/focus-composite.style.test.tsx`（AC-04 外框）。
  - Story：`src/stories/layout/AdminLayout.stories.tsx` 的 `CustomRenderLink` 保持可用（確認傳 `className`），不加新 story。
  - 文件：`DESIGN.md`「You are here」的 `aria-current` 一點（AC-60）。
- **相依**：無。
- **完成定義**：AC-01 到 AC-12、AC-60 的測試全綠；AC-12 的既有斷言若因 `sr-only` 文字受影響，在 `03-build.md` 列出並說明。
- **Rollout／rollback**：隨 0.25.0；revert 本 slice commit。
- **可並行**：可與 S2、S5 並行。

### S2 — #14 helper ＋ 會轉送 HTML 屬性的元件

- **檔案與 symbol**
  - `src/utils/field-a11y.ts`（新，內部）：`mergeDescribedBy`、`invalidAttr`。
  - `src/components/input/Input.tsx`（`Input`；`PasswordInput` 經由它）、`textarea/Textarea.tsx`、`select/Select.tsx`、`checkbox/Checkbox.tsx`、`checkbox/CheckboxCard.tsx`、`radio/Radio.tsx`（`Radio` 與 `RadioGroup`）、`toggle/Toggle.tsx`、`number-input/NumberInput.tsx`、`pin-input/PinInput.tsx`、`tag-input/TagInput.tsx`、`date-picker/DatePicker.tsx`、`sheet-select/SheetSelect.tsx`。
  - 測試：各元件 `*.test.tsx`（AC-20 到 AC-27、AC-35，表 T 參數化可放在新檔 `src/components/__tests__/field-error-a11y.test.tsx` 或 `src/theme/` 同類位置，由實作者決定，但須在 `unit` project 內）；`src/utils/field-a11y.test.ts`。
  - Story：補錯誤狀態 story（`PinInput`、`Toggle`、`SheetSelect` 若缺）。`Checkbox`／`Toggle` 錯誤 story 以 a11y parameters 只關 `label-title-only`（AC-36 rev 2 的誤判除外），旁附註解與證據路徑；`Checkbox`／`Radio`／`Toggle` 的 `*.test.tsx` 有名稱常駐測試。
- **相依**：無（helper 為本 slice 第一個 commit）。
- **完成定義**：AC-20 到 AC-27、AC-35、AC-36（本 slice 的元件）綠。
- **可並行**：可與 S1、S5 並行；S3、S4 依賴本 slice 的 helper。

### S3 — #14 沒有 rest props 或 rest 落在外層的複合元件

- **檔案與 symbol**：`combobox/Combobox.tsx`、`color-picker/ColorPicker.tsx`、`date-picker/DateRangePicker.tsx`（兩種 variant）、`file-upload/ImageUpload.tsx`（選圖按鈕的 `aria-invalid`／`aria-describedby`）。
- **測試**：各元件 `*.test.tsx`（AC-20 到 AC-23、AC-28、AC-29、AC-35）；Story：`Combobox`、`ColorPicker`、`DateRangePicker`（兩種）、`ImageUpload` 的錯誤 story（AC-36）。
- **相依**：S2 的 helper。`ImageUpload.tsx` 與 S5 同檔——S3 與 S5 對 `ImageUpload.tsx` 依序提交（先後不拘，後者 rebase）。
- **完成定義**：AC-28、AC-29 與本 slice 元件的 AC-20 到 AC-23、AC-35、AC-36 綠；D8 若 axe 報錯，依 Proposal D8 退回並回寫 Proposal revision。

### S4 — #14 `FormField`／`FormControl`／`FormMessage`

- **檔案與 symbol**：`src/components/form/Form.tsx`（`FormControl` 的 `cloneElement` 注入、`FormMessage` 的 id）。
- **測試**：`Form.test.tsx`（AC-30 到 AC-34）；`src/stories/form/Form.stories.tsx` 的 `WithErrors` 與驗證 story 跑 axe（AC-36）。
- **文件**：`DESIGN.md` API conventions 的「Error display on form controls」（AC-37）；`src/stories/docs/Accessibility.mdx` 的 CI 保證表加一列「錯誤欄位帶 `aria-invalid` 與錯誤訊息的 accessible description」（非 AC，建議）。
- **相依**：S2。
- **完成定義**：AC-30 到 AC-34、AC-37 綠。

### S5 — #19 上傳元件的 Tab 順序與 drop zone 外框

- **檔案與 symbol**
  - `src/utils/focus.ts`：末尾追加內部常數 `focusRingPeerFocus`（Design 3.3），附註說明為何用 `:focus`。
  - `src/components/file-upload/FileUpload.tsx`：`FileUpload` 的隱藏 input（`peer`、`tabIndex`、`aria-hidden`）與 drop zone（`focusRing`、`focusRingPeerFocus`、`tabIndex`、`aria-disabled`）；`FileUploadButton` 的隱藏 input。
  - `src/components/file-upload/ImageUpload.tsx`：`hiddenInput` 的 `tabIndex`、`aria-hidden`。
  - 測試：`FileUpload.test.tsx`（AC-41、AC-44、AC-45）、`ImageUpload.test.tsx`（AC-47 屬性）、新 `FileUpload.keyboard.test.tsx`（AC-40、AC-46、AC-47 停點）、`src/theme/focus-composite.style.test.tsx`（AC-42、AC-43）、`src/theme/focus-source.test.ts`（AC-48，不改例外表）。
  - 文件：`DESIGN.md` Focus 一節（AC-49）。
- **相依**：無；`ImageUpload.tsx` 與 S3 同檔（見 S3）。`focus.ts`、`FileUpload.tsx` 與 B 同檔（見下）。
- **完成定義**：AC-40 到 AC-49 綠。
- **可並行**：可與 S1、S2 並行。

### S6 — 文件、生成檔、changeset

- **檔案**：`.changeset/<name>.md`（minor，AC-63）、`MIGRATION.md`（0.25.0 一節加本 change 的一小段；修正 v0.24.0 一節「classic 不要設 `aria-current`」的說法，AC-60）、`llms.txt`／`llms-full.txt`（`pnpm build` 產生，AC-61）、`api-report.txt`（應不變，AC-62）。
- **相依**：S1 到 S5 完成。0.25.0 一節可能由並行 change 先建立，以 rebase 合併，不重複標題。
- **完成定義**：AC-60 到 AC-63 綠；全部 project、lint、typecheck、build 綠；`check-changes` 0 錯誤。

## 建議順序

```text
S1 ─┐
S2 ─┼─ S3 ─┐
    └─ S4 ─┼─ S6
S5 ────────┘   （S3 與 S5 在 ImageUpload.tsx 依序提交）
```

## 與並行 change 的重疊

| 檔案                                                                                             | 本 change 改的地方                                                                    | B（contrast-focus，#15）可能改的地方                                  | 處理                                                                                     |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `src/components/file-upload/FileUpload.tsx`                                                      | drop zone 的 focus 與 `tabIndex`／`aria-disabled`；兩個隱藏 input                     | 移除鈕的 focus（瀏覽器預設外框）；**原本可能也含 drop zone**          | **語意重疊**：依 D12，drop zone 歸本 change，需 orchestrator 通知 B 從清單移除 drop zone |
| `src/components/file-upload/ImageUpload.tsx`                                                     | 隱藏 input；選圖按鈕的 `aria-*`                                                       | 上傳／取代／移除按鈕的 focus 外框                                     | 同元素不同屬性，文字衝突需 rebase                                                        |
| `src/components/admin-layout/AdminLayout.tsx`                                                    | classic `renderLink` 分支、rail `renderLink` 的 `withAriaCurrent`                     | `SidebarBrand` 收合時的品牌展開鈕（沒有 focus 樣式）                  | 不同元素                                                                                 |
| `src/components/date-picker/DatePicker.tsx`、`DateRangePicker.tsx`                               | 輸入框／trigger 的 `aria-*`、錯誤訊息 id                                              | 換月鈕、「今天」文字鈕的 focus                                        | 不同元素                                                                                 |
| `src/components/combobox/Combobox.tsx`、`tag-input/TagInput.tsx`、`color-picker/ColorPicker.tsx` | trigger／input 的 `aria-*`                                                            | 若有元素在 B 的清單內                                                 | 不同元素；以 B 的清單為準確認                                                            |
| `src/utils/focus.ts`                                                                             | 末尾追加 `focusRingPeerFocus`                                                         | 可能新增或調整常數                                                    | 只追加、不改既有常數；rebase                                                             |
| `src/theme/focus-composite.style.test.tsx`、`src/theme/focus-source.test.ts`                     | 新增 drop zone、classic 連結案例；不改例外表                                          | 新增其 40 個元素的案例、可能改 `PENDING`                              | 各自新增案例；rebase                                                                     |
| `DESIGN.md`                                                                                      | 「You are here」的 `aria-current`、API conventions 的錯誤一點、Focus 一節的 drop zone | Focus 一節「Exceptions」的瀏覽器預設外框清單、「Your own components」 | Focus 一節同段落可能衝突；若 B 先合併，以 B 的版本為底                                   |
| `src/stories/docs/Accessibility.mdx`                                                             | （建議）CI 保證表一列                                                                 | Known limits 的「about forty elements」                               | 不同段落                                                                                 |
| `MIGRATION.md`、`.changeset/`                                                                    | 0.25.0 一節                                                                           | 0.25.0 一節                                                           | 同一節各加小段                                                                           |

A（hover-signals）與 D（legacy-preset-radius）預期不碰本 change 的檔案；若 A 改到 `Sidebar.tsx`／`AdminLayout.tsx` 的 hover class，S1 的 `sidebarItemClassName` 需以 rebase 吸收（class 內容以合併後為準，AC-03 比的是同一份來源）。

## Readiness check

**每條 AC 對應的 slice**

| AC                    | Slice                                   |
| --------------------- | --------------------------------------- |
| AC-01 到 AC-12        | S1                                      |
| AC-20 到 AC-27        | S2（AC-20 到 AC-23 另含 S3 的元件）     |
| AC-28、AC-29          | S3                                      |
| AC-30 到 AC-34、AC-37 | S4                                      |
| AC-35、AC-36          | S2、S3、S4（各自的元件）                |
| AC-40 到 AC-49        | S5                                      |
| AC-60                 | S1（`DESIGN.md`）、S6（`MIGRATION.md`） |
| AC-61 到 AC-63        | S6                                      |

每個 slice 的完成定義都引用了 AC ID（見各 slice）。

**Design 不變量的測試策略**：I-1（fast-check，S1）、I-2（class token 比對，S1）、I-3（`aria-current` 計數與 consumer 優先，S1）、I-4／I-5／I-6（fast-check 組合＋例舉，S2 到 S4）、I-7（雙實例，S2）、I-8（`className` 基準比對，S2 到 S4）、I-9（keyboard 與 style-browser，S5）、I-10（style-browser 量測＋ focus-source 掃描，S1、S5）。全部有對應測試（Design 第 8 節）。

**與 producer 規範的衝突檢查**

- 安全：無觸發（Proposal 第 5 節）。
- 公開 API：不新增匯出、不改型別，`api-report.txt` 不變（AC-62）；新增的兩個模組與一個 focus 常數為內部，不經 `src/index.ts` 或元件 `index.ts` 匯出。
- 設計契約（`DESIGN.md`）：`renderLink({ href, children, className, active })` 形狀不變；`error?: boolean` ＋ `errorMessage?: string` 慣例不變；focus 作法沿用 `src/utils/focus.ts`（outline、`:focus-visible`、不寫 `outline-none`）。新增的 `:focus`（非 `-visible`）peer 外框是唯一偏離，只用在只能被程式聚焦的隱藏 input，理由寫在 Design 3.3 與 `focus.ts` 註解。
- 元件庫邊界（shared memory `library-boundaries.md`）：不引入路由、權限或業務邏輯；`aria-current` 注入只依 `active` 這個既有判定。
- 生成檔：`llms.txt` 與 `api-report.txt` 由生成流程產生，不手改（AC-61、AC-62）。
- 尚未解決：Proposal 的 D2、D7、D12 與 Q1 到 Q3 需閘門 A 裁決；裁決與建議不同時，回修 Proposal／Design 後重新做本檢查。
