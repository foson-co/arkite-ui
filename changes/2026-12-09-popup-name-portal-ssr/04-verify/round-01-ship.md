# 04 Verify — round 01：SHIP

- 驗證者：獨立 pipeline-verifier（未參與 S1–S3 實作）
- 被驗證 commit：`925d483`（`feat/0.27` 整合 HEAD，含 S1 `2cbf6a9`、S2 `e4f9568`、S3 `721ee55`／`f65a8f5`／`4eb4984`）
- 驗證分支：`verify/popup-name-portal-ssr`，驗證測試 commit `895b939`（只加測試、fixture 與本目錄文件；未改 production 程式碼）
- 基準：`e58f2fc`（v0.26.0）
- 依據：`00-proposal.md` 第 4 節 AC、`01-design.md` I-1 到 I-8；不依實作寫測試

## 新增測試

| 檔案                                                                                         | project                              | 涵蓋                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/date-picker/range-popup-naming.acceptance.test.tsx`                          | `unit`                               | AC-03 jsdom 對照、AC-04、AC-05 `[property]`（fast-check 120 runs，雙實例）、AC-06、AC-08（e58f2fc 基準常數：15 組 DOM、12 組 trigger、2 條行為軌跡）                                    |
| `src/components/date-picker/range-popup-naming.acceptance.keyboard.test.tsx`                 | `keyboard-browser`                   | AC-01 到 AC-04 Chromium 名稱（`commands.getAXName`，`vitest/browser` `userEvent.click` 開啟）、AC-05 Chromium 抽樣（fast-check 8 組，seed 固定）、AC-08 trigger Chromium 名稱開／關一致 |
| `src/components/date-picker/range-popup-naming.hydration.acceptance.test.tsx`                | `unit`                               | AC-07（`renderToString`→`hydrateRoot`，`console.error`＋`onRecoverableError` spy；伺服器輸出的名稱元素；I-5 伺服器寫無來源形狀）                                                        |
| `src/components/modal/portal.ssr.acceptance.test.tsx`                                        | `unit`（`@vitest-environment node`） | AC-20 `[property]`（300 runs）＋全組合列舉 28 例；即 AC-26 的對話框共用 SSR 掃描檔；守門測試 `ALLOWED` 指向的檔名                                                                       |
| `src/components/modal/portal.hydration.acceptance.test.tsx`                                  | `unit`                               | AC-21 `[property]`（120 runs）、AC-22 jsdom（四元件）、AC-23 同 commit 探針、AC-24 基準 DOM／keepMounted／ref                                                                           |
| `src/components/modal/portal.hydration.acceptance.keyboard.test.tsx`                         | `keyboard-browser`                   | AC-22：瀏覽器內 SSR＋hydration 後以 `vitest/browser` `userEvent.keyboard` 真實 Tab／Shift+Tab／Escape（Modal、AnimatedModal、AnimatedDrawer、Drawer）                                   |
| `src/components/portal-ssr.guard.test.ts`（補一條）                                          | `unit`                               | 允許清單每項對應的 SSR 測試檔必須存在且為 `@vitest-environment node`（orchestrator 決定）                                                                                               |
| `src/__fixtures__/popup-name-portal-ssr.scenarios.tsx`、`popup-name-portal-ssr-e58f2fc.json` | —                                    | 基準情境與 e58f2fc 擷取的常數；擷取程序見 `capture-baseline.test.tsx.txt`                                                                                                               |

基準擷取：在本 worktree 暫時把 `DateRangePicker.tsx`、`Modal.tsx`、`AnimatedModal.tsx`、`AnimatedDrawer.tsx` checkout 成 `e58f2fc` 版本（其餘被渲染的元件與 e58f2fc 相同）、固定 `Date` 為 2026-12-09 12:00、`prefers-reduced-motion`，以同一情境模組擷取，之後還原。以同一程序在 `925d483` 擷取，所有鍵逐字相同。序列化：屬性排序、`useId`（React 18／19.0／19.2 三種格式）依出現順序改名、Animated\* 去掉 framer-motion 的 `style`。

## 逐條 AC

| AC    | 結果         | 證據                                                                                                                                                                                                                                                                                                               |
| ----- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS         | keyboard：`AC-01` 彈出層 Chromium 名稱「統計期間 Select date range」、不含 2026-12-01；trigger「統計期間 2026-12-01 ~ 2026-12-09」                                                                                                                                                                                 |
| AC-02 | PASS         | keyboard：`AC-02` FormField required，名稱無「\*」                                                                                                                                                                                                                                                                 |
| AC-03 | PASS         | keyboard 四來源各一（(4) 含 nothing／id only／label-less FormField）；jsdom 對照 6 例（第一個 token 為 `ext`、無來源時 `aria-label` 且無 `aria-labelledby`）                                                                                                                                                       |
| AC-04 | PASS         | keyboard：zh-TW「統計期間 選擇日期範圍」、覆寫「統計期間 挑選期間」／無來源「挑選期間」；jsdom 同                                                                                                                                                                                                                  |
| AC-05 | PASS         | jsdom fast-check 120 runs，維度 labelledby×aria-label×label(無/有/含 aria-hidden 星號)×值(無/start/both)×locale×開啟方式(click/defaultOpen/受控)，同頁兩實例；Chromium 抽樣 8 組。突變 M10/M11/M12/M13/M14/M15/M18 皆被抓                                                                                          |
| AC-06 | PASS         | jsdom：關閉後改標籤再開 →「比較期間 Select date range」；突變 M16 轉紅                                                                                                                                                                                                                                             |
| AC-07 | PASS         | `ssr.test.tsx` 兩例（node，builder 加）通過；hydration 檔 4 例無 `console.error`／`onRecoverableError`，aria-label 例伺服器輸出已含 `title="住宿"` 的 hidden span，`<label for>` 例 hydration 後為「統計期間 Select date range」；突變 M17（render 期間讀 label）轉紅                                              |
| AC-08 | PASS         | 與 e58f2fc 常數逐字相同：無來源 calendar 彈出層 7 例、input variant 4 例、DatePicker 2 例、Combobox 2 例；trigger 6 種來源×開／關 12 例；行為軌跡（選取、`onChange`/`onStartChange`/`onEndChange`/`onOpenChange`/`onClear`、清除、今天、上下月、hover、外點關閉）有標籤與無標籤各一；Chromium trigger 名稱開關一致 |
| AC-09 | PASS         | `git diff e58f2fc 925d483` 只改 integration 一行與 story play 一處；列名既有測試未改且全套 `unit`／`keyboard-browser` 通過                                                                                                                                                                                         |
| AC-10 | PASS         | `storybook` project 全套 90 檔 454 通過（含 `CalendarRange` play 與 axe）；`a11y-overrides.test.ts` 未改且通過                                                                                                                                                                                                     |
| AC-20 | PASS         | node：fast-check 300 runs＋28 例列舉，輸出恰為 `<div id="root"><p>before</p><p>after</p></div>`、不丟錯、無 `console.error`；突變 M1/M4/M5 轉紅                                                                                                                                                                    |
| AC-21 | PASS         | jsdom fast-check 120 runs：無 `console.error`／`onRecoverableError`；開啟恰一個 dialog/alertdialog、名稱＝title（DeleteConfirmDialog 無 title 時為 preset）、在 `#root` 外；關＋keepMounted 恰一個 `hidden`；關無 keepMounted 無                                                                                   |
| AC-22 | PASS         | jsdom 四元件：初始焦點＝第一個可聚焦元素、Tab/Shift+Tab 循環、Escape `onClose` 一次、`overflow` hidden、關閉還原為 hydration 前的 `scroll`、離開 DOM；Chromium 真實鍵盤四元件同；突變 M3a/M3b/M3c 各自轉紅（jsdom＋Chromium）                                                                                      |
| AC-23 | PASS         | 純 client 探針 `useLayoutEffect` 首次執行：Modal/AnimatedModal/AnimatedDrawer/ConfirmDialog/DeleteConfirmDialog 找得到、Drawer 找不到（之後出現）；三者初始焦點正確；突變 M2（改用 `useHasMounted`）5 例轉紅                                                                                                       |
| AC-24 | PASS         | 9 組開啟中對話框 DOM 與 e58f2fc 常數相同；keepMounted 關閉首 commit 不掛、mount 後 hidden（4 元件）；ref 指向面板（4 元件）；退場後卸載在 AC-22 驗；列名既有測試未改且通過                                                                                                                                         |
| AC-25 | PASS         | 守門測試：突變 M7（清單外新增 `createPortal(`）、M9（清單內檔案不再呼叫）各轉紅；新增斷言 M8（`ALLOWED` 指向不存在的檔）轉紅                                                                                                                                                                                       |
| AC-26 | PASS         | `portal.ssr.acceptance.test.tsx` 為對話框家族開／關的共用 SSR 掃描檔；`useIsClient` 恆 true → AC-20 20 例紅；改 `useHasMounted` → AC-23 5 例紅；拿掉焦點 effect 的 `isClient` 相依 → AC-22 紅（三元件各別）                                                                                                        |
| AC-27 | PASS（附註） | `pnpm ci:react19`（React 19.3.1）在 `895b939`：typecheck ✓、keyboard（57 檔 1090）✓；test 兩次皆只有 `Tree.apg.test.tsx` 一個 property 測試 60 s 逾時（load 24–31，與本 change 無關，0.27-structure 檔案）。於同一 React 19 scratch worktree 單獨跑該檔＋本 change 的 5 個 unit 驗收檔：6 檔 135 測試全過          |
| AC-40 | PASS         | `api-surface.test.ts` 通過；`api-report.txt` 對 e58f2fc 的差異只有 0.27-structure 的 `CardLink`／`badge`，無 `useIsClient`                                                                                                                                                                                         |
| AC-41 | PASS         | `pnpm verify:treeshake` PASS（full 76,439／87,000 gz）；`bundle-isolation.txt` 對 e58f2fc 無差異；build 後工作樹無生成檔差異                                                                                                                                                                                       |
| AC-42 | PASS         | `.changeset/popup-name-portal-ssr.md` minor，兩項內容符合；`pnpm verify-changesets` 通過（3 個警告，非本 change 專屬）                                                                                                                                                                                             |
| AC-43 | PASS（附註） | `MIGRATION.md` v0.26.x → v0.27.0「缺陷修正」節、v0.26.0 第 8 列加註；`DESIGN.md` keepMounted 規則含句子與守門測試名；`Accessibility.mdx` 兩處。附註：mdx 不能寫字面 `<field name>`（MDX 解析成 JSX，`f65a8f5`），改為等義英文敘述                                                                                  |
| AC-44 | PASS         | 三檔全套通過；本 change 的 commit 未改它們（`focus-source.test.ts` 的差異來自 0.27-structure `e14ee6b`）                                                                                                                                                                                                           |
| AC-45 | PASS         | 本輪獨立重量（同一 worktree 換回 4 個基準檔、`rm -rf dist` 後 tsup，`gzip -c`）：`DateRangePicker` chunk 48,456／7,959 → 49,711／8,221（+262 B gz ≤ 500）；`Modal` 7,286／2,231 → 7,439／2,264（+33 ≤ 300）；`AnimatedModal`＋`AnimatedDrawer` 21,737／4,374 → 21,990／4,422（+48 ≤ 300）                          |

