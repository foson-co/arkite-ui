# 01 Design：Hover 訊號

revision: 6
based_on_proposal_revision: 6

本文件以閘門 A 採納 Proposal 建議值為前提（閘門 A 2026-12-07：D1 = B、D3、D5 到 D11，D12／D13 = G3）。D1 退回方案 A 時的差異寫在 3.6。rev 3 以 D17 = A、D18–D20 採建議值為前提（閘門 A 2026-12-07 確認）；FIX-1 的方案比較在 3.7。rev 4 以 D19 的四行寫法為前提（閘門 A 2026-12-07 確認），FIX-3 的機制在 3.8。rev 5 以 D20 rev 5「`applyTheme(theme, el)` 自己寫好子樹的三個 `--color-primary*`」為前提（閘門 A 2026-12-07，使用者裁決），取代 3.8 的四行寫法；機制在 3.9。rev 6 以 D20 rev 6「`<body>` 比照 `<html>`，不寫 `--color-*`」為前提（閘門 A 2026-12-07，使用者裁決），改寫 3.9 的判斷。

## 修訂紀錄

| revision | 日期       | 內容                                                                                                                                                                                                                                                                                                                                                                                                                                                                | 受影響下游             |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1        | 2026-12-07 | 初版                                                                                                                                                                                                                                                                                                                                                                                                                                                                | —                      |
| 2        | 2026-12-07 | 閘門 A 將 #9 改為 G3：I-9 改寫、I-12 補「棄用的 union 成員仍可編譯」；第 6 節改為棄用契約；8.1、8.2、8.5、9.1 對應調整                                                                                                                                                                                                                                                                                                                                              | Plan S4、readiness     |
| 3        | 2026-12-07 | verify round-01 FIX-1（契約錯誤）：混色方向改在 `:root` 解析成繼承值 `--color-primary-hover-mix`（Proposal D17–D20）。第 1 節資料流、I-1、I-5 改寫，新增 I-13；3.2 規則形狀、3.3 推演補巢狀 `.dark` 與子容器；新增 3.7 方案比較；4.1、4.2、8.1、8.2、8.5、9.1、10 對應調整                                                                                                                                                                                          | Plan S6、S7、readiness |
| 4        | 2026-12-07 | verify round-02 FIX-3（Proposal rev 4 坑 15、D19、AC-38）：子樹整套重新解析寫法改為 `--primary-hover-mix: initial` 加帶 fallback 的 `--color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%))`。新增 I-14、3.8（機制與失敗語意）；3.3 加一列；4.1 的 CSS 變數列、8.2、10 對應調整。樣式表、`createTheme()`、`applyTheme()` 的契約與輸出不變                                                                                                                | Plan S8、readiness     |
| 5        | 2026-12-07 | verify round-03 FIX-4（Proposal rev 5 坑 16、D19、D20、AC-39、AC-40）：`applyTokens()` 在目標不是 `<html>` 時於 inline 寫 `--color-primary`、`--color-primary-foreground`、`--color-primary-hover-mix` 三個字面值。I-8 補元素版，I-14 改寫，新增 I-15（`<html>` 不寫 `--color-*`）；3.3 改兩列、加三列；3.8 標為被取代；新增 3.9（機制、為何字面值、失敗語意）；4.1 的三列、8.1、8.2、8.5、9.1、10 對應調整。樣式表、`createTheme()`、`themeToCSS()` 與公開簽章不變 | Plan S9、readiness     |
| 6        | 2026-12-07 | verify round-04 FIX-5（Proposal rev 6 坑 17、D20、AC-17、AC-30 (g)、AC-32 (g)、AC-41）：`applyTokens()` 的元素分支改為排除 `<html>` 與 `<body>`（`ownerDocument.documentElement`、`ownerDocument.body`）。I-8、I-15 改寫；3.3 加一列；3.9 的判斷與理由改寫，補 portal 與其他 token 的範圍；4.1 兩列、8.1、8.2、8.5、9.1、10 對應調整。樣式表、`createTheme()`、`themeToCSS()` 與公開簽章不變                                                                        | Plan S10、readiness    |

## 1. 現行架構與資料流

```text
主題來源                       :root（<html>）                      <body>                 元素
--primary（樣式表/applyTheme） → --color-primary = hsl(var(--primary))   （繼承代換後的值）
                               → --color-primary-hover-mix = hsl(var(--primary-hover-mix, 0 0% 0%))   （rev 3，繼承代換後的值）
                               → --color-primary-hover = mix(…, var(--color-primary-hover-mix))   探針 = --color-primary
                                                                          @container 成立 → body > * 改寫為 mix(自己的 --color-primary, white)
utility：hover:bg-primary-hover → background-color: var(--color-primary-hover)
```

要點：未註冊的自訂屬性在宣告它的元素上代換 `var()`，之後繼承的是代換後的 token 串。（rev 3）hover 用到的三個值——填色 `--color-primary`、前景 `--color-primary-foreground`、方向 `--color-primary-hover-mix`——都必須以這種方式在同一處（`:root`）解析；rev 2 的逐元素規則直接讀原始 `--primary-hover-mix`，讓方向在每個元素自己身上解析，巢狀 `.dark` 因而拿到 dark 的方向配 light 的填色（verify round-01 FIX-1，Proposal 坑 14）。所以 `:root` 宣告的 `--color-*` 對整頁固定，子樹只改 `--primary` 不影響填色（O-1），子樹改 `--color-primary` 會改填色，但 `--color-primary-hover` 仍是 `:root` 的值，除非某條規則在該子樹的元素上**重新宣告**它。

## 2. 不變量

