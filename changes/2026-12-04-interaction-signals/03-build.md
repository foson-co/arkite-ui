# 03 Build：互動訊號

based_on_proposal_revision: 5
based_on_design_revision: 5
based_on_plan_revision: 5

> **已重新確認（2026-12-05，S4b 開工前）：** `based_on_*` 由 1 改為 2。S4b 的開發者讀過 Proposal、Design、Plan 的 revision 2 與 README 的修訂紀錄，確認的範圍見 S4b 一節「開工前重新確認」。摘要：已完成的 S1、S2、S4、S5 與 revision 2 的差異只有 AC 措辭（AC-04、AC-05、AC-10、AC-30、AC-33）與 Navbar 標記的位置；Navbar 由 S4b 重做（本次）；S3 的「需要上游決定的事」第 1 到 4 點由 Design 3.2 revision 2 換機制取代，不再適用，S3 依 revision 2 重做（尚未開始）；S5 的「請 orchestrator 決定」1、2、4 與 S4 的待裁決 3 轉為 Proposal 待問 Q6、Q7、Q9、Q10（尚未裁決，S5b 等裁決）。本檔 S0 到 S5 各節是當時依 revision 1 寫的紀錄，內容不改寫。

- Repository：`arkite-ui`，分支 `feat/interaction-signals`（已 rebase 到含松煙的 `main`，`8de6c96`）
- 發版目標是 **0.24.0**（README 的發版裁決）；上游文件寫 `0.25.0` 之處以 README 為準
- 工作樹：S0、S1 在 repository 主工作樹進行
- 未 push；每個切片一個本機 commit

## 進度

| 切片 | 狀態           | Commit                                     | 備註                                                                                                                                       |
| ---- | -------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| S0   | 完成           | `89a602f`                                  | 兩個前置都有結論；hover 公式有四點要回 Design／Proposal（見「S0 結論」）。rebase 前是 `4e5137e`                                            |
| S1   | 完成           | `394d815`                                  | 18 個元件檔改用共用的 focus 定義；有三點請 orchestrator 裁決（見 S1 一節）                                                                 |
| S2   | 完成           | `ff5aee3`                                  | 16 個元件檔改用共用的 focus 定義；有四點請 orchestrator 裁決（見 S2 一節）                                                                 |
| S3   | 完成           | `4f9baab`                                  | revision 2 機制（V6）：只修預設主題 light 的主要按鈕 hover；AC-46 以 tarball 重驗五條路徑                                                  |
| S4   | 完成           | `cba5b55`                                  | 目前位置標記；Q1、Navbar 標記位置、`renderLink` 的 `aria-current` 待裁決（見 S4 一節）                                                     |
| S5   | 完成           | `bf6bbee`                                  | 連結底線、Tree 標記、今天的外框；AC-29 部分實作，有四點請 orchestrator 裁決（見 S5 一節）                                                  |
| S4b  | 完成           | `c610e1b`                                  | Navbar 標記改貼 Navbar 底緣（revision 2）；有兩個連帶的可見改變請 orchestrator 決定（見 S4b 一節）                                         |
| S5b  | 完成           | `5a5ff20`、`421c33d`、`0fbf12f`、`ba4ecd7` | Q6（Tree 標記 `accent-foreground`）、Q9（AC-47）、Q13、Q14（Navbar 連結的 span 與 focus 外框）；在獨立 worktree 做，本節由 S6 的開發者補記 |
| S6   | 完成           | S6 一節所在的 commit                       | `DESIGN.md`、`MIGRATION.md`、Storybook 文件、changeset、`llms-full.txt`；AC-04 的原生 `<select>` 案例                                      |
| S7   | 完成（第一版） | S7 一節所在的 commit                       | 證據 harness（三組套件 × 六主題 × 兩模式）；AC-33 PASS；正式證據待獨立驗證者重跑                                                           |

## 開工前 baseline

2026-12-04，於 `69a26c1`（工作樹乾淨）。本 change 尚未動任何產品程式碼，所以這個 commit 的套件內容就是「松煙基準」。

| 指令                                                                 | 結果                                                                                                                              |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過（0 warning）                                                                                                                 |
| `pnpm typecheck`                                                     | 通過                                                                                                                              |
| `pnpm test`（`unit`）                                                | 通過：101 個檔、1492 個測試                                                                                                       |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：13 個檔、126 個測試，3.6 秒                                                                                                 |
| `pnpm format:check`                                                  | 通過                                                                                                                              |
| `pnpm verify:treeshake`（含 `pnpm build`）                           | PASS：button-only 10,834／15,000、lazy-route 11,524／16,000、full 66,587／77,000、motion 13,466／16,600（gzip bytes）             |
| `pnpm size`                                                          | 通過：`tailwind-preset.js` 965 B、`tokens.js` 1.29 kB、`theme.js` 3.01 kB（brotli）                                               |
| `pnpm build` 後 `git status`                                         | 乾淨；`llms.txt`、`llms-full.txt`、`api-report.txt` 無差異                                                                        |
| `pnpm smoke:next`                                                    | PASS（Next 15.5.23、React 19.2.8、Tailwind 4.3.3）。這一次是在暫時加了 hover 探測區塊的工作樹上跑的；收尾時在還原後的工作樹又跑過 |

沒有既有失敗。之後任何紅燈都是本 change 造成的回歸。`pnpm smoke:next` 每次都會改到 `smoke/next/pnpm-lock.yaml`，跑完已還原。

## S0 可行性與測試基礎

### 結論摘要

| 前置                                                 | 結論                                                                                                                                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. hover 公式的建置可行性                            | **建置面可行**：三條建置路徑都原樣保留 `@supports` 區塊，Chromium 145 算出預期的顏色，AC-16 的 consumer 覆寫也成立。**但照 Design 3.2 的字面實作會有四個問題**，都要回上游，S3 在那之前不要開始（見「需要上游決定的事」1 到 4） |
| 2. `forced-colors` 能否成為常駐測試                  | **可以。** Playwright 的 `page.emulateMedia({ forcedColors: 'active' })` 透過 vitest 的 browser command 可用，已是 `style-browser` 的常駐測試，不需要 Design 9.2 的退路                                                         |
| 3. 真鍵盤量測（Plan 的可行性 2）                     | **可以。** `vitest/browser` 的 `userEvent.tab()` 送出真正的 Tab 鍵，元素符合 `:focus-visible`；`outline-*` 的 computed 值與對比都量得到                                                                                         |
| Design 3.1 的四組 class 能否被 Tailwind 4.2.1 編出來 | 可以：`focus-visible:`、`peer-focus-visible:`、`has-[:focus-visible]:` 搭配 `outline-2`／`outline-offset-2`／`outline-offset-0`／`outline-ring` 都有規則，computed 值是 `solid`、`2px`、`2px` 或 `0px`、`--ring` 的顏色         |

### 前置 1：hover 自適應公式

**做法。** 把 Design 3.2 的區塊暫時加在 `src/styles/index.css` 檔尾（`@supports (color: oklab(from red l a b)) { @layer theme { :root, :host { --color-primary-hover: oklab(from var(--color-primary) calc(l * 0.88 + 0.12 * clamp(0, (0.35 - l) * 1000, 1)) calc(a * 0.88) calc(b * 0.88)); } } }`），在三條建置路徑各量一次，量完以 `git checkout` 還原。**`index.css` 在本 commit 沒有任何變動**，公式留給 S3。探測用的 spec 與腳本沒有提交。

套件沒有 `dist/styles.css`：`exports` 的 `./styles.css` 指向 `src/styles/index.css`，樣式表以原始碼出貨，由 consumer 自己的 Tailwind 編譯。所以「打包後的樣式」指的是 tarball 裡的 `src/styles/index.css` 經 consumer 建置後的結果，下表第 2、3 列就是這條路徑。

| 建置路徑                                                                                                                     | 區塊是否保留                                                                                                  | Chromium 145.0.7632.6 的結果                                   |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `style-browser`（`@tailwindcss/vite` 4.2.1，dev，未壓縮）                                                                    | 是                                                                                                            | 見下表                                                         |
| `pnpm smoke:next`（Next 15.5.23、`@tailwindcss/postcss` 4.3.3、Next 的 CSS 壓縮），`smoke/next/.next/static/css/*.css`       | 是：`@supports (color:oklab(from red l a b)){@layer theme{:host,:root{--color-primary-hover:oklab(from var(…` | 與下表逐值相同；真的把指標移到 `Button` 上讀到同一個值         |
| `pnpm pack` 的 tarball 解開成拋棄式 app 的 `node_modules/@arkite-ui/core`，Vite 7.3.1 production build（`@tailwindcss/vite`) | 是；`build.cssMinify` 為預設的 esbuild 與 `lightningcss` 各建一次，都保留                                     | 與下表逐值相同；真的把指標移到打包後的 `Button` 上讀到同一個值 |

第三條路徑 Plan 寫的是「松煙的證據 harness」。松煙的 `capture.mjs` 會把截圖寫回松煙的證據目錄，而那個目錄不得變動，所以改用同一種 consumer 形狀的一次性腳本（tarball 解開、peer 以 symlink 指向本 repo 的 `node_modules`、`vite build` 加 `@tailwindcss/vite`），沒有執行 `capture.mjs`。

三條路徑量到的值相同（左：token 解析出的 computed 值；右：同一主色套松煙基準公式 `color-mix(in oklab, <主色> 88%, black)`；方括號是畫到 canvas 讀回的 8-bit sRGB）：

| `--primary`                          | 新公式                                                    | 基準公式                                             | 比較                       |
| ------------------------------------ | --------------------------------------------------------- | ---------------------------------------------------- | -------------------------- |
| default light `24 10% 13%`           | `oklab(0.339177 0.00386954 0.00572634)` [59,55,52]        | `oklab(0.219177 0.00386954 0.00572634)` [29,26,23]   | 提亮（預期）               |
| default dark `40 15% 94%`            | `oklab(0.842033 0.000405245 0.00387028)` [204,203,200]    | 同左                                                 | 逐字相同                   |
| violet light `250 100% 65%`          | `oklab(0.495396 0.0474097 -0.213945)` [88,63,215]         | 同左                                                 | 逐字相同                   |
| violet dark `250 100% 67%`           | `oklab(0.513722 0.0501143 -0.202412)` [96,72,215]         | `oklab(0.513722 0.0501144 -0.202412)` [96,72,215]    | **字串差一位**，8-bit 相同 |
| neutral light `220 9% 20%`           | `oklab(0.396728 -0.000996917 -0.0102751)` [68,71,77]      | `oklab(0.276728 -0.000996917 -0.0102751)` [37,40,45] | 提亮（預期）               |
| neutral dark `0 0% 98%`              | `oklab(0.866623 0.0000392604 0.0000173616)` [211,211,211] | 同左                                                 | 逐字相同                   |
| ocean light `210 100% 45%`           | `oklab(0.500273 -0.0412474 -0.166035)` [0,96,194]         | 同左                                                 | 逐字相同                   |
| ocean dark `210 100% 60%`            | `oklab(0.594428 -0.0472948 -0.147889)` [41,128,215]       | 同左                                                 | 逐字相同                   |
| forest light `152 60% 33%`           | `oklab(0.487097 -0.095332 0.038575)` [27,113,73]          | 同左                                                 | 逐字相同                   |
| forest dark `152 60% 48%`            | `oklab(0.640662 -0.127826 0.0527255)` [40,165,106]        | 同左                                                 | 逐字相同                   |
| ark-crm `#2563eb`（`221 83% 53%`）   | `oklab(0.479475 -0.0239316 -0.188001)` [28,82,198]        | 同左                                                 | 逐字相同                   |
| mutant-go `#4263EB`（`228 81% 59%`)  | `oklab(0.490831 -0.00583595 -0.182643)` [54,83,198]       | 同左                                                 | 逐字相同                   |
| ark-shield `#10b981`（`160 84% 39%`) | `oklab(0.607366 -0.12414 0.0394743)` [11,154,106]         | 同左                                                 | 逐字相同                   |

其他在 `style-browser` 量到的：

- `dark` class 掛在 `<html>` 時，token 以 dark 的主色計算：`oklab(0.842033 0.000405245 0.00387028)`，與基準公式逐字相同（Design 第 1 節的事實 2 成立）。
- AC-16 的形狀：在樣式表之後加不分層的 `:root { --color-primary-hover: rgb(1, 2, 3) }`，token 與真的被 hover 的 `Button` 都是 `rgb(1, 2, 3)`。覆寫寫在 `@layer theme` 內時，consumer 不分層的規則勝出。Next 與 Vite 兩條 consumer 路徑也各量過一次，結果相同。
- 真的把指標移到 `Button` 上、等轉場結束後讀到的 `background-color` 等於 token 的值（三條路徑都是 `oklab(0.339177 0.00386954 0.00572634)`）。

**範圍掃描**（`createTheme()` 對 4096 個三位 hex 的 light 與 dark 主色，共 8192 個；`style-browser`）：

| 項目                                                        | 結果                                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------- |
| OKLab L ≥ 0.35 的主色                                       | 7887 個                                                           |
| 其中新公式與基準公式的 8-bit sRGB 最大差距                  | **0**（AC-11、AC-34 的容許值是 1）                                |
| 其中 computed 字串不同的                                    | **110 個**（1.4%），都是某一個分量的最後一位有效數字差 1          |
| OKLab L < 0.35 的主色                                       | 305 個（與 Proposal 附錄 A.2 的數字一致）                         |
| 其中新公式與「往白混 12%」（AC-12 的定義）的 8-bit 最大差距 | **35**（AC-12 的容許值是 1）；超出的全部落在 L 0.349 到 0.35 之間 |
| 落在 L 0.349 到 0.35 之間的主色                             | 4 個：`228 56% 30%`、`240 33% 30%`、`340 60% 25%`、`12 71% 23%`   |

### 前置 1 的四個發現（要回上游）

**發現 1：門檻不是開關，是一段寬 0.001 的斜坡。** `clamp(0, (0.35 - l) * 1000, 1)` 在 L 介於 0.349 與 0.35 之間時是 0 到 1 之間的值，不是 Design 3.2 說的「0 或 1 的開關」。這一段裡的主色得到的是「加深 12% 再提亮一部分」：

- `340 60% 25%`（L 0.349948）：hover 的 L 是 0.3142。基準公式是 0.3080（比常態暗 0.042），新公式只暗 0.036——**比現行弱**，與 Proposal D9「沒有任何一個的 hover 回饋比原本弱」不符。
- 以 hsl 明度每 0.0005% 一步掃過灰階（4001 個取樣，L 約 0.341 到 0.361）：202 個落在斜坡上，其中 13 個的 hover 色與常態色的 L 相差不到 0.004，等於沒有 hover 回饋。
- AC-12 是 `[property]`（「L < 0.35 的任意顏色」），在這一段不成立。
- 把乘數 `1000` 換成 `1000000` 或 `1000000000`，同一組 4001 個取樣落在斜坡上的是 **0 個**，判錯邊的也是 0 個；兩種寫法 Chromium 145 的 `CSS.supports()` 都是 true。單精度浮點數在 0.35 附近的間隔約 3e-8，乘上 `1000000000` 之後任何不等於 0.35 的 L 都會被 `clamp` 夾到 0 或 1，所以它在實務上就是真正的階梯；這一句是推算，實測只有上面那組取樣。
- `contrast.ts` 的 TS 複本若寫成 `L < 0.35` 的硬階梯（Design 3.2 的描述），在斜坡上會與 CSS 不一致：L 最多差 0.12，換成亮度約差 0.05，是 AC-18 容許值 0.005 的十倍。
- 應回退的層：**Design 3.2**（公式裡的常數）。AC 不必改，前提是常數改到斜坡窄於顏色的解析度。

**發現 2：「門檻以上逐字相同」不成立，成立的是「8-bit 相同」。** Design 3.2 與 Proposal D8、附錄 A.2 寫「連 computed 的 `oklab(...)` 字串都相同」，取樣剛好沒有碰到會差的顏色。實測 7887 個門檻以上的主色有 110 個字串不同，**內建 preset 的 violet dark 就是其中之一**（`0.0501143` 對 `0.0501144`）。原因是兩條運算路徑（`color-mix` 與 relative color 的 `calc`）的浮點捨入不同；畫出來的 8-bit 顏色在全部 7887 個上完全相同。

- AC-11、AC-34 寫的是「8-bit sRGB 每個 channel 相差 ≤ 1」，實測最大差距 0，**兩條 AC 都成立**。
- 受影響的是敘述與測試寫法：S3 與驗證者的測試要比 8-bit，不能比 computed 字串。
- 若一定要逐字相同，量過一個替代寫法：`color-mix(in oklab, var(--color-primary) 88%, oklab(from var(--color-primary) clamp(0, (0.35 - l) * 1000, 1) 0 0))`（混色的另一端依主色明度是黑或白，門檻以上與基準走同一條 `color-mix` 路徑）。同一組 7887 個主色字串不同的是 **0 個**，門檻以下的 8-bit 結果與 Design 的公式相同。這是換公式，屬 Design 的決定；**本切片沒有採用**，只提供數字。
- 應回退的層：**Design 3.2**（一句敘述），連帶 Proposal D8 與附錄 A.2 的同一句。

**發現 3：AC-17 的字面在編譯後的樣式表上本來就不成立。** AC-17 要求「編譯後的樣式表裡，基準公式的宣告不在任何 `@supports` 之內」。Tailwind 會替 `color-mix(in oklab, …)` 自動產生 fallback（Design 第 1 節的事實 3），所以松煙基準的編譯產物就已經是：

```css
--color-primary-hover: color-mix(in srgb, hsl(var(--primary)) 88%, black);
@supports (color: color-mix(in lab, red, red)) {
  --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, black);
}
```

`@supports` 之外的是 Tailwind 產生的 sRGB 版本，基準公式（oklab）本身在 `@supports (color: color-mix(in lab, red, red))` 之內。三條建置路徑都一樣，與本 change 無關。

- AC-17 的後半（「新公式只出現在 `@supports (color: oklab(from red l a b))` 之內」）在三條路徑都成立。
- AC-17 的前半要改成對「原始碼的 `index.css`」斷言，或改成「基準公式不在 relative color 的 `@supports` 之內」。Design 9.1 的「樣式表結構」測試讀的是 `index.css` 原始碼，那樣寫是成立的。
- 應回退的層：**Proposal AC-17**（措辭）。

**發現 4：舊瀏覽器的 fallback 只對「完全不支援」的瀏覽器成立，對「部分支援」的沒有證據。** 查證來源是 MDN 的 `@mdn/browser-compat-data` 8.1.12（2026-12-04 取自 GitHub `mdn/browser-compat-data` 的 `css/types/color.json`；MDN 頁面上的相容表由這份資料產生）：

| 功能                             | Chrome／Edge                                                                              | Firefox | Safari       |
| -------------------------------- | ----------------------------------------------------------------------------------------- | ------- | ------------ |
| `oklab()`                        | 111                                                                                       | 113     | 15.4         |
| `color-mix()`                    | 111                                                                                       | 113     | 16.2         |
| `oklab()` 的 relative color 語法 | **122**；119 到 121 標為 partial：「`l` 解析成 0 到 100 而不是 0 到 1」（crbug 40940488） | 128     | 16.4（見下） |
| `clamp()`                        | 79                                                                                        | 75      | 13.1         |
| `@layer`                         | 99                                                                                        | 97      | 15.4         |

- Proposal 第 6 節寫的「Chrome 119、Safari 16.4、Firefox 128」是語法第一次出現的版本，查證屬實。但這條公式對 `l` 做運算，**算得對的最低版本是 Chrome 122、Firefox 128**。
- Safari：資料對 `oklab()` 的 relative 語法只寫 16.4、沒有附註；但同一份資料對 `rgb()`、`hsl()`、`hwb()`、`lch()`、`oklch()`、`color()` 的 relative 語法都標了「16.4 到 18 之前是依舊版規格實作，channel 值的運算不正確，需要帶單位」，對應 WebKit bug 267647「Relative color syntax should be unitless」，18 修正。`oklab()` 在那一段版本是否也受影響，資料沒有寫，本機也沒有那些版本可以量。
- Design 第 6 節的「不支援 relative color → `@supports` 不成立 → 維持現行公式」對 Chrome ≤ 118、Firefox ≤ 127、Safari ≤ 16.3 成立：條件式是語法層的判斷，那些版本不認得 `from`。
- **缺口**是 Chrome 119 到 121 與（可能的）Safari 16.4 到 17.x：`@supports (color: oklab(from red l a b))` 在這些版本會成立，但公式裡的運算不一定照規格算。
  - Chrome 119 到 121：依資料的描述，`l` 在 0 到 100 的尺度上。推論是門檻 `0.35 - l` 幾乎永遠是負的，結果等同基準公式的加深——**這是推論，沒有實測**。
  - Safari 16.4 到 17.x：如果 `l` 在那裡是百分比型別，`0.35 - l` 是不合法的 `calc`，自訂屬性代入 `background-color` 後整個宣告失效，**hover 時主要按鈕的底色會變成透明**。這也是推論，沒有實測；但若屬實是比「沒有改善」嚴重得多的退步。
- 一個可以縮小缺口的作法：把整條公式寫進 `@supports` 的條件裡（Chromium 145 的 `CSS.supports('color: oklab(from red calc(l * 0.88 + 0.12 * clamp(0, (0.35 - l) * 1000, 1)) calc(a * 0.88) calc(b * 0.88))')` 是 true）。會在解析階段拒絕這個運算的瀏覽器就會落回基準公式。它擋不住「解析通過但尺度不同」的情況，而且 AC-17 把條件式的字串寫死了，所以這是 Design 與 Proposal 的決定，**本切片沒有採用**。
- 應回退的層：**Design 3.2 與第 6 節**（條件式與 fallback 的涵蓋範圍），**Proposal AC-17**（條件式字串）、第 6 節的瀏覽器版本。

### 前置 2：`forced-colors`

- `src/test-commands.style.ts` 定義 browser command `emulateMedia`，內容就是 Playwright 的 `page.emulateMedia(options)`；在 `vitest.config.ts` 的 `style-browser` project 以 `browser.commands` 註冊。spec 端以 `vitest/browser` 的 `commands.emulateMedia({ forcedColors: 'active' })` 呼叫。
- 實測（`src/theme/interaction-harness.style.test.tsx` 的 `forced-colors emulation`）：模擬開啟後 `matchMedia('(forced-colors: active)').matches` 為 true；以 `focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none` 畫的框（元件目前的寫法）computed `box-shadow` 變成 `none`、`outline-style` 是 `none`，也就是沒有任何指示（Proposal 坑 2 屬實）；以 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring` 畫的框仍是 `solid`、`2px`、offset `2px`。還原後 `matches` 回到 false。
- 模擬是設在 Playwright 的 page 上，不是測試的 iframe，而且會留到下一個測試檔。`withForcedColors()` 在 `finally` 還原。vitest 的 Playwright provider 每個平行 session 各有自己的 page，同一個 session 內的測試檔依序執行，所以不會影響同時在跑的其他檔。
- AC-07 因此可以由 S1、S2、S4 的常駐 spec 直接涵蓋，不必留給 S7；S7 仍要出 `forced-colors` 的截圖（AC-44）。

### 建立的測試基礎

都是測試專用：不在 tsup 的 entry 清單、不從 `src/index.ts` 匯出、不在 `package.json` 的 `files`。`npm pack --dry-run` 仍是 399 個檔，沒有任何測試或 fixture。

| 檔案                                               | Project         | 內容                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/theme/__fixtures__/browser-color.ts`          | `style-browser` | 對比計算：`resolveColor()`（任何 computed 顏色，含 `oklab(…)`，轉 8-bit sRGB 與 alpha）、`tokenColor()`、`compositeOver()`（半透明色先合成到底色）、`luminance()`／`contrast()`（用 `contrast.ts` 的公式）、`paintedBackground()`（元素自己的，或它周圍的實際底色）、`channelDistance()`、`rgbString()` |
| `src/theme/__fixtures__/interaction.ts`            | `style-browser` | focus 量測：`tabTo()`（真的按 Tab 直到目標取得焦點，並確認 `:focus-visible`）、`readOutline()`（`outline-style`／`width`／`offset`／顏色／alpha／對周圍底色的對比）。hover：`whileHovered()`、`settle()`、`parkPointer()`、`clickAndPark()`。`forced-colors`：`withForcedColors()`                      |
| `src/theme/__fixtures__/theme-matrix.tsx`          | `style-browser` | 主題切換：`PRESET_CASES`（五個 preset × 兩個模式）、`brandCases(hex)`、`SURFACES`（四種底色）、`setTheme()`／`resetTheme()`（套在 `<html>`）、`SurfaceBlock`                                                                                                                                            |
| `src/theme/__fixtures__/focus-source-scan.ts`      | `unit`          | 原始碼掃描：`componentSources()`、`scanFocusSource()`、`scanComponents()`、`splitClass()`。三條規則對應 AC-08 的 (a)(b)(c)：`translucent-ring`、`focus-shadow`、`outline-removed`                                                                                                                       |
| `src/theme/__fixtures__/selected-states.tsx`       | `style-browser` | AC-35 清單的 13 個場景與 `recordComputed()`                                                                                                                                                                                                                                                             |
| `src/theme/__fixtures__/interaction-baseline.json` | `style-browser` | 基準 fixture，從 `69a26c1` 產生：14 個主題的主要按鈕常態色與 hover 色（AC-34）；13 個場景 × light／dark 的每個元素的 `color`、`background-color`、四邊 `border-color`、`box-shadow`（AC-35）                                                                                                            |
| `src/test-commands.style.ts`                       | Node 端         | `emulateMedia` command；`interactionBaselineSource()`（決定基準 spec 是比對還是重寫 fixture）                                                                                                                                                                                                           |
| `src/theme/interaction-harness.style.test.tsx`     | `style-browser` | 18 條，檢查上面的量測工具本身，不檢查任何元件：真 Tab 與 `:focus-visible`、滑鼠點按鈕不出框而點文字輸入會出框、`peer-`／`has-` 的指示元素、半透明 1px 框讀到 1.70:1、40 格主題與底色矩陣量到的對比等於 `contrast.ts` 的算術值（差距 < 1%）、真 hover 與指標歸位、`forced-colors`                        |
| `src/theme/interaction-baseline.style.test.tsx`    | `style-browser` | 40 條：14 個主題的 hover（順帶斷言 hover 時 `opacity` 是 1、底色 alpha 是 1）；26 個場景比對 fixture                                                                                                                                                                                                    |
| `src/theme/focus-source.test.ts`                   | `unit`          | 9 條：掃描器自身 5 條；對元件原始碼 4 條（棘輪，見下）                                                                                                                                                                                                                                                  |
| `vitest.config.ts`                                 |                 | `style-browser` 加 `browser.commands: { emulateMedia }` 與 `provide: { interactionBaselineSource }`                                                                                                                                                                                                     |

**fixture 的產生指令**（只能在工作樹的產品檔案與 HEAD 相同時執行，否則直接報錯）：

```bash
UPDATE_INTERACTION_BASELINE=1 pnpm vitest run --project style-browser \
  src/theme/interaction-baseline.style.test.tsx
```

產出的 JSON 不需要再過 Prettier（`prettier --check` 通過）。`_source.commit` 是 `69a26c1`。**只能在本 change 的分出點重產**；分支 rebase 到新的 `main` 之後，要在還沒有任何產品變更的 commit 上重產，否則會把本 change 自己的輸出凍結成基準。

**原始碼掃描的現況**（`focus-source.test.ts` 的起點）：

- 80 個元件檔裡 39 個有命中：`translucent-ring` 34 處、`focus-shadow` 142 處、`outline-removed` 58 處。
- 39 個檔 ＝ 含 `ring-ring` 的 35 個 ＋ `Alert` ＋ 只有例外的 3 個（`DropdownMenu`、`CommandPalette`、`Popover`），與 Proposal 附錄 B、C 的數字吻合。
- 58 處 `outline-removed` 裡，11 處是附錄 C 的例外（9 ＋ 2），已逐檔寫進測試的 `NO_OUTLINE_BY_DESIGN` 與 `OUTLINE_ON_WRAPPER` 兩張表，數量寫死。
- 其餘 36 個檔列在 `PENDING`，依 Plan 的切片分組：S1 18 個、S2 16 個、S4 2 個。

定向突變（都已還原）：在 `Badge.tsx` 加 `focus-visible:ring-1 ring-ring/40 outline-none` → 掃描測試 1 條轉紅並列出三筆；把一個沒有問題的檔加進 `PENDING` → 「過期項目」那條轉紅；把 `Tabs` pills 的作用中樣式改成 `bg-primary/90` → 基準 spec 2 條轉紅。

