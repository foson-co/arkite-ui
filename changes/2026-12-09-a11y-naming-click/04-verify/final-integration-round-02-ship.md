# 0.26.0 跨 change 最終整合驗證 round-02：SHIP

verdict: SHIP

- 被驗證 commit：`0e3bd94`（`feat/0.26`；`7093dc6` 已併入 round-01 的 `f5ee7eb`）
- 驗證者：與 round-01（`final-integration-fix.md`）同一位獨立 agent
- 範圍：round-01 F1 的修正，以及修正後四份 changeset 與 `MIGRATION.md`「v0.25.x → v0.26.0」整節的一致性

## 改動範圍

`git diff --stat f5ee7eb 0e3bd94` 只有 `.changeset/a11y-naming-click.md`、`.changeset/a11y-remaining.md`、`MIGRATION.md`，共 3 檔、+4／-4 行。產品程式碼與測試沒有改動，因此沒有重跑 round-01 的測試套件，那兩輪 CI 形式執行的結果仍然有效。

## F1：已修

| 檢查                                                     | 結果                                                                                                                                                                   |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grep -n "separate change" .changeset/a11y-remaining.md` | 不命中                                                                                                                                                                 |
| `grep -n "在地化由另一個 change 處理" MIGRATION.md`      | 不命中                                                                                                                                                                 |
| `.changeset/a11y-remaining.md` 第 7 行                   | 改成：關閉鈕文字不屬於本段；同版改讀新的 `alert.dismiss`（"Dismiss"／「關閉」），請見 api-extensions 那段。與 `api-extensions.md:20` 一致                              |
| `MIGRATION.md` D 小節第 1 列                             | 改成：同版改讀 `alert.dismiss`（英文「Dismiss」、zh-TW「關閉」），並指向 API 擴充小節第 14 列。與 B 第 14 列、B「需要你處理」中的 `toast.close` → `alert.dismiss` 一致 |
| round-01 觀察 3（「No … locale key changes」與 B 並列）  | 一併修掉：A、D 的開頭改為「… of its own」，D 另註明本版新的 locale 鍵來自 api-extensions                                                                               |

## 重新通讀四份 changeset 與 MIGRATION v0.26.0 整節

除 F1 外，沒有發現互相矛盾的地方。對照的重點：

- `ConfirmDialog`：A 寫 `alertdialog`；B 寫標題改為 `<h2>`。兩者沒有衝突。
- `CollapsibleSection`：A 寫「展開時才有 `aria-controls`」，這是沒有 `keepMounted` 時的行為；B 寫加了 `keepMounted` 後一直保留，並寫名稱只剩標題、說明改走 `aria-describedby`。兩者互補。
- `DataTable` `stickyHeader="page"`＋`wrapperProps`：C changeset、C 第 2 列、B 第 4 列都寫「`tabIndex`／`role`／`aria-label`／`aria-labelledby` 不套用並警告」，說法一致。
- `TenantSwitcher`／`DateRangePicker`：D 寫 disclosure 語意與彈出層命名；B 第 17 列寫屬性改落在 trigger。兩者描述的面向不同，不衝突。
- `Alert`：D 寫 role 的改變；B 寫 `alert.dismiss` 與 `headingLevel`。修正後兩段一致。
- 開頭的宣稱：A、D 寫「of its own」；C 寫「新增 props／型別／hook」；B 寫「型別層級的 breaking」。這幾種說法可以並存，不互相否定。

## 命令

| 命令                              | 結果                                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`               | 通過                                                                                                       |
| `pnpm verify-changesets`          | Passed 6、Warned 3、Failed 0（與 round-01 相同的發版前警告：`.npmrc`、待處理 changeset、版本等於最新 tag） |
| `pnpm changeset status --verbose` | 4 個 changeset 都是 minor，`@arkite-ui/core` → 0.26.0；沒有 major／patch                                   |
| `pnpm build`                      | 通過；之後 `git status --porcelain` 為空（`llms.txt`／`llms-full.txt` 等生成檔與 commit 一致）             |
| `check-changes changes`           | 15 個 lifecycle change，0 錯誤                                                                             |

## 未驗證範圍

同 round-01（螢幕閱讀器、Safari／Firefox、本機無法執行的 react19 job、釘 SHA 的 frontend-compliance、publish job）。

## 裁決

**SHIP**。0.26.0 整合分支可進閘門 B／開 MR。
