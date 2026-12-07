// hover-signals round-01: Button / CopyButton matrix (AC-20..25, AC-29) and
// other hover:bg-secondary components (AC-24).
//   node buttons.mjs --work <dir> --tag cand|base --engine chromium|webkit --out <json>
// For every theme mode, every Button/CopyButton (7 variants x 4 sizes x
// rest/disabled/loading) is measured at rest and under the real pointer
// (mouse moved to its centre, so disabled buttons are hovered too).
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, PAGE_HELPERS, launch, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d)
const work = path.resolve(opt('--work'))
const tag = opt('--tag', 'cand')
const engine = opt('--engine', 'chromium')
const builds = JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8'))[tag]

const THEMES = []
for (const t of [
  'default',
  'violet',
  'neutral',
  'ocean',
  'forest',
  'b-2563eb',
  'b-4263EB',
  'b-10b981',
  'b-635bff',
  'b-885544',
])
  for (const mode of ['light', 'dark']) THEMES.push({ t, mode })
// AC-23 overrides (default light)
const EXTRA = [
  {
    t: 'default',
    mode: 'light',
    style: ':root { --color-secondary-hover: rgb(1, 2, 3); }',
    id: 'AC-23 override --color-secondary-hover',
  },
  {
    t: 'default',
    mode: 'light',
    style: ':root { --secondary: 200 60% 80%; }',
    id: 'AC-23 override --secondary',
  },
]
const PROPS = [
  'background-color',
  'background-image',
  'color',
  'opacity',
  'box-shadow',
  ...['top', 'right', 'bottom', 'left'].flatMap((s) => [
    `border-${s}-width`,
    `border-${s}-style`,
    `border-${s}-color`,
  ]),
  'outline-color',
  'outline-style',
  'outline-width',
  'outline-offset',
]

const { server, port } = await serve(builds['app-none'])
const browser = await launch(engine)
const page = await (await browser.newContext({ viewport: { width: 1400, height: 1000 } })).newPage()

async function open(pageId, th) {
  await page.mouse.move(1, 999)
  await page.goto(`http://127.0.0.1:${port}/index.html?page=${pageId}`, { waitUntil: 'commit' })
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
    await new Promise((r) => setTimeout(r, 100))
  await page.evaluate(PAGE_HELPERS)
  await page.evaluate(
    ({ t, mode, style, nt }) => {
      const A = window.acc.ark
      if (mode === 'dark') document.documentElement.classList.add('dark')
      const theme = t.startsWith('b-')
        ? A.createTheme({ name: 'b', primary: '#' + t.slice(2) })
        : A.themePresets[t]
      if (t !== 'default') (mode === 'dark' ? A.applyDarkTheme : A.applyTheme)(theme)
      window.acc.addStyle(nt)
      if (style) window.acc.addStyle(style)
      window.acc.render({})
    },
    { ...th, nt: NO_TRANSITIONS }
  )
}

const snap = (sel) =>
  page.evaluate(
    ({ sel, PROPS }) => {
      const cs = getComputedStyle(document.querySelector(sel))
      return Object.fromEntries(PROPS.map((p) => [p, cs.getPropertyValue(p)]))
    },
    { sel, PROPS }
  )

async function hoverSnap(sel) {
  const box = await page.locator(sel).first().boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  const s = await snap(sel)
  await page.mouse.move(1, 999)
  return s
}

const out = { tag, engine, themes: [] }
for (const th of [...THEMES, ...EXTRA]) {
  await open('buttons', th)
  const ids = await page.evaluate(() =>
    [...document.querySelectorAll('[data-m*="|"]')].map((e) => e.dataset.m)
  )
  const tokens = await page.evaluate(() => {
    const { ref } = window.__v
    return {
      background: ref('var(--color-background)'),
      card: ref('var(--color-card)'),
      secondaryHoverRef: ref(
        'color-mix(in oklab, var(--color-secondary) 90%, var(--color-foreground))'
      ),
      secondaryHoverToken: ref('var(--color-secondary-hover)'),
    }
  })
  const els = {}
  for (const id of ids) {
    const sel = `[data-m="${id}"]`
    els[id] = { rest: await snap(sel), hover: await hoverSnap(sel) }
  }
  const row = { id: th.id ?? `${th.t} ${th.mode}`, ...th, tokens, els }
  if (!th.style) {
    await open('others', th)
    const o = {}
    for (const [k, sel] of Object.entries({
      pageheader: '[data-m="pageheader"] button',
      tenant: '[data-m="tenant"] > button, [data-m="tenant"] button[aria-haspopup]',
    })) {
      o[k] = { rest: await snap(sel), hover: await hoverSnap(sel) }
    }
    // Combobox: open, then hover the first option
    await page
      .locator('[data-m="combobox"] input, [data-m="combobox"] [role="combobox"]')
      .first()
      .click()
    await page.waitForSelector('[role="option"]', { timeout: 3000 })
    await page.mouse.move(1, 999)
    o.comboboxOption = {
      rest: await snap('[role="option"]'),
      hover: await hoverSnap('[role="option"]'),
    }
    row.others = o
  }
  out.themes.push(row)
  console.log(`${tag} ${engine} ${row.id}: ${ids.length} buttons`)
}
await browser.close()
server.close()
fs.writeFileSync(opt('--out'), JSON.stringify(out))
