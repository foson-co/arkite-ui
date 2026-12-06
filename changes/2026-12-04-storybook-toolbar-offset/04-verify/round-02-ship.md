# 04 Verify round 02：Storybook 工具列被站台頁首蓋住（已出貨程式碼補驗）

verdict: SHIP

based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build，也沒有參與 round 01。
- 日期：2026-12-06
- 範圍：對 `main` `14739b2` 的 `.storybook/manager-head.html` 重新做 Gate B。round 01（`c871b9a`）已是 SHIP；本輪另寫量測腳本，不沿用實作者的 `verify-header-offset.mjs` 和 round 01 的 `manager-layouts.mjs`。
- 沒有修改 `.storybook/`、`src/` 或任何 AC。突變只改 scratch 目錄裡的 build 產物複本，沒有動 repo。

## 被驗證的版本

| 項目     | 值                                                                                                                         |
| -------- | -------------------------------------------------------------------------------------------------------------------------- |
| Commit   | `14739b2`（`main`，`chore: release v0.24.0`）                                                                              |
| 實作     | `c871b9a`（`fix(storybook): keep the manager below the site header`）；`c871b9a..14739b2` 間 `.storybook/` 沒有變動        |
| 產物     | 在本 worktree 跑 `pnpm build-storybook`（成功，輸出到 `storybook-static/`，該目錄被 git 忽略）                             |
| 本機環境 | macOS arm64、Playwright 1.58.2 Chromium、Node；腳本自己起一個只綁 `127.0.0.1` 的靜態伺服器，擋掉其他所有請求（字型、分析） |

## 1. 逐條 AC

腳本：`04-verify/acceptance/r02-manager-offset.mjs`。AC 矩陣是 Plan 規定的 8 個情境（1440×900、400×800 × canvas `primitives-button--primary`、docs `getting-started--docs` × `mode` light/dark）。加上 `--extra` 會多跑 5 個 AC 以外的版面。

```
$ node changes/2026-12-04-storybook-toolbar-offset/04-verify/acceptance/r02-manager-offset.mjs storybook-static --extra \
    > changes/2026-12-04-storybook-toolbar-offset/04-verify/evidence/r02-after.jsonl
# 8 個 AC 情境全部 "ok":true；extra 5 個中 4 個 ok，1 個見觀察 O-1
{"summary":true,"scenarios":13,"failures":1}
```

| AC    | 結果 | 證據（8 個情境都成立，數字取自 `evidence/r02-after.jsonl`）                                                                                                                                                                                                                                                                                                                 |
| ----- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | 工具列（Theme preset 按鈕所在的 `[role=toolbar]`）每一顆可見按鈕的 top ≥ 頁首 bottom 56（最小值 62），中心點的 `elementFromPoint` 都不在頁首內。按鈕數：桌面 canvas 12、桌面 docs 6、窄 canvas 11、窄 docs 5。                                                                                                                                                              |
| AC-02 | PASS | 用 Playwright 真實點擊 Theme preset 按鈕（被別的元素擋住時 Playwright 會拒絕點擊），選「Violet」：選項 top 142（在頁首下方），按鈕 `aria-label` 變成 `Theme preset (design tokens) Violet`，URL 的 globals 變成 `theme:violet`。不得改變（Color mode）：點 Color mode 選另一個模式，選項在頁首下方（top 110／142）；canvas 頁的 preview `<html>` 的 `dark` class 跟著切換。 |
| AC-03 | PASS | `#root` top 56（`position: fixed`）、manager 版面（`#root > div`）top 56、桌面側欄 `.sidebar-container` top 56、預覽區 `#storybook-preview-wrapper` top 96；版面所有直接子區塊的 top 都 ≥ 56。                                                                                                                                                                              |
| AC-04 | PASS | `#root` 與版面的 bottom 等於視窗高（900／800）；版面所有直接子區塊的 bottom ≤ 視窗高（含行動版底部導覽列）；`document.scrollingElement` 的 scroll 尺寸 = 1440×900／400×800，沒有多出捲軸。                                                                                                                                                                                  |
| AC-05 | PASS | 頁首 top 0、bottom 56、`position: fixed`。`git diff 8de6c96 14739b2 -- .storybook/manager-head.html` 只動了 `#root` 規則、新增 `#root > div` 規則與註解，頁首的規則與注入 script 都沒動。`.storybook/` 不在 `package.json` 的 `files` 內，`npm pack --dry-run` 的檔案清單裡沒有 storybook 相關路徑。                                                                        |

