# 00 Proposal：已棄用 JS preset 下巢狀 `--radius` 覆寫的行為與 `styles.css` 不同

revision: 1

來源：公開 issue foson-co/arkite-ui#8。base：main `1b6b106`（0.24.0 已發佈）。

## 1. 需求理解

Consumer 想讓頁面裡某一塊的圓角和其他地方不同，例如在某個容器上寫 `--radius: 12px`。文件（`DESIGN.md` 的 Radius 一節、`src/stories/docs/ThemeSystem.mdx`、`src/styles/themes/violet.css` 檔頭）說得很明確：`rounded-lg`／`md`／`sm` 三個 step 都在 `:root` 解析後繼承，所以巢狀覆寫 `--radius` 不會改到它們，只有直接寫 `var(--radius)` 的 CSS 看得到巢狀的值；要換圓角就設在 `:root`。

這個說法在標準接法（`@import '@arkite-ui/core/styles.css'`）下成立，在只用已棄用 JS preset（`@config '@arkite-ui/core/tailwind'`）的接法下不成立。對付費 consumer 的意義是：照著文件推論出來的行為，換一種接法就變了，而且沒有任何地方提醒。影響面很小：preset 已標 `@deprecated`，在 `:root` 設 `--radius`（文件的主要建議）兩種接法結果一樣，本機 workspace 也沒有任何 consumer 使用這個 preset（見第 2.4 節）。

## 2. 現況與落差

### 2.1 兩份 radius 定義

| 位置                                                                 | 內容                                                                                                                                                         | 產生的 utility                                                                                        |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `src/styles/index.css` 的 `@theme`                                   | `--radius-lg: var(--radius)`；`--radius-md`／`--radius-sm` 為 `max(calc(var(--radius) - 2px／4px), min(var(--radius), 2px))`；`:root { --radius: 0.125rem }` | `.rounded-lg { border-radius: var(--radius-lg) }`，`--radius-*` 寫在 `:root`，在那裡解析後繼承        |
| `src/tailwind-preset.ts` 的 `arkiteConfig.theme.extend.borderRadius` | `lg: 'var(--radius)'`；`md`／`sm` 與上面相同的運算式                                                                                                         | `.rounded-lg { border-radius: var(--radius) }`，運算式直接寫在 utility 裡，在**每個元素自己身上**解析 |

`src/tailwind-preset.test.ts` 要求 `borderRadius[step]` 與 `@theme` 的 `--radius-<step>` **字面相等**（0.24.0 AC-11）。這只保證「同一個 `--radius` 得到同一個值」，不保證「在哪個元素上解析」一樣。issue #8 的落差就出在後者。

### 2.2 重現（2026-12-07，本 change 撰寫時實測）

用 0.24.0 驗證留下的探針，以 repo 內的 `@tailwindcss/node@4.2.1` 對目前的 `dist/tailwind-preset.js` 與 `src/styles/index.css` 編譯 `rounded-lg/md/sm`：

```bash
node changes/2026-12-04-default-theme-soot/04-verify/acceptance/r02-preset-probe.mjs "$PWD"
```

```text
== A: tailwindcss + @config preset only
   .rounded-lg { border-radius: var(--radius); }
   .rounded-md { border-radius: max(calc(var(--radius) - 2px), min(var(--radius), 2px)); }
   .rounded-sm { border-radius: max(calc(var(--radius) - 4px), min(var(--radius), 2px)); }
== B: styles.css then @config preset
   .rounded-lg { border-radius: var(--radius-lg); }   （md、sm 同理；--radius-* 在 theme 中定義）
== C: styles.css only
   .rounded-lg { border-radius: var(--radius-lg); }   （同 B）
```

A 的規則就是 0.24.0 驗證時的突變 M-R1，那個突變在 Chromium 量到：巢狀 `--radius: 20px` 下 `rounded-lg` 變成 20px。B、C 與文件一致。結論：**issue #8 成立，只發生在單獨使用 preset、沒有 import `styles.css` 的接法 A**。這個差異 0.23.1 就存在，0.24.0 的下限公式沒有造成它，也沒有修掉它。

