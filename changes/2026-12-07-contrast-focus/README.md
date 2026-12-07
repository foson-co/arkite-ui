# 對比與 focus 收尾：選單鍵盤高亮、表單邊界、預設外框、連結文字色

```yaml
title: 對比與 focus 收尾（選單鍵盤高亮 #10、表單控制項邊界 3:1 #11、其餘可聚焦元素改用元件庫 focus 外框 #15、連結文字 4.5:1 #16）
status: built
revision: 3
lifecycle: full
owner: arkite-ui
depends_on:
  [2026-12-04-interaction-signals, 2026-12-04-default-theme-soot, 2026-12-07-hover-signals]
related_issues:
  [
    'foson-co/arkite-ui#10',
    'foson-co/arkite-ui#11',
    'foson-co/arkite-ui#15',
    'foson-co/arkite-ui#16',
  ]
implementation_commits: ['fd1e298', '7bf4a4e', 'fd7d6b6', 'ef8630a', '5848c12', '7a1f9fd']
```

狀態：**閘門 A 已通過**（Wilson，2026-12-07：「都照建議」）。D1–D19 全採建議值；Q1 同意修訂松煙 AC-19（`createTheme()` 輸出於 0.25.0 改變，MIGRATION 寫明重跑 `theme apply`，consumer MR 另行授權）；Q2 #11 `input` 值於 S5 後出截圖再定（限 ≥ 3:1 範圍）；Q3 接受 Combobox／CommandPalette 作用中項滑鼠移過也出框；Q4 ImageUpload 隱藏 input 歸 a11y-semantics；Q5 FileUpload drop zone 歸 a11y-semantics、移除鈕歸本 change；Q6 token 名稱 `link`；Q7 選單底色本 change 不改。跨 change 取代（Proposal 3.3）一併同意。ImageUpload 遮罩鍵盤可見性（D5）歸本 change，不另開 issue。開工條件：hover-signals 先合入。

rev 2：S0 spike 推翻 D7，閘門 A 回補裁決採退路；固定欄列為已知限制（Wilson，2026-12-07）。

rev 3：Tree 展開鈕一直是 `tabIndex={-1}`，AC-07 後半不可達；裁決規格加註、不改程式（坑 4、AC-07 後半、附錄 A 第 45 列改為「若可聚焦則需符合」，已套 `focusRingOnAccent` 備妥）。Q2 定案：採用 S5 的 `input` 值（Wilson，2026-12-07）。

本 change 在同一分支上與另外三個 change 並行撰寫規格：`2026-12-07-hover-signals`（#20 #13 #9 #17，**先實作**）、`2026-12-07-a11y-semantics`（#12 #14 #19）、`2026-12-07-legacy-preset-radius`（#8）。本 change **在 hover-signals 合入後才開工**；兩者重疊的檔案與 token 見 Design 第 11 節。

跨 change 影響（閘門 A 需一併確認）：本 change 取代松煙 AC-19（`createTheme()` 輸出與 0.23.1 逐字相同）與 AC-39 的一部分（`violet.css` 等於 0.23.1），以及互動訊號 D5／D6／D7、AC-06 後半、AC-08(d)、AC-09、AC-31 的一部分。逐條見 Proposal 第 3.3 節。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                             |
| -------- | ---------------- | ---------- | ------------------------------------------------------------------------------------------------ |
| Proposal | `00-proposal.md` | revision 3 | 現況量測、#15 完整清單（附錄 A）、19 個決策點、AC-01 到 AC-44、待問 Q1 到 Q7                     |
| Design   | `01-design.md`   | revision 3 | 依 Proposal revision 3；契約、不變量、會改的檔案與 token、與 hover-signals 的衝突點              |
| Plan     | `02-plan.md`     | revision 3 | 依 Design revision 3；S0 到 S7 垂直切片、readiness check                                         |
| Build    | `03-build.md`    | built      | S0–S7 完成；AC-43 屬閘門 B；AC-07 依 rev 3；已 rebase 到 hover-signals rev 3；Q2 已定案（S5 值） |
