# 04 Verify round-01：FIX

verdict: FIX

- 被驗證 commit：`335d9b8`（分支 `fix/a11y-naming-click`，base `54af28f`／0.25.0）
- 驗證者：獨立 agent（沒有參與實作）。測試依 `00-proposal.md` 的 AC 與 `01-design.md` 的不變量撰寫，不依實作
- 依據：Proposal revision 1、Design revision 1、Plan revision 1；閘門 A 裁決 D1–D19 全採建議值（D2 一律 alertdialog、D5 顯示說明、D7 Combobox 延後、D10 Card 納入、D16 焦點移交納入）

## 結論

47 條 AC，46 條 PASS，1 條 FAIL（AC-62，changeset 少一句）。程式碼部分沒有找到正確性缺陷：24 個定向突變全部被本輪測試抓到，既有測試沒有回歸。FIX 只有一項文件缺口（F1），修正是一句話。

## 驗證者新增的測試

| 檔案                                                                                                   | 涵蓋                                                                                                | project                    |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | -------------------------- |
| `src/components/modal/dialog-naming.test.tsx`                                                          | AC-01 到 AC-16、AC-18；AC-04、AC-11 為 fast-check property                                          | `unit`                     |
| `src/a11y-naming-click.structure.test.tsx`＋`src/__fixtures__/a11y-naming-click-structure-0.25.0.json` | AC-05、AC-13、AC-16、AC-56 的「不得改變」：各表面的 tag＋className 樹與 0.25.0 相同                 | `unit`                     |
| `src/utils/interactive-target.property.test.ts`                                                        | AC-27（fast-check 500 runs，對獨立參考實作）、helper 不匯出                                         | `unit`                     |
| `src/components/data-table/DataTable.acceptance.test.tsx`                                              | AC-20（fast-check）到 AC-26，含 AC-22 三種 portal、AC-25 雙表                                       | `unit`                     |
| `src/components/card/click-filtering.acceptance.test.tsx`                                              | AC-30 到 AC-37（Card、Tree、FileUpload）                                                            | `unit`                     |
| `src/components/tree/click-filtering.acceptance.keyboard.test.tsx`                                     | AC-23、AC-32、AC-33、AC-34、AC-36 的鍵盤部分                                                        | `unit`＋`keyboard-browser` |
| `src/components/sidebar/expand-controls.acceptance.test.tsx`                                           | AC-50 到 AC-53、AC-55、AC-56                                                                        | `unit`                     |
| `src/components/admin-layout/AdminLayout.keyboard.test.tsx`                                            | AC-54 焦點移交（Tab→Enter→Enter、Space、程式切換不移焦點、焦點不在鈕上時不移、殘留 pending 不誤觸） | `unit`＋`keyboard-browser` |

0.25.0 基準的擷取方式：在 `54af28f` 的 git worktree 跑同一份情境清單（對話框家族 4 元件 × 3 種 header 組合、ConfirmDialog 三 variant、SheetSelect 面板、Sidebar／AdminLayout 展開與收合、CollapsibleSection 開與合、DataTable 展開列），序列化 tag＋`class`（不含 id、`aria-*`、文字），存成 fixture；HEAD 以同一清單比對，結果逐字相同。

fast-check 已是 devDependency（`^4.11.0`，`src/theme/*.test.ts` 已在用），沒有新增依賴。

## 逐條 AC

