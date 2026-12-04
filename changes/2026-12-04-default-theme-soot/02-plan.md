# 02 Plan：預設主題改為「松煙」

revision: 1
based_on_design_revision: 1

全部切片都在 repository `arkite-ui`，分支 `feat/default-theme-soot`。閘門 A 與 Plan Gate 通過前不動任何產品程式碼。本計畫假設 Proposal 第 3 節的建議全數採納；改判時依 Proposal → Design → 本文件的順序修訂。

每個切片從 token 或元件一路做到可驗證的呈現（測試加 Storybook 可見結果），不以「先改全部 CSS、再改全部測試」的方式水平切。

## 切片總覽

| 切片 | 內容                                                                               | 相依                                     | 可並行                                                     |
| ---- | ---------------------------------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| S0   | 基準與測試基礎：baseline 紀錄、基準 fixture、`style-browser` project、`fast-check` | 無                                       | 否（S1 到 S4 都用它的產物）                                |
| S1   | 預設 token 與 preset 模型：松煙成為預設、紫色成為 `violet`、`createTheme` 釘住基底 | S0                                       | 否（S2、S3、S4 都改同一批檔案的相鄰區塊）                  |
| S2   | 圓角：有下限的公式、裸 `rounded` 改寫、Tailwind preset 同步                        | S1                                       | 可與 S3、S5 並行（`index.css` 的 `@theme` 區塊只有 S2 動） |
| S3   | 層次：`Card` 預設無陰影                                                            | S1                                       | 可與 S2、S5 並行                                           |
| S4   | 切回路徑：`themes/violet.css` 與 `exports`                                         | S1                                       | 可與 S2、S3、S5 並行                                       |
| S5   | `arkite-ui init` 樣板與 theme CLI 回歸                                             | S0                                       | 可與 S1 到 S4 並行（只碰 `cli/` 與 `src/cli/`）            |
| S6   | 文件與公開門面：`DESIGN.md`、README、stories 文件、landing 的 preset 區塊、生成檔  | S1 到 S5；且已 rebase 到含 !20 的 `main` | `DESIGN.md` 草稿可提早寫；生成檔必須最後                   |
| S7   | 遷移與發版準備：`MIGRATION.md`、changeset、全閘門                                  | S6                                       | 否                                                         |
| S8   | 視覺證據：截圖集與逐元素比對腳本                                                   | S1 到 S4 可先出第一版；定稿在 S7 之後    | 腳本可與 S5、S6 並行開發                                   |

**目視檢查點**（非正式閘門，對應 Proposal Q1）：S1、S2、S3 完成後，用 S8 的腳本先出一版原型訂單頁與表單、浮層的 light／dark 截圖給 Wilson。觀感不對就在這裡回到 Proposal，不往下做 S6、S7。

**與 MR !20 的順序**（D16）：S0 到 S5 不必等 !20；S4 會動 `package.json` 的 `exports`，與 !20 改的區塊不同。S6 開始前必須 rebase 到已含 !20 的 `main`，因為 `llms.txt`、`llms-full.txt` 兩邊都會重新生成，只能以最終的 `main` 為底生成一次。!20 若在 S5 完成時仍未合併，本 change 停在 S5 等待，狀態記為 `blocked` 並寫明解除條件。

## S0 基準與測試基礎

**受影響檔案與 symbol**

- `changes/2026-12-04-default-theme-soot/03-build.md`：新建，記錄開工前 `pnpm lint`、`typecheck`、`test`、`format:check`、`size`、`pnpm vitest run --project keyboard-browser` 的結果。
- `src/theme/__fixtures__/baseline-0.23.1.json`：新增。內容取自 tag `v0.23.1` 的 `src/theme/presets.ts`（四個 preset 的 light／dark）與 `src/styles/index.css`（`--chart-1..5`、`--status-*`、`--shadow-*`、`--radius-*` 的定義字串）。檔頭以相鄰的 README 或 JSON 的 `_source` 欄位註明來源 tag 與「不得修改」。
- `src/theme/__fixtures__/create-theme-0.23.1.ts`：新增。tag `v0.23.1` 的 `createTheme` 與其基底 token 的原樣複本，只供測試當對照實作。
- `vitest.config.ts`：新增 project `style-browser`（Design 9.2）。
- `src/test-styles.css`：新增。
- `package.json`、`pnpm-lock.yaml`：devDependency 加 `fast-check`。
- `.gitlab-ci.yml`：`keyboard:browser` 與 `keyboard:browser:react19` 的 script 多跑 `--project style-browser`。

