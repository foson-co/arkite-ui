# 03 Build（S4）：文件、生成檔、changeset、預算總結

based_on_proposal_revision: 1
based_on_design_revision: 2
based_on_plan_revision: 2

- 切片：S4（AC-60 到 AC-66），在整合分支 `feat/0.27` 上做（起點 `f621a41`：已合入 bundle-budget、popup-name-portal-ssr S1／S2、本 change S1／S2／S3）。主工作目錄、沒有其他 agent 同時執行；未 push、未 merge
- 同一輪另做：popup-name-portal-ssr 的 S3（見該 change 的 `03-build-s3.md`）、bundle-budget 的整合重產（見該 change 的 `03-build.md`「整合」）、本 change 的 Design／Plan revision 2（使用者 2026-12-09 核准）

## Commit

| SHA       | 內容                                                                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `897eb29` | Design／Plan revision 2（AC-15 例外、`link-selected` 改寫補列、`getAXName` opt-in）；S1 到 S3 build 紀錄的 `based_on` 重新確認為 2                  |
| `61144bc` | `bundle-sizes.txt` 以 `--scenario export-sizes --update-snapshot` 重產；`.gitlab-ci.yml` treeshake 註解補 `bundle-sizes.txt`（job 定義不動）        |
| `721ee55` | `DESIGN.md`、`MIGRATION.md`、`src/stories/docs/Accessibility.mdx`；`llms-full.txt` 由 `pnpm build` 重產                                             |
| `f65a8f5` | `Accessibility.mdx` 修正：我寫的 `"<field name> …"` 被 MDX 當成 JSX，Storybook 無法索引、第一次全套回歸的所有 vitest project 都起不來；改成文字敘述 |
| `4eb4984` | `.changeset/structure-0-27.md`（minor）、`.changeset/popup-name-portal-ssr.md`（minor）                                                             |
| 本檔      | 本紀錄與三個 change 的 README status                                                                                                                |

## Baseline（`f621a41`，動手前）

