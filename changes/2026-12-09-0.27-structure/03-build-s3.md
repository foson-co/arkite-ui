# 03 Build（S3）：`TabsTrigger` badge

based_on_proposal_revision: 1
based_on_design_revision: 2
based_on_plan_revision: 2

> 2026-12-09 S4 重新確認：Design／Plan 升為 revision 2（使用者 2026-12-09 核准）；revision 2 的三項不涉及 S3，內容不需變更。

- Repository：`arkite-ui`；分支 `build/structure-s3`，起點 `717a747`（`feat/0.27`，閘門 A 通過）
- 獨立 git worktree 開發；未 push、未 merge
- 實作 commit：`6ea72eb`（`feat(tabs): TabsTrigger badge and badgeLabel as the tab's description`）
- 範圍：只有 S3（AC-50 到 AC-56）。S1（Card）、S2（Tree）、S4（文件、changeset、生成檔最終版）不在本分支

## Baseline（`717a747`，工作樹乾淨）

機器上有其他 builder 平行執行，依 orchestrator 指示只跑相關項目：

| 指令                                                                          | 結果                                                                                |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm typecheck`                                                              | 通過                                                                                |
| `pnpm lint`                                                                   | 通過                                                                                |
| `pnpm vitest run --project unit src/components/tabs`                          | 1 檔、21 通過                                                                       |
| `pnpm vitest run --project storybook src/stories/navigation/Tabs.stories.tsx` | 1 檔、5 通過（axe 0 violation）                                                     |
| `pnpm verify:treeshake`                                                       | PASS；`button-only` 10,908、`lazy-route` 11,636、**`full` 75,619**、`motion` 13,950 |

另擷取 `TabsTrigger` 的 `outerHTML` 基準（一般、帶 `icon`、`disabled` 三種），已寫進 `Tabs.test.tsx` 的基準比對案例，比對時以 React 18／19.0–19.1／19.2 三種 `useId` 格式正規化。

## 實作

- `src/components/tabs/Tabs.tsx`：依 Design 3.4。`TabsTriggerProps` 新增 `badge?: ReactNode`、`badgeLabel?: string`（JSDoc）；`TabsTrigger` 解構 `badge`、`badgeLabel`、`aria-describedby`，`aria-describedby={mergeDescribedBy(consumer, badgeDescId)}` 放在 `{...props}` 之後；children 之後渲染 `aria-hidden="true"` 的 `span.inline-flex.shrink-0`（無 `badgeLabel` 時帶 id `${idPrefix}tab-${value}-badge`），有 `badgeLabel` 時另渲染 `hidden` 的 `span`（id `…-badge-label`）。id 由既有 `useId` 的 `idPrefix` 衍生，SSR 安全、無新 hook。
- `src/components/tabs/Tabs.test.tsx`：只追加 `describe('TabsTrigger badge')`（10 案例），既有區塊與斷言未改。
- `src/components/tabs/Tabs.keyboard.test.tsx`（新）：Chromium CDP `getAXName` 的名稱／描述（3 案例），只用既有 `role`／`name`／`description` 欄位，未動 `src/test-commands.ax.ts`。
- `src/stories/navigation/Tabs.stories.tsx`：新增 `WithBadges`（`Badge variant="count"` 數量＋`badgeLabel="New items"` 圓點）。
- `api-report.txt`、`llms-full.txt`：以 `vitest run src/api-surface.test.ts -u` 與 `pnpm generate:llms` 重產（未手改）；差異只有 `TabsTriggerProps` 的 `badge?: ReactNode`、`badgeLabel?: string | undefined` 兩行。依 Plan「檔案重疊」，合併時以 S4 重產為準。

## 實作層決策與偏離

1. **`badgeLabel` 為空字串**：Design 的 `hasBadge && badgeLabel && …` 在 `badgeLabel=""` 時會把 `""` 當 child；改為 `!!badgeLabel`。行為與 Design 一致（空字串視為未提供，描述用 badge 文字）。
2. **consumer 給 `aria-describedby` 但沒有 badge**：屬性值不變（`mergeDescribedBy` 原樣回傳），但因為它現在寫在 `{...props}` 之後，`outerHTML` 裡的屬性順序會移到最後。AC-55 的基準只涵蓋沒有 `aria-describedby` 的 trigger，不受影響；DOM 語意相同。記錄以免 consumer 做字串快照時意外。
3. 未改 Proposal／Design 的範圍、合約或 AC。

## 預算（D21：S3 上限 180）

| 情境          | baseline | S3 後  | 邊際    |
| ------------- | -------- | ------ | ------- |
| `full`        | 75,619   | 75,716 | **+97** |
| `lazy-route`  | 11,636   | 11,637 | +1      |
| `button-only` | 10,908   | 10,908 | 0       |
| `motion`      | 13,950   | 13,950 | 0       |

估算為 +141（Proposal 2.5），實測 +97。

## 收尾檢查（`6ea72eb`）

| 指令                                                                                              | 結果                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm typecheck`、`pnpm lint`、`prettier --check`（變更檔）                                       | 通過                                                                                                                                                                                                                                                                                                                                                   |
| `pnpm vitest run --project unit src/components/tabs src/api-surface.test.ts src/components/badge` | 3 檔通過、1 檔 skipped（`Tabs.keyboard.test.tsx` 在 jsdom 跳過）；57 通過、3 skipped                                                                                                                                                                                                                                                                   |
| `pnpm vitest run --project keyboard-browser src/components/tabs`                                  | 3 通過                                                                                                                                                                                                                                                                                                                                                 |
| 突變：拿掉 badge `span` 的 `aria-hidden`                                                          | Chromium 案例 2 失敗（名稱變「衝突3」「衝突12」），已還原                                                                                                                                                                                                                                                                                              |
| `pnpm vitest run --project storybook src/stories/navigation/Tabs.stories.tsx`                     | 6 通過（含 `WithBadges`），axe 0 violation，`EXPECTED` 未改                                                                                                                                                                                                                                                                                            |
| `pnpm verify:treeshake`                                                                           | PASS（見上表）                                                                                                                                                                                                                                                                                                                                         |
| `pnpm ci:react19`（`6ea72eb`）                                                                    | `typecheck:react19` ✓、`test:react19` ✓（151 檔、2519 通過）；`keyboard:browser:react19` 第一次 3 個 style-browser 案例 20 秒 timeout（`focus-composite`、`primary-hover`、`layout-contract.acceptance`，皆非 Tabs，機器上有其他 builder 平行執行）；三檔在本 worktree 單獨重跑 325 通過，`pnpm ci:react19 -- --jobs keyboard` 重跑 53 檔、1053 通過 ✓ |

