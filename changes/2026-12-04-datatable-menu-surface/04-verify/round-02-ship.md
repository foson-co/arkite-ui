# Round 02 — SHIP（局部重驗 F-1）

- 被驗證內容：round 01 的 `c871b9a` 加上本輪修正（同一個 commit）。
- 執行者：orchestrator（非原實作者；本輪修正由 orchestrator 所寫，因此只以可執行證據為準，不做主觀判定）。

## F-1：測試檔被打進 npm tarball — 已解

修法：`src/styles/color-utilities.test.ts` 移到 `src/theme/color-utilities.test.ts`（`src/theme` 不在 `package.json` 的 `files`），檔內 `ENTRY` 路徑改為 `../styles/index.css`。

證據：

```
$ npm pack --dry-run 2>&1 | grep -c "test"
0
$ pnpm vitest run --project unit src/theme/color-utilities.test.ts
Tests  2 passed (2)
```

突變：把 `DataTable.tsx` 的一處改回 `bg-popover`，同一條測試轉紅並列出 `bg-popover (components/data-table/DataTable.tsx)`；已還原。

## 其他

- `pnpm lint`、`pnpm typecheck`、`pnpm format:check`、`check-changes changes/`：通過。
- AC-01 到 AC-04 沿用 round 01 結論（產品程式碼未變）。
- round 01 的觀察（style 測試只跑預設 light、掃描的假陰性）未處理，維持觀察。