| 指令                                   | 結果                                                                                                                                                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`          | 通過                                                                                                                                                                                                           |
| `pnpm build`                           | 通過                                                                                                                                                                                                           |
| `node scripts/verify-tree-shaking.mjs` | **FAIL（預期）**：只有 `export-sizes` 情境——`SZ-1 no line for CardLink`、`SZ-2 shrank (snapshot stale): Tree 14,682 → 11,476`（快照是 bundle-budget 以 `717a747` 產生的）。其餘情境全過；`full` 76,439／87,000 |

全套測試沒有在 baseline 跑：S4 不動 `src/` 程式碼，收尾時一次跑全套（見下）。

## 實作

- **`DESIGN.md`**（AC-60）
  - 選型表「Whole card/row clickable」：導覽或卡片內有自己的按鈕 → `CardLink`；整卡單一動作且內無控制項 → `Card onClick`；表格列 → `DataTable onRowClick`。
  - 選型表新增「Count or dot on a tab」：`TabsTrigger badge`／`badgeLabel`，badge 是描述、不在名稱裡。
  - 「Clickable containers」：原「A clickable `Card` should not contain interactive elements」改寫為 `CardLink` 的用法、代理點擊（D6：主鍵、無修飾鍵、沒有選取文字；內層控制項與 portal 不代理）、`renderLink` 必須套用 `className`、一張卡一個、巢狀卡片不支援、`onClick` 卡片不代理、卡外的 `CardLink` 警告、可點 Card 內含互動後代的 dev 警告。
  - 新段落「`Tree` follows the WAI-ARIA APG Tree View」：單一停點、方向鍵／Home／End、Enter 選取、勾選模式 Space、`aria-checked` 在 `treeitem`、勾選框與展開符號 `aria-hidden`、不輸出 `aria-selected="false"`、`aria-level`／`setsize`／`posinset`、收合時停點移到可見祖先、「label 內不建議放控制項」。
  - Focus 一節：「Two other colors」改為「One other color」（只剩 `ImageUpload`，註明 v0.27.0 前 Tree 展開鈕是第二處）；新增「`CardLink`: the Card draws the frame」。
  - API conventions 的 `keepMounted` 一句：屬 popup-name-portal-ssr AC-43（見該 change 紀錄）。
  - 預算段落（「whole library stays under 87 kB」）沒有動（Plan 的檔案重疊：預算 change 負責）。
- **`MIGRATION.md`**（AC-64）：新增 `## v0.26.x → v0.27.0`。本 change 的小節含 Tree 行為變更表（9 列：Tab 停點、方向鍵、Enter／Space、`role="checkbox"` 消失改看 `aria-checked`、展開鈕不再是 `button` 與 locale 鍵不再讀、`aria-selected="false"` 不再輸出、新 `aria-*`、外部收合的停點後備、外框改由 `treeitem` 畫）與測試改寫範例（`getByRole('checkbox', { name })` → `getByRole('treeitem', { name })`＋`aria-checked`、Space、ArrowRight）；`Card onClick` → `CardLink` 範例（導覽卡片＋右上角「設定」深連結按鈕，`renderLink` 包 router `Link`）；`TabsTrigger` children 裡的 `Badge` 移到 `badge`（含圓點＋`badgeLabel`）；S3 builder 交辦的「有 `aria-describedby` 沒有 badge 時屬性在 `outerHTML` 的位置移到最後」給做字串快照的 consumer；`Card` 根元素多三組 `has-[.arkite-card-link]:…` class。
- **`src/stories/docs/Accessibility.mdx`**：APG 鍵盤列加 Tree；Clickable containers 列加 `CardLink` 代理；Known limits「Two places use another frame color」改為一處。
- **`.changeset/structure-0-27.md`**（AC-63）：minor；列 AC-62 的新增 API（`CardLink`、`CardLinkProps`、`TabsTriggerProps.badge`／`badgeLabel`）與 D22 的行為變更（Tree 的 Tab 順序、勾選框 role、`aria-selected="false"`、勾選模式 Space、展開鈕、Card 內 `CardLink` 的外框與 `has-[…]` class、`aria-describedby` 屬性位置）。
- **生成檔**（AC-62）：`pnpm build` 重產；`llms-full.txt` 只多 `DESIGN.md` 的改動；`api-report.txt`、`llms.txt` 在 S1／S3 合併時已是最終形，S4 重產後沒有差異。`api-report.txt` 對 `e58f2fc` 的差異只有 `type CardLinkProps`、`value CardLink`、`TabsTriggerProps` 的 `badge?`／`badgeLabel?`（12 行新增、0 刪除）。

## 實作層決策

1. **兩個 change 共用一個 `## v0.26.x → v0.27.0` 小節**：本 change 與 popup-name-portal-ssr 都要求新增同名小節（AC-64、該 change AC-43），以兩個 `###` 分開，與 v0.26.0 一節的寫法相同。
2. **changeset 每個 change 一個**（與 0.26.0 的 `a11y-naming-click.md`、`a11y-remaining.md` 相同），不合併；bundle-budget 既有的 patch changeset 不動。
3. **遷移範例的 `Badge`** 寫 `<Badge variant="count">3</Badge>`：`Badge` 沒有 `count` prop，數字是 `children`（`max` 才是 prop）。圓點範例用一個 `span`，不用 `StatusDot`（其 `status` 只有 online／offline／busy／away，語意不合）。
4. **`DESIGN.md` 的 Tree 段落放在「Clickable containers」之後**，不放選型表：選型表一格放不下鍵盤模型，且 Tree 的點擊過濾規則就在同一節。

## 預算（AC-65）

| 情境          | v0.26.0（`e58f2fc`） | 整合後（`4eb4984`） | 上限   |
| ------------- | -------------------- | ------------------- | ------ |
| `full`        | 75,619               | **76,439**          | 87,000 |
| `button-only` | 10,908               | 10,908              | 15,000 |
| `lazy-route`  | 11,636               | 11,636              | 16,000 |
| `motion`      | 13,950               | 14,020              | 16,600 |

