# 02 Plan：Storybook 工具列被站台頁首蓋住

revision: 1

來源：公開 issue foson-co/arkite-ui#6「Storybook theme toolbar is covered by the site header」。Fast path，本檔同時記錄問題、範圍與 AC。

## 問題與現況證據

`.storybook/manager-head.html` 注入一條固定在視窗頂端的站台頁首（`#arkite-site-header`，`position: fixed`、高 56px、`z-index: 9999`），並以 `#root { top: 56px; bottom: 0; height: auto }`（皆 `!important`）想把 Storybook manager 往下推。目前的 Storybook（`^10.2`）`#root` 是 `position: static`，`top`／`bottom` 對它無效，manager 仍從 y=0 開始。

線上 `ui.foson.co/storybook`（1440×900 Chromium，orchestrator 確認）與本機靜態產物（修正前，本 change 的腳本）結果一致：頁首佔 y=0 到 56，工具列按鈕（Theme preset、Color mode、Grid 等）在 y=6 到 34，整排在頁首底下，點不到。側欄最上方同樣被蓋住。400px 寬的行動版版面相同。

## 範圍

- `.storybook/manager-head.html`：讓 `#root` 成為定位元素並佔滿頁首以下的視窗。
- 以 `pnpm build-storybook` 的產物實測。

不做：不改頁首的樣式與內容（含窄寬度下頁首自身的導覽列超出視窗寬度）；不改 `.storybook/manager.ts` 的主題；不改任何 story 或元件；不動發佈的套件。

## 驗收條件

量測條件：`pnpm build-storybook` 的靜態產物，Chromium，視窗 1440×900（桌面版面）與 400×800（行動版面），各看一個 canvas 頁（`primitives-button--primary`）與一個 docs 頁（`getting-started--docs`），`mode` 為 light 與 dark。

| ID    | 現行行為                                       | 預期行為                                                                                                                                                                     | 不得改變的行為                                                         |
| ----- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| AC-01 | 工具列按鈕 top 為 6，位於頁首（bottom 56）底下 | WHEN 開啟任一頁 THE SYSTEM SHALL 讓工具列每一顆按鈕的 top 大於等於頁首的 bottom，且沒有任何一顆按鈕的中心點命中頁首                                                          | 工具列的按鈕與順序                                                     |
| AC-02 | 在 Theme preset 按鈕的位置點擊，命中頁首       | WHEN 使用者點擊 Theme preset 按鈕並選一個 preset THE SYSTEM SHALL 開啟選單（選項位於頁首下方）並切換 preset，按鈕標示隨之更新                                                | Theme preset 與 Color mode 的既有行為                                  |
| AC-03 | 側欄與預覽區自 y=0 起，最上方被頁首蓋住        | WHEN 開啟任一頁 THE SYSTEM SHALL 讓 `#root`、manager 版面、側欄（桌面）與預覽區的 top 都大於等於頁首的 bottom                                                                | 側欄寬度、預覽區與面板的左右位置                                       |
| AC-04 | —                                              | WHEN 開啟任一頁 THE SYSTEM SHALL 讓 `#root`、manager 版面與版面各區塊的 bottom 等於視窗高度（底部不被切掉），且文件的 `scrollWidth`／`scrollHeight` 不超過視窗（不多出捲軸） | 行動版面底部的導覽列仍在視窗內                                         |
| AC-05 | —                                              | —                                                                                                                                                                            | 頁首位於 y=0 到 56、樣式不變；發佈的套件內容不變（`src`、`dist` 未動） |

## 切片 S1（唯一）

- **檔案與 symbol**：`.storybook/manager-head.html`（`<style>` 內 `#root` 規則與新增的 `#root > div` 規則）；`changes/2026-12-04-storybook-toolbar-offset/verify-header-offset.mjs`（一次性量測腳本）；`.changeset/storybook-toolbar-offset.md`（空 frontmatter）。
- **Migration／生成檔／consumer 影響**：無。`.storybook/` 不在 `package.json` 的 `files` 內，套件 consumer 不受影響。
- **測試**：`verify-header-offset.mjs` 對應 AC-01 到 AC-05 的量測；修正前後各跑一次。
- **完成定義**：AC-01 到 AC-05 在 8 個情境（2 視窗 × 2 頁 × 2 色彩模式）全部成立；修正前同一支腳本失敗。
- **Rollout／rollback**：合併到 `main` 後由 `.github/workflows/deploy-storybook.yml` 部署到公開站；rollback 為 revert 單一 commit 後重新部署。
- **並行**：與本分支另外兩個 change 互不相干。

## Readiness check

- 每條 AC 都對應 S1，S1 的完成定義引用 AC-01 到 AC-05。
- 沒有 Design 文件（Fast path）；無契約、schema、權限或資安觸發點。
- 與 producer 規範無衝突：不動套件原始碼與公開 API。
