# DataTable 欄位選單背景透明

```yaml
title: DataTable 欄位選單背景透明（引用了主題沒有的 popover 色）
status: deployed
revision: 1
lifecycle: fast
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#5']
implementation_commits: [3429bc9, 7ffb4a7]
```

狀態：**已出貨**：隨 `@arkite-ui/core` 0.24.0 發佈（2026-12-06，tag `v0.24.0`）；MR !23 合併。獨立驗證 round-01 FIX、round-02 SHIP（合併前；round-02 由 orchestrator 撰寫）、round-03 SHIP（第一次完全獨立驗證已出貨的 `14739b2`，21 項 spec、4 個突變全紅；O-1 色彩掃描漏 5 種寫法，`src` 目前未使用，列為觀察）。GitHub #5 已由 commit 自動關閉並補留言註明 0.24.0。README 先前停在 `built` 是紀錄未同步，驗證本身在合併前已完成（2026-12-06 補記）。

Fast path 理由：明確的小型 bug，只換兩處 class，不新增 token、不改公開 API 與契約。

## 階段文件

| 階段    | 文件          | 狀態       | 備註                                                          |
| ------- | ------------- | ---------- | ------------------------------------------------------------- |
| Plan    | `02-plan.md`  | revision 1 | 問題、範圍、AC-01 到 AC-04、單一切片                          |
| Build   | `03-build.md` | 完成       | baseline、實作決策、收斂比對、未驗證項                        |
| Verify  | `04-verify/`  | SHIP       | 獨立驗證 round-01 FIX、round-02 SHIP，見各 round 檔           |
| Release | 0.24.0        | 已出貨     | 隨 `@arkite-ui/core` 0.24.0 發佈（2026-12-06，tag `v0.24.0`） |
