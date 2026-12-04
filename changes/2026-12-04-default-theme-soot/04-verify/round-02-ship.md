# 04 Verify round 02：預設主題改為「松煙」（局部重驗）

verdict: SHIP

based_on_proposal_revision: 1
based_on_design_revision: 1
based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build，也沒有參與 round 01 的修正。
- 日期：2026-12-04
- 範圍：只重驗 round 01 的 F-1、F-2 與修正 commit `e793e4e`（對 `1a88637` 的 diff）帶來的變動，加上全閘門複跑。其餘 AC 沿用 `round-01-fix.md` 的結論。
- 沒有修改產品程式碼、既有測試或任何 AC。突變只暫時改工作樹，逐一以 `git checkout` 還原。
- 本輪新增的驗收檔在 `04-verify/acceptance/`（`README.md` 的「Round 02 新增」一節）。

## 被驗證的版本

| 項目         | 值                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Commit       | `e0aa407`（分支 `feat/default-theme-soot`；未 push）。修正在 `e793e4e`，其後只有 change 的 README |
| 對照 tarball | npmjs 的 `@arkite-ui/core@0.23.1`，shasum 前 12 碼 `eb74cdc382fb`（與 round 01 相同）             |
| 本機環境     | macOS arm64、Node 25.9.0、Chromium 145.0.7632.6                                                   |
| 結束時工作樹 | 只多出／改動 `04-verify/` 下的產物；三個生成檔與 HEAD 無差異                                      |

## 裁決

**SHIP（可進閘門 B）。** round 01 的兩個必修項都已解，本輪沒有新的 FIX。

進閘門 B 時仍未結的事項，都不是程式或文件缺陷，驗證者不代為裁決：

| 項目                 | 狀態                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| AC-36（MR pipeline） | **未驗證**：分支未 push。`ac-status.json` 維持 `passes: false`                                                                       |
| AC-38                | **除待閘門 B 裁決的兩項外已滿足**（round 01 的 H-3：原生 `Select` 以 `Combobox` 代替；訂單頁為重組）。維持 `passes: false`，等人裁決 |
| H-1、H-2             | 與 round 01 相同，未變（AC-01 對 dark `--radius` 的措辭；`MIGRATION.md` 版本標題與發版順序）                                         |

`check-changes` 在 `status` 為 `verified` 以後不允許任何 AC 是 `passes: false`，所以 change 要標 `verified` 之前，AC-36 需要一次通過的 pipeline，AC-38 需要閘門 B 對 H-3 的裁決（接受的話以「行為不變」的修訂改措辭）。

## 1. F-1：巢狀覆寫 `--radius` 的敘述——已解

### 文件現在寫的

