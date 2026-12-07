# Verify round 01：legacy-preset-radius（#8，方案 B）

verdict: FIX

- 被驗證 commit：`89708e5`（分支 `feat/legacy-preset-radius`；實作 commit `37caa23`、`2310b23`）
- 對照基準：`1b6b106`（main）
- 驗證者：獨立 agent（未參與實作），2026-12-07
- 範圍：AC-01–AC-07（方案 B）。AC-10–AC-15 依閘門 A D1 不採用，不驗證。

## 結論摘要

AC-01–AC-07 全部 PASS，且 6 個定向突變全部被實作者的測試與驗證者的測試抓到。唯一的 FIX 是本 change 新寫進 README 的一句話與實際輸出不符（F-1，低嚴重度，一句話可修）。這個 change 本身就是在修文件說法和實際行為不一致（Design I-5），所以新加的不實說法不放行。

## 驗收腳本（驗證者獨立撰寫，`acceptance/`）

| 檔案                     | 驗什麼                                                                                                                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib.mjs`                | 共用：`tailwindcss` 的 `compile()`，真的載入 `tw-animate-css`（實作者的測試把它換成空字串），preset 用動態 `import()` 載入 `.ts` 原始碼（Node 25 會去掉型別）；`git archive 1b6b106` 取出 base 樹並排編譯 |
| `ac01-07-compile.mjs`    | AC-01、AC-07：A（只用 preset）、B（styles.css 加 `@config`）、C（只用 styles.css）三種接法，HEAD 與 base 逐字比對；15 個候選的整份輸出 byte 比對                                                          |
| `ac03-preset-config.mjs` | AC-03：HEAD 與 base 的 preset 物件逐 key 做 `isDeepStrictEqual`                                                                                                                                           |
| `browser-nested.mjs`     | AC-02 `[property]`、AC-05(a)(b)(c)、AC-06 的 `.dark` 條目：在 Chromium 載入 HEAD 編譯出的 CSS，用 fast-check 抽 r∈[0,32]px、n∈[0,48]px，每組 200 次                                                       |
| `ac05-06-docs.mjs`       | AC-05、AC-06：比對三份文件的關鍵句、`llms-full.txt` 是否逐字收錄、README 錨點是否存在、有沒有殘留不帶限定語的說法、`generate:llms` 後工作樹是否乾淨                                                       |
| `f1-one-behaviour.mjs`   | F-1 的證據                                                                                                                                                                                                |
| `mutate.py`              | 定向突變：改檔 → 跑實作者的兩個測試檔與驗證者的三支腳本 → `git checkout` 還原；結果寫入 `results/mutations.json`                                                                                          |

執行方式：`node changes/2026-12-07-legacy-preset-radius/04-verify/acceptance/<script> "$PWD"`（repo 根目錄，需先 `pnpm install`；`ac05-06-docs.mjs` 前先跑 `pnpm generate:llms`）。

## 逐條 AC

| AC    | 結果 | 證據                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01 | PASS | `ac01-07-compile.mjs`：B、C 的 `.rounded-lg/md/sm` 規則與 `--radius*` 宣告和 `1b6b106` 逐字相同（`--radius-sm/md/lg` 加上 `--radius: 0.125rem`），15 個候選的整份輸出 byte-identical；B 和 C 彼此相同。`git diff --stat 1b6b106 HEAD -- src/styles src/tailwind-preset.ts` 為空。編譯輸出存於 `results/{head,base}-{A,B,C}-steps.css`                                                                                    |
| AC-02 | PASS | `browser-nested.mjs`：C、B 各跑 200 次 fast-check（seed 20261207），巢狀區域內外的 lg/md/sm 都等於 r 的公式。另外既有的 `pnpm vitest run --project style-browser src/theme/radius.style.test.tsx` 13/13 通過                                                                                                                                                                                                             |
| AC-03 | PASS | `ac03-preset-config.mjs`：六個 key 各自、`darkMode`、`content`、`borderRadius`、`plugins`、整個物件都與 base 深度相等                                                                                                                                                                                                                                                                                                    |
| AC-04 | PASS | `pnpm test` 105 檔、1564 個測試全部通過；`pnpm lint`、`pnpm typecheck` 通過；`pnpm build` 後 `pnpm size` 通過（`dist/tailwind-preset.js` 965 B brotli，上限 10 kB）；`node scripts/verify-tree-shaking.mjs` 輸出 `Tree-shaking gate: PASS`；`grep -c "use client" dist/tailwind-preset.js` 為 0                                                                                                                          |
| AC-05 | PASS | 文字：Radius 條目涵蓋 (a)(b)(c)，且 `llms-full.txt` 逐字收錄同一行；`pnpm generate:llms` 後 `git diff --exit-code llms.txt llms-full.txt` 退出碼 0（生成檔未被手改）。行為：Chromium 實測 (a) B、C 巢狀覆寫不影響；(b) 只用 preset 時，巢狀區域內等於 n 的公式、區域外等於 r 的公式（200 次中 192 次內外不同）；(c) r=0..32px 時 A、B、C 三種接法角度相同                                                                |
| AC-06 | PASS | README §2：標示 deprecated、建議改用 `styles.css`、說明 preset 不定義 `--radius` 和顏色、寫出巢狀差異並連到 `DESIGN.md#spacing-radius-elevation`（`## Spacing, radius, elevation` 標題存在）。ThemeSystem `.dark` 條目帶有「Loaded through `styles.css`」。Chromium 實測 violet.css 加巢狀 `.dark`、`:root` 設 12px：用 styles.css 時區域內外都是 12px，只用 preset 時區域內 8px，與 mdx 說法相符。AC 文字外的缺口見 F-1 |
| AC-07 | PASS | 只用 preset 時：`.rounded-lg { border-radius: var(--radius); }`，md、sm 與 C 的 `--radius-md`、`--radius-sm` 字面相等，也與 base 輸出相同。`src/tailwind-preset.compile.test.ts` 的檔頭寫明「失敗時同步文件」。突變結果見下節                                                                                                                                                                                            |