| AC    | 結果     | 證據                                                                                                                             |
| ----- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| AC-01 | PASS     | dialog-naming「AC-01」；M17 轉紅                                                                                                 |
| AC-02 | PASS     | dialog-naming「AC-02」；M8 轉紅                                                                                                  |
| AC-03 | PASS     | dialog-naming「AC-03」ReactNode、DeleteConfirmDialog en／zh-TW                                                                   |
| AC-04 | PASS     | dialog-naming「AC-04 [property]」120 runs；M8、M17 轉紅                                                                          |
| AC-05 | PASS     | dialog-naming「AC-05」兩條＋structure 測試（ConfirmDialog 三 variant）                                                           |
| AC-06 | PASS     | 4 元件；M7 轉紅                                                                                                                  |
| AC-07 | PASS     | 4 元件 × 有／無 title                                                                                                            |
| AC-08 | PASS     | 4 元件；M5 轉紅                                                                                                                  |
| AC-09 | PASS     | 4 元件，順序、去重、無說明時只有 hint；M8b 轉紅                                                                                  |
| AC-10 | PASS     | 4 元件；M7b 轉紅                                                                                                                 |
| AC-11 | PASS     | property 150 runs × 4 元件；M6、M7、M7b 轉紅                                                                                     |
| AC-12 | PASS     | 4 元件，可見、位於 header、為 description；M6 轉紅                                                                               |
| AC-13 | PASS     | 4 元件屬性落點＋structure 測試；`Modal.test.tsx`、`Modal.keyboard.test.tsx`、`Drawer.test.tsx`、`Motion.test.tsx` 未被修改且通過 |
| AC-14 | PASS     | 字串與 ReactNode 標題                                                                                                            |
| AC-15 | PASS     | 四種 fallback 各一條（第四種 en、zh-TW）；M15 轉紅                                                                               |
| AC-16 | PASS     | trigger 屬性、選取、`classNames.sheet` 落點＋structure；`SheetSelect.test.tsx` 未被修改                                          |
| AC-17 | PASS     | storybook project 六個 story 檔 25 通過；M21 證明 axe 看到開啟中的對話框（見突變表）；`a11y-overrides.test.ts` 未改              |
| AC-18 | PASS     | composeStories 渲染 7 個 story（不跑 play）：沒有 dialog／alertdialog、沒有 `aria-modal`、`body` 沒被鎖捲動，且各有 play         |
| AC-20 | PASS     | property 60 runs（15 種 E × 自身／span／svg 子孫）＋label 包 checkbox；M3、M18 轉紅                                              |
| AC-21 | PASS     | 文字、span、img、td 空白；第 2 頁 globalIndex 11；停用按鈕；M2 轉紅                                                              |
| AC-22 | PASS     | 列內開 Modal（文字、按鈕、遮罩）、ConfirmDialog 確認鈕、ActionButtons 下拉項目與其確認框；M1 轉紅                                |
| AC-23 | PASS     | tabindex、無 role、Enter／Space、內層按鈕、勾選框、展開鈕、無 onRowClick 無 tabindex；真實瀏覽器內層按鈕 Enter                   |
| AC-24 | PASS     | M11 轉紅                                                                                                                         |
| AC-25 | PASS     | 兩表各展開兩列，四個 id 唯一、各指向自己的列；M12 轉紅                                                                           |
| AC-26 | PASS     | en／zh-TW，點擊與 Enter／Space                                                                                                   |
| AC-27 | PASS     | property 500 runs 對參考實作；S 每項、停用、非 Element、portal、不匯出；M1、M2、M3 轉紅                                          |
| AC-30 | PASS     | button／link／checkbox／按鈕內 svg；M13 轉紅                                                                                     |
| AC-31 | PASS     | 卡片內開 ConfirmDialog，點說明與確認；M1 轉紅                                                                                    |
| AC-32 | PASS     | 收到同一個 click 事件、Enter／Space、consumer onKeyDown 先執行、defaultPrevented、無 onClick 是純 div；`Card.test.tsx` 只改註解  |
| AC-33 | PASS     | unit 與 keyboard-browser 各 Enter／Space；M4、M4b 轉紅                                                                           |
| AC-34 | PASS     | 點擊與 Enter；M19、M4b 轉紅                                                                                                      |
| AC-35 | PASS     | 文字、空白處、treeitem Enter／Space、停用、勾選框、展開鈕                                                                        |
| AC-36 | PASS     | 點擊、Enter、Space；keyboard-browser 版；M14、M14b 轉紅                                                                          |
| AC-37 | PASS     | 非互動區點擊、拖放區 Enter／Space 各觸發一次；disabled                                                                           |
| AC-38 | PASS     | 人工核對 `DESIGN.md` 第 163 列與第 179–182 行「Clickable containers」                                                            |
| AC-50 | PASS     | 非受控與受控；M16 轉紅                                                                                                           |
| AC-51 | PASS     | consumer id；兩個 Sidebar id 不同                                                                                                |
| AC-52 | PASS     | en／zh-TW × collapsedLogo／shortName；M20 轉紅                                                                                   |
| AC-53 | PASS     | —                                                                                                                                |
| AC-54 | PASS     | unit＋真實 Chromium；M10、M10b、M10c 轉紅                                                                                        |
| AC-55 | PASS     | 開／合、受控、兩實例 id 不同、root id；M9 轉紅                                                                                   |
| AC-56 | PASS     | `Object.keys(useSidebar())`、collapsible=false、名稱、disabled＋structure 測試                                                   |
| AC-60 | PASS     | `api-surface.test.ts` 通過；`git diff 54af28f HEAD -- api-report.txt` 無輸出                                                     |
| AC-61 | PASS     | `pnpm build` 後工作樹無變動；`llms.txt`、`bundle-isolation.txt` 與 54af28f 相同；`verify:treeshake` PASS                         |
| AC-62 | **FAIL** | 見 F1                                                                                                                            |
| AC-63 | PASS     | `Accessibility.mdx` 兩列含執行方式；`MIGRATION.md` 一節含 #21／#22 workaround 可移除                                             |
| AC-64 | PASS     | `focus-source.test.ts` 通過，未被修改                                                                                            |