`full` 上限已由 bundle-budget change 改為 87,000（Plan 檔案重疊表：AC-65 讀為「≤ 新上限」）。本 change 三片各自對 `717a747` 的邊際：S1 +238（上限 400）、S2 +259（上限 700）、S3 +97（上限 180），合計 +594；整合後總增量 +820 另含 popup-name-portal-ssr 的 `DateRangePicker`、`useIsClient`（`motion` 的 +70 也來自它）。`bundle-isolation.txt` 對 `e58f2fc` 沒有差異（212 exports、39 組）。

## 全套回歸（`f65a8f5`＋未提交的 build 紀錄，機器空閒，一次跑完）

| 指令                                                        | 結果                                                                                                                                    |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                 | 通過                                                                                                                                    |
| `pnpm typecheck`                                            | 通過                                                                                                                                    |
| `pnpm format:check`                                         | 回歸當下失敗一檔：本紀錄的草稿尚未 prettier（與測試同時寫入）；format 後 `prettier --check` 通過，提交版本乾淨                          |
| `pnpm test`（`unit`）                                       | 157 檔通過、13 略過；2596 則通過、138 略過                                                                                              |
| `vitest --project keyboard-browser`                         | 29 檔、260 則通過                                                                                                                       |
| `vitest --project style-browser`                            | 26 檔、812 則通過                                                                                                                       |
| `vitest --project storybook`                                | 90 檔、454 則通過（axe 0 failure）                                                                                                      |
| `pnpm ci:react19`                                           | `typecheck:react19` ✓；`test:react19` ✓ 156 檔、2581 則；`keyboard:browser:react19` ✓ 55 檔、1072 則                                    |
| `pnpm verify:treeshake`                                     | PASS；button-only 10,908、lazy-route 11,636、full 76,439／87,000、motion 14,020；建置後 `api-report.txt`、`llms*.txt`、快照檔工作樹乾淨 |
| `./scripts/verify-changesets.sh`                            | 6 過、0 失敗、3 個環境警告（無 `.npmrc`、3 個待處理 changeset、版本等於最新 tag；與 0.26 相同）                                         |
| `/Users/wilson/ai-memory/shared/bin/check-changes changes/` | 18 個 lifecycle change，錯誤 0                                                                                                          |

第一次回歸（`4eb4984`）時 `unit`、`keyboard-browser`、`style-browser`、`storybook` 都在 2 秒內失敗：`MultipleIndexingError: Unable to index ./src/stories/docs/Accessibility.mdx`。原因是本切片的文件改動（不是整合衝突、也不是 flaky），`f65a8f5` 修正後重跑全綠。沒有 flaky 需要重跑。

## 收斂比對（AC-60 到 AC-66）

| AC    | 狀態   | 證據                                                                                                                                                                            |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-60 | 已實作 | `DESIGN.md`（`721ee55`）：選型表、Clickable containers、Tree 鍵盤段落、Tabs badge 列、focus 一節的 `CardLink` 與「One other color」                                             |
| AC-61 | 已實作 | S1 已完成（`Card` JSDoc 的選用規則、`CardLinkProps` 的 D6 範圍、`renderLink` 套 `className`、卡外行為）；S4 核對 `Card.tsx` 現行 JSDoc，未改                                    |
| AC-62 | 已實作 | `git diff e58f2fc -- api-report.txt`：只多 `CardLink`、`CardLinkProps`、`badge`、`badgeLabel`；`pnpm build` 後工作樹乾淨                                                        |
| AC-63 | 已實作 | `.changeset/structure-0-27.md` minor；`pnpm changeset status`：`@arkite-ui/core` minor；`verify-changesets` 見全套回歸                                                          |
| AC-64 | 已實作 | `MIGRATION.md` `## v0.26.x → v0.27.0` 第一個 `###`                                                                                                                              |
| AC-65 | 已實作 | `verify:treeshake` PASS，`full` 76,439 ≤ 87,000；`bundle-isolation.txt` 不變；邊際值見上                                                                                        |
| AC-66 | 已實作 | 上表全綠、`storybook` 0 失敗；`a11y-overrides.test.ts` 對 `e58f2fc` 無差異；`focus-source.test.ts` 的例外表只多 `card/Card.tsx`（`OUTLINE_ON_WRAPPER`），`tree/Tree.tsx` 無例外 |
