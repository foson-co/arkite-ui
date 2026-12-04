# 03 Build：Avatar 裁掉自己的 StatusDot

based_on_plan_revision: 1

- Repository：`arkite-ui`，分支 `fix/datatable-menu-avatar-dot`（自 `origin/main` `8de6c96` 開出），獨立 git worktree
- Commit：本檔所在的 commit（`fix(avatar): stop clipping the status dot`）；未 push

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

- `Avatar.tsx`：根元素拿掉 `overflow-hidden`，保留 `relative`、尺寸、形狀圓角、`bg-muted` 與 `className`。新增內層 `<span className="flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit]">` 包住圖片或縮寫。`StatusDot` 仍是根元素的子元素，位置 class 不變。
- `Avatar.style.test.tsx`：真瀏覽器，6 個 size 乘 3 個 variant。

### 實作層決策

1. **內層圓角用 `rounded-[inherit]`**，不重複套 variant 的圓角 class。Consumer 透過 `className` 改根元素圓角時，內層的裁切形狀會跟著走，行為與修正前一致。
2. **`bg-muted` 留在根元素**。根元素自己的圓角仍會把背景畫成形狀，方框與外觀都不變，`className` 覆寫背景色的既有用法也不受影響。
3. **「整顆可見」用兩種方式斷言**：(a) 圓點沒有任何 `overflow` 不是 `visible` 的祖先；(b) `document.elementFromPoint` 在圓心與邊緣 8 個方向取樣，命中的都是圓點。(b) 會反映圓角裁切，(a) 單看 bounding box 做不到。
4. 既有的 `src/theme/radius.style.test.tsx` 以 `getByText('AB').parentElement` 量 `Avatar` 的圓角；修正後 `parentElement` 是內層 `<span>`，因為圓角是 `inherit`，量到的值相同，該測試未修改且維持綠燈。

## 收尾檢查

| 指令                                                                 | 結果                                                                               |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、`pnpm format:check`                   | 通過                                                                               |
| `pnpm test`                                                          | 通過：101 個檔（另 1 個 skipped）、1484 個測試                                     |
| `pnpm vitest run --project keyboard-browser --project style-browser` | 通過（與 data-table 修正合計 15 個檔、206 個測試）                                 |
| `pnpm build`                                                         | 通過；`api-report.txt`、`llms.txt`、`llms-full.txt`、`bundle-isolation.txt` 無差異 |
| `pnpm verify:treeshake`、`pnpm size`、`pnpm verify-changesets`       | 通過                                                                               |

回歸測試的有效性：把 `Avatar.tsx` 還原後，「is not clipped」36 條（18 種組合乘圖片與縮寫）全部轉紅，失敗在斷言 (a)；恢復修正後轉綠。斷言 (b) 在還原狀態下是否也會獨立轉紅沒有另外確認（(a) 先失敗）。

## 收斂比對

| AC    | 狀態   | 證據                                                                                      |
| ----- | ------ | ----------------------------------------------------------------------------------------- |
| AC-01 | 已實作 | `Avatar.style.test.tsx`「is not clipped」36 條、「stays on the bottom-right corner」18 條 |
| AC-02 | 已實作 | 「keeps its box」18 條                                                                    |
| AC-03 | 已實作 | 「still clips the image to a circle」「centres the initials」                             |
| AC-04 | 已實作 | 「AvatarGroup spacing … overlaps by …px」3 條；`AvatarGroup` 程式未動                     |
| AC-05 | 已實作 | `Avatar.tsx` 的型別與 props 解構未動；build 後 `api-report.txt` 無差異                    |

## 觀察（範圍外，未處理）

- `AvatarGroup` 內帶 `status` 的 `Avatar`：圓點在右下角，會被下一個重疊的 `Avatar` 蓋住一部分。這是重疊排版造成的遮蓋，不是 overflow 裁切，修正前後相同；要處理需要調整疊放順序或圓點位置，屬於另一個決策。
- AC-03 的形狀裁切只對 `circle` 加圖片做了實測，`rounded` 的圓角裁切沒有單獨斷言。

## 未驗證

- 沒有人工目視（Storybook 或截圖）。
- 只在 Chromium 驗證。
- `ring-2`（圓點外圈，`box-shadow`）是否完整繪出沒有量：它不在 bounding box 內，`elementFromPoint` 也不命中 box-shadow。根元素已不裁切，推論上完整，但沒有像素層級的證據。
- `AdminLayout`、`Skeleton` 等內部使用 `Avatar` 的元件沒有另外加測試，只靠既有測試維持綠燈。
