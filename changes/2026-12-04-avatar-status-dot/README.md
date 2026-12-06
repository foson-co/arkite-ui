# Avatar 裁掉自己的 StatusDot

```yaml
title: Avatar 裁掉自己的 StatusDot（根元素 overflow-hidden 加圓形）
status: deployed
revision: 1
lifecycle: fast
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#7']
implementation_commits: [23a4034, 7ffb4a7]
```

狀態：**已出貨**：隨 `@arkite-ui/core` 0.24.0 發佈（2026-12-06，tag `v0.24.0`）；MR !23 合併。獨立驗證 round-01 SHIP（合併前）、round-02 SHIP（補驗已出貨的 `14739b2`，293 項 spec、5 個突變全紅）。GitHub #7 已由 commit 自動關閉並補留言註明 0.24.0。README 先前停在 `built` 是紀錄未同步，驗證本身在合併前已完成（2026-12-06 補記）。

Fast path 理由：明確的小型 bug，只調整 `Avatar` 內部的 DOM 結構，不改 props、尺寸與公開 API。

## 階段文件

| 階段    | 文件          | 狀態       | 備註                                                          |
| ------- | ------------- | ---------- | ------------------------------------------------------------- |
| Plan    | `02-plan.md`  | revision 1 | 問題、範圍、AC-01 到 AC-05、單一切片                          |
| Build   | `03-build.md` | 完成       | baseline、實作決策、收斂比對、未驗證項                        |
| Verify  | `04-verify/`  | SHIP       | 獨立驗證 round-01 SHIP，見各 round 檔                         |
| Release | 0.24.0        | 已出貨     | 隨 `@arkite-ui/core` 0.24.0 發佈（2026-12-06，tag `v0.24.0`） |
