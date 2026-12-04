# 03 Build：DataTable 欄位選單背景透明

based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `fix/datatable-menu-avatar-dot`（自 `origin/main` `8de6c96` 開出），獨立 git worktree
- Commit：本檔所在的 commit（`fix(data-table): give the column menus an opaque surface`）；未 push

## 開工前 baseline

2026-12-04，於 `8de6c96`（工作樹乾淨）：

| 指令                                                                 | 結果                                                               |
| -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `pnpm lint`                                                          | 通過（0 warning）                                                  |
| `pnpm typecheck`                                                     | 通過                                                               |
| `pnpm test`（`unit`）                                                | 通過：100 個檔（另 1 個 skipped）、1482 個測試（另 10 個 skipped） |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過：13 個檔、126 個測試                                          |

沒有既有失敗。

## 實作

- `DataTable.tsx`：兩個選單容器的 `bg-popover` 改為 `bg-card text-card-foreground`。其餘 class 不動。
- `DataTable.style.test.tsx`：真瀏覽器開啟兩個選單，斷言 computed `background-color` 的 alpha 為 1、等於 `--card`，文字色等於 `--card-foreground`。
- `src/styles/color-utilities.test.ts`：掃 `src` 內非測試的 `.ts`／`.tsx`，取出色彩類前綴（`bg-`、`text-`、`border-`、`ring-`、`fill-`、`from-` 等）的 utility，去掉 variant 後交給 Tailwind 的 `compile()` 以 `src/styles/index.css` 編譯，編不出規則的列為失敗。

### 實作層決策

1. **同時加 `text-card-foreground`**。只補背景也能解 issue，但 `Popover` 與 `DropdownMenu` 的慣例是表面色與文字色成對；只補背景時，`card` 與頁面底色差異大的自訂主題會出現對比不足。可見的副作用：篩選選單在表頭儲存格內，選項文字原本繼承表頭的文字色，現在是 `card-foreground`。
2. **掃描用 Tailwind 自己判斷，不維護色名清單**。判斷依據是「這個 class 編不編得出規則」，因此 `text-sm`、`border-b`、`bg-transparent`、任意值都不需要列白名單。目前只有三個不是 class 的字串需要排除（`from-error` 是 codemod 的 CLI 旗標，`border-box`、`accent-color` 是 CSS 關鍵字／屬性名），寫在測試內的 `NOT_A_CLASS`。
3. 掃描放在 `unit` project 並以 `@vitest-environment node` 執行，約 0.5 秒。

### 全庫掃描結果

151 個不重複的色彩類 utility 中，編不出規則的只有 `bg-popover`（`DataTable.tsx` 兩處）。沒有 `text-popover-foreground` 或其他未定義色彩的引用。另以 grep 檢查 `cli/`、`site/`、`smoke/`、文件與生成檔，除既有 change 文件對本 bug 的記述外沒有其他出現。

## 收尾檢查

| 指令                                                                 | 結果                                                                               |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                   | 通過                                                                               |
| `pnpm test`                                                          | 通過：101 個檔（另 1 個 skipped）、1484 個測試                                     |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過（與 avatar 修正合計 15 個檔、206 個測試）                                     |
| `pnpm build`                                                         | 通過；`api-report.txt`、`llms.txt`、`llms-full.txt`、`bundle-isolation.txt` 無差異 |
| `pnpm verify:treeshake`、`pnpm size`、`pnpm verify-changesets`       | 通過                                                                               |

回歸測試的有效性：把 `DataTable.tsx` 還原成 `bg-popover` 後，`DataTable.style.test.tsx` 兩條與 `color-utilities.test.ts` 的掃描都轉紅（後者列出 `bg-popover (components/data-table/DataTable.tsx)`）；恢復修正後轉綠。

## 收斂比對

| AC    | 狀態   | 證據                                                                              |
| ----- | ------ | --------------------------------------------------------------------------------- |
| AC-01 | 已實作 | `DataTable.style.test.tsx`「column visibility menu has an opaque background」     |
| AC-02 | 已實作 | `DataTable.style.test.tsx`「column filter menu has an opaque background」         |
| AC-03 | 已實作 | `src/styles/color-utilities.test.ts`                                              |
| AC-04 | 已實作 | diff 只換兩處 class；`@theme` 未動；build 後生成檔無差異；既有 DataTable 測試全綠 |

## 未驗證

- 沒有人工目視（Storybook 或截圖）；證據只有 computed style。
- 只在 Chromium 驗證。
- dark 模式與 `violet` 主題沒有另外量：`card` 是每個主題都有的 token，但未逐一實測。
- 掃描只涵蓋 `src` 的 `.ts`／`.tsx`，且只認色彩類前綴；以字串拼接組出的 class 與 `.mdx` 不在範圍內。
