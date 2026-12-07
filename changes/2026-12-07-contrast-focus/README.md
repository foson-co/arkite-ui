# 對比與 focus 收尾：選單鍵盤高亮、表單邊界、預設外框、連結文字色

```yaml
title: 對比與 focus 收尾（選單鍵盤高亮 #10、表單控制項邊界 3:1 #11、其餘可聚焦元素改用元件庫 focus 外框 #15、連結文字 4.5:1 #16）
status: verified
revision: 4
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
implementation_commits:
  ['2dc2692', 'ddde1ea', '8e761fa', '613265c', '97e7e49', '2223530', 'e5519cc']
```

狀態（rev 4，2026-12-07）：**built — S8（`7189c65`）完成 verify round-01 FIX-1 修正，等待 verify round-02**。Verify round-01 判 FIX（`04-verify/round-01-fix.md`）：FIX-1 是契約錯誤（D16／AC-33 的「`link` 只在需要的模式輸出」讓 `themeToCSS()`／`themeFileToCSS()` 產物的 light `--link` 在 dark 模式生效，2449／4096 個品牌色、最低 2.66:1，ocean／forest preset 亦中）。依回退規則回到 Proposal／Gate A：使用者選「兩個模式都輸出 `link`」（rev 4），Design rev 4、Plan rev 4（S8）隨同確認，狀態 `built` → `implementing` → `built`。下一步：verify round-02。

前次狀態：**閘門 A 已通過**（Wilson，2026-12-07：「都照建議」）。D1–D19 全採建議值；Q1 同意修訂松煙 AC-19（`createTheme()` 輸出於 0.25.0 改變，MIGRATION 寫明重跑 `theme apply`，consumer MR 另行授權）；Q2 #11 `input` 值於 S5 後出截圖再定（限 ≥ 3:1 範圍）；Q3 接受 Combobox／CommandPalette 作用中項滑鼠移過也出框；Q4 ImageUpload 隱藏 input 歸 a11y-semantics；Q5 FileUpload drop zone 歸 a11y-semantics、移除鈕歸本 change；Q6 token 名稱 `link`；Q7 選單底色本 change 不改。跨 change 取代（Proposal 3.3）一併同意。ImageUpload 遮罩鍵盤可見性（D5）歸本 change，不另開 issue。開工條件：hover-signals 先合入。

rev 2：S0 spike 推翻 D7，閘門 A 回補裁決採退路；固定欄列為已知限制（Wilson，2026-12-07）。

rev 3：Tree 展開鈕一直是 `tabIndex={-1}`，AC-07 後半不可達；裁決規格加註、不改程式（坑 4、AC-07 後半、附錄 A 第 45 列改為「若可聚焦則需符合」，已套 `focusRingOnAccent` 備妥）。Q2 定案：採用 S5 的 `input` 值（Wilson，2026-12-07）。

本 change 在同一分支上與另外三個 change 並行撰寫規格：`2026-12-07-hover-signals`（#20 #13 #9 #17，**先實作**）、`2026-12-07-a11y-semantics`（#12 #14 #19）、`2026-12-07-legacy-preset-radius`（#8）。本 change **在 hover-signals 合入後才開工**；兩者重疊的檔案與 token 見 Design 第 11 節。

跨 change 影響（閘門 A 需一併確認）：本 change 取代松煙 AC-19（`createTheme()` 輸出與 0.23.1 逐字相同）與 AC-39 的一部分（`violet.css` 等於 0.23.1），以及互動訊號 D5／D6／D7、AC-06 後半、AC-08(d)、AC-09、AC-31 的一部分。逐條見 Proposal 第 3.3 節。

## 階段文件

| 階段     | 文件             | 狀態          | 備註                                                                                                                      |
| -------- | ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 4    | 現況量測、#15 完整清單（附錄 A）、19 個決策點、AC-01 到 AC-45、待問 Q1 到 Q7；rev 4 坑 13、D16                            |
| Design   | `01-design.md`   | revision 4    | 依 Proposal revision 4；契約、不變量（I-11 新增）、會改的檔案與 token、與 hover-signals 的衝突點                          |
| Plan     | `02-plan.md`     | revision 4    | 依 Design revision 4；S0 到 S7 垂直切片、S8（FIX-1）、readiness check                                                     |
| Build    | `03-build.md`    | S0–S8 完成    | S0–S8 完成（S8 修正 FIX-1）；AC-43 屬閘門 B；AC-07 依 rev 3；已 rebase 到 hover-signals rev 3；Q2 已定案（S5 值）         |
| Verify   | `04-verify/`     | round-02 SHIP | `round-02-ship.md`（15cecbf，驗證 0508007）：45／45 PASS；orchestrator 複跑 FIX-1 重現測試 4/4 綠；觀察 O-6–O-9 待 Gate B |

## Revision 歷史

- rev 2（2026-12-07）：S0 spike 推翻 D7，閘門 A 回補裁決採退路；固定欄列為已知限制。
- rev 3（2026-12-07）：Tree 展開鈕不可聚焦，規格加註、不改程式；Q2 定案。
- rev 4（2026-12-07）：verify round-01 FIX-1。`link` 改為兩個模式成對輸出（D16），新增坑 13、AC-45，改寫 AC-29／32／33；Plan 加 S8；狀態由 `built` 回退為 `implementing`。
- rev 4 Gate A 通過（2026-12-07，使用者選「兩個模式都輸出 link」）：任一模式需要 `link` 時兩個模式都寫，不需要的模式寫該模式的 `primary`；preset 同樣補齊。Design rev 4、Plan rev 4 隨同確認。
- rev 4 Build（2026-12-07）：S8（FIX-1）`7189c65`，全套閘門通過；狀態 `implementing` → `built`。
