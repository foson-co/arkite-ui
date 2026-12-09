# 0.27 缺陷修正：DateRangePicker 日曆彈出層命名、對話框 SSR 不丟錯

```yaml
title: 0.27 缺陷修正（DateRangePicker calendar variant 彈出層名稱帶欄位標籤；Modal／AnimatedModal／AnimatedDrawer／ConfirmDialog 伺服器端渲染不丟錯；只修缺陷，不新增功能 API）
status: complete
revision: 1
lifecycle: standard
owner: arkite-ui
depends_on:
  ['2026-12-09-a11y-remaining', '2026-12-09-api-extensions', '2026-12-09-a11y-naming-click']
related_issues: []
implementation_commits: [2cbf6a9, e4f9568, 721ee55, f65a8f5, 4eb4984, 61f8f6d]
```

狀態：**閘門 A 已通過（2026-12-09，使用者全部採用建議值）**。base：`e58f2fc`（main，v0.26.0）；規格分支 `spec/0.27-fixes`。

來源：0.26.0 驗證時記錄、不擋 SHIP 的兩項觀察——

1. `changes/2026-12-09-a11y-naming-click/04-verify/final-integration-fix.md` 觀察 2：`DateRangePicker` calendar variant 的彈出層名稱固定是 locale 的 `selectRange`（「Select date range」），不含欄位標籤；`DatePicker` 與 input variant 的彈出層都帶欄位標籤。
2. `changes/2026-12-09-api-extensions/04-verify/round-01-fix.md` 觀察 4：沒有 `keepMounted` 的 `AnimatedModal`／`AnimatedDrawer` 在伺服器端呼叫 `createPortal(…, document.body)`，丟 `ReferenceError`。本 change 查證時另外發現 **`Modal`（及包它的 `ConfirmDialog`／`DeleteConfirmDialog`）在 `open` 為 true 時、以及 `AnimatedModal`／`AnimatedDrawer` 在 `keepMounted` 且 `open` 時**也同樣丟錯（Proposal 2.2），一併納入。

Standard path 的理由：兩項都是既有缺陷的修正，**不新增、不改動任何匯出的 symbol、型別與 locale 鍵**，`api-report.txt` 應逐字不變（AC-40）。彈出層名稱、SSR 輸出是 consumer 看得到的行為改變（consumer 測試若以 `getByRole('dialog', { name: 'Select date range' })` 查詢有標籤的 calendar variant 會失效），所以不走 Fast。若閘門 A 選擇需要新 prop 或新 locale 鍵的選項，改走 Full。

閘門 A 待決：見 `00-proposal.md` 第 3 節（D1 到 D7）與第 7 節（Q1 到 Q5）。

## 階段文件

| 階段     | 文件                                 | 狀態          | 備註                                                                                                                                                                         |
| -------- | ------------------------------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md`                     | revision 1    | 現況與落差（含查證新發現的 `Modal` open SSR 丟錯）、D1 到 D7、AC-01 到 AC-45（24 條有效）、Q1 到 Q5 待閘門 A                                                                 |
| Design   | `01-design.md`                       | revision 1    | 彈出層命名演算法、client 判定 hook、portal 閘門與 effect 相依、不變量 I-1 到 I-8、failure semantics、測試策略                                                                |
| Plan     | `02-plan.md`                         | revision 1    | S1 到 S3 垂直切片（S1、S2 可平行）、readiness check                                                                                                                          |
| Build    | `03-build-s1.md` 到 `03-build-s3.md` | S1 到 S3 完成 | S1（DateRangePicker 命名）、S2（對話框 SSR）合入 `feat/0.27`；S3 文件、changeset、AC-45 bundle 量測（`DateRangePicker` chunk +261 B gz）。下一步：獨立驗證者撰寫 AC 驗收測試 |

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-09 | 初版 | —          |
