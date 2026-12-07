# Hover 訊號：子樹品牌色、`createTheme()` 的 hover 對比、次要按鈕的 hover、gradient

```yaml
title: Hover 訊號（子樹品牌色的 primary hover、createTheme() hover 對比、secondary／outline／ghost hover、gradient variant）
status: built
revision: 2
lifecycle: full
owner: arkite-ui
depends_on: [2026-12-04-interaction-signals]
related_issues:
  [
    'foson-co/arkite-ui#20',
    'foson-co/arkite-ui#13',
    'foson-co/arkite-ui#9',
    'foson-co/arkite-ui#17',
  ]
implementation_commits: ['9a06c06', '4467c92', 'bc81c48', 'a5b1fca']
```

狀態：**閘門 A 已通過**（Wilson，2026-12-07：「都照建議」）。D1 採 B（#20 逐元素重算，Wilson：「完整修」），S0 超出 D2 效能預算時預先同意退回 A；D2–D11、D14–D16 採建議值；D8、D14 跨 change 契約變更同意（修訂松煙 AC-19 與互動訊號對應 AC）；D12／D13 改為 G3：`gradient` 標棄用、0.25.0 起等同 `primary`、dev 警告一次、1.0 移除，ark-crm（16 檔 22 處）與 ark-harvest（1 處）發版後配合替換，替換屬對外動作另行授權（rev 2）。Q3 consumer 重跑 `theme apply` 的 MR 發版後另行授權。開工順序：本 change 先實作，contrast-focus 於本 change 合入後 rebase。

Full path 理由：改 shared package 的公開視覺契約與公開型別（`ThemeTokens` 新增選用 key、新 token `--color-secondary-hover`、`createTheme()` 輸出改變），影響所有 consumer，並要求已提交 `arkite-theme.css` 的 consumer 重跑 `arkite-ui theme apply`；隨 0.25.0 發版。

分支：`feat/a11y-0.25`（base `main` `1b6b106`，0.24.0 已發佈）。同批還有 `2026-12-07-contrast-focus`（B）、`2026-12-07-a11y-semantics`（C）、`2026-12-07-legacy-preset-radius`（D）。實作順序：本 change 先、B 後；與 B 的衝突點見 `01-design.md` 第 9 節。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                       |
| -------- | ---------------- | ---------- | -------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 2 | 四個 issue 的現況與落差、D1–D16、AC-01–AC-34、附錄 A 量測（含 spike 結果） |
| Design   | `01-design.md`   | revision 2 | 契約、不變量 I-1–I-12、CSS 機制、token、失敗語意、測試策略、與 B 的衝突    |
| Plan     | `02-plan.md`     | revision 2 | S0 spike、S1–S5 垂直切片、readiness check                                  |
| Build    | `03-build.md`    | built      | 分支 `feat/hover-signals`；S0 判定方案 B（restyle 2.03 倍）；S1–S5 完成    |
| Verify   | —                | 尚未開始   |                                                                            |
| Release  | —                | 尚未開始   | 0.25.0 整批發版                                                            |

## Revision 歷史

- rev 2（2026-12-07）：閘門 A 將 #9 改為 G3（`gradient` variant 棄用、等同 `primary`）。