另外試了一個對齊方案的雛形（在 scratchpad 複製 preset，未動 repo）：`borderRadius` 改指 `var(--radius-lg/md/sm)`，再用 plugin 的 `addBase` 在 `:root` 定義這三個變數。接法 A 的輸出變成 `.rounded-lg { border-radius: var(--radius-lg) }` 加上 `:root` 的三個定義；接法 B 的 utility 不變，只是 `:root` 多一份相同的定義。技術上可行，見 D1 方案 A。

### 2.3 naive 假設會踩的坑

1. **「preset 與 `styles.css` 的運算式已經 test-enforced 相同，所以行為一樣」**：不對。字面相同，但一個寫進 `:root` 的變數，一個直接寫進 utility，解析的位置不同。現有測試抓不到這個差異。
2. **「接法 A 是一種完整的接法，只差圓角」**：不對。preset 只把 utility 對到 `var(--radius)`、`hsl(var(--primary))` 這些變數，**不定義任何值**。單用 preset 時 `:root` 沒有 `--radius`（探針 A 的輸出裡沒有任何 `--radius` 宣告），`rounded-lg` 是無效值，顏色 token 也都沒有定義；元件 class 也要 consumer 自己用 `@source` 指到 `dist`。也就是說，接法 A 的使用者一定已經自己定義了全部 token，或者其實也 import 了 `styles.css`，只是方式不同（見坑 3）。
3. **「有 import `styles.css` 就沒事」**：只有在同一個 Tailwind 編譯裡才成立。`README.md` 第 2 節的寫法是 `main.tsx` 裡 `import '@arkite-ui/core/styles.css'`，再於 `app.css` 用 preset。如果 `app.css` 是另一份獨立編譯（自己 `@import 'tailwindcss'` 再 `@config` preset），它也會產生 `.rounded-lg { border-radius: var(--radius) }`。兩份樣式表的 `.rounded-lg` 在同一個 `utilities` layer、特異性相同，後載入的勝出。**此情境是推論，未實測**，列為風險 R2。
4. **「把 preset 的 `borderRadius` 刪掉就會跟 `styles.css` 一致」**：不對。單用 preset 時刪掉就退回 Tailwind 預設的 `rounded-lg = 0.5rem`，圓角從此不跟主題走，是 breaking change。已否決。
5. **「改 preset 只影響接法 A」**：對齊方案在接法 B 也會讓 `:root` 多一份 `--radius-*` 宣告。值相同所以畫面不變，但 consumer 若在接法 A 自己用 `@theme` 定義了 `--radius-lg`，preset 的 `addBase` 會和它衝突（R3）。

### 2.4 使用者數

- `git grep` 本 repo：除了 `src/tailwind-preset.ts`、它的測試、`tsup.config.ts`、`scripts/verify-tree-shaking.mjs`、`package.json` exports 與文件以外，沒有使用者。
- 本機 workspace（`~/workspace/work` 下所有 repository，排除 `node_modules`／`dist`／`.git`）搜尋 `@arkite-ui/core/tailwind`：0 筆（arkite-ui 自身除外）。
- 外部 npm 使用者數無從得知。

### 2.5 文件裡提到 preset 的地方

| 位置                                                               | 現況                                                                                                                         | 與 #8 的關係                                                                |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `DESIGN.md` Spacing, radius, elevation 一節 Radius 條目            | 無條件寫「All three steps are resolved there and inherited, so overriding `--radius` on a nested element changes none of …」 | issue 指的就是這句。`llms-full.txt` 由 `scripts/generate-llms.mjs` 從它生成 |
| `README.md` 第 2 節「Or use the JS preset for Tailwind v4 config」 | 把 preset 列為 `styles.css` 之外的另一種接法，沒寫已棄用，也沒寫仍需要 token 定義                                            | 讓接法 A 看起來是被支援的完整接法                                           |
| `src/stories/docs/ThemeSystem.mdx` 約第 77–81 行                   | `violet.css` 的 `.dark` 也設 `--radius`，但「不會動到 `rounded-lg`／`md`／`sm`」                                             | 接法 A 下也不成立（巢狀 `.dark` 會讓三個 utility 回到 0.5rem）              |
| `src/styles/themes/violet.css` 檔頭註解                            | 同上                                                                                                                         | 同上；這是發佈的 CSS 檔裡的註解                                             |
| `MIGRATION.md`「v0.3.x → v0.4.0」第 3 節                           | 以 `tailwind.config.ts` 的 `presets: [arkitePreset]` 引入                                                                    | 歷史段落，Tailwind v4 不會自動讀 `tailwind.config.ts`；不在本 change 範圍   |
| `ARCHITECTURE.md`                                                  | 「Tailwind v4 preset with CSS variables」                                                                                    | 描述檔案用途，與 #8 無關                                                    |

