# 01 Design：已棄用 JS preset 的 radius 解析位置

revision: 1
based_on_proposal_revision: 1

本檔同時寫方案 B（文件化，建議）與方案 A（對齊）。閘門 A 選定後，沒選的那一節標「不採用」，不刪除。

## 1. 現行架構

```text
接法 C／B（styles.css，可另加 @config preset）
  @theme { --radius-lg: var(--radius); --radius-md: max(...); --radius-sm: max(...) }
     └─ Tailwind 輸出 :root { --radius-lg: ...; ... }  ← 在 :root 解析一次，子孫繼承計算後的值
  .rounded-lg { border-radius: var(--radius-lg) }       ← 子孫讀到的是 :root 的結果
  :root { --radius: 0.125rem }（index.css）

接法 A（只有 @import 'tailwindcss' + @config '@arkite-ui/core/tailwind'）
  arkiteConfig.theme.extend.borderRadius { lg: 'var(--radius)', md: 'max(...)', sm: 'max(...)' }
     └─ Tailwind 把值直接寫進 utility，不輸出 --radius-* 變數
  .rounded-lg { border-radius: var(--radius) }          ← 在每個元素自己身上解析，巢狀 --radius 會生效
  （沒有任何 --radius 宣告；consumer 必須自行定義）
```

接法 B 的 utility 讀 `var(--radius-*)`，代表 `styles.css` 的 `@theme` 優先於 preset 的同名 key（2.2 節探針 B 的輸出）。

## 2. 不變量

| ID  | 不變量                                                                         | 方案 | 對應 AC             |
| --- | ------------------------------------------------------------------------------ | ---- | ------------------- |
| I-1 | `styles.css` 接法的 `.rounded-*` 規則與 `--radius-*` 宣告與 base 逐字相同      | A、B | AC-01、AC-14        |
| I-2 | `styles.css` 接法下，巢狀覆寫 `--radius` 不改變三個 utility                    | A、B | AC-02               |
| I-3 | preset 除 `borderRadius`（方案 A 另加 `plugins`）以外的設定與 base 深度相等    | A、B | AC-03               |
| I-4 | preset 的 `md`／`sm` 運算式與 `@theme` 的同名變數字面相等（0.24.0 AC-11 延續） | A、B | AC-07、AC-11        |
| I-5 | 文件對巢狀覆寫的描述，與兩種接法的實際輸出一致                                 | B    | AC-05、AC-06、AC-07 |
| I-6 | 單用 preset 時，三個 utility 也在 `:root` 解析後繼承                           | A    | AC-10、AC-11、AC-13 |
| I-7 | 只在 `:root` 設 `--radius` 時，單用 preset 的結果與 base 相同                  | A    | AC-12               |

## 3. 方案 B：文件化（建議）

### 契約

- `@arkite-ui/core/tailwind` 的輸出**不變**。
- 文件契約改為有條件：「三個 step 在 `:root` 解析」是 `styles.css` 接法的保證；單用 preset 時不保證，並明確寫出實際行為。

### 文件修改要點

- `DESIGN.md` Radius 條目：在「All three steps are resolved there and inherited…」之後加一句，例如：「This holds when the library is loaded through `styles.css`. With only the deprecated JS preset (`@config "@arkite-ui/core/tailwind"`, no `styles.css`), Tailwind writes `var(--radius)` into the utilities themselves, so a nested override does change all three. Setting `--radius` on `:root` gives the same result either way.」文字由實作者定稿，必須涵蓋 AC-05 的 (a)(b)(c)。
- `llms-full.txt`：只能以 `pnpm generate:llms` 重新生成，不手改。
- `README.md` 第 2 節：「Or use the JS preset…」改為標明 deprecated、不提供變數值、建議 `styles.css`，並連到 `DESIGN.md` 的 Radius 條目。
- `src/stories/docs/ThemeSystem.mdx`：`.dark` 那一條加「（loaded through `styles.css`）」之類的限定。

### 鎖定測試（D3）

新增 unit 測試（建議 `src/tailwind-preset.compile.test.ts`，`unit` project，node 環境）：

- 以 `tailwindcss` 套件匯出的 `compile()` 編譯兩段 CSS：A＝`@import 'tailwindcss'; @config '<preset>';`、C＝`@import '<repo>/src/styles/index.css';`，`build(['rounded-lg','rounded-md','rounded-sm'])`。
- `tailwindcss` 是直接 devDependency；`compile()` 需要自己提供 `loadStylesheet`／`loadModule`（讀檔與載入 preset 模組）。不要從 `node_modules/.pnpm/@tailwindcss+node@*` 的路徑匯入（版本號寫死，0.24.0 的探針就是這樣，換版即壞）。若自行實作 loader 太繁瑣，可改用 `@tailwindcss/node`，但要先把它列為直接 devDependency。
- preset 來源用 `src/tailwind-preset.ts`（vitest 可直接 import TS），不依賴 `dist`，避免測試結果取決於有沒有先 build。
- 斷言：A 的 `.rounded-lg` 值為 `var(--radius)`，`.rounded-md`／`.rounded-sm` 的值等於 C 的 `--radius-md`／`--radius-sm` 宣告值；C 的三個 utility 為 `var(--radius-lg/md/sm)`。
- 測試檔頭註解寫明：這條測試失敗代表 preset 的解析位置變了，`DESIGN.md` Radius 條目的限定語要一起改。

