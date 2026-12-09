# 第二批：公開 API 擴充（DataTable 受控展開、Steps 狀態、keepMounted、headingLevel、Combobox 命名）

```yaml
title: 第二批公開 API 擴充（#22 後半、#25：DataTable 受控展開／列點擊展開／wrapperProps、Steps 逐步狀態與可點、Timeline 可點、keepMounted、headingLevel、Combobox 命名）
status: complete
revision: 4
lifecycle: full
owner: arkite-ui
depends_on: ['2026-12-09-a11y-naming-click']
related_issues: ['foson-co/arkite-ui#22', 'foson-co/arkite-ui#25']
implementation_commits:
  [
    '1ea0e25',
    '2e05361',
    '73a188b',
    'ed66e76',
    '51b4f85',
    '878131e',
    '4469f95',
    'c2515b0',
    '67af0e9',
    'b8248aa',
    '451c243',
    '477a656',
    'dfb2e4b',
    'ce22462',
    '26b6a9c',
    '077baa6',
    '50273ff',
    '570c22e',
    '0739d61',
    'a2d4cda',
    '637dccd',
    '4054faf',
    '231888e',
    'a20b544',
    '5775a2f',
  ]
```

狀態：**閘門 A 已通過**（Wilson，2026-12-09：「都照建議處理」）。D1 到 D30 全採建議值，Q1 到 Q12 照建議裁決，`onExpandChange` 不符合 `x`／`onXChange` 字面的偏離已接受。revision 2 套用 orchestrator 的兩項裁決：**D5 取消**（`WideTable` story 的對比已由 `fix/storybook-axe-baseline` 的 `580cdf5` 修好，本 change 只在兩個 `minWidth` story 加 `wrapperProps`，`storybook` project 在本 change 之後應為 0 個失敗）；**D28 確認**（change D 不動 `Alert` 關閉鈕，本 change 把寫死的「Dismiss」改成 `alert.dismiss`）。規格分支 `spec/api-extensions`。

Full path 的理由：本 change 在 shared package `@arkite-ui/core` 新增公開 props（`DataTableProps`、`StepItem`、`StepsProps`、`TimelineItem`、`TimelineProps`、`CollapsibleSectionProps`、對話框家族四個 Props、`TabsContentProps`、`EmptyStateProps`、`AlertProps`、`ComboboxProps`）、改變 `DateRangePicker`／`TenantSwitcher` 的屬性落點、擴大一個匯出的 union（`StepsStatus`）、新增 locale 鍵（`steps`、`alert` namespace 與 `emptyState.unexpectedError`），並依 D10 改變 `Steps` 根元素與 ref 型別。`api-report.txt` 會有差異（Proposal AC-80 逐項列出）。

**revision 3（2026-12-09）**：S5 的限時 spike 部分失敗——`Combobox` 彈出內容以 `aria-labelledby` 指向 trigger 時，Chromium（CDP AX tree）把它命名為目前值而非欄位標籤。依 lifecycle 回到 Design：彈出內容改參照元件自己的 `<span hidden title>`（沿用 change D `DatePicker` 的作法，CDP 實測通過），Chromium 名稱一律以新的 `getAXName`（CDP）browser command 斷言。改動的 AC：AC-76、AC-78（改寫）、AC-90、AC-92（加 Chromium 驗證）、AC-97（新增）。S5 在 `feat/b-s5` 繼續，S7 仍從 S5 的 helper commit 開。

**整合 base 與合併順序**：所有 builder 從整合分支 `feat/0.26` 開分支（內含批次 A、storybook axe 清理、四份規格）。合併順序 A → storybook 清理 → D → C → B；B 內部：S1 在 change C 的 S5 之後，S4b、S7 在 change D 之後，S7 另需 S5 的 helper commit（Plan）。

**Release**：本 change 不建 `05-release.md`。批次 A（第一批 `2026-12-09-a11y-naming-click`）到 D 合併成一次 minor（預計 0.26.0）發布，發版紀錄由另一份 release 文件統一處理；本 change 只負責 changeset 與 `MIGRATION.md` 小節（AC-82、AC-84）。

閘門 B：**SHIP**（Wilson，2026-12-09：「照建議通過」）。round-02 SHIP（驗證 `5cab0bf`，紀錄 `f007fca`）；與 A、C、D 一起發 0.26.0；開 MR 前須通過跨 change 最終檢查。

完成：MR !28 合併至 main（`5775a2f`，2026-12-09），隨 0.26.0 發布；release 紀錄由 0.26.0 整批處理，本 change 不另寫 `05-release.md`。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                                                                                                                                                            |
| -------- | ---------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 4 | 現況與落差（含本機 consumer 盤點與 storybook 實測）、D1 到 D30、AC-01 到 AC-97（共 78 條）、待問 Q1 到 Q12                                                                                                                      |
| Design   | `01-design.md`   | revision 4 | 各元件契約、`keepMounted` 語意、`Combobox` 命名演算法、不變量 I-1 到 I-10、failure semantics、測試策略                                                                                                                          |
| Plan     | `02-plan.md`     | revision 4 | S1、S2、S3、S4a、S4b、S5、S6、S7 垂直切片（可平行 worktree）、檔案重疊表（含與 change C、D）、readiness check                                                                                                                   |
| Build    | `03-build.md`    | built      | 分支 `feat/0.26`；S1 到 S5、S7 worktree 以 `--no-ff` 合併（`1b1f366`、`64e06a2`、`c2ac5f9`、`e273805`、`f5ad8a3`），S6 在 `feat/b-s6`；baseline、偏離、跨 change 調整（change D AC-04 測試）、收斂比對（AC-80 到 AC-86 已實作） |

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                  | 受影響下游                     |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                  | —                              |
| 2        | 2026-12-09 | 閘門 A 通過（全採建議值）；D5 取消（story 對比已由 `580cdf5` 修好），AC-17、AC-86 改為 `storybook` 0 失敗；D28 確認（change D 不動 `Alert` 關閉鈕）；整合 base 改為 `feat/0.26`                                       | Design、Plan 同步為 revision 2 |
| 3        | 2026-12-09 | S5 spike 回修：彈出內容名稱改用隱藏 `title` span；新增 `getAXName`（CDP）量測工具與 AC-97；AC-76、AC-78 改寫，AC-90、AC-92 加 Chromium 驗證                                                                           | Design、Plan 同步為 revision 3 |
| 4        | 2026-12-09 | 寫回 round-01 FIX-1：只有 `id`、沒有關聯 label 時 trigger 不自我參照（`hasLabel`）；AC-76、AC-95 澄清；AC-16 project 改 `style-browser`。`03-build.md` 的 `based_on_*_revision` 仍為 3，待 builder／orchestrator 更新 | Design、Plan 同步為 revision 4 |
