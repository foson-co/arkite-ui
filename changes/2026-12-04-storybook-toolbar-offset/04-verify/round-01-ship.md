# 04 Verify round 01：Storybook 工具列被站台頁首蓋住

verdict: SHIP

based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build。
- 日期：2026-12-04
- 沒有修改產品程式碼、既有測試或任何 AC。突變只做在 `storybook-static` 的複本上（工作樹外），沒有動 `.storybook/manager-head.html`。
- 驗收腳本在 `04-verify/acceptance/`，量測結果與截圖在 `04-verify/evidence/`。

## 被驗證的版本

| 項目     | 值                                                                                     |
| -------- | -------------------------------------------------------------------------------------- |
| Commit   | `c871b9a`（分支 `fix/datatable-menu-avatar-dot`，未 push）                             |
| 基底     | `origin/main` `8de6c96`                                                                |
| 受測產物 | 於 `c871b9a` 重新執行 `pnpm build-storybook` 的 `storybook-static`（Storybook 10.2.x） |
| 本機環境 | macOS arm64、Chromium（Playwright headless）                                           |

## 裁決

**SHIP（可進閘門 B）。** 五條 AC 全部通過；實作者列為未驗證的 manager 版面逐一看過，沒有找到可歸因於這次修正的問題。線上站要等合併後部署，不在本輪範圍（見未驗證）。

## 1. 逐條 AC

重跑實作者的腳本：

```bash
pnpm build-storybook                                                        # 成功
node changes/2026-12-04-storybook-toolbar-offset/verify-header-offset.mjs   # All checks passed.（8 個情境）
```

驗證者自己的腳本（下一節）另外跑 29 個版面情境與一段鍵盤焦點順序。

| AC    | 結果 | 證據                                                                                                                                                                                                                                              |
| ----- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | 實作者腳本 8 個情境：工具列按鈕 top 62、頁首 bottom 56、沒有按鈕中心點命中頁首。驗證者腳本：有工具列的每個情境，工具列都在 y=56 到 96；「nothing under the header」在全部情境成立                                                                 |
| AC-02 | PASS | 實作者腳本 8 個情境以真實點擊切到 Violet，選項在頁首下方，按鈕 `aria-label` 更新。驗證者腳本「desktop theme menu open」：選單開啟時沒有任何內容在頁首底下                                                                                         |
| AC-03 | PASS | 全部情境 `#root` 與 manager 版面的 top 為 56；側欄（顯示時）top 56；預覽區 top 96（工具列隱藏時 56）；側欄寬 299、預覽區與面板的左右位置與修正前相同                                                                                              |
| AC-04 | PASS | AC 量測條件內的頁面（canvas 與 docs，1440×900 與 400×800）：`#root`、版面與各區塊 bottom 等於視窗高，文件 `scrollWidth`／`scrollHeight` 不超過視窗；行動版面底部導覽列在 760 到 800。設定頁在 400px 寬有一個與修正無關的既有現象，見觀察 O-1      |
| AC-05 | PASS | 全部情境頁首在 y=0 到 56；`git diff origin/main..HEAD -- .storybook/manager-head.html` 只動 `#root` 規則、新增的 `#root > div` 規則與上方註解，`#arkite-site-header` 的規則與注入頁首的 script 未動；`c871b9a` 不含 `src`、`dist`、`package.json` |

## 2. 實作者未驗證的 manager 版面

```bash
node changes/2026-12-04-storybook-toolbar-offset/04-verify/acceptance/manager-layouts.mjs
# No finding attributable to the fix.
```

每個情境跑同一套檢查：頁首在 0 到 56；`#root` 從 56 到視窗底；manager 版面填滿 `#root`、內容沒有超出它的裁切範圍；頁面本身不捲動；**畫面上每一個看得到的元素**（葉節點與控制項，方框先與所有會裁切的祖先取交集，所以清單裡被捲到外面的列不算）都不在頁首底下、也不超出視窗底。逐情境的數字在 `evidence/manager-layouts.after.jsonl`。

