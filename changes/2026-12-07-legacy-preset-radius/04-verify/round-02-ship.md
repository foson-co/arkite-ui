# Verify round 02：legacy-preset-radius（#8，方案 B）

verdict: SHIP

- 被驗證 commit：`46ee10f`（`feat/legacy-preset-radius`；F-1 修正由 orchestrator 提交）
- 上一輪：`round-01-fix.md`（於 `89708e5`，F-1）
- `d81faae..46ee10f` 的產品 diff：只有 `README.md` 一行（第 155 行 preset 段落）；`src/`、`DESIGN.md`、`llms*.txt`、ThemeSystem 未變
- 驗證者：獨立 agent，2026-12-07

## F-1 複驗

新段落：preset 把 utility 對應到 theme 值，大多是 CSS 變數、少數是固定值（shadows、durations）；不定義變數；不會產生部分元件 utility（`hover:bg-primary-hover`、`animate-shimmer`、`shadow-sticky-right` 只在 `styles.css` 才有，所以單用 preset 時 primary 按鈕 hover 不變色）；巢狀 `--radius` 差異與 DESIGN 連結保留。

| 檢查                                                                           | 結果 | 證據                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------ | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 「differs in one behaviour」已移除                                             | PASS | `acceptance/r02-readme.mjs`                                                                                                                                                                                                                        |
| 段落點名的 3 個 utility 確實只在 styles.css 產生                               | PASS | `r02-readme.mjs` 逐一以 Tailwind 編譯：三者 preset-alone=false、styles.css=true                                                                                                                                                                    |
| 6 個 styles.css-only utility 的描述                                            | PASS | `f1-one-behaviour.mjs` 仍列出 6 個（`bg-primary-hover`、`bg-destructive-hover`、`hover:bg-primary-hover`、`animate-accordion-down`、`animate-shimmer`、`shadow-sticky-right`）。段落以「for example」舉其中 3 個，沒有宣稱只有這幾個，與實測不衝突 |
| primary 按鈕 hover 不變色                                                      | PASS | `src/components/button/Button.tsx:34` primary variant 為 `… hover:bg-primary-hover …`，而該 utility 在 preset-alone 不產生                                                                                                                         |
| 「大多是 CSS 變數、少數固定值（shadows、durations）」                          | PASS | `r02-readme.mjs` 走訪 `theme.extend` 葉值：48 個含 `var(`、17 個固定值；固定值包含 `boxShadow` xs–2xl 與 `sticky-left`、全部三個 `transitionDuration`（另有 fontFamily、fontSize.2xs、easing）。順帶解決 round-01 O-1                              |
| AC-06 原要求（deprecated、建議 styles.css、不定義變數、巢狀差異、DESIGN 錨點） | PASS | `ac05-06-docs.mjs` ALL PASS（見下方「測試調整」）                                                                                                                                                                                                  |

## 回歸（其他 AC）

| AC                | 結果 | 證據（於 `46ee10f` 重跑）                                                                                                        |
| ----------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------- |
| AC-01、AC-07      | PASS | `ac01-07-compile.mjs` ALL PASS                                                                                                   |
| AC-02、AC-05 行為 | PASS | `browser-nested.mjs` ALL PASS（Chromium、fast-check seed 20261207）                                                              |
| AC-03             | PASS | `ac03-preset-config.mjs` ALL PASS                                                                                                |
| AC-04             | PASS | `pnpm test` 105 檔、1564 個測試通過；只改 README，無程式碼與 build 產物變動，lint/typecheck/size/tree-shaking 沿用 round-01 結果 |
| AC-05 文字        | PASS | `ac05-06-docs.mjs` ALL PASS；`pnpm generate:llms` 後 `llms.txt`、`llms-full.txt` 無變動                                          |

突變：本輪沒有程式碼變動，round-01 的 M1–M6 結果仍適用，不重做。`git diff -- src` 為空。

## 測試調整（如實記錄）

`ac05-06-docs.mjs` 第 71 行原本比對字面「does not define any of them」，新句改寫為「It does not define the variables」，語意相同（仍符合 AC-06「不定義 `--radius`、顏色等變數的值」，且「declare `--radius`, the colors」仍須存在）。正則放寬為 `/does not define (any of them|the variables)/`，沒有放寬其他條件。

## 觀察（不擋 SHIP）

- O-4：段落說「does not generate every utility **the components use** — for example … `animate-shimmer` …」，但 `src/` 內沒有任何元件使用 `animate-shimmer`（`grep -rn shimmer src` 只命中 `src/styles/index.css` 的 `--animate-shimmer` 與 `@keyframes shimmer`）。它確實只在 `styles.css` 才有，主張本身成立，只是這個例子不是元件 utility；`hover:bg-primary-hover`（Button）與 `shadow-sticky-right`（Table）是。可順手換成元件真正用到的，非必修。
- round-01 的 O-2、O-3 維持不變（未在外部 consumer 實測 `@config` 套件路徑；混合接法屬 non-goal）。

## 未驗證範圍

同 round-01：只在 Chromium；style-browser 只跑 radius；沒有外部 consumer 實測。

## 裁決

SHIP。AC-01–AC-07 全部 PASS，round-01 唯一的 FIX（F-1）已修正並以實測確認新說法正確，無回歸。