## 定向突變（`acceptance/mutate.py`，結果在 `results/mutations.json`）

impl＝`pnpm vitest run --project unit src/tailwind-preset.compile.test.ts src/tailwind-preset.test.ts`；v-compile、v-preset、v-browser 為驗證者的三支腳本。

| 突變                                                     | impl                                                                                                                     | v-compile | v-preset       | v-browser                |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------- | -------------- | ------------------------ |
| M1 preset `lg` → `var(--radius-lg)`（Design §5 指定）    | 紅：compile.test「with the deprecated preset alone…」，以及 preset.test「borderRadius.lg matches its --radius-\* token」 | 紅        | 紅             | 紅                       |
| M2 preset `md` → `calc(var(--radius) - 2px)`（拿掉下限） | 紅：compile.test 兩案（preset alone、very expressions）以及 preset.test 兩案                                             | 紅        | 紅             | 紅                       |
| M3 preset `sm` → `max(calc(var(--radius) - 4px), 0px)`   | 紅：同 M2                                                                                                                | 紅        | 紅             | 紅                       |
| M4 preset `md` → `var(--radius-md)`                      | 紅：同 M2                                                                                                                | 紅        | 紅             | 紅                       |
| M5 preset `colors.primary` 改值（AC-03）                 | 紅：preset.test「keeps every other setting as shipped」                                                                  | 紅        | 紅             | 綠（不涉圓角，預期如此） |
| M6 `@theme` `--radius-md` 下限改成 1px（AC-01）          | 紅：compile.test 三案（very expressions、styles.css only、plus @config）                                                 | 紅        | 綠（預期如此） | 紅                       |

每個突變都至少讓一個實作者測試和一個驗證者測試失敗。實作者在 `03-build.md` 說 Design §5 的突變沒做，這裡已補做，M1 確實讓 `src/tailwind-preset.compile.test.ts` 失敗，不只是被既有的同步測試抓到。還原後 `git diff -- src` 為空。

## 程式碼與文件審查

### F-1（FIX，低嚴重度）README 新句「differs in one behaviour」與實際輸出不符

位置：`README.md` 第 155 行（本 change 新增）：

> It also differs in one behaviour: on the preset alone, overriding `--radius` on a nested element changes …

這句話說，除了不提供 token 值以外，單用 preset 和 `styles.css` 只差巢狀 radius 這一項。實際上 preset 少了 `@theme` 的幾個 token，本庫元件用到的 utility 在單用 preset 時根本不會產生。最明顯的是 `Button` 的 `hover:bg-primary-hover`：單用 preset 時，按鈕滑過不會變色。consumer 自己宣告 `--primary-hover` 也救不回來，因為缺的是 utility 本身，不是變數值。

重現：

```bash
node changes/2026-12-07-legacy-preset-radius/04-verify/acceptance/f1-one-behaviour.mjs "$PWD"
```

