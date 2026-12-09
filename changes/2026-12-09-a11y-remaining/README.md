# 無障礙其餘缺陷：live region、彈出層語意、欄位命名、在地化

```yaml
title: 無障礙其餘缺陷（Alert／Toast live region 與關閉鈕在地化、CommandDialog modal、TenantSwitcher 假 listbox、日期選擇器彈出層命名、LoadingOverlay／FilterBarGroup 標籤、Popover 命名文件；只修缺陷，不新增功能 API）
status: proposed
revision: 1
lifecycle: standard
owner: arkite-ui
depends_on: ['2026-12-09-a11y-naming-click']
related_issues: []
implementation_commits: []
```

狀態：**待閘門 A**。base：`335d9b8`（`fix/a11y-naming-click`，第一批 build 已收斂、驗證中），分支 `spec/a11y-remaining`。與第一批合併發版，不另寫 `05-release.md`。

閘門 A 待決（建議值見 Proposal 第 3、7 節）：

- D1／Q1：`Alert` 的 `info`／`success` 改為 `role="status"`，`warning`／`destructive` 維持 `alert`；consumer 傳的 `role` 照樣優先（現況就能覆寫，不需新 prop）。建議**接受**。
- D2／Q2：`Alert` 關閉鈕「Dismiss」寫死英文。建議**沿用既有 `locale.toast.close`**（英文變「Close」，維持 Standard）；若要新增 `alert.dismiss` 鍵，本 change 升 Full（或移到 change B）。
- Q3：`DateRangePicker` calendar variant 與 `TenantSwitcher` 的 trigger 無法以外部 label 命名（`id`／`aria-label` 落在根 `div`），建議**併入 change B**。
- Q4：`ErrorBoundary` 預設文字「An unexpected error occurred.」需要新 locale 鍵，建議**併入 change B**。
- Q5：D7 `CommandDialog` 焦點限制／還原、D9 `TenantSwitcher` Escape 與焦點回 trigger，超出稽核字面。建議**納入**。

Standard path 的理由：建議方案全部是既有缺陷的修正，**不新增、也不改動任何匯出的 symbol、型別與 locale 鍵**，`api-report.txt` 應逐字不變（AC-60）。`Alert`／`Toast` 的 role、`TenantSwitcher` 拿掉 `aria-haspopup`、日期選擇器名稱、`Alert` 關閉鈕英文名稱都是 consumer 看得到的行為改變，取捨要先談清楚，不能走 Fast。稽核建議的兩個 API 方向（`Alert` 可設定 politeness 的新 prop、`Popover` 的 Title 匯出）都有不改 API 的作法（`role` 本來就能覆寫、以文件引導 `aria-labelledby`），因此不需要升 Full。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                                    |
| -------- | ---------------- | ---------- | ------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 1 | 現況與落差（含稽核漏掉的同類缺陷、本機 consumer 盤點）、D1 到 D18、AC-01 到 AC-65（45 條）、Q1 到 Q5    |
| Design   | `01-design.md`   | revision 1 | live role 對應、Toast 容器、焦點限制與還原、日期選擇器命名來源、命名接線、在地化守門、不變量 I-1 到 I-9 |
| Plan     | `02-plan.md`     | revision 1 | S1 到 S5 垂直切片（S1 到 S4 可平行 worktree）、本 change 內與 change B／C 的檔案重疊、readiness check   |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
