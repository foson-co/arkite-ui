# 04 Verify round 02：Avatar 裁掉自己的 StatusDot（已出貨程式碼補驗）

verdict: SHIP

based_on_plan_revision: 1

- 驗證者：獨立 agent，沒有參與 Build，也沒有參與 round 01。
- 日期：2026-12-06
- 範圍：對已隨 `@arkite-ui/core` 0.24.0 發佈的程式碼重新做 Gate B。round 01（`c871b9a`，合併前）已是 SHIP；本輪不沿用 round 01 的驗收檔，另寫一份只依 `02-plan.md` AC 的規格。
- 沒有修改 `src/`、既有測試或任何 AC；突變逐一以 `git checkout` 還原，結束時 `git diff -- src` 為空。

## 被驗證的版本

| 項目     | 值                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------- |
| Commit   | `14739b2`（`main`，`chore: release v0.24.0`）                                                       |
| 實作     | `23a4034`（`fix(avatar): stop clipping the status dot`），之後到 `14739b2` 之間 `Avatar.tsx` 未再變 |
| 修正前   | `8de6c96:src/components/avatar/Avatar.tsx`（突變 M1 的來源）                                        |
| 本機環境 | macOS arm64、Playwright Chromium（vitest `style-browser`）、vitest 4.1.2                            |

## 1. 逐條 AC

規格：`04-verify/acceptance/r02-avatar.style.test.tsx`。`style-browser` project 只收 `src/**/*.style.test.tsx`，所以由 `r02-run.sh` 暫時複製到 `src/__verify_r02__/` 再跑，跑完刪除。

```
$ bash changes/2026-12-04-avatar-status-dot/04-verify/acceptance/r02-run.sh
 Test Files  1 passed (1)
      Tests  293 passed (293)
```

| AC    | 結果 | 證據                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS | `[property]` 以窮舉做：3 variant × 6 size × {圖片, 縮寫} × {default, violet} × {light, dark} = 144 例。每例 (a) 圓點的所有祖先都沒有會裁切的屬性（`overflow` 不是 visible、`clip-path`、`clip`、`contain: paint/strict/content`）；(b) 圓心加圓周 16 個方向的 `elementFromPoint` 都命中圓點本身；(c) 圓點 `right`／`bottom` 與根元素相等（不得改變）。另一例：`className="rounded-xl"` 覆寫圓角時圓點仍無裁切祖先。圖片用不透明的紅色 SVG，避免透明圖掩蓋裁切。 |
| AC-02 | PASS | 36 例（18 組合 × 兩種內容）根元素寬高 = 24／32／40／48／64／80px。                                                                                                                                                                                                                                                                                                                                                                                              |
| AC-03 | PASS | 圖片：5 個 preset（light）× 3 variant × 6 size = 90 例。圓角 ≥ 3px 時，左上、右上、左下角往內 0.5px 的點不命中 `<img>`；square（以及 default preset 的 `rounded`，它的 `--radius` 只有 2px）角落命中 `<img>`；中心命中 `<img>`。`className="rounded-none"` 套在 circle 上時角落改為命中 `<img>`（內層 `rounded-[inherit]` 跟著根元素走）。縮寫：18 例，縮寫中心與方框中心差 ≤ 0.5px。                                                                           |
| AC-04 | PASS | `AvatarGroup` tight／normal／loose：相鄰子項（含 `+N` 計數）重疊 12／8／4px，top 相同，子項 40×40；子項中有帶 `status` 的 Avatar。                                                                                                                                                                                                                                                                                                                              |
| AC-05 | PASS | `git diff 8de6c96 14739b2 -- api-report.txt` 完全沒有輸出；`AvatarProps` interface 與 `forwardRef<HTMLImageElement, AvatarProps>` 宣告與修正前逐字相同（diff 結果為空）；`pnpm build` 後 `git status` 沒有變動（生成檔沒有差異）；`src/api-surface.test.ts` 在 unit 全套內通過。                                                                                                                                                                                |

