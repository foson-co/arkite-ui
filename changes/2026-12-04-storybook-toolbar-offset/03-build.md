# 03 Build：Storybook 工具列被站台頁首蓋住

based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `fix/datatable-menu-avatar-dot`（自 `origin/main` `8de6c96` 開出），獨立 git worktree
- Commit：本檔所在的 commit（`fix(storybook): keep the manager below the site header`）；未 push

## 開工前 baseline

與本分支另外兩個 change 相同（2026-12-04，於 `8de6c96`）：`pnpm lint`、`pnpm typecheck`、`pnpm test`、`keyboard-browser` 與 `style-browser` 全部通過，沒有既有失敗。

本 change 自己的 baseline 是修正前的靜態產物：`pnpm build-storybook` 成功，`verify-header-offset.mjs` 在 8 個情境全部失敗（數字見下表「修正前」）。

## 實作

`.storybook/manager-head.html` 的 `<style>`：

- `#root`：新增 `position: fixed`、`right: 0`、`left: 0`、`width: auto`，保留原有的 `top: 56px`、`bottom: 0`、`height: auto`（皆 `!important`）。`#root` 成為定位元素後，`top`／`bottom` 才生效。
- 新增 `#root > div { height: 100% !important }`：manager 版面的高度取自視窗而不是 `#root`。
- 更正註解（原註解寫 48px，實際是 56px）。頁首的規則與注入頁首的 script 未動。

### 實作層決策

1. **用 `position: fixed` 加四邊**，不用 `margin-top` 或 `padding-top`。`body` 是 `position: fixed; overflow: hidden`、高度等於視窗，`#root` 高度也是整個視窗；只往下推 56px 會讓底部 56px 被 `body` 裁掉。
2. **`#root > div` 的高度覆寫是必要的**。實測拿掉這條規則時，`#root` 位於 56 到 900，但 manager 版面仍是 900px 高（56 到 956），側欄與 docs 預覽區底部被切掉 56px；行動版面是 56 到 856，底部導覽列超出視窗。選擇器只用 id 與子代關係，沒有用 emotion 的雜湊 class（遵守該檔案開頭的規則）。Storybook 若改變 `#root` 底下的結構，這條規則會失效，症狀是底部被切 56px。
3. **沒有加常駐檢查**。這個檢查需要先 `pnpm build-storybook`（本機約一分鐘）再啟動 Chromium。GitLab CI 沒有任何 job build Storybook；唯一會 build 的是 `.github/workflows/deploy-storybook.yml`，那是公開站的部署流程，加進去等於讓一條依賴 Storybook 內部 DOM（`[role="toolbar"]`、`.sidebar-container`、按鈕的 `aria-label`）的檢查能擋下部署，且需要在該 workflow 另外安裝瀏覽器。`storybook` vitest project 只在 preview iframe 內跑 story，看不到 manager。因此腳本留在本目錄作一次性證據；要常駐的話，比較合適的位置是 `scripts/pre-deploy-check.sh`（它已經會跑 `build-storybook`），屬於另一個決定。

## 量測

`pnpm build-storybook` 後執行 `node changes/2026-12-04-storybook-toolbar-offset/verify-header-offset.mjs`。腳本自己起一個只綁 `127.0.0.1` 的靜態伺服器，擋掉外部請求（字型、分析），每個情境輸出一行 JSON。單位 px；light 與 dark 的數字完全相同，下表不重複列。

| 情境                   | 頁首 bottom | `#root` top–bottom（position） | 工具列按鈕 top | Theme 按鈕 top–bottom | Theme 按鈕中心點命中 | 側欄 top–bottom | 預覽區 top–bottom | 版面 bottom | 文件 scroll 寬×高 |
| ---------------------- | ----------- | ------------------------------ | -------------- | --------------------- | -------------------- | --------------- | ----------------- | ----------- | ----------------- |
| 修正前 1440×900 canvas | 56          | 0–900（static）                | 6              | 6–34                  | 頁首                 | 0–900           | 40–600            | 900         | 1440×900          |
| 修正前 400×800 canvas  | 56          | 0–800（static）                | 6              | 6–34                  | 頁首                 | 無（行動版面）  | 40–759            | 800         | 400×800           |
| 修正後 1440×900 canvas | 56          | 56–900（fixed）                | 62             | 62–90                 | 按鈕本身             | 56–900          | 96–600            | 900         | 1440×900          |
| 修正後 1440×900 docs   | 56          | 56–900（fixed）                | 62             | 62–90                 | 按鈕本身             | 56–900          | 96–900            | 900         | 1440×900          |
| 修正後 400×800 canvas  | 56          | 56–800（fixed）                | 62             | 62–90                 | 按鈕本身             | 無（行動版面）  | 96–759            | 800         | 400×800           |
| 修正後 400×800 docs    | 56          | 56–800（fixed）                | 62             | 62–90                 | 按鈕本身             | 無（行動版面）  | 96–759            | 800         | 400×800           |

