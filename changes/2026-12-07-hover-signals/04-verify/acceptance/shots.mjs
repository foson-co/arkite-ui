// AC-34 screenshots for gate B (Chromium).
//   node shots.mjs --storybook <storybook-static dir> --work <builds dir> --out <evidence dir>
// 1. Foundation/Hover Signals stories of the verified commit (4 stories).
// 2. variant="gradient" before (c77bf1b = v0.24.0) and after, at rest and
//    under the real pointer, default light and dark (verifier harness page).
// 3. FIX-1: a nested .dark under themeFileToCSS(#2563eb) light — hover before/after.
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

// 1. Storybook
const sb = await serve(path.resolve(opt('--storybook')))
// FIX-2: the DefaultDark story renders light unless the toolbar mode is dark
// (the global decorator's inline applyTheme(default light) beats .dark), so it
// is also captured with globals=mode:dark.
for (const [id, globals] of [
  ['default-light'],
  ['default-dark'],
  ['default-dark', 'mode:dark'],
  ['violet'],
  ['brand-dark'],
]) {
  await page.goto(
    `http://127.0.0.1:${sb.port}/iframe.html?id=foundation-hover-signals--${id}&viewMode=story${globals ? '&globals=' + globals : ''}`
  )
  await page.waitForSelector('#storybook-root *', { timeout: 30000 })
  await page.waitForTimeout(500)
  await page.screenshot({
    path: path.join(out, `hover-signals-${id}${globals ? '-globals-dark' : ''}.png`),
    fullPage: true,
  })
  console.log('story', id)
}
sb.server.close()

// 2 + 3. harness
const servers = {}
const urlOf = async (tag, pageId) => {
  servers[tag] ??= await serve(builds[tag]['app-none'])
  return `http://127.0.0.1:${servers[tag].port}/index.html?page=${pageId}`
}
async function harness(tag, pageId, setup) {
  await page.mouse.move(1, 790)
  await page.goto(await urlOf(tag, pageId), { waitUntil: 'commit' })
  for (let i = 0; i < 100 && !(await page.evaluate(() => !!window.__ready)); i++)
    await page.waitForTimeout(100)
  await page.evaluate(
    ({ setup, nt }) => {
      const A = window.acc.ark
      window.acc.addStyle(nt)
      // eslint-disable-next-line no-new-func
      new Function('A', 'acc', setup)(A, window.acc)
      window.acc.render({})
    },
    { setup, nt: NO_TRANSITIONS + ' body{background:var(--color-background)}' }
  )
}
for (const mode of ['light', 'dark'])
  for (const [tag, label] of [
    ['base', 'before-v0.24.0'],
    ['cand', 'after'],
  ]) {
    await harness(
      tag,
      'visual',
      mode === 'dark' ? "document.documentElement.classList.add('dark')" : ''
    )
    const row = page.locator('[data-m="vis|primary"]').locator('..')
    await row.screenshot({ path: path.join(out, `gradient-${label}-${mode}.png`) })
    await page.hover('[data-m="vis|gradient"]')
    await row.screenshot({ path: path.join(out, `gradient-${label}-${mode}-hover-gradient.png`) })
    console.log('gradient', label, mode)
  }
for (const [tag, label] of [
  ['base', 'before-v0.24.0'],
  ['cand', 'after'],
]) {
  await harness(tag, 'hover', "acc.addStyle(A.themeFileToCSS({ primary: '#2563eb' }))")
  await page.hover('[data-m="btnDark"]')
  await page
    .locator('.dark')
    .first()
    .screenshot({ path: path.join(out, `fix1-nested-dark-2563eb-${label}-hover.png`) })
  console.log('fix1', label)
}
await browser.close()
for (const s of Object.values(servers)) s.server.close()
