// hover-signals round-02: AC-34 screenshots for gate B (Chromium).
//   node r02-shots.mjs --storybook <storybook-static dir> --work <builds dir> --out <evidence dir>
// 1. The four "Foundation/Hover Signals" stories opened with Storybook's
//    DEFAULT globals (no `globals=` in the URL), with the <html> state logged
//    before each shot, so DefaultDark is shown as a user opening it sees it.
// 2. AC-35: a .dark inside a .dark under themeFileToCSS(#2563eb) on a light
//    page, real-pointer hover on the inner Button, v0.24.0 vs the verified build.
import fs from 'node:fs'
import path from 'node:path'
import { NO_TRANSITIONS, launch, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => args[args.indexOf(k) + 1]
const out = path.resolve(opt('--out'))
fs.mkdirSync(out, { recursive: true })
const builds = JSON.parse(fs.readFileSync(path.join(opt('--work'), 'builds.json'), 'utf8'))
const browser = await launch('chromium')
const page = await browser.newPage({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 2 })

const sb = await serve(path.resolve(opt('--storybook')))
for (const id of ['default-light', 'default-dark', 'violet', 'brand-dark']) {
  await page.goto(
    `http://127.0.0.1:${sb.port}/iframe.html?id=foundation-hover-signals--${id}&viewMode=story`
  )
  await page.waitForSelector('#storybook-root *', { timeout: 30000 })
  await page.waitForTimeout(800)
  const state = await page.evaluate(() => {
    const root = document.querySelector('#storybook-root > div')
    return {
      htmlClass: document.documentElement.className,
      inlinePrimary: document.documentElement.style.getPropertyValue('--primary'),
      computedPrimary: getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim(),
      frameBg: getComputedStyle(root).backgroundColor,
      frameColor: getComputedStyle(root).color,
    }
  })
  console.log('story', id, JSON.stringify(state))
  await page.screenshot({ path: path.join(out, `r02-hover-signals-${id}.png`), fullPage: true })
}
sb.server.close()

const servers = {}
for (const [tag, label] of [
  ['base', 'before-v0.24.0'],
  ['cand', 'after-2a75735'],
]) {
  servers[tag] ??= await serve(builds[tag]['app-none'])
  await page.mouse.move(1, 790)
  await page.goto(`http://127.0.0.1:${servers[tag].port}/index.html?page=hover`, {
    waitUntil: 'commit',
  })
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
    await page.waitForTimeout(100)
  await page.evaluate((nt) => {
    const A = window.acc.ark
    window.acc.addStyle(nt)
    window.acc.addStyle(A.themeFileToCSS({ primary: '#2563eb' }))
    window.acc.render({})
  }, NO_TRANSITIONS + ' body{background:var(--color-background)}')
  await page.hover('[data-m="btnDk2"]')
  const bg = await page.evaluate(
    () => getComputedStyle(document.querySelector('[data-m="btnDk2"]')).backgroundColor
  )
  console.log('ac35', label, bg)
  await page
    .locator('[data-m="dk0"]')
    .screenshot({ path: path.join(out, `r02-ac35-nested-dark-2563eb-${label}-hover.png`) })
}
// 3. FIX-3 (round-02): the documented subtree re-resolve recipe with a preset
//    (applyTheme(violetTheme, E) on the default page): the Button inside E
//    under the real pointer.
{
  await page.mouse.move(1, 790)
  await page.goto(`http://127.0.0.1:${servers.cand.port}/index.html?page=hover`, {
    waitUntil: 'commit',
  })
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
    await page.waitForTimeout(100)
  await page.evaluate((nt) => {
    const A = window.acc.ark
    window.acc.addStyle(nt)
    window.acc.addStyle(
      '.section { --color-primary: hsl(var(--primary)); --color-primary-foreground: hsl(var(--primary-foreground)); --color-primary-hover-mix: hsl(var(--primary-hover-mix)); }'
    )
    window.acc.render({})
    A.applyTheme(A.themePresets.violet, document.querySelector('.section'))
  }, NO_TRANSITIONS + ' body{background:var(--color-background)}')
  const btn = page.locator('[data-m="btn"]')
  await btn.locator('..').screenshot({ path: path.join(out, 'r02-fix3-recipe-violet-rest.png') })
  await page.hover('[data-m="btn"]')
  const bg = await page.evaluate(
    () => getComputedStyle(document.querySelector('[data-m="btn"]')).backgroundColor
  )
  console.log('fix3 hover background-color', bg)
  await btn.locator('..').screenshot({ path: path.join(out, 'r02-fix3-recipe-violet-hover.png') })
}
await browser.close()
for (const s of Object.values(servers)) s.server.close()
