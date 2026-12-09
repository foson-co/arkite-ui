# 00 Proposal：整庫尺寸預算

revision: 1

所有數字是 gzip level 9 bytes，除非另註。量測環境：macOS、Node 25.9、lockfile 固定相依、Vite 7.3.1／Rollup 4.60.0，與閘門相同。路徑相對於 repo 根目錄，以 symbol 定位、不引用行號。

## 1. 需求理解

### 1.1 使用情境

- **維護者（本 repo）**：每個新增程式碼的 change 都要過 `pnpm verify:treeshake`。0.26.0 發版後 `full` 情境只剩 1,381 B 餘裕。下一批預定的三項（`Card` stretched link、`Tree` roving tabindex 與 APG 結構、`TabsTrigger` badge）依 0.26 同類 slice 的實測增量估計合計約 1.5 KB 到 3 KB，會在 feature MR 上撞到上限。到時候只能在 feature MR 裡順手調上限（沒有規則、沒有決策紀錄），或擋住功能。
- **Consumer（付費客戶的 admin app）**：真正付出的是「自己 import 的 export 的 closure」，不是整庫。0.26.0 有幾個 export 的單獨 closure 漲了 33% 到 54%（見 2.4），現有閘門沒有任何一項會因此變紅。

### 1.2 為什麼有價值

- 讓下一批功能不必在 feature MR 裡臨時談尺寸上限，同時不放棄閘門抓「意外塞進大東西」的能力。
- 把尺寸變化的審查單位從「整庫一個數字」移到「每個 export 一行」：consumer 真正會感受到的增量（例如只用 `Alert` 的頁面多 3.5 KB）在 MR 的 diff 裡看得到，需要人明確接受。

### 1.3 期望結果

- 下一個 minor（0.27）開始前，閘門有足夠且有依據的 `full` 餘裕。
- 任何單一 export 的 closure 意外變大（不論整庫餘裕多少）都會讓閘門變紅，需更新快照並在 MR 中被審查。
- 文件寫明 `full` 保護什麼、上限何時與如何重訂。

## 2. 現況與落差

### 2.1 `full` 量的是什麼

- `scripts/verify-tree-shaking.mjs` 的 `SCENARIOS.full` 以 `smoke/treeshake/src/full.js`（`export * from '@arkite-ui/core'`）為 entry，`checkTotal()` 以 `externalExceptBundled()` 只打包 `@arkite-ui/core`、`clsx`、`tailwind-merge`（`BUNDLED_IN_TOTALS`），其餘（React、Radix、floating-ui、cmdk、TanStack、zustand、lucide-react、framer-motion）一律 external，加總所有輸出 chunk 的 gzip bytes。**是「所有 export 打成一包」，不是逐 export closure 的加總**。
- 四個上限在 `LIMITS`：`buttonOnly` 15,000、`lazyRoute` 16,000、`full` 77,000、`motion` 16,600。腳本註解寫明「Changing any of these is a scope decision, not a tuning knob」。
- 逐 export 的檢查只有 `isolation`（`checkIsolation()`）：它對 `api-report.txt` 的每個 runtime export 建一個 entry，但**只比對拉進哪些 optional peer**（`bundle-isolation.txt`），不量尺寸。`button-only`、`lazy-route` 只量兩個固定 fixture。

### 2.2 77,000 是怎麼來的

- `changes/2026-11-30-per-component-esm-split/00-proposal.md` D6、revision 2（Wilson 核准，2026-11-30）：以 AC 量法實測 66,188 B，留約 15% 餘裕定為 77,000（實際 +16.3%）。revision 1 的 100,000 是以 lib mode 校準，餘裕 51%，Verify round-01 的突變 M20（整庫多 24 kB 不可壓縮常數）沒被擋下，所以收緊。
- 同一 change 的 round-02（`04-verify/round-02-ship.md`）以突變 M20（+24 kB）、M20o（約 +11.8 kB）、M20u（約 +10.9 kB）證明 77,000 會紅。也就是說：**`full` 的實際職責是「抓整庫突然多出約 10 kB 以上的東西」**，加上 README／`DESIGN.md` 對外的「whole library ≤ 77 kB」承諾。
- 同一份 round-02 記錄平台差異：Node 22 對 Node 25 的 zlib 差 0.5% 到 0.7%（full 66,226 對 66,658 alpine），相依升到最新約 +650 B。

