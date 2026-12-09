# 03 Build（S1）：`Card` 的 `CardLink` 與代理點擊

based_on_proposal_revision: 1
based_on_design_revision: 2
based_on_plan_revision: 2

> 2026-12-09 S4 重新確認：Design／Plan 升為 revision 2（使用者 2026-12-09 核准）；revision 2 的 (1) AC-15 例外即本切片偏離 1 的處理（`b9193c1`），內容不需變更。

- 切片：S1（AC-01 到 AC-16）。S2 Tree、S3 Tabs 由其他 builder 平行實作，本切片沒有修改它們的檔案。
- 分支：`build/structure-s1`，起點 `717a747`（`feat/0.27` 整合分支，閘門 A 已通過）。Plan 原寫 `feat/0.27-s1`，依 orchestrator 指示改用這個名稱。
- Worktree：`.claude/worktrees/agent-a4a1ec4b38c447ef0`（專屬）。
- Commits：`b9193c1`（test：收窄既有的 resting-shadow 斷言，見偏離 1）、`e14ee6b`（feat：`CardLink`、代理點擊、focus recipe、測試、story、生成檔）。未 push、未 merge。

## Baseline（`717a747`，工作樹乾淨，`pnpm install --frozen-lockfile` 之後）

機器上有其他 builder 平行執行，所以只跑與本切片相關的部分（orchestrator 指示），不跑全套。

| 指令                                                                                                                 | 結果                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                                                                          | 通過                                                                                                          |
| `pnpm typecheck`                                                                                                     | 通過                                                                                                          |
| `vitest --project unit` `src/components/card` `src/theme/focus-source.test.ts` `src/api-surface.test.ts` `src/utils` | 12 檔、175 通過                                                                                               |
| `vitest --project style-browser` `src/components/card` `src/theme/focus-composite.style.test.tsx`                    | 2 檔、49 通過                                                                                                 |
| `vitest --project keyboard-browser` `src/components/tree/click-filtering.acceptance.keyboard.test.tsx`               | 1 檔、7 通過                                                                                                  |
| `pnpm verify:treeshake`                                                                                              | PASS。full **75,619**／77,000；button-only 10,908；lazy-route 11,636；motion 13,950；`llms*.txt` 重產後無差異 |

沒有既有失敗。

## 實作

- `src/components/card/Card.tsx`
  - 新增 `CardLinkProps`、`CardLink`（非 `forwardRef`）、模組常數 `CARD_LINK_CLASS = 'arkite-card-link'`、模組函式 `proxyToCardLink`（Design 3.1 的偽碼逐行對應）。
  - `Card` 沒有 `onClick` 時根元素掛 `proxyToCardLink`；有 `onClick` 時在包裝函式最前面加 dev 檢查（`process.env.NODE_ENV !== 'production' && e.currentTarget.querySelector(INTERACTIVE_SELECTOR)` → `warnUsage('Card', 'nested-interactive', …)`），其餘與 v0.26.0 相同。
  - 根元素 `className` 恆加 `has-[.arkite-card-link]:cursor-pointer`、`has-[.arkite-card-link]:transition-shadow`、`has-[.arkite-card-link]:hover:shadow-md` 與 `focusRingCardLink`。
  - `CardLink`：`renderItemAction({ href, onClick, renderLink, className: cn(CARD_LINK_CLASS, inCard ? 'outline-none' : focusRing, 'rounded-sm', className), children })`，不傳 `active`；`inCard` 讀既有的 `CardSurfaceContext`。不在 Card 內時 `warnUsage('CardLink', 'outside-card', …)`；`renderItemAction` 回 `null` 時回傳 `children` 並 `warnUsage('CardLink', 'no-action', …)`。
  - `Card` JSDoc 加「選用規則」（D5）；`CardLink` JSDoc 寫明 D6 的代理範圍、`renderLink` 必須套用 `className`、一張卡一個、不支援巢狀卡片、`onClick` 卡片不代理。
