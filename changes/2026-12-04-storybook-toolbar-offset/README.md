# Storybook 工具列被站台頁首蓋住

```yaml
title: Storybook 工具列被站台頁首蓋住（#root 是 static，top 無效）
status: built
revision: 1
lifecycle: fast
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#6']
implementation_commits: []
```

狀態：實作完成，等待獨立驗證。分支 `fix/datatable-menu-avatar-dot`（自 `main` `8de6c96` 開出），未 push。`implementation_commits` 待整合時填入（commit 主旨 `fix(storybook): keep the manager below the site header`）。

Fast path 理由：明確的小型 bug，只改 `.storybook/manager-head.html` 的 CSS，不影響發佈的套件。

## 階段文件

| 階段    | 文件                       | 狀態                     | 備註                                                   |
| ------- | -------------------------- | ------------------------ | ------------------------------------------------------ |
| Plan    | `02-plan.md`               | revision 1               | 問題、範圍、AC-01 到 AC-05、單一切片                   |
| Build   | `03-build.md`              | 完成，待驗證             | baseline、實作決策、量測數字、收斂比對、未驗證項       |
| 證據    | `verify-header-offset.mjs` | 一次性腳本               | 對 `pnpm build-storybook` 的產物以 Chromium 量測       |
| Verify  | 尚未建立                   | 待獨立驗證者             | 實作者的量測不取代獨立驗證                             |
| Release | 不發版                     | 合併到 `main` 後自動部署 | 空 changeset `storybook-toolbar-offset.md`；線上未驗證 |
