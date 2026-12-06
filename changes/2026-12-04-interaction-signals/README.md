# 互動訊號：主色變成墨色後，讓「選中」「可互動」「focus」「hover」重新成立

```yaml
title: 互動訊號（focus 指示達 3:1、墨色主色的 hover、目前位置與連結的非顏色訊號）
status: deployed
revision: 5
lifecycle: full
owner: arkite-ui
depends_on: [2026-12-04-default-theme-soot]
related_issues: ['foson-co/arkite-ui#18', 'foson-co/arkite-ui#20']
implementation_commits:
  [
    89a602f,
    394d815,
    ff5aee3,
    cba5b55,
    4fa1ec2,
    bf6bbee,
    c610e1b,
    4f9baab,
    5a5ff20,
    421c33d,
    0fbf12f,
    acd2de0,
    8f58798,
    d9d9d72,
    03048ce,
    d767231,
    64cbe57,
    a3ce252,
    08768e7,
    8ee0f6a,
    b0d3fd7,
    d6c1e62,
    792913e,
    906bfeb,
  ]
```

狀態：**已發佈於 0.24.0**（2026-12-06，tag `v0.24.0`，見 `05-release.md`）。歷程：五輪獨立驗證（round-01 到 round-04 FIX、round-05 SHIP，verified `f60b6f2`）；**閘門 B 已通過**（Wilson，2026-12-06：「都依照你的建議處理」）。裁決：接受 AC-11／AC-12 的 rev 5 補記 F-4 範圍註記（品牌色設在 `<body>` 子元素上不在範圍，hover 3.83:1 為已知限制）；品牌色支援位置定為 `:root`／`html` 層級；#20 排在 0.24.0 之後優先處理；round-05 O-1 措辭不另驗、下次改文件時補；對照頁目視確認。47/47 AC 通過；AC-42 已由 MR !24 pipeline 3160192100 驗證（另修兩項 CI 失敗：792913e changeset:check 淺層 clone、906bfeb 驗收腳本 innerHTML）。發版：與松煙、tree-shaking 一起發 0.24.0。

閘門 A 紀錄：**閘門 A 已通過**（Wilson，2026-12-04：「都依照你的建議處理」）。D1 到 D19 全數採納建議；待問 Q1 到 Q5 採建議：Q1 先以方向 A（墨色標記）實作，S4 後出 A 與 A′（導覽用赭色）的真實截圖再定；Q2 `createTheme()` 主題的 focus 對比接受並文件化，自動加深另案；Q3 接受 `violet.css` 不還原互動訊號；Q4 另開 MR；Q5 七個既有問題已開在 GitHub（#9 到 #15）。跨 change 確認：D8 取代松煙 AC-29 的一部分、D17 使松煙 AC-39 之後不再逐元素成立，均已同意。

**revision 2（2026-12-05）**：Wilson 裁決「都依照你的建議處理」——Q1 定案方向 A；Navbar 的目前位置標記改貼 Navbar 底緣；主要按鈕 hover 放棄自適應公式，改為只修預設主題 light、其他主題逐字不變（機制經實證選定為 container style query 加內部探針屬性，見 Proposal D8 與附錄 A.5）；AC-04、AC-05、AC-10、AC-30、AC-33 的措辭依各切片回報修訂；目標版本 0.24.0。Proposal、Design、Plan 都升為 revision 2。新的待問 Q6 到 Q12 **尚未裁決**（見下）。

**發版裁決（2026-12-04）**：松煙 MR !21 已先合併進 `main`（另有 !20、!22）。Wilson 決定不單獨發 !20，等本 change 完成後一次發 **0.24.0**（tree-shaking＋松煙＋互動訊號＋CopyButton 修正）。因此 Plan／Design 中凡寫 `v0.24.x → v0.25.0`、「預計 0.25.0」之處，一律以 `v0.23.x → v0.24.0` 為準；`MIGRATION.md` 現有的松煙段落標題也要在 S6 一併改正。分支 `feat/interaction-signals` 已 rebase 到含松煙的 `main`（`8de6c96`）。

來源：Wilson 於松煙 change 閘門 B 的裁決（2026-12-04）——選中、連結、focus、hover 訊號合成一個 change 處理；松煙不單獨發版，等本 change 完成後用同一個 minor 一起發（當時寫「預計 0.25.0」，已由上面的發版裁決改為 0.24.0）。

