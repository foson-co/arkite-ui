# 05 Release：0.24.0

本 change 與 ``2026-12-04-default-theme-soot`、`2026-12-04-interaction-signals`` 一起隨 `@arkite-ui/core` **0.24.0**（minor）發佈。三個 change 共用同一次發版；以下發版事實相同，各自的補充在最後一段。

## 版本與 artifact

| 項目          | 內容                                                                                                                                                                                                                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 版本／tag     | `0.24.0`，tag `v0.24.0`，release commit `14739b2`（`pnpm release:cut`，2026-12-06）                                                                                                                                                                                                                    |
| tag pipeline  | GitLab `3160457157`：`build`、`publish:gitlab`、`publish:npmjs` 全數成功；`publish:npmjs` 以 Trusted Publishing 送進 npm 暫存區                                                                                                                                                                        |
| npm 核准      | Wilson 以 org owner 身分在 npmjs.com Staged 頁 2FA 核准（2026-12-06）；本機 CLI 核准因未登入回 401，未採用                                                                                                                                                                                             |
| registry 狀態 | `npm view @arkite-ui/core dist-tags` → `latest: 0.24.0`                                                                                                                                                                                                                                                |
| tarball       | 從 npmjs 下載 `arkite-ui-core-0.24.0.tgz`，shasum 前 12 碼 `2f6a8ff87ce3`，與 registry `dist.shasum` 相符；`dist/components/` 71 個元件目錄、`sideEffects: ["*.css"]`、`./themes/violet.css` export 存在、`src/styles/index.css` 含 `--arkite-primary-probe`、`llms.txt` 標頭 v0.24.0、不含 `changes/` |
| CHANGELOG     | `## 0.24.0` 條目收錄 9 個 changeset（6 個 minor／patch 內容、3 個空 changeset）                                                                                                                                                                                                                        |

## 發佈步驟（`pnpm release:finish`，2026-12-06，6/6 通過）

1. 前置檢查：main 乾淨、`v0.24.0` 在 GitLab、GitHub remote 與 starter checkout 存在
2. npm 暫存版：已由網頁核准，腳本偵測 `0.24.0` 已上線而略過
3. `npm view @arkite-ui/core@0.24.0` 可查到
4. GitHub 鏡像：`foson-co/arkite-ui` 的 main 與 `v0.24.0` 已推送，觸發 Pages 部署
5. starter 金絲雀：`foson-co/arkite-admin-starter` 升到 `^0.24.0`，lint、format、typecheck、test、audit、build 全過後推上 main（`236b0ec`）
6. 網站：`ui.foson.co` 顯示 0.24.0；`starter.foson.co` deploy-demo 成功、回應正常

## Producer release 與 consumer adoption

- Producer：已發佈（npm `latest`、GitHub 鏡像、Storybook／landing）。
- Consumer：`arkite-admin-starter` 已採用 `^0.24.0` 並重新部署。其他 consumer 尚未追蹤。

## Migration、config 與 rollback

- 無資料 migration、seed 或執行期 config。
- Rollback：npm 版本不撤回。發現問題時發 0.24.1 修正；consumer 可暫時釘回 `0.23.1`。

## 本 change 的補充

- **AC-29（Release 驗收）通過**：以 registry 上的 0.24.0 tarball 執行 `node scripts/verify-tree-shaking.mjs --source <tgz>`，結果 `Tree-shaking gate: PASS`，AC-01 到 AC-08、AC-15、AC-16、AC-30、AC-31 全數通過；gzip 尺寸 button-only 10,844／15,000、lazy-route 11,552／16,000、full 66,551／77,000、motion 13,483／16,600。starter 金絲雀全數通過（見上）。
- GitHub issue #4：2026-12-06 已回覆並關閉，附實測數字，請回報者升 0.24.0 後在 Play 重新量測、有問題可 reopen。