## 突變（全部已還原，`git status` 乾淨）

| #       | 突變                                                                 | unit（S1 或 S2 驗收檔）             | keyboard-browser                  |
| ------- | -------------------------------------------------------------------- | ----------------------------------- | --------------------------------- |
| M1      | `useIsClient` server snapshot 改 true（恆 true）                     | 20 紅（AC-20）                      | 3 紅                              |
| M2      | `useIsClient` 改回傳 `useHasMounted()`                               | 5 紅（AC-23）                       | 綠（預期：hydration 路徑不變）    |
| M3a/b/c | Modal／AnimatedModal／AnimatedDrawer 焦點 effect 相依拿掉 `isClient` | 各 1 紅（AC-22）                    | 各 1 紅                           |
| M4      | Modal 拿掉 `if (!isClient) return null`                              | 8 紅                                | 1 紅                              |
| M5      | AnimatedDrawer 拿掉閘門                                              | 8 紅                                | —                                 |
| M6      | Modal 捲動鎖定不看 `isClient`                                        | **存活**                            | 存活                              |
| M7      | 清單外新增 `createPortal(` 檔                                        | 守門 1 紅                           | —                                 |
| M8      | `ALLOWED` 指向不存在的 SSR 測試                                      | 守門（新斷言）1 紅                  | —                                 |
| M9      | nav-hint 不再字面呼叫 `createPortal(`                                | 守門 1 紅                           | —                                 |
| M10     | 彈出層 token 混入值 span id                                          | 10 紅                               | 8 紅                              |
| M11     | 彈出層 token 混入 trigger id                                         | 10 紅                               | 8 紅                              |
| M12     | 沒有欄位名稱時仍加 span                                              | 9 紅（AC-05、AC-08）                | 綠（Chromium 名稱不變，jsdom 抓） |
| M13     | 空 title 仍當欄位名稱 token                                          | 15 紅                               | 綠                                |
| M14     | 名稱 span 以文字而非 title 承載                                      | 3 紅（AC-05 getByText 唯一、AC-07） | 綠                                |
| M15     | 名稱順序對調                                                         | 10 紅                               | 8 紅                              |
| M16     | 重開不重讀標籤                                                       | 1 紅（AC-06）                       | 綠                                |
| M17     | render 期間讀 `<label>`（非 effect）                                 | 1 紅（AC-07 hydration）             | 綠                                |
| M18     | 無來源也改 `aria-labelledby`                                         | 15 紅                               | 綠                                |

