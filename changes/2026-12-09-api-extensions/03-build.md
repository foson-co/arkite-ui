# 03 Build：第二批公開 API 擴充

based_on_proposal_revision: 4
based_on_design_revision: 4
based_on_plan_revision: 4

- Repository：`arkite-ui`，整合分支 `feat/0.26`（已含 change A、storybook 清理、change D、change C）
- 每個 slice 在獨立 git worktree 開發，以 `--no-ff` 合併回整合分支；未 push
- 本檔由 S6 匯整；S1 到 S5、S7 的內容依 orchestrator 提供的紀錄寫入

## 進度

| 切片     | 狀態 | 分支（起點）             | Commit                                                                 | 合併            | AC                         |
| -------- | ---- | ------------------------ | ---------------------------------------------------------------------- | --------------- | -------------------------- |
| S1       | 完成 | `feat/b-s1`（`7ea57fb`） | `1ea0e25`、`2e05361`                                                   | `1b1f366`       | AC-01 到 AC-19、AC-96      |
| S2       | 完成 | `feat/b-s2`              | `73a188b`、`ed66e76`、`51b4f85`、`878131e`、`4469f95`、`c2515b0`       | `1b1f366`       | AC-20 到 AC-35             |
| S2 補正  | 完成 | `fix/b-s2-baseline`      | `67af0e9`                                                              | `e273805`       | AC-21（interaction 基準）  |
| S3       | 完成 | `feat/b-s3`              | `b8248aa`、`451c243`、`477a656`、`dfb2e4b`                             | `64e06a2`       | AC-40 到 AC-50、AC-63 部分 |
| S4a、S4b | 完成 | `feat/b-s4`              | `ce22462`（S4a）、`26b6a9c`（S4b）                                     | `1b1f366`       | AC-60 到 AC-66             |
| Design 3 | 完成 | —                        | `60c61e1`                                                              | `59f6adc`       | —                          |
| S5       | 完成 | `feat/b-s5`（`59f6adc`） | `077baa6`（`getAXName`）、`50273ff`（helper）、`570c22e`（`Combobox`） | `c2ac5f9`       | AC-70 到 AC-79、AC-97      |
| S7       | 完成 | `feat/b-s7`（`50273ff`） | `0739d61`、`a2d4cda`、`637dccd`                                        | `f5ad8a3`       | AC-90 到 AC-95             |
| S6       | 完成 | `feat/b-s6`（`f5ad8a3`） | 見 `git log f5ad8a3..feat/b-s6`                                        | 待 orchestrator | AC-80 到 AC-86、AC-63 確認 |

合併順序：S1、S2、S4 合併至 `1b1f366`；S3 至 `64e06a2`；Design rev 3 至 `59f6adc`；S5 至 `c2ac5f9`；S2 補正至 `e273805`；S7 至 `f5ad8a3`。S6 開工後 orchestrator 要求把整合分支新頂端（含 change D round 01 修正，`5fd20fe`）merge 進 `feat/b-s6`。

## Baseline

S6 開工前於 `f5ad8a3`（工作樹乾淨）：