## 收斂比對

| AC    | 狀態   | 對應                                                                                                                                                  |
| ----- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-50 | 已實作 | `aria-hidden` span 在 children 之後、`aria-describedby` 指向它；Chromium 名稱「衝突」、描述「3」、`tabpanel` 名稱「衝突」（`Tabs.keyboard.test.tsx`） |
| AC-51 | 已實作 | `badgeLabel` 走 `hidden` span 當描述；視覺 span 仍 `aria-hidden`、無 id；Chromium 描述「有新項目」、名稱「待審」                                      |
| AC-52 | 已實作 | `mergeDescribedBy(consumer, badge)`：DOM `hint <badgeId>`；Chromium 描述「consumer 12」                                                               |
| AC-53 | 已實作 | `undefined`／`null`／`false` 不渲染 span、不加 `aria-describedby`、忽略 `badgeLabel`；`0` 渲染「0」並為描述目標                                       |
| AC-54 | 已實作 | id 由各 `Tabs` 的 `useId` 前綴衍生；兩個同 `value` 的 Tabs 描述 id 不同、各自指向自己的 badge                                                         |
| AC-55 | 已實作 | 無 badge 的 `outerHTML` 與 `717a747` 基準相同（一般／icon／disabled）；既有 21 案例未改即過；點 badge 切換分頁；方向鍵 roving 不變                    |
| AC-56 | 已實作 | `WithBadges` story axe 0 violation                                                                                                                    |

上述測試為實作者的單元與 smoke 測試；AC 驗收測試仍應由獨立驗證者撰寫。

## 下一步

- 交 orchestrator：建議依 Plan 先合併 S3（最小）。合併後 `api-report.txt`／`llms-full.txt` 若與 S1 衝突，以重產結果為準（S4）。
- S4：`DESIGN.md` 的 `Tabs` badge 段落、`MIGRATION.md` 的「children 裡的 `Badge` 移到 `badge`」範例、changeset。