M6 存活說明：Design 3.4／R4 讓捲動鎖定與可見同步，但 AC-22 只要求「出現後 hidden、關閉後還原」，hydration 那一輪提早一個 commit 鎖定不違反任何 AC，也無可觀察的使用者差異；列為觀察，非 FIX。

## 程式碼審查（`git diff e58f2fc 925d483` 中本 change 的檔案）

未發現影響正確性、安全或 AC 的缺口。檢視過的點：

- `DateRangePicker`：hook 在 variant 分支前無條件呼叫；layout effect 以 trim 判斷來源與 `resolveTriggerNaming` 的 `present()` 一致；彈出層 token 只來自 consumer ids／`${fieldId}-name`／`${fieldId}-range-name`，不碰 trigger 與值 span（M10/M11 驗證測試能抓）；無來源時 DOM 與基準相同（AC-08 常數）。
- `useIsClient`：`useSyncExternalStore` server snapshot false；hydration 無 mismatch（AC-21 120 runs，React 18 與 19）。
- 三個對話框：閘門在所有 hook 之後；`keepMounted` 關閉分支仍用 `useHasMounted`（D6）；焦點 effect 相依 `[open, isClient]`。

## 觀察（不擋 SHIP）

1. M6 存活（見上）。若希望守住 Design 3.4 的「鎖定與可見同步」，需另加 AC。
2. `Accessibility.mdx` 用語與 AC-43 字面不同（MDX 限制），語意相符。
3. `Tree.apg.test.tsx` 的 property 測試在 React 19＋高負載下兩次 60 s 逾時（不屬本 change）；單獨跑通過。建議 0.27-structure 驗證者或 orchestrator 在低負載時重跑 `ci:react19` 再發版。
4. `ssr.test.tsx` 本身沒有加對話框例；AC-26 允許「或其後繼的共用 SSR 掃描檔」，由 `portal.ssr.acceptance.test.tsx` 承擔，守門測試指向它。

## 回歸

| 指令（`895b939` 工作樹）            | 結果                                        |
| ----------------------------------- | ------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`       | 通過                                        |
| `pnpm test`（unit）                 | 160 檔通過、16 skip；2684 通過              |
| `vitest --project keyboard-browser` | 31 檔 278 通過                              |
| `vitest --project style-browser`    | 26 檔 812 通過                              |
| `vitest --project storybook`        | 90 檔 454 通過                              |
| `pnpm verify:treeshake`             | PASS                                        |
| `pnpm verify-changesets`            | 通過（3 警告）                              |
| `pnpm ci:react19`                   | typecheck ✓、keyboard ✓、test 見 AC-27 附註 |

## 未驗證範圍

- AC-27 的 `test:react19` 全套在本機高負載下未取得一次全綠（唯一失敗為無關的 Tree 逾時，已單獨重跑確認）。
- 實際 Next.js／Remix 整合未測（以 node `renderToString`＋jsdom／Chromium `hydrateRoot` 代表）。

## 裁決

**SHIP**。可進閘門 B。