| ID   | 不變量                                                                                                                                                                                                                                                                                                                                                                                                      | 測試策略                                                                                                                         |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| I-1  | 在支援 style query 的瀏覽器，任一元素 X 若繼承到的 `--color-primary-hover` 是元件庫自己的值，則 X 的 hover = 方向（X 的父元素畫出的主色）套用在 X 自己的 `--color-primary` 上；方向為：父元素畫出墨色 → 提亮，否則 → 往 X 繼承到的 `--color-primary-hover-mix` 混（rev 3）                                                                                                                                  | AC-01 到 AC-06、AC-35 的瀏覽器測試（Chromium、WebKit）                                                                           |
| I-2  | consumer 寫在任何元素 E 上的 `--color-primary-hover`（不等於元件庫在 E 處的值）在 E 的整個子樹勝出                                                                                                                                                                                                                                                                                                          | AC-07                                                                                                                            |
| I-3  | 沒有子樹品牌色時，全頁所有元素的 hover 與 0.24.0 相同                                                                                                                                                                                                                                                                                                                                                       | AC-05、AC-06（對 0.24.0 基準逐字比對）                                                                                           |
| I-4  | 不支援 style query 時，每個元素的 hover = `:root` 的值                                                                                                                                                                                                                                                                                                                                                      | AC-08 原始碼斷言：重新宣告只出現在 `@container` 內                                                                               |
| I-5  | `--primary-hover-mix` 未設定時等同黑；樣式表本身永不把它設成白。（rev 3）樣式表不宣告名稱恰為 `--primary-hover-mix` 的屬性；只在 `:root` 宣告一次 `--color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%))`，除此之外不讀 `--primary-hover-mix`                                                                                                                                                   | AC-08 原始碼斷言（名稱比對要排除 `--color-primary-hover-mix`，例如 `(?<![\w-])--primary-hover-mix\s*:`）；AC-05                  |
| I-6  | `createTheme()` 的任一模式：`primary-foreground` 對 hover ≥ 4.5                                                                                                                                                                                                                                                                                                                                             | AC-13 窮舉 4096 個輸入                                                                                                           |
| I-7  | `createTheme()` 除 `primary-hover-mix` 外的輸出與 0.23.1 相同；不需要往白的輸入整體相同                                                                                                                                                                                                                                                                                                                     | AC-14（對凍結 fixture）                                                                                                          |
| I-8  | `applyTheme()`／`applyDarkTheme()` 之後，目標元素的 `--primary-hover-mix` inline 值恰等於該主題該模式的值，主題沒有就不存在。（rev 5；rev 6 排除 `<body>`）目標不是 `<html>` 也不是 `<body>` 時，另有 inline `--color-primary`、`--color-primary-foreground`、`--color-primary-hover-mix` 恰為該主題該模式的 `hsl(primary)`、`hsl(primary-foreground)`、`hsl(primary-hover-mix ?? 0 0% 0%)`，每次套用都重寫 | AC-17（含元素版；單元測試與瀏覽器測試）                                                                                          |
| I-9  | （rev 2）`variant="gradient"` 的 class 與 `primary` 逐字相同，所以兩者在任何主題、尺寸、狀態下的 computed 樣式相同；棄用警告只在非 production、每個元件每個頁面生命週期最多一次                                                                                                                                                                                                                             | AC-25（逐項比對）、AC-26（`console.warn` spy、`NODE_ENV` 兩種）                                                                  |
| I-10 | 三種次要按鈕的 hover 都是不透明的 `--color-secondary-hover`                                                                                                                                                                                                                                                                                                                                                 | AC-20 到 AC-23                                                                                                                   |
| I-11 | TS 複本（`contrast.ts`）與 CSS 的方向規則一致                                                                                                                                                                                                                                                                                                                                                               | AC-16                                                                                                                            |
| I-12 | `destructive`、`link`、三個 gradient utility、其他元件的 `hover:bg-secondary` 不變；`ButtonVariant` 仍接受 `'gradient'`（既有程式碼可編譯）                                                                                                                                                                                                                                                                 | AC-24、AC-27、AC-28、AC-29                                                                                                       |
| I-13 | （rev 3）任一元素 X 重算 hover 時使用的方向，等於 X 繼承到的 `--color-primary-hover-mix`：`:root` 解析的值，或 consumer 在 X 或其祖先自設的值。X 或其祖先命中改寫原始 `--primary-hover-mix` 的規則（主題 CSS 的 `.dark`、子容器的 inline style）不改變 X 的 hover                                                                                                                                           | AC-35（含 4096 窮舉）、AC-36、AC-37 (IF 句)                                                                                      |
| I-14 | （rev 4，rev 5 改寫）子樹 E 以 `applyTheme(T, E)`／`applyDarkTheme(T, E)` 套主題時，E 的 `--color-primary-hover-mix` 恰為 T 該模式的方向：T 有 `primary-hover-mix` 時為其值，沒有時為黑；不讀祖先（`<html>`、外層子樹）或命中 E 的規則（主題 CSS 的 `.dark`）的 `--primary-hover-mix`，與 consumer 是否、如何（inline 或規則、先後）在 E 上寫過 rev 4 寫法無關，也永不 guaranteed-invalid                   | AC-38（(a) preset、(b) 頁面往白、(c) 帶 key 的主題）、AC-39（FIX-4 的 inline 與主題 CSS 排後、純 CSS 字面值）、AC-40（巢狀子樹） |
| I-15 | （rev 5）`applyTheme()`／`applyDarkTheme()` 套在 `<html>`（省略 element 或傳 `document.documentElement`）時不寫任何 `--color-*`；`<html>` 上的行為與 rev 4 相同。（rev 6）套在 `<body>`（`el === el.ownerDocument.body`）時同樣不寫，`<body>` 上的呼叫與 0.24.0、同頁不呼叫相同；判斷以 `ownerDocument` 為準，iframe 內的 `<html>`、`<body>` 亦然                                                           | AC-17 單元測試（`<html>`、`<body>` 無 `--color-*`，含 iframe）；AC-41 瀏覽器測試；AC-05、AC-15、AC-18 既有測試不變               |

## 3. #20：逐元素重算的 CSS 機制

### 3.1 為什麼要看父元素

沒有名稱的 `@container style(...)` 以父元素為容器（所有元素都是 style container）。規則寫在 `body *`，每個元素 X 依父元素 P 的探針決定是否、以及如何重新宣告自己的 `--color-primary-hover`；重新宣告的值用 X 自己的 `--color-primary` 代換。品牌色設在 E 時，E 的子元素的父元素就是 E，看得到 E 的品牌色。

### 3.2 規則的形狀（契約，非逐字實作）

```css
:root {
  --arkite-ink: 24 10% 13%; /* 私有，與 :root 的 --primary、defaultTheme.light.primary 同步 */
  /* rev 3：公開；方向在 :root 解析一次後繼承，與 --color-primary 相同（不放 @theme，D18） */
  --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));
}
@theme {
  --color-primary-hover: color-mix(
    in oklab,
    var(--color-primary) 88%,
    var(--color-primary-hover-mix)
  );
}

@property --arkite-primary-probe {
  syntax: '<color>';
  inherits: true;
  initial-value: transparent;
}
@property --arkite-primary-hover-probe {
  syntax: '<color>';
  inherits: true;
  initial-value: transparent;
}

@layer base {
  body,
  body * {
    --arkite-primary-probe: var(--color-primary);
    --arkite-primary-hover-probe: var(--color-primary-hover);
  }
  /* 守門 G：父元素的 hover 仍是元件庫自己的值（加深或提亮其主色） */
  @container style(--arkite-primary-hover-probe: <加深式>) or style(--arkite-primary-hover-probe: <提亮式>) {
    body * {
      --color-primary-hover: <加深式>;
    }
  }
  @container style(--arkite-primary-probe: hsl(var(--arkite-ink))) and (<守門 G>) {
    body * {
      --color-primary-hover: <提亮式>;
    }
  }
}
/* <加深式> = color-mix(in oklab, var(--color-primary) 88%, var(--color-primary-hover-mix))   （rev 3；rev 2 讀 hsl(var(--primary-hover-mix, 0 0% 0%))）
   <提亮式> = color-mix(in oklab, var(--color-primary) 88%, white)
   查詢內的 var() 以容器（父元素）解析；規則內的 var() 以 X 自己解析。 */
```

- 探針是註冊為 `<color>` 的內部屬性，比對的是 computed 顏色，不受壓縮工具改空白或數字寫法影響（沿用 0.24.0 的設計）。
- `<body>` 本身不被重新宣告：它的容器是 `<html>`，`<html>` 沒有探針（Safari 也不能以 document element 為容器），兩個引擎一致。
- 規則放在 `@layer base`，consumer 不分層的覆寫一律勝出。

### 3.3 各情境的推演

