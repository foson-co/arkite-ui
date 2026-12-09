# 03 Build — S1：DateRangePicker calendar 彈出層命名

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- 分支：`build/popup-name-s1`，起點 `717a747`（`feat/0.27`，閘門 A 已通過、D1 到 D7 全採 A）
- 工作樹：獨立 git worktree（與 S2 builder 分開）；未 push、未 merge
- 實作 commit：`2cbf6a9` fix(date-range-picker): name the calendar popup after the field
- 範圍：AC-01 到 AC-10。未碰 `Modal`／`AnimatedModal`／`AnimatedDrawer`／`Drawer`／`ConfirmDialog`（S2），未寫 changeset、未改 README status、未改 `MIGRATION.md`／`Accessibility.mdx`（S3）

## Baseline（`717a747`，工作樹乾淨）

| 指令                                                                                                                                                                                                         | 結果                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                                                                                                                                                                  | 通過                                                                                                     |
| `pnpm typecheck`                                                                                                                                                                                             | 通過                                                                                                     |
| `pnpm vitest run --project unit src/components/date-picker src/utils/trigger-naming src/components/combobox src/stories/a11y-overrides.test.ts src/api-surface.test.ts src/components/i18n-literals.test.ts` | 15 檔通過、4 檔略過（browser-only）；271 通過、43 略過                                                   |
| `pnpm vitest run --project keyboard-browser src/components/integration-0.26.keyboard.test.tsx src/components/date-picker`                                                                                    | 5 檔、48 通過                                                                                            |
| `pnpm build`                                                                                                                                                                                                 | 通過；`DateRangePicker` chunk 48,456 B／7,960 B gz（`gzip` 預設等級；`-9` 為 7,842 B），與 Plan 記錄相同 |

依 orchestrator 指示（機器上有其他 builder 平行），只跑相關測試檔，不跑全套 `pnpm test`／storybook。

基準 DOM：在 `717a747` 以暫時 jsdom 測試（未提交）擷取 9 組 `innerHTML`（`useId` 正規化、月份標題文字移除）到 scratchpad：calendar 無來源（`defaultOpen`）、只有 `id`、`FormField`＋`FormControl` 無 label、`aria-label`／`<label for>`／`aria-labelledby` 三種來源的關閉狀態、input variant 兩組、`DatePicker` 開啟。實作後以同一測試重擷取，**9 組逐字相同**（AC-08 的開發端自檢；正式基準常數比對由驗證者寫）。

## 實作

`src/components/date-picker/DateRangePicker.tsx`：

1. 新增 `calendarLabelText` state 與 `useIsomorphicLayoutEffect`（放在 `variant` 分支之前，hook 不條件呼叫）：`variant === 'calendar'` 且 `calendarOpen` 且 consumer 沒有（非空白的）`aria-labelledby`／`aria-label` 時，讀 `labelText(calendarTriggerRef.current)`。相依 `[variant, calendarOpen, aria-labelledby, aria-label]`。consumer 命名屬性從 `props` 讀（calendar 分支內的解構在 hook 之後）。
2. calendar 分支的 `resolveTriggerNaming` 加傳 `labelText: calendarLabelText`、`fallbackName: ''`；trigger 屬性不受影響（helper 只把兩者用於 popup）。
3. `renderDualMonthCalendar(popupNaming: PopupNaming)` 以參數取得 naming（Plan 二擇一中的「參數傳入」）。欄位名稱 token：`nameSpan` 為 null → consumer ids（`popup['aria-labelledby']`）；`nameSpan.title` 非空 → `nameSpan.id`；否則無。
   - 有 token：`aria-labelledby="<token> ${fieldId}-range-name"`，不輸出 `aria-label`；彈出層第一個子元素前渲染 `<span id={nameSpan.id} hidden title>`（consumer `aria-labelledby` 時不渲染）與 `<span id="${fieldId}-range-name" hidden title={selectRange}>`。
   - 無 token：`aria-label={selectRange}`，不新增子元素（與 0.26.0 相同）。
4. `src/utils/trigger-naming.ts` 未改。

既有斷言修改（僅 AC-09 列名者）：

- `src/components/integration-0.26.keyboard.test.tsx` calendar 例：`'Select date range'` → `'統計期間 Select date range'`
- `src/stories/form/DateRangePicker.stories.tsx` `CalendarRange` play：`name: 'Select date range'` → `'Stay Select date range'`（prettier 換行）