- `src/utils/focus.ts`：新增 `focusRingCardLink`（與 `focusRingWithinTight` 同型，outset）。
- `src/utils/interactive-target.ts`：`INTERACTIVE_SELECTOR` 註解改為「Exported for tests and the Card dev check」，值不變。
- `src/theme/focus-source.test.ts`：`OUTLINE_ON_WRAPPER` 加 `card/Card.tsx`（count 1，Gate A D4／Q4）；總數斷言 2 → 3（測試名稱同步）。`src/theme/__fixtures__/focus-source-scan.ts`：`FOCUS_RECIPES` 加 `focusRingCardLink`。
- 測試（Plan 列給 S1 的檔案；驗收測試仍由驗證者另寫）：
  - `src/components/card/CardLink.test.tsx`（unit）：輸出形態、`renderLink` 參數、代理（`<a>`、`<button>`、`renderLink`）、直接點連結、內層控制項與 `ConfirmDialog` portal、四個修飾鍵與非主鍵、選取文字、`renderLink` 沒套 class、`renderLink` 回非互動元素、無 `CardLink` 的 Card、AC-14 警告與 production、`renderToString`＋`hydrateRoot`。
  - `src/components/card/CardLink.keyboard.test.tsx`（keyboard-browser，`vitest/browser` userEvent）：Tab 順序、Enter 一次、真實點擊、CDP `getAXName` 的 role／name。
  - `src/components/card/Card.style.test.tsx`：AC-07（鍵盤聚焦時 Card 外框 solid 2px offset 2px、`--color-ring`，連結本身 `none`；移到卡內另一個 `Button` 時 Card 外框消失；滑鼠點擊無外框）、AC-08（cursor、hover 陰影與 `onClick` 卡片相同、一般卡片無）、AC-11（卡外的連結有自己的外框）。
  - `src/components/card/Card.test.tsx`：追加 AC-15 的 `outerHTML` 基準（由 `e58f2fc` 的 `Card.tsx` 實際渲染取得，Card 沒有 `useId` 輸出，不需正規化）。
- Story：`src/stories/layout/Card.stories.tsx` 新增 `LinkCard`（標題 `CardLink` 經 `renderLink`、`actions` 兩顆 `Button`、內容區一個連結），play 驗證點內容文字觸發主要動作、按鈕與連結各自觸發。既有 `Interactive` 未改。
- 生成檔：`api-report.txt` 以 `pnpm vitest run src/api-surface.test.ts -u` 重產，只多 `type CardLinkProps` 與 `value CardLink`；`llms.txt`（export inventory 加 `CardLink`）、`llms-full.txt` 由 `pnpm build` 重產。`bundle-isolation.txt` 無差異（AC-05：212 exports、39 組不變）。

## 實作層決策

1. **`CardLink` 回傳 `<>{action ?? children}</>`**：Design 寫 `CardLink(props): ReactNode`。以 Fragment 包住使推導出的回傳型別是 `JSX.Element`（`ReactNode` 的子型別），讓 `@types/react` 18.0 與 TS < 5.1 的 consumer 也能當 JSX 元件使用；`api-report.txt` 顯示 `=> JSX.Element`。行為與 Design 相同。
2. **`renderLink` 的型別寫成 inline**，不引用內部的 `ItemRenderLink`：鄰居 `Steps`／`Timeline` 都是 inline，`ItemRenderLink` 不是公開匯出；引用它會讓 `api-report.txt` 出現一個 consumer 無法 import 的型別名稱。形狀與 `ItemRenderLink` 完全相同。
3. **`process` 宣告**：`Card.tsx` 比照 `deprecate.ts` 加 `declare const process`（lib tsconfig 沒有 node 型別），讓 dev 檢查整段在 production 被移除。
4. **JSDoc 措辭**：`CardLinkProps.onClick` 的註解原為「`<button type="button">`」，被 `focus-source` 的 focusable 掃描誤判為沒有外框的 `<button>`；改寫為「a `type="button"` button」（與 api-extensions S2 相同的處理）。
5. **`renderLink` 回傳非互動元素**（例如帶 class 的 `span`）：`link.click()` 冒泡回 Card 時目標不是互動元素，但 HTML 的 click-in-progress flag 擋下重入，只 click 一次；unit 測試涵蓋，沒有加額外判斷（不花 bytes）。

## 偏離規格（交 orchestrator 決定）