| 版面                        | 怎麼進入                                                                                                  | 結果                                                                                                             |
| --------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 全螢幕                      | 網址 `full=1`；快捷鍵 Alt+F 進入再退出                                                                    | 通過。預覽區 96 到 900；退出後側欄與面板都回來                                                                   |
| 隱藏側欄                    | 網址 `nav=0`；Alt+S                                                                                       | 通過。預覽區從 x=0 起                                                                                            |
| 隱藏 addon 面板             | 網址 `panel=0`；Alt+A                                                                                     | 通過。預覽區到 900                                                                                               |
| 隱藏工具列                  | Alt+T                                                                                                     | 通過。預覽區 top 56，緊貼頁首下緣                                                                                |
| 面板在右側                  | 網址 `panel=right`；Alt+D                                                                                 | 通過。面板 x=1041 到 1440、y=56 到 900                                                                           |
| 側欄、工具列、面板全部隱藏  | Alt+T、Alt+S、Alt+A                                                                                       | 通過。預覽區正好是 0, 56, 1440, 900                                                                              |
| 設定頁（桌面）              | `/settings/about`、`shortcuts`（另載入 `whats-new`、`guide` 兩個路徑，未確認它們在這個 build 是否有內容） | 通過。頁內的捲動區都在 56 到 900 之間，且能捲到底                                                                |
| 設定頁（400×800）           | `/settings/about`、`shortcuts`                                                                            | `about` 通過；`shortcuts` 有既有現象 O-1（修正前相同）                                                           |
| 搜尋結果                    | 點搜尋欄輸入「button」                                                                                    | 通過。搜尋欄與 5 筆結果都在頁首下方                                                                              |
| 工具列 tooltip              | 逐一 hover 12 顆工具列按鈕                                                                                | 通過。11 顆出現 tooltip，位置在 y=34 到 54，疊在頁首下緣之上（見 O-2）；逐一讀像素確認 tooltip 真的畫出來了      |
| 側欄上方控制項的 tooltip    | hover 設定鈕、Tag filters                                                                                 | 通過。tooltip 在 y=104 到 124                                                                                    |
| Theme 選單                  | 點 Theme preset                                                                                           | 通過                                                                                                             |
| 載入後改變視窗大小          | 1440×900 → 1024×600；1440×900 → 400×800                                                                   | 通過。版面跟著新的高度                                                                                           |
| 行動版面：側欄抽屜          | 點底部「Open navigation menu」                                                                            | 通過。抽屜在 y=160 到 800                                                                                        |
| 行動版面：addon 面板        | 點底部「Open addon panel」                                                                                | 通過。面板在 y=464 到 800                                                                                        |
| 行動版面：`full=1`、docs 頁 | 網址                                                                                                      | 通過                                                                                                             |
| 鍵盤焦點順序                | 載入後連按 Tab 直到進入預覽 iframe                                                                        | 通過。19 個停靠點的順序與修正前完全相同；修正前「Reload story」被頁首蓋住，修正後沒有任何停靠點被蓋住或高於 y=56 |

截圖（9 張）在 `evidence/screenshots/`。

### 與修正前比對

把同一份 build 的 `index.html` 裡這次新增的兩條規則換回 `origin/main` 的 `#root` 規則，得到「修正前」的複本，再跑同一支腳本。用途是分辨哪些現象是修正帶來的：

- 修正前每個情境都至少有 2 項檢查失敗（`#root` 從 0 開始、有元素在頁首底下）。
- 鍵盤焦點的 19 個停靠點名稱與順序，修正前後相同（CSS 定位不改變 DOM 順序）。
- O-1 的設定頁現象修正前就有，數字見 `evidence/manager-layouts.before-fix.narrow-settings.jsonl`。

## 3. 突變

本 change 沒有資安觸發，也沒有 `[property]` 的 AC；仍對 `storybook-static` 的複本做了定向突變，確認兩支腳本都分得出來。

| 突變                                   | 實作者腳本         | 驗證者腳本（`ONLY="desktop default"`）                  |
| -------------------------------------- | ------------------ | ------------------------------------------------------- |
| 拿掉 `#root > div { height: 100% }`    | 失敗（26 項檢查）  | 失敗（版面沒有填滿 `#root`；側欄有按鈕在 y=884 到 912） |
| 拿掉 `position: fixed`                 | 失敗（100 項檢查） | 失敗（`#root` 從 0 開始；側欄與工具列的按鈕在頁首底下） |
| `top: 56px` 改成 `48px`                | 失敗（44 項檢查）  | 失敗（按鈕在 y=48 到 56；焦點停靠點高於 56）            |
| 兩條規則都換回 `origin/main`（修正前） | 失敗（68 項檢查）  | 失敗（每個情境）                                        |

## 4. `.secrets.baseline`

`git diff origin/main..HEAD -- .secrets.baseline` 只有兩處：`.storybook/manager-head.html` 那一筆的 `line_number`（76 → 173）與 `generated_at` 時間戳。沒有新增或刪除條目，`hashed_secret` 未變。

確認 173 是對的：`manager-head.html` 第 173 行是 Cloudflare Web Analytics 的 `data-cf-beacon` token，它的 SHA-1 等於 baseline 記的 `494ed97f…`。順帶一提，這個 token 在 `origin/main` 位於第 159 行，所以基底記的 76 本來就過期了，這次是更正。這個 token 是放在公開頁面上的分析識別碼，不是秘密。