### 2.3 增長歷史與 0.25.0 → 0.26.0 歸因

| 版本／點            | full   | 相對上限 | 來源                                                       |
| ------------------- | ------ | -------- | ---------------------------------------------------------- |
| 0.24.0              | 66,551 | 86.4%    | `changes/2026-11-30-per-component-esm-split/05-release.md` |
| 0.25.0（`54af28f`） | 69,149 | 89.8%    | 本 change 實測（以現行閘門 `--source` 量）                 |
| 0.26.0（`e58f2fc`） | 75,619 | 98.2%    | 本 change 實測，與最終整合驗證相同                         |

0.25.0 → 0.26.0 **+6,470 B（+9.4%）**，一個 minor 就吃掉 82% 的餘裕。

逐 change 歸因：沿 `feat/0.26` 的 first-parent 歷史，在每個改到 shipped source（`src/` 中非 test、非 story 的 `.ts`/`.tsx`）的 merge 上 `git archive` → `tsup` → 以現行閘門 `--source <dir> --scenario full` 量測，取相鄰兩點差值。gzip 差值與合併順序有關（約 ±5%），但總和精確等於 +6,470。

| Change                               | 切片與增量                                                              | 合計       | 佔 0.26 增量 |
| ------------------------------------ | ----------------------------------------------------------------------- | ---------- | ------------ |
| A `2026-12-09-a11y-naming-click`     | s1 +159、s2 +287、s4 +196、s3 +37、round-01 後續 +2                     | **+681**   | 10.5%        |
| D `2026-12-09-a11y-remaining`        | s1 +97、s2 +317、s3 +410、s4 +49、round-01 fix +123                     | **+996**   | 15.4%        |
| C `2026-12-09-layout-sticky-sidebar` | s1 +831、s3 +338、s4 +51、s2 +1,359、s5 +87、round-01 fix −29           | **+2,637** | 40.8%        |
| B `2026-12-09-api-extensions`        | s1 +273、s2 +689、s4 +114、s3 +208、s5 +482、s7 +286、round-01 fix +104 | **+2,156** | 33.3%        |
| `2026-12-09-storybook-axe-baseline`  | 只改 story                                                              | 0          | 0%           |
| 合計                                 |                                                                         | **+6,470** | 100%         |

逐原始檔的增量（esbuild metafile、minified bytes；gzip 約為其 0.28 倍）前幾名：`src/components/admin-layout/AdminLayout.tsx` +3,385、`src/components/admin-layout/nav-hint.tsx` +2,807（新檔）、`src/components/steps/Steps.tsx` +1,196、`src/components/date-picker/DateRangePicker.tsx` +1,087、`src/components/page-header/PageHeader.tsx` +942、`src/utils/item-action.tsx` +936（新檔）、`src/components/admin-layout/use-layout-metrics.ts` +888（新檔）、`src/components/data-table/DataTable.tsx` +693、`src/utils/interactive-target.ts` +640（新檔）、`src/utils/trigger-naming.ts` +621（新檔）。增量是功能與無障礙修正本身，沒有找到意外的大塊（沒有新相依、沒有重複打包）。

### 2.4 逐元件歸因（0.26.0）

方法：在閘門的 throwaway app 中，以「`export { 全部 runtime export 扣掉某元件的 export } from '@arkite-ui/core'`」打包，和完整的 75,619 相減，得到該元件的**邊際成本**（leave-one-out，Rollup 實測）。

