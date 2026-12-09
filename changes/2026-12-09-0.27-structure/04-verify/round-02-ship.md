# Verify round 02 — O1 修正（AC-55 字面成立）

日期：2026-12-09。對象：round-01 觀察 O1（沒有 badge 時 `TabsTrigger` 的 `aria-describedby` 和 v0.26.0 不逐字相同：屬性順序、空字串被移除、重複 token 被去重）。

依 change-lifecycle「驗收後的 bug」規則：回 S3 修 + 補回歸測試，不重過閘門 A。

## 修正

- `src/components/tabs/Tabs.tsx`：不再解構 `aria-describedby`；只在有 badge 時於 `{...props}` 之後覆寫為 `mergeDescribedBy(consumer, badgeId)`。沒有 badge 時 consumer 的屬性原樣、原位傳遞。
- `.changeset/structure-0-27.md`、`MIGRATION.md`：移除「屬性移到最後」的說明，改為「沒有 badge 時與 0.26 逐字相同」。

## 回歸測試

`src/components/tabs/Tabs.acceptance.test.tsx`：round-01 記錄 O1 的兩個測試（「order aside」只比屬性集合、「edge」斷言被移除／去重）改為：

- `AC-55 <variant>: the whole scene is byte-identical to v0.26.0`（4 種 variant／orientation，含 consumer `aria-describedby` 後面還有其他 props 的情境）
- `AC-55 edge: without a badge aria-describedby="" and "x  x" are kept as given (v0.26.0)`

突變：把 `Tabs.tsx` 還原成修正前 → 上述 5 個測試失敗（`Tests 5 failed | 15 passed`）；套回修正 → 全過。

## 裁決

SHIP。AC-55 由 PASS（附觀察）改為 PASS。O2–O4 維持觀察。