## 2. 突變

把 `storybook-static/` 複製到 scratch 目錄，改複本 `index.html` 裡內嵌的 manager-head CSS，再用同一支腳本量。

| #   | 突變                                                                                                                               | 結果                                                                                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | 拿掉修正新增的四條宣告（`position: fixed`、`right: 0`、`left: 0`、`width: auto`）和整條 `#root > div { height: 100% }`，等同修正前 | `evidence/r02-mutant-no-fix.jsonl`：13 個情境全部失敗，共 302 項。`#root` 變回 0–900、`static`；工具列 top 6，中心點命中頁首；Theme 按鈕的真實點擊逾時（AC-02） |
| S2  | 只拿掉 `#root > div { height: 100% }`                                                                                              | `evidence/r02-mutant-no-child-height.jsonl`：8 個 AC 情境全部失敗，共 24 項，都是 AC-04：版面 56–956（桌面）／56–856（窄），子區塊超出視窗底部                  |

兩條規則各自有測試把關；只留 `position: fixed` 不夠。

## 3. 對抗審查（AC 以外的版面）

`--extra` 的 5 個情境：

| 情境                           | 結果                                                                                                                                                           |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 面板在右側 `&panel=right`      | 全部成立                                                                                                                                                       |
| 設定頁 `?path=/settings/about` | 全部成立（`#root`、版面、側欄 top 56，bottom 900）                                                                                                             |
| 載入後視窗縮成 1024×640        | 全部成立（`#root` 56–640，跟著視窗走）                                                                                                                         |
| 窄版載入後縮成 400×600         | 全部成立                                                                                                                                                       |
| 全螢幕 `&full=1`               | 工具列、`#root`、版面都正確；有一個版面子區塊 bottom 901（視窗 900）。修正前的 S1 複本在同一情境同樣是 901，是 Storybook 自己的全螢幕版面，與本修正無關（O-1） |

Color mode 在 docs 頁：選 Dark 後 preview `<html>` 沒有 `dark` class。`acceptance/r02-docs-mode.mjs` 直接以 `globals=mode:dark` 載入，修正後的產物與 S1 複本結果相同（docs `false`、canvas `true`），所以不是本修正造成的（O-2）。腳本因此只在 canvas 頁斷言 mode 有沒有生效。

## 4. 既有測試回歸

這個 change 不動 `src`。於 `14739b2`：unit 1559/1559、keyboard-browser + style-browser 600/600 通過，`pnpm build-storybook` 成功。

## 5. 觀察（不擋 SHIP）

- **O-1**：全螢幕 `&full=1` 時有一個 manager 子區塊比視窗多 1px（901／900），修正前後相同，`scrollHeight` 沒有超出視窗。
- **O-2**：docs 頁的 Color mode 不會讓 preview 進入 dark（Build 已記錄「docs 頁 dark 時內容仍是淺色」），修正前後相同，屬於 preview decorator 的行為，不在本 change 範圍。
- **O-3（沿用 Build）**：400px 寬時，站台頁首自己的導覽連結超出視窗；Plan 明訂不處理。

## 6. 未驗證

- 線上站 `ui.foson.co/storybook`：本輪只量本機 build 的產物，沒有對部署後的站做量測。
- 只跑了 Chromium；沒有跑 WebKit、Firefox 與真實行動裝置。
- `pnpm storybook`（dev server）沒有跑。