1. **AC-15／AC-13「`Card.test.tsx` 既有斷言不改即通過」與 Design 3.1 的 class 互相矛盾**。`Card.test.tsx` 的 `has no shadow by default` 斷言根元素 `className` 不含任何 `shadow-` 子字串；Design 3.1 要求每個 Card 根元素恆加 `has-[.arkite-card-link]:hover:shadow-md`（AC-15 本身也寫「只多出 Design 3.1 列出的 class」）。兩者無法同時成立。處理：在獨立 commit `b9193c1` 把該斷言收窄為忽略 `has-[.arkite-card-link…]` token，意圖（一般卡片沒有靜止陰影 utility）不變；computed 陰影仍由 `Card.style.test.tsx` 的既有斷言與 AC-08 新測試守住。若不接受，替代方案都會牽動 Design：(a) 改用自訂 `@utility`／`@custom-variant` 讓 class 名稱不含 `shadow-`（outerHTML 會多出 Design 3.1 沒列的 class）、(b) 以 context 註冊判斷是否有 `CardLink`（Design 7 已否決）。建議：接受收窄，並在 S4 或 Design revision 註記 AC-15 的「不改」不含此斷言。`Card.test.tsx` 的「Card interactive」「Card click filtering」區塊與 `click-filtering.acceptance.test.tsx`、`tree/click-filtering.acceptance.keyboard.test.tsx` 都沒有修改。
2. **分支名稱**：Plan 寫 `feat/0.27-s1`，實際依 orchestrator 指示為 `build/structure-s1`。

沒有撞到範圍外的東西；沒有修改 `DESIGN.md`、`MIGRATION.md`、changeset、README status（S4 負責）。

## 預算

| 情境        | 基準（`717a747`） | S1 後（`e14ee6b`） | 差值     | 上限            |
| ----------- | ----------------- | ------------------ | -------- | --------------- |
| full        | 75,619            | 75,857             | **+238** | S1 ≤ 400（D21） |
| button-only | 10,908            | 10,908             | 0        | 15,000          |
| lazy-route  | 11,636            | 11,636             | 0        | 16,000          |
| motion      | 13,950            | 13,950             | 0        | 16,600          |

Proposal 2.5 估 +323，實測 +238。

## 收尾檢查（`e14ee6b`）

| 指令                                                                                                                                                                                                                                             | 結果                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`prettier --check`（變更檔）                                                                                                                                                                                      | 通過                                                                                                          |
| `vitest --project unit` `src/components/card` `src/theme/focus-source.test.ts` `src/api-surface.test.ts` `src/utils` `src/registry.test.ts` `src/a11y-naming-click.structure.test.tsx` `src/stories/a11y-overrides.test.ts` `DataTable.test.tsx` | 17 檔通過、1 檔 skipped（keyboard 檔在 jsdom 跳過）；319 通過、4 skipped                                      |
| `vitest --project keyboard-browser` `src/components/card` `tree/click-filtering.acceptance.keyboard.test.tsx`                                                                                                                                    | 2 檔、11 通過                                                                                                 |
| `vitest --project style-browser` `src/components/card` `focus.style.test.tsx` `focus-composite.style.test.tsx`；`test-styles.style.test.tsx` `radius.style.test.tsx` `interaction-baseline.style.test.tsx`                                       | 3 檔 105 通過；3 檔 56 通過                                                                                   |
| `vitest --project storybook` `src/stories/layout/Card.stories.tsx`（axe `test: 'error'`）                                                                                                                                                        | 6 通過（含 `LinkCard`）                                                                                       |
| `pnpm verify:treeshake`                                                                                                                                                                                                                          | PASS（見預算）                                                                                                |
| `pnpm ci:react19`                                                                                                                                                                                                                                | 通過（`e14ee6b`）：typecheck:react19；test:react19 152 檔 2531 通過；keyboard:browser:react19 53 檔 1058 通過 |

突變檢查（暫時修改、跑完還原）：拿掉 `proxyToCardLink` 的 `isInteractiveTarget` → AC-03、AC-04 的 unit 測試失敗；修飾鍵檢查只留 `button` → AC-05 四個修飾鍵案例失敗。

## AC 收斂比對

