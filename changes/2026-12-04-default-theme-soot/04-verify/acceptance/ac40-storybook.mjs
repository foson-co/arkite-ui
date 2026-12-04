#!/usr/bin/env node
/**
 * AC-40 (verifier, round 01): the built Storybook lists five theme presets in
 * the toolbar, starts on `default`, and switching to `violet` puts
 * `--primary: 250 100% 65%` on :root of the preview iframe.
 *
 * Also records the evidence-harness defect found in round 01: the bar chart
 * on page 13 renders bars of zero height (pass --bars <png>… to count the
 * painted pixels of the bar area of a screenshot).
 *
 * Usage (repo root, after `pnpm build-storybook`):
 *   node changes/2026-12-04-default-theme-soot/04-verify/acceptance/ac40-storybook.mjs
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')
const rootDir = path.join(repo, 'storybook-static')
if (!fs.existsSync(path.join(rootDir, 'index.html'))) {
  console.error('storybook-static/ not found — run `pnpm build-storybook` first')
  process.exit(2)
}
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x')
  let file = path.join(rootDir, decodeURIComponent(url.pathname))
  if (!file.startsWith(rootDir)) return res.writeHead(403).end()
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  if (!fs.existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch()
const failures = []
const ok = (cond, msg) => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${msg}`)
  if (!cond) failures.push(msg)
}
try {
  const index = JSON.parse(fs.readFileSync(path.join(rootDir, 'index.json'), 'utf8'))
  const story = Object.values(index.entries).find(
    (e) => e.type === 'story' && /button/i.test(e.title)
  )
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(`${base}/?path=/story/${story.id}`)
  const frame = page.frameLocator('#storybook-preview-iframe')
  await frame.locator('#storybook-root *').first().waitFor()
  const primary = () =>
    frame
      .locator('html')
      .evaluate((el) => getComputedStyle(el).getPropertyValue('--primary').trim())
  ok((await primary()) === '24 10% 13%', `initial --primary is ${await primary()} (default preset)`)

  if (process.argv.includes('--dump')) {
    console.log(
      await page.evaluate(() =>
        [...document.querySelectorAll('button,[role=button],select')]
          .map((e) =>
            [e.getAttribute('title'), e.getAttribute('aria-label'), e.innerText.slice(0, 30)].join(
              '|'
            )
          )
          .filter((t) => t !== '||')
          .join('\n')
      )
    )
  }
  // The toolbar control shows the current preset's title (dynamicTitle).
  const control = page.locator('[aria-label^="Theme preset (design tokens)"]').first()
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT })
  const label = await control.getAttribute('aria-label')
  ok(/Default$/.test(label ?? ''), `toolbar control reads "${label}" on load`)
  const box = await control.boundingBox()
  const rootTop = await page.evaluate(
    () => document.getElementById('root')?.getBoundingClientRect().top
  )
  console.log(
    `NOTE toolbar control box: ${JSON.stringify(box)}; #root top: ${rootTop}; site header height 56`
  )
  // The site header (.storybook/manager-head.html, untouched by this change)
  // can overlap the toolbar row; open the menu from the keyboard instead.
  await control.focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT })
  if (process.argv.includes('--dump'))
    console.log(
      'HTML',
      await page.evaluate(
        () => document.body.innerHTML.match(/.{200}Violet.{200}/s)?.[0] ?? 'no Violet in DOM'
      )
    )
  if (process.argv.includes('--dump')) {
    console.log(
      await page.evaluate(() =>
        [...document.querySelectorAll('*')]
          .filter((e) => e.children.length === 0 && /^(Violet|Forest)$/.test(e.textContent.trim()))
          .map((e) => {
            const chain = []
            for (let n = e; n && chain.length < 5; n = n.parentElement)
              chain.push(`${n.tagName}[role=${n.getAttribute('role')}]`)
            return chain.join(' < ')
          })
          .join('\n')
      )
    )
  }
  const options = await page
    .locator('[role="option"], [role="menuitemradio"], [role="menuitem"], [role="listbox"] button')
    .allInnerTexts()
  const names = options.map((t) => t.trim().split('\n')[0].toLowerCase()).filter(Boolean)
  for (const p of ['default', 'violet', 'neutral', 'ocean', 'forest']) {
    ok(
      names.some((n) => n === p),
      `toolbar offers "${p}"`
    )
  }
  ok(
    new Set(names.filter((n) => ['default', 'violet', 'neutral', 'ocean', 'forest'].includes(n)))
      .size === 5 && names.length === 5,
    `exactly five options: ${names.join(', ')}`
  )
  await page
    .getByText(/^violet$/i)
    .first()
    .click()
  await page.waitForFunction(() => new URL(location.href).searchParams.get('globals') !== null)
  await page.waitForTimeout(500)
  ok((await primary()) === '250 100% 65%', `after choosing Violet --primary is ${await primary()}`)
  const radius = await frame
    .locator('html')
    .evaluate((el) => getComputedStyle(el).getPropertyValue('--radius').trim())
  ok(radius === '0.5rem', `after choosing Violet --radius is ${radius}`)
  ok(
    /theme:violet/.test(page.url()),
    `URL globals: ${new URL(page.url()).searchParams.get('globals')}`
  )

  // Evidence-harness check: painted pixels inside the bar chart card.
  const i = process.argv.indexOf('--bars')
  for (const png of i > 0 ? process.argv.slice(i + 1) : []) {
    const data = fs.readFileSync(png).toString('base64')
    const p2 = await browser.newPage()
    const counts = await p2.evaluate(async (b64) => {
      const img = new Image()
      img.src = `data:image/png;base64,${b64}`
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const area = (x, y, w, h) => {
        const d = ctx.getImageData(x, y, w, h).data
        const seen = new Map()
        for (let k = 0; k < d.length; k += 4) {
          const key = `${d[k]},${d[k + 1]},${d[k + 2]}`
          seen.set(key, (seen.get(key) ?? 0) + 1)
        }
        return [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
      }
      // Inside the first card, above the "chart-N" labels / the line chart card.
      return { bars: area(290, 80, 860, 190), lines: area(290, 395, 860, 130) }
    }, data)
    console.log(
      `${path.relative(repo, png)}\n  bar area colours: ${JSON.stringify(counts.bars)}\n  line area colours: ${JSON.stringify(counts.lines)}`
    )
    await p2.close()
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(failures.length ? 1 : 0)