```text
candidate                  preset-alone styles.css
bg-primary-hover           false        true
bg-destructive-hover       false        true
hover:bg-primary-hover     false        true
text-2xs                   true         true
animate-accordion-down     false        true
animate-shimmer            false        true
shadow-xs                  true         true
shadow-sticky-right        false        true
bg-primary                 true         true
rounded-lg                 true         true

utilities generated only with styles.css: 6 -> bg-primary-hover, bg-destructive-hover, hover:bg-primary-hover, animate-accordion-down, animate-shimmer, shadow-sticky-right
```

（`grep -l bg-primary-hover src/components/button/Button.tsx` 有命中；`AdminLayout`、`Calendar`、`CopyButton` 也用到這些 utility 之一。）

建議修法（只改文件，不動 preset）：拿掉「in one behaviour」，例如改成「Radius also behaves differently: on the preset alone, …」，或另外補一句「the preset also lacks some utilities `styles.css` has (e.g. `bg-primary-hover`)」。changeset 沒有複述這句，不用改。修完後重跑 `ac05-06-docs.mjs`；README 不會進 `llms-full.txt`，不需要重新生成。

### 已檢查、沒有問題的部分

- **三處文件彼此一致，也與實測一致**：DESIGN（styles.css 加不加 `@config` 都在 `:root` 解析；單用 preset 時各元素自己解析；`:root` 兩種接法相同）、README（連到 DESIGN）、ThemeSystem 兩處（都加了 styles.css 限定並指向 DESIGN Radius）。三種說法都已在 Chromium 實測證實。在 repo（排除 `changes/`、`dist`、`node_modules`）grep `changes none|resolved on :root|does not move rounded`，剩下的命中都帶有限定語，或是測試檔註解。
- **`llms-full.txt`** 等於 `pnpm generate:llms` 的產出（重新生成後 diff 為空），不是手改的。
- **偏離 1**（ThemeSystem 改了兩處）：合理。token 表下方那段原本是無條件說法，不改就會和新的 `.dark` 條目互相矛盾，違反 I-5。沒有擴大到 D2 排除的 `violet.css` 和 `MIGRATION.md`。
- **偏離 2**（README 範例改成 `@config`）：合理。原本的 `import arkitePreset from '@arkite-ui/core/tailwind'` 在 Tailwind v4 沒有可以放的位置；新寫法與 preset 檔頭註解、DESIGN 一致。
- **偏離 3**（突變檢查沒做）：本輪已補做，見上節。
- `src/tailwind-preset.compile.test.ts`：只接受解析到 `src/tailwind-preset.ts` 的模組，否則丟錯，不會靜默通過；用正則抽 `.rounded-*` 規則的方式在 M1–M4 下確實失敗。stub 掉 `tw-animate-css` 不影響圓角，驗證者用真檔編譯得到相同結果。
- changeset 是 patch，內容只描述文件更正，符合 D4。

### 觀察（不擋 SHIP，沒有失敗證據或屬 AC 本身的措辭）

- O-1：README「The preset only maps utilities to CSS variables」不完全精確。`boxShadow`、`transitionDuration`、`transitionTimingFunction` 是寫死的字面值，不是 CSS 變數。這是沿用 AC-06 的措辭，不影響使用者做出正確判斷。
- O-2：README 範例 `@config '@arkite-ui/core/tailwind';` 用套件 specifier 能否被 `@tailwindcss/node` 或 Vite 解析，本輪沒有在安裝後的 consumer 專案實測（repo 沒有 `@tailwindcss/node` 直接依賴）。寫法與 preset 檔頭註解相同。
- O-3：Proposal R2 的混合接法（另一份獨立編譯的 `app.css` 單用 preset）仍屬 non-goal，沒有驗證。

## 回歸

- `pnpm test`（unit）：105 檔、1564 個測試全過，與實作者收尾時一致。
- `pnpm vitest run --project style-browser src/theme/radius.style.test.tsx`：13/13。
- `pnpm format:check`：本 change 的實作檔通過（驗證者的新檔已用 prettier 格式化）。

## 未驗證範圍

- style-browser 只跑了 radius 一個檔，其他 style-browser 與 keyboard-browser 測試沒跑（本 change 沒有動任何 CSS 或元件）。
- 沒有在已安裝套件的外部 consumer 專案裡實測（O-2、O-3）。
- 只在 Chromium 上驗證，沒有測 Firefox 和 WebKit。

## 下一步

修正 F-1 後送 round-02。預期只需重跑 `ac05-06-docs.mjs` 和人工讀過 README，其餘證據不受影響。
