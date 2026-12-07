# Hover 訊號：子樹品牌色、`createTheme()` 的 hover 對比、次要按鈕的 hover、gradient

```yaml
title: Hover 訊號（子樹品牌色的 primary hover、createTheme() hover 對比、secondary／outline／ghost hover、gradient variant）
status: complete
revision: 6
lifecycle: full
owner: arkite-ui
depends_on: [2026-12-04-interaction-signals]
related_issues:
  [
    'foson-co/arkite-ui#20',
    'foson-co/arkite-ui#13',
    'foson-co/arkite-ui#9',
    'foson-co/arkite-ui#17',
  ]
implementation_commits:
  [
    '9a06c06',
    '4467c92',
    'bc81c48',
    'a5b1fca',
    '94c5e87',
    '397a6f5',
    '78d786a',
    '633305c',
    'f020025',
    '979b5ed',
    'b38409a',
  ]
```

狀態（rev 6，2026-12-07）：**built — S10（`b38409a`）完成，等待 verify round-05**。閘門 A rev 6 已通過（使用者，2026-12-07，選「`<body>` 比照 `<html>`」）：`applyTheme(theme, document.body)`／`applyDarkTheme(theme, document.body)`（`el === el.ownerDocument.body`）與 `<html>` 相同，不寫三個 `--color-*`，行為回到 0.24.0；文件寫明子樹主題要套在 `<body>` 內的元素、portal 不在子樹內、子樹只換三個 primary 值。改寫 D20、AC-12、AC-17、AC-30 (g)、AC-32 (g)，新增 AC-41（共 41 條）；Design rev 6、Plan rev 6（S10）隨同確認。全套閘門通過；驗證者的 `r03-docs.test.ts` round-04 兩項因文件措辭改為「`<body>` 內的元素」而失敗，屬預期。下一步：verify round-05。

前次狀態（rev 5，2026-12-07）：**built — S9（`979b5ed`）完成，等待 verify round-04**。閘門 A rev 5 已通過（使用者，2026-12-07，選「由 applyTheme 自己寫好」）：`applyTheme(theme, el)`／`applyDarkTheme(theme, el)` 套在 `<html>` 以外的元素時，於 inline 寫入 `--color-primary`、`--color-primary-foreground`、`--color-primary-hover-mix` 三個字面值；子樹不再需要 consumer 的 CSS 寫法，rev 4 的四行寫法不保留。改寫 D19、D20、AC-06、AC-17、AC-30 (g)、AC-32 (g)、AC-36–AC-38，新增 AC-39、AC-40；`<html>` 上的行為與公開簽章不變。Design rev 5、Plan rev 5（S9）隨同確認。全套閘門通過；驗證者的 `r03-docs.test.ts` 因文件不再含四行寫法而失敗，屬預期。下一步：verify round-04。

前次狀態（rev 4，2026-12-07）：**built — S8（`78d786a`）與追加的 O-1（`633305c`）、O-3（`f020025`）完成，等待 verify round-03**。閘門 A rev 4 已通過（使用者，2026-12-07，照建議）：子樹整套重新解析寫法改為 `--primary-hover-mix: initial` 加帶 `0 0% 0%` fallback 的四行版本，AC-30 (g)、AC-32 (g)、AC-37 字面同步，新增 AC-38；只改文件寫法與 AC、加回歸測試，`src` 程式邏輯與 `createTheme()`／`applyTheme()`／`index.css` 輸出不變。O-1、O-3 為使用者同意的 Gate B 預先裁決，不改 AC。下一步：verify round-03。

前次狀態（rev 3）：**built — S6（`94c5e87`）、S7（`397a6f5`）完成，等待 verify round-02**。閘門 A 已重新確認（使用者，2026-12-07，照推薦）：D17 = A（混色方向在 `:root` 解析成繼承值 `--color-primary-hover-mix`，宣告在一般 `:root` 區塊、不放 `@theme`、不加進 `ThemeTokens`），D18–D20 照建議，新增 AC-35／36／37 與 rev 3 修訂的 AC 一併通過；Design rev 3、Plan rev 3 隨之確認（approved → designed → planned → implementing → built）。下一步：verify round-02。

