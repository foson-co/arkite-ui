# 02 Plan：已棄用 JS preset 的 radius 解析位置

revision: 1
based_on_design_revision: 1

閘門 A 選定 D1 後，沒選的那組 slice 標「不採用」。兩組不會同時實作。

## Baseline（實作者開工前記錄於 `03-build.md`）

`pnpm test`、`pnpm lint`、`pnpm typecheck`、`pnpm size`、`node scripts/verify-tree-shaking.mjs`、`pnpm vitest run --project style-browser src/theme/radius.style.test.tsx`。另以 base `1b6b106` 執行一次 0.24.0 的探針，保存輸出作為 AC-01 的對照：

```bash
node changes/2026-12-04-default-theme-soot/04-verify/acceptance/r02-preset-probe.mjs "$PWD"
```

（探針寫死 `@tailwindcss+node@4.2.1` 路徑，且讀 `dist/`，執行前先 `pnpm build`。）

## 方案 B（建議）

### Slice B1：文件限定語與鎖定測試

一片完成，從「preset 的實際輸出」到「consumer 讀到的文件」。

| 檔案                                          | Symbol／位置                                            | 修改                                                  |
| --------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------- |
| `src/tailwind-preset.compile.test.ts`（新增） | —                                                       | Design 第 3 節的鎖定測試；同檔加 I-1 的 C／B 輸出斷言 |
| `src/tailwind-preset.test.ts`                 | `describe('tailwind preset radius scale')` 之外新增     | I-3：`theme.extend` 非 radius key 不變                |
| `DESIGN.md`                                   | Spacing, radius, elevation → Radius 條目                | AC-05 的限定語                                        |
| `llms-full.txt`、`llms.txt`                   | 生成檔                                                  | `pnpm generate:llms` 重新生成，不手改                 |
| `README.md`                                   | 「### 2. Tailwind Configuration (v4)」的 JS preset 段落 | AC-06                                                 |
| `src/stories/docs/ThemeSystem.mdx`            | `violet.css` `.dark` 那一條                             | AC-06 的限定                                          |
| `.changeset/<name>.md`（新增）                | —                                                       | patch；只描述文件更正與 preset 行為的說明             |

不動：`src/tailwind-preset.ts`、`src/styles/**`（含 `violet.css`）、`MIGRATION.md`。

順序：先寫鎖定測試（對 base 應直接通過，證明描述的是現狀）→ 改文件 → 重新生成 llms → changeset。

完成定義：AC-01、AC-02、AC-03、AC-04、AC-05、AC-06、AC-07 全部有證據；`git diff --stat` 不含 `src/tailwind-preset.ts` 與 `src/styles/`。

Rollout／rollback：隨 0.25 發佈；revert 單一 commit。

可並行：與 A／B／C change 可並行開發；合併時 `DESIGN.md` 可能與 `2026-12-07-hover-signals`、`2026-12-07-contrast-focus` 衝突，衝突解完後一律重跑 `pnpm generate:llms`，不手動合併 `llms-full.txt`。

## 方案 A（替代）

### Slice A1：preset 改在 `:root` 解析

| 檔案                                          | Symbol                                                           | 修改                                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `src/tailwind-preset.ts`                      | `arkiteConfig.theme.extend.borderRadius`、`arkiteConfig.plugins` | Design 第 4 節；運算式抽成模組內常數                                                                      |
| `src/tailwind-preset.test.ts`                 | 同步測試                                                         | 改為比對 `addBase` 輸出的運算式與 `@theme`；I-3                                                           |
| `src/tailwind-preset.compile.test.ts`（新增） | —                                                                | 接法 A：`:root` 有三個宣告、utility 讀 `var(--radius-*)`、沒有循環變數；接法 B／C：AC-01、AC-14           |
| `src/styles/index.css`                        | `@theme` radius 段註解                                           | 「Keep in sync with borderRadius」改為指向新的常數。**這行與並行 change A／B 同檔**，只改註解，合併時注意 |
| `api-report.txt`                              | 生成檔                                                           | 若 `src/api-surface.test.ts` 的快照涵蓋 preset 型別則更新（目前未涵蓋，實作時確認）                       |

完成定義：AC-01、AC-03、AC-04、AC-11、AC-14；`pnpm size` 與 `verify-tree-shaking` 通過（R4）。

### Slice A2：瀏覽器行為與文件

依賴 A1。

| 檔案                                                              | 修改                                                                                   |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `src/theme/preset-radius.style.test.tsx`（新增，`style-browser`） | 以接法 A 編譯出的 CSS 注入頁面，fast-check 驗 AC-10、AC-12；載入 `violet.css` 驗 AC-13 |
| `.changeset/<name>.md`（新增）                                    | patch 或 minor（由閘門 A 決定）；寫明 R1 的行為改變與 R3 的 `addBase` 優先序限制       |
| `DESIGN.md`／`README.md`／`ThemeSystem.mdx`                       | AC-15：不需要限定語；README 的 preset 段落仍建議標 deprecated（與本方案無衝突）        |

完成定義：AC-02、AC-10、AC-12、AC-13、AC-15。

可並行：A1 與 A2 的文件部分可並行，瀏覽器測試需 A1 完成。

## Readiness check

### AC 對應

| AC    | 方案 | Slice              |
| ----- | ---- | ------------------ |
| AC-01 | A、B | B1／A1             |
| AC-02 | A、B | B1（既有測試）／A2 |
| AC-03 | A、B | B1／A1             |
| AC-04 | A、B | B1／A1             |
| AC-05 | B    | B1                 |
| AC-06 | B    | B1                 |
| AC-07 | B    | B1                 |
| AC-10 | A    | A2                 |
| AC-11 | A    | A1                 |
| AC-12 | A    | A2                 |
| AC-13 | A    | A2                 |
| AC-14 | A    | A1                 |
| AC-15 | A    | A2                 |

每條 AC 至少對應一個 slice，每個 slice 的完成定義都引用 AC ID。

### Design 不變量的測試策略

I-1 至 I-7 在 Design 第 5 節都有對應測試；`[property]` 的 AC-02、AC-10 以 fast-check 驗證，並在 Design 列出 Verify 的突變。

### 與 producer 規範的衝突

- 安全：無觸發點。
- API：方案 B 不改公開 export 的輸出與型別；方案 A 改 `@arkite-ui/core/tailwind` 的 CSS 輸出與 `plugins` 型別，依 `CONTRIBUTING.md`「Every MR that changes the public API must include a changeset」須附 changeset（已列入 A2）。
- 生成檔：`llms.txt`、`llms-full.txt`、`api-report.txt` 依 shared memory 規定只由生成流程更新，Plan 已照此寫。
- 未發現衝突。