## 突變結果

方法：以暫存腳本（scratchpad，未提交）逐一以字串取代套用、只跑驗證者新增的測試檔、還原；每輪結束後 `git status` 確認 production 檔案無殘留。

| #    | 突變                                                                    | 結果 | 抓到的測試（節錄）                                                                                                             |
| ---- | ----------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------ |
| M1   | `isInteractiveTarget` 拿掉 `container.contains`（portal）               | 抓到 | AC-22 Modal、AC-27 property、AC-31                                                                                             |
| M2   | 往上走時包含 container                                                  | 抓到 | AC-21 四條                                                                                                                     |
| M3   | 選擇器 S 拿掉 `label`                                                   | 抓到 | AC-20 property、label 包 checkbox、AC-27                                                                                       |
| M4   | Tree 拿掉鍵盤 target 檢查（unit）                                       | 抓到 | AC-33                                                                                                                          |
| M4b  | 同上（keyboard-browser）                                                | 抓到 | AC-33、AC-34                                                                                                                   |
| M5   | Modal 在 consumer `aria-label` 時仍輸出內部 labelledby                  | 抓到 | AC-08                                                                                                                          |
| M6   | Drawer header 條件改回 `title \|\| showCloseButton`（describedby 懸空） | 抓到 | AC-11 property、AC-12                                                                                                          |
| M7   | AnimatedModal 的 `aria-label` 搬回面板                                  | 抓到 | AC-06、AC-11                                                                                                                   |
| M7b  | AnimatedDrawer 的 `role` 不轉到對話框元素                               | 抓到 | AC-10、AC-11                                                                                                                   |
| M8   | ConfirmDialog 無說明時仍輸出 `aria-describedby`                         | 抓到 | AC-02、AC-04                                                                                                                   |
| M8b  | Modal describedby 合併順序顛倒                                          | 抓到 | AC-09                                                                                                                          |
| M9   | CollapsibleSection 收合時仍輸出 `aria-controls`                         | 抓到 | AC-55                                                                                                                          |
| M10  | 拿掉 AdminLayout 焦點移交（unit）                                       | 抓到 | AC-54                                                                                                                          |
| M10b | 同上（keyboard-browser）                                                | 抓到 | AC-54                                                                                                                          |
| M10c | 焦點移交不檢查按鈕是否持有焦點                                          | 抓到 | AC-54「focus elsewhere」                                                                                                       |
| M11  | DataTable 收合時仍輸出 `aria-controls`                                  | 抓到 | AC-24                                                                                                                          |
| M12  | 展開列 id 不含 `tableId`                                                | 抓到 | AC-25                                                                                                                          |
| M13  | 拿掉 Card 點擊過濾                                                      | 抓到 | AC-30                                                                                                                          |
| M14  | 拿掉 FileUpload 鍵盤 target 檢查（keyboard-browser）                    | 抓到 | AC-36                                                                                                                          |
| M14b | 拿掉 FileUpload 點擊過濾                                                | 抓到 | AC-36                                                                                                                          |
| M15  | SheetSelect 跳過 trigger `aria-labelledby`                              | 抓到 | AC-15 (1)                                                                                                                      |
| M16  | SidebarToggle `aria-expanded` 固定 true                                 | 抓到 | AC-50                                                                                                                          |
| M17  | ConfirmDialog role 改回 `dialog`                                        | 抓到 | AC-01、AC-02、AC-03                                                                                                            |
| M18  | 拿掉 DataTable 點擊過濾                                                 | 抓到 | AC-20、AC-21、AC-22                                                                                                            |
| M19  | 拿掉 Tree 點擊過濾                                                      | 抓到 | AC-34                                                                                                                          |
| M20  | 品牌展開鈕拿掉 `aria-label`                                             | 抓到 | AC-52                                                                                                                          |
| M21  | 開啟中的 Modal 面板插入無名 `<button>`（storybook project）             | 抓到 | `Modal.stories` Default（有 play）因 axe `button-name` 失敗；其餘 3 個關閉的 story 通過，證明 axe 在 play 後看到開啟中的對話框 |

