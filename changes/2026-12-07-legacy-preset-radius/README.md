# 已棄用 JS preset 下巢狀 `--radius` 覆寫的行為與 `styles.css` 不同

```yaml
title: 已棄用 JS preset 下巢狀 --radius 覆寫的行為與 styles.css 不同（#8）
status: verified
revision: 1
lifecycle: standard
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#8']
implementation_commits: ['37caa23', '2310b23', '46ee10f', '3afba80']
```

狀態：**閘門 A 已通過**（Wilson，2026-12-07：「都照建議」）。D1 採方案 B（只補文件）：本機 workspace 全部 repo 查無 `@arkite-ui/core/tailwind`、`@config` 或引用 arkite 的 `tailwind.config.*`，preset 已 `@deprecated`。D2–D5 採建議值。方案 A 的 AC-10 到 AC-15 與對應切片標為不採用。

Build（2026-12-07）：Slice B1 完成於分支 `feat/legacy-preset-radius`。紀錄見 `03-build.md`。

Verify（2026-12-07）：round-01 FIX（F-1，`46ee10f` 修正）、round-02 SHIP（驗證 `46ee10f`）。Gate B 建議項 O-4 依使用者同意以 `3afba80` 收進（README 例子），status `verified`，等待合併。

Standard path 理由：diff 本身很小，但要先在兩個方向之間選一個（只改文件，或改公開 export `@arkite-ui/core/tailwind` 實際產出的 CSS），所以不能用一句話描述。選文件方案後實作接近 Fast；選對齊方案就會動到公開 export 的輸出。0.25 的發布紀錄由整批 release 處理，本 change 不另寫 `05-release.md`。

來源：0.24.0 松煙驗證 round-02 的觀察 O-9（`changes/2026-12-04-default-theme-soot/04-verify/round-02-ship.md`），之後開成 issue #8。

## 階段文件

| 階段     | 文件             | 狀態          | 備註                                                                                   |
| -------- | ---------------- | ------------- | -------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 1    | 重現、落差、D1–D5、AC-01–AC-07（文件方案）、AC-10–AC-15（對齊方案）                    |
| Design   | `01-design.md`   | revision 1    | 兩個方案的契約、不變量、測試策略                                                       |
| Plan     | `02-plan.md`     | revision 1    | 方案 B（文件）1 片、方案 A（對齊）2 片；閘門 A 後沒選的那組標不採用                    |
| Build    | `03-build.md`    | 完成          | Slice B1；baseline、實作決策、AC-01–AC-07 收斂比對、未驗證項；F-1 修正與 Gate B 建議項 |
| Verify   | `04-verify/`     | round-02 SHIP | round-01 FIX（F-1）；round-02 SHIP（驗證 `46ee10f`）；O-4 已收進 `3afba80`             |

## 方案取捨結果

| 方案                  | 內容                      | 結果                                              |
| --------------------- | ------------------------- | ------------------------------------------------- |
| B（文件化）           | AC-01–AC-07、Slice B1     | **採用**，已實作                                  |
| A（對齊 preset 輸出） | AC-10–AC-15、Slice A1、A2 | **不採用**（Gate A D1），AC ID 保留不回收，未實作 |
