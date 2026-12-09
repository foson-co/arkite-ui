# 02 Plan：DateRangePicker 日曆彈出層命名、對話框 SSR 不丟錯

revision: 1
based_on_design_revision: 1

所有路徑相對於 repo 根目錄。不引用行號，以 symbol 定位。

## Baseline（實作者開工前記錄於 `03-build.md`）

在工作分支（自 `e58f2fc`）跑一次並記錄：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm vitest run --project keyboard-browser`（逐檔序列，耗時較長）、`pnpm vitest run --project style-browser`、`pnpm vitest run --project storybook`、`pnpm build`、`pnpm verify:treeshake`，以及 `pnpm ci:react19`（React 19 的三個 job；只跑已 commit 狀態）。另在 `e58f2fc` 擷取基準常數供 AC-08、AC-24 比對：calendar 彈出層（無來源）與 input variant 的 DOM、四個對話框開啟中的 `outerHTML`（`useId` 正規化、屬性排序）；`dist/` 中 `DateRangePicker`、`Modal`、`AnimatedModal`／`AnimatedDrawer` 所在 chunk 的 raw／gzip 大小（AC-45；規格撰寫時實測：`DateRangePicker` chunk 48,456 B／7,960 B gz，`AnimatedModal`＋`AnimatedDrawer` 同 chunk 21,737 B／4,372 B gz，`Modal` chunk 7,286 B／2,232 B gz，`label-text` 共用 chunk 556 B／363 B gz）。

## 切片

### S1 — `DateRangePicker` calendar 彈出層命名

- **檔案與 symbol**
  - `src/components/date-picker/DateRangePicker.tsx`：`DateRangePicker` 新增 `calendarLabelText` state 與 `useIsomorphicLayoutEffect`（引入 `labelText`、`useIsomorphicLayoutEffect`）；calendar variant 的 `resolveTriggerNaming` 呼叫加 `labelText`、`fallbackName: ''`；`renderDualMonthCalendar` 的彈出層屬性與兩個隱藏 span（Design 3.1）。`renderDualMonthCalendar` 需要取得 `naming` 結果：把 naming 計算移到 calendar variant 判斷之前，或以參數傳入，二擇一，不得改變 trigger 屬性。新的 state 與 layout effect 必須放在 `variant` 分支之前（hook 不得條件呼叫），以 `props` 讀 consumer 的 `aria-label`／`aria-labelledby`。input variant 不動。
  - `src/utils/trigger-naming.ts`：**原則上不改**；若需要，只能新增可選輸出欄位，不得改既有欄位語意（`trigger-naming.test.ts` 不改即通過）。
  - 新測試：`src/components/date-picker/range-popup-naming.acceptance.test.tsx`（AC-03 jsdom 對照、AC-04、AC-05、AC-06、AC-08）、`range-popup-naming.acceptance.keyboard.test.tsx`（AC-01 到 AC-04 的 Chromium 名稱、AC-05 的 Chromium 抽樣）、`range-popup-naming.hydration.acceptance.test.tsx`（AC-07 hydration）；`src/components/date-picker/ssr.test.tsx` 的 `cases` 加兩例（AC-07）。
  - 修改既有斷言（僅限 AC-09 列名者）：`src/components/integration-0.26.keyboard.test.tsx` 的 calendar 例；`src/stories/form/DateRangePicker.stories.tsx` 的 `CalendarRange` play（AC-10）。
- **相依**：無。
- **完成定義**：AC-01 到 AC-10 綠；`DatePicker*.test.tsx`、`trigger-naming*.test.tsx`、`popup-naming.acceptance.test.tsx`、`DateRangePicker.test.tsx` 不改即通過。
- **Rollout／rollback**：隨 0.27.0 minor；revert 本 slice commits 即回到 0.26.0 名稱。
- **可並行**：可與 S2 並行（不共用檔案；`ssr.test.tsx` 只有 S1 改，S2 用新檔）。

### S2 — 對話框家族 SSR 與 hydration

- **檔案與 symbol**
  - 新 `src/utils/use-is-client.ts`：`useIsClient`（Design 3.3；內部，不匯出），配 `src/utils/use-is-client.test.tsx`（server／hydration／client 三情境回傳值）。
  - `src/components/modal/Modal.tsx`：`Modal` 的閘門、焦點 effect 與捲動鎖定 effect 相依（Design 3.4）。
  - `src/components/motion/AnimatedModal.tsx`：`AnimatedModal` 同上；`keepMounted` 分支保留 `useHasMounted`。
  - `src/components/motion/AnimatedDrawer.tsx`：`AnimatedDrawer` 同上。
  - `src/components/drawer/Drawer.tsx`、`src/components/confirm-dialog/ConfirmDialog.tsx`：**不改**，只加回歸測試。
  - 新測試：`src/components/modal/portal.ssr.acceptance.test.tsx`（node，AC-20）、`portal.hydration.acceptance.test.tsx`（jsdom，AC-21、AC-22、AC-23、AC-24 的 `outerHTML` 比對）、`portal.hydration.acceptance.keyboard.test.tsx`（Chromium，AC-22 Tab 循環）、`src/components/portal-ssr.guard.test.ts`（AC-25）。`keep-mounted.ssr.acceptance.test.tsx`、`keep-mounted.hydration.acceptance.test.tsx` 不改。
- **相依**：無。
- **完成定義**：AC-20 到 AC-25、AC-27 綠（AC-26 由 Verify 突變確認）；AC-24 列名的既有測試不改即通過。
- **Rollout／rollback**：同 S1；revert 後回到「SSR 丟錯」的 0.26.0 行為，無資料影響。
- **可並行**：可與 S1 並行。

### S3 — 文件、生成檔、changeset

- **檔案**：`.changeset/<name>.md`（`minor`，AC-42）；`MIGRATION.md` 新增「v0.26.x → v0.27.0」並在 v0.26.0 第 8 列加註（AC-43）；`src/stories/docs/Accessibility.mdx` Enforced by CI 表（AC-43）；`DESIGN.md` overlay／keepMounted 規則一句（AC-43）；`pnpm build` 重新產生 `llms.txt`／`llms-full.txt`（AC-41）。`api-report.txt`、`bundle-isolation.txt` 預期不變（AC-40、AC-41），若有差異代表誤匯出，回 S1／S2 修。
- **相依**：S1、S2 完成後。
- **完成定義**：AC-40 到 AC-45 綠；`pnpm verify-changesets` 通過；`pnpm ci:react19` 綠（AC-27 的發版前確認）。
- **Rollout／rollback**：發版由 orchestrator 依 0.26.0 慣例處理，本 change 不另寫 `05-release.md`（無部署）。
- **可並行**：否。

## 建議順序

```text
S1 ─┐
    ├─→ S3