註：M17 第一次套用時字串先命中 JSDoc 註解，誤判為存活；改為命中 JSX 屬性後重跑，抓到。

## 對抗式程式碼審查（`git diff 54af28f...HEAD -- src`）

檢查過、未發現缺陷的項目：

- SSR／hydration：以 `renderToString`＋`hydrateRoot` 渲染 Sidebar＋Toggle、CollapsibleSection、AdminLayout、DataTable，無 hydration 警告，所有 `aria-controls` 指向存在的元素（臨時 probe，未提交）。
- consumer 收到的事件：`Card` 包裝後仍把同一個 click 事件傳給 `onClick`（AC-32 測試斷言 `event.target`）。
- 重複觸發：Tree 勾選框與展開鈕的 `stopPropagation` 與 helper 並存，不會雙發；`label` 的第二次合成 click 不觸發列。
- 停用按鈕：`fireEvent.click` 派發到停用按鈕或其子孫都不觸發列。
- contenteditable：`[contenteditable]`、`contenteditable="plaintext-only"` 算互動，`"false"` 不算（AC-27 例舉）。
- FileUpload 隱藏 input 在拖放區外，`input.click()` 不會回流觸發拖放區。
- 既有測試檔只有新增，唯一刪除的兩行是 `Card.test.tsx` 的舊註解（AC-32 允許）。
- `api-report.txt`、`bundle-isolation.txt`、`llms.txt` 與 0.25.0 相同；`SidebarIdContext` 在未匯出的檔案。

## FIX

### F1（低）changeset 沒寫 #22 的 workaround 可以移除（AC-62）

AC-62 要求 changeset 列出「下游為 #21／#22 寫的 workaround 可移除」。`.changeset/a11y-naming-click.md` 只在第 7 行寫了 #21 的「ref callback 補 `aria-label`」可移除；#22 那一條（第 11 行）只寫「靠冒泡觸發外層的寫法要改」，沒寫下游為了不觸發 `onRowClick` 而加的 capture phase 攔截或 `stopPropagation` 可以移除。`MIGRATION.md` 有寫（「為 #21／#22 寫的 workaround 可以移除」），changeset 沒有。`03-build.md` 收斂比對寫「涵蓋 AC-62 列出的每一項（含…下游 workaround 可移除）」，與檔案內容不符。