## 3. 範圍決策（閘門 A）

| #           | 決策點                        | 建議                                                                                                                                                                                                                                          | 理由                                                                                                                                                                                                                                                                                                                                                                 |
| ----------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1          | 處理方式                      | **方案 B：只補文件**，在 `DESIGN.md` 的那句加限定語，說明單用 preset 時巢狀覆寫會改到三個 utility；README 的 preset 段落標示已棄用並說明它不提供 token 值                                                                                     | 使用者數：已知 0。修正成本：方案 A 本身不到 20 行，但要在一個「pure data」entry（`scripts/verify-tree-shaking.mjs` 的 `PURE_DATA_ENTRIES`）加入 plugin 函式、改寫 0.24.0 的同步測試、新增真瀏覽器的接法 A 測試，還會讓 preset 開始輸出 `:root` 宣告（新行為、R3）。為一個已棄用、單用時本來就不完整（坑 2）的接法增加這些，不划算。方案 B 讓文件說實話，零執行期風險 |
| D1 其他選項 | 方案 A：對齊 preset 輸出      | `borderRadius` 改為 `var(--radius-lg/md/sm)`，preset 以 `addBase` 在 `:root` 定義這三個變數（運算式與 `@theme` 測試同步）。兩種接法的巢狀行為一致，文件不需要限定語。已確認 Tailwind 4.2.1 可行（2.2 節）。適合：預期 1.0 前仍有人單用 preset |
| D1 已否決   | 刪掉 preset 的 `borderRadius` | 坑 4，breaking                                                                                                                                                                                                                                |
| D1 已否決   | 移除整個 preset export        | breaking，屬 1.0 規劃，不在 issue 範圍                                                                                                                                                                                                        |
| D2          | 方案 B 的文件範圍             | `DESIGN.md`（含重新生成的 `llms-full.txt`）、`README.md` 的 preset 段落、`ThemeSystem.mdx` 那一條                                                                                                                                             | 三處都是 consumer 會讀到的現行說明。`violet.css` 檔頭不改：它是發佈 CSS 裡的註解，而且只在同時用 `violet.css` 時才讀得到，那時多半也 import 了 `styles.css`；改它還會和並行 change 碰同一個目錄。`MIGRATION.md` 的 v0.4 段落是歷史紀錄，不改                                                                                                                         |
| D3          | 是否加「鎖定現況」的測試      | **加**：一個 unit 測試以 Tailwind 編譯接法 A 與 C，斷言 A 的 `rounded-lg/md/sm` 直接讀 `var(--radius)`、C 讀 `var(--radius-*)`                                                                                                                | 文件的限定語描述的是 preset 的實際輸出。日後有人改 preset，測試會失敗並提醒同步文件。成本低（純 node，不需瀏覽器）                                                                                                                                                                                                                                                   |
| D4          | 是否加 changeset              | **加 patch changeset**（只描述文件更正）                                                                                                                                                                                                      | `DESIGN.md`、`llms-full.txt` 都在 npm 套件的 `files` 裡，consumer 會拿到更新後的文件                                                                                                                                                                                                                                                                                 |
| D5          | issue #8 的處置               | 實作合併後以 commit 關閉，留言說明選了哪個方案、在哪個版本出貨                                                                                                                                                                                | 比照 #6、#7                                                                                                                                                                                                                                                                                                                                                          |

### Non-goals

- 移除或重寫 `@arkite-ui/core/tailwind` preset 的其他部分（顏色、陰影、字體）。它們的值都是在 utility 裡直接寫 `hsl(var(--x))`，同樣有「在元素自己身上解析」的特性，但色彩變數本來就是設計成可以巢狀覆寫的，沒有文件宣稱相反的行為。
- `MIGRATION.md` v0.3→v0.4 段落裡 `tailwind.config.ts` 寫法的更新。
- 坑 3 的混合接法的支援或文件化（列為風險，等有實際回報再處理）。
- `styles.css` 接法的任何行為改變。

