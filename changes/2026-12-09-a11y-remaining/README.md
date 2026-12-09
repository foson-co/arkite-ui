# 無障礙其餘缺陷：live region、彈出層語意、欄位命名、在地化

```yaml
title: 無障礙其餘缺陷（Alert／Toast live region、Toast 關閉鈕在地化、CommandDialog modal、TenantSwitcher 假 listbox、日期選擇器彈出層命名、LoadingOverlay／FilterBarGroup 標籤、Popover 命名文件；只修缺陷，不新增功能 API）
status: complete
revision: 2
lifecycle: standard
owner: arkite-ui
depends_on: ['2026-12-09-a11y-naming-click']
related_issues: []
implementation_commits:
  [
    '19755d9',
    '1f43723',
    '12beb92',
    '993e803',
    'f00f734',
    '4ce25e0',
    'ace9196',
    'b866fd5',
    'b26baeb',
    'afa0280',
    '5eefffa',
    '5c84166',
    'ee64ae4',
    'f5a3a57',
    '2148eeb',
    'c924c3d',
    'bcd5a21',
    'bf2d4bf',
    '5775a2f',
  ]
```

狀態：**閘門 A 已通過**（Wilson，2026-12-09：「都照建議處理」）。D1、D3 到 D18 全採建議值：Q1 D1 接受 `Alert`／`Toast` 一般層級改 `role="status"`；Q5 D7、D9 焦點處理納入；Q3（`DateRangePicker` calendar variant 與 `TenantSwitcher` trigger 的外部命名）、Q4（`ErrorBoundary` 備援文字在地化）移到 change B。base：`335d9b8`（`fix/a11y-naming-click`），分支 `spec/a11y-remaining`。與第一批合併發版，不另寫 `05-release.md`。

協調裁決（orchestrator，2026-12-09，revision 2）：**`Alert` 關閉鈕在地化移出本 change**。change B 新增專屬 locale 鍵 `alert.dismiss`（英文維持「Dismiss」）並改 `Alert` 關閉鈕；本 change 不碰該文字與名稱。D2 改寫、AC-03 標 removed、AC-04／AC-11／AC-60／AC-62／AC-64 調整（不重新編號）。在 change B 合併前，新的在地化守門測試 `src/components/i18n-literals.test.ts` 以明文暫時例外允許 `Alert.tsx` 的「Dismiss」（註明 pending change B），且例外過期時測試會失敗，由 change B 刪除（Design 3.8）。

閘門 A 時的待決（已依上列裁決）：

- D1／Q1：`Alert` 的 `info`／`success` 改為 `role="status"`，consumer 的 `role` 優先。建議接受。
- D2／Q2：`Alert` 關閉鈕「Dismiss」寫死英文。原建議沿用 `locale.toast.close`；revision 2 改為移到 change B（`alert.dismiss`）。
- Q3、Q4：建議併入 change B。
- Q5：D7、D9 焦點處理建議納入。

Standard path 的理由：全部是既有缺陷的修正，**不新增、也不改動任何匯出的 symbol、型別與 locale 鍵**，`api-report.txt` 應逐字不變（AC-60）。`Alert`／`Toast` 的 role、`TenantSwitcher` 拿掉 `aria-haspopup`、日期選擇器名稱都是 consumer 看得到的行為改變，所以不走 Fast。稽核建議的兩個 API 方向（`Alert` 可設定 politeness 的新 prop、`Popover` 的 Title 匯出）都有不改 API 的作法；唯一需要新鍵的 `alert.dismiss` 已移到 change B。

閘門 B：**SHIP**（Wilson，2026-12-09：「依照你建議處理」）。round-02 SHIP（驗證 `5fd20fe`，紀錄 `d13cd97`）；與 A、B、C 一起發 0.26.0；開 MR 前須通過跨 change 最終檢查（Chromium `getAXName` 名稱、keyboard＋style-browser 合跑兩次、treeshake）。

完成：MR !28 合併至 main（`5775a2f`，2026-12-09），隨 0.26.0 發布；release 紀錄由 0.26.0 整批處理，本 change 不另寫 `05-release.md`。

## 階段文件

| 階段     | 文件             | 狀態       | 備註                                                                                                                                                                                                                              |
| -------- | ---------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 2 | 現況與落差、D1 到 D18（D2 移到 change B）、AC-01 到 AC-65（44 條有效，AC-03 removed）、Q1 到 Q5 已裁決                                                                                                                            |
| Design   | `01-design.md`   | revision 2 | live role 對應、Toast 容器、焦點限制與還原、日期選擇器命名來源、命名接線、在地化守門（含 `Alert` 暫時例外）、I-1 到 I-9                                                                                                           |
| Plan     | `02-plan.md`     | revision 2 | S1 到 S5 垂直切片（S1 到 S4 可平行 worktree）、與 change B／C 的檔案重疊、readiness check（無未決）                                                                                                                               |
| Build    | `03-build.md`    | built      | 分支 `feat/0.26`；S1 到 S4 worktree 以 `--no-ff` 合併（`b42aa69`、`9640ac1`、`a40c90e`、`1a7bf2f`），整合修正 `ee64ae4`，S5 在 `fix/d-s5`；baseline、偏離、收斂比對（AC 全數已實作）；`verify:treeshake` 探針待 orchestrator 處理 |

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                | 受影響下游                                                          |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1        | 2026-12-09 | 初版                                                                                                                                                                                                | —                                                                   |
| 2        | 2026-12-09 | 閘門 A 通過（全採建議值；Q3／Q4 移到 change B）。協調裁決：`Alert` 關閉鈕在地化移到 change B（`alert.dismiss`）；AC-03 removed，AC-04／AC-11／AC-60／AC-62／AC-64 調整；守門測試加 `Alert` 暫時例外 | Proposal、Design、Plan 同步升 revision 2；change B 須刪除該暫時例外 |