| 群組                                                                      | 邊際成本            | 0.25.0 → 0.26.0                  | 說明                                                                                                                                     |
| ------------------------------------------------------------------------- | ------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `date-picker`                                                             | 4,826               | +490                             | `DatePicker`、`DateRangePicker` 各自有一份月曆格與日期 helper                                                                            |
| `theme`（`src/theme`）                                                    | 4,752               | +52                              | 主要是 `presets.ts` 的五組色票資料，另有 `createTheme`、`contrast`、`theme-file`                                                         |
| `admin-layout`                                                            | 4,526               | **+2,436**                       | C：sticky、側欄 header slot、nav hint、量測 hook                                                                                         |
| `data-table`                                                              | 4,206               | +287                             |                                                                                                                                          |
| `tenant-switcher`                                                         | 2,635               | +156                             |                                                                                                                                          |
| `file-upload`                                                             | 2,451               | +30                              |                                                                                                                                          |
| `combobox`                                                                | 2,363               | +26                              |                                                                                                                                          |
| `locale`                                                                  | 1,860               | +78                              | `enUS`、`zhTW` 兩份字典與 `LocaleProvider`                                                                                               |
| `calendar`                                                                | 1,709               | +105                             |                                                                                                                                          |
| `command-palette`                                                         | 1,532               | +279                             |                                                                                                                                          |
| `pagination`、`tree`、`breadcrumb`、`copy-button`、`number-input`、`tabs` | 各約 1,000 到 1,440 |                                  |                                                                                                                                          |
| 其餘 58 個群組                                                            | 各 < 1,000          | `page-header` +332、`steps` +275 |                                                                                                                                          |
| 邊際成本合計                                                              | 55,510              | 0.25.0：50,124                   |                                                                                                                                          |
| 共用部分                                                                  | 20,109              |                                  | `tailwind-merge`（單獨約 8,437）、`clsx`、`utils/`（`focus` 等）、被複合元件共用的 `Modal`／`Drawer`／`Button`／`Sidebar`／`Navbar` 本體 |

### 2.5 逐 export closure（consumer 真正付出的）— 現有閘門看不到的落差

以 `isolation` 同樣的多 entry 單次 build，但相依口徑與 `full` 相同（只打包本套件、`clsx`、`tailwind-merge`），取每個 runtime export 的 static closure gzip 總和。211 個 export，中位數 13,028，最大 25,079（`AdminLayout`）。0.25.0 → 0.26.0：

| Export                                                | 0.25.0 | 0.26.0 | 增量                  | 原因                                                  |
| ----------------------------------------------------- | ------ | ------ | --------------------- | ----------------------------------------------------- |
| `Steps`                                               | 9,201  | 14,202 | **+5,001（+54%）**    | B：逐步狀態、可點；開始讀 locale（`steps` namespace） |
| `AdminLayout`／`useAdminLayout`                       | 21,351 | 25,076 | +3,725（+17%）        | C                                                     |
| `Toast` 家族（7 個 export）                           | 10,713 | 14,297 | **+3,584（+33%）**    | D：關閉鈕在地化 → 開始讀 locale                       |
| `Alert`                                               | 9,406  | 12,953 | **+3,547（+38%）**    | B：`alert.dismiss` → 開始讀 locale                    |
| `DatePicker`／`DateRangePicker`                       | 19,184 | 20,806 | +1,622                | A、D、B                                               |
| `Combobox`、`TenantSwitcher`、`Timeline`、`DataTable` |        |        | 各約 +1,050 到 +1,250 |                                                       |
| 未變                                                  |        |        | 51 個 export          |                                                       |
| < 150 B                                               |        |        | 85 個 export          | 共用 util 的小變動                                    |

**naive 假設會踩的坑**：

1. 「`full` 有餘裕就代表 consumer 沒變重」——錯。`full` 早就包含整份 locale 字典，所以 `Alert`、`Toast`、`Steps` 第一次呼叫 `useLocale()` 時 `full` 幾乎不動（locale 邊際 +78），但只用 `Alert` 的頁面多了約 3.5 KB（`LocaleProvider` 從 `src/locale/LocaleProvider.tsx` 靜態 import 整份 `enUS`）。整庫總量對這類回歸是盲的。
2. 「把 `full` 上限調高就好」——`full` 是目前**唯一**會因單一元件突然多出一大塊而變紅的檢查（`isolation` 不量尺寸）。上限每調高 1 KB，能抓到的最小意外就變大 1 KB。只調上限等於放棄 M20 類偵測。
3. 「瘦身就能解決」——見 3.1：不破壞 API 的瘦身合計約 0.2 KB 到 1.9 KB，且最大一項風險高；唯一大於 2 KB 的單項（把 theme 從 `.` 移出，−4,752）是破壞性變更，而且真正 tree-shake 的 consumer 本來就不付這筆。
4. 「dev 警告字串沒被拿掉」——查證後**不成立**：`src/utils/deprecate.ts` 以 `process.env.NODE_ENV === 'production'` 提前 return，Vite production build 會整段消除；`full` 產物中 `console.warn` 出現 0 次，`[arkite-ui]` 只剩 `FileTrigger` 的一個 runtime `Error` 訊息。
5. 「內嵌 SVG 重複很多」——20 個不同 path、29 處出現，但 gzip 本來就會壓掉重複：把重複的 path 去重，`full` 只少約 129 B。

