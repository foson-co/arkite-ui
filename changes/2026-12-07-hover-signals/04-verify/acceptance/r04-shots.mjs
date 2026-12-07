// hover-signals round-04 (copied from r03-shots.mjs): AC-34 screenshots
// (Chromium, default globals) at f48db27; AC-38 / AC-39 shots without any
// recipe (rev 5: applyTheme(T, E) writes the literals), round-03's two FIX-4
// traps re-shot, and FIX-5 (applyTheme on <body>).
//   node r04-shots.mjs --storybook <storybook-static dir> --work <builds dir> --out <evidence dir>
// 1. The four "Foundation/Hover Signals" stories with Storybook's DEFAULT
//    globals; <html> state logged; the #20 row's "Save" measured at rest, under
//    the real pointer, and the painted "Save (hover)" (text on fill, >= 4.5).
// 2. AC-38: the rev 4 recipe + applyTheme(violet, E) on the default page,
//    rest and hover (round-02's FIX-3 shot showed the fill vanish).
// 3. Round-03 trap: the same recipe written inline on E (style attribute) on a
//    createTheme('#2563eb') dark page with applyDarkTheme(violet, E).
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
  await page.screenshot({ path: path.join(out, `r04-hover-signals-${id}.png`), fullPage: true })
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
  await btn.locator('..').screenshot({ path: path.join(out, `r04-${name}-rest.png`) })
  await page.hover('[data-m="btn"]')
  const s = await btn.evaluate((b) => ({
    bg: getComputedStyle(b).backgroundColor,
    fg: getComputedStyle(b).color,
  }))
  const cr = +contrast(await rgb(s.fg), await rgb(s.bg)).toFixed(2)
  await btn.locator('..').screenshot({ path: path.join(out, `r04-${name}-hover.png`) })
  console.log(`shot ${name}: rest=${rest} hover=${s.bg} fg=${s.fg} contrast=${cr}`)
}
await shot(
  'ac38-applytheme-violet-no-recipe',
  false,
  `A.applyTheme(A.themePresets.violet, document.querySelector('.section'))`
)
await shot(
  'fix4-trap-inline-recipe-violet-dark',
  true,
  `A.applyDarkTheme(A.createTheme({ name: 'b', primary: '#2563eb' })); const e = document.querySelector('.section'); e.style.cssText += RECIPE; A.applyDarkTheme(A.themePresets.violet, e)`
)
await shot(
  'fix4-trap-theme-file-after-recipe-violet-dark',
  true,
  `acc.addStyle('.section { ' + RECIPE + ' }'); acc.addStyle(A.themeToCSS(A.createTheme({ name: 'b', primary: '#2563eb' }))); const e = document.querySelector('.section'); e.classList.add('dark'); A.applyDarkTheme(A.themePresets.violet, e)`
)
await shot(
  'fix5-body-violet-dark-lightening-page',
  true,
  `A.applyDarkTheme(A.createTheme({ name: 'b', primary: '#2563eb' })); A.applyDarkTheme(A.themePresets.violet, document.body)`
)
await shot(
  'fix5-body-2563eb-dark-default-page',
  false,
  `A.applyDarkTheme(A.createTheme({ name: 'b', primary: '#2563eb' }), document.body)`
)
cand.server.close()
await browser.close()
process.exit(bad ? 1 : 0)