| 情境                                                                                                                            | 結果                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 預設 light、無子樹品牌色                                                                                                        | `<body>` 的 hover 是 `:root` 的加深墨色（守門成立）、主色是墨色 → `<body>` 的每個子元素提亮；之後每一層父元素的 hover 都是提亮其主色 → 守門成立、主色墨色 → 繼續提亮。與 0.24.0 相同                                                                                                                                                                                                                                                       |
| `#root` 品牌藍                                                                                                                  | `#root` 的父元素 `<body>` 是墨色 → `#root` 自己提亮（藍色提亮，限制 AC-09）；`#root` 的子元素：父元素 hover = 提亮其主色 → 守門成立，主色藍 ≠ 墨 → 加深藍                                                                                                                                                                                                                                                                                  |
| `:root` 覆寫                                                                                                                    | `<body>` 的 hover 是 consumer 值 → 守門不成立 → 沒有任何重新宣告，全頁繼承 consumer 值                                                                                                                                                                                                                                                                                                                                                     |
| 巢狀 `.dark`（預設 light）                                                                                                      | `.dark` 改 `--primary`，但 `--color-primary` 仍是墨色 → 其子元素提亮（與 0.24.0 相同；這是用 `--arkite-ink` 而非 `--primary` 字面的原因，D3）                                                                                                                                                                                                                                                                                              |
| `createTheme()` dark（`--primary-hover-mix: 0 0% 100%`）                                                                        | `:root` 的 hover 已是往白；守門的加深式也用同一個 mix → 成立 → 每個元素以同一 mix 重新宣告，值不變                                                                                                                                                                                                                                                                                                                                         |
| （rev 3）`themeToCSS(createTheme('#2563eb'))` 的 light 頁面裡的巢狀 `.dark`                                                     | `.dark` 規則改了該元素的 `--primary`、`--primary-hover-mix`，但 `--color-primary`、`--color-primary-hover-mix` 都是 `:root` 解析後繼承的 light 值 → 每個後代以 light 填色、往黑重新宣告 → 與頁面頂層、0.24.0 相同（AC-35）。rev 2 讀原始 `--primary-hover-mix`，此處得到往白（4.08）                                                                                                                                                       |
| （rev 3，rev 5 改寫）violet 頁面，子容器 el 上 `applyDarkTheme(createTheme('#2563eb'), el)`                                     | rev 3／4：el 的 inline `--primary`、`--primary-hover-mix` 都不影響已解析的 `--color-*` → 後代與頁面相同。rev 5：el 另有 inline `--color-primary: hsl(221 83% 61%)`、`--color-primary-hover-mix: hsl(0 0% 100%)` → el 的子元素以 el 的填色往白重新宣告（AC-36、AC-37 (b)）；el 之外不受影響                                                                                                                                                 |
| （rev 3）子樹 E 設 `--color-primary` 與 `--color-primary-hover-mix`                                                             | E 的子元素：守門以 E 的值比對 E 的 hover（E 自己以 E 的 mix 重新宣告，或父元素是墨色時提亮）→ 成立 → 以 E 的填色、E 的 mix 加深（AC-37）                                                                                                                                                                                                                                                                                                   |
| （rev 4，被 rev 5 取代）子樹 E 以四行寫法整套重新解析，`applyTheme(violet, E)`（violet 無 key），頁面為預設主題或 `<html>` 往白 | E 上 `--primary-hover-mix` 的規則值 `initial`（inline 已被移除）→ `var()` 取 fallback `0 0% 0%` → E 的子元素以 violet 往黑加深。但寫成 inline 時 `initial` 被 `removeProperty` 刪掉、主題 CSS 的 `.dark` 排在後面時蓋掉 `initial` → 繼承往白（坑 16，3.73）                                                                                                                                                                                |
| （rev 5）`applyTheme(violet, E)`，E 不寫任何 CSS，頁面任意                                                                      | E 的 inline `--color-primary: hsl(violet)`、`--color-primary-hover-mix: hsl(0 0% 0%)`（字面值）→ E 的子元素：守門以 E 的值比對 E 的 hover（E 自己以 E 的 mix 重新宣告，或父元素是墨色時提亮其主色）→ 成立 → 以 violet 往黑加深（AC-38）。E 帶 `dark` class、主題 CSS 的 `.dark` 命中 E 只改原始 token，不改字面值（AC-39 (b)）；E 的 inline 先前寫的四行被三個 `setProperty` 覆蓋、`--primary-hover-mix` 被移除，不影響字面值（AC-39 (a)） |
| （rev 5）E 套 T1、E 內 F 套 T2                                                                                                  | F 的字面值蓋過從 E 繼承的值 → F 的子元素以 T2 重算；E 內 F 之外沿用 E 的值（AC-40）。T2 為墨色時 F 的子元素看到父元素 F 畫墨色 → 提亮                                                                                                                                                                                                                                                                                                      |
| （rev 5）`applyTheme(defaultTheme, E)`（墨色）                                                                                  | E 的 inline `--color-primary: hsl(24 10% 13%)`、mix 黑 → E 的子元素的父元素 E 畫墨色（`@property` 以 `<color>` 比對 `hsl(var(--arkite-ink))`）→ 第二條 `@container` 成立 → 提亮（AC-38 (a) default light、AC-40）                                                                                                                                                                                                                          |
| （rev 6）`applyTheme(T, document.body)`                                                                                         | `<body>` 只寫主題 token，不寫 `--color-*`（3.9）→ `<body>` 與其後代的 `--color-*` 都是 `:root` 解析的頁面值，`<body>` 上的原始 token 沒有讀者 → 與不呼叫、0.24.0 相同（AC-41）。rev 5 寫了字面值時：`<body>` 本身不被重新宣告（3.2），它的 hover 探針是頁面值、主色卻是主題的 → `<body>` 的子元素守門不成立 → 整頁沿用頁面 hover，填色是主題的（坑 17，1.21）                                                                              |

### 3.4 失敗語意

- 不支援自訂屬性 style query：兩條 `@container` 都不套用，全頁是 `:root` 的 hover（I-4）。子樹品牌色得到 `:root` 主色的 hover，與 0.24.0 相同。
- 不支援 `@property`（早於 style query，支援 style query 的版本都支援）：探針變成未註冊屬性、比對變字串，守門幾乎不成立 → 退回 `:root` 的 hover。
- 守門比對因浮點誤差失敗（例如 consumer 的主色經過換算）：退回繼承值，方向是加深或 `:root` 的值，不會比 0.24.0 差。

### 3.5 效能

成本在每個元素評估兩條 container style query（附錄 A.1：只有探針時與 0.24.0 同為 10 ms）。預算見 Proposal D2／AC-10。S0 可嘗試的最佳化：把規則限縮到可能繪製 hover 的元素以外的祖先鏈（不可行，因為任何祖先都可能是品牌色的設定點）、減少 `or` 分支（巢狀寫法實測無改善）。最佳化不得改變 3.3 的結果。

### 3.6 方案 A（D1 退路）

只把 0.24.0 的覆寫值改為 `color-mix(in oklab, var(--arkite-primary-probe) 88%, white)`（`body > *`），子樹品牌色得到墨色提亮（11.10:1）；其餘維持 0.24.0。此時 AC-01 到 AC-03、AC-07 的 `<body>` 一句、AC-09、AC-10 改為不適用，並以「AC-01′：預設 light 下子樹品牌色的後代 hover 為墨色提亮，白字 ≥ 4.5」取代；需在 Build 記錄並回寫 Proposal 的下一個 revision（行為改變）。

### 3.7 混色方向的解析位置（rev 3，verify round-01 FIX-1）

**問題**：rev 2 的 `<加深式>` 在重新宣告時讀 `hsl(var(--primary-hover-mix, 0 0% 0%))`，這個 `var()` 在元素 X 自己身上代換；填色與前景卻是 `:root` 代換後繼承的值。任何改寫 X 或其祖先 `--primary-hover-mix` 的規則（主題 CSS 的 `.dark`、`applyTheme(theme, el)` 的 inline style、`<body class="dark">`）都會讓方向與填色脫鉤。