## 4. 方案 A：對齊 preset 輸出（替代）

### 契約變更

- `borderRadius` 改為 `{ lg: 'var(--radius-lg)', md: 'var(--radius-md)', sm: 'var(--radius-sm)' }`。
- `plugins` 新增一個函式，以 `addBase({ ':root': { '--radius-lg': …, '--radius-md': …, '--radius-sm': … } })` 輸出與 `@theme` 字面相同的三個運算式。運算式以模組內常數定義一次，供 `borderRadius` 的註解與測試引用。
- 公開型別：`plugins` 由 `never[]` 變為函式陣列，會進入 `dist/tailwind-preset.d.ts`。不從 `tailwindcss/plugin` import（避免讓 pure data entry 依賴 tailwindcss runtime），以結構型別撰寫 `({ addBase }) => void`。

### 需要在實作前確認

1. 接法 A 中，`borderRadius.lg: 'var(--radius-lg)'` 不會被 Tailwind 轉成 `--radius-lg: var(--radius-lg)` 的循環 theme 變數（scratchpad 雛形在 4.2.1 沒有，但要以測試鎖住）。
2. 接法 B 中 `addBase` 的 `:root` 宣告與 `@theme` 的 `:root` 宣告值相同，computed 值與 base 一致（AC-14）。
3. R3：consumer 自訂 `@theme { --radius-lg: … }` 時兩者的優先順序。`@theme` 輸出在 `theme` layer、`addBase` 在 `base` layer，Tailwind 的 layer 順序是 `theme, base, components, utilities`，所以 **`addBase` 會蓋過 consumer 的 `@theme`**。這是方案 A 的新限制，要寫進 changeset；若要避免，`addBase` 改用 `:where(:root)` 也無法跨越 layer，只能接受或改成不輸出變數（那就回到現狀）。
4. `scripts/verify-tree-shaking.mjs` 的 pure-data 檢查、`size-limit` 的 10 kB、CJS 輸出都通過。

### Failure semantics

- consumer 沒定義 `--radius`：base 與方案 A 都得到無效的 `border-radius`（computed 0），行為不變。
- Tailwind 未來版本改變 JS config 的處理：由第 5 節的編譯測試捕捉。

### Rollback

單一 commit revert；preset 沒有持久化狀態。

## 5. 測試策略

| 不變量   | 測試                                                                                                                                                                           | 方案 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| I-1      | 編譯測試：C 與「C 加 `@config` preset」的 `.rounded-*` 與 `--radius-*` 宣告字串，與以 base 產生並提交的 fixture（或直接寫死的期望字串）相等                                    | A、B |
| I-2      | 既有 `src/theme/radius.style.test.tsx` 的 "a nested --radius override"（fast-check）                                                                                           | A、B |
| I-3      | 既有 `src/tailwind-preset.test.ts` 加一條：`theme.extend` 除 `borderRadius` 外與 base 寫死的快照相等（或對 key 集合與幾個代表值做斷言）                                        | A、B |
| I-4      | 既有 `src/tailwind-preset.test.ts` 的運算式同步測試（方案 A 改為比對 `addBase` 輸出的運算式）                                                                                  | A、B |
| I-5      | 第 3 節的鎖定測試，加上 Verify 時人工比對文件文字與 AC-05(a)(b)(c)                                                                                                             | B    |
| I-6、I-7 | 真瀏覽器（`style-browser` project）：載入以接法 A 編譯出的 CSS，fast-check 取 r、n，量 computed `border-radius`。編譯結果可在測試前由 node 產生到暫存 CSS，再以 `<style>` 注入 | A    |

突變檢查（Verify 用）：方案 B——把 preset 的 `lg` 改成 `var(--radius-lg)`，鎖定測試必須失敗。方案 A——拿掉 `addBase`、或把 `lg` 改回 `var(--radius)`，AC-10 的瀏覽器測試必須失敗。

## 6. 被否決方案

- 刪掉 preset 的 `borderRadius`：單用 preset 時退回 Tailwind 預設值，breaking。
- 移除 preset export：breaking，屬 1.0 規劃。
- 在 preset 輸出 `--radius` 的預設值：preset 從來不提供值，加了會和 `styles.css` 的 `:root { --radius }` 爭順序，且超出 issue 範圍。

## 修訂紀錄

- revision 1（2026-12-07）：初稿。
