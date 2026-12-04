# 獨立驗收測試（驗證者，round 01）

這個目錄是獨立驗證者依 `00-proposal.md` 的 AC 寫的驗收檢查，不是產品測試套件的一部分，也不進 npm 套件（`files` 不含 `changes/`）。期望值的來源刻意避開實作者的 fixture：

- 附錄 A 的值直接從 `00-proposal.md` 解析。
- 「基準」一律是 npm 上的 `@arkite-ui/core@0.23.1` tarball（解開後的 `package/` 目錄），包含它的 `src/styles/index.css`、`dist/theme.js` 與 `cli/`。
- 對比、OKLab hover 混色、CIEDE2000 都在腳本內重新實作（ΔE00 以 Sharma 等人的參考值自我檢查）。

## 內容

| 檔案                            | 涵蓋的 AC                                                                                          | 執行環境                           |
| ------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `static-acceptance.mjs`         | AC-01 到 06、11、17 到 20、21（原始碼層）、22 到 35、37                                            | Node（需先 `pnpm build`）          |
| `verify-default.style.test.tsx` | AC-01（dark 的 `--radius`）、07、08、09、12、13、14、15、16                                        | `style-browser`（Chromium）        |
| `verify-violet.style.test.tsx`  | AC-10、21（cascade），以及 `violet.css` 的 `.dark { --radius }` 與區域性覆寫 `--radius` 的實際行為 | `style-browser`（Chromium）        |
| `run-browser-acceptance.sh`     | 把上面兩個 spec 與基準樣式表複製到 `src/__verify__/`，跑完後刪除                                   | —                                  |
| `ac40-storybook.mjs`            | AC-40；另可用 `--bars <png>…` 量證據截圖裡長條圖區域的像素                                         | Playwright（需先 build Storybook） |

## 重跑

在 repository 根目錄：

```bash
pnpm build
mkdir -p /tmp/arkite-baseline && (cd /tmp/arkite-baseline && npm pack @arkite-ui/core@0.23.1 && tar -xzf arkite-ui-core-0.23.1.tgz)

node changes/2026-12-04-default-theme-soot/04-verify/acceptance/static-acceptance.mjs --baseline /tmp/arkite-baseline/package
changes/2026-12-04-default-theme-soot/04-verify/acceptance/run-browser-acceptance.sh /tmp/arkite-baseline/package

pnpm build-storybook
node changes/2026-12-04-default-theme-soot/04-verify/acceptance/ac40-storybook.mjs
```

`run-browser-acceptance.sh` 會暫時建立 `src/__verify__/`，結束時（含失敗）以 `trap` 刪除；跑完後 `git status` 不應出現該目錄。兩個 `.style.test.tsx` 的 import 路徑是以 `src/__verify__/` 為基準寫的，放在本目錄時無法直接解析，這是刻意的。

round 01 的結果見 `../round-01-fix.md`。
