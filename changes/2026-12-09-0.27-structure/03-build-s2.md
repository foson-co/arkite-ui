# 03 Build — S2：`Tree` APG Tree View

based_on_proposal_revision: 1
based_on_design_revision: 2
based_on_plan_revision: 2

> 2026-12-09 S4 重新確認：Design／Plan 升為 revision 2（使用者 2026-12-09 核准）；revision 2 的 (2)、(3) 即本切片偏離 1 與實作決策 1 的處理，內容不需變更。

- 分支：`build/structure-s2`，起點 `717a747`（`feat/0.27`，閘門 A 已通過）；獨立 git worktree；未 push、未 merge
- 分支名依 orchestrator 指示，不是 Plan 寫的 `feat/0.27-s2`
- 範圍：只做 S2（AC-20 到 AC-41）。S1、S3、S4 的檔案沒有動

## Commit

| #   | SHA       | 內容                                                                                                                                                                                                                                       |
| --- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `f739392` | `getAXName` 的 `{ properties: true }` 選項＋self-check（靜態 `treeitem` 讀得到 `level`／`checked`／`expanded`／`selected`）                                                                                                                |
| 2   | `d239f77` | `Tree.tsx` 結構、roving、按鍵狀態機與 ARIA；Plan 表列的既有測試改寫（每條「舊 → 新 → AC」都寫在 commit 訊息）；新 builder 測試 `Tree.apg.test.tsx`、`Tree.apg.keyboard.test.tsx`、`__fixtures__/tree-model.ts`；story `KeyboardNavigation` |
| 3   | `db3380d` | 移除 `focusRingOnAccent`、`focus-source-scan` 名單同步移除、`locale/types.ts` 的 `tree` JSDoc、AC-41 檢查                                                                                                                                  |

## Baseline（`717a747`，動手前）

`717a747` 和 `e58f2fc` 只差在 `changes/` 文件，`src/` 完全一樣。

| 指令                                                                                                                     | 結果                        |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `pnpm lint`、`pnpm typecheck`                                                                                            | 通過                        |
| `vitest --project unit`：`src/components/tree`、`card/click-filtering.acceptance.test.tsx`、`theme/focus-source.test.ts` | 5 檔、61 則通過             |
| `vitest --project keyboard-browser`：`src/components/tree`、`test-commands.ax.keyboard.test.tsx`                         | 3 檔、12 則通過             |
| `vitest --project style-browser`：`focus-composite.style.test.tsx`、`link-selected.style.test.tsx`                       | 2 檔、124 則通過            |
| `vitest --project storybook`：`Tree.stories.tsx`                                                                         | 4 則通過（axe 0 violation） |
| `pnpm build`＋`verify-tree-shaking.mjs --scenario full`                                                                  | **75,619**／77,000，PASS    |

機器上同時有其他 builder 在跑，所以依指示只跑相關測試，沒有跑全套 baseline。

## 收尾檢查（`db3380d`）