修正後 8 個情境（上表 4 列各含 light 與 dark）全部通過，另外：

- 工具列按鈕數：桌面 canvas 12、桌面 docs 6、窄 canvas 11、窄 docs 5；沒有任何一顆的中心點命中頁首。
- 每個情境都以 Playwright 的真實點擊（被其他元素蓋住時會拒絕點擊）點 Theme preset 按鈕、選「Violet」，選項位於頁首下方，按鈕的 `aria-label` 變成 `Theme preset (design tokens) Violet`。
- 行動版面底部的導覽列位於 760 到 800，在視窗內。
- 另外看了 4 張截圖（桌面 canvas light、桌面 docs dark、窄 canvas dark、窄 docs light），版面與修正前相比只有整體下移 56px。

修正前的數字取自兩次執行：一次是修正前的原始 build（腳本的早期版本），一次是把修正後產物 `index.html` 裡新增的兩條規則拿掉後以定稿的腳本重跑（8 個情境共 68 項檢查失敗）。每個情境都有「`#root` starts at 0」「toolbar starts at 6」「Theme button is not what a click would hit」，真實點擊則逾時。

## 收尾檢查

| 指令                                                 | 結果                                     |
| ---------------------------------------------------- | ---------------------------------------- |
| `pnpm lint`、`pnpm format:check`                     | 通過                                     |
| `pnpm verify-changesets`                             | 0 失敗（3 個既有警告，與本 change 無關） |
| `check-changes changes/`                             | 錯誤 0                                   |
| `pnpm build-storybook` 加 `verify-header-offset.mjs` | 8 個情境全部通過                         |

`src` 沒有改動，`typecheck` 與測試沒有重跑。

## 收斂比對

| AC    | 狀態   | 證據                                                                       |
| ----- | ------ | -------------------------------------------------------------------------- |
| AC-01 | 已實作 | 工具列按鈕 top 62（頁首 bottom 56），8 個情境皆無按鈕在頁首底下            |
| AC-02 | 已實作 | 8 個情境皆以真實點擊切到 Violet                                            |
| AC-03 | 已實作 | `#root`、版面、側欄 top 56；預覽區 top 96                                  |
| AC-04 | 已實作 | `#root`、版面與各區塊 bottom 等於視窗高；文件 scroll 尺寸等於視窗          |
| AC-05 | 已實作 | 頁首仍在 0 到 56，其 CSS 規則未動；diff 不含 `src`、`dist`、`package.json` |

## 觀察（範圍外，未處理）

- 400px 寬時，站台頁首自己的內容超出視窗：字標換成兩行，導覽連結被右緣切掉（「GitHub」只看到一半，「Live demo」看不到）。這是頁首樣式的既有問題，修正前後相同；本 change 依指示不動頁首樣式。
- docs 頁在 `mode` 為 dark 時內容仍是淺色。與本修正無關（修正前後相同），是否為預期行為沒有查。

## 未驗證

- 線上站（`ui.foson.co/storybook`）：部署要等合併到 `main`，本 change 只驗了本機 build 的產物。
- 只在 Chromium；Firefox、Safari 與真實行動裝置（含瀏覽器網址列收合造成的視窗高度變化）沒有驗。
- `pnpm storybook`（dev server）沒有另外跑；`manager-head.html` 兩種模式共用，但未實測。
- 全螢幕、隱藏側欄或面板、面板移到右側、拖曳調整區塊大小、設定頁（`?path=/settings/...`）等其他 manager 版面沒有逐一看。
- 工具列以外的浮層（搜尋結果、tooltip、addon 面板的選單）只驗了 Theme 選單一個。
