# 整庫尺寸預算：逐 export 尺寸快照與 full 上限重訂

```yaml
title: 整庫尺寸預算（tree-shaking 閘門新增逐 export 尺寸快照；full 上限依發版量測重訂為 87,000 gzip bytes 並寫明重訂規則）
status: complete
revision: 1
lifecycle: standard
owner: arkite-ui
depends_on: []
related_issues: []
implementation_commits: [39d25d8, d8ba0a9, 61144bc, 61f8f6d]
```

狀態：**閘門 A 已通過（2026-12-09，使用者全部採用建議值：full 87,000、逐 export 容差 max(1,000 B, 10%)）**。規格分支 `spec/bundle-budget`（base：main `e58f2fc`，v0.26.0）。

來源：0.26.0 最終整合驗證的觀察 1（`changes/2026-12-09-a11y-naming-click/04-verify/final-integration-fix.md`）：`pnpm verify:treeshake` 的 `full` 情境為 75,619／77,000（98.2%），下一批（`Card` stretched link、`Tree` roving tabindex、`TabsTrigger` badge）很可能撞到上限。

Standard path 的理由：只改閘門腳本、閘門快照檔與文件中的預算數字，不動 `src/`、不改 `exports`、`files`、公開型別或 runtime 行為（`api-report.txt` 不變）。README 與 `DESIGN.md` 對外寫的「whole library ≤ 77 kB」會改成新數字，屬文件承諾的修訂，以 changeset 告知。

Release：N/A（隨下一個 minor 發佈，不另寫 `05-release.md`）。

## 階段文件

| 階段     | 文件             | 狀態                  | 備註                                                                                               |
| -------- | ---------------- | --------------------- | -------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 1            | 量測（逐 change、逐元件、逐 export）、瘦身清單與估計、方案比較、D1 到 D9、AC-01 到 AC-16、Q1 到 Q4 |
| Design   | `01-design.md`   | revision 1            | `export-sizes` 情境契約、快照格式、容差函數、不變量 I-1 到 I-6、failure semantics、測試策略        |
| Plan     | `02-plan.md`     | revision 1            | S1（逐 export 尺寸快照）、S2（full 上限與文件）、readiness check                                   |
| Build    | `03-build.md`    | S1、S2 完成；整合重產 | 分支 `build/bundle-budget`（base `717a747`）；baseline、驗證紀錄、收斂比對（AC-12 時間待空閒重量） |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