### 與 Plan／Design 的偏差（S0）

| #   | 偏差                                                                                                 | 原因                                                                                                                                                                                                      | 是否需回修上游                      |
| --- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 1   | focus 原始碼掃描測試在 S0 就建立（Plan 放在 S1），以「尚未處理的檔案」清單的形式                     | S1、S2、S4 之後會在各自的 worktree 並行，各自從同一張清單刪掉自己的檔案；清單先存在、按切片分組，合併時不會互踩。規則與例外表依附錄 C 寫定，S1 可以直接用                                                 | 否                                  |
| 2   | 基準 spec 現在就是常駐的比對測試（Plan：AC-35 的 spec 在 S6、hover 的 spec 在 S3）                   | 產生 fixture 與比對 fixture 是同一段程式碼；讓它從現在就跑，可以證明 fixture 可重現（連跑三次相同），也讓 S1 到 S5 改到不該改的選中狀態時當下就紅。這是實作者的回歸測試，**不是 AC-34、AC-35 的驗收測試** | 否                                  |
| 3   | `vitest.config.ts` 有改動（Plan 的受影響檔案只列 `src/` 下的測試輔助與 `03-build.md`）               | `forced-colors` 只能從頁面外切換，必須註冊 browser command；fixture 的重寫模式需要 `provide`                                                                                                              | 否                                  |
| 4   | 可行性 1 的第三條路徑沒有執行松煙的 `capture.mjs`                                                    | 它會覆寫松煙的證據目錄。改用同一種 consumer 形狀的一次性腳本，並多驗了 `cssMinify: 'lightningcss'`                                                                                                        | 否                                  |
| 5   | AC-35 的 fixture 記錄場景裡**每一個**元素，而不是只記選中的那一個；主題只有 default 的 light 與 dark | 不必逐一指定「哪個元素算選中」，結構改變（元素數不同）也會被抓到。主題維度 AC-35 沒有規定；需要更多主題時由 S6 擴充                                                                                       | 否                                  |
| 6   | hover 的 fixture 記了 14 個主題，但比對時跳過 default light 與 neutral light                         | 這兩個是 D8 要改的（主色 L < 0.35），其餘 12 個就是 AC-34 的清單。fixture 仍保留這兩筆基準值供 S3 對照                                                                                                    | 否                                  |
| 7   | 測試輔助放在 `src/theme/__fixtures__/`                                                               | Plan 沒有指定位置；比照松煙的 `css-vars.ts`、`computed-shadow.ts`。`*.style.test.tsx` 放在 `src/theme/`，沒有放進 `src/styles/`（松煙 S1 的提醒）                                                         | 否                                  |
| 8   | 舊瀏覽器的行為沒有實測                                                                               | 見「沒有驗證的事項」第 1 點                                                                                                                                                                               | 是（見「需要上游決定的事」第 4 點） |

### 給後續切片的提醒

1. **`transition-all` 與 `transition-colors` 都會讓 focus 外框不是立即完整的**（S1、S2、S4；Design 3.1 只點名了 `transition-all`）。以 `duration-200` 的探測按鈕、真 Tab 之後立刻讀：

   | 元素上的轉場 class                                                                  | 立刻讀到的 `outline`                                               |
   | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
   | `transition-all`                                                                    | 寬 0px、offset 0px、顏色是文字色——寬度、間距、顏色都在轉場         |
   | `transition-colors`                                                                 | 寬 2px、offset 2px，但顏色是文字色 `rgb(34, 30, 28)`，還沒變成赭色 |
   | `transition-[color,background-color,border-color,box-shadow,transform]`（不含外框） | 寬 2px、offset 2px、顏色 `rgb(173, 102, 31)`——立即完整             |

   Tailwind 4.2.1 的 `transition-colors` 含 `outline-color`。`Checkbox`、`Radio`、`Toggle`、`CheckboxCard`、`Input` 等用的都是 `transition-colors`，所以只處理 `Button` 的 `transition-all` 不夠。`tabTo()` 之後直接 `readOutline()`（不要先 `settle()`）就會抓到；AC-01 是「聚焦後立即量測」。

2. **真指標會留在原地。** Playwright 的指標位置跨測試、跨測試檔保留；停在之後某個測試渲染元件的位置上，那個元件就會處於 `:hover`，「靜止」的樣式會讀錯（例如 `Card` 的 hover 陰影）。用 `whileHovered()`、`clickAndPark()`，或在裸的 `userEvent.hover()`／`click()` 之後呼叫 `parkPointer()`。

3. **hover 要等轉場結束才讀，focus 不能等。** `whileHovered()` 內部已經 `settle()`；`readOutline()` 刻意不等。

4. **主題要套在 `<html>`。** `--color-*` 在 `:root` 解析後才往下繼承（松煙 F-1），套在包裝的 `<div>` 上不會改變 `bg-primary` 與 `--color-primary-hover`。`setTheme()` 就是這樣做的，`afterEach` 要呼叫 `resetTheme()`。

5. **比顏色用 8-bit，不要比 computed 字串。** 經過 `color-mix(in oklab, …)` 或 relative color 的值，computed 是 `oklab(…)` 而且最後一位會因運算路徑不同而差 1（發現 2）。`resolveColor()`／`paintedBackground()` 回傳 8-bit。期望值若來自 token，用 `tokenColor()`：canvas 對某些 `hsl()` 的捨入與元素的 computed 值差一階（ocean dark 的 `background` 是 `[15, 20, 26]` 對 `[15, 20, 25]`）。

6. **對比的期望值不要用絕對容許值。** 8-bit 捨入在高對比時移動比較多（neutral dark 的 17.7:1 差到 0.07）。門檻型的斷言（≥ 3:1）不受影響；等值型的用相對差距。

7. **原始碼掃描的兩個邊界**（S1 接手 `focus-source.test.ts` 時要知道）：(a) 只看得到寫在字串裡的完整 class，執行期拼出來的看不到；(b) 「`outline-none` 有沒有搭配 focus 外框」是以**同一個字串常值**判斷的——把 `outline-none` 與 `focus-visible:outline-2` 寫在 `cn()` 的兩個不同字串裡會被判為沒有搭配。Design 3.1 本來就規定不再寫 `outline-none`，所以修好的檔案除了附錄 C 的例外不該有任何 `outline-none`。

8. **`PENDING` 清單是棘輪。** 修好一個檔就從清單刪掉那一行，同一個 commit；留著會讓「過期項目」那條測試轉紅。S4 做完時三組都應該是空的，屆時把 `PENDING` 與相關說明一併移除，AC-08 才算完整生效。

9. **`ColorPicker` 的 `hover:ring-ring hover:ring-2` 與已選色票的 `ring-ring ring-2`** 不是 focus 前綴、也不帶透明度，掃描不會標它；Design 3.1 要求改成 `primary` 色的 `outline`（AC-10），S1 要自己記得。`Toggle` 在 `error` 時的 `ring-destructive ring-1` 同樣不會被標，它是錯誤標示而不是 focus，Design 沒有要求改。

10. **`*.style.test.tsx` 只在 `style-browser` 跑**，`pnpm test` 不會跑到；用到 `vitest/browser` 或 `node:fs` 的輔助不能混用（`css-vars.ts` 與 `focus-source-scan.ts` 只能給 `unit`，其餘四個只能給 `style-browser`）。

11. **`style-browser` 的時間**：兩個 browser project 合計由 3.6 秒變成約 10.5 秒（13 → 15 個檔、126 → 184 個測試），其中基準 spec 約 7 秒（14 次真 hover 各等一次 200ms 轉場）。Design 第 10 節要求記錄矩陣的實測時間，後續切片接著記。

### 並行建議（給 orchestrator 排 worktree）

| 切片 | 何時可以開始        | 會動到的檔案                                                                                                                                                                                                                        | 與誰重疊                                                                                              |
| ---- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| S1   | 現在                | 新增 `src/utils/focus.ts`；`PENDING.S1` 的 18 個元件檔；新增 focus 的 style spec；`focus-source.test.ts`（刪 `S1` 那一組）                                                                                                          | S5 之後會再改 `Button.tsx`、`CopyButton.tsx`（`variantStyles.link`）——S5 排在 S1 之後即可             |
| S3   | Design 3.2 修訂之後 | `src/styles/index.css`、`src/theme/contrast.ts`、`src/theme/presets.test.ts`、`src/theme/create-theme.test.ts`、新增樣式表結構測試與 hover 的 style spec；可能動到 `interaction-baseline.style.test.tsx` 的 `HOVER_REDEFINED_BY_D8` | 不碰任何元件檔，與 S1、S2、S4、S5 都不重疊                                                            |
| S2   | S1 合併之後         | `PENDING.S2` 的 16 個元件檔；`focus-source.test.ts`（刪 `S2` 那一組）                                                                                                                                                               | 與 S4 不重疊，可並行。與 S5 重疊：`DatePicker.tsx`、`DateRangePicker.tsx`、`Calendar.tsx`、`Tree.tsx` |
| S4   | S1 合併之後         | `sidebar/Sidebar.tsx`、`admin-layout/AdminLayout.tsx`、`navbar/Navbar.tsx` 與三者的測試、story；`focus-source.test.ts`（刪 `S4` 那一組）                                                                                            | 與 S2、S3、S5 都不重疊                                                                                |
| S5   | S1、S2 合併之後     | `Button.tsx`、`CopyButton.tsx`（link）、`DatePicker.tsx`、`DateRangePicker.tsx`、`Calendar.tsx`、`Tree.tsx` 與各自的測試、`Button` 的 story                                                                                         | 與 S4、S3 不重疊，可並行                                                                              |

- 可同時進行的組合：**S1 ∥ S3**；S1 之後 **S2 ∥ S4（∥ S3）**；S2 之後 **S5 ∥ S4（∥ S3）**。
- 每個切片都會動的共用檔：`focus-source.test.ts` 的 `PENDING`（各刪各的陣列，不同區段）、本檔（各自追加一節）。
- `interaction-baseline.json` 任何切片都不該改。

## 收斂比對（S0）

S0 不滿足任何 AC，是 AC-01、AC-02、AC-07、AC-11、AC-34、AC-35 的前置。對照 Plan 的 S0 項目：

| Plan 的 S0 項目           | 狀態   | 依據                                                                                           |
| ------------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| 開工前 baseline           | 已實作 | 上表。`pnpm smoke:next` 的第一次是在帶探測區塊的工作樹上跑的，收尾時在乾淨的工作樹重跑通過     |
| 可行性 1：hover 公式      | 已實作 | 三條建置路徑的結果與四個發現；瀏覽器版本已查證並註明來源。**舊瀏覽器的實際行為沒有量**（見下） |
| 可行性 2：真鍵盤量測      | 已實作 | `interaction-harness.style.test.tsx`，在 CI 用的指令下通過                                     |
| 可行性 3：`forced-colors` | 已實作 | 同上檔；常駐測試，不需退路                                                                     |
| 測試輔助                  | 已實作 | `__fixtures__/` 下四個新模組與 `test-commands.style.ts`                                        |
| 基準 fixture              | 已實作 | `interaction-baseline.json`；產生指令見上                                                      |
| 不改任何元件              | 已實作 | `git diff 69a26c1 -- src/components src/styles src/utils src/index.ts package.json` 為空       |

## 收尾檢查（S0）

2026-12-04，探測區塊已還原、`src/styles/index.css` 與 `69a26c1` 相同：

| 指令                                                                 | 結果                                                                                               |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                                               |
| `pnpm typecheck`                                                     | 通過                                                                                               |
| `pnpm test`                                                          | 通過：102 個檔、1501 個測試（多 1 個檔、9 條）                                                     |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：15 個檔、184 個測試（多 2 個檔、58 條）；連跑三次都通過，約 10.5 秒                          |
| `pnpm build` 後 `git status`                                         | `llms.txt`、`llms-full.txt`、`api-report.txt` 無差異                                               |
| `pnpm verify:treeshake`                                              | PASS；四個數字與 baseline 相同，門檻未調                                                           |
| `pnpm size`                                                          | 通過；三個數字與 baseline 相同                                                                     |
| `pnpm smoke:next`                                                    | PASS；`smoke/next/pnpm-lock.yaml` 已還原                                                           |
| `pnpm format:check`                                                  | 通過                                                                                               |
| `check-changes changes/`                                             | 錯誤 0                                                                                             |
| `npm pack --dry-run`                                                 | 399 個檔；沒有測試、fixture 或 `changes/` 下的檔案；`src/styles/` 下只有 `index.css`、`violet.css` |

## S1 Focus 定義與核心控制項

2026-12-04，在 `4e5137e` 之上。開工前 baseline（`4e5137e`，工作樹乾淨）：`pnpm lint`、`pnpm typecheck`、`pnpm format:check` 通過；`pnpm test` 102 個檔、1501 個測試；`keyboard-browser` 加 `style-browser` 15 個檔、184 個測試。沒有既有失敗。

### 做了什麼

- **新增 `src/utils/focus.ts`**（內部模組，沒有從 `src/index.ts` 匯出）：五個 class 字串常數。

  | 常數                   | 幾何 | 前綴                    | 用在                                                                                                                                                                                               |
  | ---------------------- | ---- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `focusRing`            | 外推 | `focus-visible:`        | `Button`、`CopyButton`、`CopyInput` 的欄位與按鈕、`Card`（有 `onClick`）、`ColorPicker` 的色票                                                                                                     |
  | `focusRingTight`       | 緊貼 | `focus-visible:`        | `Input`、`Textarea`、`Select`、`NumberInput`、`SearchInput` 與它的清除鈕、`FilterBarSearch`、`SheetSelect` trigger、`PinInput`、`Combobox` trigger、`TagInput` 的標籤移除鈕、`ColorPicker` trigger |
  | `focusRingPeer`        | 外推 | `peer-focus-visible:`   | `Checkbox`、`Radio`                                                                                                                                                                                |
  | `focusRingWithin`      | 外推 | `has-[:focus-visible]:` | `CheckboxCard`、`Toggle`                                                                                                                                                                           |
  | `focusRingWithinTight` | 緊貼 | `has-[:focus-visible]:` | `TagInput` 的外層框、`ColorPicker` 色碼欄的外層                                                                                                                                                    |

- **18 個元件檔**（`PENDING.S1` 的全部）：拿掉以 `ring-*` 畫的 focus、`ring-ring/30`／`/40`、`outline-none`，改用上表的常數。幾何依 Proposal 附錄 B。
- **`focus:` 改 `focus-visible:`**：`PinInput`、`Combobox` trigger（D3）。`ColorPicker` 色碼欄由 `focus-within:` 改為 `has-[:focus-visible]:`。
- **錯誤狀態**（D4）：移除所有 `ring-destructive` 的 focus class（`Input`、`Textarea`、`Select`、`NumberInput`、`SheetSelect`、`Combobox`、`TagInput`、`PinInput`、`ColorPicker` 色碼欄）。
- **`SearchInput` 的清除鈕**：`focus:outline-none` 換成 `focusRingTight`（AC-06 前半中屬於 S1 的那一個；`DatePicker` 的清除鈕在 S2）。
- **`ColorPicker` 的色票**（AC-10 後半）：已選色票由 `ring-ring border-ring ring-2 ring-offset-1` 改為 `border-primary outline-primary outline-2 outline-offset-1`；hover 的框由 `ring` 色改為 `primary` 色；被鍵盤聚焦時套 `focusRing`，以 focus 的框為準。
- **`focus-source.test.ts`**：刪掉 `PENDING` 的 `S1` 陣列（S2、S4 的沒有動）。附錄 C 的 11 處例外仍在原位：`Combobox` 2 處、`TagInput` 內層輸入 1 處、`ColorPicker` 色碼欄 1 處。
- **新增 `src/theme/focus.style.test.tsx`**（`style-browser`，51 條，實作者的基本測試，不是驗收測試）：

  | 區塊            | 內容                                                                                                                                             |
  | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
  | 結構與幾何      | 25 個案例，涵蓋上表每一個位置：真 Tab 後**立即**讀，`solid`、2px、alpha 1、顏色等於 `--ring`、offset 是 2 或 0；聚焦前 `outline-style` 是 `none` |
  | 對比            | `Button`、`Input`、`Checkbox` × 五個 preset × light／dark × 四種底色（120 個組合）：結構、顏色等於該主題的 `ring`、對比 ≥ 3                      |
  | 只在鍵盤聚焦    | 滑鼠點 `Button`／`CopyButton`／`Card`、`Checkbox`／`Radio`／`Toggle` 不出框；點 `Input`／`Textarea`／`PinInput` 出框                             |
  | 錯誤狀態        | 10 個案例：外框是 `ring` 色、邊線是 `destructive` 色、沒有 `box-shadow`                                                                          |
  | `forced-colors` | `Button`、`Input`、`SearchInput`、`Checkbox`、`Toggle`：`solid`、寬 ≥ 2px                                                                        |
  | 已選色票        | 靜止時 2px、offset 1px、`primary` 色；聚焦時 2px、offset 2px、`ring` 色                                                                          |
  | `createTheme()` | `fast-check` 取 25 個任意 hex 與模式：`Button`、`Input` 的外框結構成立，顏色等於該主題的 `ring`（8-bit 每個 channel 差 ≤ 1）                     |

### 量到的對比（focus 外框對底色，各 preset 的最小值）

`Button`、`Input`、`Checkbox` 在四種底色上的最小值，Chromium 145，8-bit 顏色。與 Proposal 附錄 A.1「不透明的 `ring`」一欄的差距都在 0.05 以內，來自 8-bit 捨入。

| Preset  | light               | dark                 |
| ------- | ------------------- | -------------------- |
| default | 3.85（`secondary`） | 5.63（`secondary`）  |
| violet  | 4.63（`muted`）     | **3.03**（`muted`）  |
| neutral | 11.83（`muted`）    | 13.43（`secondary`） |
| ocean   | 4.18（`muted`）     | 4.68（`secondary`）  |
| forest  | 4.06（`muted`）     | 5.71（`secondary`）  |

全部 ≥ 3:1；最低是 violet dark 對 `muted` 的 3.03，餘裕只有 0.03。

### 實作層決策與偏差

| #   | 決策或偏差                                                                                                                                                                                      | 原因                                                                                                                                                                                                                                                                                                                                                                    | 是否需回修上游                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1   | **外框不參與轉場的作法**：每個常數除了 Design 3.1 列的三個 class，開頭多一個沒有前綴的 `outline-ring`（靜止時就把 `outline-color` 設成 `ring` 色；`outline-style` 是 `none`，所以不畫任何東西） | S0 提醒 1：`transition-colors` 含 `outline-color`，聚焦瞬間外框是文字色。顏色在聚焦前後相同，就沒有東西可以轉場；18 個檔的 `transition-colors` 都不必改，其他屬性的轉場（邊線、底色）也不受影響。Design 3.1 舉的兩種作法都評估過：逐一把 `transition-colors` 換成屬性清單要改十幾處且容易漏；`focus-visible:transition-none` 會讓鍵盤操作時的勾選、開關底色變成瞬間切換 | 否（Design 3.1 寫明由 Build 選擇）；S6 寫 `DESIGN.md` 時要提 |
| 2   | `Button`、`CopyButton` 的 `transition-all` 改為 `transition`（Tailwind 的預設屬性組：顏色、`opacity`、`box-shadow`、`transform`、`filter` 等）                                                  | `transition-all` 會把 `outline-width`／`outline-offset` 納入轉場（S0 量到聚焦瞬間寬 0px）。副作用：consumer 以 `className` 在這兩個元件上轉場版面屬性（寬、高、內距）的話不再有動畫；元件自己沒有這種用法                                                                                                                                                               | 否；S6 的 `MIGRATION.md` 可提一句                            |
| 3   | `ColorPicker` 色票的 `transition-all` 改為 `transition-[border-color,box-shadow,opacity]`                                                                                                       | 已選色票被聚焦時，外框由 `primary` 變 `ring`、offset 由 1px 變 2px，兩者都不能轉場；hover 的框是 `box-shadow`，保留淡入                                                                                                                                                                                                                                                 | 否                                                           |
| 4   | 多一個常數 `focusRingWithinTight`                                                                                                                                                               | Design 3.1 的 `focusRingWithin` 幾何是「依元件」：`CheckboxCard`、`Toggle` 外推，`TagInput`、色碼欄緊貼。class 必須是完整字串 Tailwind 才掃得到，所以拆成兩個常數                                                                                                                                                                                                       | 否                                                           |
| 5   | **錯誤狀態的輸入框，聚焦時邊線維持紅色**：`Input`、`Textarea`、`Select`、`NumberInput`、`SheetSelect` 的 `error` 分支加上 `focus-visible:border-destructive`                                    | 這五個元件有 `focus-visible:border-primary`，基準的行為是「聚焦時邊線變主色、外面一圈紅色 ring」。拿掉紅色 ring 之後若不處理，聚焦中的錯誤欄位就完全沒有紅色，AC-05（邊線仍等於 `--destructive`）不成立。Proposal 3.3 第 3 項寫「紅色邊線不變」，但基準其實會在聚焦時變色，所以這是一個 3.3 沒有列到的可見改變（往好的方向）                                            | 建議 S6 在 `MIGRATION.md` 補述；見「請 orchestrator 決定」1  |
| 6   | 已選色票的邊線由 `border-ring` 改 `border-primary`                                                                                                                                              | Design 2.1「赭色只出現在 focus 指示」；外框改成 `primary` 之後邊線留著 `ring` 色會是兩個顏色                                                                                                                                                                                                                                                                            | 否                                                           |
| 7   | 色票 hover 的框維持 `box-shadow`（`hover:ring-primary hover:ring-2 hover:ring-offset-1`），只換顏色                                                                                             | Design 3.1 只說「改為 `primary` 色」。它不是 focus 指示，`forced-colors` 下消失不影響可及性；保留 `box-shadow` 才有原本的淡入                                                                                                                                                                                                                                           | 否                                                           |
| 8   | `PinInput` 的 `focus:border-ring`、`focus:border-destructive` 一併改為 `focus-visible:`                                                                                                         | 與外框同一個條件（D3）。文字輸入被點擊時本來就是 `:focus-visible`，行為不變                                                                                                                                                                                                                                                                                             | 否                                                           |
| 9   | `CopyInput` 的唯讀欄位用外推                                                                                                                                                                    | 附錄 B 把 `CopyButton`（三處）整列定為外推。它是文字欄位，若要與其他輸入框一致（緊貼）需修訂附錄 B                                                                                                                                                                                                                                                                      | 見「請 orchestrator 決定」3                                  |
| 10  | `Combobox` trigger 字串裡的 `ring-offset-background` 一併移除；`SearchInput` 的沒有動                                                                                                           | 前者與被替換的 focus class 在同一個字串，留著沒有作用；後者在另一個字串，不屬於 focus                                                                                                                                                                                                                                                                                   | 否                                                           |
| 11  | `Toggle` 在 `error` 時的 `ring-destructive ring-1` 沒有動                                                                                                                                       | 它是錯誤標示不是 focus（S0 提醒 9）；`Toggle.test.tsx` 也斷言它存在                                                                                                                                                                                                                                                                                                     | 否                                                           |
| 12  | AC-09 的 `fast-check` 跑 25 次                                                                                                                                                                  | 每次都要真的按 Tab；整個 spec 約 3.5 秒。`style-browser` 加 `keyboard-browser` 合計 16 個檔、235 個測試、約 10.5 秒（S0 是 15 個檔、184 個、約 10.5 秒）                                                                                                                                                                                                                | 否                                                           |
| 13  | 沒有改任何 story、`DESIGN.md`、`MIGRATION.md`                                                                                                                                                   | Storybook 直接掃 `src`，新的外觀已經看得到；文件是 S6                                                                                                                                                                                                                                                                                                                   | 否                                                           |

### 收斂比對（S1）

| AC           | S1 的範圍                                                                                                      | 狀態     | 依據                                                                                                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01        | 附錄 B 中屬於 S1 的 25 個位置                                                                                  | 已實作   | `focus.style.test.tsx`「結構與幾何」；聚焦後立即讀                                                                                                                                              |
| AC-02        | 同上                                                                                                           | 已實作   | 120 個組合 ≥ 3:1。其餘元件用同一個顏色與結構（常數），沒有逐一跑矩陣                                                                                                                            |
| AC-03        | 同上                                                                                                           | 部分實作 | computed `outline-offset` 都符合附錄 B；18 個檔裡會裁切的容器只有 `Textarea` 自己的 `overflow-hidden`（不裁自己的外框）與 `Combobox` 的選項清單（不含 trigger）。**截圖取四邊中點的驗法沒有做** |
| AC-04        | S1 的按鈕類與文字輸入類                                                                                        | 已實作   | 例外：被點擊的 `ColorPicker` 色票會變成已選，帶 `primary` 色的 `outline`——見「請 orchestrator 決定」2                                                                                           |
| AC-05        | `Input`、`Textarea`、`Select`、`NumberInput`、`Combobox`、`TagInput`、`ColorPicker`、`PinInput`、`SheetSelect` | 已實作   | 「錯誤狀態」10 個案例。`DatePicker`、`DateRangePicker` 在 S2                                                                                                                                    |
| AC-06 前半   | `SearchInput` 的清除鈕                                                                                         | 已實作   | 「結構與幾何」的 `SearchInput clear button`。`DatePicker` 的清除鈕與 AC-06 後半在 S2                                                                                                            |
| AC-07        | S1 的元件                                                                                                      | 已實作   | 五個代表元件有常駐測試；其餘用同一組 class                                                                                                                                                      |
| AC-08        | S1 的 18 個檔                                                                                                  | 部分實作 | 這 18 個檔已離開 `PENDING`，掃描對它們生效；(a)(b)(c)(d) 要到 S2、S4 清空 `PENDING` 才對全庫成立                                                                                                |
| AC-09        | 全部                                                                                                           | 已實作   | `fast-check` spec；`createTheme()` 沒有動                                                                                                                                                       |
| AC-10 後半   | `ColorPicker` 的已選色票                                                                                       | 已實作   | 「已選色票」。前半（`DateRangePicker`）在 S2                                                                                                                                                    |
| AC-32        | —                                                                                                              | 未受影響 | `pnpm build` 後 `api-report.txt`、`llms.txt`、`llms-full.txt` 無差異；`src/index.ts`、`package.json` 沒有動                                                                                     |
| AC-36、AC-37 | —                                                                                                              | 未受影響 | 松煙的測試與 `*.keyboard.test.tsx` 沒有任何 diff，全部通過；`changes/2026-12-04-default-theme-soot/` 沒有變動                                                                                   |

基準 spec（`interaction-baseline.style.test.tsx`，40 條）在 S1 之後仍全部通過，`interaction-baseline.json` 沒有動：12 個主題的主要按鈕 hover 色與 13 個選中場景的 `color`／`background-color`／`border-color`／`box-shadow` 都與 `69a26c1` 相同。

定向突變（都已還原）：把 `focusRingTight` 開頭的 `outline-ring` 拿掉 → 25 條轉紅（所有帶 `transition-colors` 的輸入類）；把 `Button` 改回 `transition-all` → 14 條轉紅。

### 收尾檢查（S1）

| 指令                                                                 | 結果                                                                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                                                          |
| `pnpm typecheck`                                                     | 通過                                                                                                          |
| `pnpm test`                                                          | 通過：102 個檔、1501 個測試（與 baseline 相同；`focus-source.test.ts` 仍是 9 條）                             |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：16 個檔、235 個測試（多 1 個檔、51 條）；連跑兩次都通過，約 10.5 秒                                     |
| `pnpm build` 後 `git status`                                         | `llms.txt`、`llms-full.txt`、`api-report.txt` 無差異；`src/api-surface.test.ts` 通過                          |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,836（+2）、lazy-route 11,525（+1）、full 66,474（−113）、motion 13,466（不變）；門檻未調 |
| `pnpm size`                                                          | 通過；三個數字與 baseline 相同                                                                                |
| `pnpm format:check`                                                  | 通過                                                                                                          |
| `check-changes changes/`                                             | 錯誤 0                                                                                                        |

`pnpm smoke:next` 這個切片沒有跑。

### 給驗證者的提醒

1. `focus.style.test.tsx` 是實作者的測試。驗收測試請另寫，不要沿用它的案例表當作 AC-01 的清單——附錄 B 才是清單。
2. AC-03 的截圖驗法（外框四邊中點的像素）沒有任何常駐測試，S1 只驗了 computed 值與原始碼裡的容器。
3. 靜止時 `outline-color` 的 computed 值現在是 `ring` 色（決策 1）。AC-33 的比對屬性是 `outline-style` 與 `outline-width`，不含顏色；若證據腳本另外比了 `outline-color`，這 18 個檔的指示元素都會出現差異，屬預期。
4. 已選的 `ColorPicker` 色票靜止時 `outline-style` 是 `solid`（`primary` 色），是 AC-33 允許差異清單裡的「ColorPicker 的已選色票」。
5. 聚焦後要**立即**讀；先 `settle()` 會把轉場的問題蓋掉。兩個突變可以直接重做。
6. violet dark 對 `muted`／`secondary` 只有 3.03。