| 面向                                    | **A：在 `:root` 解析成繼承值（建議）**                                                                                                                                                               | B：讓巢狀 `.dark` 不改原始 token                                                                                                                              | C：由父元素的 hover 推斷方向                                                                                                      |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 機制                                    | `:root { --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%)) }`；`@theme` 與兩條 `@container` 的查詢、重新宣告都讀 `var(--color-primary-hover-mix)`。方向與填色、前景同在 `:root` 解析 | 樣式表加不分層 `:not(:root).dark { --primary-hover-mix: inherit }`（特異度 0,2,0 勝過主題 CSS 的 `.dark`）；或 `themeToCSS()` 的 dark 選擇器改成 `:root.dark` | 重新宣告不讀 mix；拆成「父元素 hover = 往黑加深其主色 → 往黑」「= 往白 → 往白」兩條規則                                           |
| 巢狀 `.dark`（AC-35）                   | 修好：4096 窮舉 0 差異                                                                                                                                                                               | 修好：0 差異                                                                                                                                                  | 修好                                                                                                                              |
| 子容器 `applyTheme(theme, el)`（AC-36） | 修好（violet 6.76）                                                                                                                                                                                  | **未修**（inline 勝過選擇器，4.02）                                                                                                                           | 修好                                                                                                                              |
| `<body class="dark">`                   | 修好                                                                                                                                                                                                 | 修好                                                                                                                                                          | 修好                                                                                                                              |
| AC-01／AC-03／AC-09                     | 不變                                                                                                                                                                                                 | 不變                                                                                                                                                          | **破壞**：`#root` 品牌色自己是提亮（AC-09），子元素被推斷成往白；`createTheme()` 的往白與墨色的提亮同為 `mix(…, white)`，無法分辨 |
| AC-02                                   | 不變（實測）                                                                                                                                                                                         | 不變                                                                                                                                                          | 不變                                                                                                                              |
| AC-05／AC-06／AC-07                     | 不變（既有 139 個測試）                                                                                                                                                                              | 不變                                                                                                                                                          | 不變                                                                                                                              |
| AC-13–AC-19                             | 不變（`createTheme()`、`themeToCSS()` 輸出不變）                                                                                                                                                     | 選擇器版本改變 `themeFileToCSS()` 輸出，與 AC-14 (c)、AC-19 衝突；`:not(:root)` 版本不改輸出                                                                  | 不變                                                                                                                              |
| 第 6 節補救寫法                         | 不保留；改為設 `--color-primary-hover-mix`（D19、AC-37）                                                                                                                                             | 保留（`--primary-hover-mix`）                                                                                                                                 | 無補救：方向只能由父元素推得                                                                                                      |
| 公開面                                  | 新增一個公開 CSS 變數（不進 `ThemeTokens`、不產生 utility）                                                                                                                                          | 無新變數；多一條不分層、高特異度的全域規則                                                                                                                    | 無                                                                                                                                |
| 瀏覽器／建置                            | 與 rev 2 相同的語法；lightningcss、esbuild 不改寫（Proposal 附錄 A.5）；Chromium、WebKit 一致                                                                                                        | 同                                                                                                                                                            | 需多一組 `@container`，同                                                                                                         |
| 效能（AC-10）                           | 與 rev 2 同量級（A／ctrl 1.70–1.96）                                                                                                                                                                 | 同 rev 2                                                                                                                                                      | 規則數增加，未量                                                                                                                  |

**決定**：A。它是唯一同時修掉三種同根因情形、又不破壞 AC-01 的方案；代價是補救寫法改名（0.25.0 未發佈，沒有 consumer 依賴 rev 2 的寫法）。

**A 的失敗語意**：`--color-primary-hover-mix` 只有在 consumer 把它設成無效值時才會讓 `--color-primary-hover` 失效（與 consumer 把 `--color-primary` 設成無效值相同）；樣式表的 `:root` 宣告有 `0 0% 0%` 的 fallback，主題沒有 `--primary-hover-mix` 時恆為黑（I-5）。不支援 style query 時只有 `@theme` 的 `:root` 宣告生效，結果與 rev 2 相同（I-4）。

### 3.8 子樹整套重新解析主題的寫法（rev 4，verify round-02 FIX-3；rev 5 起被 3.9 取代，保留紀錄）

consumer 想讓某個子樹 E 整套換主題（多租戶分區）時，主題 token 必須在 E 上重新解析成 `--color-*`，因為樣式表的 `--color-*` 只在 `:root` 解析（O-1、D17）。D19 的寫法：

```css
.tenant {
  --primary-hover-mix: initial;
  --color-primary: hsl(var(--primary));
  --color-primary-foreground: hsl(var(--primary-foreground));
  --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));
}
```

搭配 `applyTheme(theme, el)`／`applyDarkTheme(theme, el)`。

- **為什麼要 `initial`**：`applyTokens()` 在主題沒有 `primary-hover-mix` 時移除 el 的 inline 值（D7、I-8），el 便繼承祖先的 `--primary-hover-mix`；`<html>` 上是往白時，沒有 key 的主題（preset）在 el 上被提亮。`initial` 讓 el 上的原始 token 回到 guaranteed-invalid，`var()` 改取 fallback。主題有 key 時 `applyTheme()` 寫的 inline 值優先於任何非 `!important` 的樣式規則，仍會勝出。
- **為什麼要 fallback**：沒有 inline 值、又被 `initial` 擋住時，`var()` 沒有 fallback 會讓 `--color-primary-hover-mix` 在 el 上變成 guaranteed-invalid，後代逐元素重新宣告的 `color-mix(…, var(--color-primary-hover-mix))` 也隨之無效，`bg-primary-hover` 透明。這也是 rev 3 寫法在預設頁上的失敗。
- **與樣式表的關係**：寫法只用公開變數，與樣式表 `:root` 的宣告同形（`hsl(var(--primary-hover-mix, 0 0% 0%))`），樣式表、`createTheme()`、`applyTheme()` 都不改。E 的子元素依 3.3 的最後兩列以 E 的填色與 E 的方向重算；墨色填色（default light）照常提亮。
- **失敗語意**：寫法只在 consumer 照寫時生效；漏寫 `initial` 時在往白頁面退回 rev 3 的提亮（AC-38 反例），漏寫 fallback 時在沒有任何 key 的頁面變透明。不支援 style query 時 E 的後代沿用 `:root` 的 hover（I-4），與 rev 3 相同。
- **不採**：讓 `applyTokens()` 在主題沒有 key 時寫 `initial` 或 `0 0% 0%`（改變 I-8／AC-17 的「移除」語意與 `applyTheme()` 輸出，超出使用者裁決「`src` 程式邏輯不動」）；只在文件限定「此寫法只適用帶 key 的 `createTheme()` 主題」（preset 子樹仍無寫法可用）。

### 3.9 `applyTheme(theme, el)` 寫入子樹的三個 `--color-primary*`（rev 5，verify round-03 FIX-4）

**問題**：3.8 的寫法在 consumer 寫成 inline，或主題 CSS 規則排在後面且 el 帶 `dark` class 時失效（Proposal 坑 16）。任何讓 el「重新讀原始 token」的 CSS 都要和主題 token 的來源（inline、規則）比 cascade，前提只能靠文件提醒。

**機制**（D20 rev 5）：`applyTokens(element, tokens)` 照舊寫主題 token、在沒有 key 時移除 `--primary-hover-mix`；之後若目標不是 `<html>` 也不是 `<body>`（rev 6：`element !== ownerDocument.documentElement && element !== ownerDocument.body`；rev 5 只排除 `<html>`），再以 `style.setProperty` 寫：

```text
--color-primary:            hsl(<tokens.primary>)
--color-primary-foreground: hsl(<tokens['primary-foreground']>)
--color-primary-hover-mix:  hsl(<tokens['primary-hover-mix'] ?? '0 0% 0%'>)
```

