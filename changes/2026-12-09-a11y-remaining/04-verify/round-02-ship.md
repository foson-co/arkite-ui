# 04 Verify round-02：SHIP

verdict: SHIP

- 被驗證 commit：`5fd20fe`（`feat/0.26`，合併了 `fix/d-round01`：`2148eeb` F1、`c924c3d` F2、`bcd5a21` 觀察 1、`bf2d4bf` 觀察 2、`ed909a5` 03-build）。驗證分支 `verify/d`
- 驗證者：獨立 agent（沒有寫修正）。round-01 見 `round-01-fix.md`

## 結論

F1（AC-53）、F2（AC-11）都已修好，觀察 1、2 也已修好。44 條有效 AC 全部 PASS。本輪 12 個突變全部被抓到。D 的範圍沒有回歸。全套測試只有兩個失敗，都由其他 change 造成，已記錄於下方「跨 change 的失敗」，不算 D 的 FIX。

## F1／AC-53：PASS

- 修正（`2148eeb`）：先把 `aria-label`、`aria-labelledby` 從 props 解構出來，再以 `ariaLabel ?? …`、`ariaLabelledBy ?? …` 合併；之後的 `{...props}` 不再帶這兩個 key。
- 我的兩條 `it.fails` 由 builder 改成 `it`。我比對了 `c586cf4..5fd20fe`：只拿掉 `.fails` 並改寫註解，測試內容和斷言都沒改，沒有被弱化。
- 本輪加強：`AC-53 [property]` 加入「沒給」的第二種形式，也就是明確傳 `undefined`。現在跑 60 runs，同時涵蓋 key 不存在與 `undefined` 兩種情況。
- 突變結果：
  - M32（consumer 給 `aria-label` 時仍輸出內部 `aria-labelledby`）：抓到
  - M33（ReactNode 標籤不輸出 `aria-labelledby`）：抓到
  - M34（退回 round-01 寫法，命名 prop 留在 `{...props}` 內）：抓到 3 條，包括 property 測試

## F2／AC-11：PASS