### 2.6 下一批的估計增量

依 0.26 同類 slice 的實測增量推估（未實作，僅供規劃）：

| 預定項目                                     | 比照的 0.26 slice                       | 估計 full 增量     |
| -------------------------------------------- | --------------------------------------- | ------------------ |
| `Card` stretched link（新匯出如 `CardLink`） | B s1（DataTable 列點擊）+273            | 300 到 600         |
| `Tree` roving tabindex 與 APG 結構           | B s2（Steps 可點與鍵盤）+689、C s1 +831 | 800 到 1,800       |
| `TabsTrigger` badge                          | B s3／s4 的小型 prop 擴充 +114 到 +208  | 100 到 300         |
| 合計                                         |                                         | **1,200 到 2,700** |

現有餘裕 1,381 B：最好情況勉強過，多半撞線。

## 3. 範圍決策（閘門 A 要拍板的）

### 3.1 瘦身候選（量測與估計）

| ID  | 項目                                                                                                                                                 | full 節省                                                                         | 依據                                                     | 風險                                                                                                                                                | 建議                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| T1  | theme 工具（`themePresets`、`createTheme`、`applyTheme`、`parseThemeFile`、`chartColors`…）從 `.` 移出，只留 `@arkite-ui/core/theme`                 | **−4,752**                                                                        | 實測（改 `src/index.ts` 後跑閘門 70,867）                | **破壞性**：`import { createTheme } from '@arkite-ui/core'` 失效；需 deprecate 一個 minor 再於 1.0 移除。對正常 tree-shake 的 consumer 沒有任何好處 | 不做（見 Q2）           |
| T2  | 共用 `DatePicker`、`DateRangePicker`、`Calendar` 的日期 helper（`getDaysInMonth`、`getFirstDayOfMonth`、`formatDate`、`parseDate` 各重複 2 到 3 份） | 約 −100 到 −300                                                                   | 估計（原始碼重複量）                                     | 低                                                                                                                                                  | 列 backlog              |
| T3  | 抽出 `DatePicker`／`DateRangePicker` 共用的月曆格                                                                                                    | 約 −1,000 到 −1,500                                                               | 估計（`DatePicker.tsx` minified 6,090 B 中月曆格的比例） | 高：方向鍵、`aria-selected`、範圍選取語意，0.26 的 a11y 驗證要重跑                                                                                  | 列 backlog，另開 change |
| T4  | 內嵌 SVG path 去重（抽共用 icon 模組）                                                                                                               | ≤ −129                                                                            | 實測上限                                                 | 低                                                                                                                                                  | 不做（效益太小）        |
| T5  | 內嵌 SVG 改用 `lucide-react`                                                                                                                         | −3,203（只是移出量測範圍）                                                        | 實測                                                     | 圖示外觀改變；bytes 轉到 consumer 的 lucide，屬操弄指標                                                                                             | 不做                    |
| T6  | dev 警告字串                                                                                                                                         | 0                                                                                 | 實測（已被消除）                                         | —                                                                                                                                                   | 無事可做                |
| T7  | locale 字典按元件拆分（`Alert` 等不必載入整份 `enUS`）                                                                                               | full 約 0（可能略增）；`Alert`、`Toast`、`Steps` 單獨 closure 約 −1,500 到 −2,500 | 估計（locale 單獨 3,480）                                | 中：`ArkiteLocale` 型別與 `LocaleProvider` 合併邏輯                                                                                                 | 另開 change（見 Q3）    |
| T8  | 換掉 `tailwind-merge`                                                                                                                                | 至多 −8,437                                                                       | 實測單獨大小                                             | 極高：所有 `className` 合併語意                                                                                                                     | 不做                    |

不破壞 API 的項目（T2、T3、T4）合計約 0.2 KB 到 1.9 KB，最大項風險高，不足以撐住一個 minor（0.26 一個 minor +6.5 KB）。

### 3.2 方案比較