**順序**：先做 `style-browser` 的可行性確認——寫一個只斷言現況的測試（未傳 `shadow` 的 `Card` computed `box-shadow` 不是 `none`；`Button` md 的 `border-radius` 是 6px）並讓它轉綠。不可行就改走 Design 9.2 的退路，並先修訂 Design。

**完成定義**：baseline 已記錄；現況斷言在 `style-browser` 轉綠；fixture 與 tag `v0.23.1` 逐字一致（以 `git show v0.23.1:…` 比對）。本切片不直接滿足任何 AC，它是 AC-07 到 AC-22 的測試基礎。

**Generated artifacts**：無。**Rollback**：revert 即可，無產品行為變更。

## S1 預設 token 與 preset 模型

**受影響檔案與 symbol**

- `src/styles/index.css`：`:root` 與 `.dark` 區塊依 Proposal 附錄 A 改值。
- `src/theme/presets.ts`：新增 `violetTheme`（原 `defaultTheme` 的值，`name: 'violet'`）；`defaultTheme` 改為松煙；`themePresets` 加 `violet`。
- `src/theme/index.ts`：匯出 `violetTheme`（`src/index.ts` 是 `export * from './theme'`，自動帶出）。
- `src/theme/create-theme.ts`：`createTheme` 的展開來源由 `defaultTheme` 改為 `violetTheme`。
- `src/theme/presets.test.ts`：依 Design 9.1 改寫 ring 測試、加 ring 對四種底、加預設主題延伸配對、加基準凍結。`hover math matches the issue #27 measurement` 那條用的是寫死的 `250 100% 65%`，維持不動。
- `src/theme/create-theme.test.ts`：加穩定性的 property-based 測試。
- 新增 `src/theme/default-sync.test.ts`、`src/theme/chart-palette.test.ts`。
- `src/theme/apply-theme.ts`：`themeToCSS` JSDoc 的範例值改成不綁定特定預設色。
- `api-report.txt`：以 `pnpm vitest run src/api-surface.test.ts -u` 重新生成。
- `src/stories/primitives/Theme.stories.tsx`、`ThemePlayground.stories.tsx`：確認第五個 preset 自動出現、沒有寫死四個的版面假設；有就調整。

**順序**：測試先紅（先寫同步、凍結、對比、色差測試）→ 改 `presets.ts` 與 `create-theme.ts` → 改 `index.css` → 重新生成 `api-report.txt`。

**完成定義**：AC-01、AC-02、AC-03、AC-04、AC-05、AC-06、AC-17、AC-18、AC-19、AC-25、AC-26、AC-27、AC-28、AC-29、AC-30、AC-40。

**Consumer impact**：這是視覺 breaking 的主體。**Rollback**：revert 本切片的 commit；S2 到 S4 相依於它，要一起 revert。

## S2 圓角

**受影響檔案與 symbol**

- `src/styles/index.css`：`@theme` 的 `--radius-md`、`--radius-sm`（Design 3.1）。
- `src/tailwind-preset.ts`：`borderRadius.md`、`.sm`。
- 裸 `rounded` 改 `rounded-sm`：`src/components/checkbox/Checkbox.tsx`、`checkbox/CheckboxCard.tsx`、`kbd/Kbd.tsx`、`inline-code/InlineCode.tsx`、`skeleton/Skeleton.tsx`、`stat/Stat.tsx`、`command-palette/CommandPalette.tsx`、`date-picker/DatePicker.tsx`、`date-picker/DateRangePicker.tsx`、`data-table/DataTable.tsx`。開工時以 class 字串重新 grep 定稿清單，寫進 `03-build.md`。
- 新增 `src/styles/radius.style.test.tsx`（或依元件就近放置）：AC-07 的 property 測試與 AC-08、AC-09、AC-10。
- 新增或擴充單元測試：`tailwind-preset.ts` 與 `@theme` 公式一致。
- 既有測試中斷言 class 字串的地方（例：`Stat.test.tsx` 斷言 `rounded-lg`）逐一確認，受改寫影響者更新。