## 2. 突變（AC-01 是 `[property]`）

做法都是改 `Avatar.tsx`、跑 `r02-run.sh`、再 `git checkout -- src/components/avatar/Avatar.tsx` 還原。M2、M3、M5 可用 `acceptance/r02-mutate.sh <worktree>` 重現；M1 是 `git show 8de6c96:src/components/avatar/Avatar.tsx > src/components/avatar/Avatar.tsx`；M4 是手動把 `{status && (<StatusDot … />)}` 搬到內層 `</span>` 之前。

| #   | 突變                                                         | 結果                                                                               |
| --- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| M1  | 整檔還原成 `8de6c96` 的 `Avatar.tsx`（修正前）               | 145 failed：AC-01 全部 144 例 + className 覆寫例                                   |
| M5  | 只把 `overflow-hidden` 加回根元素                            | 145 failed（AC-01，circle／rounded／square 各 48）                                 |
| M4  | 把 `StatusDot` 移進負責裁切的內層 `<span>`（根元素仍不裁切） | 151 failed（AC-01 全紅）                                                           |
| M2  | 內層 `<span>` 拿掉 `overflow-hidden`                         | 54 failed：AC-03 圖片 circle 30 例（5 preset）、rounded 24 例（4 個 6–8px preset） |
| M3  | 內層 `<span>` 拿掉 `rounded-[inherit]`                       | 54 failed（同 M2 的分布）                                                          |

每個突變都至少讓一條 AC 測試轉紅；還原後 `git diff --stat -- src` 沒有輸出。

## 3. 對抗審查

- **其他使用處**：`src` 內唯一使用 `Avatar` 的元件是 `AdminLayout`（`size="sm"`、無 `status`），不依賴 DOM 結構。repo 內沒有 `> img`、`[&>img]` 之類選取根元素直接子元素的樣式。既有 `radius.style.test.tsx` 以 `getByText('AB').parentElement` 量圓角，現在量到的是內層 span，但圓角是 `inherit`，數值相同，測試仍綠。
- **深色模式**：AC-01 在 default／violet 的 dark 下同樣成立；圓點外圈 `ring-2` 是 box-shadow，只會被祖先的 overflow／clip 裁掉，(a) 已斷言沒有這種祖先。
- **Consumer 影響**：0.24.0 的 CHANGELOG 已寫明根元素不再 `overflow: hidden`，以及圖片多包一層 `<span>`（round 01 的 O-1 已處理）。
- **測試本身的問題（已修正，不是產品問題）**：第一版 AC-03 在角落往內 1px 取樣，neutral preset（`rounded-lg` = 6px）下 6 例「角落仍命中 `<img>`」。把 `Avatar.tsx` 換回修正前版本跑同一組，失敗的是同樣 6 例，表示這是 Chromium hit-test 的容差，跟這次修正無關。改成往內 0.5px 取樣後，修正後全綠，M2／M3 仍會抓到。

## 4. 既有測試回歸（於 `14739b2`）

| 指令                                                                      | 結果                              |
| ------------------------------------------------------------------------- | --------------------------------- |
| `pnpm exec vitest run --project unit`                                     | 104 files、1559 tests 全部通過    |
| `pnpm exec vitest run --project keyboard-browser --project style-browser` | 23 files、600 tests 全部通過      |
| `pnpm build`                                                              | 成功；`git status` 沒有生成檔差異 |

## 5. 觀察（不擋 SHIP）

- O-1（沿用 Build 的觀察，修正前後相同）：`AvatarGroup` 內帶 `status` 的 Avatar，圓點會被下一個重疊的 Avatar 蓋住一部分。這是疊放順序的問題，不是 overflow 裁切，不在 AC 內。

## 6. 未驗證

- 只跑了 Chromium，沒有跑 WebKit／Firefox。
- 沒有人工目視；round 01 有像素層級的 contact sheet，本輪只用 hit-test 加祖先裁切屬性。
