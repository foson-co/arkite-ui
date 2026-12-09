# AdminLayout 版面契約：PageHeader 黏頂、main 捲動容器與間距、側欄 header slot 與導覽項說明

```yaml
title: AdminLayout 版面契約（#23 PageHeader sticky 與 main 捲動容器／間距；#24 sidebarHeader slot 與導覽項 description；附帶受控收合、BulkActionBar 避開側欄與 bottomNav、表格黏在頁首下方）
status: complete
revision: 4
lifecycle: full
owner: arkite-ui
depends_on: ['2026-12-09-a11y-naming-click']
related_issues: ['foson-co/arkite-ui#23', 'foson-co/arkite-ui#24']
implementation_commits:
  [
    '9d9a564',
    '22c5773',
    '977c43e',
    'd218650',
    'ead496f',
    '453aebb',
    '52b8930',
    'bc1e4d9',
    '2bfc282',
    'cf6b012',
    '90d3f0a',
    'e47f0df',
    '35edf46',
    '90d263e',
    '06a8b1d',
    '74187d9',
    '2ef0899',
    '4d08ffb',
    'c8b2091',
    'e1552cc',
    '37581cf',
    '5775a2f',
  ]
```

狀態：**閘門 A 已通過**（Wilson，2026-12-09：「都照建議處理」）。D1 到 D20 全採建議值：Q1 納入 `stickyHeader="page"`、Q2 納入 `BulkActionBar`、Q3 rail 一律顯示標籤提示、Q4 底部框線常駐、Q5 公開 `setSidebarCollapsed`、Q6 改名 `AdminLayoutContext` 並留 deprecated alias、Q7 不做 render prop。閘門 A 時另依 change B 的 D30 新增 AC-69（revision 2）。Plan 已更新並通過 readiness check，狀態 `planned`。

規格撰寫時的 base：`335d9b8`（第一批無障礙修正）。Build 從整合分支 `feat/0.26` 開分支；跨 change 合併順序：A → storybook 清理 → D → C（本 change）→ B。

Full path 的理由：新增公開 props、型別與 hook（`useAdminLayout`、`PageHeader.sticky`、`AdminLayout.sidebarHeader` 等），並定義 consumer 會讀的 CSS 變數契約，屬於 shared package 的公開 API 變更。

#24 的提問（2026-12-09 05:19 UTC）已於 06:15 UTC 得到回覆：不需要 mobile drawer（也不必另開 issue），`sidebarHeader` 涵蓋 classic 與 rail 即可；說明一律以 `aria-describedby` 提供，視覺提示偏好內建輕量 popup，render prop 可作逃生口但非必要。D1、D4 據此定案（Proposal 2.6），render prop 是否提供列為 Q7。

閘門 A 時的待決（已依上列裁決）：

- D4／D5：導覽項提示用內建輕量 popup（#24 回報者已同意），rail 項目一律顯示標籤提示；不提供 render prop（Q7）。
- D7：sticky 模式整個 `PageHeader` 黏住，並常駐底部分隔線。
- D11：`useAdminLayout()` 回傳 `mainRef`、`sidebarCollapsed`、`setSidebarCollapsed`。
- D13：`AdminLayoutContext` 型別改名為 `AdminNavVisibilityContext`，舊名留 deprecated alias。
- D14：`BulkActionBar` 在 `AdminLayout` 內改以 main 區置中、避開 `bottomNav`（議題外，由稽核發現）。
- D15：`Table`／`DataTable` 新增 `stickyHeader="page"`（議題外，與 change B 同改 `DataTable.tsx`）。

**Release**：本目錄不建 `05-release.md`。發版與其他 change 合併成一次 release，由另外的 release 紀錄處理；本 change 只交付 `minor` changeset（AC-75）。

閘門 B：**SHIP**（Wilson，2026-12-09：「照建議 SHIP」）。round-02 SHIP（驗證 `50ab60f`，紀錄 `1923a56`）；與 A、B、D 一起發 0.26.0；開 MR 前須通過跨 change 最終檢查（Chromium `getAXName` 名稱、keyboard＋style-browser 合跑、Vite 依賴預先最佳化、treeshake）。

完成：MR !28 合併至 main（`5775a2f`，2026-12-09），隨 0.26.0 發布；release 紀錄由 0.26.0 整批處理，本 change 不另寫 `05-release.md`。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                                                                                                                                                |
| -------- | ---------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 4 | 現況與落差（含本機 consumer 盤點）、naive 坑、D1 到 D20、AC-01 到 AC-78（共 76 條，含 revision 2 新增的 AC-69）、待問 Q1 到 Q7（已裁決）                                                                            |
| Design   | `01-design.md`   | revision 4 | 內部 context 契約、CSS 變數契約、量測與寫入、提示 popup 狀態機、不變量 I-1 到 I-10、測試策略                                                                                                                        |
| Plan     | `02-plan.md`     | revision 4 | S1 到 S6 垂直切片、平行 worktree 順序、檔案重疊（含 change B／D）、readiness check                                                                                                                                  |
| Build    | `03-build.md`    | built      | 分支 `feat/0.26`；S1 到 S5 worktree 以 `--no-ff` 合併（`4a81a49`、`c4e2fcc`、`e249d01`、`8137d42`、`3bf2fae`），S6 在 `feat/c-s6`；baseline、偏離、整合調整（change A 結構測試）、收斂比對（AC-70 到 AC-78 已實作） |

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                | 受影響下游               |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                                                                                                                | —                        |
| 2        | 2026-12-09 | 閘門 A 通過（全採建議值）；新增 AC-69（change B D30 要求的 `wrapperProps` 焦點屬性警告）；Build base 改為 `feat/0.26` 與跨 change 合併順序                                                                                                                                                          | Design rev 2、Plan rev 2 |
| 3        | 2026-12-09 | 契約修正（需求與產品行為不變）：Build C-S5 實測 sticky 範圍以捲動容器 padding 內縮；頁首 `top` 改為 `calc(-1 * var(--arkite-main-padding-top, 0px))`，頁首下方元素（含 `stickyHeader="page"` 的 thead）改為 `calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))`；AC ID 不變 | Design rev 3、Plan rev 3 |
| 4        | 2026-12-09 | Verify round-01（FIX）回修契約：inset 以 main 可視區定義（FIX-2）、AC-33 涵蓋預設登出（O-3）、焦點測試用真實輸入（O-2）；FIX-1 為 Build 缺陷，契約不變                                                                                                                                              | Design rev 4、Plan rev 4 |
