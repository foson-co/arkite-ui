# 每元件 ESM 拆檔：讓 consumer 能 tree-shake 並依 route 拆 chunk

```yaml
title: 每元件 ESM 拆檔（tree-shaking 與 route 級 code splitting）
status: deployed
revision: 3
lifecycle: full
owner: arkite-ui
depends_on: []
related_issues:
  - github:foson-co/arkite-ui#4
implementation_commits: [dcd09f0]
```

狀態：**已發佈於 0.24.0**（2026-12-06，tag `v0.24.0`，見 `05-release.md`）。AC-29 已以 registry tarball 驗證，32 條 AC 全數通過。歷程：四輪獨立驗證皆 SHIP；閘門 B 已由 Wilson 裁決（2026-11-30）；實作 commit `dcd09f0`，MR !20 pipeline 3152072148 全數通過（AC-21），已合併。

閘門 A 裁決（Wilson，2026-11-30，「依照建議處理」）：待決策項全數採建議值——D1 不加子路徑 export；D5 閘門含全部 runtime export 的 optional peer 隔離矩陣；D6 門檻 15,000／16,000／100,000／24,000 gzip bytes；D7 minor；D10 每個 MR 與 main 都跑；F1（CJS toast store 重複）另案追蹤、不併入本 change；F2 本次不做。

## 階段文件

| 階段     | 文件             | 狀態                         | 備註                                                                                               |
| -------- | ---------------- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 3，已核准           | 問題、現況證據、範圍決策、AC-01 到 AC-32、資安標注                                                 |
| Design   | `01-design.md`   | revision 3，已確認           | 依 Proposal revision 3                                                                             |
| Plan     | `02-plan.md`     | revision 2，已確認           | 依 Design revision 3；新增 S7                                                                      |
| Build    | `03-build.md`    | S1–S5、S7 完成，尚未 commit  | MR pipeline 未實跑                                                                                 |
| Verify   | `04-verify/`     | round-01 到 round-04 皆 SHIP | 逐條 AC 結果在 `ac-status.json`                                                                    |
| Release  | `05-release.md`  | 完成：0.24.0（2026-12-06）   | `v0.24.0`／`14739b2`、tag pipeline 3160457157、npm 2FA 核准、GitHub 鏡像、starter 金絲雀、網站確認 |

## 後續階段（不在本次 Build 範圍）

- Producer release：`pnpm release:cut` 與 `pnpm release:finish`，屬對外動作，需另行授權。
- Starter 金絲雀：`arkite-admin-starter` 升版與重新部署，是另一個 repository 的對外變更，需另行授權。
- Consumer adoption：mutant-go Play 升版並移除 workaround，由該 repository 的 child change 追蹤。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                               | 受影響下游                                    |
| -------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 1        | 2026-11-30 | 初版                                                                                                                                               | —                                             |
| 2        | 2026-11-30 | Proposal revision 2：full／motion 門檻收緊為 77,000／16,600（Wilson 核准）。Verify round-01 為 SHIP；因門檻修訂回到 Build，待 round-02 局部重驗    | Design r2、閘門腳本、文件                     |
| 3        | 2026-11-30 | Proposal revision 3：CJS toast store／locale context 重複併入本 change（AC-30 到 32，AC-16 修訂；Wilson 核准）。Round-02 為 SHIP；回到 Build 做 S7 | Design r3、Plan r2（S7）、閘門腳本、changeset |
