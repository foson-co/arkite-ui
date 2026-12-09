# 0.27 結構性無障礙修正：`Card` 主要動作、`Tree` APG 鍵盤模型、`TabsTrigger` badge

```yaml
title: 0.27 結構性無障礙修正（Card 巢狀互動改為主要動作連結、Tree 依 WAI-ARIA APG Tree View 改鍵盤與勾選語意、TabsTrigger badge；路由 tabs 評估）
status: complete
revision: 2
lifecycle: full
owner: arkite-ui
depends_on: ['2026-12-09-a11y-naming-click', '2026-12-09-api-extensions']
related_issues: []
implementation_commits:
  [
    b9193c1,
    e14ee6b,
    f739392,
    d239f77,
    db3380d,
    6ea72eb,
    897eb29,
    61144bc,
    721ee55,
    f65a8f5,
    4eb4984,
    f5476a4,
    61f8f6d,
  ]
```

狀態：**閘門 A 已通過（2026-12-09，使用者全部採用建議值）**。規格分支 `spec/0.27-structure`（自 main `e58f2fc`，v0.26.0）。

來源：0.26.0 閘門 A 延後的三項——`2026-12-09-api-extensions` 的 D23（`Card` 結構性解法）與 D24（`Tree` 勾選框結構與 roving tabindex）、`2026-12-09-a11y-naming-click` 的 D10／D12（同兩項的第一批註記）、`2026-12-09-layout-sticky-sidebar` 的 D18（`TabsTrigger` 的 `badge` 與路由 tabs）。

Full path 的理由：本 change 在 shared package `@arkite-ui/core` 新增公開匯出（`CardLink`、`CardLinkProps`）、新增公開 props（`TabsTriggerProps.badge`、`badgeLabel`）、改變 `Tree` 的 Tab 順序、role 與 `aria-*`（勾選框不再是 `role="checkbox"`、`aria-selected="false"` 不再輸出、勾選模式下 Space 改為切換勾選），`api-report.txt` 會有差異（Proposal AC-62 逐項列出）。

**預算前提**：`pnpm verify:treeshake` 的 `full` 在 v0.26.0 是 75,619／77,000 gzip bytes（餘 1,381）。本 change 三項合計估 +1,000 到 +1,070（Proposal 2.5），另有平行 change 在分析預算。Plan 對每個 slice 設預算上限，超出即停下回報，本 change 不調整 `LIMITS.full`（D21）。

**Release**：預計隨 0.27.0（minor）發布；changeset 與 `MIGRATION.md` 小節由 S4 負責（AC-63、AC-64）。是否另寫 `05-release.md` 依 0.27.0 是否整批發版決定，閘門 A 後再定。

## 階段文件

| 階段     | 文件                                 | 狀態          | 備註                                                                                                                                                                                             |
| -------- | ------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Proposal | `00-proposal.md`                     | revision 1    | 現況與落差（含 fleet consumer AST 盤點、Chromium CDP spike、gzip 邊際成本實測）、D1 到 D23、AC-01 到 AC-66（共 52 條，編號依 slice 分段：S1 01–16、S2 20–41、S3 50–56、S4 60–66）、待問 Q1 到 Q9 |
| Design   | `01-design.md`                       | revision 2    | `CardLink` 與 Card 代理點擊契約、`Tree` roving 與按鍵狀態機、勾選與選取語意、`TabsTrigger` 描述契約、不變量 I-1 到 I-10、failure semantics、被否決方案、測試策略與預算方法                       |
| Plan     | `02-plan.md`                         | revision 2    | S1（Card）、S2（Tree）、S3（Tabs badge）可平行 worktree，S4（文件、生成檔、changeset、預算總結）最後；檔案重疊表、每 slice gzip 上限、readiness check                                            |
| Build    | `03-build-s1.md` 到 `03-build-s4.md` | S1 到 S4 完成 | S1（Card）、S2（Tree）、S3（Tabs badge）各自 worktree 後合入 `feat/0.27`；S4 文件、changeset、生成檔、預算總結與整合全套回歸（全綠，`full` 76,439／87,000）。下一步：獨立驗證者撰寫 AC 驗收測試  |

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | 受影響下游                                           |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | —                                                    |
| 2        | 2026-12-09 | Design／Plan revision 2，使用者 2026-12-09 核准三項調整：(1) AC-15 例外——`Card.test.tsx`「has no shadow by default」收窄為略過 `has-[.arkite-card-link…]` class（`b9193c1`），因「既有斷言不改」與 Design 3.1 恆加的 hover 陰影 class 互相矛盾，原意由 style 測試守住；(2) S2 改寫清單補列 `link-selected.style.test.tsx`（Tab 到停點後以真實 `ArrowDown` 移到非選取列，bar／陰影／邊框斷言不變）；(3) Design 8 修正：`getAXName` 的 `properties` 改為 opt-in（`{ properties: true }`），原「擴充回傳不影響既有呼叫端」假設不成立 | Plan revision 2；Build S1、S2 已照此實作，無程式變更 |