| 位置                                                                       | 敘述                                                                                                                                                                                                            |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DESIGN.md` 第 83 行、`llms-full.txt` 第 280 行                            | 三個 step 都在 `:root` 解析後繼承；巢狀覆寫對 `rounded-lg`／`md`／`sm` 都無效，只有直接讀 `var(--radius)` 的 CSS 看得到；要換圓角設在 `:root`（`<html>`）                                                       |
| `MIGRATION.md` 第 164 行、`ThemeSystem.mdx` 第 170–173 行                  | 同上                                                                                                                                                                                                            |
| `MIGRATION.md` 第 140 行、`ThemeSystem.mdx` 第 77–81 行、`violet.css` 檔頭 | 覆寫寫在 `violet.css` 之後的 `:root` 即可，`dark` 在 `<html>` 時 light／dark 都生效；`.dark` 那一行不動三個 utility；只有 `dark` 掛在巢狀元素且直接寫 `var(--radius)` 時讀到 `0.5rem`，那時才需一併覆寫 `.dark` |
| `src/theme/radius.style.test.tsx` 檔頭註解                                 | 三個 utility 都不會變                                                                                                                                                                                           |

### 獨立確認（Chromium，真實樣式表）

```bash
changes/2026-12-04-default-theme-soot/04-verify/acceptance/run-browser-acceptance.sh <解開的 0.23.1 package 目錄>
# Test Files 4 passed (4) / Tests 43 passed (43)
```

round 01 的兩個 spec（33 個測試）仍通過。本輪新增 10 個測試，逐句對應新文字：

| 文件的句子                                                            | 測試（`verify-r02-*.style.test.tsx`）                                                                                                                                         | 結果 |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 巢狀覆寫對三個 utility 都無效；直接讀 `var(--radius)` 的看得到        | `fast-check` 300 次：`:root` 的 `--radius` 取 0–32px、巢狀取 0–48px；區域內三個 utility 與區域外逐一相等，區域外的值符合 AC-07 的公式，直接讀的元素等於巢狀值                 | 通過 |
| （同上，對元件）                                                      | 巢狀 `--radius: 20px` 裡的 `Button` md／lg、`Input`、`Card` 仍是 2px                                                                                                          | 通過 |
| 要換圓角設在 `:root`                                                  | `:root` 設 12px → 12／10／8px                                                                                                                                                 | 通過 |
| `violet.css` 之後的 `:root` 覆寫，`dark` 在 `<html>` 時兩種模式都生效 | `:root { --radius: 1rem }` 接在 `violet.css` 之後：light 與 `<html class="dark">` 下，`--radius` 都是 `1rem`，utility 16／14／12px，`Button` 14px、`Card` 16px，直接讀的 16px | 通過 |
| 「之後」是必要條件                                                    | 同一條覆寫放在所有樣式之前：`--radius` 仍是 `0.5rem`，8／6／4px                                                                                                               | 通過 |
| 巢狀 `.dark`：utility 不動，只有直接讀的讀到 `0.5rem`                 | 只覆寫 `:root`：巢狀 `.dark` 的 `--radius` 為 `0.5rem`，utility 16／14／12px、`Card` 16px，直接讀的 8px                                                                       | 通過 |
| 有這種寫法時 `.dark` 也要一併覆寫                                     | 加上 `.dark { --radius: 1rem }`：直接讀的變 16px                                                                                                                              | 通過 |
| （預設樣式）                                                          | 不載入 `violet.css` 時巢狀 `.dark` 的 `--radius` 仍是 `0.125rem`                                                                                                              | 通過 |

結論：七處文字與 `llms-full.txt` 的敘述，在文件所描述的用法（`@import '@arkite-ui/core/styles.css'`）下與瀏覽器實際行為一致。唯一不成立的情況是只用 JS preset、不載入 `styles.css` 的設定，見觀察 O-9。

### 其他檢查

- **沒有殘留的舊說法。** `git grep`（排除 `changes/`、`node_modules`、`dist`、`storybook-static`）搜尋「only moves／only changes `rounded-lg`」「只會改到」「回到 8px」「goes back to 8px」「0.5rem back」「both selectors」「`:root` 與 `.dark` 都寫」「two smaller steps」：0 筆。另逐一讀過 repository 內所有提到 `--radius` 的文件行（`README.md`、`.changeset/`、`site/index.html`、`cli/init.mjs` 在內），沒有與新敘述矛盾的句子。
- **`violet.css` 的變數值未變。** `git diff 1a88637 e793e4e -- src/styles/themes/violet.css` 只有檔頭註解的 9 行；`violet-sync.test.ts` 8 個測試通過；`static-acceptance.mjs` 在 `e0aa407` 重跑 29／29 通過（含 AC-21、AC-22）。
- **Storybook 可編譯。** `pnpm build-storybook` 成功，輸出的 `ThemeSystem` 頁含新文字；沒有開頁面目視。

### 新增的 4 條常駐回歸測試：突變

`pnpm vitest run --project style-browser src/theme/radius.style.test.tsx src/theme/violet-theme.style.test.tsx`，基準 19 個測試全過。

| #    | 突變                                                                                                 | 轉紅的測試                                                                                                                          | 結果 |
| ---- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---- |
| M-R1 | `index.css` 檔尾加 `.rounded-lg { border-radius: var(--radius); }`                                   | 巢狀覆寫 2 條（`{ lg: 20, md: 2, sm: 2 }` 對 `{ lg: 2, … }`；`{ lg: 20, md: 6, sm: 4 }`）、巢狀 `.dark` 1 條（`'8px'` 對 `'16px'`） | 抓到 |
| M-R2 | 同上，改成 `rounded-md` 與 `rounded-sm` 直接讀 `var(--radius)`                                       | 同樣 3 條（`md: 18, sm: 16`；`'6px'` 對 `'14px'`）                                                                                  | 抓到 |
| M-R3 | `violet.css` 的 `.dark` 選擇器改成 `:root.dark, .dark`（權重高於 consumer 的 `:root`）               | 「`dark` 在 `<html>`：`:root` 覆寫生效」（`'0.5rem'` 對 `'1rem'`）                                                                  | 抓到 |
| M-R4 | `index.css` 檔尾加 `.dark { --radius-lg: …; --radius-md: …; --radius-sm: … }`（在 `.dark` 重新解析） | 巢狀 `.dark` 1 條（`'8px'` 對 `'16px'`）                                                                                            | 抓到 |

四條新測試各至少被一個突變打紅；四個突變都已還原。附註：M-R3 不會讓 `violet-sync.test.ts` 轉紅（8 個測試仍過），所以「`:root` 覆寫在 dark 仍生效」這句話只由新增的那一條瀏覽器測試守著。

## 2. F-2：`13-charts` 的長條圖——已解

在 `e0aa407` 依 `evidence/README.md` 重跑：

```text
PASS — 2582 elements in 58 shots; 14 allowed, 0 not allowed, 0 unpaired; control 15333 differences
```

- **重跑可重現。** 174 張截圖與 `index.html` 重跑後與已提交的檔案位元組相同（175 個檔的 SHA-256 前後比對無差異）。`computed-style-diff.md` 只有擷取時間與 commit 欄改變（`1a88637 + uncommitted changes` → `e0aa407`），本輪產物已是乾淨的 hash。
- **長條確實畫出。** `r02-evidence-check.py` 由樣式表文字算出五個圖表色（`default` 用 HEAD 的 `index.css`，`baseline`／`violet` 用 0.23.1 的），在每張圖的長條卡片區數像素：

  ```text
  baseline/light … violet/dark（六張皆同）:
    px per chart-1..5 = [19584, 14688, 24640, 11016, 17136]   px/percent = [306, 306, 308, 306, 306]
  ```

  五個顏色都各自成塊，面積與 `SERIES = 64/48/80/36/56` 成比例；`violet` 欄的顏色等於 0.23.1 的值，`default` 欄等於新值。round 01 的 `ac40-storybook.mjs --bars` 在同一批圖上也不再是單一底色（例如 `default/dark`：`175,192,89` 23,562 px、`202,117,43` 18,392 px）。另以肉眼看過 `default/dark/13-charts.png`：五根長條、標籤在卡片內。

- **自我檢查會中止。** 暫時改 `harness/pages.jsx`（`04-verify/` 下的驗證 harness，不是產品程式碼；每次都已還原）跑 `capture.mjs --only default --page charts`：

  | 改動                                  | 結果                                                                                                                |
  | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
  | 還原成 `1a88637` 的版本（長條高度 0） | `Error: default/light/13-charts: chart bar(s) not painted: chart-1 153.1875×0px rgb(182, 107, 32), …`；沒有寫出截圖 |
  | 保留高度、拿掉 `background`           | exit 1：`chart bar(s) not painted: chart-1 153.1875×128px rgba(0, 0, 0, 0), …`                                      |
  | 只畫四根                              | exit 1：`expected 5 chart bars, found 4`                                                                            |

- **元素數 2572 → 2582 合理。** 直接讀 `computed/*.json.gz`：三組建置都是 58 個畫面、2582 個元素；`13-charts` 每個模式 54 個（round 01 為 49）；class 為 `flex min-h-0 w-full flex-1 items-end` 的軌道元素共 10 個（5 × 2 模式）；`13-charts` 以外的元素數 2474，等於 round 01 的 2572 − 2×49。對照組 15283 → 15333 的 50 筆差異，全部落在這 10 個軌道元素上（每個 5 筆）。實作者的說明成立。
- **AC-39 獨立重算。** 同一支腳本重算：基準對 `violet` 14 筆差異、全部是 `box-shadow`、全部在 class 含 `bg-card … rounded-lg` 的 `Card` 根元素上；無法配對 0。比對器的竄改測試見 round 01，`compare.mjs` 本輪沒有變動。
- **其餘截圖未被意外改動。** `git diff --name-only 1a88637 e793e4e` 在 `screenshots/` 與 `index.html` 下只有六張 `13-charts.png`。

## 3. `src/theme/presets.ts`

diff 只有一行註解（`through v0.23` → `before soot`）。`api-report.txt` 在 `1a88637..HEAD` 無差異，`pnpm build` 後也無差異；`pnpm size` 的 `theme.js` 仍是 3.01 kB。

## 4. 生成檔

`pnpm build` 之後，以及 `pnpm test`、`verify:treeshake`、`smoke:next` 之後，`git status` 對 `llms.txt`、`llms-full.txt`、`api-report.txt` 都沒有差異。

## 5. 全閘門複跑（`e0aa407`）

| 指令                                                                 | 結果                                                                         |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                         |
| `pnpm typecheck`                                                     | 通過                                                                         |
| `pnpm test`                                                          | 通過：101 個檔、1491 個測試                                                  |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：13 個檔、126 個測試（round 01 為 122，多 4 條）                        |
| `pnpm verify:treeshake`                                              | PASS；門檻未調（full 66,575／77,000、motion 13,466／16,600）                 |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 965 B、`tokens.js` 1.29 kB、`theme.js` 3.01 kB    |
| `pnpm format:check`                                                  | 通過（含本輪新增的檔案）                                                     |
| `pnpm verify-changesets`                                             | 通過（0 failed、3 個警告，與 round 01 相同）                                 |
| `pnpm smoke:next`                                                    | PASS；跑完已 `git checkout -- smoke/next/pnpm-lock.yaml`                     |
| `check-changes changes/`                                             | 錯誤 0                                                                       |
| `npm pack --dry-run`                                                 | 399 個檔；`changes/` 下 0 個、測試檔 0 個；含 `src/styles/themes/violet.css` |

既有測試沒有回歸。

## 6. AC 狀態

`ac-status.json` 本輪只改六條的 `evidence`（`passes` 的值都沒有變）：

| AC    | passes | 說明                                           |
| ----- | ------ | ---------------------------------------------- |
| AC-31 | true   | F-1 的那一句已更正並經瀏覽器確認               |
| AC-32 | true   | 本輪重驗生成檔無差異                           |
| AC-34 | true   | F-1 的兩句已更正；標題仍取決於 H-2             |
| AC-36 | false  | 未 push，未驗證                                |
| AC-38 | false  | 除待閘門 B 裁決的兩項（H-3）外已滿足；F-2 已解 |
| AC-39 | true   | 本輪重跑與獨立重算：不允許 0、無法配對 0       |

其餘 34 條沿用 round 01 的證據。`54dcf6a..e0aa407` 之間產品程式碼的變動只有兩處註解（`violet.css` 檔頭、`presets.ts`）；本輪另在 `e0aa407` 重跑了 round 01 的 `static-acceptance.mjs`（29／29）與兩個瀏覽器 spec（33／33），都通過。

## 觀察（不擋 SHIP）

round 01 的 O-1 到 O-8 未處理，仍然成立。本輪新增：

- **O-9 只用 JS preset 的設定下，新敘述不成立。** `README.md` 第 149–153 行把 `@arkite-ui/core/tailwind` 列為 `styles.css` 之外的另一種接法（preset 本身標了 `@deprecated`）。只以 `@config` 載入 preset、不 import `styles.css` 時，Tailwind 把 preset 的值直接寫進 utility：

  ```bash
  node changes/2026-12-04-default-theme-soot/04-verify/acceptance/r02-preset-probe.mjs "$PWD"
  ```

  ```text
  == A: tailwindcss + @config preset only
     .rounded-lg { border-radius: var(--radius); }
     .rounded-md { border-radius: max(calc(var(--radius) - 2px), min(var(--radius), 2px)); }
     .rounded-sm { border-radius: max(calc(var(--radius) - 4px), min(var(--radius), 2px)); }
  == B: styles.css then @config preset
     .rounded-lg { border-radius: var(--radius-lg); }   （md、sm 同理）
  ```

  A 的 `.rounded-lg` 規則與突變 M-R1 相同，而 M-R1 在 Chromium 量到巢狀覆寫下 `lg: 20`。也就是說在 A 這種設定裡，巢狀覆寫會改到三個 utility，`violet.css` 的 `.dark { --radius }` 也會讓巢狀 `.dark` 區域回到 8px——與 `DESIGN.md` 等處「三者都在 `:root` 解析」的無條件說法相反。同時載入 `styles.css` 的 B 與文件一致。

  列為觀察而不是 FIX 的理由：文件的主要建議（「要換圓角設在 `:root`」）在兩種設定下都得到正確結果；這是已標棄用的接法，而且單用它本來就拿不到 `:root` 的 token 定義；在本機 workspace 的 consumer repository 裡搜尋 `@arkite-ui/core/tailwind`，沒有任何一個使用。要補的話，在 `DESIGN.md` 那一句加上「（以 `styles.css` 載入時）」之類的限定即可。這個差異在 0.23.1 就存在，不是本 change 造成的。

- **O-10 change 的 `README.md` 階段表仍寫 Verify「尚未開始」**，與 `status: verifying` 及兩輪驗證紀錄不一致。屬 lifecycle 文件的維護，`check-changes` 不檢查。

- **O-11 `verify-changesets` 的 3 個警告**本輪沒有逐一展開，數量與 round 01 相同。

## 未驗證範圍

1. **MR pipeline（AC-36）**：未 push。React 19 矩陣、`types:mixed-major`、`frontend-compliance` 本機也沒有跑。
2. **Firefox、Safari**：所有瀏覽器驗證只用 Chromium。
3. **全新 clone 下的生成檔一致性**：在 HEAD 的本機工作樹驗證。
4. **Storybook 的 `ThemeSystem` 頁**：只確認 build 成功且輸出含新文字，沒有開頁面看排版。AC-40 本輪沒有正式重驗（沿用 round 01）。
5. **`pnpm audit --prod`、`pnpm changeset status`**：本輪沒有重跑（相依與 changeset 自 round 01 以來沒有變動）。
6. **整體觀感、`13-charts` 赭色與橄欖並排好不好看（D9）**：屬閘門 B 的人工目視；本輪只確認長條有畫出來、顏色值正確。
7. **各 consumer 的實際畫面**。

## 進閘門 B 前後的待辦

1. Push 分支、開 MR，讓 pipeline 跑過（AC-36）。
2. 閘門 B 裁決 H-1、H-2、H-3；H-3 接受後 AC-38 才能標通過。
3. 是否處理 O-9（一句限定語）由 orchestrator 決定。