- 修正（`c924c3d`）：`stripComments` 改成逐字元掃描，追蹤 `'`、`"`、`` ` ``、跳脫字元與 `${…}`；另外補了 scanner 的自我測試。
- round-01 的三個重現現在都**被抓到**：
  - `ImageUpload` 的 `title="Upload image"`
  - `ImageUpload` 的 sr-only「Remove image」
  - `FileUpload` 的 `aria-label="Remove file"`
- 對抗案例：每個案例都在 `Toast.tsx` 先插入一段干擾程式，後面再接一個 sr-only 英文字面值，看守門測試能不能抓到。

| 干擾                                           | 結果     |
| ---------------------------------------------- | -------- |
| `'*/'` 字串                                    | 抓到     |
| JSX 屬性 `data-x="/*"`                         | 抓到     |
| JSX 屬性 `data-x={'/*'}`                       | 抓到     |
| regex `/\/\*/`                                 | 抓到     |
| 巢狀 template `` `a${'/*'}b${`c/*${'d'}`}e` `` | 抓到     |
| template 內文字 `` `glob /* here` ``           | 抓到     |
| JSX 文字撇號 `<p>Don't /* panic</p>`           | 抓到     |
| regex 含反引號 ``/`/``                         | 抓到     |
| 同一行撇號後接字面值                           | 抓到     |
| regex 含未跳脫的 `/*`：`/a\/*b/`               | **漏抓** |
| regex 含引號，後面字串含 `/*`：`/'/; 'x/*'`    | **漏抓** |

- 後兩種是 regex literal 解析的已知限制。`src/components` 現有原始碼裡沒有這兩種寫法（已 grep 確認），列為觀察，不擋 SHIP。
- 守門突變：
  - M07（Toast 寫回 `Close`）：抓到
  - M10（TenantSwitcher 新增 sr-only 字面值）：抓到
  - M37（`stripComments` 退回 regex 版）：被新的自我測試抓到
  - M38（B 已把 ALLOWED 清空後，Alert 又寫回 `Dismiss`）：抓到
  - M39（ALLOWED 留一筆已不存在的字面值）：被「every allowed literal is still there」抓到

## 觀察 1、2 的修正

- 觀察 1（`bcd5a21`）：`DatePicker` 改用 `useIsomorphicLayoutEffect`，並新增 `date-picker/ssr.test.tsx`，在 node 環境下 `renderToString` D 的 10 個元件，不得出現 `console.error`。M36（退回直接用 `useLayoutEffect`）讓 2 條 SSR 測試失敗。
- 觀察 2（`bf2d4bf`）：`Alert` 改成 `role={role ?? liveRole[…]}`。M35（退回 round-01 寫法）被 `Alert.test.tsx` 新增的「an explicit role={undefined} keeps the variant role」抓到。

## 突變（暫時修改，已還原）

| ID  | 突變                                                               | 結果   |
| --- | ------------------------------------------------------------------ | ------ |
| M30 | `LoadingOverlay` 拿掉 `aria-labelledby`                            | KILLED |
| M31 | `LoadingOverlay` 的 labelledby 指向不存在的 id                     | KILLED |
| M32 | `FilterBarGroup`：consumer 給 `aria-label` 時仍輸出內部 labelledby | KILLED |
| M33 | `FilterBarGroup`：ReactNode 標籤不輸出 labelledby                  | KILLED |
| M34 | `FilterBarGroup` 退回 round-01 寫法                                | KILLED |
| M35 | `Alert` 的 role 退回 round-01 寫法                                 | KILLED |
| M36 | `DatePicker` 退回直接用 `useLayoutEffect`                          | KILLED |
| M37 | 守門 `stripComments` 退回 regex 版                                 | KILLED |
| M07 | Toast 關閉鈕寫回 `Close`                                           | KILLED |
| M10 | TenantSwitcher 新增 sr-only 英文字面值                             | KILLED |
| M38 | Alert 關閉鈕寫回 `Dismiss`                                         | KILLED |
| M39 | ALLOWED 留過期項目                                                 | KILLED |

## 跨 change 的失敗（不屬 D）

- `src/api-surface.test.ts`：差異來自 change C（AdminLayout、PageHeader、Table）與 change B（locale `alert` 鍵），沒有 D 元件。
- `src/components/toast/live-region.acceptance.test.tsx` 的「AC-04」：change B 依協調裁決用 `alert.dismiss` 取代了「Dismiss」，zh-TW 下名稱已不是 Dismiss。這是預期結果，由 B-S6 調整這條測試。

## 執行的命令（`5fd20fe`＋本輪的 property 加強）

| 命令                                                                                          | 結果                                                                       |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm typecheck`、`pnpm lint`、`pnpm format:check`                                            | 通過                                                                       |
| `pnpm test`（`unit`）                                                                         | 139 檔；2261 passed、2 failed（上列跨 change）、19 skipped（只在瀏覽器跑） |
| `pnpm vitest run --project keyboard-browser --project style-browser`                          | 39 檔、851 通過                                                            |
| `pnpm vitest run --project storybook`（D 的 10 個 story 檔）                                  | 10 檔、50 通過                                                             |
| `pnpm vitest run --config changes/2026-12-09-a11y-remaining/04-verify/ax/vitest.ax.config.ts` | 10 通過（Chromium AX tree 名稱維持正確）                                   |
| `pnpm build`                                                                                  | 通過；產生的檔案沒有變動                                                   |

## 觀察（不擋）

1. 守門測試無法正確處理含未跳脫 `/*` 或含引號的 regex literal（見上表兩個漏抓）。現有原始碼沒有這種寫法；若之後要補，需要真正的 JS tokenizer（例如 TypeScript scanner）。
2. R2／R3 的人工螢幕閱讀器驗證仍未做（環境限制，同 round-01）。
