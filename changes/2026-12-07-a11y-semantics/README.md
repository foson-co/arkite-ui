# 無障礙語意三修：AdminLayout 連結巢狀按鈕、欄位錯誤的 `aria-invalid`、FileUpload 看不見的 focus

```yaml
title: 無障礙語意三修（#12 AdminLayout renderLink 巢狀互動元素、#14 錯誤狀態 aria-invalid／aria-describedby、#19 FileUpload 隱藏 file input 拿到 focus）
status: verified
revision: 2
lifecycle: standard
owner: arkite-ui
depends_on: []
related_issues: ['foson-co/arkite-ui#12', 'foson-co/arkite-ui#14', 'foson-co/arkite-ui#19']
implementation_commits:
  [
    'c4f7819',
    '5b48072',
    '3705949',
    '86bfa74',
    '370aa7d',
    '1dfbcff',
    '7551e7c',
    'ba81237',
    '53670a1',
    '69640c9',
    '9c5523d',
    'f5ef570',
    'ad4d4fb',
  ]
```

狀態：**閘門 A 已通過**（Wilson，2026-12-07：「都照建議」）。D1–D13 全採建議值；Q1 同意 D2（`AdminLayout` 於 classic 與 rail 自動對 `renderLink` 回傳元素加 `aria-current="page"`，consumer 已設者不覆寫）；Q2 同意 D12 分工（drop zone 歸本 change，已轉告 contrast-focus）；Q3 不另開 issue：ImageUpload 遮罩鍵盤可見性由 contrast-focus D5 處理；Q4 consumer workaround 不在本 change 清除，changeset 註明可移除；D7、D8 納入。

主要待決（建議值見 Proposal 第 3 節）：D2（`renderLink` 的 `aria-current` 由誰設：建議由 AdminLayout 注入，因為本機 5 個實際 call site 全都沒設）、D7（FormField 路徑也接上 `aria-invalid`，建議納入）、D9／D12（FileUpload 改成單一可聚焦控制項，drop zone 的 focus 外框歸本 change、不歸並行的 contrast-focus change）。

Standard path 理由：三個都是既有缺陷的修正，建議方案**不新增或改動任何匯出的 symbol 與型別**（`api-report.txt` 預期逐字不變，列為 AC-62）。但 `AdminLayout` classic 版面的 `renderLink` 輸出 DOM、傳給 `renderLink` 的 `className`、FileUpload 的 Tab 順序會改變，所以要先把取捨談清楚（Proposal 第 3 節），不能走 Fast。若閘門 A 改選 D1 的 B（`SidebarItem` 新增 `asChild`）或 C（擴充 `renderLink` 參數），就是公開 API 變更，本 change 改升 Full。0.25 的發佈紀錄由整批 release 處理，本 change 不另寫 `05-release.md`。

並行：同時進行的 `2026-12-07-hover-signals`（A）、`2026-12-07-contrast-focus`（B，#15）、`2026-12-07-legacy-preset-radius`（D）。與 B 重疊的檔案與分工見 Plan「與並行 change 的重疊」。

## 階段文件

| 階段     | 文件             | 狀態          | 備註                                                                                                                                                                                                           |
| -------- | ---------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 2    | 現況與落差（含本機 consumer 盤點）、D1 到 D13、AC-01 到 AC-63、待問 Q1 到 Q4                                                                                                                                   |
| Design   | `01-design.md`   | revision 2    | 三條契約、元件對照表、不變量 I-1 到 I-10、failure semantics、測試策略                                                                                                                                          |
| Plan     | `02-plan.md`     | revision 2    | S1 到 S6 垂直切片、與 B 的重疊、readiness check                                                                                                                                                                |
| Build    | `03-build.md`    | built         | 分支 `feat/a11y-semantics`；baseline、偏離（axe `label-title-only`、lint disable）、收斂比對；round-01 FIX 修正（`53670a1`）；round-02 FIX 修正（`69640c9`）；Gate B 建議項（`9c5523d`、`f5ef570`、`ad4d4fb`） |
| Verify   | `04-verify/`     | round-03 SHIP | round-03 SHIP（a2570b4，驗證 032b917）；orchestrator 複跑 r03-run.sh all 通過；O-1、O-2、O-4 已依使用者同意收進 Build（見 `03-build.md`「Gate B 建議項」），O-3 只記錄                                         |

## 修訂紀錄

| revision | 日期       | 內容                                                                                            | 受影響下游                               |
| -------- | ---------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1        | 2026-12-07 | 初版                                                                                            | —                                        |
| 2        | 2026-12-07 | rev 2：round-02 後使用者裁決還原 DOM，axe label-title-only 列為已證實誤判（Wilson，2026-12-07） | Proposal AC-36、Design 8、Plan S2、Build |