| 方案                 | 內容                                                                                          | 優點                                                                                        | 缺點                                                                                 | 下一批預算                                                               |
| -------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| (a) 只瘦身           | T2 到 T4                                                                                      | 不動上限與文件承諾                                                                          | 省 0.2 到 1.9 KB，T3 要重驗 a11y；下一個 minor 又回到同樣處境                        | 約 1.6 KB 到 3.3 KB（含現有餘裕）                                        |
| (b) 只調上限         | `full` 改 87,000，寫明重訂規則                                                                | 一行改動                                                                                    | M20 類偵測門檻從約 1.4 KB 鬆到 11.4 KB；`Alert` +38% 這類回歸仍看不到                | 11,381 B                                                                 |
| (c) 只重構指標       | 新增逐 export 尺寸快照，`full` 不動                                                           | 抓得到 consumer 真正付出的回歸，且不受整庫餘裕影響                                          | `full` 仍是 77,000，下一批照樣撞線                                                   | 1,381 B                                                                  |
| **(d) 組合（建議）** | (c) 逐 export 尺寸快照 **加上** (b) 依規則重訂 `full`；瘦身 T2、T3、T7 列 backlog 另開 change | 偵測能力由逐 export 快照接手且更細；`full` 回到「整庫總量與對外承諾」的角色並有明確重訂規則 | 多一個快照檔，增長超過容差的 MR 要更新快照（與 `bundle-isolation.txt` 相同的工作流） | `full` 11,381 B；每個 export 每次 MR 可長 max(1,000 B, 10%) 不必更新快照 |

**建議 (d)**。理由：

1. `full` 的兩個職責可以拆開：「抓單一元件突然變胖」交給逐 export 快照（門檻約 1 KB 到 2.5 KB，比現行 `full` 的 1.4 KB 到 11 KB 浮動門檻穩定且更細，而且能指名是哪個 export），`full` 只保留「整庫總量趨勢與 README 承諾」。拆開後調高 `full` 不再犧牲偵測能力。
2. 重訂規則沿用 77,000 當初的依據（發版實測 + 約 15%），不是臨時找一個數字。
3. 逐 export 快照直接重用 `isolation` 的 entry 產生方式，多一次約 0.4 秒的 Rollup build（本機實測 337 ms，211 個 export），對 CI 時間影響可忽略；本機兩次執行結果 byte-identical。
4. 0.26 若已有此檢查，`Steps`（+54%）、`Alert`（+38%）、`Toast` 家族（+33%）、`AdminLayout`（+17%）都會要求更新快照，增量會在 MR 中被看見並被明確接受。

### 3.3 決策點

| ID  | 決策點                 | 建議                                                                                                                                                                                           | 理由                                                                                                                                                                                                       |
| --- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | `full` 新上限          | **87,000**（= 0.26.0 實測 75,619 × 1.15，無條件進位到千）                                                                                                                                      | 與 77,000 的訂法相同（66,188 + 約 15%）；餘裕 11,381 B，約 0.26 整個 minor 增量的 1.8 倍。替代：84,000（+11%）、80,000（+5.8%，餘裕 4.4 KB，下一個 minor 中途大概又要談）                                  |
| D2  | `full` 重訂規則        | **發版時（`release:cut` 前跑的閘門）`full` 實測超過上限的 90%，就在下一個 minor 的規劃中以專門的 change 重訂：新上限 = 該版實測 × 1.15，無條件進位到千。feature MR 不得調 `LIMITS`**           | 讓上限變動永遠是有紀錄的範圍決策；90% 觸發點約等於「再一個 minor 就會撞線」                                                                                                                                |
| D3  | 新增逐 export 尺寸檢查 | **新增**閘門情境 `export-sizes`，快照檔 `bundle-sizes.txt`（repo 根目錄，與 `bundle-isolation.txt` 並列，不進 tarball）                                                                        | 見 3.2                                                                                                                                                                                                     |
| D4  | 逐 export 的量測口徑   | **與 `full` 相同**：只打包本套件、`clsx`、`tailwind-merge`；**一次多 entry build**，`experimentalMinChunkSize: 0`；每個 export 的值 = entry chunk 加上其 static import 可達 chunk 的 gzip 總和 | 量的是本套件能控制的部分，peer 版本升級不會造成噪音。替代一：peer 一起打包（貼近 consumer 實付，但 lockfile 升級就要更新快照）。替代二：每個 export 各自 build（無 chunk 重新切分的干擾，但 211 次 build） |
| D5  | 容差                   | **增長 > max(1,000 B, ⌈快照值 × 10%⌉) 即失敗**                                                                                                                                                 | 1,000 B 的下限吸收平台 zlib 差（0.5% 到 0.7%）與共用 util 小改（0.26 有 85 個 export 漲不到 150 B）；10% 讓大 export 不會為了小改一直更新快照                                                              |
| D6  | 縮小超過容差           | **也失敗**，訊息要求更新快照                                                                                                                                                                   | 與 `isolation` 雙向比對一致；否則快照停在舊的高值，之後長回來不會被發現。替代：只警告                                                                                                                      |
| D7  | 快照更新方式           | 沿用 `--update-snapshot`：選到 `isolation` 或 `export-sizes` 任一即可，選到哪個就重寫哪個快照                                                                                                  | 與既有工作流一致，CONTRIBUTING 只需多一段說明                                                                                                                                                              |
| D8  | 其餘三個上限           | **不動**（`buttonOnly` 72.7%、`lazyRoute` 72.7%、`motion` 84.0%）；D2 的規則同樣適用於 `motion`                                                                                                | 都在 90% 以下                                                                                                                                                                                              |
| D9  | Changeset              | **patch**，一段說明「whole-library budget 77 kB → 87 kB，新增逐 export 尺寸快照」                                                                                                              | README 與 `DESIGN.md`（隨 tarball 發佈）對外的承諾數字改變，consumer 應在 CHANGELOG 看到；沒有 runtime 變更                                                                                                |