### 給 S2、S4、S5 的提醒

1. **用 `src/utils/focus.ts` 的常數，不要再手寫三個 class。** 常數開頭的 `outline-ring` 是外框不淡入的關鍵（決策 1）；只寫 `focus-visible:` 那三個，在帶 `transition-colors` 的元素上聚焦瞬間會讀到文字色。
2. **帶 `transition-all` 的指示元素要一併處理。** S2 範圍內有 `Tabs.tsx` 的 `TabsTrigger`；改成 `transition` 或明確的屬性清單。其餘 `transition-all`（`Sidebar` 的容器、`Progress`、`Toast`）不在指示元素上。
3. **靜止時就有 `outline` 的元素**（S2 的 `DateRangePicker` 作用中欄位：條件是狀態不是 `:focus-visible`）直接寫沒有前綴的 `outline-ring outline-2 outline-offset-0`。若同一個元素的外框在聚焦時會變色或變 offset（像已選色票），轉場清單要排除 `outline-*`，參考 `ColorPicker.tsx` 的色票。
4. **`cn()` 的合併**：同一個前綴下後寫的 `outline-<顏色>` 會蓋掉常數裡的 `outline-ring`（色票就是靠這個把已選的框換成 `primary`）；狀態用的 class 要寫在常數之後。
5. **錯誤狀態**（S2 的 `DatePicker`、`DateRangePicker` 輸入框）：有 `focus-visible:border-primary` 的話，`error` 分支要加 `focus-visible:border-destructive`，否則聚焦時紅色邊線會變成主色（決策 5）。
6. **不要寫 `outline-none`**，包含把 `focus:outline-none` 換掉的時候；未聚焦的元素本來就沒有外框。
7. S5 會再改 `Button.tsx`、`CopyButton.tsx` 的 `variantStyles.link`：`hover:decoration-2` 改的是 `text-decoration-thickness`，不在 `transition` 的屬性組裡，會立即生效，不必處理。
8. `focus.style.test.tsx` 的案例表可以直接加列；矩陣（120 個組合）只給三個代表元件，其餘元件不要加進去（Design 9.2 的上限）。

### 請 orchestrator 決定

1. **錯誤欄位聚焦時邊線維持紅色（決策 5）。** 依 AC-05 實作了；但它是 Proposal 3.3 十項之外的可見改變（基準是聚焦時邊線變主色）。請確認接受，並在 S6 的 `MIGRATION.md`／changeset 補上；不接受的話要回 Proposal 改 AC-05。
2. **AC-04 的字面對 `ColorPicker` 色票不成立。** AC-04 要求按鈕類被滑鼠點擊後 computed `outline-style` 為 `none`；色票被點擊後就是已選，Design 3.1 規定已選用 `primary` 色的 `outline` 標示，所以 `outline-style` 是 `solid`（顏色是 `primary`，不是 `ring`）。兩份上游文件在這一點互相牴觸；建議 Proposal 把 AC-04 的判準改成「沒有 `ring` 色的 `outline` 或 `box-shadow`」，或註明色票除外。應回退的層：Proposal（AC-04 措辭）。
3. **`CopyInput` 唯讀欄位的幾何（決策 9）。** 目前依附錄 B 用外推。要改成與其他輸入框一致的緊貼，是附錄 B 的修訂。

## S2 Focus：其餘元件

2026-12-04，在 `4bd8825` 之上，於 repository 主工作樹進行（同時間 S4 在另一個 worktree；本切片沒有碰 `sidebar/`、`admin-layout/`、`navbar/` 與 `PENDING.S4`）。開工前 baseline（`4bd8825`，工作樹乾淨）：`pnpm lint`、`pnpm typecheck`、`pnpm format:check` 通過；`pnpm test` 102 個檔、1501 個測試；`keyboard-browser` 加 `style-browser` 16 個檔、235 個測試。沒有既有失敗。

### 做了什麼

- **16 個元件檔**（`PENDING.S2` 的全部）：拿掉以 `ring-*` 畫的 focus、`ring-ring/30`／`/40`、`outline-none`，改用 `src/utils/focus.ts` 的常數。幾何依 Proposal 附錄 B。

  | 檔案                                                           | 元素                                              | 常數（幾何）          | 原本                                       |
  | -------------------------------------------------------------- | ------------------------------------------------- | --------------------- | ------------------------------------------ |
  | `tabs/Tabs.tsx`                                                | `TabsTrigger`、`TabsContent`                      | `focusRingTight`      | `/40` 1px                                  |
  | `segmented-control/SegmentedControl.tsx`                       | 選項                                              | `focusRingTight`      | 不透明 2px、外推 1px 的 `box-shadow`       |
  | `page-header/PageHeader.tsx`                                   | 返回鈕                                            | `focusRing`           | 不透明 2px 的 `box-shadow`                 |
  | `alert/Alert.tsx`                                              | 關閉鈕                                            | `focusRing`           | `focus:`、`currentColor` 的 `box-shadow`   |
  | `modal/Modal.tsx`、`drawer/Drawer.tsx`、`motion/Animated*.tsx` | 關閉鈕                                            | `focusRing`           | `focus:` 不透明 2px                        |
  | `pagination/Pagination.tsx`                                    | 每頁筆數的 `<select>`                             | `focusRingTight`      | `focus:` 不透明 2px                        |
  | `data-table/DataTable.tsx`                                     | 表頭與列的勾選框；每頁筆數的 `<select>`           | `focusRing`；`…Tight` | `/40` 1px；`focus:` `/40` 1px              |
  | `tree/Tree.tsx`                                                | `TreeCheckbox`                                    | `focusRing`           | `/40` 1px                                  |
  | `calendar/Calendar.tsx`                                        | 日期格                                            | `focusRingTight`      | 不透明 2px 的 `box-shadow`                 |
  | `date-picker/DatePicker.tsx`                                   | 輸入框、日期格、**清除鈕**                        | `focusRingTight`      | `/30` 1px；`focus:` 不透明 2px；**無指示** |
  | `date-picker/DateRangePicker.tsx`                              | 兩個輸入框、`calendar` variant 的 trigger、日期格 | `focusRingTight`      | `/30` 1px；`focus:` 不透明 2px             |
  | `file-upload/FileUpload.tsx`                                   | `FileUploadButton`                                | `focusRing`           | 不透明 2px 的 `box-shadow`                 |
  | `tenant-switcher/TenantSwitcher.tsx`                           | 搜尋輸入                                          | `focusRingTight`      | `focus:` 不透明 2px                        |

- **`focus:` 改 `focus-visible:`**（D3）：四個浮層關閉鈕、`Alert` 關閉鈕、`DatePicker`／`DateRangePicker` 的日期格（3 處）、`Pagination` 與 `DataTable` 的每頁筆數、`TenantSwitcher` 的搜尋輸入。
- **`TabsTrigger` 的 `transition-all` 改為 `transition`**（S1 提醒 2；與 `Button` 同一個作法）。
- **錯誤狀態**（D4）：`DatePicker`、`DateRangePicker` 兩個輸入框移除 `focus-visible:ring-destructive`，`error` 分支加 `focus-visible:border-destructive`（S1 決策 5）。
- **`DatePicker` 的清除鈕**：`focus:outline-none` 換成 `focusRingTight`（AC-06 前半）。
- **`DateRangePicker` 的作用中欄位**（AC-10 前半）：`ring-ring/40 ring-1 ring-offset-0` 改為檔內常數 `ACTIVE_FIELD_FRAME`（`outline-ring outline-2 outline-offset-0`，沒有前綴，條件是狀態）。三處：起日欄位、迄日欄位、`calendar` variant 月曆開啟時的 trigger。
- **`focus-source.test.ts`**：只刪掉 `PENDING` 的 `S2` 陣列。`PENDING.S4` 與兩張例外表沒有動；9 條仍全過。
- **新增 `src/theme/focus-composite.style.test.tsx`**（`style-browser`，38 條，實作者的基本測試，不是驗收測試）：

  | 區塊             | 內容                                                                                                                                                                                              |
  | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | 結構、幾何、裁切 | 17 個案例：真 Tab 後**立即**讀，`solid`、2px、alpha 1、顏色等於 `--ring`、offset 是 2 或 0；聚焦前 `outline-style` 是 `none`；外框不被任何 `overflow` 不是 `visible` 的祖先或視窗裁到             |
  | 另外兩條         | `Alert` 關閉鈕聚焦時 `opacity` 是 1；以方向鍵移到的分頁立即有框、原分頁沒有                                                                                                                       |
  | 浮層內           | `Modal`、`Drawer`、`AnimatedModal`、`AnimatedDrawer` 的關閉鈕（等面板停止移動後才 Tab）；`DatePicker`、`DateRangePicker` 浮層內的日期格；`TenantSwitcher`（`overflow-hidden` 的浮層）內的搜尋輸入 |
  | 只在鍵盤聚焦     | 滑鼠點返回鈕、`Alert` 關閉鈕、`SegmentedControl` 選項、分頁、`Calendar` 日期格、`DataTable` 與 `Tree` 的勾選框、`Modal` 關閉鈕、`DatePicker` 日期格不出框；點 `DatePicker` 輸入框出框             |
  | 錯誤狀態         | `DatePicker`、`DateRangePicker` 兩個欄位與 `calendar` trigger：外框 `ring` 色、邊線 `destructive` 色、沒有 `box-shadow`                                                                           |
  | 作用中欄位       | 焦點在月曆的日期格上時，正在編輯的欄位仍有 2px 實線不透明 `ring` 色緊貼的框，另一個欄位沒有；`calendar` trigger 在月曆開啟時有框、關閉後沒有                                                      |
  | `forced-colors`  | 分頁、`SegmentedControl` 選項、`Alert` 關閉鈕、日期格、表頭勾選框、`DatePicker` 輸入框與清除鈕、`Modal` 關閉鈕、作用中的 `calendar` trigger：`solid`、寬 ≥ 2px                                    |
  | 沿用瀏覽器預設框 | `Tree` 節點列、`DataTable` 排序鈕：Tab 後 `outline-style` 不是 `none`（AC-06 後半中在 S2 檔案裡的兩個）                                                                                           |

  「不被裁切」是幾何判斷（外框的範圍＝元素的 bounding rect 往外 offset ＋寬度，對每個會裁切的祖先的 padding box 與視窗），**不是截圖取樣**。

### 實作層決策與偏差

| #   | 決策或偏差                                                                                                          | 原因                                                                                                                                                                                                                                 | 是否需回修上游                    |
| --- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| 1   | `Alert` 關閉鈕加 `focus-visible:opacity-100`                                                                        | 按鈕靜止時是 `opacity-70`。`opacity` 作用在整個元素含外框：computed `outline-color` 的 alpha 是 1（AC-01 的字面成立），但畫出來的框是 70% 透明。聚焦時與既有的 `hover:opacity-100` 一樣回到 1。副作用：聚焦時 X 圖示也由 70% 變 100% | 否；見「請 orchestrator 決定」3   |
| 2   | `Alert` 關閉鈕的框由 `currentColor` 改為 `ring` 色                                                                  | 附錄 B 該列。底色是各 variant 的 `*-soft`，不在四種底色之內（Design 第 6 節：不保證）。一次性量測（沒有留成常駐測試）：五個 preset × 兩個模式 × 四個 variant 的最小值是 violet dark 的 `warning` 3.16，全部 ≥ 3:1                    | 否                                |
| 3   | `DateRangePicker` `calendar` variant 的 trigger 在月曆開啟時畫作用中欄位的框                                        | 它原本就有同一組 `ring-ring/40 ring-1`（條件是 `calendarOpen`），掃描規則 (a) 不允許留著；Design 3.1 的「作用中欄位」只寫了起日與迄日。比照處理，因為它是同一個概念在另一個 variant 的呈現                                           | 見「請 orchestrator 決定」1       |
| 4   | `calendar` trigger 的 `error` 分支也加 `focus-visible:border-destructive`                                           | 它有 `focus-visible:border-primary`；基準是聚焦時紅色邊線變主色、而且沒有紅色 ring（等於聚焦中的錯誤 trigger 完全沒有紅色）。與 S1 決策 5 同一個理由（AC-05 列了 `DateRangePicker`）                                                 | 與 S1「請 orchestrator 決定」1 併 |
| 5   | `ACTIVE_FIELD_FRAME` 是 `DateRangePicker.tsx` 檔內的常數，沒有放進 `utils/focus.ts`                                 | 只有這一個元件用；S4 在另一個 worktree，不動共用模組可以避免合併衝突。S1 提醒 3 的寫法                                                                                                                                               | 否                                |
| 6   | 新測試另開一個檔（`focus-composite.style.test.tsx`），沒有加進 `focus.style.test.tsx` 的案例表（S1 提醒 8 的建議）  | S4 同時會擴充 focus 的 spec；兩邊改同一張表會衝突。裁切判斷與 `untilStill()` 也寫在這個檔裡，沒有動 `__fixtures__/interaction.ts`。合併後要不要併檔由 S6 決定                                                                        | 否                                |
| 7   | 這 16 個檔沒有跑主題與底色的矩陣，只在 default light 量                                                             | Design 9.2 的矩陣上限與 S1 提醒 8：顏色與結構來自同一組常數，矩陣由 `Button`／`Input`／`Checkbox` 代表。Design 9.2 另有一句「其餘元件跑 default 與 violet」——violet 沒有跑，留給驗收測試                                             | 否                                |
| 8   | 三個字串裡單獨的 `ring-offset-background`（`DatePicker` 輸入框、`DateRangePicker` 的 trigger 與兩個輸入框）沒有移除 | 與被替換的 focus class 不在同一個字串（S1 決策 10 的同一條界線）；沒有任何 `ring` 之後它不起作用。`DataTable` 每頁筆數的那一個在同一個字串裡，已移除                                                                                 | 否；可在 S6 一併清掉              |
| 9   | `DatePicker` 的清除鈕沒有加圓角                                                                                     | 與 S1 的 `SearchInput` 清除鈕一致：框是貼著 X 圖示的直角方框                                                                                                                                                                         | 否                                |
| 10  | 沒有改任何 story、`DESIGN.md`、`MIGRATION.md`；沒有碰「今天」、Tree 選取列、`link` 文字鈕的外觀                     | 文件是 S6；後者是 S5（`isToday && !isSelected && 'bg-muted'`、`bg-accent`、三個「今天」文字鈕都原樣）                                                                                                                                | 否                                |

### AC-04 的判準（「被點擊即成為已選」的元素）

依上游已知事項，以「滑鼠點擊後沒有 `ring` 色的 `outline` 或 `box-shadow`」為準。S2 範圍內被點擊後會變成已選的元素：

| 元素                                                | 滑鼠點擊後                                                        | 新判準     | AC-04 字面（`outline-style: none`） |
| --------------------------------------------------- | ----------------------------------------------------------------- | ---------- | ----------------------------------- |
| `TabsTrigger`                                       | 成為作用中分頁；`outline-style` 是 `none`                         | 成立       | 成立                                |
| `SegmentedControl` 選項                             | 成為選中項；`none`                                                | 成立       | 成立                                |
| `Calendar`、`DatePicker` 的日期格                   | 成為選取日（`bg-primary`）；`none`                                | 成立       | 成立                                |
| `Pagination` 的頁碼                                 | 是 `Button`（S1）；沒有量                                         | —          | —                                   |
| `DataTable`、`Tree` 的勾選框                        | 勾選；`none`                                                      | 成立       | 成立                                |
| **`DateRangePicker` `calendar` variant 的 trigger** | 月曆開啟，trigger 畫出作用中欄位的框：`solid`、2px、**`ring` 色** | **不成立** | **不成立**                          |

最後一列是決策 3 的後果：AC-10 的狀態框與 AC-04 在這個元素上牴觸，連修訂後的判準也不成立（框是 `ring` 色）。見「請 orchestrator 決定」1。

### 收斂比對（S2）

| AC           | S2 的範圍                                                         | 狀態     | 依據                                                                                                                                                                                |
| ------------ | ----------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01        | 附錄 B 中屬於 S2 的全部位置                                       | 已實作   | `focus-composite.style.test.tsx`「結構、幾何、裁切」與「浮層內」；聚焦後立即讀                                                                                                      |
| AC-02        | 同上                                                              | 已實作   | 同一組常數；矩陣由 S1 的三個代表元件跑。這 16 個檔只在 default light 量過結構與顏色（決策 7）                                                                                       |
| AC-03        | 同上                                                              | 部分實作 | computed `outline-offset` 都符合附錄 B；每個案例都過幾何的裁切判斷，含 `overflow-hidden` 的浮層與 `DataTable` 的捲動容器。**截圖取四邊中點的驗法沒有做**；附錄 B 沒有需要修訂的幾何 |
| AC-04        | S2 的按鈕類與文字輸入類                                           | 部分實作 | 「只在鍵盤聚焦」。例外是 `calendar` trigger（上表）。原生 `<select>`（兩個每頁筆數）被滑鼠點擊後的結果**沒有量**                                                                    |
| AC-05        | `DatePicker`、`DateRangePicker`                                   | 已實作   | 「錯誤狀態」三條                                                                                                                                                                    |
| AC-06 前半   | `DatePicker` 的清除鈕                                             | 已實作   | 「結構、幾何、裁切」的 `DatePicker clear button`                                                                                                                                    |
| AC-06 後半   | 抽樣五個中在 S2 檔案裡的兩個（`Tree` 節點列、`DataTable` 排序鈕） | 部分實作 | 這兩個有常駐測試。`Breadcrumb` 連結、`Toast` 關閉鈕、`ViewToggle` 選項的檔案 S1、S2 都沒有動（`git diff 69a26c1` 為空），沒有另外寫測試                                             |
| AC-07        | S2 的元件                                                         | 已實作   | 九個代表位置有常駐測試；其餘用同一組 class                                                                                                                                          |
| AC-08        | S2 的 16 個檔                                                     | 部分實作 | `PENDING.S2` 已清空，掃描對這 16 個檔生效；全庫成立要等 S4 清空 `PENDING.S4` 並移除 `PENDING`                                                                                       |
| AC-10 前半   | `DateRangePicker` 的作用中欄位                                    | 已實作   | 「作用中欄位」兩條；`forced-colors` 下也保留                                                                                                                                        |
| AC-32        | —                                                                 | 未受影響 | `pnpm build` 後 `api-report.txt`、`llms.txt`、`llms-full.txt` 無差異；`src/index.ts`、`package.json` 沒有動                                                                         |
| AC-35        | —                                                                 | 未受影響 | 基準 spec（40 條）全過，`interaction-baseline.json` 沒有動：`Tabs` 三個 variant、`SegmentedControl`、`Pagination`、`Calendar`、`DataTable` 的選中狀態與 `69a26c1` 相同              |
| AC-36、AC-37 | —                                                                 | 未受影響 | 松煙的測試與 `*.keyboard.test.tsx` 沒有任何 diff，全部通過；`changes/2026-12-04-default-theme-soot/` 沒有變動                                                                       |

定向突變（都已還原）：把 `TabsTrigger` 改回 `transition-all` → 5 條轉紅；拿掉 `Alert` 的 `focus-visible:opacity-100` → 1 條轉紅。

### 收尾檢查（S2）

| 指令                                                                 | 結果                                                                                                            |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                                                            |
| `pnpm typecheck`                                                     | 通過                                                                                                            |
| `pnpm test`                                                          | 通過：102 個檔、1501 個測試（與 baseline 相同）                                                                 |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：17 個檔、273 個測試（多 1 個檔、38 條）；連跑三次都通過，約 11 秒（新檔單獨跑約 4.5 秒）                  |
| `pnpm build` 後 `git status`                                         | `llms.txt`、`llms-full.txt`、`api-report.txt` 無差異；`src/api-surface.test.ts` 通過                            |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,836（不變）、lazy-route 11,543（+18）、full 66,246（−228）、motion 13,483（+17）；門檻未調 |
| `pnpm size`                                                          | 通過；三個數字與 baseline 相同                                                                                  |
| `pnpm format:check`                                                  | 通過                                                                                                            |
| `check-changes changes/`                                             | 錯誤 0                                                                                                          |

`pnpm smoke:next` 這個切片沒有跑。

### revision 5（F-3／#18）

