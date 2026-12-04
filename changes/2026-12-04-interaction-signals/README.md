# 互動訊號：主色變成墨色後，讓「選中」「可互動」「focus」「hover」重新成立

```yaml
title: 互動訊號（focus 指示達 3:1、墨色主色的 hover、目前位置與連結的非顏色訊號）
status: planned
revision: 1
lifecycle: full
owner: arkite-ui
depends_on: [2026-12-04-default-theme-soot]
related_issues: []
implementation_commits: []
```

狀態：**閘門 A 已通過**（Wilson，2026-12-04：「都依照你的建議處理」）。D1 到 D19 全數採納建議；待問 Q1 到 Q5 採建議：Q1 先以方向 A（墨色標記）實作，S4 後出 A 與 A′（導覽用赭色）的真實截圖再定；Q2 `createTheme()` 主題的 focus 對比接受並文件化，自動加深另案；Q3 接受 `violet.css` 不還原互動訊號；Q4 另開 MR；Q5 七個既有問題已開在 GitHub（#9 到 #15）。跨 change 確認：D8 取代松煙 AC-29 的一部分、D17 使松煙 AC-39 之後不再逐元素成立，均已同意。

**發版裁決（2026-12-04）**：松煙 MR !21 已先合併進 `main`（另有 !20、!22）。Wilson 決定不單獨發 !20，等本 change 完成後一次發 **0.24.0**（tree-shaking＋松煙＋互動訊號＋CopyButton 修正）。因此 Plan／Design 中凡寫 `v0.24.x → v0.25.0`、「預計 0.25.0」之處，一律以 `v0.23.x → v0.24.0` 為準；`MIGRATION.md` 現有的松煙段落標題也要在 S6 一併改正。分支 `feat/interaction-signals` 已 rebase 到含松煙的 `main`（`8de6c96`）。

來源：Wilson 於松煙 change 閘門 B 的裁決（2026-12-04）——選中、連結、focus、hover 訊號合成一個 change 處理；松煙不單獨發版，等本 change 完成後用同一個 minor（預計 0.25.0）一起發。

分級為 Full path 的理由：`@arkite-ui/core` 是所有 Ark 前端共用的套件；本 change 改的是公開的視覺與無障礙契約（全部 preset 的 focus 外觀、`--color-primary-hover` 的語意、多個元件的選中外觀與 `aria-current`），會隨套件發版並需要 consumer 採用，屬 lifecycle 所列的「shared package、公開契約、production rollout」。不新增任何匯出或 token。

`related_issues` 留空：GitHub issue #5、#6、#7、#8 是松煙驗證時記下的既有問題，僅供對照，明確不在本 change 範圍。

## 階段文件

| 階段     | 文件             | 狀態                 | 備註                                                                           |
| -------- | ---------------- | -------------------- | ------------------------------------------------------------------------------ |
| Proposal | `00-proposal.md` | revision 1，待閘門 A | 問題與量測、盤點結果、三個設計方向、19 個決策點、AC-01 到 AC-45、待問 Q1 到 Q5 |
| Design   | `01-design.md`   | revision 1，待確認   | 依 Proposal revision 1；假設決策表的建議全數採納                               |
| Plan     | `02-plan.md`     | revision 1，待確認   | 依 Design revision 1；8 個切片與 readiness check                               |
| Build    | `03-build.md`    | 尚未建立             | 閘門 A 與 Plan Gate 通過後才開始                                               |
| Verify   | `04-verify/`     | 尚未建立             | 獨立驗證；視覺證據重用松煙的 harness 作法，但放在本目錄，不覆寫松煙的證據      |
| Release  | `05-release.md`  | 尚未建立             | 與松煙同一個 minor；切版、npm、GitHub mirror、starter 金絲雀各自需要另行授權   |

## 與松煙 change 的關係

- 本 change 的「前」是松煙完成時的狀態（分出點 `ea1832a`），不是 `v0.23.1`。
- 松煙的 AC-39（加上 `violet.css` 後逐元素等於 0.23.1）是在松煙的 commit 上驗證的。本 change 之後，focus 外觀、連結底線、目前位置標記是元件層的變更，`violet.css` 不會還原它們（Proposal D17、待問 Q3）。松煙的 `04-verify/` 不重跑、不覆寫。

## 修訂紀錄

| revision | 日期       | 內容 | 受影響下游 |
| -------- | ---------- | ---- | ---------- |
| 1        | 2026-12-04 | 初版 | —          |