### 3.4 明確不在本 change（non-goals）

- 任何 `src/` 的修改（含 T1 到 T8 所有瘦身項目）。
- 改變 `exports`、`files`、`sideEffects` 或公開型別。
- 改變 `button-only`、`lazy-route`、`motion` 的上限或量法；改變 `full` 的量法（只改上限）。
- 逐 export 的「絕對上限」（例如每個 export ≤ 20 KB）：目前沒有依據訂值，先以快照比對累積資料。
- 修改 CI job 定義（`treeshake` job 已執行完整閘門，新情境自動包含）。

## 4. 驗收條件

量測一律指 `node scripts/verify-tree-shaking.mjs` 對同一個 tarball（或 `--source` 目錄）執行的結果。「runtime export」指 `api-report.txt` 中 `value <name>:` 行列出的名稱（與 `isolation` 相同來源）。

### 4.1 閘門：`full` 上限

- **AC-01** WHEN `full` 情境量到的總和 ≤ 87,000 THE SYSTEM SHALL 判閘門的 `AC-06` 檢查（沿用 `2026-11-30-per-component-esm-split` 的編號，下同）通過並印出「(limit 87,000)」；IF 總和 > 87,000 THEN THE SYSTEM SHALL 判失敗、以結束碼 1 結束，並印出量測值與上限。（邊界：87,000 通過、87,001 失敗。）

### 4.2 閘門：逐 export 尺寸快照（`export-sizes` 情境）