| AC    | 狀態                 | 實作位置                                                                         | 本切片的測試                                                                                                                       |
| ----- | -------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | 已實作               | `CardLink`→`renderItemAction` 的 `<a>`；`Card` 無 `onClick` 時無 role／tabIndex  | unit（DOM）、keyboard-browser（CDP role `link`、name「Batch 12」）                                                                 |
| AC-02 | 已實作               | `proxyToCardLink`（`<a>`、`<button>`、`renderLink` 三種）                        | unit；keyboard-browser 真實點擊                                                                                                    |
| AC-03 | 已實作               | `isInteractiveTarget` 排除連結本身                                               | unit（含突變）；keyboard-browser                                                                                                   |
| AC-04 | 已實作               | `isInteractiveTarget`（內層控制項、portal）                                      | unit（actions 按鈕、內容區連結、`ConfirmDialog`）；story play                                                                      |
| AC-05 | 已實作               | 修飾鍵／非主鍵／`getSelection()` 檢查，不呼叫 `preventDefault`                   | unit（四修飾鍵、button 1、選取文字、`defaultPrevented`）                                                                           |
| AC-06 | 已實作               | Card 不可聚焦；原生 `<a>` 的 Enter                                               | keyboard-browser（Tab 順序、Card 從不取得焦點、Enter 一次）                                                                        |
| AC-07 | 已實作               | `focusRingCardLink`；卡內連結 `outline-none`                                     | style-browser（solid／2px／offset 2px／ring 色；連結 none；滑鼠點擊無外框）                                                        |
| AC-08 | 已實作               | `has-[.arkite-card-link]:cursor-pointer`／`transition-shadow`／`hover:shadow-md` | style-browser（cursor、hover 陰影＝`onClick` 卡片＝`shadow-md`、一般卡片無）                                                       |
| AC-09 | 已實作               | story `LinkCard`                                                                 | storybook（axe 0 violation、play）；`a11y-overrides` 的 `EXPECTED` 未改                                                            |
| AC-10 | 已實作               | 不傳 `active`；`className` 含 `arkite-card-link` 與 consumer class               | unit（`renderLink` 參數鍵、class、代理）                                                                                           |
| AC-11 | 已實作               | `inCard` 為 false 時 `focusRing` 與 `warnUsage`                                  | unit（class、警告一次、production 不警告）；style-browser（自己的外框 solid）                                                      |
| AC-12 | 已實作               | `action == null` → 回傳 `children`＋警告                                         | unit                                                                                                                               |
| AC-13 | 已實作               | `onClick` 路徑未改（只在最前面加 dev 檢查）                                      | 既有 `Card.test.tsx` 區塊、`click-filtering.acceptance.test.tsx`、Tree AC-32 不改即通過                                            |
| AC-14 | 已實作               | dev 檢查＋`warnUsage('Card','nested-interactive')`；`onClick` 優先、不代理       | unit（警告一次、訊息指向 `CardLink`、production 不警告、無互動後代不警告）                                                         |
| AC-15 | 部分實作（見偏離 1） | 根元素只多 Design 3.1 的 class；沒有 role／tabindex／代理                        | unit（`outerHTML` 對 `e58f2fc` 基準）；既有斷言一條被收窄                                                                          |
| AC-16 | 已實作               | class 由 CSS 判斷、無 state；SSR 第一次輸出即正確                                | unit（`renderToString` 含 `<a class="… arkite-card-link …">`、根元素無 role、`hydrateRoot` 無 `console.error`／recoverable error） |

## 下一步

- orchestrator 決定偏離 1；之後依 Plan 以 `--no-ff` 合併進整合分支（建議順序 S3 → S1 → S2），合併後在整合分支重跑 `verify:treeshake` 記錄累計值。
- 與 S2 的已知衝突點：`src/utils/focus.ts`（S2 移除 `focusRingOnAccent`）、`focus-source-scan.ts` 的 `FOCUS_RECIPES`（S1 加一項、S2 減一項）；後合併者手動保留雙方。
- S4：`DESIGN.md`（「Whole card/row clickable」、「Clickable containers」、focus 一節的 `CardLink`）、`MIGRATION.md`、changeset；`api-report.txt`／`llms*.txt` 以 S4 重產為準。