- **為什麼是字面值，不是 `hsl(var(--primary))`**：`var()` 版本要在 el 上代換原始 token，又回到「哪個 `--primary-hover-mix` 勝出」的 cascade 問題（主題沒有 key 時 inline 已被移除，el 會讀到祖先或 `.dark` 規則的值）。字面值與原始 token 無關，inline 又勝過任何非 `!important` 規則，所以與樣式表順序、選擇器特異度、el 的 class 都無關。
- **為什麼 `<html>` 不寫**：`<html>` 的 `--color-*` 由樣式表 `:root` 從原始 token 解析，`<html>` 上的行為（AC-05、AC-15、AC-17、AC-18、`themeToCSS()` 與 `applyTheme()` 等價）不得改變；在 `<html>` 寫 inline `--color-*` 還會蓋掉 consumer 寫在 `:root` 的 `--color-primary` 覆寫。判斷用 `ownerDocument.documentElement`，所以 iframe 內的 `<html>` 同樣不寫。
- **為什麼 `<body>` 也不寫**（rev 6，verify round-04 FIX-5）：逐元素規則寫在 `body *`，`<body>` 本身從不重新宣告（3.2），所以 `<body>` 的 `--color-primary-hover` 恆為頁面值。在 `<body>` 寫字面填色後，`<body>` 的子元素看到 hover 探針與 `<body>` 的主色對不上，守門不成立，整頁沿用頁面 hover，而填色是主題的（Proposal 坑 17：預設頁 `applyDarkTheme(createTheme('#2563eb'), body)` 黑字 1.21）。在 `<body>` 另寫字面 hover 可以補上，但要另訂 AC-07 的覆寫語意（`<body>` 上的字面 hover 與 consumer 覆寫無從分辨）與墨色例外（墨色主題要寫提亮），使用者裁決不做：`<body>` 比照 `<html>`，回到 0.24.0 行為。判斷用 `ownerDocument.body`，iframe 內的 `<body>` 同樣不寫；文件寫明子樹主題要套在 `<body>` 內的元素。
- **子樹的範圍**（rev 6 文件化，非新行為）：掛在 `<body>` 下的 portal（Modal、Popover、Toast 等）不在 el 的子樹內，維持頁面的主色與 hover（verify round-04 O-12）；子樹只換三個 primary 值，`ring`、`input`、背景、邊框、`secondary` 等其他 token 沿用頁面（contrast-focus verify round-02 O-7 指出 B 合入後子樹內的連結與作用中項目畫頁面的連結色；與 B 的合併見 9.2 C-10）。
- **墨色**：方向寫成黑，提亮由樣式表的第二條 `@container`（父元素畫出墨色 → 提亮）處理，與 AC-04 的 consumer 寫法相同；不需要在 TS 判斷墨色。
- **只寫三個**：hover 需要的填色、前景、方向。其他 `--color-*`（背景、`secondary`、邊框、focus `ring`）仍是頁面的值；這是 O-1 的既有限制，本 change 不擴大（Proposal non-goals）。
- **切換與移除**：每次套用都重寫三個值，前一主題不殘留（I-8）。不新增清除 API；consumer 移除 el 的 `style` 屬性（或這三個屬性與主題 token）即回到頁面（AC-17）。
- **失敗語意**：consumer 事後在 el 的 inline 覆寫這三個值時以 consumer 的為準（直到下一次 `applyTheme()`）；consumer 以 `!important` 規則寫 `--color-primary*` 時勝過 inline（CSS 規則，與一般 inline 相同）。不支援 style query 時 el 的後代沿用 `:root` 的 hover（I-4），但填色與前景會是主題的——hover 與填色不同色，與子樹品牌色在這類瀏覽器的退回相同（AC-08）。
- **純 CSS（無 JavaScript）**：在子樹規則直接寫同樣的三個字面值；不依賴順序（AC-39 (c)）。`themeToCSS(theme, selector)` 不跟著輸出 `--color-*`（改變其輸出與 AC-14 (c)、AC-19 的逐字承諾；見第 10 節）。
- **不採**：見第 10 節 rev 5 各列。

## 4. #17：`primary-hover-mix` 主題 token

### 4.1 契約

| 面向                                 | 契約                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 型別                                 | `ThemeTokens` 新增 `'primary-hover-mix'?: string`（選用，HSL 三值；只有 `0 0% 0%` 與 `0 0% 100%` 由元件庫產生，consumer 可寫其他色但不受對比保證）                                                                                                                                                                                                                                                                                                |
| CSS 變數                             | `--primary-hover-mix`；樣式表不宣告它（I-5）。（rev 3）樣式表只在 `:root` 讀它一次：`--color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%))`；`--color-primary-hover` 與逐元素規則讀 `var(--color-primary-hover-mix)`。`--primary-hover-mix` 只在 `:root`（`<html>`）上有效，單獨設在子樹沒有作用（D19）；（rev 5）子樹整套換主題由 `applyTheme(theme, el)` 寫入 el 的 `--color-primary-hover-mix`（3.9；rev 6 起 el 不可為 `<body>`） |
| `--color-primary-hover-mix`（rev 3） | 公開 CSS 變數，值為任一 CSS 顏色；樣式表在一般 `:root` 區塊宣告（不放 `@theme`，不產生 utility，D18）；consumer 可在子樹上設定以改變該子樹的方向（AC-37）。不加入 `ThemeTokens`；`themeToCSS()` 不寫它；（rev 5）`applyTheme()`／`applyDarkTheme()` 只在目標不是 `<html>`（rev 6：也不是 `<body>`）時寫它（3.9）                                                                                                                                  |
| `createTheme()`                      | 每個模式依 D6 決定；任一模式需要往白時兩模式都輸出（D7）；key 放在 `primary-foreground` 之後（影響 `themeToCSS()` 的行序，需固定）                                                                                                                                                                                                                                                                                                                |
| `applyTheme()`／`applyDarkTheme()`   | 寫入主題有的 key；主題沒有 `primary-hover-mix` 時 `removeProperty('--primary-hover-mix')`。（rev 5）目標不是 `<html>`（rev 6：也不是 `<body>`）時另寫 `--color-primary`、`--color-primary-foreground`、`--color-primary-hover-mix` 三個字面值（3.9、I-8、I-15）。簽章不變                                                                                                                                                                         |
| `themeToCSS()`／`themeFileToCSS()`   | 原樣輸出主題的 key；不需要往白的主題輸出逐字不變                                                                                                                                                                                                                                                                                                                                                                                                  |
| `parseThemeFile()`                   | 不變（主題檔仍只有 `name`、`primary`、`accent`、`radius`）                                                                                                                                                                                                                                                                                                                                                                                        |
| presets                              | 五個 preset 不帶 key（AC-18）                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `contrast.ts`                        | 新增 `primaryHoverMix(primary, foreground): '0 0% 0%' \| '0 0% 100%'`（D6 規則；`createTheme()` 使用），`hoverLuminance()` 增加選用的方向參數；`primaryHoverLightens()` 維持「墨色往白」語意。這些不是套件公開 export（`src/theme/index.ts` 不 export `contrast.ts`），不進 `api-report.txt`                                                                                                                                                      |

### 4.2 相容性

- 舊的 `arkite-theme.css`（不含 key）：維持往黑，與 0.24.0 相同。
- consumer 自建的 `ThemeTokens` 物件：key 是選用，型別不破壞。
- `api-report.txt`：`ThemeTokens` 多一個選用 key。
- （rev 3）子容器上的 `--primary-hover-mix`（rev 2 實作中會改變後代方向）不再有作用；0.25.0 未發佈，只相對於 rev 2 的實作。
- 前一 change 的 hover 守門（預設 light 的提亮）把加深式也改成帶 mix 的版本；未設定 mix 時 computed 值與 `…, black)` 相同（spike：default dark 與 violet 的字串與 0.24.0 逐字相同）。

## 5. #13：`--color-secondary-hover`

- `@theme` 新增 `--color-secondary-hover: color-mix(in oklab, var(--color-secondary) 90%, var(--color-foreground));`，utility `bg-secondary-hover`。在 `:root` 解析（與其他 `--color-*` 相同，子樹改 `--secondary` 不影響，O-1）。
- `Button`／`CopyButton`：`secondary` → `bg-secondary text-secondary-foreground hover:bg-secondary-hover`；`outline` → `border border-input bg-background hover:bg-secondary-hover hover:text-secondary-foreground`；`ghost` → `hover:bg-secondary-hover hover:text-secondary-foreground`。
- 不加進 `src/tailwind-preset.ts`（已棄用的 JS preset 本來就沒有 `-hover` token；D change 範圍）。

## 6. #9：`gradient` variant 棄用（rev 2，G3）