**完成定義**：AC-07、AC-08、AC-09、AC-10、AC-11。

**Consumer impact**：`--radius` 小於 6px 的自訂主題，`sm`、`md` 的結果會變（上限 2px）；neutral preset 下裸 `rounded` 的元件由 4px 變 2px。**Rollback**：可單獨 revert，松煙會退回 2px／0px／4px 混合。

## S3 層次

**受影響檔案與 symbol**

- `src/components/card/Card.tsx`：`Card` 的 `shadow` 預設值與 `CardProps.shadow` 的 JSDoc。
- `src/components/card/` 既有測試：預設值相關斷言更新。
- 新增 `src/components/card/Card.style.test.tsx`：AC-12、AC-13。
- 新增 `src/styles/elevation.style.test.tsx`：AC-15、AC-16（各浮層開啟後讀容器的 computed `box-shadow`，與 S0 fixture 中的基準 shadow 定義比對）。
- Stories：`Card` 的 story 若以預設陰影作為展示重點，改為明確傳 `shadow`。

**完成定義**：AC-12、AC-13、AC-14、AC-15、AC-16。

**Consumer impact**：所有未傳 `shadow` 的 `Card` 失去陰影，跨所有 preset 與所有接法。**Rollback**：可單獨 revert。

## S4 切回路徑

**受影響檔案與 symbol**

- `src/styles/themes/violet.css`：新增（Design 3.2）。
- `package.json`：`exports` 加 `./themes/violet.css`。
- 測試：`violet.css` 與 `violetTheme` 的同步（單元）；AC-21 的 computed 值（`style-browser`，在測試 CSS 裡於 `styles` 之後 import `violet.css`）。
- Tarball 檢查：`pnpm build && pnpm pack` 後確認檔案存在，並在隔離目錄安裝該 tarball、解析 `@arkite-ui/core/themes/violet.css`。併入 `smoke:next`（在 fixture 的 CSS 多 import 一行並斷言 `--primary`）或寫成獨立腳本，擇一並記入 `03-build.md`。

**完成定義**：AC-21、AC-22、AC-23。

**Consumer impact**：新增一個公開的 export 路徑，只增不減。**Rollback**：可單獨 revert，但 `MIGRATION.md` 的切回寫法會失效，S7 要一起調整。

## S5 CLI 樣板

**受影響檔案與 symbol**

- `cli/init.mjs`：CSS 樣板註解與 `src/lib/theme.ts` 樣板（Design 3.6）。
- `src/cli/init.test.ts`：依新樣板更新，加入 AC-24 的字串斷言。
- `src/cli/theme.test.ts`：加入 AC-20 的固定輸入對固定輸出（期望值來自 S0 的對照實作）。
- `scripts/generate-llms.mjs`：檢查主題段落的固定文字是否描述了預設色；有就改成不綁定色值的說法（實際生成留到 S6）。

**完成定義**：AC-20、AC-24。

**Consumer impact**：只影響之後執行 `init` 的新專案。**Rollback**：可單獨 revert。

## S6 文件與公開門面

**前置**：已 rebase 到含 !20 的 `main`。

**受影響檔案與 symbol**

- `DESIGN.md`：Identity、Color system 的 Core 表（`primary`、`accent` 的描述）、Contrast、Charts & presence、「Spacing, radius, elevation」的 Radius 與 Elevation、Theming。逐項對照 AC-31。
- `README.md`：Theming 段（preset 清單、`CSS Variables Override` 的範例值、切回寫法）、第 74 行附近的 theme file 範例說明。
- `ARCHITECTURE.md`：preset 清單那一行。
- `src/stories/docs/ThemeSystem.mdx`、`ChartIntegration.mdx`：preset 表、預設值表、圖表色說明、工具列切換的已知限制。
- `src/stories/tokens/Tokens.stories.tsx`：Contrast Audit 頁加一句說明它稽核的是 `@arkite-ui/core/tokens`。
- `site/index.html`：只改 preset 區塊（「Four presets」的數量與文字、Default 的描述與三個色票、新增 Violet）。landing 的 `:root` 色票不動。
- `llms.txt`、`llms-full.txt`：以 `pnpm generate:llms` 重新生成，不手改。
- `api-report.txt`：rebase 後重跑一次 `-u`，確認與 S1 的結果一致。

