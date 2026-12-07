// contrast-focus verifier: writes 04-verify/evidence/index.html, pairing every
// base (2a75735) screenshot with its candidate twin (round-02: 0508007).
//   node changes/2026-12-07-contrast-focus/04-verify/acceptance/make-index.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const dir = path.resolve(here, '../evidence')
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png'))
const pairs = new Map()
for (const f of files) {
  const m = f.match(/^(\w+)-(base|cand)-(.+)\.png$/)
  if (!m) continue
  const [, kind, tag, rest] = m
  const key = `${kind}|${rest}`
  pairs.set(key, { ...(pairs.get(key) ?? {}), [tag]: f, kind, rest })
}
const groups = [
  [
    'overview',
    'Overview 1440×900 — form controls (#11 input border), link text & Sidebar active (#16), DropdownMenu with the 2nd (destructive) item keyboard-active (#10)',
  ],
  ['focus', 'Appendix A — one keyboard-focused element per file (#15)'],
  ['menus', 'Combobox active option & CommandPalette selected item (#10)'],
  ['image', 'ImageUpload scrim buttons focused (AC-07/AC-08)'],
  [
    'fix1',
    'FIX-1 (round-01) re-shot on round-02 — themeFileToCSS() output (committed `arkite-theme.css`) in dark mode: candidate link text must equal the dark primary again (rev 4: link written in both modes)',
  ],
  [
    'tree',
    'Tree selected-row expand button focused (AC-07 rev 3: tabIndex -1, focused programmatically after a key press)',
  ],
]
const order = [
  'default-light',
  'default-dark',
  'violet-light',
  'violet-dark',
  'neutral-light',
  'neutral-dark',
  'ocean-light',
  'ocean-dark',
  'forest-light',
  'forest-dark',
  '2563eb-light',
  '2563eb-dark',
  '10b981-light',
  '10b981-dark',
]
const rank = (rest) => {
  const i = order.findIndex((o) => rest.startsWith(o))
  return i < 0 ? 99 : i
}
let html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
<title>contrast-focus Gate B evidence (round-02)</title>
<style>
body{font:14px system-ui;margin:24px;color:#222}
h2{margin-top:40px;border-bottom:1px solid #ccc}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0 28px}
.pair figure{margin:0}.pair img{max-width:100%;border:1px solid #ddd;image-rendering:pixelated}
figcaption{font-size:12px;color:#555;margin-bottom:4px}
h3{font-size:14px;margin:18px 0 4px}
nav a{margin-right:12px}
</style></head><body>
<h1>contrast-focus — Gate B 視覺證據（round-02，獨立驗證者）</h1>
<p>左：<b>基準</b> 2a75735（hover-signals HEAD，0.24.x 外觀 + #13/#17/#20/#9）。右：<b>候選</b> 0508007（contrast-focus rev 4，疊在 hover-signals rev 5 f48db27 上；基準與 f48db27 的產品碼只差 <code>applyTheme(theme, el)</code> 子樹與 JSDoc，以 &lt;html&gt; 套主題的畫面相同）。Chromium（vitest browser、Playwright）。重拍：<code>04-verify/acceptance/r01-evidence.style.test.tsx</code>（見 round-02 檔的指令）。</p>
<nav>${groups.map(([g]) => `<a href="#${g}">${g}</a>`).join('')}</nav>
`
for (const [g, title] of groups) {
  html += `<h2 id="${g}">${title}</h2>\n`
  const items = [...pairs.values()]
    .filter((p) => p.kind === g)
    .sort(
      (a, b) => rank(a.rest) - rank(b.rest) || a.rest.localeCompare(b.rest, 'en', { numeric: true })
    )
  for (const p of items) {
    html += `<h3>${p.rest}</h3><div class="pair">`
    for (const tag of ['base', 'cand']) {
      html += p[tag]
        ? `<figure><figcaption>${tag === 'base' ? '基準 2a75735' : '候選 0508007'}</figcaption><a href="${p[tag]}"><img loading="lazy" src="${p[tag]}" alt="${p[tag]}"></a></figure>`
        : `<figure><figcaption>${tag}: (none)</figcaption></figure>`
    }
    html += `</div>\n`
  }
}
html += `</body></html>\n`
fs.writeFileSync(path.join(dir, 'index.html'), html)
console.log(`index.html: ${pairs.size} pairs`)