## 5. `#root > div { height: 100% }` 的穩健性（建議，沒有改）

量到的結構：`#root` 底下只有一個子元素（`rootChildren: 1`），它的 class 由 emotion 產生，規則是 `width: 100%; height: 100dvh; overflow: hidden`。高度直接取自視窗（`dvh`），所以不論 `#root` 怎麼定位，都得有一條規則把這個高度蓋掉；純靠 `#root` 自己的樣式（flex、grid、`contain`）做不到，因為子元素的 `height` 是明確值。對 Storybook 內部結構的依賴因此避不掉，只能縮小：

1. 選擇器改成 `#root > *` 或 `#root > :first-child`，不綁標籤名。Storybook 若把這層換成別的元素，規則仍然生效。
2. 同一條規則加上 `max-height: 100% !important`，子元素若改用 `min-height`／`100vh` 之類的寫法時多一層保護。
3. 規則失效時的症狀是底部被切 56px，不容易在目視時注意到。`verify-header-offset.mjs` 已經能抓到（上表第一個突變），把它接到 `scripts/pre-deploy-check.sh`（該腳本已經會跑 `build-storybook`）就有常駐的偵測；升級 Storybook 時至少手動跑一次。
4. 在規則旁註明驗證過的 Storybook 版本（10.2.x）。

以上都不影響本輪裁決。

## 6. 觀察（不擋 SHIP）

- **O-1：400px 寬的 `/settings/shortcuts`，底部導覽列被擠出畫面（既有，修正前相同）。** 行動版面是直向 flex，快捷鍵頁的內容區長到內容高度（1369px），版面本身 `overflow: hidden`，所以內容下半與底部導覽列（y=1425 到 1466）都看不到。修正前的數字是內容區 0 到 1369、導覽列 1369 到 1410，同樣在 800px 的視窗之外。這是 Storybook 自己的版面行為，不是這次的 CSS 造成的，也不在 AC 的量測條件內（canvas 與 docs 頁）。
- **O-2：工具列的 tooltip 疊在頁首下緣上。** 工具列在 y=62 到 90，tooltip 出現在按鈕上方的 y=34 到 54，與頁首（0 到 56）重疊。tooltip 的層級是 `z-index: 100000`，高於頁首的 9999，所以畫在頁首上面、看得到（已逐一讀像素確認，截圖 `evidence/screenshots/desktop-toolbar-tooltips.png`）。只是觀感：tooltip 會蓋住頁首下緣的一小段。
- **O-3：行動版面開啟抽屜或 addon 面板時，遮罩蓋住整個視窗，包含站台頁首。** 同樣是因為遮罩的 `z-index` 是 100000。開著抽屜時頁首被壓暗、點不到，關掉後恢復。屬於 modal 的正常行為。
- **O-4**：400px 寬時頁首自己的內容超出視窗（`03-build.md` 已列，範圍外）。

## 7. 共通閘門（於 `c871b9a`）

| 指令                                                                 | 結果                                                                                                 |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                   | 通過                                                                                                 |
| `pnpm test`                                                          | 通過：102 個檔、1494 個測試                                                                          |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：15 個檔、206 個測試                                                                            |
| `pnpm build`                                                         | 通過；之後 `git status --short` 為空（`api-report.txt`、`llms*.txt`、`bundle-isolation.txt` 無差異） |
| `pnpm verify:treeshake`、`pnpm size`                                 | 通過                                                                                                 |
| `pnpm verify-changesets`                                             | 0 失敗、3 個與本 change 無關的警告；空 frontmatter 的 changeset 被接受                               |
| `check-changes changes/`                                             | 錯誤 0                                                                                               |
| `npm pack --dry-run`                                                 | 不含 `changes/`、`.storybook/`（同分支另一個 change 的 F-1 與本 change 無關）                        |

公開門面：changeset 沒有私有連結或秘密值。資安觸發：Plan 標「無」，審查 diff 後同意（只改 manager 的 CSS）。

## 8. 未驗證

- 線上站 `ui.foson.co/storybook`：要等合併到 `main` 後部署，本輪只驗本機 build 的產物。
- `pnpm storybook`（dev server）沒有跑；`manager-head.html` 兩種模式共用，但未實測。
- 只在 Chromium；Firefox、Safari 與真實行動裝置（含網址列收合造成的視窗高度變化）沒有驗。
- 拖曳調整側欄或面板大小沒有驗。
- 鍵盤焦點只走了從載入到進入預覽 iframe 的 19 個停靠點；Storybook 載入後把焦點放在 manager 內，所以這一段不會經過頁首的連結。Shift+Tab 回到頁首連結、以及 iframe 之後的順序沒有走。
- 分支未 push，MR pipeline 與 `.github/workflows/deploy-storybook.yml` 沒有跑。