| 指令                          | 結果                                                                                                                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm lint`、`pnpm typecheck` | 通過                                                                                                                                                                                                                           |
| `pnpm test`（`unit`）         | 138 檔，2 失敗：`api-surface.test.ts`（`api-report.txt` 待 S6 重產，預期）、`live-region.acceptance.test.tsx` 的 change D AC-04（`Alert` 關閉鈕 zh-TW 斷言「Dismiss」，被本 change D28 取代，見「跨 change 調整」）；2228 通過 |

## 實作決策與偏離

S1 到 S5、S7（各 slice 回報）：

1. **S1**：`toggleExpand` 讀 render 當下的展開集合（Design 3.1）。
2. **S2**：`sr-only` 狀態文字前的空白放在 span 外（名稱計算會修剪元素文字）；說明／提示的 id 只在步驟可互動時產生；JSDoc 措辭避開 `focus-source` 的誤判；內部型別 `ItemRenderLink`；不加 `list-none`（preflight 已重設清單符號）；連結不加 `text-link` 顏色。
3. **S2 補正**（`67af0e9`）：`interaction-baseline` 對 `Steps` 改以 `STRUCTURAL_DELTAS` 記錄 `<ol>`／`<li>` 差異，fixture 不重產（已以突變確認會失敗）。
4. **S3**：新增內部 `useHasMounted`；`AnimatedModal`／`AnimatedDrawer` 在 `keepMounted` 時不經 `AnimatePresence`；`Drawer` 在 transitionend 之後才進入 `hidden`。結構測試的差異由 orchestrator 在合併時（`64e06a2`）改成 `ALLOWED_DELTAS` 項目（`CollapsibleSection` AC-43；`ConfirmDialog` h2 AC-62）。
5. **S4**：`i18n-literals.test.ts` 的 `ALLOWED` 為 `[]`（change D 為 `Alert`「Dismiss」留的暫時例外已移除）。AC-80 的清單漏列 `EmptyStatePresetProps`、`ErrorStateProps`（繼承 `headingLevel`），報表出現這兩行屬預期。
6. **Design rev 3**：S5 第一次 spike 中，彈出內容以 `aria-labelledby` 指向 trigger 時 Chromium 名稱為目前值（accname 2E），回 Design 改用隱藏 `title` span（`60c61e1`）。
7. **S5**：`getAXName` browser command（CDP；以暫時 data 屬性加 `DOM.getDocument` pierce 定位節點）；型別擴充放在 `src/test-commands.ax.ts`（tsconfig 只含 `src`）；label 文字讀取移到 `src/utils`，加 trigger 命名 helper。`Open` story 用自訂 play。
8. **S7**：沒有任何命名 props 時保留 change D 的 DOM。orchestrator 調整 Plan：`CalendarRange` story 的 `aria-label` 改為「Stay」（AC-93 只涵蓋無命名 props 的情況）。

S6：

9. **`DESIGN.md`**：「Whole card/row clickable」改 `Card onClick`（全檔不再有 `Card interactive`）；Selected 一節新增 `Steps` 條目（`aria-current="step"`、狀態文字、圓點圖示），並把 `Steps` 從「Unchanged and already shaped」移除；API conventions 新增 `keepMounted`（D7 語意、對話框 SSR／hydration 不渲染、`[hidden]` preflight 需求、`TabsContent` `forceMount` 為棄用別名、Radix／cmdk 的 `forceMount` 是上游 props）與 `headingLevel`（`CardHeader`／`EmptyState` 預設 3、`Alert` 預設非標題、`CollapsibleSection` 給了才有、對話框標題一律 `<h2>`）；`x`／`onXChange` 一條加註 `DataTable` `expandedRows`／`onExpandChange` 為已接受的例外；`FormControl` 清單加入 `Combobox` 與 `DateRangePicker variant="calendar"`；值域例外加入 `Steps` 的進度軸。
10. **`Accessibility.mdx`**：Plan 寫 S6 不改此檔，但「Every built-in string」一列仍寫「one listed exception … Alert dismiss button's "Dismiss"」，S4b 移除例外後已不正確，改為「(no exceptions)」。只改這個括號。
11. **`.changeset/api-extensions.md`**（minor）與 **`MIGRATION.md`**（`v0.25.x → v0.26.0` 下新小節，不重複標題；17 列改變表、#22 與 #25 改寫範例、需要處理的情況）。
12. **生成檔**：`api-report.txt` 以 `vitest -u` 重產、`llms-full.txt` 由 `pnpm build` 重產（含 `DESIGN.md` 與 API 報表差異）；`llms.txt`、`bundle-isolation.txt` 無差異。

## 跨 change 調整（S6，orchestrator 要求）

- **`src/components/toast/live-region.acceptance.test.tsx`**（change D 驗證者寫的 AC-04「不得改變」：`Alert` 關閉鈕在 en 與 zh-TW 都是「Dismiss」，「left to change B」）在整合分支失敗：本 change D28／AC-65 把關閉鈕改讀 `alert.dismiss`（zh-TW「關閉」），屬閘門 A 已確認的取代。處理：只收窄這一條斷言，改為英文仍是「Dismiss」、zh-TW 等於 `zhTW.alert.dismiss`、覆寫 `alert.dismiss` 時以它為名且 `toast.close` 覆寫不影響；註解引用 api-extensions D28、AC-65。同檔其他測試未動。commit `c5f99ac`。

## AC-80 的預期差異註記

- `api-report.txt` 差異（+36／−4 行）與 AC-80 列舉一一對應，另有 `EmptyStatePresetProps`、`ErrorStateProps` 的 `headingLevel`（繼承，見偏離 5）與 `value DataTable` 解構參數清單的對應更新。
- `StepsStatus` 在報表中是 `type StepsStatus = StepsStatus`（不展開 union），所以看不到新增的兩值；`StepsProps` 的基底型別改變只反映在 `value Steps` 的 `RefAttributes<HTMLOListElement>`。
- `AnimatedModalProps`／`AnimatedDrawerProps` 屬 `@arkite-ui/core/motion`，不在 `api-report.txt`。以 build 後的 `dist/motion.d.ts` 確認兩者都有 `keepMounted?: boolean`（第 25、56 行）。
- 沒有任何匯出被移除或改名（`verify:treeshake` AC-15：`.` 211 個名稱與 `api-report.txt` 一致，`./motion` 5 個）。

## 收尾檢查（S6）

| 指令                                               | 結果                                                                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check` | 通過                                                                                                                                                                      |
| `pnpm build`                                       | 通過；`llms-full.txt` 重產並提交，`llms.txt` 無差異                                                                                                                       |
| `pnpm verify:treeshake`                            | PASS。full 75,544 B（上限 77,000，98.1%）；button-only 10,908 B；lazy-route 11,636 B；motion 13,950 B；AC-05 211 個 export、39 組與 `bundle-isolation.txt` 相同；I-8 通過 |
| `pnpm verify-changesets`                           | 通過（6 通過、3 個環境警告、0 失敗）                                                                                                                                      |
| `pnpm test`（`unit`）                              | 137 檔全過（2 skipped）：2263 通過、19 skipped（含 `api-surface`、`focus-source`、`a11y-overrides`、`i18n-literals`、`live-region.acceptance`、各結構測試）               |
| `keyboard-browser`                                 | 17 檔、140 通過                                                                                                                                                           |
| `style-browser`                                    | 22 檔、711 通過                                                                                                                                                           |
| `storybook`                                        | 全部：90 檔、451 通過、0 失敗                                                                                                                                             |
| `check-changes changes/`                           | 15 個 change，0 錯誤                                                                                                                                                      |

