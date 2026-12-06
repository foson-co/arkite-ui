#!/usr/bin/env node
// Round 02: does `globals=mode:dark` put `dark` on the preview <html> of a docs
// page and of a canvas page? Run against the shipped build and the pre-fix
// mutant to show the docs behaviour is the same before and after the change.
//   node r02-docs-mode.mjs <storybook-static dir>
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(resolve(process.cwd(), 'package.json'))
const { chromium } = require('playwright')
const root = resolve(process.argv[2])
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
}
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (p.endsWith('/')) p += 'index.html'
  const file = join(root, p)
  try {
    if (!(await stat(file)).isFile()) throw new Error()
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(await readFile(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const origin = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch()
for (const path of ['/docs/getting-started--docs', '/story/primitives-button--primary']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort()))
  await page.goto(`${origin}/?path=${path}&globals=mode:dark`)
  await page.waitForTimeout(4000)
  const dark = await page
    .frameLocator('#storybook-preview-iframe')
    .locator('html')
    .evaluate((el) => el.classList.contains('dark'))
  console.log(JSON.stringify({ build: process.argv[2], path, previewHtmlDark: dark }))
  await page.close()
}
await browser.close()
server.close()