重現：

```bash
grep -n -i "workaround\|stopPropagation\|capture" .changeset/a11y-naming-click.md
# 只輸出第 7 行（#21 ref callback），沒有 #22 的對應句
```

修法：在 changeset 的 clickable containers 條目後補一句，例如「Workarounds for #22 — capture-phase handlers or `stopPropagation` added only to keep a row/card click from firing — can be removed.」

## 觀察（不擋 SHIP）

1. **`Accessibility.mdx` 的「79 keyboard specs」會過時**：本輪新增兩個 `*.keyboard.test.tsx`，`keyboard-browser` 現在是 11 檔 91 個 spec。修 F1 時一併改成 91（驗證者不改文件）。
2. **`Sidebar id=""`**：`id ?? generatedId` 不擋空字串，`<aside id="">` 與 `aria-controls=""`。極少見，不屬任何 AC。
3. **`SheetSelect placeholder=""` 且無 title／consumer 名稱**：名稱為空字串（`??` 不擋空字串）。AC-15 的四種情況都有非空名稱；空 placeholder 是 consumer 輸入。
4. **跨 realm target**：`isInteractiveTarget` 用 `instanceof Element`，iframe 內的元素會被當成非 Element、照常觸發外層動作（與 0.25.0 相同）。與 R6（Shadow DOM）同類，可列為已知限制。
5. **容器內 `tabindex="0"` 的捲動區**：可點 Card 或列內若有為鍵盤捲動而設 `tabIndex={0}` 的區塊，點那一區不再觸發外層。符合選擇器 S 與 changeset（有寫 `tabindex`），只是 consumer 可能會注意到。
6. **AC-17 的 play 無法在 jsdom 跑**（`storybook/test` 的 `userEvent` 在 jsdom 下沒有打開對話框）；改以 storybook project 驗證，並以 M21 確認 axe 看到開啟狀態。

## 執行的命令（`335d9b8`＋本輪測試）

| 命令                                                                    | 結果                                                                                                                                                                                         |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`                                                        | 通過                                                                                                                                                                                         |
| `pnpm lint`                                                             | 通過                                                                                                                                                                                         |
| `pnpm test`（`unit`）                                                   | 122 檔、1952 通過（baseline 114 檔 1779；多出的是本輪新增）                                                                                                                                  |
| `pnpm vitest run --project keyboard-browser --project style-browser`    | 29 檔、778 通過                                                                                                                                                                              |
| `pnpm vitest run --project keyboard-browser`                            | 11 檔、91 通過                                                                                                                                                                               |
| `pnpm vitest run --project storybook`（六個對話框 story 檔）            | 6 檔、25 通過                                                                                                                                                                                |
| `pnpm vitest run --project storybook`（全部）                           | 427 通過、7 失敗：DataTable「cellStyle heatmap」「Compact + rowClassName」、Table「Frozen Columns」、WideTable 三個、ScrollFade「Full Bleed」——與既知的 7 個既有失敗同名，不在本 change 範圍 |
| `pnpm build`                                                            | 通過；之後 `git status` 無變動                                                                                                                                                               |
| `git diff 54af28f HEAD -- api-report.txt bundle-isolation.txt llms.txt` | 無輸出                                                                                                                                                                                       |
| `pnpm verify:treeshake`                                                 | PASS                                                                                                                                                                                         |
| `pnpm verify-changesets`                                                | 通過（3 個環境警告）                                                                                                                                                                         |

## 未驗證範圍

- 螢幕閱讀器實聽（alertdialog 開啟時的朗讀、焦點移交後的朗讀）。
- Safari、Firefox（只跑了 Chromium 與 jsdom）。
- storybook project 在 `54af28f` 的失敗清單由 build 紀錄與協調者提供，本輪只在 HEAD 執行並比對名稱。

## 下一輪需要

F1 修正後，round-02 只需重跑 `grep` 重現指令、`pnpm verify-changesets`、`pnpm test`，並更新 AC-62。