AC-07 指定的 `src/components/date-picker/ssr.test.tsx` `cases` 加兩例：`aria-label="住宿" defaultOpen`、`<label for="p">統計期間</label>`＋`id="p" defaultOpen`。

## 實作層決策與偏離

1. **layout effect 的守門用 `trim()`**：Design 寫「consumer 沒有給 `aria-labelledby`／`aria-label` 時」；`resolveTriggerNaming` 以 `present()`（trim 後非空）判斷來源，`Combobox` 的守門是 truthy。這裡與 helper 對齊用 trim，使「只有空白的 `aria-label`」仍能讀 `<label>` 文字，而非落到無名稱。不影響任何 AC 的情境。
2. **欄位名稱 token 以 `nameSpan.title.trim()` 判斷**：helper 的 title 來源已 trim（`present`、`labelText`），等價於「title 非空」。
3. **未寫 Plan 列在 S1 的新驗收測試檔**（`range-popup-naming.acceptance.test.tsx`、`range-popup-naming.acceptance.keyboard.test.tsx`、`range-popup-naming.hydration.acceptance.test.tsx`）：依開發者角色規則「AC 的驗收測試由獨立驗證者寫」，留給 Verify。開發端以暫時測試（未提交、已刪除）做 smoke，結果見下。**請 orchestrator 確認由驗證者補上這三檔**；若要 builder 寫，需另行指示。
4. `ssr.test.tsx` 的兩個 case 是 AC-07 明定的既有清單擴充（與 AC-09 同性質），故由 builder 加入。

## 開發端 smoke（暫時測試，未提交）

Chromium（`keyboard-browser`，`commands.getAXName`，`vitest/browser` `userEvent.click` 開啟）：

| 情境                                  | 彈出層名稱                 | trigger 名稱                     |
| ------------------------------------- | -------------------------- | -------------------------------- |
| `<label for>` 統計期間＋`id`          | 統計期間 Select date range | 統計期間 2026-12-01 ~ 2026-12-09 |
| `FormField label="統計期間" required` | 統計期間 Select date range | 統計期間 2026-12-01 ~ 2026-12-09 |
| `aria-labelledby="ext"`（外部標籤）   | 外部標籤 Select date range | 外部標籤 2026-12-01 ~ 2026-12-09 |
| `aria-label="住宿"`                   | 住宿 Select date range     | 住宿 2026-12-01 ~ 2026-12-09     |
| 只有 `id`                             | Select date range          | 2026-12-01 ~ 2026-12-09          |
| `FormField` 無 label                  | Select date range          | 2026-12-01 ~ 2026-12-09          |
| zh-TW＋`<label for>`                  | 統計期間 選擇日期範圍      | 統計期間 2026-12-01 ~ 2026-12-09 |

jsdom：SSR（`<label for>`＋`defaultOpen`）→ `hydrateRoot` 無 `console.error`、無 `onRecoverableError`，hydration 後名稱為「統計期間 Select date range」；關閉後把 label 改為「比較期間」再開啟 → 「比較期間 Select date range」。

## 收尾檢查（`2cbf6a9`）

| 指令                                                                               | 結果                                                                                                                                                     |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`prettier --check`（改動檔）                        | 通過                                                                                                                                                     |
| 同 baseline 的 `unit` 相關檔                                                       | 15 檔通過、4 略過；273 通過（+2 為 `ssr.test.tsx` 新例）                                                                                                 |
| 同 baseline 的 `keyboard-browser` 相關檔                                           | 5 檔、48 通過                                                                                                                                            |
| `pnpm vitest run --project storybook src/stories/form/DateRangePicker.stories.tsx` | 1 檔、9 通過（含 `CalendarRange` play 與 a11y）                                                                                                          |
| `src/api-surface.test.ts`                                                          | 通過（`api-report.txt` 未變）                                                                                                                            |
| `pnpm build`                                                                       | 通過；生成檔（`llms*.txt`、`api-report.txt`、`bundle-isolation.txt`）無差異                                                                              |
| `pnpm ci:react19 -- --jobs typecheck,test,keyboard`                                | 第 1 次：typecheck ✓、keyboard（`keyboard-browser`＋`style-browser`）✓ 52 檔 1050 通過、test ✗ 1 失敗（見下）；第 2 次 `--jobs test`：✓ 151 檔 2509 通過 |