2026-12-06，基底 `a71f8b3`，於 repository 主工作樹（`feat/interaction-signals`，本機、未 push）進行。來源：Verify round-03 的 F-3；Wilson 核准改機制，提亮條件改比對實際畫出的主色，並在本 change 關閉 [#18](https://github.com/foson-co/arkite-ui/issues/18)。`based_on_*` 已改為 5：讀過 Proposal、Design、Plan 的 revision 5，本節即其實作。

- **Baseline（`a71f8b3`，改動前）**：lint、typecheck、format:check 通過；`pnpm test` 104 檔 1,558；keyboard＋style 23 檔 587。

### 第一步：原型（改程式之前先量）

1. **字面顏色不可用。** `@tailwindcss/node` 的 `optimize`（Vite 建置一律經過）與 lightningcss 都把 `style(--p: hsl(24 10% 13%))` 改寫成 `style(--p: #24201e)`；esbuild 不改。Chromium 145 拋棄式頁面：探針為 `hsl(24 10% 13%)`（或經 `hsl(var(--primary))`）時，`style(--p: hsl(24 10% 13%))`、`style(--p: hsl(var(--ch)))`、`style(--p: hsl(var(--primary)))` 成立；`style(--p: #24201e)`、`#24201d`、`rgb(36.465 32.385 29.835)` 都不成立（`<color>` 以浮點比較，computed 字串雖都是 `rgb(36, 32, 30)`）。所以任務單建議的 `style(--arkite-primary-probe: hsl(24 10% 13%))` 在每個 consumer 建置下都永遠不成立（預設 light 不再提亮，AC-12 失效）。改用 `hsl(var(--primary))`：它在四條路徑都原樣保留，`var()` 以 container 解析。
2. **tarball 量測。** `04-verify/acceptance/r05-proto.mjs`（沿用 verifier 的 `lib.mjs` 與 `next-css.cjs`），以本次 `index.css` 的 `pnpm pack` 產物，consumer CSS 寫進建置入口，四條路徑（Vite 不壓縮、esbuild、lightningcss；Next 的 cssnano-simple），真指標 hover，共 96 個產物、204 列，`hovered` 全為 true，**每個情境四條路徑逐值相同**。結果：`results/r05-proto-rows.json`、`results/r05-proto.txt`。分類以同頁 `color-mix(in oklab, <靜止色> 88%, black|white)` 為準；松煙基準一律加深，所以「加深」等於與基準相同。

| 情境                                                                                                                                                                                                                                                    | 結果                                         | 白字對比 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | -------- |
| 預設 light                                                                                                                                                                                                                                              | 提亮 `[59,55,52]`                            | 11.10    |
| 預設 dark；neutral、ocean、forest、`createTheme('#2563eb'／'#10b981')` 以 `applyTheme()` light／dark；`themeToCSS(violet／#2563eb)`、`themeFileToCSS(#2563eb)` light／dark；`violet.css` light／dark；`applyTheme(violet, body)`；`<body class="dark">` | 加深                                         | —        |
| `--color-primary: #2563eb` 只設在 `:root`、`@theme`、`@layer base`、`styles.css` 之前、`html`                                                                                                                                                           | 加深 `[29,82,198]`                           | 6.44     |
| 兩者都設（`:root`、`@theme`、`@layer base`、之前；light 與 dark），以及 `--primary` 照抄 `24 10% 13%`                                                                                                                                                   | 加深 `[29,82,198]`                           | 6.44     |
| `--primary: 221 83% 53%` 只設在 `:root`                                                                                                                                                                                                                 | 加深 `[28,82,198]`                           | 6.44     |
| `--color-primary` 只設在 `body`                                                                                                                                                                                                                         | 墨色加深 `[29,26,23]`（與基準相同，O-16）    | 16.32    |
| `--color-primary: #24201d`；`--color-primary: hsl(24 10% 13%)`（建置時被改成 `#24201e`）                                                                                                                                                                | 加深                                         | 16.44    |
| AC-16：`:root` 覆寫 `rgb(200,30,30)`、`#1d4ed8`、`… 85%, black)`；`#root` 覆寫；品牌色＋85%                                                                                                                                                             | consumer 的值                                | —        |
| `:root` 覆寫預設加深式（預設墨色）                                                                                                                                                                                                                      | 提亮（已知限制，縮小後仍在）                 | 11.10    |
| 品牌色 `--color-primary` 加預設加深式                                                                                                                                                                                                                   | 加深 `[29,82,198]`（revision 4 為提亮 3.83） | 6.44     |
| `body` 覆寫 `rgb(200,30,30)`                                                                                                                                                                                                                            | 提亮（被蓋掉，與文件相符）                   | 11.10    |

產物裡的條件（例：lightningcss）：`@container style(--primary:24 10% 13%) and style(--arkite-primary-probe:hsl(var(--primary))) and style(--arkite-primary-hover-probe:color-mix(in oklab, var(--color-primary) 88%, black))`；`@property --arkite-primary-probe{syntax:"<color>";inherits:true;initial-value:#0000}`；`body{--arkite-primary-probe:var(--color-primary)}`。四條路徑都保留。

### 改了什麼

| 項目           | commit            | 內容                                                                                                                                                                                                                                                                                                                                                        |
| -------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 機制與常駐測試 | `08768e7`         | `src/styles/index.css`：新增 `@property --arkite-primary-probe`（`<color>`、inherits、`transparent`），`@layer base` 內 `body { --arkite-primary-probe: var(--color-primary) }`，`@container` 加條件 `style(--arkite-primary-probe: hsl(var(--primary)))`；註解改寫。`src/theme/primary-hover.style.test.tsx`、`src/theme/primary-hover-stylesheet.test.ts` |
| 文件、規格     | `8ee0f6a`         | `DESIGN.md`、`MIGRATION.md`、`ThemeSystem.mdx`、changeset：移除 revision 4 的補救寫法；品牌色建議 `--primary`／`createTheme()`，直接設 `--color-primary` 也可以；已知限制縮小為預設墨色；changeset 寫明修正 #18。`llms-full.txt` 由 `pnpm build` 重新產生。規格 revision 5（README、Proposal、Design、Plan）                                                |
| 建置紀錄       | 本節所在的 commit | 本節；`04-verify/acceptance/r05-proto.mjs`、`r05-mutate.py` 與 `results/r05-*`                                                                                                                                                                                                                                                                              |

最終的 CSS 區塊（`index.css`，註解略）：

```css
@property --arkite-primary-probe {
  syntax: '<color>';
  inherits: true;
  initial-value: transparent;
}

@property --arkite-primary-hover-probe {
  syntax: '<color>';
  inherits: true;
  initial-value: transparent;
}

@layer base {
  :root,
  :host {
    --arkite-primary-hover-probe: var(--color-primary-hover);
  }

  body {
    --arkite-primary-probe: var(--color-primary);
  }

  @container style(--primary: 24 10% 13%) and style(--arkite-primary-probe: hsl(var(--primary))) and style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black)) {
    body > * {
      --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white);
    }
  }
}
```

### 實作層決策

1. **比對值寫 `hsl(var(--primary))`，不寫字面顏色**（偏離任務單的範例，方法不變）。理由見第一步第 1 點。因此保留條件一（`--primary` 文字比對）：它鎖定 `hsl(var(--primary))` 就是松煙 light 值，條件二再確認畫出的顏色是它。等價於「實際畫出的主色恰為預設墨色，且 `--primary` 是預設字串」。比「只比顏色」嚴一點：`--primary: 24deg 10% 13%` 這類同色異寫仍維持加深（revision 2 起的既有行為與測試不變，安全方向）。不需要另一個內部常數屬性。
2. **主色探針設在 `<body>`**，不是 `:root, :host`。註冊屬性繼承的是 computed 顏色；設在 container 上才讀得到 consumer 寫在 `<body>` 上的 `--color-primary`。實測發現條件三在這個情況本來就不成立（hover 探針是 `:root` 的墨色加深，查詢值以 `<body>` 的品牌色計算），所以放在 `:root` 行為也相同（突變 M5 的行為測試 0 失敗），位置由原始碼測試鎖定。Shadow DOM 內 `body > *` 本來就不適用，所以不加 `:host`。
3. **品牌色寫在不同層的測試**：`style-browser` 不在執行期編譯 Tailwind，以 `@layer theme { :root { … } }` 代表 `@theme`（同一層、較晚出現，與 Tailwind 產物相同）；「在樣式表之前」以把 `<style>` 移到 `<head>` 最前面模擬。tarball 實測（上表）與這些模擬一致。
4. **`#24201d` 的測試**：墨色的 8-bit 色碼與 `hsl(24 10% 13%)` 不是同一個顏色，記為品牌色（加深）。這是比對浮點顏色的直接後果，文件說「恰為預設墨色」即此意。
5. **`resolvedOnPage()` 移到模組層**，讓 `<body>` 品牌色的測試共用。

### 常駐測試（新增與改寫）

`src/theme/primary-hover.style.test.tsx`：

- **刪除**：`a brand color on --color-primary with --primary set too keeps the darkening`（revision 4 的補救，2 個）；`known limitation (#18) … stays lightened` 的 `it.each`（2 個）。
- **改寫**：已知限制只留預設墨色一個：`known limitation: on the default ink, an override equal to the default darkening is not detected and stays lightened`。品牌色那一半翻成 `an override equal to the default darkening, with a brand color on --color-primary, is the darkening`（`expectBaseline`、靜止 `[37,99,235]`）。
- **新增** `a brand color set on --color-primary keeps the darkening`：`#2563eb` 寫在 `:root`、`@layer theme`、`@layer base`、樣式表之前；同時設 `--primary` 的 `:root`、任意 `--primary`、兩者都在 `@layer theme`、都在 `@layer base`、都在樣式表之前；`--primary` 照抄 `24 10% 13%`（10 個，每個斷言 `expectBaseline`、靜止 `[37,99,235]`、白字 ≥ 4.5）；`on <body>: the hover computed on :root stays the darkened ink, never a lightened brand`；`the default ink's own sRGB (#24201d) is a brand, not the default`。
- 合計 style 測試 587 → 597（＋10）。

`src/theme/primary-hover-stylesheet.test.ts`：條件斷言加 `style(--arkite-primary-probe: hsl(var(--primary)))`，並禁止條件裡出現 `hsl(var(--primary))` 以外的字面顏色（hex、`hsl()`、`rgb()`、`oklab()`、`oklch()`）；新增 `registers the primary probe as an inheriting <color>, set from the primary on <body>`（`@property` 三項、唯一宣告是 `var(--color-primary)`、規則是 `body {`、與 `@container` 同一個 `@layer base`）。unit 1,558 → 1,559。

### 突變（`r05-mutate.py`，只改 `src/styles/index.css`，每次以 `git checkout --` 還原，結束時 `git status -- src` 沒有 `index.css`）

跑 `style-browser` 的 `src/theme/`（12 檔）與 unit 的 `primary-hover-stylesheet`。結果 `results/r05-mutations.json`。

| ID  | 突變                                                       | style 失敗 | unit 失敗 | 擋下的測試（節錄）                                                                                                |
| --- | ---------------------------------------------------------- | ---------- | --------- | ----------------------------------------------------------------------------------------------------------------- |
| M1  | 拿掉條件一（`--primary` 文字）                             | 64         | 1         | `interaction-baseline` 的 `primary button hover fill` 各主題、`every other theme …` 等                            |
| M2  | 拿掉條件二（＝revision 4 的行為）                          | 10         | 1         | **F-3 的新測試**：`:root`、`@layer theme`、`@layer base`、樣式表之前、兩者在 `@layer theme`… 與品牌色＋預設加深式 |
| M3  | 拿掉條件三（hover 探針）                                   | 2          | 1         | AC-16：`in the default light theme`（`rgb(1, 2, 3)`）、`85 percent … in the default light theme`                  |
| M4  | 探針改為 `hsl(var(--primary))`（比對 `--primary`，舊行為） | 10         | 1         | 同 M2 的 F-3 測試                                                                                                 |
| M5  | 探針改設在 `:root, :host`                                  | 0          | 1         | 只有原始碼測試（見實作層決策 2：條件三本來就擋住 `<body>` 品牌色）                                                |
| M6  | 條件二改寫字面 `hsl(24 10% 13%)`                           | 0          | 1         | 只有原始碼測試；`style-browser` 不經 Tailwind 的 `optimize`，建置路徑上的失效見第一步第 1 點                      |
| M7  | 主色探針註冊為 `'*'`                                       | 0          | 1         | 只有原始碼測試（與 round-03 O-13 同性質）                                                                         |

### 收尾檢查（`8ee0f6a` 的工作樹）

| 指令                                                        | 結果                                                                                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`          | 通過                                                                                              |
| `pnpm test`                                                 | 104 檔、1,559                                                                                     |
| `vitest --project keyboard-browser --project style-browser` | 23 檔、597                                                                                        |
| `pnpm verify:treeshake`（含 `pnpm build`）                  | PASS：10,844／11,552／66,551／13,483（與 round-03 相同）                                          |
| `pnpm build` 後工作樹                                       | 只有 `llms-full.txt`（文件改動的生成結果，已併入 `8ee0f6a`）；`api-report.txt`、`llms.txt` 無差異 |
| `pnpm size`                                                 | 965 B／1.29 kB／3.01 kB（不變）                                                                   |
| `pnpm verify-changesets`                                    | 通過（3 個既有警告、0 失敗）                                                                      |
| `check-changes changes/`                                    | 錯誤 0（本檔 `based_on_*` 更新前的 3 個 stale 警告，本 commit 消除）                              |

`interaction-baseline.json` 沒有變動。

### 收斂比對（本次負責的項目）

| 項目                                                 | 狀態   | 說明                                                                                                              |
| ---------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------- |
| 1. 原型（各主題、各寫法、AC-16、壓縮器）             | 已完成 | 上表；四條路徑逐值相同；字面 `hsl()` 被改寫的問題以 `hsl(var(--primary))` 解決                                    |
| 2. `index.css` 機制與註解                            | 已實作 | `08768e7`；探針內部、`arkite-` 前綴，不在 `ThemeTokens`、不寫進文件                                               |
| 3. 測試：翻轉 F-2 的限制、F-3 案例、窄化的限制、突變 | 已實作 | 見上；M2、M4 讓 F-3 測試失敗                                                                                      |
| 4. 四處文件                                          | 已實作 | `8ee0f6a`；補救與位置規則已移除，留一句窄化的限制，changeset 連到 #18                                             |
| 5. 規格 revision 5                                   | 已實作 | README（含 `related_issues`）、Proposal D8／D16／AC-11／AC-12／AC-16／風險／A.5／摘要、Design、Plan（O-15）、本檔 |
| 6. 閘門                                              | 已完成 | 上表                                                                                                              |
| AC-11、AC-12、AC-16、AC-46（revision 5）             | 已實作 | 待驗證者重跑                                                                                                      |

### 交給驗證者

- 要重跑：AC-11、AC-12、AC-16、AC-46 的 hover 部分（round-01 的 `hover.mjs` 完整矩陣與 AC-46 五條建置路徑）、round-03 `r03-remedy.mjs` 的全部列（`adv/*` 與 `ac16/*` 的預期已改變：品牌色只設在 `--color-primary` 一律加深，`ac16/brand-root+default-formula` 由提亮改為加深）、AC-18（`contrast.ts` 沒改，preset 不受影響，可沿用）、文件對照（AC-38 到 AC-40）。
- 沒變的：AC-33 的靜止畫面（只動 hover 的條件），focus／signals。
- 沒驗證：Firefox 與 Safari（本機 Playwright 只有 Chromium；WebKit 快取版本不符，沒有下載）。`style()` 值裡的 `var()` 在 Firefox 151、Safari 18 是否同樣以 container 解析，沒有實測；若不支援，條件不成立、退回加深（安全方向，但預設 light 不提亮）。

## 沒有驗證的事項（S2）

1. **截圖層級的裁切**（AC-03 的驗法）。只有幾何判斷；開發時另外截了七張圖目視（分頁、`SegmentedControl`、`Alert`、清除鈕、勾選框、作用中的 `calendar` trigger），沒有留在 repository。
2. **原生 `<select>` 被滑鼠點擊後有沒有框**（`Pagination`、`DataTable` 的每頁筆數）。headless Chromium 點 `<select>` 會開原生選單，沒有寫成測試；附錄 B 把它們與輸入框列在同一種幾何，但 AC-04 沒有說 `<select>` 算哪一類。
3. **default light 以外的主題**：這 16 個檔的結構沒有在其他 preset 或 dark 下量（決策 7）；`Alert` 的對比是一次性量測。
4. Firefox、Safari、MR pipeline、React 19 矩陣、consumer 建置路徑：與上面「沒有驗證的事項」第 2、3、6 點相同，S2 沒有新增驗證。

### 給驗證者與後續切片的提醒

1. **`.claude/worktrees/` 在 repository 目錄底下。** 並行的切片若把 log 寫到同一個 session scratch 目錄的同名檔會互相覆寫：S2 的第一次 baseline 就讀到另一個 worktree 的輸出（log 開頭的路徑不是主工作樹），改用專屬子目錄重跑後才採用。讀 log 前先看開頭的工作目錄。
2. 四個浮層的關閉鈕要等面板停止移動再量位置（`Drawer` 滑入時關閉鈕在視窗外）；外框本身仍然是 Tab 之後立即讀。
3. `Modal` 開著的時候背景遮罩會攔下所有指標事件，`parkPointer()` 會逾時；先卸載再歸位。
4. `DateRangePicker` 的 Tab 順序是起日 → 迄日 → 月曆，所以焦點進到月曆時作用中的是**迄日**欄位。
5. S5 會再改 `DatePicker.tsx`、`DateRangePicker.tsx`、`Calendar.tsx`、`Tree.tsx`：日期格的 `focusRingTight` 寫在 `'hover:bg-muted'` 之後、狀態 class 之前；S5 把「今天」改成 `border border-primary` 時，1px 邊線在框的內側，兩者不衝突。
6. 靜止時 `outline-color` 的 computed 值是 `ring` 色（S1 決策 1），這 16 個檔的指示元素也是；AC-33 不比這個屬性。作用中的 `DateRangePicker` 欄位靜止時 `outline-style` 是 `solid`，若它出現在 AC-33 的「靜止」畫面裡（月曆開著），會是允許清單之外的差異——AC-33 的清單沒有列它（Proposal 3.3 第 10 項有）。

### 請 orchestrator 決定

1. **`DateRangePicker` `calendar` variant 的 trigger（決策 3）。** 月曆開啟時它畫 `ring` 色的狀態框，所以滑鼠點擊它之後有 `ring` 色的 `outline`，AC-04（含修訂後的判準）不成立；不畫的話，基準上這個 variant 的「月曆開著」訊號就消失。三個選項：(a) 維持現在的作法，Proposal 在 AC-04 註明「以狀態畫出的作用中欄位框除外」，並把 AC-10 的「作用中的欄位」寫明包含這個 trigger；(b) 這個 trigger 不畫狀態框（只有鍵盤聚焦時有框）；(c) 改用非 `ring` 色的標示。目前實作是 (a)。應回退的層：Proposal（AC-04、AC-10 措辭），Design 3.1（擬似 focus 的清單）。
2. **AC-33 的允許差異清單沒有 `DateRangePicker` 的作用中欄位**（提醒 6）。Proposal 3.3 第 10 項把它列為可見改變；若 S7 的「靜止」畫面含開著的 `DateRangePicker`，清單要補。應回退的層：Proposal（AC-33）。
3. **`Alert` 關閉鈕聚焦時 `opacity` 由 0.7 變 1（決策 1）。** Proposal 3.3 十項之外的可見改變（只在鍵盤聚焦時）。請確認接受並在 S6 的文件補一句；不接受的話，畫出來的框會是 70% 透明，AC-02 的對比在 `Alert` 上就不成立。
4. **原生 `<select>` 屬於 AC-04 的哪一類**（沒有驗證的事項 2）。需要 Proposal 說明，驗證者才知道該斷言哪一邊。

## S4 目前位置

`cba5b55`。在獨立的 worktree 進行（與 S2 並行），當時沒有寫本檔；本節由 S5 的開發者依 orchestrator 的摘要與該 commit 的內容補記，沒有重做 S4 的量測。

### 做了什麼

- **新增 `src/utils/current-marker.ts`**（內部模組，沒有從 `src/index.ts` 匯出）：`currentMarkerStart`（行首 2px，上下各內縮 6px）、`currentMarkerBottom`（底部 2px，與項目同寬）。顏色是 `primary`（方向 A）。
- **`SidebarItem`**：`active` 時加 `currentMarkerStart`（展開與收合都有）；輸出 `aria-current="page"`，寫在 `{...props}` 之前，所以 consumer 的值優先。
- **AdminLayout rail 的群組項**：作用中群組加同一條標記，`renderLink` 路徑寫進傳出去的 `className`；既有的 `aria-current` 不動。
- **`NavbarItem`／`NavbarLink`**：`active` 時加 `currentMarkerBottom`；原生 `<a>` 的 `NavbarLink` 輸出 `aria-current="page"`（consumer 的值優先）。作用中的 `NavbarItem` 內含作用中的 `NavbarLink` 時只有外層畫標記，以模組內的 React context（`NavbarItemActiveContext`，未匯出）去重。
- **focus**：`SidebarItem`、`SidebarToggle`、rail 群組項、rail 登出鈕改用 `focusRingTight`。`focus-source.test.ts` 的 `PENDING` 已全空（`{}`），AC-08 的掃描對全庫生效。
- **測試**：`Sidebar.test.tsx`、`Navbar.test.tsx`、`AdminLayout.test.tsx` 擴充；新增常駐的 `src/theme/current-marker.style.test.tsx`（`style-browser`，53 條）。
- **Story**：`Sidebar.stories.tsx`、`Navbar.stories.tsx` 有擴充（Plan 要求 story 看得到作用中項）。
- **Q1 對照**：`04-verify/q1-marker/`（`capture.mjs`、`harness/`、`measurements.json`、40 張截圖、`index.html`）。A′ 以 harness 內的一條 CSS 覆寫模擬，沒有進產品程式碼。

### 實作層決策

| #   | 決策                                                                     | 原因                                                                                                                                                                           |
| --- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | 標記用 `::before`，以 **border** 畫（Design 3.3 的二選一）               | 絕對定位、不佔版面；項目的 `box-shadow` 仍是 `none`，AC-33 的允許清單不必加 `box-shadow`。用 border 而不是 background，是因為 `forced-colors` 會把背景換成畫布色、保留 border  |
| 2   | Sidebar／rail 的標記上下各內縮 6px                                       | AC-19 要求高度至少是項目的一半、至多等於項目高度；內縮後仍在這個範圍內。選這個數值的理由 S4 沒有留下紀錄                                                                       |
| 3   | Navbar 巢狀去重用 React context                                          | 外層 `NavbarItem` 與內層 `NavbarLink` 都可能是 `active`；CSS 無法從內層得知外層的狀態                                                                                          |
| 4   | 常駐測試讀 pseudo-element 的幾何（used value）與邊線顏色，不取樣截圖像素 | vitest 瀏覽器模式的 iframe 在 runner 頁面內被縮放，截圖經過重新取樣，量不出 2px。AC-19 寫的「以截圖在標記位置取樣」由 `04-verify/q1-marker/capture.mjs`（Playwright，1:1）負責 |

### 待上游裁決、尚未定案

1. **Q1（A 或 A′）。** 對照頁在 `04-verify/q1-marker/index.html`，待 Wilson 挑。目前實作是 A（`primary`）。
2. **Navbar 標記的位置。** 目前貼在項目自身盒子的底部，也就是緊貼文字下方，看起來像粗底線。Orchestrator 建議改貼 Navbar 的底緣，等 Wilson 決定。**S5 沒有動 Navbar。**
3. **AdminLayout classic 版面搭配 `renderLink`。** 連結由 consumer 渲染，內層的 `SidebarItem` `<button>` 也帶 `aria-current`（互動元素巢狀本身是既有問題，Proposal 第 7 節建議另開的 issue 第 4 項）。要不要在這條路徑拿掉內層的 `aria-current` 尚未裁決。

### 給驗證者的提醒（S4）

1. Navbar 的項目落在半像素的 y 上；以截圖取樣標記時要算進去。
2. A′ 下聚焦作用中的項目時，標記與 focus 外框同色且相鄰（都是 `ring` 色）。
3. `current-marker.style.test.tsx` 是實作者的測試，量的是版面幾何，不是畫出來的像素；被祖先裁掉的標記它看不到。

## 整合：rebase 到含 !23 的 `main`

S1、S2、S4 合入後，分支 rebase 到含 !23（DataTable 選單表面、Avatar 圓點、Storybook 位移）的 `main`。!23 新增的 `src/theme/color-utilities.test.ts`（掃描 `src` 裡每一個色彩形狀的 utility 是否編得出規則）把兩類東西誤判成 class：`utils/focus.ts` 註解裡的 CSS 屬性名（`outline-color` 等），與 `src/theme/__fixtures__/` 下談 CSS 的測試輔助。Orchestrator 在 `4fa1ec2` 調整了掃描：略過 `__fixtures__` 目錄，並把 `outline-color`、`outline-style`、`outline-width`、`outline-offset` 列入 `NOT_A_CLASS`。產品程式碼沒有因此變動。

## S5 連結外觀、Tree 選取、日期選擇器的今天

2026-12-05，在 `4fa1ec2` 之上，於 repository 主工作樹進行（沒有其他切片並行）。開工前 baseline（`4fa1ec2`，工作樹乾淨）：`pnpm lint`、`pnpm typecheck`、`pnpm format:check` 通過；`pnpm test` 103 個檔、1516 個測試；`keyboard-browser` 加 `style-browser` 20 個檔、406 個測試。沒有既有失敗。

### 做了什麼

- **新增 `src/utils/link-text.ts`**（內部模組，沒有從 `src/index.ts` 匯出）：常數 `linkText` ＝ `text-primary underline underline-offset-4 hover:decoration-2`（Design 3.4）。五處共用：
  - `Button` 的 `variantStyles.link`、`CopyButton` 的 `buttonVariantStyles.link`
  - `DatePicker` 的「今天」、`DateRangePicker` 的兩個「今天」（`input` variant 的浮層頁尾、`calendar` variant 的頁尾）
- **`src/utils/current-marker.ts` 多一個常數 `selectedMarkerStart`**：與 `currentMarkerStart` 同一種作法（`::before`、border、邏輯方向），差別只有 `inset-y-0`（高等於列高）。`Tree` 的 `TreeNodeRow` 在 `isSelected` 時套用；`bg-accent text-accent-foreground` 與 `aria-selected` 不動。
- **日期選擇器的今天**（Design 3.5）：`DatePicker` 一處、`DateRangePicker` 兩處（`input` 與 `calendar` variant 的月曆），`isToday && !isSelected` 由 `bg-muted` 改為 `border-primary text-primary border font-medium`（與 `Calendar` 同一個字串）。
- **`aria-current="date"`**：`Calendar`、`DatePicker`、`DateRangePicker`（兩個 variant）的今天那一格按鈕，不論是否為選取日。`Calendar` 的樣式沒有動。
- **Story**：`Button` 的 `Link` story 在原本那段內文之外加一個表格（兩列一般、一列 disabled）。`Tree` 的 `WithSelection` 原本就有選取節點，沒有改。
- **單元測試**（`unit`，多 15 條）：`Button.test.tsx`（原本斷言 `hover:underline` 的那一條改為斷言不再有它，另加兩條）、`CopyButton.test.tsx`、`Tree.test.tsx`、`Calendar.test.tsx`、`DatePicker.test.tsx`、`DateRangePicker.test.tsx`。
- **新增 `src/theme/link-selected.style.test.tsx`**（`style-browser`，68 條，實作者的基本測試，不是驗收測試）：

  | 區塊       | 內容                                                                                                                                                                                                                                                                                                                                                               |
  | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | 連結       | 五處 × default light／dark：常態 `text-decoration-line` 含 `underline`、`solid`、offset `4px`、文字與底線都是 `primary` 色、粗細 `auto`；真的把指標移上去後粗細是 `2px`，移開回到 `auto`。hover 的粗細立即生效（不等轉場）                                                                                                                                         |
  | 連結的其他 | disabled 的 `Button`／`CopyButton` 仍有底線、`opacity` 0.5；`ghost`／`outline` 常態與 hover 都沒有底線；`DateRangePicker` 的「清除」沒有底線                                                                                                                                                                                                                       |
  | 連結的對比 | `Button variant="link"` × 五個 preset × light／dark × `background`／`card`：文字色等於 `primary`，對底色的對比見下表                                                                                                                                                                                                                                               |
  | Tree       | 十個主題：標記 2px 寬、在列的左緣、top 0、高等於列高、實線、不透明、`primary` 色，`aria-selected="true"`，底色仍是 `accent`。另有：第二層的列標記仍在列的邊緣；不佔版面；hover 與鍵盤聚焦時仍在；RTL 在右緣；`showLines` 並存；`forced-colors`                                                                                                                     |
  | Tree 未選  | 未選取的列常態、hover、聚焦都沒有標記（也沒有 `box-shadow`、行首邊線、`::after`）；沒有選取時整棵樹沒有標記                                                                                                                                                                                                                                                        |
  | 今天       | 三種月曆（`DatePicker`、`DateRangePicker` 的兩個 variant）× default light／dark：四邊 1px 實線 `primary` 色、文字 `primary`、`font-weight` 500、沒有底色，對浮層底色 ≥ 3:1；格子大小與其他日相同，其他日沒有邊線與 `aria-current`；今天是選取日時是實心、仍有 `aria-current`；不含今天的月份沒有 `aria-current`；`Calendar` 與三種月曆的今天 computed 外觀逐項相同 |

- **`readBar()` 搬到 `src/theme/__fixtures__/pseudo-bar.ts`**，`current-marker.style.test.tsx`（S4）改為 import；函式內容沒有改，53 條仍全過。

### 量到的數字

Chromium 145，8-bit 顏色，`contrast.ts` 的公式。

**連結文字（`primary` 當文字色）對底色：**

| Preset  | 模式  | `background` | `card`   | `muted` | `secondary` |
| ------- | ----- | ------------ | -------- | ------- | ----------- |
| default | light | 16.15        | 16.15    | 14.56   | 13.92       |
| default | dark  | 16.14        | 14.93    | 13.22   | 12.37       |
| violet  | light | 5.10         | 5.10     | 4.63    | 4.63        |
| violet  | dark  | **3.84**     | **3.57** | 3.03    | 3.03        |
| neutral | light | 13.02        | 13.02    | 11.83   | 11.83       |
| neutral | dark  | 17.81        | 16.54    | 15.29   | 13.43       |
| ocean   | light | **4.46**     | 4.57     | 4.18    | 4.18        |
| ocean   | dark  | 6.29         | 5.84     | 5.33    | 4.68        |
| forest  | light | **4.41**     | **4.49** | 4.06    | 4.13        |
| forest  | dark  | 8.03         | 7.34     | 6.42    | 5.71        |

粗體是 `background`／`card` 上不到 4.5:1 的五格。這是各 preset 的 `primary` 當文字色的既有性質（基準也是同一個顏色），S5 沒有改任何顏色，也不能改（D11：顏色維持 `primary`；token 不動）。`muted`／`secondary` 兩欄只量、沒有寫成斷言。

**Tree 選取列的標記（`primary`）：**

| Preset  | 模式  | 標記對列底色（`accent`） | 標記對 hover 中的選取列（`accent/50`） | 列底色對 `card` | 標記對 `card` |
| ------- | ----- | ------------------------ | -------------------------------------- | --------------- | ------------- |
| default | light | 13.92                    | 14.96                                  | 1.16            | 16.15         |
| default | dark  | 12.37                    | 13.61                                  | 1.21            | 14.93         |
| violet  | light | **2.56**                 | 3.52                                   | 1.99            | 5.10          |
| violet  | dark  | **2.89**                 | **1.01**                               | 10.30           | 3.57          |
| neutral | light | **2.89**                 | 6.76                                   | 4.51            | 13.02         |
| neutral | dark  | **2.85**                 | 6.83                                   | 5.81            | 16.54         |
| ocean   | light | **1.93**                 | **2.90**                               | 2.36            | 4.57          |
| ocean   | dark  | **1.61**                 | **1.76**                               | 9.40            | 5.84          |
| forest  | light | **1.76**                 | **2.83**                               | 2.55            | 4.49          |
| forest  | dark  | **1.02**                 | **2.63**                               | 7.22            | 7.34          |

**只有預設主題的標記對列底色 ≥ 3:1。** 其他四個 preset 的 `accent` 是飽和的彩色，`primary` 色的標記畫在它上面只有 1.02 到 2.89（forest dark 等於看不見）。見「請 orchestrator 決定」1。

**今天的外框（`primary`）對浮層底色（`card`）：** default 16.15／14.93；十個主題的最小值是 violet dark 的 3.57。只有 default 的兩個模式寫成斷言。

### 實作層決策與偏差

| #   | 決策或偏差                                                                                                                  | 原因                                                                                                                                                                                                                                                    | 是否需回修上游                 |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1   | 連結外觀抽成內部常數 `linkText`，五處共用                                                                                   | 同一串 class 寫五次，之後改一處漏四處；比照 `focus.ts`、`current-marker.ts` 的作法。不是公開匯出，`api-report.txt` 無差異                                                                                                                               | 否                             |
| 2   | **三個「今天」文字鈕沒有加 `focusRing`**，仍沿用瀏覽器預設外框                                                              | Design 3.4 的表格寫 focus 是 `focusRing`；但 Proposal D7 規定沿用瀏覽器預設外框的元素本 change 不動，附錄 B（AC-01 到 AC-03 的清單）也沒有這三顆。兩份上游文件牴觸，以 Proposal 為準、不擴張範圍。`Button`／`CopyButton` 本來就有 `focusRing`，不受影響 | 見「請 orchestrator 決定」2    |
| 3   | Tree 的標記用邏輯方向（`start`），RTL 時在右緣                                                                              | Design 3.3 的共同規格。Tree 自己的縮排（`paddingLeft`）與 `showLines` 的 `border-l` 是寫死的實體方向，所以 RTL 下縮排與連接線在左、標記在右。這是 Tree 既有的 RTL 限制，沒有在本切片處理                                                                | 否；可另開 issue               |
| 4   | 連結常態的底線粗細沒有指定（computed `auto`），hover 才是 `2px`                                                             | Design 3.4 與 AC-26／AC-27 只規定 hover 的粗細。`auto` 的實際粗細由字型決定。`text-decoration-thickness` 不在 `Button` 的 `transition` 屬性組裡，hover 立即生效（S1 提醒 7，已有測試）                                                                  | 否                             |
| 5   | 連結對比與 Tree 標記對比的測試把「不達標的主題」列成固定清單，雙向斷言（清單內必須不達標、清單外必須達標）                  | 任務要求量「五個 preset 下連結文字對比 ≥ 4.5:1」與「Tree 標記對比 ≥ 3:1」，實測有主題不成立，而且不是 S5 能改的（顏色與 token 都已凍結）。寫成清單可以讓現況被測試釘住、之後任何一邊變動都會紅；**這不代表這些數字可以接受**，裁決在上游                | 見「請 orchestrator 決定」1、3 |
| 6   | `DateRangePicker` 今天那一格若同時在選取範圍內，會同時有 `bg-primary/10` 與外框                                             | 原本是 `bg-primary/10` 蓋掉 `bg-muted`（今天在範圍內時看不出是今天）；現在外框與範圍底色並存。Design 3.5 沒有提這個組合                                                                                                                                 | 否                             |
| 7   | 今天那一格被 disabled 時仍有外框與 `aria-current`（整格 `opacity-50`）                                                      | 與 `Calendar` 一致（它是 `opacity-30`）；AC-30 沒有排除                                                                                                                                                                                                 | 否                             |
| 8   | `readBar()` 搬到 `__fixtures__/pseudo-bar.ts`，改了 S4 的測試檔的 import                                                    | Tree 的標記要用同一個讀法；複製 40 行不如共用。它不接受自身有邊線的宿主元素，所以 `showLines` 的案例直接讀 pseudo-element                                                                                                                               | 否                             |
| 9   | 矩陣只跑必要的：連結五處與今天三種月曆只跑 default light／dark；十個主題只給 `Button` 連結（對比）與 Tree 標記              | Design 9.2 的矩陣上限。`style-browser` 加 `keyboard-browser` 合計 21 個檔、474 個測試、約 12 秒（開工前 20 個檔、406 個、約 12.5 秒）；新檔單獨跑約 3 秒                                                                                                | 否                             |
| 10  | 沒有改 `DESIGN.md`、`MIGRATION.md`、changeset；沒有碰 Navbar／Sidebar／AdminLayout、hover 公式、`interaction-baseline.json` | S6、S4、S3 的範圍                                                                                                                                                                                                                                       | 否                             |

### 基準 fixture

`interaction-baseline.json` 沒有動，基準 spec（40 條）全過。S5 改到的三樣東西都不在 13 個基準場景裡：場景沒有 `Tree`、`DatePicker`、`DateRangePicker`、`link` 按鈕；`calendar` 場景顯示固定的 2026 年 1 月（不是當月），沒有「今天」那一格，而且 `aria-current` 不是記錄的屬性。**沒有需要更新的基準項目。**

### 收斂比對（S5）

| AC    | 狀態         | 依據                                                                                                                                                                                                                                                                                                                            |
| ----- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-26 | 已實作       | 五處都用 `linkText`。`link-selected.style.test.tsx`「連結」：`text-decoration-line` 含 `underline`、`text-underline-offset` `4px`、文字色等於 `--primary`（default light／dark）                                                                                                                                                |
| AC-27 | 已實作       | 同上：真指標 hover 時 `text-decoration-thickness` `2px`，其餘不變                                                                                                                                                                                                                                                               |
| AC-28 | 已實作       | disabled 的 `Button`／`CopyButton` link：仍有底線、`opacity` 0.5（`disabled:opacity-50` 沒有動）。三個「今天」鈕沒有 disabled 狀態（今天不可選時按了沒有作用，既有行為）                                                                                                                                                        |
| AC-29 | **部分實作** | 幾何、顏色、`aria-selected`、「hover 而未選取的列沒有標記」在十個主題都成立。**「對該列底色的對比 ≥ 3:1」只在預設主題成立**（13.92／12.37）；violet、neutral、ocean、forest 是 1.02 到 2.89。AC-29 同時規定顏色等於 `--primary` 與底色維持 `bg-accent`（D12），在這四個 preset 上三者無法同時成立——實作照前兩者做，沒有自行換色 |
| AC-30 | 已實作       | 三種月曆的今天（非選取日）四邊 1px 實線、`primary` 色；`Calendar`、`DatePicker`、`DateRangePicker` 的今天那一格按鈕都輸出 `aria-current="date"`（含今天是選取日時）。單元測試與 style spec 都有                                                                                                                                 |
| AC-32 | 未受影響     | `pnpm build` 後 `api-report.txt`、`llms.txt`、`llms-full.txt` 無差異；`src/index.ts`、`package.json` 沒有動                                                                                                                                                                                                                     |
| AC-35 | 未受影響     | 基準 spec 全過，fixture 沒有動                                                                                                                                                                                                                                                                                                  |
| AC-37 | 未受影響     | `*.keyboard.test.tsx` 沒有任何 diff，全部通過                                                                                                                                                                                                                                                                                   |

定向突變（都已還原）：`linkText` 拿掉常態的 `underline`（改回 `hover:underline`）→ 連結區塊轉紅；拿掉 `hover:decoration-2` → 11 條轉紅；拿掉 `Tree` 的 `selectedMarkerStart` → 16 條轉紅；把 `DatePicker` 的今天改回 `bg-muted` → 3 條轉紅。

### 收尾檢查（S5）

| 指令                                                                 | 結果                                                                                                                                            |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                                                                                            |
| `pnpm typecheck`                                                     | 通過                                                                                                                                            |
| `pnpm test`                                                          | 通過：103 個檔、1531 個測試（多 15 條）；含 `color-utilities.test.ts`、`focus-source.test.ts`                                                   |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：21 個檔、474 個測試（多 1 個檔、68 條），約 12 秒                                                                                         |
| `pnpm build` 後 `git status`                                         | `llms.txt`、`llms-full.txt`、`api-report.txt` 無差異                                                                                            |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,844（+8）、lazy-route 11,552（+9）、full 66,417（+47）、motion 13,483（不變）；對照同一台機器在 `4fa1ec2` 量的值；門檻未調 |
| `pnpm size`                                                          | 通過：965 B、1.29 kB、3.01 kB，與 baseline 相同                                                                                                 |
| `pnpm format:check`                                                  | 通過                                                                                                                                            |
| `check-changes changes/`                                             | 錯誤 0                                                                                                                                          |

`pnpm smoke:next` 這個切片沒有跑。

### 沒有驗證的事項（S5）

1. **畫出來的像素。** Tree 的標記與今天的外框只量了 computed 值與版面幾何（與 S4 同一個限制）；沒有截圖、沒有人看過。連結底線實際畫出來的粗細（常態是字型決定的 `auto`）也沒有量。
2. **default 以外的主題**：五處連結的底線結構與三種月曆的今天只在 default light／dark 量；其他 preset 用的是同一組 class，沒有逐一跑。
3. **Storybook**：`Button` 的 `Link` story 改了但沒有開 Storybook 看；`storybook` vitest project 沒有跑。
4. **consumer 建置路徑**：`dist` 裡 `linkText` 與 `selectedMarkerStart` 是完整字串（`verify:treeshake` 的 build 通過），但沒有用打包後的 tarball 在 consumer app 裡看過；`pnpm smoke:next` 沒有跑。
5. Firefox、Safari、MR pipeline、React 19 矩陣：與上面各切片相同，沒有新增驗證。
6. **RTL 下的 Tree** 只驗了標記在右緣；縮排與 `showLines` 在 RTL 的呈現（既有）沒有看。

### 給驗證者與後續切片的提醒

1. `link-selected.style.test.tsx` 是實作者的測試；其中兩張「不達標清單」（`BELOW_AA`、`BAR_ON_ACCENT_AT_LEAST_3`）是把現況釘住，不是驗收判準。
2. 測試用的是真實的今天。月曆顯示當月，今天那一格的文字是當天的日期；`DateRangePicker` 的 `calendar` variant 同時顯示當月與下個月，只有當月有 `aria-current`。
3. `text-decoration-thickness` 常態的 computed 值是 `auto`，不是 `1px`。
4. Tree 的選取列被 hover 時底色是 `accent/50`（`hover:bg-accent/50` 蓋過 `bg-accent`，既有行為），標記的對比跟著變（上表第二欄）。
5. AC-33 的允許差異清單已含「Tree 選取節點、`link` 外觀的文字鈕、日期選擇器的今天」。今天那一格的差異會出現在 `border-color`、`color`、`background-color`、`font-weight`；Tree 選取列自身的 computed 值沒有任何差異（標記在 `::before`），要靠截圖取樣。
6. S6 寫 `DESIGN.md`／`MIGRATION.md` 時：「今天」由 `bg-muted` 改為外框（不是「多一圈外框」——底色也拿掉了，Proposal 3.3 第 8 項的措辭略有出入）；`DateRangePicker` 今天在範圍內時現在看得出來（決策 6）。

### 請 orchestrator 決定

1. **Tree 的標記在 violet、neutral、ocean、forest 不到 3:1（AC-29 部分實作）。** Proposal D12 寫「其他 preset 的 `accent` 仍是彩色，所以只多一條標記」，附錄 A.3 的「`primary` 色的標記在全部內建 preset 都 ≥ 3:1」是對四種底色算的，沒有算 `accent`——而 Tree 的選取列正是 `accent`。實測見上表。這四個 preset 的選取訊號其實是整列的彩色填色（對 `card` 1.99 到 10.30，基準就是如此），標記在上面是多餘的、而且在 forest dark 看不見。選項：(a) AC-29 的對比條件限定在預設主題，其他 preset 註明「選取訊號是 `accent` 填色，標記不保證對比」；(b) 標記改用 `accent-foreground` 色（對 `accent` 的對比十個主題是 4.65 到 14.25，預設主題下它與 `primary` 幾乎同色）——要改 AC-29「顏色等於 `--primary`」與 D1；(c) 維持現狀並接受。目前實作等同 (c)。應回退的層：Proposal（D12、AC-29、附錄 A.3）。
2. **三個「今天」文字鈕的 focus（決策 2）。** Design 3.4 說 `focusRing`，Proposal D7 與附錄 B 說不動。目前沒有加。要加的話：附錄 B 補一列（幾何建議緊貼——`DatePicker` 與 `input` variant 的那顆是 `w-full`，外推的框會貼到浮層邊緣）、AC-08 之外的 AC-06 抽樣不受影響。應回退的層：Proposal 附錄 B 或 Design 3.4（擇一修訂）。
3. **「五個 preset 下連結文字對比 ≥ 4.5:1」不成立**：violet dark（3.84／3.57）、ocean light 對 `background`（4.46）、forest light（4.41／4.49）。這是 preset 的 `primary` 當文字色的既有性質，基準相同，AC-26 到 AC-28 也沒有對比條件；S5 沒有、也不能處理。是否另開 issue 由 orchestrator 決定。
4. **`CopyButton` 的 `link` variant 仍有按鈕的盒子（既有問題，不在本 change）。** `buttonVariantStyles.link` 裡的 `h-auto p-0 rounded-none` 寫在 `buttonSizeStyles[size]` 之前，被 `cn()` 的合併蓋掉：實測高 40px、左右內距 16px（`Button` 的 link 是高 20px、內距 0，因為它把這三個 class 放在 size 之後）。S5 沒有改它——AC-26 到 AC-28 不涉及盒子尺寸，修它會改變版面。現在常態有底線，這顆「連結」周圍的空白會比以前顯眼。建議另開 issue 或併入本次的 CopyButton 修正。

## S4b Navbar 標記改貼 Navbar 底緣（revision 2）

2026-12-05，在 `0324c7e`（revision 2 的文件 commit）之上，於 repository 主工作樹、分支 `feat/interaction-signals` 進行，沒有其他切片並行。

### 開工前重新確認（revision 2）

- 讀過 README 的修訂紀錄與待問 Q6 到 Q12、Proposal revision 2（D10、AC-24、AC-25、AC-33、3.3 節第 6 項）、Design revision 2（3.3、3.6、第 5 節第 8 點）、Plan revision 2（S4b、S5b 的排序）。
- S4b 的內容與三份文件一致：作法照 Design 3.3（`NavbarContent` 撐滿、項目撐滿、內容垂直置中、`bordered` 時往下延伸 1px 疊在 `border-b` 上），點擊範圍延伸是 Proposal 3.3 第 6 項已列的可見改變，沒有需要回上游的矛盾。
- Q6 到 Q12 都不擋 S4b。Q10（`renderLink` 的 `aria-current` 說明）只影響 S6 的文件；S5b 要改的 `selectedMarkerStart` 本切片沒動。
- S1、S2、S4、S5 的差異沿用檔頭的判斷（措辭修訂、行為已實作）；本切片沒有逐條重驗那些切片。

### Baseline（`0324c7e`，工作樹乾淨）

`pnpm lint`、`pnpm typecheck`、`pnpm format:check` 通過；`pnpm test` 103 個檔、1531 個測試；`keyboard-browser` 加 `style-browser` 21 個檔、474 個測試。沒有既有失敗。

### 做了什麼

- **`navbar/Navbar.tsx`**
  - `NavbarContent` 加 `self-stretch`（保留 `items-center`）：撐滿 Navbar 的內容高度，裡面不是 Navbar 項目的子元素（例如 AdminLayout 的使用者區塊、按鈕、`NavbarDivider`）仍垂直置中、位置不變。
  - `NavbarItem` 加 `self-stretch`（原本就是 `flex items-center`）；`NavbarLink` 加 `inline-flex items-center self-stretch`。在 `NavbarContent` 裡兩者都撐滿高度、文字垂直置中。
  - 新增模組內的 `NavbarBorderedContext`（未匯出）：`Navbar` 以 `bordered` 提供；作用中的項目在 `bordered` 時用 `currentMarkerBottomOverBorder`，否則用 `currentMarkerBottom`。`renderLink` 路徑一樣經由傳出去的 `className` 拿到。
  - `aria-current` 的邏輯與 `NavbarItemActiveContext` 的巢狀去重不動。
- **`utils/current-marker.ts`**：`currentMarkerBottom` 的 class 不變（`before:bottom-0`，貼項目盒底部，項目盒現在就到 Navbar 內容的底），註解改寫；新增 `currentMarkerBottomOverBorder`（`before:-bottom-px`，往下 1px 蓋住 Navbar 的 1px 底邊線）。`currentMarkerStart`、`selectedMarkerStart` 不動。都不是公開匯出。
- **測試**：`src/theme/current-marker.style.test.tsx` 的 Navbar 一節改寫，`src/components/navbar/Navbar.test.tsx` 新增一組（見下面「改了哪些斷言」）。
- **Story**：`Navbar.stories.tsx` 的 `CurrentPage` 說明改為標記在 Navbar 底緣、整個高度可點。
- **證據**：重跑 `04-verify/q1-marker/capture.mjs`，見「量到的數字」。

### 實作層決策

| #   | 決策                                                                              | 原因                                                                                                                                                                                                                             |
| --- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `NavbarLink` 用 `inline-flex`，不用 `flex`                                        | 撐高後要讓文字垂直置中，必須是 flex 容器。用 `inline-flex`：放在 flex 容器裡時與 `flex` 相同（flex item 一律 blockify）；放在一般區塊或行內文字裡時仍是行內元素，不會變成獨占一行的區塊                                          |
| 2   | 撐高寫在項目自己（`self-stretch`），`NavbarContent` 仍是 `items-center`           | 若改成 `NavbarContent` 的 `items-stretch`，consumer 放在裡面的任意元素（純文字的 `span`、使用者區塊）都會被撐高、文字跑到頂端。這樣只有 Navbar 自己的項目撐高                                                                    |
| 3   | `bordered` 由 React context 傳給項目，往下 1px 另成一個常數                       | 標記要蓋住底邊線，就必須知道有沒有底邊線；沒有底邊線時往下 1px 會畫到 Navbar 外面。CSS 從項目看不到 Navbar 的 `bordered`；用 context 不必在 DOM 上加屬性或 class。不在 `Navbar` 裡的項目（context 預設 `false`）標記在項目盒底部 |
| 4   | 標記仍是 `::before` 的 border（S4 決策 1 不變）                                   | AC-33 的比對屬性看不到它；`forced-colors` 保留 border                                                                                                                                                                            |
| 5   | 證據 harness 加 `?preset=`，以 `applyTheme()`／`applyDarkTheme()` 套用內建 preset | 任務要求五個 preset × light／dark 的真瀏覽器量測；原本的 harness 只有預設主題。A′ 仍照舊產出，頁面與腳本都標成「已不採用」；新的 preset 畫面只出 A                                                                               |

### 量到的數字

**版面（style-browser，Chromium 145，修改前後同一個暫時 spec 量，spec 未提交）**：預設字型，Navbar 內放 `NavbarBrand`、兩個 `NavbarLink`，第二個作用中。

| Navbar           | 文字 y（前 → 後）     | Navbar 高（前 → 後） | 連結盒子 寬×高（前 → 後） | 標記 y（前 → 後） | 標記下緣距 Navbar 底緣（後） |
| ---------------- | --------------------- | -------------------- | ------------------------- | ----------------- | ---------------------------- |
| 64px，`bordered` | 22.5–39.5 → 22.5–39.5 | 64 → 64              | 54.27×20 → 54.27×63       | 39.5–41.5 → 62–64 | 0                            |
| 64px，無邊線     | 23–40 → 23–40         | 64 → 64              | 54.27×20 → 54.27×64       | 40–42 → 62–64     | 0                            |
| 48px，`bordered` | 14.5–31.5 → 14.5–31.5 | 48 → 48              | 54.27×20 → 54.27×47       | 31.5–33.5 → 46–48 | 0                            |
| 48px，無邊線     | 15–32 → 15–32         | 48 → 48              | 54.27×20 → 54.27×48       | 32–34 → 46–48     | 0                            |
| 80px，`bordered` | 30.5–47.5 → 30.5–47.5 | 80 → 80              | 54.27×20 → 54.27×79       | 47.5–49.5 → 78–80 | 0                            |
| 80px，無邊線     | 31–48 → 31–48         | 80 → 80              | 54.27×20 → 54.27×80       | 48–50 → 78–80     | 0                            |

- `NavbarItem` 包 `NavbarLink` 的版本數字相同（項目盒與連結盒一樣大）。文字的 x 不變；連結與項目的寬度不變。
- 預設高度下標記上緣（62）與文字下緣（39.5）相距 22.5px（AC-24 要求 ≥ 8）。
- AdminLayout 的 Navbar（`navbarLeft` 是一段 `span` 文字）：高 64，文字 22.5–40.5，前後相同。
- **點擊範圍**：Navbar 連結的盒子由 20px 高變成 Navbar 的內容高度（`bordered` 64px 時 63px），寬度不變。

**像素（`04-verify/q1-marker/capture.mjs`，Playwright 1:1 後 2 倍像素，`pnpm pack` 的 tarball）**：Navbar 兩條（`NavbarLink` 直接放、`NavbarItem` 包 `NavbarLink`），在截圖的像素上量。

| preset                  | light：標記色，對 Navbar 底色 | dark：標記色，對 Navbar 底色 |
| ----------------------- | ----------------------------- | ---------------------------- |
| default（樣式表本身）   | `rgb(36, 32, 30)`，16.15      | `rgb(242, 240, 237)`，16.14  |
| default（`applyTheme`） | 同上，16.15                   | 同上，16.14                  |
| violet                  | `rgb(106, 76, 255)`，5.13     | `rgb(115, 87, 255)`，3.84    |
| neutral                 | `rgb(46, 49, 56)`，13.02      | `rgb(250, 250, 250)`，17.81  |
| ocean                   | `rgb(0, 115, 230)`，4.46      | `rgb(51, 153, 255)`，6.30    |
| forest                  | `rgb(34, 135, 88)`，4.41      | `rgb(49, 196, 127)`，8.03    |

全部 2px 粗、長 54px（等於項目寬）；畫出來的標記最後一列與 Navbar border box 的下緣相差 0px；Navbar 高 64；文字 y 22.5–39.5（相對 Navbar 上緣）；`aria-current="page"`；巢狀那一條只有外層畫（`noBar` 與「其他元素沒有 `::before`」兩個檢查都過）。Sidebar、AdminLayout 的截圖與上次逐位元組相同（git 沒有差異），表示本切片沒有改到它們。

### 改了哪些斷言、為什麼

`current-marker.style.test.tsx`（S4 寫的實作者測試）：

| 原本的斷言                                                             | 改成                                                                                                                                                                                                          | 為什麼                                                                                                                                                                                      |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `expectBottomBar`：標記在**項目盒**底部（`bar.top ≈ host.height - 2`） | `expectNavbarBar`：標記下緣等於 **Navbar 根元素 border box 的下緣**（以絕對座標比，差 < 0.05px）                                                                                                              | revision 2 把 AC-24 的位置從項目底部改為 Navbar 底緣。`bordered` 時標記超出項目盒 1px，原本的相對判斷會錯                                                                                   |
| 五個 preset 的標記對**連結自己**的底色 ≥ 3:1                           | 對 **Navbar** 的底色 ≥ 3:1                                                                                                                                                                                    | 標記現在畫在 Navbar 的底緣，AC-24 寫的是對 Navbar 底色                                                                                                                                      |
| 「takes no room」比較連結、相鄰連結、項目的盒子                        | 另外比較 Navbar 的盒子與連結文字的位置                                                                                                                                                                        | 原本的性質（作用中與否盒子相同）仍成立；加上 Navbar 高度與文字位置，因為撐高後這兩者才是會被改到的東西                                                                                      |
| （新增）                                                               | 64／48／80px × `bordered` 是否 × 直接放／包在 `NavbarItem`：標記貼齊底緣、Navbar 高度等於 `height`、兩個連結的文字與「松煙版面的手寫複本」（`SootNavbarReference`）相差 ≤ 1px、預設高度下標記與文字相距 ≥ 8px | AC-24 的幾何。「修改前」的版面無法在同一次執行裡渲染，所以把松煙的 Navbar 結構（`flex items-center` 的 header、`flex items-center gap-4` 的內容、`text-sm font-medium` 的連結）寫成一個參照 |
| （新增）                                                               | 巢狀時整個 Navbar 只有一個元素畫標記                                                                                                                                                                          | AC-24 的「只有一條」，原本只檢查內層沒有                                                                                                                                                    |
| （新增）                                                               | 不在 `NavbarContent` 裡的連結：仍有標記，但在連結自己的底部、不貼 Navbar 底緣                                                                                                                                 | Design 3.3 寫明的限制，釘住目前的行為                                                                                                                                                       |

這份 spec 在修改前的實作上跑是 26 條失敗、40 條通過（確認新斷言量得到這次的改變）。

`Navbar.test.tsx`：既有斷言都沒改（`before:border-primary`、`aria-current` 的斷言照舊通過）；新增一組 4 條：三個元件有 `self-stretch`、連結是 `inline-flex items-center`；`bordered`（預設）時兩種項目都是 `before:-bottom-px`；`bordered={false}` 與不在 `Navbar` 裡時是 `before:bottom-0`；`renderLink` 拿到 `before:-bottom-px`、原生連結仍輸出 `aria-current="page"`。

### 收斂比對（S4b）

| AC                                                                         | 狀態                         | 依據                                                                                                       |
| -------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| AC-24 高 2px、實心、寬等於項目                                             | 已實作                       | style spec；像素量 2×54                                                                                    |
| AC-24 下緣與 Navbar border box 下緣差 ≤ 1px，64／48／80px、`bordered` 是否 | 已實作（差 0）               | style spec 12 組；像素量 0px                                                                               |
| AC-24 顏色等於 `--primary`、對 Navbar 底色 ≥ 3:1                           | 已實作                       | style spec 十個 preset × 模式；像素量最小 3.84（violet dark）                                              |
| AC-24 文字位置與松煙相同（≤ 1px）、預設高度標記與文字相距 ≥ 8px            | 已實作（差 0；22.5px）       | style spec 對照手寫參照；暫時 spec 修改前後實量                                                            |
| AC-24 巢狀只有一條                                                         | 已實作                       | style spec（整個 Navbar 只有一個 `::before`）；`capture.mjs` 的 `noBar` 與 stray 檢查                      |
| AC-24 原生 `<a>` 輸出 `aria-current="page"`、consumer 的值優先             | 已實作（未改動）             | `Navbar.test.tsx` 既有斷言                                                                                 |
| AC-25 Navbar 非作用中項目（含 hover、聚焦）沒有標記                        | 已實作                       | style spec                                                                                                 |
| AC-33 允許清單只多 Navbar 相關元素的盒子尺寸                               | 依設計成立，未以證據腳本驗證 | 本切片只改了 `display`、`align-self` 與盒子尺寸（都不在 AC-33 的比對屬性內）和 `::before`；逐元素比對是 S7 |

### 收尾檢查（S4b）

| 指令                                                                 | 結果                                                                                         |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                                         |
| `pnpm typecheck`                                                     | 通過                                                                                         |
| `pnpm test`                                                          | 通過：103 個檔、1535 個測試（多 4 條）；含 `color-utilities.test.ts`、`focus-source.test.ts` |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：21 個檔、487 個測試（多 13 條），約 12 秒；`interaction-baseline` spec 未改、通過      |
| `pnpm build` 後 `git status`                                         | 生成檔（`llms.txt`、`llms-full.txt`、`api-report.txt`）無差異                                |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,844、lazy-route 11,552、full 66,469（+52，對 S5）、motion 13,483        |
| `pnpm size`                                                          | 通過：965 B、1.29 kB、3.01 kB，不變                                                          |
| `pnpm format:check`                                                  | 通過                                                                                         |
| `check-changes changes/`                                             | 錯誤 0（`based_on_*` 的 stale 警告已消除）                                                   |

`pnpm smoke:next` 這個切片沒有跑。

### 沒有驗證的事項（S4b）

1. Firefox、Safari：只在 Chromium 145 量過。`inline-flex` 與 `align-self: stretch` 是舊特性，沒有預期差異，但沒有實測。
2. RTL 的 Navbar 沒有量（標記是 `inset-x-0`，與方向無關）。
3. `forced-colors` 下的 Navbar 標記沒有量（S4 只對 Sidebar 量過；同樣是 border）。
4. Storybook 沒有開來看；`storybook` vitest project 沒有跑。
5. `sticky` 的 Navbar 捲動時、以及 consumer 用 `className` 改 Navbar 底邊線粗細（例如 `border-b-2`）時的標記位置沒有量；後者標記只往下 1px，會留 1px 邊線在標記下方之外。

### 請 orchestrator 決定

1. **`NavbarLink` 裡混用元素與文字時，元素之間的空白會消失。** 連結變成 flex 容器後，`<Icon /> Docs` 這種子元素會變成各自的 flex item，元素與文字之間的空白不再渲染。實測（`<span 16px/> Docs <b>3</b>`）：連結寬 66.16 → 58.80px，圖示與文字、文字與粗體之間各少一個空白。只有純文字的連結（本 repository 的用法、story、harness 都是）完全不變。這是 Design 3.3 作法（項目撐滿、內容垂直置中）的連帶結果，Proposal 3.3 沒有列。選項：(a) 接受，在 `MIGRATION.md`／`DESIGN.md` 寫「圖示加文字請用 `className="gap-1.5"` 之類補間距」；(b) 連結內部包一層 `<span>` 保留行內排版（DOM 改變，consumer 以 `getByText` 取到的元素會變成 `span`）；(c) 改用 block 容器上的 `align-content: center`（Chrome 123、Firefox 125、Safari 17.4 起才支援，更舊的瀏覽器文字會跑到頂端）。目前實作是 (a) 但還沒寫文件。應回退的層：Proposal 3.3 第 6 項補一句（若採 (a)），或 Design 3.3 換作法（(b)、(c)）。
2. **Navbar 連結的 focus 外框跟著變成 Navbar 高。** Navbar 連結沿用瀏覽器預設外框（Proposal D7），預設外框畫在元素盒子外緣，所以現在是包住整個 Navbar 高度的細長框（見 `05-navbar-focus.png`；Navbar 在頁面頂端時外框上緣會被視窗切掉）。這不影響 AC（D7 本來就不保證這個外框），但外觀改變 Proposal 3.3 沒有列。選項：接受並在 3.3 第 6 項補一句；或給 Navbar 連結套用元件庫的 `focusRing`（附錄 B 加一列、改 D7 的範圍）。
3. `NavbarContent`、`NavbarItem` 的 `self-stretch` 在 consumer 把它們放進直向 flex 容器（例如自己做的行動版選單）時，會讓它們撐滿寬度（原本若父層是 `items-center` 會置中）。屬 Design 3.3／第 5 節第 8 點的延伸，建議 S6 的文件一併寫。
4. README 的 `implementation_commits` 與 Build 列由 orchestrator 補（本 commit 的 hash 無法寫進自己）。

## S3 主要按鈕 hover（revision 2 重做）

2026-12-05，在 `b48fb53`（revision 3 的文件 commit）之上，於 repository 主工作樹、分支 `feat/interaction-signals` 進行。另一位開發者同時在獨立 worktree 做 S5b；本切片沒有碰 `tree/`、`copy-button/`、`navbar/`、`src/utils/current-marker.ts`、`src/utils/link-text.ts`。

### 開工前確認

- 讀過 README（revision 2、3）、Proposal（D8、D16、坑 4／15／16、AC-11 到 AC-18、AC-34、AC-46、附錄 A.5、A.7、revision 3 的 Q11 裁決）、Design 3.2／第 5 到 9 節、Plan S3。Q11 已裁決接受內部探針屬性，Plan S3 的前提成立。
- 本檔「需要上游決定的事」第 1 到 4 點是 revision 1 公式的問題，Design 3.2 revision 2 換機制後不再適用（檔頭已註記）。

### Baseline（`b48fb53`，工作樹乾淨）

`pnpm lint`、`pnpm typecheck`、`pnpm format:check` 通過；`pnpm test` 103 個檔、1535 個測試；`keyboard-browser` 加 `style-browser` 21 個檔、487 個測試，11.8 秒。沒有既有失敗。

### 做了什麼

- **`src/styles/index.css`**：在 `.dark` 區塊之後、`/* Base styles */` 之前加入 Design 3.2 的區塊，逐字照寫：頂層的 `@property --arkite-primary-hover-probe`（`<color>`、`inherits: true`、`initial-value: transparent`），與 `@layer base` 內的 `:root, :host { --arkite-primary-hover-probe: var(--color-primary-hover) }` 和 `@container style(--primary: 24 10% 13%) and style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black)) { body > * { --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white) } }`。區塊前的註解寫明內部用途、兩個條件的理由、container 為何是 `<body>`、三處要同步。`@theme` 內兩個 hover 宣告、`:root`、`.dark` 沒動；只在 `@theme` 那段既有註解補兩行，指向預設主題 light 的例外。
- **`src/theme/contrast.ts`**：新增 `primaryHoverLightens(primary)`（只對 `defaultTheme.light.primary` 字串完全相同時為 true，與 CSS 逐 token 比對的行為一致）與 `mixLuminance(hsl, keep, 'black' | 'white')`（原本的運算，L 往 0 或 1 移同一比例）。`hoverLuminance()` 的簽名不變，改為依 `primaryHoverLightens()` 選方向；往黑混的算術與原本逐位元相同（多加 0）。`HOVER_MIX` 註解同步。`contrast.ts` 匯入 `presets.ts`：`presets.ts` 沒有任何 import，不會循環。
- **`src/theme/presets.test.ts`**：既有的兩組 hover 斷言（五個 preset × 兩模式的前景 ≥ 4.5:1、#27 的量測）一字未改，照舊通過。新增：default light 亮度比 ≥ 1.3 且等於往白混、松煙基準的加深 < 1.1；其餘九個 preset 模式等於往黑混且比常態暗；`fast-check` 對任意其他 `H S% L%` 主色等於往黑混；`24deg 10% 13%` 等四種寫法不提亮。
- **新增 `src/theme/primary-hover-stylesheet.test.ts`**（`unit`，6 條）：讀 `index.css` 原始碼（先去掉註解）。`@theme` 兩個 hover 宣告等於基準字串；全檔只有一個 `@container`，在 `.dark` 之後的 `@layer base` 內；條件的主色等於 `defaultTheme.light.primary` 也等於 `:root` 的 `--primary`；第二個條件逐字是探針對 `@theme` 的運算式、查詢裡沒有寫死的顏色函式；往白混只出現一次、只在 `@container` 內、選擇器是 `body > *`、裡面只宣告 `--color-primary-hover`；`--color-destructive-hover` 全檔只宣告一次；`@property` 的三個描述子；探針只在 `@layer base { :root, :host` 賦值一次；沒有 relative color 語法。
- **新增 `src/theme/primary-hover.style.test.tsx`**（`style-browser`，56 條）：真指標 hover 打包前的 `Button`，同時讀 `<body>` 深層後代與 `<body>` 直接子元素（模擬 portal）上的 `bg-primary-hover`，並在同一頁以 inline `background-color: color-mix(in oklab, var(--color-primary) 88%, black)`（`@theme` 的原運算式）與往白混的運算式各畫一個參照元素。提亮的情境：樣式表本身、`applyTheme(defaultTheme)`、預設 light 下的巢狀 `.dark`；hover 的 computed 字串等於往白混的參照，8-bit 與 `[59, 55, 52]` 相差 ≤ 1，亮度比 ≥ 1.3，前景對比 ≥ 4.5。不變的情境（computed 字串逐字等於往黑混的參照，三個位置都是）：九個 preset 模式與 `#2563eb`、`#4263EB`、`#10b981` 兩模式以 `applyTheme()`；四個 preset 與三個品牌色的 `themeToCSS()` `:root` 規則兩模式；三個品牌色的 `themeFileToCSS()` 兩模式；預設 dark、`applyTheme(violet)`、`themeToCSS(violet)` 之下的巢狀 `.dark`；`24deg 10% 13%` 寫法。AC-16：預設 light 與 violet 下 consumer 在 `:root` 覆寫成 `rgb(1, 2, 3)`，按鈕與 portal 位置都是 `rgb(1, 2, 3)`。`destructive` hover 在預設 light／dark 等於原運算式。AC-18：十個 preset 模式，畫出的 hover 亮度與 `hoverLuminance()` 差 ≤ 0.005。檔內以 `<style>` 關掉轉場（只看終值；spec 由約 20 秒降到約 5 秒）。
- **新增 `src/theme/primary-hover-violet.style.test.tsx`**（`style-browser`，4 條）：比照 `violet-theme.style.test.tsx` 在檔內 import `violet.css`（每個 spec 檔是獨立 iframe）。light、`<html class="dark">`、巢狀 `.dark` 的 hover 逐字等於往黑混的參照；consumer 在 `:root` 覆寫仍勝出。
- **`src/theme/interaction-baseline.style.test.tsx`**：`HOVER_REDEFINED_BY_D8` 只留 `default light`（neutral light 回到比對）；比對由「8-bit 相差 ≤ 1」收緊為 `rgbString(hover)` 與 fixture 的字串完全相同（AC-34 revision 2）。`interaction-baseline.json` 沒有改。

沒有改 `ThemeTokens`、`createTheme()`、`themeToCSS()`、`theme-file`、CLI、`violet.css`、`--color-destructive-hover`，沒有新增匯出。

### 實作層決策

| #   | 決策                                                                                                        | 原因                                                                                                                                                                                                                                                                                 |
| --- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `hoverLuminance()` 本身依主色分支（Design 3.2 的字面），另拆出 `mixLuminance()` 與 `primaryHoverLightens()` | 驗證者依 AC-18 會直接呼叫 `hoverLuminance()`。代價：`presets.test.ts` 也用它算 `destructive` 的 hover；若某主題的 `destructive` 恰為 `24 10% 13%`，TS 會誤算成提亮。五個 preset 都不是，已寫在函式註解。拆出的兩個函式是 `contrast.ts` 的模組匯出，不在 `src/index.ts`／`theme` 入口 |
| 2   | 松煙 light 值以 `defaultTheme.light.primary` 取得，不另寫字串                                               | Design 3.2 的要求；三處（`:root`、`defaultTheme`、`@container`）由 `default-sync.test.ts` 與新的結構測試釘住                                                                                                                                                                         |
| 3   | 「逐字相同」在 style spec 以同頁參照元素的 computed 字串比對                                                | 基準 fixture 只存 8-bit；同一頁、同一個瀏覽器以 `@theme` 原運算式畫出的值就是「沒有這次覆寫時」的值，比得到 `oklab(…)` 的每一位。8-bit 的逐字比對留在 `interaction-baseline` spec                                                                                                    |
| 4   | `violet.css` 另開一個 spec 檔                                                                               | 匯入的樣式表會套用到整個 iframe，放進主 spec 會讓其他情境都變成 violet；比照既有 `violet-theme.style.test.tsx`                                                                                                                                                                       |

### AC-46：以打包後的套件重驗五條建置路徑

**做法。** `pnpm build` 後 `pnpm pack`，tarball 解到 session scratch 的兩個拋棄式 consumer（不在 repository）：候選版原樣；基準版是同一個 tarball 但 `src/styles/index.css` 換成 `b48fb53` 的檔案（本切片的套件差異只有這個檔會進到 CSS；JS 只有 `contrast.ts`，不影響樣式）。consumer 的 `node_modules` 以 symlink 指向本 repo 的依賴，套件本身是實體目錄。頁面以 `react-dom` 渲染打包後 `@arkite-ui/core` 的 `Button`，加上 `bg-primary-hover` 探針（`<body>` 直接子元素、深層後代、巢狀容器內）與 inline 的 `@theme` 原運算式參照。主題資料由 tarball 的 `dist/theme.js`（`themePresets`、`createTheme()`、`themeToCSS()`、`themeFileToCSS()`）與 `src/styles/themes/violet.css` 產生。

| 路徑                                                                                                       | 產物裡的 `@container` 條件與 `@property`                                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite 7.3.1＋`@tailwindcss/vite` 4.2.1，`cssMinify: false`                                                  | 保留，條件原樣；`@property` 的 `initial-value` 寫成 `#0000`；覆寫宣告多一層 Tailwind 的 sRGB fallback 與 `@supports (color: color-mix(in lab, red, red))`                                                                                                                                                                    |
| 同上，esbuild                                                                                              | 保留：`@container style(--primary:24 10% 13%) and style(--arkite-primary-hover-probe:color-mix(in oklab, var(--color-primary) 88%, black))`；`@property --arkite-primary-hover-probe{syntax:"<color>";inherits:true;initial-value:#0000}`                                                                                    |
| 同上，lightningcss                                                                                         | 與 esbuild 相同                                                                                                                                                                                                                                                                                                              |
| `@tailwindcss/postcss` 4.3.3＋Next 15.5.23 內建 `cssnano-simple`（`colormin: false`，附錄 A.5 的模擬管線） | 保留；條件保留 `--primary: 24 10% 13%` 的空白，`initial-value: transparent`；fallback 以巢狀 `@supports` 輸出                                                                                                                                                                                                                |
| 真的 `pnpm smoke:next`（`smoke/next/.next/static/css/*.css`）                                              | 保留：`@container style(--primary:24 10% 13%) and style(--arkite-primary-hover-probe:color-mix(in oklab, var(--color-primary) 88%, black)){body>*{…}}`、`@property --arkite-primary-hover-probe{syntax:"<color>";inherits:true;initial-value:#0000}`、`:host,:root{--arkite-primary-hover-probe:var(--color-primary-hover)}` |

基準版的四條產物裡沒有 `arkite-primary-hover-probe`。

**60 個情境**（附錄 A.5 的 44 個，另加 ocean／forest 的 `themeToCSS()` 兩模式、三個品牌色加 `#635bff` 的 `themeFileToCSS()` 兩模式、`themeToCSS(createTheme(#2563eb))` 下的巢狀 `.dark`、consumer 覆寫 hover 加上 `applyTheme(defaultTheme)` 與 `<html class="dark">` 兩種）。每個情境讀 4 個探針位置與按鈕常態色的 computed 字串，再把真指標移到打包後的 `Button` 上讀 hover 的 computed 字串、`opacity`、alpha。

| 瀏覽器                                                                    | 路徑                                             | 與基準版不同的情境（computed 字串，6 個欄位）                                                                                          | 其餘情境 hover 是否等於同頁的原運算式 | consumer 覆寫（4 種） |
| ------------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------- |
| Chromium 145.0.7632.6（Playwright 1.58.2）                                | 四條（不壓縮、esbuild、lightningcss、Next 模擬） | **4／60，四條相同**：預設 light、`applyTheme(defaultTheme)`、預設 light 下的巢狀 `.dark`、預設 light 下的 `applyTheme(violet, 子容器)` | 是（56 個全部）                       | 全部 `rgb(1, 2, 3)`   |
| WebKit（Playwright 快取的 `webkit-2359`，回報 26.0，不等於出貨的 Safari） | lightningcss、Next 模擬                          | 同上 4 個                                                                                                                              | 是                                    | 全部 `rgb(1, 2, 3)`   |
| Chromium 145，`next start` 真實的 smoke 建置（只有候選版）                | Next 15.5.23 真實管線                            | 與 Chromium 基準版（Next 模擬路徑）比：同上 4 個                                                                                       | 是                                    | 全部 `rgb(1, 2, 3)`   |

全部 hover 讀數都確認 `:hover` 成立、`opacity` 為 1、alpha 為 255。後兩個改變的情境（巢狀 `.dark`、子容器的 `applyTheme`）按鈕的填色仍是松煙 light 的 `rgb(36, 32, 30)`，hover 跟著提亮與填色一致（Design 3.2、附錄 A.5 已列）。

真實 smoke 建置的 Tailwind 沒有生成獨立的 `bg-primary-hover` 工具類（套件只用到 `hover:` 變體），所以那一輪的探針改用 inline `background-color: var(--color-primary-hover)`；按鈕用的是與 `Button` primary 相同的 class。

預設主題 light（每條路徑、兩種套用方式都相同）：

| 版本             | 常態           | hover                                                   | 亮度比   | `primary-foreground` 對 hover |
| ---------------- | -------------- | ------------------------------------------------------- | -------- | ----------------------------- |
| 基準（Chromium） | `[36, 32, 30]` | `oklab(0.219177 0.00386954 0.00572634)`，`[29, 26, 23]` | 1.07     | 16.32                         |
| S3（Chromium）   | 同上           | `oklab(0.339176 0.00387501 0.00572875)`，`[59, 55, 52]` | **1.37** | **11.10**                     |
| S3（WebKit）     | 同上           | `oklab(0.339178 0.00386 0.005722)`，`[59, 55, 52]`      | 1.37     | 11.10                         |

與附錄 A.5 的拋棄式頁面逐值相同。**機制在真實套件上成立，不需要回上游。**

### 定向突變（都已還原）

- 拿掉第二個條件（變成附錄 A.5 的 V2）：`primary-hover.style.test.tsx` 的「consumer 覆寫，預設 light」轉紅，其餘通過。
- 把 `index.css` 換回 `b48fb53`：提亮的 3 條與 AC-18 的 `default light` 共 4 條轉紅（後者表示 `contrast.ts` 的分支只有在 CSS 也提亮時才與瀏覽器一致）。

### 收斂比對（S3）

| AC    | 狀態   | 依據                                                                                                                                                                               |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-11 | 已實作 | style spec：非松煙主色的全部情境，按鈕、深層、portal 三個位置的 computed 字串等於原運算式；tarball 60 個情境中 56 個與基準版逐字相同（Chromium 四條路徑、WebKit 兩條、真實 Next）  |
| AC-12 | 已實作 | `[59, 55, 52]`（差 0），亮度比 1.37，前景 11.10；`applyTheme(defaultTheme)` 相同                                                                                                   |
| AC-13 | 已實作 | `presets.test.ts` 既有斷言未改、通過：五個 preset 兩模式的 primary 與 destructive hover 前景 ≥ 4.5（預設 light 改為 11.10）                                                        |
| AC-14 | 已實作 | 預設 light 1.37；其餘九個 preset 模式逐字等於基準（neutral light 維持 1.14）                                                                                                       |
| AC-15 | 已實作 | style spec 與 tarball 量測：hover 時 `opacity` 1、alpha 1（primary 與 destructive）                                                                                                |
| AC-16 | 已實作 | style spec（預設 light、violet、`violet.css`）；tarball 四種覆寫情境、五條路徑都是 consumer 的值                                                                                   |
| AC-17 | 已實作 | 結構測試：`@theme` 宣告與基準逐字相同、往白混只在 `@container` 內、無 `from`。不支援 style query 的瀏覽器的實際行為沒有實測（見下）                                                |
| AC-18 | 已實作 | `hoverLuminance()` 分支；`presets.test.ts` 的 `fast-check`；style spec 十個 preset 模式差 ≤ 0.005；`--color-destructive-hover` 宣告不變（結構測試）                                |
| AC-34 | 已實作 | `interaction-baseline` spec：13 個主題 8-bit 字串與 fixture 完全相同（neutral light 回到清單）；`#10b981`、`themeFileToCSS()`、`violet.css` 由新的 style spec 以 computed 字串比對 |
| AC-46 | 已實作 | 上節：五條路徑（另加真實 Next）的產物保留 `@container` 條件與 `@property`，AC-11、AC-12、AC-16 在每一條都成立                                                                      |

松煙的 `default-sync.test.ts`、`violet-sync.test.ts`、`create-theme.test.ts` 未修改、通過（AC-31、AC-36）。

### 收尾檢查（S3）

| 指令                                                                 | 結果                                                                                     |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm lint`                                                          | 通過                                                                                     |
| `pnpm typecheck`                                                     | 通過                                                                                     |
| `pnpm test`                                                          | 通過：104 個檔、1552 個測試（多 1 個檔、17 條）                                          |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：23 個檔、547 個測試（多 2 個檔、60 條），約 18 秒（baseline 11.8 秒）              |
| `pnpm build` 後 `git status`                                         | 生成檔（`llms.txt`、`llms-full.txt`、`api-report.txt`）無差異                            |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,844、lazy-route 11,552、full 66,469、motion 13,483，與 S4b 相同     |
| `pnpm size`                                                          | 通過：965 B、1.29 kB、3.01 kB，不變                                                      |
| `pnpm format:check`                                                  | 通過                                                                                     |
| `pnpm smoke:next`                                                    | PASS；之後 `git checkout -- smoke/next/pnpm-lock.yaml`                                   |
| `npm pack --dry-run`                                                 | 405 個檔，與 `b48fb53` 相同；`src/` 下只有既有的 configs、recipes 與兩個樣式表，沒有測試 |
| `check-changes changes/`                                             | 錯誤 0                                                                                   |

### 沒有驗證的事項（S3）

1. **不支援自訂屬性 style query 的瀏覽器**（Chrome ≤ 110、Firefox ≤ 150、Safari ≤ 17.x）：沒有實測，退回行為依 MDN 相容資料與規格推論（附錄 A.5）。
2. **出貨的 Firefox 與 Safari**：只跑了 Chromium 145 與 Playwright 快取的 WebKit trunk 建置。Firefox 沒有跑。
3. **Tailwind 4.3.x 的 `@tailwindcss/vite`**：Vite 三條路徑用的是本 repo 的 4.2.1；4.3.3 只經過 `@tailwindcss/postcss`（Next）。
4. **Shadow DOM 內的元件**（Design 第 6 節）：沒有量。
5. **`style-browser` 在 CI**：新 spec 用真指標，在 CI 的 Playwright image 上還沒跑過。

### 給驗證者的提醒

- 「逐字相同」要比 computed 字串時，基準 fixture 不夠（只有 8-bit）。同一頁以 inline `color-mix(in oklab, var(--color-primary) 88%, black)` 畫出的值就是基準運算式的值，可以當參照；拋棄式 consumer 則可以像本節一樣，把 tarball 的 `index.css` 換回分出點的版本做基準版。
- 真實 Next 建置沒有 `bg-primary-hover` 獨立工具類；要量 `--color-primary-hover` 請用 inline `var()` 或真的 hover 按鈕。
- 預設 light 下的巢狀 `.dark` 與子容器 `applyTheme()` 會提亮，這是依設計（填色仍是松煙 light），不是漏網。

## S5b 依 revision 3 補做（Q6、Q9、Q13、Q14）

2026-12-05，基底 `b48fb53`（revision 3 的文件 commit），在**獨立 worktree** 進行，與 S3（主工作樹）並行；當時沒有寫本檔。本節由 S6 的開發者依四個 commit 的內容與 orchestrator 轉來的量測補記，沒有重做量測。合入本分支後的 commit（hash 以 `git log` 為準）：

| Commit    | 內容                                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------------------- |
| `5a5ff20` | `feat(tree)`：`selectedMarkerStart` 改 `before:border-accent-foreground`（Q6）                                |
| `421c33d` | `fix(copy-button)`：`link` variant 的 `h-auto rounded-none p-0` 移到 size class 之後（Q9、AC-47）             |
| `0fbf12f` | `feat(navbar)`：`NavbarLink` 內容包 `<span>`，span 畫緊貼 focus 外框（Q13、Q14）                              |
| `ba4ecd7` | `docs(changes)`：Proposal 附錄 B／C 與 D7 補 `NavbarLink`；`q1-marker/capture.mjs` 改讀畫外框的元素並重跑截圖 |

Q7 裁決為不加（依 D7），沒有程式變動。

### 做了什麼

- **Tree（Q6）**：`src/utils/current-marker.ts` 的 `selectedMarkerStart` 顏色由 `primary` 改為 `accent-foreground`，註解寫明理由。`Tree.test.tsx` 加一個 class 斷言；`link-selected.style.test.tsx` 的 Tree 區塊改為十個主題都斷言標記色等於 `accent-foreground`、對列底色 ≥ 3，原本的 `BAR_ON_ACCENT_AT_LEAST_3` 清單刪除；新增「hover 中的選取列」十個主題的量測，以 `HOVERED_BELOW_3 = ['neutral dark']` 雙向斷言（清單內 < 3 且 ≥ 2.9，清單外 ≥ 3）。
- **CopyButton（Q9、AC-47）**：`buttonVariantStyles.link` 只剩 `linkText`；`h-auto rounded-none p-0` 以 `variant === 'link'` 條件寫在 `buttonSizeStyles[size]` 之後（比照 `Button`）。`CopyButton.test.tsx` 四個 size 的 class 斷言；`link-selected.style.test.tsx` 新增四個 size 與 `Button variant="link"` 逐值比較 computed `height`、四邊 `padding`、四角 `border-radius`（`icon` 以同樣的 16px 圖示比較）。
- **Navbar（Q13、Q14）**：`NavbarLink` 把 `children` 包進 `<span className={focusRingInGroupTight}>`，原生 `<a>` 與 `renderLink` 路徑都用這個 span（`renderLink` 收到的 `children` 就是它）；連結加 `focus-visible:outline-none` 與 `focusGroup`。`src/utils/focus.ts` 新增 `focusGroup`（`group/focus`）與 `focusRingInGroupTight`（`group-focus-visible/focus:` 前綴的緊貼外框，開頭同樣有無前綴的 `outline-ring`）。`focus-source.test.ts` 新增 `OUTLINE_ON_CONTENT` 表（`navbar/Navbar.tsx`，1 處），例外總數的測試改為 9／2／1。`Navbar.test.tsx` 新增兩條（span 的 class、`renderLink` 收到同一個 span 與 `group/focus`）；`current-marker.style.test.tsx` 新增「content keeps inline layout」與「the focus frame」兩組。

### 量到的數字

**Q6：Tree 標記（`accent-foreground`）對列底色 `accent`**（Chromium 145，8-bit，light／dark）：

| Preset  | light | dark  |
| ------- | ----- | ----- |
| default | 14.25 | 12.37 |
| violet  | 10.54 | 13.10 |
| neutral | 4.65  | 7.07  |
| ocean   | 8.88  | 11.51 |
| forest  | 8.23  | 9.18  |

十個主題都 ≥ 3:1（S5 用 `primary` 時其他四個 preset 是 1.02 到 2.89）。被 hover 中的選取列（底色 `accent/50`，既有的 `hover:bg-accent/50`）只有 **neutral dark 2.95** 不到 3，其餘 ≥ 3；這不在 AC-29 範圍內（Proposal revision 3），記為已知限制。

**AC-47：`CopyButton variant="link"` 的盒子**（computed，與同 size 的 `Button variant="link"` 逐值相等）：

| size | 高度（前 → 後） | 四邊內距 | 四角圓角 |
| ---- | --------------- | -------- | -------- |
| sm   | 32 → 16px       | → 0      | → 0      |
| md   | 40 → 20px       | → 0      | → 0      |
| lg   | 48 → 24px       | → 0      | → 0      |
| icon | 40 → 16px       | → 0      | → 0      |

**Q13：Navbar 連結的內容排版**：圖示加文字的連結（`<svg 16px/> Docs`）寬度 58.80px（S4b 之後）→ **66.14px**，等於同樣內容的行內參照（S4b 之前的排版）；純文字連結 Dashboard 72.02px，前後不變，文字位置不變。

**Q14：Navbar 連結的 focus 外框**（Navbar 位於頁面 y = 0，預設 64px）：外框畫在 span 上，2px、實線、`ring` 色、offset 0，外緣 y 19.5–43.5，四邊都在視窗內；連結本身 `outline-style: none`（瀏覽器預設外框也沒有）。對 Navbar 底色：default light 4.47:1，十個主題都 ≥ 3（常駐測試）。滑鼠點擊不出框；`forced-colors` 下仍是 `solid`、2px。`renderLink` 路徑相同。

**為什麼畫在 span 上**：連結撐滿 Navbar 高時，把 `focusRingTight` 套在連結本身，外框上緣在 y = −2 仍被視窗切掉；改用負的 offset 往內縮，外框會壓到文字。span 的高度是文字行高，與 S4b 之前的連結盒子相同。

### 實作層決策

| #   | 決策                                                                                        | 原因                                                                                      |
| --- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | `focusGroup` 用具名 group（`group/focus`），不用裸 `group`                                  | consumer 若在 Navbar 外面包了自己的 `group`，裸 `group-focus-visible:` 會被外層觸發       |
| 2   | `focusRingInGroupTight` 開頭有無前綴的 `outline-ring`                                       | 與其他常數一致（S1 決策 1）：連結有 `transition-colors`，外框顏色要在聚焦前就是 `ring` 色 |
| 3   | span 的例外以新表 `OUTLINE_ON_CONTENT` 記錄，不併進 `OUTLINE_ON_WRAPPER`                    | 語意相反（外框由後代畫，不是由外層畫）；附錄 C 也分開列。數量寫死為 1                     |
| 4   | Tree 的 hover 中選取列以 `HOVERED_BELOW_3` 清單雙向斷言                                     | 不在 AC 範圍，但把現況釘住；之後任何一邊變動都會紅（比照 S5 決策 5）                      |
| 5   | `CopyButton` 的盒子修正以條件 class 寫在 size 之後，而不是調整 `buttonVariantStyles` 的順序 | 與 `Button.tsx` 的寫法相同；variant 字串只留外觀，盒子尺寸由一處決定                      |

### 附錄 C 的掃描表（S5b 之後）

| 表                     | 內容                                             | 數量 |
| ---------------------- | ------------------------------------------------ | ---- |
| `NO_OUTLINE_BY_DESIGN` | 不以外框表示焦點（選單高亮、游標、`Popover`）    | 9    |
| `OUTLINE_ON_WRAPPER`   | 指示畫在外層（`TagInput`、`ColorPicker` 色碼欄） | 2    |
| `OUTLINE_ON_CONTENT`   | 指示畫在內層（`NavbarLink` 的 span）             | 1    |

### 定向突變（都已還原）

- `CopyButton.tsx` 換回 S5b 之前的版本：4 條轉紅（AC-47 的四個 size）。
- `Navbar.tsx` 換回 S4b 的版本：15 條轉紅（內容排版與 focus 外框兩組）。

### 收斂比對（S5b）

| AC                             | 狀態     | 依據                                                                                                                     |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| AC-29（revision 3）            | 已實作   | 十個主題：2px、列高、`accent-foreground` 色、對 `accent` ≥ 3（最低 neutral light 4.65）、`aria-selected`；未選取列無標記 |
| AC-47                          | 已實作   | 四個 size 逐值相等（style spec），class 斷言（unit）                                                                     |
| AC-01 到 AC-04（`NavbarLink`） | 已實作   | 「the focus frame」：十個主題結構與對比、四邊在視窗內、滑鼠點擊不出框；`renderLink` 相同                                 |
| AC-07（`NavbarLink`）          | 已實作   | `forced-colors` 案例                                                                                                     |
| AC-08                          | 已實作   | 例外表 9／2／1，數量寫死                                                                                                 |
| AC-24、AC-25                   | 未受影響 | 標記測試照舊通過；span 不影響項目盒                                                                                      |

### 沒有驗證的事項（S5b）

1. **Tree 沒有截圖**：標記只量了 computed 值與版面幾何，沒有人看過畫面。
2. **Navbar 只有 default light／dark 的截圖**（`04-verify/q1-marker/` 的 `05-navbar-focus.png`），其他 preset 只有常駐測試的數字。
3. Firefox、Safari、RTL、`sticky` 的 Navbar、Storybook 都沒有跑。
4. **依賴 `renderLink` 的 `children` 是字串的 consumer** 沒有驗證（例如拿 `children` 當 `title`、做字串處理）：`children` 現在是 React 元素。

## 整合：S3 與 S5b 合入（2026-12-05）

S3（主工作樹）與 S5b（獨立 worktree）都從 `b48fb53` 開出，檔案不重疊；S5b 的四個 commit 接在 S3 的 `4f9baab` 之後，hash 改為 `5a5ff20`、`421c33d`、`0fbf12f`、`ba4ecd7`。合併後在本機：`pnpm lint`、`pnpm typecheck` 通過；`pnpm test` 104 個檔、1,558 個測試；`keyboard-browser` 加 `style-browser` 23 個檔、577 個測試；`pnpm format:check` 通過；`check-changes changes/` 錯誤 0。

## S6 不變性收斂、文件、遷移、changeset、生成檔

2026-12-05，在 `ce68b01`（本 change 文件寫回 revision 3 的 commit）之上，於 repository 主工作樹、分支 `feat/interaction-signals` 進行，沒有其他切片並行。

### Baseline（`ba4ecd7`，工作樹乾淨，任務一之前量）

`pnpm lint`、`pnpm typecheck`、`pnpm format:check` 通過；`pnpm test` 104 個檔、1,558 個測試；`keyboard-browser` 加 `style-browser` 23 個檔、577 個測試。沒有既有失敗。

### 做了什麼

- **測試**：`src/theme/focus-composite.style.test.tsx` 新增 2 條（Plan S6 revision 2 的補項）：滑鼠點擊 `Pagination`、`DataTable` 的每頁筆數 `<select>` 後符合 `:focus-visible`、有 `ring` 色緊貼外框（AC-04 的「原生 `<select>` 歸文字輸入類」）。`calendar` trigger 的 AC-04 例外案例在 S2 已有（「frames the calendar trigger while its calendar is open」），沒有重寫。AC-35 的選中狀態 spec 就是 S0 起常駐的 `interaction-baseline.style.test.tsx`（13 個場景 × light／dark，fixture 自 `69a26c1` 起沒有改過），沒有另寫。
- **`DESIGN.md`**：新增「Interaction signals」一節（Focus、Hover、You are here、Links、Selected）：focus 的作法與兩種幾何、只在 `:focus-visible`、錯誤欄位、內建 preset 的 3:1 與 `createTheme()` 的限制、consumer 自訂元件該寫的 class、裁切的處理、附錄 C 與沿用瀏覽器預設外框的元素；hover 的預設主題 light 例外與三個條件、覆寫要寫在 `:root`（寫在 `<body>` 會被蓋掉）；目前位置的標記、`NavbarContent` 的必要、`aria-current` 依版面的寫法（Q10）、`NavbarLink` 的 span 與 `renderLink` 的 `children`；連結底線與 `link` 沒有盒子；選中（Tree 的 `accent-foreground`、今天、色票）與規則（不只靠顏色、`ring` 只給 focus）。token 表的 `primary-hover` 與 `ring` 列、`ring` 那一點、Contrast 一節的 hover 段改寫；刪掉「most components draw the ring 1px wide at 30–40% opacity」那一點；Theming 的 `violet.css` 段加但書。**沒有列出內部探針屬性**（Q11）。
- **`MIGRATION.md`**：松煙段落的標題由 `v0.24.x → v0.25.0` 改為 `v0.23.x → v0.24.0`，段首說明這一版有兩組視覺改變；「切回之前的外觀」加 `violet.css` 不還原互動訊號的但書（AC-39 (b)）；「升版後建議檢查」兩點改寫。新增「互動訊號」小節，見下表。
- **Storybook 文件**：`ThemeSystem.mdx`（`violet.css` 的第三個「不會做的事」、`createTheme()` 的 focus 對比、`--ring` 只給 focus、新的「Interaction Signals」一節）；`Accessibility.mdx`（CI 保證表加 focus 外框與「不只靠顏色」兩列，已知限制加兩點）。
- **changeset**：新增 `.changeset/interaction-signals.md`（`'@arkite-ui/core': minor`，英文，含 Breaking (visual)、Worth knowing、Downstream）。main 上既有的八個 changeset 沒有動。
- **生成檔**：`pnpm build` 重產，`llms-full.txt` 跟著 `DESIGN.md` 改變（`llms.txt`、`api-report.txt` 無差異），隨本 commit 提交。

### `MIGRATION.md` 互動訊號小節的涵蓋

| 項目                                                                                       | 位置                                     |
| ------------------------------------------------------------------------------------------ | ---------------------------------------- |
| Proposal 3.3 第 1 到 8、10 到 17 項（AC-39 (a)），與預設主題 light 的 hover 提亮           | 「改了什麼」表第 1 到 17 列              |
| 錯誤欄位聚焦時邊線維持紅色（S1 決策 5、S2 決策 4）                                         | 表第 3 列                                |
| `Alert` 關閉鈕 opacity（S2 決策 1）                                                        | 表第 15 列                               |
| `ColorPicker` 已選色票                                                                     | 表第 14 列                               |
| `NavbarLink` 的 span、`renderLink` 的 `children`（Q13）                                    | 表第 7 列、「需要你處理」                |
| Navbar 連結點擊範圍、focus 外框（Q14）                                                     | 表第 6、8 列                             |
| `NavbarContent`／`NavbarItem` 放進直向 flex 會撐滿寬度（S4b 待決 3）                       | 「需要你處理」                           |
| 不在 `NavbarContent` 裡時標記不貼底緣（Design 第 5 節第 8 點）                             | 「需要你處理」                           |
| 這些改變不隨主題切換、`violet.css` 不還原（AC-39 (b)、D17、Q3）                            | 小節開頭、獨立一段、松煙「切回」段的但書 |
| 外框被 `overflow` 裁掉（AC-39 (c)）                                                        | 「需要你處理」                           |
| 覆寫 `--color-primary-hover` 寫在 `:root`；寫在 `<body>` 會被蓋掉（AC-39 (d)、Design 5-7） | 「需要你處理」                           |
| consumer 自己的 `ring-ring/40` 不會更新（AC-39 (e)）；自己傳的 `focus-visible:ring-*`      | 「需要你處理」                           |
| `createTheme()` 主題的 focus 對比（AC-39 (f)、Q2）                                         | 「需要你處理」                           |
| `transition-all` → `transition`（AC-39 (g)）                                               | 表第 16 列、「需要你處理」               |
| `renderLink` 的 `aria-current` 依版面（Q10）                                               | 「需要你處理」                           |
| 快照測試                                                                                   | 「需要你處理」最後一點                   |
| 已知限制 #16、#17，neutral light hover、Tree hover 中選取列                                | 「已知限制」                             |

### 對外措辭

`DESIGN.md`、`MIGRATION.md`、changeset、兩份 MDX 只寫「內建 preset 的 focus 外框對四種底色達 3:1」，沒有「符合 WCAG 2.2 AA」「通過 1.4.11」之類的說法（新增文字 grep `WCAG`、`1.4.11`、`conform` 為 0）。`DESIGN.md` 原本把 focus 寫在「Contrast (WCAG AA)」標題下，這一版把它移到「Interaction signals」，避免被讀成 AA 宣稱。外部連結只有 GitHub `foson-co/arkite-ui` 的 #16、#17（以 `gh issue view` 確認存在、標題相符）。

### 實作層決策

| #   | 決策                                                                                     | 原因                                                                                           |
| --- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | `DESIGN.md` 新開「Interaction signals」一節，不把內容塞進 Contrast                       | Contrast 一節的標題是「WCAG AA」；focus 放在底下會被讀成 AA 宣稱（Proposal 第 5 節的措辭限制） |
| 2   | `MIGRATION.md` 的互動訊號放在松煙段落之後、同一個 `v0.23.x → v0.24.0` 標題之下（D19）    | 同一個版本；松煙段落的「切回」與「升版後建議檢查」指向它                                       |
| 3   | changeset 一個檔，Breaking (visual) 逐項列出，結構比照松煙的 changeset                   | 兩個 minor changeset 在同一次切版合併成 0.24.0                                                 |
| 4   | `Accessibility.mdx` 的 3:1 敘述限定在「內建 preset、四種底色、元件庫畫的外框」，例外另列 | 同上措辭限制；附錄 C 與約 40 個瀏覽器預設外框的元素不在保證內                                  |

### 收斂比對（全部 AC，S6 時點）

| AC             | 狀態           | 依據                                                                                                                                                                                                                                    |
| -------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01、AC-02   | 已實作         | S1、S2、S4、S5b 的常駐 spec；三個代表元件跑完整 120 組矩陣                                                                                                                                                                              |
| AC-03          | 部分實作       | computed offset 與幾何裁切判斷常駐；截圖取四邊中點見 S7 一節                                                                                                                                                                            |
| AC-04          | 已實作         | S1、S2；S6 補原生 `<select>` 兩條；`calendar` trigger 例外 S2 已有                                                                                                                                                                      |
| AC-05          | 已實作         | S1、S2                                                                                                                                                                                                                                  |
| AC-06          | 部分實作       | 兩個清除鈕與 `Tree` 列、`DataTable` 排序鈕有常駐測試；`Breadcrumb`、`Toast`、`ViewToggle` 見 S7 一節                                                                                                                                    |
| AC-07          | 已實作         | 常駐 `forced-colors` 案例；截圖見 S7                                                                                                                                                                                                    |
| AC-08          | 已實作         | 掃描測試，例外 9／2／1                                                                                                                                                                                                                  |
| AC-09、AC-10   | 已實作         | S1、S2                                                                                                                                                                                                                                  |
| AC-11 到 AC-18 | 已實作         | S3                                                                                                                                                                                                                                      |
| AC-19 到 AC-25 | 已實作         | S4、S4b；AC-19 的截圖取樣在 `04-verify/q1-marker/`                                                                                                                                                                                      |
| AC-26 到 AC-28 | 已實作         | S5                                                                                                                                                                                                                                      |
| AC-29          | 已實作         | S5、S5b（revision 3 條文）                                                                                                                                                                                                              |
| AC-30          | 已實作         | S5                                                                                                                                                                                                                                      |
| AC-31          | 已實作         | `git diff origin/main` 對 `violet.css`、`presets.ts`、`create-theme.ts`、`theme-file.ts`、CLI 為空；`index.css` 的 `:root`／`.dark` 未動（只有 `@theme` 註解與新增的 `@property`／`@container`）；松煙的 sync 與 fixture 測試未改、通過 |
| AC-32          | 已實作         | `git diff origin/main -- api-report.txt package.json src/index.ts` 為空；`api-surface.test.ts` 通過                                                                                                                                     |
| AC-33          | 見 S7          | 逐元素比對                                                                                                                                                                                                                              |
| AC-34、AC-35   | 已實作         | S0 的基準 spec 常駐，fixture 未改                                                                                                                                                                                                       |
| AC-36          | 已實作（附註） | 松煙常駐測試除 `presets.test.ts`（只新增 hover 斷言、改一行 import）外無 diff。松煙目錄對 `origin/main` 有 2 個檔不同，來自本 change 開始前的 `1434376`（松煙的驗證紀錄）；本 change 的 commit 沒有碰那個目錄                           |
| AC-37          | 已實作         | `*.keyboard.test.tsx` 對 `origin/main` 無 diff                                                                                                                                                                                          |
| AC-38          | 已實作         | `DESIGN.md`（上述）                                                                                                                                                                                                                     |
| AC-39          | 已實作         | `MIGRATION.md`（上表）                                                                                                                                                                                                                  |
| AC-40          | 已實作         | `.changeset/interaction-signals.md`；`pnpm changeset status --since=origin/main` 見收尾檢查                                                                                                                                             |
| AC-41          | 已實作         | `pnpm build` 後只有 `llms-full.txt` 變動並提交；`api-surface.test.ts` 通過                                                                                                                                                              |
| AC-42          | 部分實作       | 本機等價指令全過；MR pipeline 與 React 19 矩陣沒有跑（沒有 push）                                                                                                                                                                       |
| AC-43          | 已實作         | `npm pack --dry-run` 不含 `changes/`、測試、fixture（見收尾檢查）                                                                                                                                                                       |
| AC-44、AC-45   | 見 S7          |                                                                                                                                                                                                                                         |
| AC-46          | 已實作（S3）   | S3 以 tarball 跑五條路徑；S7 沒有重跑                                                                                                                                                                                                   |
| AC-47          | 已實作         | S5b                                                                                                                                                                                                                                     |

### 收尾檢查（S6）

| 指令                                                                 | 結果                                                                                                                        |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                                        | 通過                                                                                                                        |
| `pnpm test`                                                          | 通過：104 個檔、1,558 個測試                                                                                                |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：23 個檔、579 個測試（多 2 條）                                                                                        |
| `pnpm build` 後 `git status`                                         | 只有 `llms-full.txt` 變動（來自 `DESIGN.md`），已提交；`llms.txt`、`api-report.txt` 無差異；`api-surface.test.ts` 12 條通過 |
| `pnpm verify:treeshake`                                              | PASS：button-only 10,844、lazy-route 11,552、full 66,526、motion 13,483；門檻未調                                           |
| `pnpm size`                                                          | 通過：965 B、1.29 kB、3.01 kB                                                                                               |
| `pnpm format:check`                                                  | 通過                                                                                                                        |
| `pnpm verify-changesets`                                             | 通過（3 個警告是既有環境項：`.npmrc` 不存在、8 個待處理 changeset、版本與最新 tag 相同）                                    |
| `pnpm changeset status --since=origin/main`                          | 通過：`@arkite-ui/core` minor（changeset 未加入 git 前會報「no changesets were found」）                                    |
| `pnpm smoke:next`                                                    | PASS；之後 `git checkout -- smoke/next/pnpm-lock.yaml`                                                                      |
| `pnpm audit --prod`                                                  | No known vulnerabilities found                                                                                              |
| `pnpm build-storybook`                                               | 通過（兩份改過的 MDX 可編譯）                                                                                               |
| `npm pack --dry-run`                                                 | 405 個檔；不含 `changes/`、測試、fixture                                                                                    |
| `check-changes changes/`                                             | 錯誤 0                                                                                                                      |

### 沒有驗證的事項（S6）

1. Storybook 只確認可編譯，沒有開頁面目視兩份 MDX 的排版。
2. `DESIGN.md` 對瀏覽器版本（style query：Chrome／Edge 111、Firefox 151、Safari 18）的敘述來自 Proposal 附錄 A.5 的 MDN 相容資料，沒有實測。
3. MR pipeline 沒有跑（沒有 push）。

## S7 視覺證據

2026-12-05，候選版是 `acd2de0`（S6 的 commit；`capture.mjs` 對工作樹 `pnpm pack`，產品檔案與該 commit 相同）。於 repository 主工作樹進行。

### 做了什麼

- 把松煙的 `capture.mjs`、`compare.mjs`、`harness/` **複製**到 `04-verify/evidence/` 再改寫；松煙的 `04-verify/evidence/` 沒有任何變動（`git status` 對該目錄為空）。
- **兩組基準加候選版**：npm 上的 `@arkite-ui/core@0.23.1`（`npm pack`）；`origin/main`（`59db6bf`，松煙合入後、互動訊號之前）以 `git worktree add --detach` 取出、`pnpm install --offline --frozen-lockfile`、`pnpm build`、`pnpm pack`（worktree 在 session scratch，不在 repository）；候選版由 `capture.mjs` 對工作樹 `pnpm pack`。
- **六種主題 × light／dark**：default、violet（`themes/violet.css`；0.23.1 沒有這個檔，用它自己的預設＝violet）、neutral／ocean／forest（`applyTheme()`）、`createTheme({ primary: '#2563eb' })`。
- **畫面**：11 張靜態（Sidebar 含收合與 RTL、AdminLayout rail、Navbar、按鈕與 `CopyButton` link、連結在內文與表格、表單與兩個清除鈕、Tabs 與 `SegmentedControl`、`Calendar` 與開著的 `DatePicker`、開著的 `DateRangePicker` 兩個 variant、Tree、DataTable）；狀態畫面 39 張（真鍵盤聚焦 28 張、`Modal` 開啟時的自動聚焦 1 張、真指標 hover 10 張），加上 default 主題的兩張 `forced-colors`。合計 1,812 張截圖。
- **比對屬性** 19 個：松煙的 12 個加上 `outline-style`、`outline-width`、`outline-offset`、`text-decoration-line`、`font-weight`、`opacity` 與 `::before` 的邊線摘要。
- **允許清單** 依 Proposal AC-33（含 revision 2 的 `DateRangePicker` 作用中欄位與 `calendar` trigger、revision 3 的 `CopyButton` link 與 `NavbarLink` 的 span），以候選版元素上的 class 或屬性辨認，規則寫在 `compare.mjs` 檔頭。
- **自我檢查**（候選版）：每張鍵盤聚焦畫面在 1:1 截圖上取外框四邊中點（AC-03 的截圖驗法）；每條標記取中心像素；每張狀態畫面截圖前確認 `:focus-visible`／`:hover` 成立。
- **截圖大小**：原始約 18.7 MB；`shrink-screenshots.py`（Pillow，256 色調色盤、無 dither）壓到 8.6 MB，單檔最大約 16 KB，過 pre-commit 的 large-file 檢查。壓縮有損，只影響人工目視用的檔案；機器判定與像素取樣在壓縮前完成。`computed/*.json.gz`（每檔約 340 KB）一併提交，`compare.mjs` 可不重新截圖就重算。

### 結果

| 項目                                                              | 結果                                                                                                                                                      |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-33 判定（soot 對候選版，五個 preset × light／dark 的靜態畫面） | **PASS**：110／110 張配對、8,860 個元素                                                                                                                   |
| 允許的差異                                                        | 620：marker 90、link 120、copy-link 120、today 210、active-frame 80                                                                                       |
| 不允許的差異                                                      | 0                                                                                                                                                         |
| 無法配對                                                          | 畫面 0 張；元素 60 個，全是候選版 `NavbarLink` 內新增的 `<span>`（每張 `03-navbar` 6 個 × 10）                                                            |
| 品牌主題 `#2563eb`（同一套規則，不計入判定）                      | 124 個差異、0 個不允許                                                                                                                                    |
| 對照組（AC-45）                                                   | 聚焦與 hover 畫面 4,833 個差異；352 張聚焦畫面中 36 張為 0，全是 `Breadcrumb` 連結、`ViewToggle` 選項、`Toast` 關閉鈕（兩邊都是瀏覽器預設的 `auto` 外框） |
| 資訊用：0.23.1 對候選版                                           | 42,660 個差異（含松煙的全部改變），604 張全部配對                                                                                                         |
| 外框四邊中點（AC-03）                                             | 312／312 張聚焦畫面的四邊中點都是 `outline-color`（36 張是瀏覽器預設外框，不在此列）                                                                      |
| 標記中心像素                                                      | 108／108                                                                                                                                                  |
| `forced-colors`（AC-07）                                          | 候選版 `x-forced-button`、`x-forced-input` × light／dark：被聚焦元素 `solid 2px`；松煙基準同一畫面 `none 0px`（Proposal 坑 2 屬實）                       |

### 與 Plan／Design 的偏差（S7）

| #   | 偏差                                                                   | 原因                                                                                                                                                                   |
| --- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 基準多一組 0.23.1（Plan 只寫松煙基準與候選版）                         | 任務要求三欄；0.23.1 對候選版只報差異數，不做判定（顏色等松煙的改變全在裡面）                                                                                          |
| 2   | 「靜止」畫面不比 `outline-color`／`outline-offset`，除非任一邊有畫外框 | S1 決策 1：候選版靜止時就把 `outline-color` 設為 `ring`，但 `outline-style` 是 `none`，畫面上沒有任何東西。AC-33 的屬性清單本來就只有 `outline-style`、`outline-width` |
| 3   | `12-modal` 歸為狀態畫面                                                | `Modal` 開啟時焦點移到關閉鈕且符合 `:focus-visible`，畫面不是靜止的；第一次試跑時它在靜態清單裡，出現外框差異                                                          |
| 4   | `active-frame` 規則同時允許舊的半透明 `box-shadow` 消失                | AC-33 允許的是「`DateRangePicker` 作用中欄位與 `calendar` trigger」這兩個元素本身；它們的舊標示就是 `ring-ring/40` 的 `box-shadow`                                     |
| 5   | 截圖重新壓成 256 色調色盤                                              | 原始 17 MB；松煙的證據是 4.3 MB。壓縮有損，記在 README                                                                                                                 |
| 6   | AC-46 的五條建置路徑沒有在 S7 重跑                                     | S3 已用候選版的 tarball 跑過；本切片的 harness 只走 Vite + `@tailwindcss/vite` 一條                                                                                    |
| 7   | `ColorPicker` 已選色票沒有畫面                                         | AC-44 沒有列；允許規則仍涵蓋它                                                                                                                                         |

### 需要人工目視的畫面

`04-verify/evidence/index.html` → 各主題的 `gallery-<theme>.html`，三欄（0.23.1／松煙基準／候選版）。清單見 evidence 的 README「需要人工目視的部分」：focus 外框（每個主題，dark 的 violet 尤其）、錯誤欄位聚焦、Sidebar／rail／Navbar 的標記（含收合、RTL、Navbar 巢狀與圖示文字）、Navbar 連結的 focus 外框只框文字、Tree 選取列與 hover 中的選取列、連結底線與 `CopyButton` link 盒子、今天的外框（含範圍內）、主要按鈕 hover（只有 default light 變亮）、`forced-colors`、品牌主題的外框。

### 沒有驗證的事項（S7）

1. 只有 Chromium 145（Playwright 1.58.2）；Firefox、Safari 沒有跑。
2. 截圖是實作者的第一版；依 Plan S7，正式證據要由獨立驗證者在被驗證的 commit 上重跑。
3. （已補）AC-44 原本缺的三種畫面（`Tabs` pills／underline 聚焦、`DateRangePicker` 浮層內聚焦的日期格、`Radio`／`Switch`／`Select` 聚焦）已在 harness 補上並重跑，三組套件 × 六主題 × light／dark 都產生了。
4. 截圖機器的字型（沒有 Inter 時落到系統字型）；跨機器重跑不適合做像素比對。

### 收尾檢查（S7，最終工作樹）

`pnpm lint`、`pnpm typecheck` 通過；`pnpm test` 1,558；`keyboard-browser` 加 `style-browser` 579；`pnpm build` 後 `llms.txt`、`llms-full.txt`、`api-report.txt` 與 HEAD 一致；`pnpm verify:treeshake` PASS（10,844／11,552／66,526／13,483）；`pnpm size` 965 B／1.29 kB／3.01 kB；`pnpm format:check`、`pnpm verify-changesets` 通過；`pnpm smoke:next` PASS（之後還原 `smoke/next/pnpm-lock.yaml`）；`pnpm audit --prod` 無已知漏洞；`pnpm build-storybook` 通過；`npm pack --dry-run` 405 個檔、不含 `changes/` 與測試；`check-changes changes/` 錯誤 0。暫時的 `origin/main` worktree 已 `git worktree remove`。

### 收斂比對總表（S7 之後，AC-01 到 AC-47）

| AC             | 狀態     | 依據                                                                                                                                                                                            |
| -------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01、AC-02   | 已實作   | 常駐 style spec（S1、S2、S4、S5b）；S7 的聚焦畫面六種主題                                                                                                                                       |
| AC-03          | 已實作   | computed offset 與幾何裁切判斷常駐；截圖取四邊中點由 S7 一次性完成（312／312）                                                                                                                  |
| AC-04          | 已實作   | S1、S2；S6 補原生 `<select>`；`calendar` trigger 例外 S2                                                                                                                                        |
| AC-05          | 已實作   | S1、S2；S7 的 `f-input-error`                                                                                                                                                                   |
| AC-06          | 已實作   | 兩個清除鈕（常駐＋S7）；抽樣的五個瀏覽器預設外框：`Tree` 列、`DataTable` 排序鈕常駐，`Breadcrumb`、`Toast`、`ViewToggle` 由 S7 量到 `auto`、與松煙相同                                          |
| AC-07          | 已實作   | 常駐 `forced-colors` 案例；S7 的兩張截圖與 computed 值                                                                                                                                          |
| AC-08          | 已實作   | 掃描測試，例外 9／2／1                                                                                                                                                                          |
| AC-09、AC-10   | 已實作   | S1、S2                                                                                                                                                                                          |
| AC-11 到 AC-18 | 已實作   | S3                                                                                                                                                                                              |
| AC-19 到 AC-25 | 已實作   | S4、S4b；標記像素 S7 108／108                                                                                                                                                                   |
| AC-26 到 AC-28 | 已實作   | S5                                                                                                                                                                                              |
| AC-29          | 已實作   | S5、S5b                                                                                                                                                                                         |
| AC-30          | 已實作   | S5                                                                                                                                                                                              |
| AC-31、AC-32   | 已實作   | S6 的 `git diff origin/main`                                                                                                                                                                    |
| AC-33          | 已實作   | S7：PASS，0 個不允許的差異                                                                                                                                                                      |
| AC-34、AC-35   | 已實作   | S0 起常駐的基準 spec                                                                                                                                                                            |
| AC-36、AC-37   | 已實作   | S6（AC-36 的附註見 S6 一節）                                                                                                                                                                    |
| AC-38 到 AC-41 | 已實作   | S6                                                                                                                                                                                              |
| AC-42          | 部分實作 | 本機等價指令全過；MR pipeline、React 19 矩陣沒有跑（沒有 push）                                                                                                                                 |
| AC-43          | 已實作   | `npm pack --dry-run`：405 個檔，不含 `changes/` 與測試                                                                                                                                          |
| AC-44          | 已實作   | 六主題 × 兩模式 × 三組套件、1,812 張；AC-44 列的畫面都有（含 S7 補做的 `Tabs` pills／underline 聚焦、`DateRangePicker` 浮層內聚焦的日期格、`Radio`／`Switch`／`Select` 聚焦），無法產生的畫面 0 |
| AC-45          | 已實作   | 報告含對照組（4,833 個差異）                                                                                                                                                                    |
| AC-46          | 已實作   | S3（tarball、五條路徑）；S7 沒有重跑                                                                                                                                                            |
| AC-47          | 已實作   | S5b                                                                                                                                                                                             |

## F-1 修正：錯誤欄位邊線的守門（verify round-01）

2026-12-05，基底 `7eb9f53`，於 repository 主工作樹進行，只動測試，沒有改產品碼。revision 維持 3。

- **根因（已量測，不是推斷）**：錯誤欄位帶 `transition-colors duration-200`，Tab 之後立即讀 `border-top-color` 時，四條 `border-*-color` 轉場都還在 `running`。在整檔跑法下 `currentTime` 是 0，computed 值正好等於起點（靜止時的 destructive），`toEqual` 因此通過；單獨跑 `-t 'error state'` 時第一個案例暖機較慢，轉場已走了約 29 ms（`rgb(208, 40, 39)`），才會失敗。所以不是前面的測試殘留狀態，而是讀值時有沒有剛好過了一個 frame。`::before` 標記沒有 transition（`transition` 不會繼承到偽元素），`current-marker` 的讀值不受影響。
- **修正**：`focus.style.test.tsx` 的「focus frame: error state」與 `focus-composite.style.test.tsx` 的「error state of the date fields」，外框照舊在聚焦後立即讀（`tabTo()` 的規則不變），接著 `await settle(frame)`（`__fixtures__/interaction.ts` 既有的 helper）再讀邊線。`expectErrorFrame` 改為 async，四個呼叫都改成 `await`。
- **突變**（把 `border-destructive focus-visible:border-destructive` 改成 `border-destructive`，每次跑完以 `git checkout --` 還原）：

  | 元件              | 修正前：整檔／keyboard+style 全跑 | 修正後：整檔／全跑 |
  | ----------------- | --------------------------------- | ------------------ |
  | `Input`           | 51 過／579 過（漏）               | 1 失敗／1 失敗     |
  | `Textarea`        | 51 過／579 過（漏）               | 1 失敗／1 失敗     |
  | `Select`          | 51 過／579 過（漏）               | 1 失敗／1 失敗     |
  | `NumberInput`     | 51 過／579 過（漏）               | 1 失敗／1 失敗     |
  | `SheetSelect`     | 51 過／579 過（漏）               | 1 失敗／1 失敗     |
  | `PinInput`        | 51 過／579 過（漏）               | 1 失敗／1 失敗     |
  | `DatePicker`      | 1 失敗／1 失敗（碰巧擋下）        | 1 失敗／1 失敗     |
  | `DateRangePicker` | 2 失敗／2 失敗（碰巧擋下）        | 2 失敗／2 失敗     |

  日期欄位修正前也擋得下，只是因為走到該欄位的 Tab 路徑較長，轉場已經開始；同樣是時序相依，一併改掉。

- **收尾檢查**：`pnpm lint`、`pnpm typecheck` 通過；`pnpm test` 1,558；`keyboard-browser` 加 `style-browser` 579；`pnpm format:check` 只剩 `04-verify/` 底下驗證者未提交的檔案（不在本修正範圍，沒有動）。`interaction-baseline.json` 與生成檔沒有變動。

## O-2/O-3/文件 修正（verify round-01 觀察，閘門 B 核准）

2026-12-05，基底 `4972b0c`，於 repository 主工作樹（`feat/interaction-signals`，本機、未 push）進行。Wilson 在閘門 B 核准於本 change 修正 O-2、O-3，並補 O-1、O-4 的文件；不改 AC、revision 維持 3。

- **Baseline（`4972b0c`）**：`pnpm lint`、`pnpm typecheck` 通過；`pnpm test` 104 檔 1,558；`keyboard-browser` 加 `style-browser` 23 檔 579；`pnpm format:check` 通過。

### 改了什麼

| 項目 | commit    | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O-2  | `d9d9d72` | `utils/focus.ts` 的 `focusRingWithinTight` 由 `has-[:focus-visible]` 改為 `has-[input:focus-visible]`：外框只在包住的文字輸入聚焦時出現，標籤移除鈕聚焦時只剩移除鈕自己的框。另一個使用者 `ColorPicker` 的 hex 欄只包一個 input，行為不變。`__fixtures__/focus-source-scan.ts` 讓 `has-[<選擇器>:focus-visible]` 也算 focus variant（否則這類寫法的 `ring-*` 不會被掃描到），`focus-source.test.ts` 加一個 variant 案例                                                                                                                                                                                        |
| O-3  | `03048ce` | `NavbarLink` 的 `<span>` 加 `px-1 py-0.5` 與等量的 `-mx-1 -my-0.5`：外框（offset 仍是 0，附錄 B 的緊貼幾何不變）離字左右 4px、上下 2px；連結寬度、文字位置、底緣標記不動                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 文件 | `d767231` | O-1：`MIGRATION.md`（需要你處理的情況，第 17 項補註）、`DESIGN.md`（Theming、Hover）、`ThemeSystem.mdx`（Overriding Tokens）、changeset：品牌色要設在 `--primary` 或用 `createTheme()`，只覆寫 `--color-primary` 不支援（預設 light 會把 hover 當墨色提亮），不得已時同時在 `:root` 覆寫 `--color-primary-hover`。O-4：今天的文字明寫為 `text-primary`、`font-medium`（`MIGRATION.md` 第 12 項、changeset、`DESIGN.md` Selected）。O-2、O-3 列入 `MIGRATION.md`（新增第 18 項、第 8 項補述）、changeset、`DESIGN.md` Focus。Proposal 3.3 新增第 18 項並補第 8、17 項。`llms-full.txt` 由 `pnpm build` 重新產生 |

### 實作層決策

1. **O-2 改在共用常數，不在 `TagInput` 局部覆寫。** 常數的註解本來就寫明是「包住裸文字輸入的框」，把觸發條件收窄到 `input` 正好是它的意思；兩個使用者都只包一個 text input。
2. **O-3 用內距加負 margin，不加大 `outline-offset`。** 加大 offset 會變成第三種幾何，附錄 B 的 Navbar 是 offset 0。只加左右內距時，`Orders` 上緣與外框只差 1px（突變實測），所以上下也加 2px。span 是 flex item，上下負 margin 讓它的 margin box 高度不變，`items-center` 的位置不變。
3. **新測試的寫法**：都走真 Tab（`tabTo`），讀值不等轉場（`tabTo` 的規則）。O-2 另外掃描整個 render 出的元素，確認畫外框的只有移除鈕一個。O-3 用 `Range` 量文字盒，比外框內緣（span 邊再加 offset）。

### 新增的常駐測試

- `src/theme/focus.style.test.tsx` › `focus frame: one focused element, one frame` › `TagInput remove button: the button is framed, the box is not`
- `src/theme/current-marker.style.test.tsx` › `Navbar link: the focus frame` › `the frame clears the text by at least 2px on every side`
- `src/theme/focus-source.test.ts` › `flags a ring utility under each focus variant`：加 `has-[input:focus-visible]`

### 突變（每次以 `git show`／`git checkout --` 還原，結束時工作樹乾淨）

| 突變                                                | 結果                                                             |
| --------------------------------------------------- | ---------------------------------------------------------------- |
| `focus.ts` 還原為 `has-[:focus-visible]`            | `TagInput remove button…` 失敗（1 failed／52）                   |
| `focus-source-scan.ts` 還原（不認 `has-[input:…]`） | `flags a ring utility under each focus variant` 失敗             |
| `Navbar.tsx` 還原為無內距的 span                    | `the frame clears the text…` 失敗：`Orders left: expected 0 ≥ 2` |
| span 只加左右內距（`-mx-1 px-1`）                   | 同一測試失敗：`Orders top: expected 1 ≥ 2`                       |

### AC-33 與 S7 證據

- `04-verify/evidence/compare.mjs` 比的 19 個屬性不含 padding、margin、寬高，且 NavbarLink 的 span 依 `group-focus-visible/focus:outline-2` 這個 class 先被剔除（span 仍帶這個 class），所以 O-3 不會在 AC-33 比對中產生差異；O-2 只影響聚焦狀態，靜態畫面沒有差異。允許清單不需要改。沒有重跑 `capture.mjs`（需要重新打包三個 tarball），`interaction-baseline.json` 沒有動，`interaction-baseline.style.test.tsx` 照常通過。
- **截圖已過時**：`evidence/screenshots/candidate/*/*/f-navbar-active.png`（六主題 × 兩模式）與 `evidence-r01` 的同名畫面是修正前的樣子，閘門 B 目視前要以新候選版重拍。S7 的畫面清單沒有 `TagInput` 移除鈕聚焦；O-2 的雙框是驗證者 `acceptance/focus.mjs` 的 Tab 掃描量到的，要以該腳本在新候選版重跑，或另拍一張。

### 收尾檢查（`d767231`）

| 指令                                                        | 結果                                                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `pnpm lint`、`pnpm typecheck`                               | 通過                                                                                 |
| `pnpm test`                                                 | 104 檔、1,558                                                                        |
| `vitest --project keyboard-browser --project style-browser` | 23 檔、581（新增 2）                                                                 |
| `pnpm format:check`                                         | 通過                                                                                 |
| `pnpm build`                                                | 通過；之後工作樹乾淨（`llms-full.txt` 已隨文件 commit）                              |
| `pnpm size`                                                 | 965 B／1.29 kB／3.01 kB，未變                                                        |
| `scripts/verify-tree-shaking.mjs`                           | PASS：10,844／11,552／66,551／13,483（full 比 round-01 的 66,526 多 25 B，門檻未動） |
| `pnpm verify-changesets`                                    | 通過，3 個既有警告（版本與 tag 相同等，發版前處理）                                  |

### 收斂比對（本次負責的項目）

| 項目           | 狀態   | 說明                                                                                                                    |
| -------------- | ------ | ----------------------------------------------------------------------------------------------------------------------- |
| O-2 單一外框   | 已實作 | 移除鈕聚焦：只有移除鈕的 2px `ring` 框；文字輸入聚焦：欄位框照舊（既有案例 `TagInput (frame on the box)` 與新測試後半） |
| O-3 外框不貼字 | 已實作 | 四邊 ≥ 2px；`text where it was`、`a text-only link measures as before`、視窗內、底緣標記等既有測試全過                  |
| O-1 文件       | 已實作 | `MIGRATION.md`、`DESIGN.md`、`ThemeSystem.mdx`、changeset；`llms-full.txt` 重新產生                                     |
| O-4 文件       | 已實作 | 同上四處的今天描述；Proposal 3.3 第 8 項                                                                                |
| Proposal 3.3   | 已實作 | 第 18 項（O-2）、第 17 項（O-3）、第 8 項（O-4）；段首註明來源與閘門 B 核准                                             |

## F-2 修正（revision 4）

2026-12-05，基底 `08b7710`，於 repository 主工作樹（`feat/interaction-signals`，本機、未 push）進行。來源：Verify round-02 的 F-2，Wilson 核准的修正方式（機制不改、延至 [#18](https://github.com/foson-co/arkite-ui/issues/18)；改文件、修訂 AC-16、補常駐測試）。`src/styles/index.css` 沒有改動。

- **Baseline**：`src` 自 `ff703aa` 起沒有 diff，沿用 round-02 在 `ff703aa` 的全閘門結果（lint、typecheck 通過；`pnpm test` 104 檔 1,558；keyboard＋style 23 檔 581；format:check、build 通過；check-changes 錯誤 0）。開工前另跑 `check-changes`：錯誤 0。

### 第一步：補救寫法先實測（改文件之前）

腳本 `04-verify/acceptance/f2-remedy.mjs`，結果 `results/f2-remedy.txt`。Consumer 由 round-02 以 `ff703aa` 打包的 tarball 建置（`makeApp()`），另建兩個 CSS 入口：`app.css`（只 `@import` 套件）與 `app-theme.css`（再加 Tailwind `@theme { --color-primary: #2563eb; }`），各以不壓縮、esbuild、lightningcss 建置。Chromium 145，預設主題 light，真指標 hover 主要按鈕；「判定」是與同頁 `color-mix(in oklab, #2563eb 88%, black|white)` 參考元素比對（容差 1）。

| 情境（`:root` 不分層，套件樣式之後）                              | hover          | 白字對比 | 判定        |
| ----------------------------------------------------------------- | -------------- | -------- | ----------- |
| 只設 `--color-primary: #2563eb`（重現 F-2）                       | `[64,120,240]` | 3.83     | 提亮        |
| `--color-primary` 加 `--primary: 221 83% 53%`（同色 HSL）         | `[29,82,198]`  | 6.44     | 加深        |
| `--color-primary` 加 `--primary: 0 0% 0%`（任意非松煙值）         | `[29,82,198]`  | 6.44     | 加深        |
| `--color-primary` 加 `--primary: 24 10% 14%`（接近松煙）          | `[29,82,198]`  | 6.44     | 加深        |
| `--color-primary` 加 `--primary` 同色 HSL，再加 hover＝預設加深式 | `[29,82,198]`  | 6.44     | 加深        |
| `--color-primary` 加 hover＝預設加深式（已知限制）                | `[64,120,240]` | 3.83     | 提亮        |
| `--color-primary` 加 hover＝`… 85%, black)`                       | `[28,78,189]`  | 6.88     | consumer 值 |
| Tailwind `@theme { --color-primary: #2563eb }`，不設 `--primary`  | `[64,120,240]` | 3.83     | 提亮        |
| 同上，加 `:root { --primary: 221 83% 53% }`                       | `[29,82,198]`  | 6.44     | 加深        |
| 同上，加 `:root { --primary: 0 0% 0% }`                           | `[29,82,198]`  | 6.44     | 加深        |

三種壓縮的結果逐值相同（30 列）。加深值 `[29,82,198]`／6.44 與 round-02 的松煙基準相同。補救可行，才改文件。

### 改了什麼

| 項目            | commit            | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 文件            | `64cbe57`         | `DESIGN.md`（Theming 段、Interaction signals 的條件句與「Overriding the hover」）、`MIGRATION.md`（覆寫 hover 一條加「限制」、品牌色一條改補救）、`src/stories/docs/ThemeSystem.mdx`（Overriding Tokens、Primary hover）、`.changeset/interaction-signals.md`（Worth knowing 兩條）：補救改為「一定要直接設 `--color-primary` 時，同時把 `--primary` 設成同一個顏色的 HSL 三個值」，不再建議覆寫 `--color-primary-hover`；寫明與預設加深式同值的覆寫無法與預設值區分、預設主題 light 下不被偵測，請寫其他值，連到 #18。`llms-full.txt` 由 `pnpm build` 重新產生 |
| 規格 revision 4 | `64cbe57`         | README `revision: 4` 與修訂紀錄、階段表；Proposal：AC-16（EARS，排除與預設加深式同色的值，標 revision 4）、D8 理由補已知限制、3.2 段首「revision 4 改動的列」、第 6 節 hover 風險表加一列、修訂紀錄與文末摘要；Design revision 4（I-12、3.2 條件二、第 5 節第 7 點、第 6 節）；Plan revision 4（只更新依據）；本檔 `based_on_*` 改為 4                                                                                                                                                                                                                          |
| 常駐測試        | 本節所在的 commit | `src/theme/primary-hover.style.test.tsx` 新增 6 個案例（見下）；`04-verify/acceptance/f2-remedy.mjs` 與結果                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

### 實作層決策

1. **補救測試用 `:root` 規則代表 Tailwind `@theme`。** `style-browser` 不在執行期編譯 Tailwind；consumer 的 `@theme { --color-primary }` 產出的就是 `:root`（`@layer theme`）上的宣告，tarball 實測（上表後三列）確認兩者行為一致。
2. **已知限制的測試斷言「現況」（`expectLightened`）。** #18 若修好機制，這兩個案例會轉紅，屆時應刻意改成 `expectBaseline` 並把名稱的 `known limitation (#18)` 拿掉。
3. **85% 覆寫的期望值在同頁解析。** 以 `<body>` 下的元素套同一個 `color-mix(…85%…)` 取得 computed 值，並斷言它不等於加深或提亮的參考，避免期望值碰巧等於其中之一。
4. **測試名稱用 `$name` 物件形式。** `it.each` 的陣列形式加 `%%` 會讓 vitest 的名稱格式化錯位（第一次跑時看到），改用物件。

### 新增的常駐測試

`src/theme/primary-hover.style.test.tsx`：

- `a consumer override of --color-primary-hover on :root wins (AC-16)` › `a value other than the default darkening (85 percent) wins 'in the default light theme'`、`… 'with a brand color on --color-primary'`
- 同一 describe › `known limitation (#18): an override equal to the default darkening is not detected and stays lightened 'in the default light theme'`、`… 'with a brand color on --color-primary'`
- `a brand color on --color-primary with --primary set too keeps the darkening` › `#2563eb with --primary set to 'its HSL channels'`、`… 'any non-default value'`（hover 等於加深參考、靜止色 `[37,99,235]`、白字 ≥ 4.5）

### 突變（每次以 `git checkout -- src/styles/index.css` 還原，結束時 `git status -- src/styles` 為空）

| 突變                                          | 結果（`primary-hover.style.test.tsx`，62 個案例）                                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 拿掉第一個條件 `style(--primary: 24 10% 13%)` | 50 失敗；含新的兩個 `#2563eb with --primary set to …`                                                                                |
| 拿掉第二個條件（探針）                        | 3 失敗：既有 `in the default light theme`（`rgb(1, 2, 3)`）與新的兩個 `a value other than the default darkening (85 percent) wins …` |

已知限制的兩個案例在兩種突變下都通過（本來就是提亮），符合預期。

### 收尾檢查（本節所在的 commit 之前的工作樹）

| 指令                                                        | 結果                                                |
| ----------------------------------------------------------- | --------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                               | 通過                                                |
| `pnpm test`                                                 | 104 檔、1,558                                       |
| `vitest --project keyboard-browser --project style-browser` | 23 檔、587（新增 6）                                |
| `pnpm format:check`                                         | 通過                                                |
| `pnpm build`                                                | 通過；`llms-full.txt` 隨文件 commit，之後工作樹乾淨 |
| `pnpm verify-changesets`                                    | 通過，3 個既有警告                                  |
| `check-changes changes/`                                    | 錯誤 0                                              |

`interaction-baseline.json`、`api-report.txt`、`llms.txt` 沒有變動。

### 收斂比對（本次負責的項目）

| 項目                          | 狀態   | 說明                                                                         |
| ----------------------------- | ------ | ---------------------------------------------------------------------------- |
| 第一步實測                    | 已完成 | 上表；`:root` 與 Tailwind `@theme` 兩種寫法、三種壓縮都成立                  |
| 四處文件改寫補救、寫明限制    | 已實作 | `64cbe57`；只連 `https://github.com/foson-co/arkite-ui/issues/18`            |
| 規格 revision 4               | 已實作 | AC-16、D8、風險表、修訂紀錄；Design／Plan／Build 的 revision 與 `based_on_*` |
| 常駐測試 (a) 補救             | 已實作 | 兩個案例；拿掉第一個條件時失敗                                               |
| 常駐測試 (b) 已知限制         | 已實作 | 兩個案例，名稱帶 `known limitation (#18)`                                    |
| 常駐測試 (c) 不同值的覆寫勝出 | 已實作 | 兩個案例；拿掉第二個條件時失敗                                               |
| AC-16（revision 4）           | 已實作 | 機制未變；新文字排除的情況由 (b) 鎖住現況                                    |

## F-4 修正（revision 5 補記）

2026-12-06，基底 `add89a7`，於 repository 主工作樹（`feat/interaction-signals`，本機、未 push）進行。來源：Verify round-04 的 F-4（品牌色寫在 `<body>` 子元素的 `--color-primary` 上，預設 light 的 hover 把品牌色提亮，白字 3.83:1）。Wilson 核准方案 (a)：只改文件、規格並加常駐測試，**機制不變**，`src/styles/index.css` 沒有改動。

Commit：`b0d3fd7`（常駐測試）、`d6c1e62`（文件、規格補記、`llms-full.txt`），以及本節所在的 commit（建置紀錄、README 的 `status: implementing`）。

### Baseline（`add89a7`，動手前）

`pnpm lint`、`pnpm typecheck` 通過；`style-browser` 的 `primary-hover.style.test.tsx` 72 個測試通過。

### 改了什麼

- `MIGRATION.md` 第 17 列與「品牌色」一項、`DESIGN.md` Hover 一段與 Theming 一段、`ThemeSystem.mdx` 品牌色一段與 Primary hover 一項、changeset 的 Primary hover 一項與 "Worth knowing" 第一點：
  - 品牌色要設在 `:root`／`html` 層級；直接設 `--color-primary` 時列出支援的寫法（`@theme`、`:root`／`html` 規則、`@layer base` 的 `:root`、樣式表之前），取代原本的「例如」。
  - 寫明把 `--color-primary` 設在 `<body>` 裡的元素（`#root`、某個區塊）上不支援：填色會變、hover 不重新計算；預設 light 下會被提亮（`#root` 上是品牌色本身提亮，`#2563eb` 白字 3.83:1）；之前的版本在這裡是預設墨色的加深 hover。
  - 瀏覽器清單「Chrome／Edge 111、Firefox 151、Safari 18」改為「已在 Chromium 與 WebKit 實測」，「較舊的瀏覽器」改為「不支援這種 style query 的瀏覽器」。
- 規格（revision 不升，修訂紀錄加「5（補記 F-4）」列，Proposal 文末加補記段）：
  - Design：I-12、第 5 節第 7 點、第 6 節品牌色一列限定 `:root`／`html` 層級；第 6 節新增「品牌色設在 `<body>` 以下元素」一列（不支援、已知限制）；瀏覽器一列註明實測範圍。
  - Proposal：AC-11、AC-12 各加一段標明為 **「AC 文字變更：範圍註記」** 的文字，把 `<body>` 以下元素上的 `--color-primary` 排除在外；第 6 節瀏覽器一列與品牌色一列補記，hover 風險表新增一列。
- `llms-full.txt` 由 `pnpm build` 重新產生。

### 實作層決策

1. **位置寫 `:root`／`html`，不含 `<body>`。** orchestrator 的指示是 `:root`／`html`／`body`。但 `body { --color-primary: 品牌 }` 的 hover 是 `:root` 算好的墨色加深（round-04 O-16，與松煙基準相同），不是品牌色的 hover；`--primary` 寫在 `<body>` 時填色也仍是墨色（松煙 O-1）。所以文件把支援範圍寫成 `:root`／`html`，`<body>` 另寫一句「hover 仍是預設墨色的加深，與之前相同」（MIGRATION、DESIGN）。
2. **AC-11／AC-12 加範圍註記。** AC-12 的 WHEN 只看 `<body>`，字面上會涵蓋 `#root` 品牌色的情況並要求 `[59,55,52]`，與要鎖住的現行行為矛盾。為了不讓規格與常駐測試互相矛盾，兩條都加了明確標示的範圍註記。這是把一個從未支援的位置排除在外，不是放寬已支援的情況；仍請 orchestrator 確認。
3. **瀏覽器清單在規格裡保留版本號。** Proposal 的風險表與 Design 第 6 節保留 MDN 的版本號（那是資料來源），加註「只有 Chromium 145 與 Playwright WebKit 26 實測」；對外文件不再列版本號。
4. **測試的寫法。** `read()` 加一個可選的 `container`，把元件渲染進一個 `id="root"` 的 `<body>` 子元素；其餘案例不受影響。

### 新增的常駐測試

`src/theme/primary-hover.style.test.tsx`：`known limitation (F-4): a brand color on a child of <body> is not recalculated` › `#root { --color-primary: #2563eb } in the default light theme: the hover is the brand lightened`。斷言：

- 靜止填色 `[37,99,235]`；hover 與深層的 `bg-primary-hover` 等於 `#root` 上解析的提亮式；hover 與 `[64,120,240]` 每個 channel 相差 ≤ 1；白字對比 < 4.5。
- hover 不等於松煙基準的墨色加深。
- `#root` 以外的 `<body>` 子元素仍是墨色提亮。

日後修正機制時，這個測試應該刻意翻轉。

### 突變（以 `git checkout -- src/styles/index.css` 還原，結束時 `git status -- src` 為空）

| ID  | 突變                                                                          | style（`src/theme/`，434 個） | unit（`src/styles`、`src/theme`） | 判讀                                         |
| --- | ----------------------------------------------------------------------------- | ----------------------------- | --------------------------------- | -------------------------------------------- |
| N6  | 提亮式改用 `color-mix(in oklab, hsl(var(--primary)) 88%, white)`（第 349 行） | 1 失敗（新的 F-4 測試）       | 1 失敗（原始碼測試，與前一輪同）  | round-04 存活（style 0）→ 現在由行為測試擋下 |

### 收尾檢查（本節所在的 commit 之前的工作樹）

| 指令                                                        | 結果                                                      |
| ----------------------------------------------------------- | --------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`                               | 通過                                                      |
| `pnpm test`                                                 | 104 檔、1,559                                             |
| `vitest --project keyboard-browser --project style-browser` | 23 檔、598（新增 1）                                      |
| `pnpm format:check`                                         | 通過                                                      |
| `pnpm build`                                                | 通過；`llms-full.txt` 隨 `d6c1e62` commit，之後工作樹乾淨 |
| `pnpm verify-changesets`                                    | 通過，3 個既有警告、0 失敗                                |
| `check-changes changes/`                                    | 錯誤 0                                                    |

`src/styles/index.css`、`interaction-baseline.json`、`api-report.txt`、`llms.txt` 沒有變動。

### 收斂比對（本次負責的項目）

| 項目                                | 狀態   | 說明                                                                          |
| ----------------------------------- | ------ | ----------------------------------------------------------------------------- |
| 文件限定 `:root`／`html` 層級       | 已實作 | 四處文件；`<body>` 本身另寫（決策 1）                                         |
| 文件寫明 `<body>` 以下元素不支援    | 已實作 | 含預設 light 會提亮、之前的版本是墨色加深                                     |
| 修正「例如」的不精確措辭            | 已實作 | MIGRATION 第 220 行附近、DESIGN Theming、`ThemeSystem.mdx` 改為列出支援的寫法 |
| 瀏覽器清單不宣稱未實測的瀏覽器      | 已實作 | 四處文件改為「已在 Chromium 與 WebKit 實測」；規格保留 MDN 版本號並加註       |
| 規格：I-12、第 5 節第 7 點、第 6 節 | 已實作 | Design 補記；revision 維持 5，`check-changes` 錯誤 0                          |
| 規格：Proposal 風險表、AC 註記      | 已實作 | AC-11、AC-12 的範圍註記明確標為「AC 文字變更」（決策 2，請確認）              |
| 常駐測試鎖定現行行為                | 已實作 | 見上                                                                          |
| N6 被擋下                           | 已確認 | style 1 失敗                                                                  |
| 不開 GitHub issue                   | 遵守   | 由 orchestrator 處理                                                          |

## 沒有驗證的事項

1. **舊瀏覽器與部分支援的瀏覽器。** 沒有在 Chrome 118 到 122、Safari 16.4 到 17.x、Firefox 127／128 上執行過這條公式。曾嘗試下載 Chrome for Testing 的 118 到 122 來量，執行這些下載回來的瀏覽器被權限系統擋下，沒有繞過；它們從未被執行，檔案留在 session 的 scratch 目錄，不在 repository 內。發現 4 對這些版本的描述來自 MDN 的相容資料加推論。
2. **Firefox 與 Safari 的現行版本。** 本機的 Playwright 1.58.2 只裝了 Chromium；WebKit 與 Firefox 沒有安裝，沒有另外下載。所有 computed 值都只在 Chromium 145.0.7632.6 量過。
3. **MR pipeline。** 沒有 push。React 19 矩陣（`keyboard:browser:react19` 也會跑 `style-browser`）、`types:mixed-major`、`frontend-compliance` 本機沒有跑。新的 spec 用到真指標與 `emulateMedia`，在 CI 的 Playwright image 上還沒跑過；版本與本機相同（`v1.58.2`）。
4. **`storybook` vitest project** 沒有跑（不在 CI；松煙記錄有 7 個既有 axe 失敗）。
5. **Tailwind 4.3.x 的 `@tailwindcss/vite`。** `style-browser` 與 Vite consumer 路徑用的是本 repo 的 4.2.1；4.3.3 只經過 Next 的 `@tailwindcss/postcss` 路徑。
6. **S1：consumer 建置路徑下的新 class。** `dist` 裡五個常數都是完整的字串（Tailwind 掃得到），但沒有用打包後的 tarball 在 consumer app 裡實際聚焦過；`pnpm smoke:next` 在 S1 沒有跑。S1 的外觀也沒有截圖、沒有人看過，只有 computed 值。

## 需要上游決定的事

S3 要等第 1 到 4 點；S1、S2、S4、S5 不受影響。

1. **門檻的常數（發現 1）。** Design 3.2 的 `* 1000` 是斜坡，建議改成 `* 1000000000`（或至少 `1000000`），其餘不變。屬 Design 修訂。
2. **「逐字相同」的說法（發現 2）。** 改成「8-bit 相同」，或改用發現 2 量過的替代公式以取得真正的逐字相同。屬 Design 修訂（後者是換公式）。
3. **AC-17 的前半（發現 3）。** 改為對 `index.css` 原始碼斷言，或改成「基準公式不在 relative color 的 `@supports` 之內」。屬 Proposal 修訂。
4. **部分支援的瀏覽器（發現 4）。** 需要決定：(a) 是否把整條公式放進 `@supports` 的條件（要改 AC-17 的條件式字串）；(b) 是否要求在 Chrome 119 到 121 與 Safari 16.4 到 17.x 實測之後才放行 S3，以及由誰、用什麼環境量；(c) 文件裡的最低版本改寫為 Chrome 122、Firefox 128、Safari 待確認。屬 Design 與 Proposal 修訂。
5. **README 的 `implementation_commits`。** 本 commit 的 hash 無法寫進自己，README 的這一欄留給 orchestrator 補。

## 下一步

1. Orchestrator 裁決「需要上游決定的事」第 1 到 4 點，修訂 Design 3.2（與 Proposal 的 AC-17 措辭）後再派 S3。
2. S1 已完成：裁決 S1 一節「請 orchestrator 決定」的三點，然後派 S2 與 S4（可並行）。
3. S2、S4 各自從 `focus-source.test.ts` 的 `PENDING` 刪掉自己的陣列；S4 做完時把 `PENDING` 與相關說明一併移除。
4. S2 已完成：裁決 S2 一節「請 orchestrator 決定」的四點。S2 與 S4 合併時，本檔的進度表與 `focus-source.test.ts` 的 `PENDING` 兩邊都有改動（各自的列與陣列）；S5 可在 S2 合併後開始。
5. S4、S5 已完成：裁決 S4 一節「待上游裁決」的三點與 S5 一節「請 orchestrator 決定」的四點（第 1 點影響 AC-29 的判定）。剩下 S3（等 hover 公式的修訂）、S6、S7。
6. （revision 2）S4b 已完成：裁決 S4b 一節「請 orchestrator 決定」的第 1、2 點（影響 Proposal 3.3 第 6 項與 S6 的文件）。剩下 S3（依 revision 2 重做）、S5b（等 Q6、Q7、Q9）、S6、S7。
7. （revision 3）S3 已完成，沒有需要回上游的事。README 的 `implementation_commits` 與 Build 列由 orchestrator 補。S6 的 `DESIGN.md` 不列出探針屬性（Q11）；`MIGRATION.md` 要寫 Design 第 5 節第 7 點（在 `<body>` 覆寫 hover 會被蓋掉）。剩下 S5b、S6、S7。
8. （S6、S7）S6 是 `acd2de0`；S7 的 commit 是本節所在的 commit。change 的 status 已改為 `verifying`。下一步是獨立驗證：寫 AC 的驗收測試、在被驗證的 commit 上重跑 `04-verify/evidence/`、閘門 B 人工目視（清單在 evidence 的 README）。AC-42 需要 MR pipeline（需授權 push）；AC-44 的三處缺口已補（S7）。
9. （F-1）verify round-01 的 F-1 已修（見「F-1 修正」一節，只動測試）。下一步是驗證者以 round-01 的 M17 突變複驗，進 round-02。
10. （O-2/O-3/文件）已修（`d9d9d72`、`03048ce`、`d767231`）。round-02 要加驗 O-2、O-3，並以新候選版重拍 `f-navbar-active`、重跑 `acceptance/focus.mjs`（`TagInput` 移除鈕）供閘門 B 目視；README 的 `implementation_commits` 由 orchestrator 補。
11. （F-2，revision 4）文件、規格 revision 4、常駐測試已完成（`64cbe57` 與「F-2 修正（revision 4）」一節所在的 commit）。下一步是 round-03 驗證 F-2；README 的 `implementation_commits` 由 orchestrator 補。
12. （F-3／#18，revision 5）機制、常駐測試、文件、規格 revision 5 已完成（`08768e7`、`8ee0f6a` 與「revision 5（F-3／#18）」一節所在的 commit）。下一步是 round-04 驗證，重跑清單見該節「交給驗證者」；README 的 `implementation_commits` 由 orchestrator 補。
13. （F-4，revision 5 補記）文件、規格補記與常駐測試已完成（`b0d3fd7`、`d6c1e62` 與「F-4 修正」一節所在的 commit），機制不變。下一步是 round-05 驗證：文件、規格與新測試，加上 `r04-hover.mjs` 的 `css:*` 列；AC-11／AC-12 範圍註記待 orchestrator 確認；README 的 `implementation_commits` 與 status 由 orchestrator 推進。