- **樣式**：`Button.tsx` `variantStyles.gradient` 與 `CopyButton.tsx` `buttonVariantStyles.gradient` 改為與 `primary` 相同的字串（建議寫成引用同一常數，避免兩者日後漂移；AC-28 斷言字串相同）。因此 hover、對比、子樹品牌色（#20）、`createTheme()` 方向（#17）全部自動與 `primary` 一致。
- **型別**：`ButtonVariant` 的 `'gradient'` 成員保留，前方加 `/** @deprecated use \`'primary'\` (or omit \`variant\`) instead — removed in v1.0 \*/`，沿用 `src/components/alert/Alert.tsx` `AlertVariant` `'error'`的寫法；tsup 產生的`dist/index.d.ts` 會保留這段註解（Alert 已驗證）。`api-report.txt` 不展開 union，該行不變。
- **警告**：`Button` 與 `CopyButton` 在 render 時若 `variant === 'gradient'`，呼叫 `warnDeprecated('Button', 'variant="gradient"', 'variant="primary"')`（`CopyButton` 用 `'CopyButton'`）。`src/utils/deprecate.ts` 已保證 production 不印、同一 key 只印一次；測試以 `__resetWarnings()` 重置。不新增工具函式。
- **utility**：`@utility gradient-primary`、`gradient-accent`、`gradient-mesh` 不改、不標棄用（Proposal non-goals 的三點理由：ark-harvest 直接使用 `gradient-mesh`；CSS 沒有警告管道；不搭配文字、無對比承諾）。改後元件庫內部不再引用它們。
- **移除計畫**：1.0 刪除 `'gradient'` 成員與兩處 class；codemod（`src/codemod/`）是否加一條 `variant="gradient"` → 省略的規則，留給 1.0 的 change 決定，不在本 change。
- **對外**：consumer 替換另行授權（ark-crm 16 檔 22 處、ark-harvest 1 處），不在本 change。

## 7. 跨 change 契約變更

| 被改的契約                                                   | 新契約                     | Proposal |
| ------------------------------------------------------------ | -------------------------- | -------- |
| 松煙 AC-19：`createTheme()` 任意輸入與 0.23.1 深度相等       | AC-14 (c)(d)               | D8       |
| interaction-signals AC-11／AC-12 rev 5 範圍註記              | AC-01 到 AC-03             | D14      |
| interaction-signals AC-13 範圍（只限 preset）                | AC-13 擴及 `createTheme()` | D14      |
| interaction-signals AC-16 的 `<body>` 覆寫被蓋掉             | AC-07                      | D4       |
| interaction-signals AC-17「`@theme` 宣告與松煙基準逐字相同」 | AC-08                      | D14      |
| interaction-signals AC-18 TS 複本規則                        | AC-16                      | D14      |
| interaction-signals AC-34 中 `#2563eb`／`#4263EB` dark       | AC-18                      | D14      |

## 8. 測試策略

### 8.1 單元（`--project unit`）

- `src/theme/create-theme.test.ts`：AC-13 窮舉 4096；AC-14 對 `createThemeBaseline()` 比對（(c) 整體相等的子集、(d) 去掉 `primary-hover-mix` 後相等）；`themeFileToCSS()` 對 baseline。`create-theme-0.23.1.ts` **不得修改**。
- `src/theme/presets.test.ts`：preset 不帶 key；hover 防線改用帶方向的 `hoverLuminance()`。
- `src/theme/theme-file.test.ts`：AC-19 的兩個輸入。
- `src/theme/primary-hover-stylesheet.test.ts`：原始碼斷言（AC-08、I-5、AC-23 的宣告、AC-27 三個 utility 逐字、AC-29 destructive 宣告）。（rev 3）加深式常數改為讀 `var(--color-primary-hover-mix)`；`--color-primary-hover-mix` 恰宣告一次於 `:root`、值逐字；除該處外無 `var(--primary-hover-mix`；「不宣告 `--primary-hover-mix`」的 regex 必須排除 `--color-primary-hover-mix:`（現行 `/--primary-hover-mix\s*:/` 會誤中）。
- `src/components/button/Button.test.tsx`、`CopyButton` 測試：AC-28 class 斷言；AC-26 棄用警告（`vi.spyOn(console, 'warn')`、`__resetWarnings()`；`NODE_ENV` 以 `vi.stubEnv` 切成 `production` 驗證不印）。
- 建置後檢查（S5，script 或 unit 讀 `dist/index.d.ts`）：AC-28 的 `@deprecated` 註解緊接 `'gradient'`。
- `src/api-surface.test.ts`：`api-report.txt` 只多選用 key。
- （rev 5）`src/theme/apply-theme.test.ts`：元素版 I-8（三個字面值、帶 key 主題的兩個模式、切換不殘留、覆蓋 consumer 先寫的 inline 四行）與 I-15（`<html>` 不寫 `--color-*`，省略或明確傳入皆然）。（rev 6）`<body>` 不寫任何 `--color-*`（主題 token 照寫），取代 rev 5 的「`<body>` 也寫」；iframe 情境：iframe 的 `<html>`、`<body>` 不寫，iframe 內的其他元素照寫（verify round-04 O-11：判斷改用全域 `document` 的突變要被實作者測試抓到）。

### 8.2 瀏覽器（`--project style-browser`，Chromium；WebKit 見 8.3）

- `src/theme/primary-hover.style.test.tsx`：新增子樹品牌色（AC-01 到 AC-04）、覆寫位置（AC-07）、AC-09 限制；翻轉 F-4 測試（AC-31）；AC-05／AC-06 對 0.24.0 基準。0.24.0 基準的取得：以 tag `v0.24.0` 的 `src/styles/index.css` 產生凍結 fixture（比照 `interaction-baseline.json` 的做法，只在 base commit 產生一次）。
- `src/theme/interaction-baseline.style.test.tsx`：`#2563eb`／`#4263EB` dark 列為刻意差異（AC-18）；不重產 fixture。
- 新增 `src/theme/secondary-hover.style.test.tsx`：AC-20 到 AC-22、AC-24，真指標 hover（沿用 `__fixtures__/interaction.ts` 的 `whileHovered`）。
- 新增 `src/theme/gradient.style.test.tsx`（rev 2）：AC-25，`gradient` 與 `primary` 並排渲染，逐項比對 computed 樣式（常態、真指標 hover、`disabled`、`loading`；四個 size；主題矩陣沿用 `__fixtures__/theme-matrix.tsx`）。
- `createTheme()` 主題的瀏覽器套用（AC-15、AC-17）：沿用 `__fixtures__/theme-matrix.tsx` 的 `brandCases`／`setTheme`。
- （rev 3）`src/theme/primary-hover.style.test.tsx` 新增 describe「nested .dark and sub-container themes keep the page's hover direction（verify round-01 FIX-1）」：AC-35 具名（`themeToCSS`、`themeFileToCSS`、`applyTheme` × `#2563eb`、`#4263EB`；`.dark` 深層後代、`.dark` 內再巢狀 `.dark`；真指標 hover 的 `Button`；具名字串對 0.24.0 凍結 fixture）與 4096 窮舉（同一個 `<style>` 逐一換 `themeFileToCSS()` 輸出，比對頂層與巢狀 `.dark` 的 computed 字串、前景對比；實驗約 1 秒）；AC-36；AC-37 (a)(b) 與 IF 句；AC-02 加 `<html>` 上 `applyDarkTheme(createTheme('#2563eb'))` 的情境（現有「a subtree brand under a theme that sets primary-hover-mix」可擴充）。
- （rev 4，FIX-3）`src/theme/primary-hover.style.test.tsx` 新增 describe「a subtree re-resolving a whole theme（verify round-02 FIX-3）」：以同一個寫法常數跑 AC-38 (a) 10 例、(b) 5 例、(c) 12 例；每例量 E 的深層後代、巢狀容器內的 `bg-primary-hover` 與真指標 hover 的 `Button`，斷言 alpha 1、等於同頁解析的 `color-mix(in oklab, hsl(P) 88%, m)`、前景 ≥ 4.5；反例 describe 以 rev 3 寫法與「只加 fallback」寫法記錄透明與提亮。AC-37 (b) 的既有測試改用四行寫法。另補 verify round-02 O-7：品牌色設在巢狀 `.dark` 之內、主題以 `themeFileToCSS('#2563eb')`／`themeToCSS(createTheme('#4263EB'))` 規則套用（light）時，品牌色的後代往 `:root` 的方向（黑）加深（R2 突變「查詢的加深式讀原始 token」會讓它拿到頁面的 hover）。
- （rev 5，FIX-4）同檔以 describe「a theme applied to a subtree element（FIX-3, FIX-4）」取代 rev 4 的 describe：AC-38 (a)(b)(c) 改為只呼叫 `applyTheme(T, E)`；AC-39 (a) inline 四行 × 五個 preset dark、(b) 主題 CSS 排後且 E 帶 `.dark` × 有無四行規則 × 五個 preset dark、(c) 純 CSS 字面值 × 12 個主題；AC-40 五個巢狀情境（量 F 的後代與 E 內 F 之外的探針）；AC-17 元素版（切換、移除 `style` 屬性）。每例斷言 alpha 1、等於同頁解析的期望值、按鈕前景等於 `hsl(F)`、對比 ≥ 4.5。AC-36 改為「el 後代跟主題、el 之外不變」；AC-37 (b) 改為只呼叫 `applyDarkTheme`。rev 4 的反例（rev 3 寫法、只加 fallback）刪除——rev 5 下 `applyTheme()` 的 inline 值會蓋過它們，不再重現。
- （rev 6，FIX-5）同檔新增 describe「a theme applied to <body> is the 0.24.0 call（FIX-5）」：AC-41 三個頁面 × 7 個主題 × 兩模式（42 例），每例先在同頁不呼叫時讀 `#root` 內按鈕常態的 `background-color`、`color`、真指標 hover 與 `bg-primary-hover`，再以 `applyTheme`／`applyDarkTheme(T, document.body)` 套用後重讀，逐字相同；`<body>` 的 inline 無 `--color-*`；前景對 hover ≥ 4.5。先在 3b883ab 的實作上跑出失敗並記錄。
- （rev 3，FIX-2）`src/stories/primitives/HoverSignals.style.test.tsx`（`style-browser` 會收 `src/**/*.style.test.tsx`）：先模擬 `.storybook/preview.ts` decorator 的預設 globals（`<html>` 無 `dark`、`applyTheme(themePresets.default)`），再 render 四個 story，斷言 `<html>` 的 `dark` class、inline `--primary` 與外框 `bg-background` 的 computed 色都屬於該 story 的主題模式（`DefaultDark` → `defaultTheme.dark`）。

