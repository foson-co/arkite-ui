# 預設主題改為「松煙」：暖墨主色、赭色 focus、2px 圓角、卡片以邊線分層

```yaml
title: 預設主題改為松煙（暖墨主色、赭色 focus ring、2px 圓角、卡片邊線分層）
status: deployed
revision: 2
lifecycle: full
owner: arkite-ui
depends_on: [2026-11-30-per-component-esm-split]
related_issues: []
implementation_commits:
  [f8cb3cf, a5cd319, 992331f, bcff7a6, a9fb6fd, d35c05b, d0ba175, c2d1b48, dba68b5]
```

狀態：**已發佈於 0.24.0**（2026-12-06，tag `v0.24.0`，見 `05-release.md`）。歷程：兩輪獨立驗證（round-01 FIX、round-02 SHIP）；**閘門 B 已通過**（Wilson，2026-12-04）。AC-36 已由 MR !21 pipeline 3152623729 驗證（15 個 job 全過）；40 條 AC 全數通過。發版順序：本 change 不單獨發版，等 change `2026-12-04-interaction-signals` 完成後一起發。

閘門 A 紀錄：**閘門 A 已通過**（Wilson，2026-12-04：「都依照你的建議處理」）。19 個決策點（D1 到 D19）全數採納 Proposal 的建議；待問 Q1 到 Q4 也採建議：Q1 以修正後的原型重新確認觀感並同意、Build 在 S1 到 S3 後另設真實截圖目視檢查點；Q2 圓角一律 2px；Q3 `accent` 改暖中性、Arkite UI 自身識別色本 change 不動；Q4 starter 直接換成松煙，但屬 Release 階段、屆時另行授權。分支 `feat/default-theme-soot`（自 `main` `4868a7c` 開出）。

依 D16，本 change 相依 MR !20（change `2026-11-30-per-component-esm-split`）：!20 先合併並單獨發版，S6 起須先 rebase 到含 !20 的 `main`。

## 階段文件

| 階段     | 文件             | 狀態                        | 備註                                                                                                    |
| -------- | ---------------- | --------------------------- | ------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 1，已核准          | 問題、現況證據、19 個決策點、AC-01 到 AC-40、資安與公開門面標注                                         |
| Design   | `01-design.md`   | revision 1，已確認          | 依 Proposal revision 1；閘門 A 全數採納建議，無改判                                                     |
| Plan     | `02-plan.md`     | revision 1，已確認          | 依 Design revision 1；8 個切片與 readiness check                                                        |
| Build    | `03-build.md`    | S0 到 S8 完成，待驗證       | 已 rebase 到含 !20 的 `main`；未 push、MR pipeline 未跑；收斂比對 38 已實作、2 部分實作（AC-36、AC-38） |
| Verify   | `04-verify/`     | round-01 FIX、round-02 SHIP | F-1、F-2 已解；AC-36 待 MR pipeline、AC-38 兩項措辭待閘門 B                                             |
| Release  | `05-release.md`  | 完成：0.24.0（2026-12-06）  | `v0.24.0`／`14739b2`、tag pipeline 3160457157、npm 2FA 核准、GitHub 鏡像、starter 金絲雀、網站確認      |

## 後續階段（不在 Build 範圍）

- Producer release：`pnpm release:cut` 與 `pnpm release:finish` 屬對外動作，需另行授權。發版會同時改變 `ui.foson.co` 的 Storybook 外觀。
- Starter 金絲雀：`arkite-admin-starter` 沒有自訂主題，升版後公開站 `starter.foson.co` 會直接換成新觀感；這是另一個 repository 的對外變更，需另行授權（待問 Q4）。
- Consumer adoption：各 consumer 在自己的 repository 以 child change 追蹤升版與目視確認；producer 發版不等於 consumer 已採用。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                        | 受影響下游             |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1        | 2026-12-04 | 初版                                                                                                                                                                                                                                                                                        | —                      |
| 2        | 2026-12-04 | 閘門 B 通過（Wilson）。Proposal revision 2：AC-01、AC-38 行為不變的措辭修訂。裁決：觀感確認；選中／連結／focus／hover 訊號另開 change `2026-12-04-interaction-signals`，松煙等它完成再發版；!20 先單獨發 0.24.0，本 change 與互動訊號一起發 0.25.0；push 並開 MR；既有問題另開 GitHub issue | `ac-status.json` AC-38 |
