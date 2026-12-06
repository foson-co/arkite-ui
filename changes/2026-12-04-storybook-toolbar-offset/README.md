# Storybook 工具列被站台頁首蓋住

```yaml
title: Storybook 工具列被站台頁首蓋住（#root 是 static，top 無效）
status: deployed
revision: 1
lifecycle: fast
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#6']
implementation_commits: [c871b9a]
```

狀態：**已出貨**：`ui.foson.co` Storybook 隨 0.24.0 的 GitHub 鏡像推送部署（2026-12-06）；MR !23 合併。獨立驗證 round-01 SHIP（合併前）、round-02 SHIP（補驗 `14739b2` 的 `build-storybook` 產物，8 個情境全過、2 個突變全紅；線上站與非 Chromium 未驗證）。GitHub #6 已由 commit 自動關閉並補留言註明 0.24.0。README 先前停在 `built` 是紀錄未同步，驗證本身在合併前已完成（2026-12-06 補記）。

Fast path 理由：明確的小型 bug，只改 `.storybook/manager-head.html` 的 CSS，不影響發佈的套件。

## 階段文件

| 階段    | 文件                       | 狀態       | 備註                                                                   |
| ------- | -------------------------- | ---------- | ---------------------------------------------------------------------- |
| Plan    | `02-plan.md`               | revision 1 | 問題、範圍、AC-01 到 AC-05、單一切片                                   |
| Build   | `03-build.md`              | 完成       | baseline、實作決策、量測數字、收斂比對、未驗證項                       |
| 證據    | `verify-header-offset.mjs` | 一次性腳本 | 對 `pnpm build-storybook` 的產物以 Chromium 量測                       |
| Verify  | `04-verify/`               | SHIP       | 獨立驗證 round-01 SHIP，見各 round 檔                                  |
| Release | 0.24.0                     | 已出貨     | `ui.foson.co` Storybook 隨 0.24.0 的 GitHub 鏡像推送部署（2026-12-06） |