### 8.3 引擎與建置路徑

- WebKit：AC-12。repo 的 vitest browser 設定若只有 Chromium，Verify 以 Playwright 腳本（比照前一 change `04-verify/acceptance/hover.mjs`）對建置後的 `styles.css` 跑 AC-01 到 AC-09。
- 五條建置路徑：AC-11，沿用前一 change `04-verify/acceptance/r04-next-real.mjs` 與 `smoke/next` 的做法，加上 `--arkite-ink` 值的檢查。

### 8.4 效能（AC-10）

固定 fixture：一頁 2,000 個 `div` × 10 個 `span`（共 20,000 個 `body` 後代，`span` 帶 `bg-primary-hover`），以建置後的 `styles.css` 載入；對照組是同一份 CSS 刪除 hover 機制的 `@layer base` 區塊。每輪切換 `<html>` 的 `dark` class 21 次，每次讀最後一個 `span` 的 computed `background-color` 與 `document.body.offsetHeight`，取中位數；3 輪。腳本放 Verify 證據，不進 CI（計時不穩定）。

### 8.5 property 測試與突變

`[property]` 的 AC（01、02、05、13、14、16、20、21、25、35）在 Verify 做定向突變（rev 3 加：重新宣告的加深式改回讀 `hsl(var(--primary-hover-mix, 0 0% 0%))`、查詢的加深式改回讀原始 token、`:root` 的 `--color-primary-hover-mix` 移進 `@theme` 或刪除、`HoverSignals` 的 `theme === null` 改回只切 class）：把查詢改回 `body > *`、移除守門 G、把 D6 的 4.5 改成 4.4、`applyTokens()` 不移除 key、（rev 5）元素分支不寫或改寫成 `hsl(var(--primary))`、判斷 `<html>` 的條件反轉、（rev 6）拿掉 `<body>` 的排除、判斷改用全域 `document`、`secondary-hover` 的 90% 改成 97%、`gradient` 的 class 少一個 `hover:` 類別、拿掉 `warnDeprecated()` 的呼叫或去重，各至少要有一個測試轉紅。

## 9. 會改到的檔案與 token；與 B（`2026-12-07-contrast-focus`）的衝突

### 9.1 本 change 會改的檔案