- **AC-02** WHEN 執行 `export-sizes` 情境 THE SYSTEM SHALL 對每個 runtime export 量出一個 gzip bytes 值，口徑為：以 `export { <name> } from '@arkite-ui/core'` 為 entry、全部 export 一次 build、除 `@arkite-ui/core`、`clsx`、`tailwind-merge` 以外的相依皆 external、值為 entry chunk 與其 static import 可達 chunk 的 gzip level 9 bytes 總和；並印出最大的 10 個 export 與所有超出容差的 export。
- **AC-03** IF 某個 export 的量測值 − 快照值 > max(1,000, ⌈快照值 × 0.10⌉) THEN THE SYSTEM SHALL 判失敗，訊息逐一列出 export 名稱、快照值、量測值與差值，並說明「若是預期的增長，以 `--update-snapshot` 更新並在 MR 中說明」。
- **AC-04** IF 某個 export 的快照值 − 量測值 > max(1,000, ⌈快照值 × 0.10⌉) THEN THE SYSTEM SHALL 判失敗，訊息標明快照過期並要求以 `--update-snapshot` 更新。
- **AC-05** IF 有 runtime export 不在快照中，或快照列出的名稱不是 runtime export THEN THE SYSTEM SHALL 判失敗並列出這些名稱。
- **AC-06** `[property]` WHEN 對同一個 tarball 連續兩次執行 `--scenario export-sizes --update-snapshot` THE SYSTEM SHALL 寫出 byte-identical 的 `bundle-sizes.txt`；格式為開頭的 `#` 說明註解，之後每個 runtime export 恰好一行 `<name> <bytes>`，依名稱以 code point 排序。
- **AC-07** WHEN 以 `--update-snapshot` 執行且選到 `export-sizes` THE SYSTEM SHALL 重寫 `bundle-sizes.txt` 後再比對（因此該次比對通過）；IF 以 `--update-snapshot` 執行但 `isolation` 與 `export-sizes` 都沒選 THEN THE SYSTEM SHALL 以結束碼 2 結束。未帶 `--update-snapshot` 時 THE SYSTEM SHALL NOT 寫入任何快照檔。
- **AC-08** IF `bundle-sizes.txt` 不存在 THEN THE SYSTEM SHALL 判該情境失敗並提示以 `--update-snapshot` 建立；IF 快照有無法解析的行 THEN THE SYSTEM SHALL 判失敗並印出該行。
- **AC-09** IF build 結果中某個 entry 沒有匯出它對應的名稱，或量到的 export 數不等於 runtime export 數 THEN THE SYSTEM SHALL 判該情境無法執行（失敗），不得以空量測通過。
- **AC-10** WHEN 在某個輕量 export（例如 `Badge`）自己的原始檔加入一個在 render 中使用的 2,000 B 不可壓縮字串常數並重新 build THE SYSTEM SHALL 讓 `export-sizes` 對 `Badge` 失敗、`full` 仍通過，且不 import 該模組的 export 不出現在失敗清單中。
- **AC-11** WHEN 在共用模組（例如 `src/utils/cn.ts`）加入約 24 kB 不可壓縮常數 THE SYSTEM SHALL 讓 `full` 與 `export-sizes` 都失敗。
- **AC-12** WHEN 執行 `pnpm verify:treeshake`（不帶參數）THE SYSTEM SHALL 包含 `export-sizes` 情境，且在合併 commit 上全部通過（亦即提交的 `bundle-sizes.txt` 與該 commit 的量測在容差內）；新增情境使閘門總執行時間增加不超過 15 秒（本機量測，記錄於 `03-build.md`）。

### 4.3 文件與發佈

- **AC-13** WHEN 在 repo 中（排除 `changes/`、`CHANGELOG.md`）搜尋 `77,000`、`77_000`、`77 kB` THE SYSTEM SHALL 沒有任何結果；同樣搜尋 `87,000`／`87_000`／`87 kB` SHALL 命中 `scripts/verify-tree-shaking.mjs`（`LIMITS` 與檔頭註解）、`ARCHITECTURE.md`、`CONTRIBUTING.md`、`DESIGN.md`、`README.md`、`smoke/treeshake/README.md`，以及重新生成的 `llms.txt`、`llms-full.txt`。
- **AC-14** WHEN 讀者看 `CONTRIBUTING.md` 的「Bundle Size Budget」 THE SYSTEM SHALL 提供：`full` 保護什麼（tree-shaking 失效時的整庫成本與整庫增長趨勢，不負責抓單一元件）、D2 的重訂規則、`export-sizes` 的口徑與容差、更新快照的指令，以及「diff 中出現非預期的大增量應修 import 而不是接受快照」。`scripts/verify-tree-shaking.mjs` 檔頭的 SCENARIOS 清單與 `smoke/treeshake/README.md` 同步列出新情境。
- **AC-15** WHEN 執行 `pnpm changeset status --since=origin/main` 與 `./scripts/verify-changesets.sh` THE SYSTEM SHALL 看到一個 patch changeset 說明預算變更，且兩者通過。
- **AC-16** WHEN 比對本 change 的 diff 與 `e58f2fc` THE SYSTEM SHALL 沒有 `src/` 的變更；`api-report.txt`、`bundle-isolation.txt`、`package.json` 的 `exports`／`files`／`sideEffects` 不變；`tarball-shape`、`isolation`、`reverse-control`、`cjs-shared-state` 情境照常通過。

## 5. 資安觸發標注

無。不涉及認證、資源存取、CI 憑證、CSRF、上傳／webhook 或 AI/LLM；只改本機與 CI 已在執行的閘門腳本與文件，CI job 定義不變。

