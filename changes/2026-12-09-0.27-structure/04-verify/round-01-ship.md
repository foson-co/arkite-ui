# 04 Verify round-01：SHIP

verdict: SHIP

- 被驗證 commit：`925d483`（`feat/0.27` 整合分支 HEAD，含 S1–S4 與同分支的 bundle-budget、popup-name-portal-ssr）。驗證分支 `verify/0.27-structure`
- 驗證者：獨立 agent，沒有參與實作。測試依 `00-proposal.md`（revision 1）的 AC，以及 `01-design.md`、`02-plan.md`（revision 2）的不變量撰寫，不依實作；Tree 的參考模型是自己寫的，沒有沿用 builder 的 `__fixtures__/tree-model.ts`
- revision 2 已核准的三項調整都照核准內容檢查：AC-15 的 shadow 斷言例外、`link-selected.style.test.tsx` 的焦點取得方式、`getAXName` 改為以 `{ properties: true }` opt-in。三項都與核准內容一致

## 結論

52 條 AC 全部 **PASS**。25 個定向突變全部被本輪的驗收測試抓到。全套回歸（lint、typecheck、prettier、unit、keyboard-browser、style-browser、storybook、build、treeshake、changesets、`ci:react19`）全綠。沒有必修項目。觀察 4 項（O1–O4），都不擋 SHIP。其中 O1 是 AC-55 字面上的偏離：已在 build 紀錄、MIGRATION 與 changeset 揭露，DOM 語意相同，建議由協調者決定要修正 AC 措辭，還是修程式碼。

## 驗證者新增的測試（只加測試，不改 src）