**完成定義**：AC-31、AC-32、AC-33。

**Consumer impact**：文件是 AI consumer 的輸入，`DESIGN.md` 與 `llms*.txt` 寫錯會被所有讀它的 agent 放大，逐條對照 AC-31。**Rollback**：隨 S1 一起。

## S7 遷移與發版準備

**受影響檔案與 symbol**

- `MIGRATION.md`：在 `## v0.6.x → v0.7.0` 之前新增本次版本的段落（AC-34 的五項）。
- `.changeset/default-theme-soot.md`：minor；內文依 Proposal D17，Downstream 段逐一列出 Proposal 2.3 的 consumer 與各自會看到的差異。
- 全閘門：`pnpm lint`、`typecheck`、`test`、`format:check`、`size`、`smoke:next`、`pnpm vitest run --project keyboard-browser --project style-browser`、`pnpm changeset status --since=origin/main`、`pnpm verify:treeshake`、`pnpm pack` 後檢查 tarball 內容。
- `03-build.md`：收斂比對——逐條 AC 對照 diff，列出已實作、部分實作、未實作。

**完成定義**：AC-34、AC-35、AC-36、AC-37。

**不在本切片**：`pnpm release:cut`、`release:finish`、starter 金絲雀。這些是 Release 階段的對外動作，各自需要授權，屆時寫 `05-release.md`。

## S8 視覺證據

**受影響檔案與 symbol**

- `changes/2026-12-04-default-theme-soot/04-verify/evidence/`：截圖腳本、逐元素比對腳本、頁面清單、執行指令、產出的截圖與差異報告（Design 9.3）。
- 需要時在 `src/stories/` 補齊清單中缺少的狀態 story（例：欄位選單開啟的 `DataTable`、五色圖表）。新增的 story 是產品程式碼，要通過 lint 與既有 Storybook 規範。

**完成定義**：AC-38、AC-39。腳本由實作者準備；正式證據由獨立驗證者在被驗證的 commit 上重跑產生。

**Rollback**：不適用（不進套件）。

## Readiness check

### 每條 AC 對應的切片

| AC    | 切片 | AC    | 切片 | AC    | 切片 | AC    | 切片 |
| ----- | ---- | ----- | ---- | ----- | ---- | ----- | ---- |
| AC-01 | S1   | AC-11 | S2   | AC-21 | S4   | AC-31 | S6   |
| AC-02 | S1   | AC-12 | S3   | AC-22 | S4   | AC-32 | S6   |
| AC-03 | S1   | AC-13 | S3   | AC-23 | S4   | AC-33 | S6   |
| AC-04 | S1   | AC-14 | S3   | AC-24 | S5   | AC-34 | S7   |
| AC-05 | S1   | AC-15 | S3   | AC-25 | S1   | AC-35 | S7   |
| AC-06 | S1   | AC-16 | S3   | AC-26 | S1   | AC-36 | S7   |
| AC-07 | S2   | AC-17 | S1   | AC-27 | S1   | AC-37 | S7   |
| AC-08 | S2   | AC-18 | S1   | AC-28 | S1   | AC-38 | S8   |
| AC-09 | S2   | AC-19 | S1   | AC-29 | S1   | AC-39 | S8   |
| AC-10 | S2   | AC-20 | S5   | AC-30 | S1   | AC-40 | S1   |

40 條 AC 都至少對應一個切片。S1 到 S8 的完成定義都引用了 AC ID；S0 是測試基礎，沒有直接對應的 AC，已在該切片註明。

### Design 不變量的測試策略