## 4. 驗收條件

Bug 類 change，以三欄描述，AC 依 D1 分兩組。閘門 A 選定後，沒選的那組標 removed（ID 不回收）。

### 共同（兩個方案都適用）

|                | 內容                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 現行行為       | 單用 preset 時，巢狀覆寫 `--radius` 會改變該元素內的 `rounded-lg/md/sm`；文件說不會                                                        |
| 預期行為       | 方案 B：文件寫明這個差異；方案 A：preset 的行為與 `styles.css` 一致                                                                        |
| 不得改變的行為 | `styles.css` 接法（含同時 `@config` preset）的 utility 輸出與 computed 值；`:root` 設 `--radius` 在兩種接法的結果；preset 的其他 theme key |

- **AC-01** WHEN 以 `@import '<repo>/src/styles/index.css'` 編譯（不論是否另外 `@config` preset）THE SYSTEM SHALL 產生與 base `1b6b106` 逐字相同的 `.rounded-lg`、`.rounded-md`、`.rounded-sm` 規則，以及相同的 `--radius-lg`／`--radius-md`／`--radius-sm` 宣告。
- **AC-02** `[property]` WHEN 載入 `styles.css`，`:root` 的 `--radius` 為 0–32px 的任意值 r、某個巢狀元素的 `--radius` 為 0–48px 的任意值 n THE SYSTEM SHALL 使該巢狀元素內的 `rounded-lg/md/sm` computed 值與區域外相同，並符合 lg＝r、md＝max(r−2px, min(r, 2px))、sm＝max(r−4px, min(r, 2px))（即現有 `src/theme/radius.style.test.tsx` 的巢狀覆寫測試繼續通過）。
- **AC-03** WHEN 讀取 `@arkite-ui/core/tailwind` 的 `theme.extend` THE SYSTEM SHALL 使 `borderRadius` 以外的每個 key（`colors`、`fontFamily`、`fontSize`、`boxShadow`、`transitionTimingFunction`、`transitionDuration`）與 base 深度相等，`darkMode`、`content` 不變。
- **AC-04** WHEN 執行 `pnpm test`、`pnpm lint`、`pnpm typecheck`、`pnpm size`、`node scripts/verify-tree-shaking.mjs` THE SYSTEM SHALL 全部通過，且 `dist/tailwind-preset.js` 仍小於 10 kB、不含 `"use client"`。

### 方案 B（文件化，建議）

- **AC-05** WHEN 閱讀 `DESIGN.md` 的 Radius 條目 THE SYSTEM SHALL 同時寫明：(a) 「三個 step 在 `:root` 解析、巢狀覆寫不影響它們」適用於以 `styles.css` 載入；(b) 只以已棄用的 `@config '@arkite-ui/core/tailwind'` 載入、沒有 import `styles.css` 時，三個 utility 直接讀 `var(--radius)`，巢狀覆寫會改變它們；(c) 在 `:root` 設 `--radius` 在兩種接法下結果相同。且 `llms-full.txt` 的對應段落與之逐字相同，`pnpm generate:llms` 之後 `git diff --exit-code llms.txt llms-full.txt` 為 0。
- **AC-06** WHEN 閱讀 `README.md` 第 2 節的 JS preset 段落 THE SYSTEM SHALL 寫明：preset 已棄用、建議改用 `styles.css`；preset 只把 utility 對應到 CSS 變數，不定義 `--radius`、顏色等變數的值；以及 AC-05(b) 的差異（可用連到 `DESIGN.md` 的連結代替全文）。WHEN 閱讀 `src/stories/docs/ThemeSystem.mdx` 中「`.dark` 不動三個 utility」那一條 THE SYSTEM SHALL 帶有「以 `styles.css` 載入時」的限定。
- **AC-07** WHEN 以 Tailwind 編譯「`@import 'tailwindcss'` 加 `@config` 指向 preset」THE SYSTEM SHALL 產生 `.rounded-lg { border-radius: var(--radius) }`，`.rounded-md`／`.rounded-sm` 的值與 `styles.css` 的 `--radius-md`／`--radius-sm` 運算式字面相等（即 preset 輸出不變，並由新的 unit 測試鎖住；這條測試日後失敗時須同步更新 AC-05 的文件）。