分級為 Full path 的理由：`@arkite-ui/core` 是所有 Ark 前端共用的套件；本 change 改的是公開的視覺與無障礙契約（全部 preset 的 focus 外觀、`--color-primary-hover` 的語意、多個元件的選中外觀與 `aria-current`），會隨套件發版並需要 consumer 採用，屬 lifecycle 所列的「shared package、公開契約、production rollout」。不新增任何匯出或 token（revision 2 的 hover 機制在樣式表新增一個內部註冊屬性，見 Q11）。

`related_issues`：revision 5 起列入 #18（本 change 一併修正並關閉）。GitHub issue #5、#6、#7、#8 是松煙驗證時記下的既有問題，僅供對照，明確不在本 change 範圍。

## 階段文件

| 階段     | 文件             | 狀態                                              | 備註                                                                                                                                                                 |
| -------- | ---------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proposal | `00-proposal.md` | revision 5，Q1 到 Q14 全數裁決                    | 問題與量測、盤點、三個方向（已定 A）、決策點 D1 到 D19、AC-01 到 AC-47、待問 Q1 到 Q14、hover 機制的實證（附錄 A.5）                                                 |
| Design   | `01-design.md`   | revision 5                                        | 依 Proposal revision 5；3.2 hover 改為 container style query、3.3 Navbar 貼底緣、Tree 標記 `accent-foreground`、Navbar 連結的 span 與 focus 外框                     |
| Plan     | `02-plan.md`     | revision 5                                        | 依 Design revision 5；S0 到 S7 加 S4b、S5b（含 Q13、Q14），readiness check 與建議順序                                                                                |
| Build    | `03-build.md`    | S0 到 S7 完成                                     | `based_on_*` 為 revision 5；S3（`4f9baab`）與 S5b（`5a5ff20` 到 `ba4ecd7`）已合入；S6（`acd2de0`）文件、遷移、changeset；S7 證據第一版；全部 AC 的收斂比對在 S7 一節 |
| Verify   | `04-verify/`     | round-03 FIX（F-3）→ revision 5 修正，待 round-04 | Q1 對照頁（`q1-marker/`）；`evidence/` 是 S7 實作者的第一版（AC-33 PASS），正式證據由獨立驗證者重跑                                                                  |
| Release  | `05-release.md`  | 完成：0.24.0（2026-12-06）                        | `v0.24.0`／`14739b2`、tag pipeline 3160457157、npm 2FA 核准、GitHub 鏡像、starter 金絲雀、網站確認                                                                   |

## 待問 Q6 到 Q12（revision 2 新增；revision 3 已全數採建議裁決）

證據與完整選項見 Proposal 第 7 節。下表保留提問當時的文字；裁決結果見修訂紀錄 revision 3 與 Proposal 文末摘要。Q13、Q14 是 S4b 的新發現，同時裁決。

| #   | 問題                                                                                                                                                                         | 證據                                                                     | 建議                                          | 擋住       |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------- | ---------- |
| Q6  | Tree 選取標記在 violet／neutral／ocean／forest 對 `accent` 底只有 1.02 到 2.89:1（預設 13.92／12.37）。(a) 對比只限預設主題；(b) 標記改 `accent-foreground` 色；(c) 接受現狀 | `03-build.md` S5；`accent-foreground` 對 `accent` 十個主題 4.65 到 14.25 | (b)                                           | S5b、AC-29 |
| Q7  | 三個「今天」文字鈕要不要加 focus 外框（附錄 B／D7 與 Design 3.4 revision 1 矛盾）                                                                                            | `03-build.md` S5 偏差 2                                                  | 依 D7 不加；Design 3.4 已改正                 | S5b        |
| Q8  | `link` 文字色在部分 preset 不到 4.5:1（violet dark 3.84／3.57、ocean light 4.46、forest light 4.41／4.49），既有性質                                                         | `03-build.md` S5                                                         | 另開 GitHub issue（需授權）                   | 無         |
| Q9  | `CopyButton` 的 `link` variant 仍有按鈕的高度與內距（40px、16px）                                                                                                            | `03-build.md` S5                                                         | 併入本 change，新增 AC-47                     | S5b        |
| Q10 | AdminLayout classic 搭配 `renderLink` 時內層按鈕已有 `aria-current`，consumer 再設會有兩層                                                                                   | `03-build.md` S4                                                         | AC-20 不改，Design 3.3 的文件說明依版面分開寫 | S6 的文件  |
| Q11 | hover 機制需要內部註冊屬性 `--arkite-primary-hover-probe`（不是 token），是否接受                                                                                            | Proposal 附錄 A.5：沒有它，Next 的壓縮會讓修正無聲失效，或要放棄 AC-16   | 接受                                          | S3         |
| Q12 | `createTheme()` 品牌色在松煙基準就有 hover 文字對比不到 4.5:1（1187／8192，ark-crm dark 4.04、mutant-go dark 4.41），AC-13 已縮到五個 preset                                 | Proposal 附錄 A.7                                                        | 另開 GitHub issue（需授權），不在本 change    | 無         |