以下為閘門 A 前的紀錄：Verify round-01 判 FIX（`04-verify/round-01-fix.md`）：FIX-1 是契約錯誤（逐元素重算時混色方向在元素自己身上解析，light 頁面巢狀 `.dark` 內的主要按鈕 hover 掉到 AA 以下，`#2563eb` 4.08:1），依回退規則「架構或契約錯誤」回到 Design，並因新增 AC 與決策回到閘門 A：只需確認 Proposal rev 3 的 D17–D20（建議 D17 = A：方向在 `:root` 解析成繼承值 `--color-primary-hover-mix`）與新增／改寫的 AC；其餘 rev 2 決策維持。FIX-2（`DefaultDark` story 畫成 light）是純實作 bug，Plan S7 可不等閘門 A 先做。通過後依序 approved → designed → planned → implementing（S6、S7）→ verify round-02。

前次狀態：**閘門 A 已通過**（Wilson，2026-12-07：「都照建議」）。D1 採 B（#20 逐元素重算，Wilson：「完整修」），S0 超出 D2 效能預算時預先同意退回 A；D2–D11、D14–D16 採建議值；D8、D14 跨 change 契約變更同意（修訂松煙 AC-19 與互動訊號對應 AC）；D12／D13 改為 G3：`gradient` 標棄用、0.25.0 起等同 `primary`、dev 警告一次、1.0 移除，ark-crm（16 檔 22 處）與 ark-harvest（1 處）發版後配合替換，替換屬對外動作另行授權（rev 2）。Q3 consumer 重跑 `theme apply` 的 MR 發版後另行授權。開工順序：本 change 先實作，contrast-focus 於本 change 合入後 rebase。

Full path 理由：改 shared package 的公開視覺契約與公開型別（`ThemeTokens` 新增選用 key、新 token `--color-secondary-hover`、`createTheme()` 輸出改變），影響所有 consumer，並要求已提交 `arkite-theme.css` 的 consumer 重跑 `arkite-ui theme apply`；隨 0.25.0 發版。

分支：`feat/a11y-0.25`（base `main` `1b6b106`，0.24.0 已發佈）。同批還有 `2026-12-07-contrast-focus`（B）、`2026-12-07-a11y-semantics`（C）、`2026-12-07-legacy-preset-radius`（D）。實作順序：本 change 先、B 後；與 B 的衝突點見 `01-design.md` 第 9 節。

## 階段文件

| 階段     | 文件             | 狀態          | 備註                                                                                                                                                                                                                                                                                                                                                                                             |
| -------- | ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Proposal | `00-proposal.md` | revision 6    | 四個 issue 的現況與落差、D1–D20、AC-01–AC-41、附錄 A 量測（含 spike 與 rev 3 FIX-1 實驗）                                                                                                                                                                                                                                                                                                        |
| Design   | `01-design.md`   | revision 6    | 契約、不變量 I-1–I-15、CSS 機制（3.7 FIX-1 方案比較、3.8 子樹重新解析寫法、3.9 `applyTheme(theme, el)` 寫子樹主色）、token、失敗語意、測試策略、與 B 的衝突                                                                                                                                                                                                                                      |
| Plan     | `02-plan.md`     | revision 6    | S0 spike、S1–S5 垂直切片、S6（FIX-1）、S7（FIX-2）、S8（FIX-3）、S9（FIX-4）、S10（FIX-5）、readiness check                                                                                                                                                                                                                                                                                      |
| Build    | `03-build.md`    | S1–S10 完成   | 分支 `feat/hover-signals`；S0 判定方案 B（restyle 2.03 倍）；S6、S7 修正 round-01 FIX；S8（＋O-1、O-3）修正 round-02 FIX-3；S9 修正 round-03 FIX-4；S10 修正 round-04 FIX-5                                                                                                                                                                                                                      |
| Verify   | `04-verify/`     | round-05 SHIP | `round-01-fix.md`：32／34 PASS（FIX-1、FIX-2）；`round-02-fix.md`：37／37 依文字 PASS，FIX-3 為規格錯誤；`round-03-fix.md`：38／38 依文字 PASS，FIX-4 為子樹寫法依賴 cascade 順序；`round-04-fix.md`：40／40 依文字 PASS，FIX-5 為 `<body>` 上填色與 hover 對不上；`round-05-ship.md`（60361ba，驗證 04a91a9）：41／41 PASS；orchestrator 複跑 apply-theme unit 11、primary-hover style 207 全綠 |
| Release  | —                | 尚未開始      | 0.25.0 整批發版                                                                                                                                                                                                                                                                                                                                                                                  |