| 檔案                                                                            | 改動                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/index.css`                                                          | `@theme`：改 `--color-primary-hover` 宣告、新增 `--color-secondary-hover`；`:root` 新增 `--arkite-ink` 與（rev 3）`--color-primary-hover-mix`；替換 hover 機制的 `@layer base` 區塊與其註解（rev 3：加深式讀 `var(--color-primary-hover-mix)`）；不動 `@utility gradient-*` |
| `src/stories/primitives/HoverSignals.stories.tsx`（rev 3，FIX-2）               | `useThemeOnPage()` 在 `theme === null` 時以 `defaultTheme` 依模式套用，取代 decorator 寫在 `<html>` 的 inline token                                                                                                                                                         |
| `src/theme/presets.ts`                                                          | `ThemeTokens` 新增選用 `'primary-hover-mix'`                                                                                                                                                                                                                                |
| `src/theme/create-theme.ts`                                                     | 依 D6／D7 輸出 key                                                                                                                                                                                                                                                          |
| `src/theme/contrast.ts`                                                         | `primaryHoverMix()`、`hoverLuminance()` 方向參數                                                                                                                                                                                                                            |
| `src/theme/apply-theme.ts`                                                      | `applyTokens()` 移除缺少的 `primary-hover-mix`；（rev 5）目標不是 `<html>` 時寫三個 `--color-primary*` 字面值（`applySubtreePrimary()`），JSDoc 同步；（rev 6）`<body>` 也排除                                                                                              |
| `src/components/button/Button.tsx`、`src/components/copy-button/CopyButton.tsx` | `secondary`、`outline`、`ghost` 的 class；`gradient` 改為等同 `primary`、`ButtonVariant` 的 `'gradient'` 加 `@deprecated`、render 時呼叫 `warnDeprecated()`（rev 2）                                                                                                        |
| 測試                                                                            | 8.1、8.2 所列                                                                                                                                                                                                                                                               |
| 文件與生成                                                                      | `DESIGN.md`、`README.md`（元件表標示 `gradient` 棄用，rev 2）、`src/stories/docs/ThemeSystem.mdx`、`MIGRATION.md`、`llms-full.txt`（生成）、`api-report.txt`（snapshot）、`.changeset/*.md`、Storybook 對照頁（`src/stories/` 下）                                          |

### 9.2 衝突點（A 先實作、B 後實作，B rebase 時處理）

| #    | 衝突                                                                                                                                                                                                                                                                                             | 性質                                                                                       | 給 B 的處理建議                                                                                                                                                                                  |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C-1  | `src/styles/index.css` `@theme` 區塊：本 change 改 `--color-primary-hover`、加 `--color-secondary-hover`；B 可能為 #16（連結文字色）、#10（選單高亮）、#11（`input`）加 token                                                                                                                    | 文字衝突                                                                                   | 合併時保留兩邊的宣告；B 新增的 token 不要重用 `-hover` 後綴命名以免混淆                                                                                                                          |
| C-2  | B 若調整 `--secondary`、`--foreground`、`--background`、`--card`（:root、.dark、`presets.ts`）                                                                                                                                                                                                   | 語意：本 change AC-20、AC-21 的實測值會變                                                  | AC 是門檻；B 改完重跑 `secondary-hover.style.test.tsx`。forest light 的 `secondary-foreground` 對 hover 只有 4.77，B 若讓 forest 的 `secondary` 變深或 `secondary-foreground` 變淺，可能跌破 4.5 |
| C-3  | B 為 #10 新增選單高亮 token（例如往前景混的 `highlight`）                                                                                                                                                                                                                                        | 語意重疊                                                                                   | 與 `--color-secondary-hover` 協調：若公式相同，B 直接重用；若不同，文件寫明兩者用途（按鈕 hover vs 選單鍵盤位置）                                                                                |
| C-4  | B 為 #16 改 preset 的 `primary`（violet dark、ocean light、forest light）或新增連結文字 token                                                                                                                                                                                                    | 語意：preset 主要按鈕 hover 與 gradient 的實測值、`interaction-baseline.json` 的 preset 列 | 本 change 的 preset AC 是性質（≥ 4.5、與基準相同）；B 改 `primary` 時要在 B 自己的 change 把 `interaction-baseline` 的對應列列為刻意差異，並重跑 AC-13 的 preset 防線與 AC-25                    |
| C-5  | `src/theme/presets.ts` `ThemeTokens`、`create-theme.ts`、`apply-theme.ts`、`create-theme.test.ts`、`default-sync.test.ts`、`api-report.txt`                                                                                                                                                      | 文字衝突（兩邊都可能加 key）                                                               | B 若在 `ThemeTokens` 加 key，要決定 `createTheme()` 是否輸出，並沿用 AC-14 (d) 的「其他 key 與 0.23.1 相同」寫法                                                                                 |
| C-6  | B 為 #11 加深 `--input`                                                                                                                                                                                                                                                                          | `outline` variant 的邊框                                                                   | 本 change 不斷言邊框色（AC-24 只比對 0.24.0 基準、在 B 之前成立）；B 改完把 `outline` 的邊框列為 B 的刻意差異                                                                                    |
| C-7  | B 為 #15 改 `src/utils/focus.ts` 或元件的 focus class                                                                                                                                                                                                                                            | `Button.tsx`、`CopyButton.tsx` 同檔不同行                                                  | 文字衝突機率低                                                                                                                                                                                   |
| C-8  | `DESIGN.md` Interaction signals（Focus 的 Exceptions 段落提到選單的 `bg-secondary` 高亮；Hover 段落由本 change 重寫）                                                                                                                                                                            | 文字衝突                                                                                   | B 重寫 Exceptions 段落時保留本 change 的 Hover 段落                                                                                                                                              |
| C-9  | `MIGRATION.md` 的 v0.24.x → v0.25.0 段落、changeset                                                                                                                                                                                                                                              | 文字衝突                                                                                   | 同一段落內分小節（hover／對比與 focus／語意）                                                                                                                                                    |
| C-10 | （rev 6）子樹主題的範圍說明（DESIGN.md、ThemeSystem.mdx、MIGRATION.md）寫「只換三個 primary 值，其他 token 沿用頁面」；本 change 的 `link` variant 仍畫 `text-primary`，在 el 子樹內跟著主題，B 若改為連結色 token（contrast-focus verify round-02 O-7），子樹內的連結與作用中項目改畫頁面連結色 | 語意：文件的範例清單                                                                       | B rebase 時在同一句的 token 清單補上連結色 token，並說明子樹內連結沿用頁面                                                                                                                       |

C（`a11y-semantics`）只在 `AdminLayout.tsx` 有 `hover:bg-primary-hover`（logo 按鈕），本 change 不改該檔；D（`legacy-preset-radius`）改 `src/tailwind-preset.ts`，本 change 不碰。

## 10. 被否決的方案

| 方案                                                                                                                 | 否決理由                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| relative color 自適應公式                                                                                            | 前一 change 坑 15：部分支援的瀏覽器算錯                                                                                                                                    |
| `if(style(...))` 在元素自己身上判斷                                                                                  | Firefox 不支援；Chrome 137、Safari 27.3 起才有                                                                                                                             |
| `@theme inline` 讓 utility 直接帶公式                                                                                | consumer 覆寫 `--color-primary-hover` 失效（前一 change AC-16）                                                                                                            |
| `* { --color-primary-hover: … }` 無條件重宣告                                                                        | 蓋掉 consumer 覆寫，且仍會提亮子樹品牌色                                                                                                                                   |
| #17 改 `pickForeground()`                                                                                            | 1187 個模式兩種前景都不行                                                                                                                                                  |
| #17 讓樣式表預設往白、由主題改回往黑                                                                                 | 坑 7：舊主題檔與手寫主題會被提亮                                                                                                                                           |
| #17 輸出明確的 hover 顏色 token                                                                                      | 不跟子樹品牌色；HSL token 無法在未設定時退回 `color-mix`                                                                                                                   |
| 註冊探針預先算好 `color-mix`、查詢比對 `var(探針)`                                                                   | spike：規則不生效                                                                                                                                                          |
| （rev 3）FIX-1 方案 B：不分層 `:not(:root).dark { --primary-hover-mix: inherit }` 或改 `themeToCSS()` 的 dark 選擇器 | 只認 `.dark` class，子容器 `applyTheme(theme, el)` 仍提亮 violet（4.02）；選擇器版本改變 `themeFileToCSS()` 輸出（3.7）                                                    |
| （rev 3）FIX-1 方案 C：由父元素的 hover 推斷方向                                                                     | 無法分辨 `createTheme()` 的往白與墨色的提亮，破壞 AC-01（3.7）                                                                                                             |
| （rev 4）FIX-3：`applyTokens()` 在主題沒有 `primary-hover-mix` 時寫 `initial`／`0 0% 0%` 而不是移除                  | 改變 I-8、AC-17 的移除語意與 `applyTheme()` 的輸出；使用者裁決只改文件寫法（3.8）                                                                                          |
| （rev 4）FIX-3：文件限定重新解析寫法只適用帶 key 的主題                                                              | preset 子樹沒有可用的寫法（3.8）                                                                                                                                           |
| （rev 5）FIX-4：保留四行寫法、文件補寫前提（不寫 inline、排在主題 CSS 之後或用 `.tenant.tenant`）                    | 子樹寫法第三次出問題，前提要 consumer 記住 cascade 順序；O-8（主題以規則套在子樹時要排在之前）又是相反的順序要求                                                           |
| （rev 5）元素分支寫 `hsl(var(--primary))` 等 `var()` 形式                                                            | 仍要在 el 上代換原始 token，`--primary-hover-mix` 被移除後讀到祖先或 `.dark` 規則的值，回到坑 16                                                                           |
| （rev 5）元素分支寫入全部 `--color-*`                                                                                | 超出使用者裁決的範圍（三個 primary 值），改變背景、邊框、ring 等更多 consumer 可見行為；O-1 其餘部分另案                                                                   |
| （rev 5）新增 `clearTheme(el)` 或讓 `applyTheme()` 支援還原                                                          | 新公開 API；移除 `style` 屬性即可還原，裁決要求不新增                                                                                                                      |
| （rev 6）FIX-5：在 `<body>` 另寫字面 `--color-primary-hover`（墨色寫提亮），讓 `<body>` 上的子樹主題也成立           | `<body>` 上的字面 hover 與 consumer 寫在 `<body>` 的覆寫（AC-07）無從分辨，要另訂覆寫語意與墨色例外；整頁主題本來就套在 `<html>`，使用者裁決 `<body>` 比照 `<html>`（3.9） |
| （rev 6）FIX-5：文件列 `<body>` 為例外並在 dev mode 警告，不改程式                                                   | 仍會畫出對比不足的 hover，只是多一則警告；使用者裁決改程式                                                                                                                 |
| （rev 5）`themeToCSS(theme, selector)` 在 selector 不是 `:root` 時輸出 `--color-*`                                   | 改變 `themeToCSS()` 輸出（AC-14 (c)、AC-19 依賴的逐字承諾），且 `.dark` 區塊的選擇器仍是全域 `.dark`；純 CSS 以字面值寫法處理                                              |

## 11. Observability 與 rollback

- 無 runtime 監控面；以 Storybook 對照頁（AC-34）與瀏覽器測試作為可觀察證據。
- Rollback：發 0.25.1 還原 `src/styles/index.css` 的機制區塊（回到 0.24.0 的 `body > *` 版本）即可單獨撤回 #20；#17 的 key 是選用，撤回 `createTheme()` 的輸出不破壞型別。consumer 可釘回 0.24.0。
