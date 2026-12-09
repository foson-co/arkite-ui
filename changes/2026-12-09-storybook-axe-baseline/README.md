# Storybook axe 既有失敗清理

```yaml
title: Storybook axe 既有失敗清理（DataTable／Table／WideTable／ScrollFade story 的 color-contrast 與 scrollable-region-focusable）
status: complete
revision: 1
lifecycle: fast
owner: arkite-ui
depends_on: []
related_issues: []
implementation_commits: ['580cdf5', 'e32d208', '5775a2f']
```

狀態：**complete**（閘門 B 通過，Wilson，2026-12-09：「依照你的建議處理」；與 `2026-12-09-a11y-naming-click` 一起合回 main）。Release：N/A（隨下一個版本發佈）。7 個失敗修 5 個；WideTable 2 個 scrollable-region-focusable 依 Wilson 2026-12-09 裁決延到第二批（`DataTable` 新增 `wrapperProps`），見 Plan「延後項」。base：main `54af28f`（0.25.0），分支 `fix/storybook-axe-baseline`。

Fast path 理由：只改 story 示範程式碼，不動元件、型別、生成檔與 a11y override。可以一句話描述：「把 5 個 story 的示範改成符合 AA 對比與可鍵盤捲動的寫法」。

來源：`2026-12-09-a11y-naming-click` 的 S1 實作時發現 `storybook` vitest project 在 base 就有 7 個 axe 失敗（CI 不跑這個 project，所以沒被擋）。Wilson 2026-12-09 要求一併修復。

完成：MR !28 合併至 main（`5775a2f`，2026-12-09），隨 0.26.0 發布；release 紀錄由 0.26.0 整批處理，本 change 不另寫 `05-release.md`。

## 階段文件

| 階段 | 文件         | 狀態       | 備註                               |
| ---- | ------------ | ---------- | ---------------------------------- |
| Plan | `02-plan.md` | revision 1 | 範圍、AC-01 到 AC-06、延後項、驗證 |