| 檔案                                                        | project          | 內容                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/card/CardLink.acceptance.test.tsx`          | unit             | AC-01–05、AC-10–16（45 則）。內容：代理點擊的點擊次數；`<a>`、`onClick`-only、`href+onClick` 與 router-like `renderLink`；`renderLink` 回非互動元素時不重入；portal `ConfirmDialog`；修飾鍵、中鍵與右鍵；選取文字與 `defaultPrevented`；`[property]` 修飾鍵×按鍵×區域；AC-15 對 `git show e58f2fc` 擷取的 v0.26.0 基準逐字比對；AC-16 SSR＋hydrate，並確認 hydrate 後代理仍有效 |
| `src/components/card/CardLink.acceptance.keyboard.test.tsx` | keyboard-browser | AC-01 CDP；AC-02–06 真實輸入：點 body 與卡片 padding、點 link、actions Button、ConfirmDialog 確認鈕、Shift/Alt/Control/Meta 點擊、中鍵、拖曳選字（斷言選取非空，避免假綠燈）、Tab 順序、Enter/Space 恰一次；先在 input 或頁面別處選取文字後再點卡片，仍會代理                                                                                                                   |
| `src/components/card/CardLink.acceptance.style.test.tsx`    | style-browser    | AC-07、AC-08、AC-11。對 `href`、`onClick`、`renderLink` 三種形態量測 computed `outline-*`（顏色與 `var(--color-ring)` 的 computed 值比對）、`cursor` 與 hover 陰影                                                                                                                                                                                                              |
| `src/components/tree/Tree.acceptance.test.tsx`              | unit             | AC-20、AC-22–33、AC-35–38、AC-41。`[property]` AC-21 共 200 runs：隨機樹×checkable×9 種操作，含外部 `expandedKeys` 與移出焦點，每步比對自建的 D13 模型；`[property]` AC-30 共 150 runs；`[property]` AC-32 共 120 runs；AC-27 的 Space 與點勾選框對 4 個節點的回呼參數逐一相等                                                                                                  |
| `src/components/tree/Tree.acceptance.keyboard.test.tsx`     | keyboard-browser | AC-22–29、AC-34–37 真實輸入（含 Space 不捲動、label 內按鈕自成停點、外部收合不呼叫 `focus()`、刪除聚焦節點）；CDP `level`、`selected`、`expanded`、`checked` 三態、`disabled`，名稱不含 Expand/Toggle；`[property]` AC-21 真實輸入 12 runs                                                                                                                                      |
| `src/components/tree/Tree.acceptance.style.test.tsx`        | style-browser    | AC-40。鍵盤聚焦（含選取列、checkable）時外框為 solid 2px、offset 0、`--color-ring`，內部沒有第二個外框；滑鼠點 label、展開符號、勾選框時沒有外框                                                                                                                                                                                                                                |
| `src/components/tabs/Tabs.acceptance.test.tsx`              | unit             | AC-50–55 的 DOM 部分；AC-55 對 `git show e58f2fc` 擷取的基準（`__fixtures__/v0.26-tabs-baseline.json`）做 4 種 variant/orientation 的逐字比對；O1 的行為以測試記錄                                                                                                                                                                                                              |
| `src/components/tabs/Tabs.acceptance.keyboard.test.tsx`     | keyboard-browser | AC-50–54。CDP 名稱與描述（含 tabpanel 名稱、icon、`badgeLabel` 取代有文字的 badge、`0`/`false`、兩個 Tabs）                                                                                                                                                                                                                                                                     |

## 突變（本機暫時修改，每個都以 `git checkout` 還原；結束時 `git status` 確認 src 沒有變動）

腳本只跑本輪的驗收測試，不跑 builder 的測試。

| ID  | 突變                                                 | 結果                      |
| --- | ---------------------------------------------------- | ------------------------- |
| M01 | 代理拿掉 `isInteractiveTarget` 檢查                  | 抓到（unit 7、browser 3） |
| M02 | 代理拿掉修飾鍵檢查                                   | 抓到（unit 5、browser 3） |
| M03 | 代理拿掉 `button !== 0`                              | 抓到（unit 2；見 O4）     |
| M04 | 代理拿掉選取文字檢查                                 | 抓到（unit 1、browser 1） |
| M05 | Card 內的 `CardLink` 改畫自己的 `focusRing`          | 抓到（style 3）           |
| M06 | 拿掉 `has-[.arkite-card-link]` 的 cursor/hover class | 抓到（style 3）           |
| M07 | 拿掉 `onClick` 卡片的 nested-interactive dev 警告    | 抓到（unit 1）            |
| M08 | `onClick` 卡片也代理到 `CardLink`（破壞 D7）         | 抓到（unit 1）            |
| M09 | 勾選模式的 Space 改回選取                            | 抓到（unit 3、browser 1） |
| M10 | 停點後備拿掉「最近可見祖先」                         | 抓到（unit 1、browser 1） |
| M11 | `aria-posinset` 改成 0 起算                          | 抓到（unit 1，property）  |
| M12 | `aria-selected="false"` 回來                         | 抓到（unit 4、browser 1） |
| M13 | keydown 拿掉 `e.target === e.currentTarget` 檢查     | 抓到（unit 1、browser 1） |
| M14 | disabled 不再擋 Enter/Space                          | 抓到（unit 2、browser 1） |
| M15 | ArrowDown 循環到第一個                               | 抓到（unit 2、browser 1） |
| M16 | `onFocus` 不記錄停點                                 | 抓到（unit 5、browser 4） |
| M17 | indeterminate 輸出 `aria-checked="false"`            | 抓到（unit 1、browser 2） |
| M18 | 展開符號改回 `role="button"`＋`tabIndex={-1}`        | 抓到（unit 1、browser 2） |
| M19 | Space 不 `preventDefault`                            | 抓到（unit 3、browser 1） |
| M20 | 停點一律是第一個根（忽略選取與聚焦）                 | 抓到（unit 3、browser 3） |
| M21 | badge `span` 拿掉 `aria-hidden`                      | 抓到（unit 3、browser 6） |
| M22 | `aria-describedby` 順序反轉                          | 抓到（unit 2、browser 1） |
| M23 | badge id 不帶 `useId` 前綴                           | 抓到（unit 1、browser 1） |
| M24 | `badge={0}` 被當成沒有 badge                         | 抓到（unit 1、browser 1） |
| M25 | 忽略 `badgeLabel`                                    | 抓到（unit 3、browser 2） |

## 逐條 AC

全部 PASS。每條的證據寫在 `ac-status.json`，以下是摘要：

- **S1 Card（AC-01–16）**：代理點擊在互動後代、portal（ConfirmDialog）、修飾鍵、中鍵、右鍵、選取文字、`renderLink` 自訂元件、`onClick`＋`CardLink` 並存等情況下的行為都符合 I-1、D6、D7。Enter 恰好觸發一次，SSR 與 hydrate 都乾淨。AC-15 的開標籤去掉 Design 3.1 的 class 後與 v0.26.0 逐字相同，內層 HTML 也逐字相同。`onClick` 卡片的 class 集合等於 v0.26.0 加上 Design 3.1（見 O2）
- **S2 Tree（AC-20–41）**：APG 全鍵盤操作、單一 Tab 停點、D13 與 D14 的後備規則、`aria-level`/`setsize`/`posinset` 的 property、`aria-checked` 三態與 CDP `checked`、只輸出 `aria-selected="true"`、樹內沒有可聚焦的 Tree 元素、label 內控制項維持 0.26.0 行為（D17），全部成立。AC-39 的 axe（含 `nested-interactive`）由 storybook project 跑過
- **S3 Tabs（AC-50–56）**：badge 不計入名稱；描述是 `badgeLabel ?? badge 文字`；consumer 的 describedby 排在前面；多個 Tabs 的 id 唯一；`0` 會渲染。沒有 badge 時，trigger 與 panel 在基準涵蓋的寫法下逐字相同（O1 除外）
- **S4（AC-60–66）**：DESIGN.md 與 MIGRATION.md 的內容逐項對照 AC 文字都找得到。`api-report.txt` 相對 `e58f2fc` 只有 12 行新增（`CardLinkProps`、`CardLink`、`badge`、`badgeLabel`）。changeset 為 minor。`full` 76,439（原 AC 上限 77,000、新上限 87,000 都符合）。`bundle-isolation.txt` 沒有差異

## 程式碼審查（`git diff e58f2fc 925d483 -- Card.tsx Tree.tsx Tabs.tsx focus.ts interactive-target.ts locale/types.ts` 與測試改寫）

- `proxyToCardLink` 的 `link.click()` 會再冒泡回 Card。如果 consumer 的 `renderLink` 回傳非互動元素，第二次進入時 `isInteractiveTarget` 為 false。之所以不會無限遞迴，是因為 HTML 的 click-in-progress flag。已用測試確認只觸發一次（「renderLink returning a non-interactive element」），沒有缺陷
- Tree 的停點推導在 render 時進行，不回寫 state。`activeKey` 可能指向已刪除的 key，但 AC-37 的 property 測試與例舉都確認不會出錯
- Plan S2 改寫清單裡的六個測試檔，我逐一比對了改寫的斷言。只改了清單允許的部分，「不得改」欄的斷言都原樣保留：`Tree.keyboard.test.tsx` 的 Enter、`click-filtering` 的 AC-34/AC-32、`focus-composite` 的「Tree row and DataTable sort button」、`link-selected` 的 bar 與對比量測
- `focus-source.test.ts` 只多了 `card/Card.tsx` 一筆 `OUTLINE_ON_WRAPPER`；`a11y-overrides.test.ts` 相對 `e58f2fc` 沒有差異

## 觀察（不擋 SHIP）

- **O1（AC-55 字面偏離，語意無影響）**：`TabsTrigger` 解構 `aria-describedby`，再放到 `{...props}` 之後輸出。因此沒有 badge 時，有三種情況的 `outerHTML` 和 v0.26.0 不同：
  1. consumer 在 `aria-describedby` 之後還傳了其他 props：屬性順序不同
  2. `aria-describedby=""`：被移除
  3. 有重複 token，例如 `"x  x"`：被去重成 `"x"`

  重現：`Tabs.acceptance.test.tsx` 的「the whole scene has the same attributes and values as v0.26.0 (order aside)」與「AC-55 edge」。Plan 的基準只涵蓋 plain、icon、disabled 三種 trigger，屬性順序的改變在 build S3、MIGRATION、changeset 都已揭露。但 changeset 與 MIGRATION 寫「its value is unchanged／屬性值不變」，這對第 2、3 種情況不成立。建議協調者二選一：
  - 修正文件措辭，並把 AC-55 明文收窄到基準涵蓋的寫法
  - 修程式碼：不解構 `aria-describedby`，只在 `hasBadge` 時於 `{...props}` 之後覆寫

  兩條路都很小

- **O2**：有 `onClick` 的 Card，class 字串中 `outline-ring` 的位置變了（tailwind-merge 把 `focusRing` 的 `outline-ring` 和 `focusRingCardLink` 的合併），class 集合是 v0.26.0 的超集合。computed style 不變，比對 `className` 字串的 consumer 快照會有差異；changeset 已提醒「tests comparing className … need updating」
- **O3**：`TabsTrigger` 的 `value` 含空白時，badge id 也含空白，`aria-describedby` 解析不到。這和既有 trigger id、`aria-controls` 的限制相同（v0.26.0 已存在），不是本 change 引入的
- **O4**：Chromium 的真實中鍵不會派發 `click`（只派發 `auxclick`），所以 `button !== 0` 這道防護只擋得到合成事件（M03 由 unit 抓到，browser 沒有抓到）。行為正確，記錄防護的實際作用範圍

## 執行的命令（`925d483` 加上本輪測試）

| 命令                                    | 結果                                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------------------- |
| `pnpm lint`、`pnpm typecheck`、prettier | 通過                                                                                   |
| `pnpm test`（unit）                     | 159 檔通過、17 略過；2680 則通過、190 略過                                             |
| `vitest --project keyboard-browser`     | 32 檔、297 則通過（序列）                                                              |
| `vitest --project style-browser`        | 28 檔、824 則通過                                                                      |
| `vitest --project storybook`            | 90 檔、454 則通過（axe 0 violation）                                                   |
| `pnpm build`                            | 通過；工作樹沒有生成檔差異                                                             |
| `pnpm verify:treeshake`                 | PASS：button-only 10,908、lazy-route 11,636、full 76,439/87,000、motion 14,020         |
| `./scripts/verify-changesets.sh`        | 6 過、0 失敗、3 個環境警告                                                             |
| `pnpm ci:react19`                       | 在 `925d483` 與驗證 commit 上都通過（typecheck/test/keyboard:browser:react19，見下方） |

`ci:react19` 會把 HEAD commit 放到暫存 worktree 執行，所以第一次（`925d483`，本輪測試尚未提交）沒有包含驗收測試：test:react19 156 檔 2581 則、keyboard:browser:react19 55 檔 1072 則，全過。提交本輪測試（`89ff18a`）之後重跑，有包含驗收測試：typecheck:react19 ✓；test:react19 159 檔 2680 則通過；keyboard:browser:react19 60 檔 1121 則通過。

## 未驗證範圍

- 非 Chromium 的瀏覽器與真人螢幕閱讀器（Proposal R4，與 0.26.0 相同的驗證邊界）
- 不支援 `:has()` 的瀏覽器上的退化行為（R6）
- 巢狀卡片、巢狀 Tree、重複 key 的 `data`（明列不支援）