| 不變量                             | 測試（Design 9 節）                                     | 切片   |
| ---------------------------------- | ------------------------------------------------------- | ------ |
| I-1 預設值同步                     | `default-sync.test.ts`，窮舉全部 key                    | S1     |
| I-2 基準凍結                       | `presets.test.ts` 對 fixture，窮舉                      | S1     |
| I-3 `violet.css` 同步              | 解析 CSS 對 `violetTheme`，窮舉                         | S4     |
| I-4 `createTheme` 穩定             | `fast-check` 對照基準實作；CLI 固定輸入                 | S1、S5 |
| I-5 對比                           | `presets.test.ts`，五個 preset × 兩模式窮舉             | S1     |
| I-6 非預設 preset 的 ring＝primary | `presets.test.ts`                                       | S1     |
| I-7 圓角公式                       | `style-browser` 內以 `fast-check` 取任意 r              | S2     |
| I-8 Tailwind preset 同步           | 字串比對單元測試                                        | S2     |
| I-9 陰影不變                       | fixture 比對 token 定義；`style-browser` 讀 computed 值 | S1、S3 |
| I-10 圖表色差                      | `chart-palette.test.ts`                                 | S1     |
| I-11 生成檔                        | 重跑生成後 `git status` 無差異                          | S6、S7 |

標 `[property]` 的 AC（AC-02、AC-07、AC-19、AC-22、AC-26、AC-28）都有對應：AC-07、AC-19 用 `fast-check`；其餘的定義域有限，以窮舉驗證。獨立驗證者依 lifecycle 規定，對這幾條做定向突變（例：改 `violet.css` 的一個值、把 `createTheme` 的基底換回 `defaultTheme`、把公式的下限拿掉），確認至少有一個測試失敗。

### 與 producer 規範的衝突檢查

| 規範                                                                                                           | 檢查結果                                                                                                  |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `brand-and-theme.md`：產品主題不是母品牌色、`--color-foson-brand` 不是 theme token                             | 不衝突。松煙與標誌同色系但不取用色票的值；AC-06 把兩條都寫成測試                                          |
| `brand-and-theme.md`：共用產品色相配方未定前不跑 `theme apply`                                                 | 不衝突。本 change 不對任何 consumer 執行 `theme apply`；D6 讓它的輸出與 0.23.1 相同，不預設任何配方       |
| `library-boundaries.md`：新能力由 consumer 實際問題驅動、不為假設情境擴大 API                                  | 不衝突。API 只新增 `violetTheme` 與一個 CSS 路徑，都是既有外觀的保留；沒有新增 `ring`、chart、shadow 欄位 |
| `development-and-compatibility.md`：public API 變更要有 changeset、生成檔不手改、改 bundling 要以 tarball 驗證 | 不衝突。AC-35、AC-32、AC-23 分別對應                                                                      |
| `release-and-public-mirror.md`：不直接 `npm publish`；`release:cut` 與 starter 金絲雀是兩組各自授權的對外動作  | 不衝突。兩者都排除在 Build 之外，留給 Release 階段                                                        |
| `DESIGN.md` 的 Hard rules（不用任意值、不用原生調色盤 class、不寫 `dark:` 顏色覆寫）                           | 不衝突。新 token 都走變數；裸 `rounded` 改成 `rounded-sm` 反而是把例外收回 token                          |
| `SECURITY-STANDARDS.md` 觸發點                                                                                 | 無觸發（Proposal 第 5 節）                                                                                |
| `claims-and-research.md`：對外敘事                                                                             | 不衝突。changeset 與 README 只描述變更與切回方式，不使用對他人作品的評語                                  |

### 尚未解決、會擋 Plan Gate 的項目

1. 閘門 A 的 19 個決策點與 4 個待問事項（Proposal 第 3、7 節）。D2、D3、D6 任一改判都會改動 S1 到 S4 的內容。
2. `style-browser` project 的可行性（S0 第一步）。不可行時要先修訂 Design 9.2，再回來更新 S2、S3、S4 的測試位置。
3. MR !20 的合併時間。它決定 S6 何時能開始，以及本 change 用哪一個版本號發出。

以上三項解決前，狀態維持 `proposed`；閘門 A 通過後為 `approved`，Design 與 Plan 依裁決修訂並確認後才進 `planned`。