### 方案 A（對齊 preset，替代）

- **AC-10** `[property]` WHEN 單用 preset 編譯（`@import 'tailwindcss'` 加 `@config` preset，不 import `styles.css`），頁面在 `:root` 設 `--radius` 為 0–32px 的任意值 r、某巢狀元素設 `--radius` 為 0–48px 的任意值 n THE SYSTEM SHALL 使巢狀元素內 `rounded-lg/md/sm` 的 computed 值等於區域外的值，且符合 AC-02 的公式。
- **AC-11** WHEN 單用 preset 編譯 THE SYSTEM SHALL 在 `:root` 輸出 `--radius-lg`、`--radius-md`、`--radius-sm` 三個宣告，運算式與 `styles.css` `@theme` 的同名變數字面相等（測試強制同步），且 `.rounded-lg/md/sm` 分別為 `var(--radius-lg/md/sm)`。
- **AC-12** WHEN 單用 preset，只在 `:root` 設 `--radius`（r 為 0–32px）THE SYSTEM SHALL 使任一元素的 `rounded-lg/md/sm` computed 值與 base 版本相同（符合 AC-02 公式）。
- **AC-13** WHEN 單用 preset 並同時載入 `violet.css`，`.dark` 掛在巢狀元素上 THE SYSTEM SHALL 使該元素內的 `rounded-lg/md/sm` 與 `:root` 解析的值相同（與 `styles.css` 接法一致）。
- **AC-14** WHEN 同時 import `styles.css` 與 `@config` preset THE SYSTEM SHALL 使 AC-01 成立；`:root` 上 `--radius-*` 的 computed 值與 base 相同（允許重複宣告，但值必須相同）。
- **AC-15** WHEN 閱讀 `DESIGN.md`、`README.md`、`ThemeSystem.mdx` THE SYSTEM SHALL 不出現「單用 preset 時行為不同」的限定（因為已一致）；`CHANGELOG`（changeset）寫明單用 preset 時巢狀覆寫 `--radius` 不再改變三個 utility，且 preset 會在 `:root` 輸出 `--radius-lg/md/sm`。

## 5. 資安觸發標注

無。不涉及認證、資源存取、CI 憑證、CSRF、上傳／webhook、AI/LLM。

## 6. 風險／未決

- **R1（方案 A）行為改變**：已知 0 使用者，但若外部有人單用 preset 並**依賴**巢狀覆寫會改變圓角（這是目前實際行為），方案 A 會讓他們的畫面變。changeset 須寫明。方案 B 沒有這個風險。
- **R2 混合接法（坑 3）未實測**：`styles.css` 與另一份含 preset 的樣式表分開編譯時，誰後載入誰勝。方案 A 會讓兩份的 `.rounded-*` 一致而消除它；方案 B 不處理，只在 README 建議改用 `styles.css`。
- **R3（方案 A）`:root` 宣告衝突**：consumer 單用 preset 且自己在 `@theme` 寫了 `--radius-lg` 時，preset 的 `addBase` 與之同時存在，結果取決於 layer 順序（`base` layer 低於未分層的宣告與 `theme` layer 的關係需在 Design 驗證）。
- **R4（方案 A）pure data entry 加入函式**：`tailwind-preset.js` 目前是純資料；加 plugin 函式要確認 `verify-tree-shaking.mjs`、size-limit、CJS 輸出與型別（`tailwind-preset.d.ts` 的 `plugins` 型別從 `never[]` 改變）沒有問題。
- **並行**：A／B（`2026-12-07-hover-signals`、`2026-12-07-contrast-focus`）會改 `src/styles/index.css` 與 `DESIGN.md`。方案 B 不動 `index.css`，但會改 `DESIGN.md` 的 Radius 條目與 `llms-full.txt`，合併時要注意 `DESIGN.md` 與生成檔的衝突（生成檔一律重新生成，不手動合併）。

## 修訂紀錄

- revision 1（2026-12-07）：初稿。