## 6. 風險／未決

- **Chunk 重新切分的噪音**：多 entry build 中，新增或移除某個 export 可能改變共用 chunk 的切法，使不相干 export 的 closure 加總小幅變動。0.25 → 0.26 實測 51 個 export 完全不變、85 個變動小於 150 B，遠低於 1,000 B 下限。若實作後出現超過容差的不相干漂移，退回 D4 的替代二（逐 export 單獨 build），回到 Design 修訂。
- **平台差異**：CI（`node:22-alpine`）與本機（Node 25）zlib 差 0.5% 到 0.7%；最大 export 約 25 KB，差約 175 B，在 1,000 B 下限內。本機 `--update-snapshot` 的結果在 CI 上應通過，AC-12 以 CI 結果為準。
- **快照工作流的成本**：增長超過容差的 MR 要多提交一個快照 diff。這是刻意的審查點，與 `bundle-isolation.txt` 相同。
- **README 承諾變大**：對外從 77 kB 改為 87 kB。實際 consumer 付出由逐 export closure 決定，這個數字只代表全部用上或 tree-shaking 失效時的上限。
- **逐 export 快照不是上限**：一連串各自在容差內的小增長不會失敗，總量由 `full` 與 D2 的發版檢查兜底。

## 7. 待問清單

| ID  | 問題                                                                                                              | 建議                                                                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Q1  | 接受 README／`DESIGN.md` 對外寫「whole library ≤ 87 kB gzip」嗎？或改成不寫整庫數字、只寫 `Button` 單獨 ≤ 15 kB？ | 保留整庫數字並改為 87 kB；它是 tree-shaking 失效時的最壞情況，對評估者有參考價值                                 |
| Q2  | T1（theme 工具從 `.` 移出，`full` −4,752）要不要列入 1.0 的 API 清理？                                            | 不列。正常 tree-shake 的 consumer 不付這筆，只會讓 `full` 好看，卻要 consumer 改 import                          |
| Q3  | T7（locale 依元件拆分，讓只用 `Alert`／`Toast`／`Steps` 的頁面少約 1.5 KB 到 2.5 KB）要不要開下一個 change？      | 要，排在 0.27 下一批之後；用本 change 的逐 export 快照量效果                                                     |
| Q4  | D5 容差 max(1,000 B, 10%) 是否太鬆或太緊？                                                                        | 採建議值；它會讓 0.26 的 `Steps`、`Alert`、`Toast`、`AdminLayout` 增量全部需要明確更新快照，而共用 util 小改不會 |

## 附錄：量測方法（可重現）

1. 逐 change：`git rev-list --first-parent 54af28f..5775a2f^2`，篩出改到 `src/` 非 test、非 story `.ts`/`.tsx` 的 commit（25 個），每個 `git archive` 到暫存目錄、symlink 本 repo 的 `node_modules`、執行 `tsup`，再以 `node scripts/verify-tree-shaking.mjs --source <dir> --scenario full` 量測。
2. 逐元件：以 `--keep` 保留閘門的 throwaway app，用相同的 Vite 設定與 `externalExceptBundled` 口徑打包「全部 runtime export 扣掉某群組」與「只有某群組」，名稱來自各 `src/components/*/index.ts` 的 esbuild metafile `exports` 與 `src/index.ts` 的交集。
3. 逐原始檔：esbuild 以相同 external 口徑打包 `src/index.ts`（minify、metafile），讀 `bytesInOutput`；esbuild 的 gzip 總和（0.26.0：76,758）與 Rollup（75,619）相差 1.5%，只用來排序與定位，不當作正式數字。
4. 逐 export closure：`isolation` 相同的多 entry build（`experimentalMinChunkSize: 0`），相依口徑改為 `externalExceptBundled`，對每個 entry 的 static closure 加總 chunk gzip。本機兩次執行輸出相同。
5. 瘦身實測：T1 改暫存樹的 `src/index.ts` 後跑閘門；T4、T5 在 esbuild 產物上以字串替換估上限；T6 在閘門 `full` 產物上搜尋 `console.warn`、`NODE_ENV`、`[arkite-ui]`。

## 修訂紀錄

| revision | 日期       | 內容 |
| -------- | ---------- | ---- |
| 1        | 2026-12-09 | 初版 |