## 收斂比對（S6）

| AC    | 狀態   | 說明                                                                                                       |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------- |
| AC-80 | 已實作 | `api-report.txt` 重產；差異見上方註記；`Animated*` 的 `keepMounted` 以 `dist/motion.d.ts` 確認             |
| AC-81 | 已實作 | `pnpm build` 重產 `llms-full.txt`；`llms.txt`、`bundle-isolation.txt` 無差異                               |
| AC-82 | 已實作 | `.changeset/api-extensions.md`（minor），涵蓋 AC-82 列的每一項；`pnpm verify-changesets` 通過              |
| AC-83 | 已實作 | `DESIGN.md` 見偏離 9                                                                                       |
| AC-84 | 已實作 | `MIGRATION.md` `v0.25.x → v0.26.0` 下新小節，內容同 changeset                                              |
| AC-85 | 已實作 | `focus-source.test.ts` 通過，例外表未動                                                                    |
| AC-86 | 已實作 | `a11y-overrides.test.ts` 未動且通過；`storybook` project 0 失敗                                            |
| AC-63 | 已實作 | `CollapsibleSection`（S3）、`EmptyState`／`ConfirmDialog`（S4a）、`Alert`（S4b）型別斷言皆在 `unit` 中通過 |

## 範圍外發現

- `.storybook/preview.ts` 的 `a11y.test: 'error-based'` 不是 addon 的有效值（靠預設分支運作），S5 回報，未處理。

## 下一步

交 orchestrator 合併 `feat/b-s6` 到 `feat/0.26`；README 狀態維持 `implementing`，由 orchestrator 推進到 Verify。

## round-01 FIX 修正

- 依據：`04-verify/round-01-fix.md`（F1、F2）
- 分支：`fix/b-round01`，從 `9a50954`（`feat/0.26`，含 verify/b 的驗收測試與 C 的 round-01 修正）開出；worktree 為隔離的 agent worktree；未 push
- Commit：`a20b544`（修正＋測試）、本段紀錄另一個 commit
- Baseline（`9a50954`）：`lint`、`typecheck` 通過；`pnpm test` 148 檔通過（9 skipped），2479 通過、1 expected fail（即 F2 的 `it.fails`）、84 skipped

### F1：只有 `id`、沒有 `<label>` 時不自我參照