## 與松煙 change 的關係

- 本 change 的「前」是松煙完成時的狀態（分出點 `ea1832a`），不是 `v0.23.1`。
- 松煙的 AC-39（加上 `violet.css` 後逐元素等於 0.23.1）是在松煙的 commit 上驗證的。本 change 之後，focus 外觀、連結底線、目前位置標記是元件層的變更，`violet.css` 不會還原它們（Proposal D17、待問 Q3）。松煙的 `04-verify/` 不重跑、不覆寫。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                                                                           | 受影響下游                                                                                                                                                                             |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | 2026-12-04 | 初版                                                                                                                                                                                                                                                                                                                                                                                                                           | —                                                                                                                                                                                      |
| 2        | 2026-12-05 | Wilson 2026-12-05 裁決：Q1＝A；Navbar 標記貼底緣；hover 只修預設主題 light（新機制，AC-11 到 AC-18 重寫、新增 AC-46、D9 取消）；AC-04、AC-05、AC-10、AC-30、AC-33 措辭修訂；AC-13 縮小範圍（基準就不成立）；版本 0.24.0；新增待問 Q6 到 Q12                                                                                                                                                                                    | Design、Plan → revision 2；Build：S3 重做、S4 的 Navbar 部分重做（S4b）、S5 視 Q6／Q7／Q9 補做（S5b）、S6／S7 調整；`03-build.md` 的 `based_on_*` 需重新確認                           |
| 3        | 2026-12-05 | Wilson 裁決 Q6 到 Q14 全數採建議：Tree 標記用 `accent-foreground`；今天文字鈕不加 focus；`CopyButton` link 盒子併入（AC-47）；`aria-current` 文件分開寫；接受內部 hover 探針屬性；Navbar 連結包 `<span>` 並改用緊貼 focus 外框；#16、#17 另開 GitHub issue                                                                                                                                                                     | Design 3.3／3.4、S3、S5b、S6                                                                                                                                                           |
| 4        | 2026-12-05 | Verify round-02 F-2，Wilson 核准：與預設加深式 `color-mix(in oklab, var(--color-primary) 88%, black)` 同色的 `:root` hover 覆寫無法被偵測（預設主題 light 仍提亮），AC-16 排除此情況並記為 D8 的已知限制，機制修正延至 GitHub #18；四處文件的補救改為「品牌色設在 `--primary`／`createTheme()`，一定要直接設 `--color-primary` 時同時設 `--primary`」                                                                          | Design、Plan → revision 4；Build：文件與 `primary-hover.style.test.tsx` 三個常駐測試                                                                                                   |
| 5        | 2026-12-06 | Verify round-03 F-3，Wilson 核准改機制並在本 change 關閉 GitHub #18：提亮的條件改為比較**實際畫出的主色**（新增內部註冊屬性 `--arkite-primary-probe`，設在 `<body>`，須等於 `hsl(var(--primary))`），不再只看 `--primary` 變數；品牌色直接設在 `--color-primary`（`:root`、`@theme`、`@layer base`、在 `styles.css` 之前）一律加深。AC-16 的排除縮小為「實際畫出的主色是預設墨色時」；四處文件移除 revision 4 的補救與位置規則 | Design 3.2／I-12、Plan → revision 5；Build：`index.css` 機制、`primary-hover*.test` 常駐測試、四處文件；Verify：AC-11、AC-12、AC-16、AC-46 的 hover 建置路徑與 round-03 `adv/*` 需重跑 |