## Revision 歷史

- rev 2（2026-12-07）：閘門 A 將 #9 改為 G3（`gradient` variant 棄用、等同 `primary`）。
- rev 3（2026-12-07）：verify round-01 FIX-1。混色方向改在 `:root` 解析（D17–D20），新增 AC-35–AC-37、改寫 AC-02／08／11／12／15／30／32；Plan 加 S6（FIX-1）、S7（FIX-2）；狀態由 `built` 回退為 `proposed`（待閘門 A 重新確認）。
- rev 3 閘門 A 通過（2026-12-07，使用者照推薦）：D17 = A、D18–D20 採建議值，AC-35–AC-37 與 rev 3 修訂的 AC 確認；Design rev 3、Plan rev 3 隨同確認。狀態 `proposed` → `approved` → `implementing`（S6、S7）。
- rev 3 Build（2026-12-07）：S6（FIX-1）`94c5e87`、S7（FIX-2）`397a6f5`，全套閘門通過；狀態 `implementing` → `built`。
- rev 4（2026-12-07）：verify round-02 FIX-3。子樹整套重新解析寫法改為四行版本（`--primary-hover-mix: initial`、`var()` 帶 `0 0% 0%` fallback），新增坑 15、AC-38、Design I-14／3.8、Plan S8；改寫 D19、AC-12、AC-30 (g)、AC-32 (g)、AC-37。
- rev 4 閘門 A 通過（2026-12-07，使用者照建議）：只改文件寫法與 AC、加回歸測試，`src` 程式邏輯不動；Design rev 4、Plan rev 4 隨同確認。狀態 `built` → `approved` → `implementing`（S8）。
- rev 4 Build（2026-12-07）：S8（FIX-3）`78d786a`；追加 O-1 `633305c`、O-3 `f020025`（使用者同意的 Gate B 預先裁決）；全套閘門通過；狀態 `implementing` → `built`。
- rev 5（2026-12-07）：verify round-03 FIX-4。子樹寫法第三次出問題（inline 時 `initial` 被 `applyTheme()` 刪、主題 CSS 排後時 `.dark` 蓋掉 `initial`，violet 3.73），根因是依賴 cascade 順序。新增坑 16；D20 改為 `applyTheme(theme, el)` 在 `<html>` 以外的元素寫三個 `--color-primary*` 字面值；D19 改為用 `applyTheme(theme, el)`、純 CSS 設三個字面值，不保留四行寫法；改寫 AC-06、AC-12、AC-17、AC-30 (g)、AC-32 (g)、AC-36–AC-38，新增 AC-39、AC-40；Design I-8、I-14、新增 I-15、3.9；Plan S9。
- rev 5 閘門 A 通過（2026-12-07，使用者選「由 applyTheme 自己寫好」）：Design rev 5、Plan rev 5 隨同確認。狀態 `built` → `approved` → `implementing`（S9）。
- rev 5 Build（2026-12-07）：S9（FIX-4）`979b5ed`；全套閘門通過；狀態 `implementing` → `built`。
- rev 6（2026-12-07）：verify round-04 FIX-5。rev 5 在 `<body>` 也寫三個 `--color-primary*`，但樣式表從不重新宣告 `<body>`，填色換成主題、hover 仍是頁面的（黑字 1.21）。新增坑 17；改寫 D20、AC-12、AC-17、AC-30 (g)、AC-32 (g)，新增 AC-41；Design I-8、I-15、3.3、3.9、C-10；Plan S10。
- rev 6 Gate A 通過（2026-12-07，使用者選「<body> 比照 <html>」）：Design rev 6、Plan rev 6 隨同確認。狀態 `built` → `approved` → `implementing`（S10）。
- rev 6 Build（2026-12-07）：S10（FIX-5）`b38409a`；全套閘門通過；狀態 `implementing` → `built`。
