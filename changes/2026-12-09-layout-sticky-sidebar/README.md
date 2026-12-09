# AdminLayout 版面契約：PageHeader 黏頂、main 捲動容器與間距、側欄 header slot 與導覽項說明

```yaml
title: AdminLayout 版面契約（#23 PageHeader sticky 與 main 捲動容器／間距；#24 sidebarHeader slot 與導覽項 description；附帶受控收合、BulkActionBar 避開側欄與 bottomNav、表格黏在頁首下方）
status: proposed
revision: 1
lifecycle: full
owner: arkite-ui
depends_on: ['2026-12-09-a11y-naming-click']
related_issues: ['foson-co/arkite-ui#23', 'foson-co/arkite-ui#24']
implementation_commits: []
```

狀態：**待閘門 A**。base：`335d9b8`（`fix/a11y-naming-click` 第一批無障礙修正，含 `SidebarIdContext` 與 `AdminLayout` 收合焦點移交），分支 `spec/layout-sticky-sidebar`。

Full path 的理由：新增公開 props、型別與 hook（`useAdminLayout`、`PageHeader.sticky`、`AdminLayout.sidebarHeader` 等），並定義 consumer 會讀的 CSS 變數契約，屬於 shared package 的公開 API 變更。

#24 的提問（2026-12-09 05:19 UTC 留言：「mobile drawer」指什麼、`description` 改用 render prop 或內建輕量提示可否）**截至撰寫時沒有回覆**。本 change 依預設處理：`sidebarHeader` 只涵蓋 classic 與 rail，mobile drawer 另開 issue；`description` 採內建輕量提示（Proposal D1、D4）。回覆若推翻這兩點，回 Proposal 修訂。

閘門 A 待決（建議值見 Proposal 第 3 節、待問 Q1 到 Q7）：

- D4：導覽項提示用內建輕量 popup（不依賴 `@radix-ui/react-tooltip`）。
- D7：sticky 模式整個 `PageHeader` 黏住，並常駐底部分隔線。
- D11：`useAdminLayout()` 回傳 `mainRef`、`sidebarCollapsed`、`setSidebarCollapsed`。
- D13：`AdminLayoutContext` 型別改名為 `AdminNavVisibilityContext`，舊名留 deprecated alias。
- D14：`BulkActionBar` 在 `AdminLayout` 內改以 main 區置中、避開 `bottomNav`（議題外，由稽核發現）。
- D15：`Table`／`DataTable` 新增 `stickyHeader="page"`（議題外，與 change B 同改 `DataTable.tsx`）。

**Release**：本目錄不建 `05-release.md`。發版與其他 change 合併成一次 release，由另外的 release 紀錄處理；本 change 只交付 `minor` changeset（AC-75）。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                         |
| -------- | ---------------- | ---------- | -------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 1 | 現況與落差（含本機 consumer 盤點）、naive 坑、D1 到 D20、AC-01 到 AC-78、待問 Q1 到 Q7       |
| Design   | `01-design.md`   | revision 1 | 內部 context 契約、CSS 變數契約、量測與寫入、提示 popup 狀態機、不變量 I-1 到 I-10、測試策略 |
| Plan     | `02-plan.md`     | revision 1 | S1 到 S6 垂直切片、平行 worktree 順序、檔案重疊（含 change B／D）、readiness check           |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