S2 ─┘
```

S1、S2 可在兩個 worktree 平行；合併後跑一次 `keyboard-browser`＋`style-browser` 合跑兩次（0.26.0 的跨 change 最終檢查慣例）與 `pnpm ci:react19`，再做 S3。

## 檔案重疊

| 檔案                                                                         | S1  | S2  | S3  |
| ---------------------------------------------------------------------------- | --- | --- | --- |
| `src/components/date-picker/DateRangePicker.tsx`                             | ✓   |     |     |
| `src/components/date-picker/ssr.test.tsx`                                    | ✓   |     |     |
| `src/components/integration-0.26.keyboard.test.tsx`                          | ✓   |     |     |
| `src/stories/form/DateRangePicker.stories.tsx`                               | ✓   |     |     |
| `src/utils/use-is-client.ts`（新）                                           |     | ✓   |     |
| `src/components/modal/Modal.tsx`                                             |     | ✓   |     |
| `src/components/motion/AnimatedModal.tsx`、`AnimatedDrawer.tsx`              |     | ✓   |     |
| `MIGRATION.md`、`DESIGN.md`、`Accessibility.mdx`、`.changeset/`、`llms*.txt` |     |     | ✓   |

S1 與 S2 沒有共用檔案。

## Bundle 影響估算（AC-45）

| 項目                                                                                                          | raw（未壓縮 ESM）    | gzip         |
| ------------------------------------------------------------------------------------------------------------- | -------------------- | ------------ |
| `DateRangePicker` chunk：state＋effect＋兩個 span＋分支                                                       | 約 +0.4 到 0.6 KB    | 約 +0.15 KB  |
| `label-text` 共用 chunk（只 import `DateRangePicker`、未 import `DatePicker`／`Combobox` 的 consumer 才新增） | +0.56 KB             | +0.36 KB     |
| `use-is-client` 新共用 chunk                                                                                  | 約 +0.2 KB           | 約 +0.15 KB  |
| `Modal`、`AnimatedModal`＋`AnimatedDrawer` chunk：閘門與相依                                                  | 各約 +0.05 到 0.1 KB | 各 < 0.05 KB |

合計最壞情況（全部 import）約 +1.5 KB raw／+0.7 KB gzip；單一元件 entry 增量 ≤ 0.5 KB gzip。不新增 optional peer，`bundle-isolation.txt` 不變；`size-limit` 只量 `tailwind-preset`／`tokens`／`theme`，不受影響。

## Readiness check

**每條 AC 對應的 slice**

| AC             | Slice                                                          |
| -------------- | -------------------------------------------------------------- |
| AC-01 到 AC-10 | S1                                                             |
| AC-20 到 AC-27 | S2（AC-26 由 Verify 突變；AC-27 在 S3 前以 `ci:react19` 確認） |
| AC-40 到 AC-45 | S3（AC-40、AC-41 每個 slice 也必須維持綠燈）                   |

共 24 條有效 AC（S1：10、S2：8、S3：6；AC-11 到 AC-19、AC-28 到 AC-39 未使用）。每個 slice 的完成定義都引用了 AC ID。

**Design 不變量的測試策略**：I-1（Chromium 四來源＋locale，S1）、I-2（token 不含 trigger／值 id 的 fast-check＋Chromium 不含值文字，S1）、I-3（無來源 DOM 與基準常數比對，S1）、I-4（token 存在性與 span 形狀 fast-check，S1）、I-5（node SSR＋`hydrateRoot` 無 `console.error`／`onRecoverableError`，S1、S2）、I-6（6 元件全組合 SSR 輸出為空，S2）、I-7（hydration 後初始焦點、Tab 循環、純 client 端同 commit 探針，S2）、I-8（`api-surface.test.ts`、`verify:treeshake`，各 slice＋S3）。全部有對應測試（Design 8）。

**與 producer 規範的衝突檢查**

- 安全：無觸發（Proposal 第 5 節）。
- 公開 API：不新增匯出、不改型別、不新增 locale 鍵；`api-report.txt`、`bundle-isolation.txt` 不變（AC-40、AC-41）。`use-is-client.ts` 與既有 `use-has-mounted.ts`、`use-has-label.ts` 同一內部慣例。Standard path 成立；若閘門 A 改選需要新 API 的方案（例如新增 `container` prop），改 Full 並修訂。
- 命名機制：重用 0.26.0 的 `label-text.ts`、`trigger-naming.ts`、`useHasLabel`／isomorphic layout effect 模式，不寫第二套（D2-A）；遵守 `trigger-naming.ts` 開頭註解「popup must not point at the trigger」。
- Locale 契約：只用既有 `dateRangePicker.selectRange`；`i18n-literals.test.ts` 不改即通過（AC-44）。
- SSR 規則：遵守 `ssr.test.tsx` 明文「use the isomorphic helper」；新增 portal 守門測試（AC-25）把「render 期間不碰 `document`」從慣例變成 CI 檢查。
- 設計契約（`DESIGN.md`）：不改視覺、不新增 focus 樣式（`focus-source.test.ts` 不變）、不新增 a11y override（`a11y-overrides.test.ts` 不變）。
- 生成檔：`llms.txt`、`api-report.txt`、`bundle-isolation.txt` 由生成流程產生，不手改。
- CI parity：本機須跑 `pnpm ci:react19`（只跑已 commit 狀態）；`keyboard-browser` 逐檔序列執行，新增的 Chromium 測試檔控制在 2 個。

**未決（待閘門 A）**：Q1（D1 名稱格式）、Q2（D3 範圍擴大）、Q3（D5 新 hook）、Q4（input variant 外層名稱，建議另開）、Q5（D7 changeset 等級）。閘門 A 若全採建議值，本 Plan 不需修訂即可進入 `planned`。