| 指令                                                                                             | 結果                                                                                                                                |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`；所有變更檔 `prettier --check`                                     | 通過                                                                                                                                |
| `pnpm test`（`unit` 全套）                                                                       | 154 檔通過、11 檔略過；2550 則通過、131 則略過                                                                                      |
| `vitest --project keyboard-browser`：`src/components/tree`、`test-commands.ax.keyboard.test.tsx` | 23 則通過                                                                                                                           |
| `vitest --project style-browser`：`focus-composite`、`link-selected`                             | 124 則通過                                                                                                                          |
| `vitest --project storybook`：`Tree.stories.tsx`                                                 | 5 則通過（含 `KeyboardNavigation`），axe 0 violation                                                                                |
| `pnpm build`＋`node scripts/verify-tree-shaking.mjs`                                             | PASS；`full` **75,878**；`button-only` 10,908、`lazy-route` 11,636、`motion` 13,950（都沒變）；`bundle-isolation.txt` 相符（AC-05） |
| `pnpm ci:react19`（`typecheck:react19`、`test:react19`、`keyboard:browser:react19`）             | 全部通過（keyboard 53 檔、1061 則）                                                                                                 |
| 生成檔                                                                                           | `pnpm build` 後工作樹乾淨：`api-report.txt`、`llms*.txt`、`bundle-isolation.txt` 都沒有差異（`api-surface.test.ts` 通過）           |

**預算**：`full` 邊際 **+259 gzip bytes**（75,619 → 75,878），上限 700、估計 +603。省下的部分：拿掉 `TreeCheckbox` 的 `<button>`／`aria-label`、展開鈕、`useLocale`，鍵盤邏輯收進一個 `switch`。

**突變抽查**（之後已還原）：把停點的祖先後備拿掉 → AC-36／AC-37 例舉與 AC-21 property 失敗；把勾選模式的 Space 改回選取 → AC-27 例舉、棄用別名案例與 AC-21 property 失敗。

## 實作決策

1. **`getAXName` 的 `properties` 只在要求時回傳**（`getAXName(selector, { properties: true })`）。Design 8 寫「只擴充回傳欄位，既有呼叫端不受影響」，但實際有十幾個既有測試用 `toEqual({ role, name, description })` 比對結果，一律多回傳一個鍵會讓它們全部失敗（S1、S3 的新測試也可能這樣寫）。改成 opt-in 一樣達到 Design 的目的，沒有改變任何契約。
2. **`aria-level` 從 `level + 1` 算**：內部 `level` 維持 0 起算，`paddingLeft: level * 24 + 8` 一個字都沒改（AC-38）。
3. **`TreeRow` 沒有 `parentKey` 欄位**：Design 列了這個欄位，但停點後備走 `parentMap`，ArrowLeft 走 DOM 的 `aria-level`，都用不到它，所以沒有加（省 bytes）。
4. **`aria-selected={isSelected || undefined}`**：jsx-a11y 的 `role-has-required-aria-props` 只看屬性有沒有寫，這樣寫可以過。ARIA 1.2 並沒有要求 `treeitem` 一定要有 `aria-selected`。self-check 測試的靜態標記用的是行內 `eslint-disable`，有附理由。
5. **兩個 `aria-hidden` span 的 `onClick` 不需要 `eslint-disable`**：jsx-a11y 會略過對輔助科技隱藏的元素，所以換成一般註解說明鍵盤路徑。
6. **按鍵處理放在 `TreeNodeRow`**：寫成單一 `switch`，最後統一 `preventDefault()`、`next?.focus()`。只有 `default` 分支會 `return`、不取消預設動作（Design 3.2 的「其他」）。
7. **測試分工**：Plan 列的 `Tree.apg.test.tsx`、`Tree.apg.keyboard.test.tsx` 是 builder 的實作測試（含 orchestrator 指定的 fast-check 與 CDP），驗收測試（`*.acceptance.*`）仍留給獨立驗證者。參考模型放在 `src/components/tree/__fixtures__/tree-model.ts`（`.ts`，不會被 `focus-source-scan` 掃到），只從資料算，不讀 DOM。

## 偏離 Plan 之處（請 orchestrator 確認）

1. **`src/theme/link-selected.style.test.tsx`「have no bar — at rest, hovered, or focused」**：Plan 對這個檔只允許改 `aria-selected="false"` 的斷言。但這個測試用 `tabTo(row('API'))` 讓非選取列取得鍵盤焦點；roving 之後每棵樹只有一個 Tab 停點（AC-20），Tab 到不了 `API`，測試必然失敗（`Tab did not reach the target`）。改法只動「怎麼把焦點送過去」：先 `tabTo(row('Guide'))`（停點），再用真實 `{ArrowDown}` 移到 `API`，並斷言焦點在它上面且符合 `:focus-visible`。這個測試原本的 bar、陰影、邊框斷言都沒動。這是 Plan 的測試改寫清單漏列，不是規格衝突。
2. **`DESIGN.md` 沒有改**：Design 3.3 要求「同步移除 `DESIGN.md` 對應描述」，但 Plan 的檔案重疊表規定 `DESIGN.md` 只由 S4 改，所以照 Plan 留給 S4。待改處：`DESIGN.md` 第 95 行「**Two other colors.**」還在描述「selected `Tree` row 的 expand button 以 `accent-foreground` 畫框」，要改成只剩 `ImageUpload` 一處。
3. **`MIGRATION.md`、changeset 沒有改**：Plan 把它們指派給 S4（AC-63、AC-64）。S4 要寫進遷移說明的 S2 行為變更：Tab 順序（一棵樹一個停點）；勾選框不再是 `role="checkbox"`、展開鈕不再是 `role="button"`（兩者都是 `aria-hidden` 的 span）；`aria-checked` 移到 `treeitem`；不再輸出 `aria-selected="false"`；勾選模式下 Space 改成切換勾選；新增 `aria-level`／`setsize`／`posinset`；`tree.expand`／`collapse`／`toggle` 不再讀取。consumer 測試的改寫寫法見 Design 5。

## 延期

- 無。type-ahead 與 `*` 依 D15 不在本 change。

## 收斂比對（AC-20 到 AC-41）

| AC    | 狀態   | 實作／證據                                                                                                                                                                   |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-20 | 已實作 | `tabStopKey` 推導＋`tabIndex={tabStop ? 0 : -1}`；`Tree.apg.test.tsx`「Tab stop」區塊                                                                                        |
| AC-21 | 已實作 | `Tree.apg.test.tsx` 的 operation-sequence property（jsdom，120 runs，每步比對參考模型的可見列、D13 停點、焦點、回呼次數）；`Tree.apg.keyboard.test.tsx` 用真實輸入跑 12 runs |
| AC-22 | 已實作 | `onKeyDown` 的 ArrowDown／ArrowUp（不循環、`preventDefault`）；unit＋真實按鍵                                                                                                |
| AC-23 | 已實作 | Home／End；unit＋真實按鍵                                                                                                                                                    |
| AC-24 | 已實作 | ArrowRight：收合時展開（`onExpandChange` 一次）、已展開時進入第一個子節點、葉節點不動；受控但沒有 `onExpandChange` 時畫面不變                                                |
| AC-25 | 已實作 | ArrowLeft：已展開時收合，否則往上找 `aria-level` 少 1 的項目（父節點），收合的根節點不動                                                                                     |
| AC-26 | 已實作 | Enter 選取；非勾選模式的 Space 也選取                                                                                                                                        |
| AC-27 | 已實作 | 勾選模式 Space → `onCheck`（`handleCheck`）；與點勾選框的回呼參數比對相同；棄用別名照舊警告；`preventDefault`（真實瀏覽器以 `defaultPrevented` 驗證）                        |
| AC-28 | 已實作 | disabled：可聚焦、Enter／Space 不作用但仍 `preventDefault`、可移動與展開收合                                                                                                 |
| AC-29 | 已實作 | `e.target !== e.currentTarget` 時直接 return；0.26.0 AC-34 的測試原樣通過                                                                                                    |
| AC-30 | 已實作 | `aria-level`／`setsize`／`posinset`；fast-check 對參考模型（150 runs）；Chromium `level`（CDP）                                                                              |
| AC-31 | 已實作 | `aria-selected` 只在選取時輸出；`aria-expanded`、`aria-disabled` 不變                                                                                                        |
| AC-32 | 已實作 | 勾選模式的 `aria-checked` true／false／mixed；fast-check 對 `getCheckState` 的參考值（100 runs）；Chromium `checked`；沒有 `role="checkbox"`；勾選框 `aria-hidden`           |
| AC-33 | 已實作 | Tree 自己產生的子元素都不符合 `INTERACTIVE_SELECTOR`、沒有 `tabindex`；Chromium 的名稱只有 label；axe `nested-interactive` 0                                                 |
| AC-34 | 已實作 | 真實 Tab／Shift+Tab，勾選與非勾選兩種模式                                                                                                                                    |
| AC-35 | 已實作 | `onFocus` 更新停點；點 label 會選取並聚焦；展開符號、勾選框只處理自己的動作；label 內的控制項不選取（0.26.0 測試改寫後通過）                                                 |
| AC-36 | 已實作 | 祖先後備；樹內的 ArrowLeft 或點擊收合時焦點留在祖先上；外部收合只移停點，`focus` 沒有被呼叫（jsdom 與真實瀏覽器）                                                            |
| AC-37 | 已實作 | `data` 刪掉停點後依後備規則選新停點，不丟錯                                                                                                                                  |
| AC-38 | 已實作 | 狀態 API 程式碼沒動；Plan「不得改」欄的斷言原樣通過；`paddingLeft`、選取列的 class 不變；`api-report.txt` 沒有差異                                                           |
| AC-39 | 已實作 | `KeyboardNavigation` story（play：ArrowRight 展開 → 進入子節點 → Space 勾選）；五個 Tree story 的 axe 都是 0；`a11y-overrides` 沒改                                          |
| AC-40 | 已實作 | `focus-composite` 的「Tree item (checkable)」：外框 2px solid、ring 色、offset 0（`focusRingTight`）；點勾選框時沒有外框；`link-selected` 的選取列量測通過                   |
| AC-41 | 已實作 | `locale/types.ts` 的 JSDoc；en／zh-tw 三個鍵都在；`focusRingOnAccent` 已移除，`focus-source-scan` 名單同步                                                                   |

## 下一步

- orchestrator 決定上面「偏離 Plan 之處」第 1 點能不能接受；第 2、3 點交給 S4
- 獨立驗證者撰寫 AC-20 到 AC-41 的驗收測試
- 合併回 `feat/0.27` 後，在整合分支重跑 `verify:treeshake` 並記錄累計值