### `ci:react19` 第 1 次 test 失敗說明

`popup-naming.acceptance.test.tsx` 的 AC-38 property 測試 `Property interrupted after 55 tests`：該測試有 `interruptAfterTimeLimit: 40_000`、`markInterruptAsFailure: true`，是**時間預算超時，不是斷言失敗**。當時機器 load average 約 32（其他 builder 平行跑）。查證：單獨跑該檔，S1 版 AC-38 為 4.6 s／1.6 s；把 `DateRangePicker.tsx` 暫換回 `717a747` 版本在同負載下為 7.5 s，差異是負載雜訊。AC-38 的組合都沒有欄位名稱來源，新 layout effect 只會 `setState('')`（同值，不重新渲染）。重跑 `--jobs test` 全綠。**提醒**：這個 40 s 預算在多 builder 平行時會 flaky，合併後的最終檢查宜在機器空閒時跑。

## Bundle（AC-45 的 S1 部分）

| chunk                        | 基準（`717a747`）    | S1（`2cbf6a9`）      | 增量                    |
| ---------------------------- | -------------------- | -------------------- | ----------------------- |
| `DateRangePicker` 所在 chunk | 48,456 B／7,960 B gz | 49,711 B／8,222 B gz | +1,255 B／**+262 B gz** |

（`gzip -c` 預設等級；`-9` 為 7,842 → 8,107，+265 B。）≤ 0.5 KB gz 的上限內；高於 Plan 估算（+0.15 KB gz），因 tsup 輸出未壓縮、JSX 屬性物件與條件分支展開。`label-text` 已由同 chunk 的 `DatePicker` 引入，**沒有新增共用 chunk**；import 的 chunk 集合與基準相同。

## 收斂比對（S1）

| AC    | 狀態   | 說明                                                                                                                                                    |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | 已實作 | Chromium smoke 與修改後的 integration 測試：彈出層「統計期間 Select date range」、trigger 名稱不變                                                      |
| AC-02 | 已實作 | `FormField required` smoke：不含「\*」（`labelText` 排除 `aria-hidden`）                                                                                |
| AC-03 | 已實作 | 四種來源 smoke 皆符合；consumer `aria-labelledby` 時第一個 token 為 consumer id。正式四條 Chromium＋jsdom 測試待驗證者                                  |
| AC-04 | 已實作 | zh-TW smoke 符合；覆寫 `selectRange` 由 locale 直接讀取（title 與無來源時的 `aria-label` 同一來源），未另做 smoke                                       |
| AC-05 | 已實作 | token 只來自 consumer ids／`${fieldId}-name`／`${fieldId}-range-name`，不含 trigger 與值 span id；span `hidden`＋`title`、無文字。property 測試待驗證者 |
| AC-06 | 已實作 | 開啟時讀取；jsdom smoke 確認改標籤後重開更新                                                                                                            |
| AC-07 | 已實作 | `ssr.test.tsx` 兩例通過（node、無 `console.error`）；hydration smoke 通過。正式 hydration 測試檔待驗證者                                                |
| AC-08 | 已實作 | 9 組 DOM 與基準逐字相同（無來源開啟、只有 id、FormField 無 label、三種來源的 trigger、input variant、DatePicker）。基準常數測試待驗證者                 |
| AC-09 | 已實作 | 只改列名的兩處斷言；`DateRangePicker.test.tsx`、`popup-naming.acceptance.test.tsx`、`trigger-naming*.test.tsx`、`DatePicker*.test.tsx` 未改且通過       |
| AC-10 | 已實作 | storybook `DateRangePicker.stories.tsx` 9 通過；`a11y-overrides.test.ts` 通過、`EXPECTED` 未改                                                          |

## 下一步

- Verify：補 `range-popup-naming.acceptance.test.tsx`、`.acceptance.keyboard.test.tsx`、`.hydration.acceptance.test.tsx`（Plan S1 列名），及 AC-08 基準常數比對。
- 合併到 `feat/0.27` 後跑 `keyboard-browser`＋`style-browser` 合跑兩次與 `pnpm ci:react19`（Plan 建議順序）。
