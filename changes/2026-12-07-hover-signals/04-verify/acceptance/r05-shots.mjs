// hover-signals round-05 (copied from r04-shots.mjs): AC-34 screenshots
// (Chromium, default globals) at 04a91a9, AC-38 without any recipe, and rev 6
// AC-41: applyTheme / applyDarkTheme on <body> now leaves the page's primary
// and hover (round-04 FIX-5 showed black text 1.21 on the hover); the same
// themes on #root follow the theme.
//   node r05-shots.mjs --storybook <storybook-static dir> --work <builds dir> --out <evidence dir>
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, contrast, launch, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => args[args.indexOf(k) + 1]
const out = path.resolve(opt('--out'))
fs.mkdirSync(out, { recursive: true })
const builds = JSON.parse(fs.readFileSync(path.join(opt('--work'), 'builds.json'), 'utf8'))
const browser = await launch('chromium')
const page = await browser.newPage({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 2 })
const rgb = (s) =>
  page.evaluate((c) => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 1
    const cx = cv.getContext('2d')
    cx.fillStyle = '#000'
    cx.fillStyle = c
    cx.fillRect(0, 0, 1, 1)
    return Array.from(cx.getImageData(0, 0, 1, 1).data)
  }, s)
let bad = 0

const sb = await serve(path.resolve(opt('--storybook')))
for (const id of ['default-light', 'default-dark', 'violet', 'brand-dark']) {
  await page.mouse.move(1, 790)
  await page.goto(
    `http://127.0.0.1:${sb.port}/iframe.html?id=foundation-hover-signals--${id}&viewMode=story`
  )
  await page.waitForSelector('#storybook-root *', { timeout: 30000 })
  await page.waitForTimeout(800)
  const state = await page.evaluate(() => {
    const root = document.querySelector('#storybook-root > div')
    return {
      htmlClass: document.documentElement.className,
      computedPrimary: getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim(),
      frameBg: getComputedStyle(root).backgroundColor,
    }
  })
  await page.addStyleTag({ content: NO_TRANSITIONS })
  const row = page.locator('.border-b').first()
  const [save, painted] = [row.locator('button').nth(0), row.locator('button').nth(1)]
  const read = async (loc) =>
    loc.evaluate((b) => ({
      bg: getComputedStyle(b).backgroundColor,
      fg: getComputedStyle(b).color,
    }))
  const m = { rest: await read(save), painted: await read(painted) }
  await save.hover()
  m.hover = await read(save)
  await page.mouse.move(1, 790)
  const cr = {}
  for (const k of ['rest', 'painted', 'hover'])
    cr[k] = +contrast(await rgb(m[k].fg), await rgb(m[k].bg)).toFixed(2)
  const ok = Object.values(cr).every((c) => c >= 4.5) && m.hover.bg === m.painted.bg
  if (!ok) bad++
  console.log(
    `${ok ? 'PASS' : 'FAIL'} story ${id} ${JSON.stringify(state)} #20 row contrast ${JSON.stringify(cr)} pointer-hover==painted:${m.hover.bg === m.painted.bg} hover=${m.hover.bg} fg=${m.hover.fg}`
  )
  await page.screenshot({ path: path.join(out, `r05-hover-signals-${id}.png`), fullPage: true })
}
sb.server.close()

const RECIPE =
  '--primary-hover-mix: initial; --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix, 0 0% 0%));'
const cand = await serve(builds.cand['app-none'])
async function shot(name, dark, fn) {
  await page.mouse.move(1, 790)
  await page.goto(`http://127.0.0.1:${cand.port}/index.html?page=hover`, { waitUntil: 'commit' })
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
    await page.waitForTimeout(100)
  await page.evaluate(
    ([nt, recipe, dark, fn]) => {
      const A = window.acc.ark
      if (dark) document.documentElement.classList.add('dark')
      window.acc.addStyle(nt)
      window.acc.render({})
      // eslint-disable-next-line no-new-func
      new Function('A', 'acc', 'RECIPE', fn)(A, window.acc, recipe)
    },
    [NO_TRANSITIONS + ' body{background:var(--color-background)}', RECIPE, dark, fn]
  )
  const btn = page.locator('[data-m="btn"]')
  const rest = await btn.evaluate((b) => getComputedStyle(b).backgroundColor)
  await btn.locator('..').screenshot({ path: path.join(out, `r05-${name}-rest.png`) })
  await page.hover('[data-m="btn"]')
  const s = await btn.evaluate((b) => ({
    bg: getComputedStyle(b).backgroundColor,
    fg: getComputedStyle(b).color,
  }))
  const cr = +contrast(await rgb(s.fg), await rgb(s.bg)).toFixed(2)
  await btn.locator('..').screenshot({ path: path.join(out, `r05-${name}-hover.png`) })
  console.log(`shot ${name}: rest=${rest} hover=${s.bg} fg=${s.fg} contrast=${cr}`)
}
await shot(
  'ac38-applytheme-violet-no-recipe',
  false,
  `A.applyTheme(A.themePresets.violet, document.querySelector('.section'))`
)
await shot(
  'ac41-body-2563eb-dark-default-page',
  false,
  `A.applyDarkTheme(A.createTheme({ name: 'b', primary: '#2563eb' }), document.body)`
)
await shot(
  'ac41-body-violet-dark-lightening-page',
  true,
  `A.applyDarkTheme(A.createTheme({ name: 'b', primary: '#2563eb' })); A.applyDarkTheme(A.themePresets.violet, document.body)`
)
await shot(
  'ac41-root-violet-dark-lightening-page',
  true,
  `A.applyDarkTheme(A.createTheme({ name: 'b', primary: '#2563eb' })); A.applyDarkTheme(A.themePresets.violet, document.getElementById('root'))`
)
cand.server.close()
await browser.close()
process.exit(bad ? 1 : 0)
