# DataTable 欄位選單背景透明

```yaml
title: DataTable 欄位選單背景透明（引用了主題沒有的 popover 色）
status: built
revision: 1
lifecycle: fast
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#5']
implementation_commits: []
```

狀態：實作完成，等待獨立驗證。分支 `fix/datatable-menu-avatar-dot`（自 `main` `8de6c96` 開出），未 push。`implementation_commits` 待整合時填入：實作與本目錄在同一個 commit，無法自我引用（commit 主旨 `fix(data-table): give the column menus an opaque surface`）。

Fast path 理由：明確的小型 bug，只換兩處 class，不新增 token、不改公開 API 與契約。

## 階段文件

| 階段    | 文件          | 狀態           | 備註                                   |
| ------- | ------------- | -------------- | -------------------------------------- |
| Plan    | `02-plan.md`  | revision 1     | 問題、範圍、AC-01 到 AC-04、單一切片   |
| Build   | `03-build.md` | 完成，待驗證   | baseline、實作決策、收斂比對、未驗證項 |
| Verify  | 尚未建立      | 待獨立驗證者   | 實作者的回歸測試不取代獨立驗證         |
| Release | 不單獨發版    | 隨下一次 patch | changeset `datatable-menu-surface.md`  |