- `resolveTriggerNaming` 新增輸入 `hasLabel`：只有 `aria-label`，或「`id`＋`hasLabel`」才輸出 `"<triggerId> <valueId>"`；`id` 而沒有 label 時與「沒有標籤來源」同一格，輸出 `valueId`
- 新增內部 hook `src/utils/use-has-label.ts`（`useHasLabel(ref)`，不從 entrypoint export）：state 初值 `false`，在 `useIsomorphicLayoutEffect`（無 deps，每次 commit 後）讀 `ref.current?.labels?.length`；值沒變時 setState 會 bail out。server 與 client 首次 render 都是 `false`，所以 SSR HTML 與 hydration 一致（值優先的基準形式），label 存在時在 hydration 後、paint 前升級為自我參照
- `Combobox`、`DateRangePicker`（calendar；ref 與 hook 放在元件頂層，不在 `variant` 分支裡呼叫）、`TenantSwitcher` 傳入 `hasLabel`
- 實作層決策：`DateRangePicker` calendar 與 `TenantSwitcher` 原本在 `aria-labelledby === valueId` 時連 `id` 一起拿掉（回到基準 DOM）。現在 consumer 的 `id` 一律留在 trigger：label 偵測靠 `<label for=id>` 找到 trigger，拿掉 id 就永遠偵測不到。因此「有 id、沒 label」的 trigger 是 `{ id }`、沒有 `aria-labelledby`，名稱仍是按鈕內容（基準行為）；`Combobox` 則是 `aria-labelledby={valueId}`（它本來就一直有 trigger id）
- 已知限制：label 是在元件 commit 後檢查；若 consumer 之後才加入／移除 `<label for>` 而本元件沒有重新 render，名稱要到下一次 render 才更新（`Combobox` 開啟 popup 也會觸發）
- 證據：`trigger-naming.acceptance.keyboard.test.tsx` 的三條 `review: id with no <label>` 由 `it.fails` 改為 `it`，在 `keyboard-browser`（CDP `getAXName`）通過；同檔與 `combobox/naming.acceptance.keyboard.test.tsx` 既有的 `<label for>`／`aria-label`／`aria-labelledby`／`FormControl`＋label 名稱測試全數仍通過。新增 `src/utils/use-has-label.test.tsx`（jsdom：有無 label 兩種屬性、三元件 `renderToString`→`hydrateRoot` 無 `console.error`／`onRecoverableError`，server HTML 不自我參照、hydration 後自我參照）；`trigger-naming.test.ts` 的 id 分支改帶 `hasLabel: true`，並補「id 無 label」一條

### F2：`Combobox` 改用 `useIsomorphicLayoutEffect`

- `Combobox` 讀 label 文字的 layout effect 改用 `src/utils/use-isomorphic-layout-effect.ts`
- `keep-mounted.ssr.acceptance.test.tsx` 的 `SSR console (review, Combobox)` 由 `it.fails` 改為 `it`；`date-picker/ssr.test.tsx` 的 `cases` 加入 `Combobox`、`Combobox, id, open`、`TenantSwitcher, id`、`DateRangePicker calendar, id`
- 全 `src/components` grep：產品碼已沒有直接呼叫 `useLayoutEffect`（剩下的都是註解）；其餘使用處（`nav-hint`、`use-layout-metrics`、`Table`、`PageHeader`、`DatePicker`）原本就用 isomorphic helper

### 突變

| 突變                                                             | 抓到的測試                                                                                                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger-naming.ts` 還原為 `present(ariaLabel) \|\| present(id)` | `keyboard-browser` 三條翻轉測試失敗（「台灣 台灣」「… ~ … … ~ …」「Acme Acme」）；`unit` 7 條（`use-has-label.test.tsx`、`trigger-naming.test.ts`）失敗 |
| `Combobox` 改回直接 `useLayoutEffect`                            | `keep-mounted.ssr.acceptance.test.tsx` 翻轉的一條＋`ssr.test.tsx` 兩條 Combobox case 失敗                                                               |

兩個突變都已還原（`git checkout`），工作樹乾淨。

### 收尾檢查

| 檢查                                                                 | 結果                                                                                                                        |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`prettier --check src`                | 通過                                                                                                                        |
| `pnpm test`（`unit`）                                                | 149 檔通過（9 skipped）：2493 通過、84 skipped、0 expected fail                                                             |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 48 檔、986 通過                                                                                                             |
| `storybook`（全跑）                                                  | 90 檔、451 通過、0 失敗                                                                                                     |
| `pnpm verify:treeshake`                                              | PASS。full 75,619 B（上限 77,000，98.2%；S6 時 75,544）；button-only 10,908；lazy-route 11,636；motion 13,950。生成檔無差異 |

### 收斂比對

| 項目 | 狀態   | 說明                                                                |
| ---- | ------ | ------------------------------------------------------------------- |
| F1   | 已實作 | 三元件；SSR／hydration 一致；三條 CDP 翻轉測試通過                  |
| F2   | 已實作 | `Combobox` 改用 isomorphic helper；SSR 測試翻轉並加入 node SSR 測試 |

### 回報上游

- Design 3.6 的演算法表沒有「有 `id`、沒有 `<label>`」這一格（verifier 已指出）。本修正依 I-5／I-9 的意圖實作（退回值名稱），表格本身未改，交 orchestrator 決定是否回寫 Design
- changeset／`MIGRATION.md` 文字（「`<label for>` 對應 `id` 也可以」「不傳這些 props 時名稱不變」）與新行為一致，未修改
