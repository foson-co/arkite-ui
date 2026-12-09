# 無障礙第一批修正：對話框命名、互動後代點擊過濾、展開／收合 ARIA

```yaml
title: 無障礙第一批修正（#21 對話框未命名、#22 列／卡片點擊誤觸發，以及展開／收合控制項缺 ARIA；只修缺陷，不新增功能 API）
status: complete
revision: 1
lifecycle: standard
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#21', 'foson-co/arkite-ui#22']
implementation_commits:
  [
    'b569f26',
    'cca8b25',
    'a1317cf',
    '06f47c3',
    'a707ee7',
    '9d869d5',
    '51626c7',
    '7026703',
    '77112b7',
    '2bc2da9',
    '593d271',
    '5e892e2',
    '9875023',
    '9ec4096',
    '5775a2f',
  ]
```

狀態：**閘門 A 已通過**（Wilson，2026-12-09：「都照建議處理」）。D1–D19 全採建議值：Q1 D2 一律 `alertdialog`；Q2 D7 `Combobox` 延到第二批（維持 Standard）；Q3 D10 `Card` 納入點擊過濾；Q4 D16 焦點移交納入；Q5 D5 顯示說明。base：main `54af28f`（0.25.0），分支 `fix/a11y-naming-click`。

閘門 A 時的待決（已依上列裁決）：

- D2：`ConfirmDialog` 改成 `role="alertdialog"`。建議**一律改**。代價是 consumer 用 `getByRole('dialog')` 找確認框的測試要改，本機粗估約 19 個測試檔。
- D5：只有 `description`、沒有 `title`、`showCloseButton={false}` 時，`aria-describedby` 指向一個不存在的元素。建議**照樣渲染 header，讓說明文字顯示出來**。
- D7：`Combobox` 要能命名就得新增 props，這是公開型別變更。建議**延到第二批**，本批維持 Standard。
- D10：`Card` 不再把互動後代的點擊算成卡片點擊。這會推翻 `Card.test.tsx` 註解寫明的舊立場（「冒泡由 consumer 自己 stopPropagation」），建議**納入**。
- D16：`AdminLayout` 收合／展開鈕按下後會被卸載、焦點掉到 `body`。只補 `aria-expanded` 螢幕閱讀器使用者聽不到，建議**一併做焦點移交**。

Standard path 的理由：建議方案全部是既有缺陷的修正，**不新增、也不改動任何匯出的 symbol 與型別**，`api-report.txt` 應逐字不變（AC-60）。不過 `ConfirmDialog` 的 role、對話框家族的 `aria-*` 落點、`DataTable`／`Card`／`Tree`／`FileUpload` 的點擊語意都是 consumer 看得到的行為改變，取捨要先談清楚，不能走 Fast。閘門 A 若選 D7 的 (a)（`Combobox` 新增 `id`／`aria-label`／`aria-labelledby`），就是公開 API 變更，本 change 改升 Full，AC-60 依 Proposal 4.5 改寫。

第二批（另開 change，Full）：`DataTable` 受控展開（`expandedRows`／`onExpandedChange`）、`expandOnRowClick`、`keepMounted`、`headingLevel`、`Steps` 狀態，以及（依 D7）`Combobox` 命名。完整清單見 Proposal 3.1。

閘門 B：**SHIP**（Wilson，2026-12-09：「A 照建議 SHIP」）。附帶條件：與 B、C、D 一起發 0.26.0；開 MR 前須通過跨 change 的 Chromium（CDP `getAXName`）名稱檢查，任一名稱不符就回修。

完成：MR !28 合併至 main（`5775a2f`，2026-12-09），隨 0.26.0 發布；release 紀錄由 0.26.0 整批處理，本 change 不另寫 `05-release.md`。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                                                                                                     |
| -------- | ---------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Proposal | `00-proposal.md` | revision 1 | 現況與落差（含本機 consumer 盤點）、D1 到 D19、AC-01 到 AC-64、待問 Q1 到 Q5                                                                                             |
| Design   | `01-design.md`   | revision 1 | 對話框屬性路由表、`isInteractiveTarget` 契約、展開控制項 id 契約、不變量 I-1 到 I-9、測試策略                                                                            |
| Plan     | `02-plan.md`     | revision 1 | S1 到 S5 垂直切片、檔案重疊、readiness check                                                                                                                             |
| Build    | `03-build.md`    | built      | 分支 `fix/a11y-naming-click`；S1 到 S4 worktree 以 `--no-ff` 合併（`d5c239b`、`afc41f6`、`fe1a26f`、`94d746f`），S5 `5e892e2`；baseline、偏離、收斂比對（AC 全數已實作） |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
