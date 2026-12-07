// Screenshots of the `Foundation/Control Borders` stories (contrast-focus #11,
// Q2): 0.24.0 vs 0.25.0 `input` side by side, five presets × light/dark.
//
// Usage (from the repository root):
//   pnpm build-storybook -o <dir>
//   node changes/2026-12-07-contrast-focus/03-build-evidence/shoot-control-borders.mjs <dir>
//
// Chromium from the repository's Playwright, 1 image px per CSS px. Writes
// control-borders-<preset>-<mode>.png next to this script.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(resolve(here, '../../../package.json'))
const { chromium } = require('playwright')

const root = resolve(process.argv[2] ?? 'storybook-static')
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}
const server = createServer(async (req, res) => {
  const path = join(root, decodeURIComponent(req.url.split('?')[0]))
  try {
    const body = await readFile(path)
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404)
    res.end()
  }
}).listen(0)
const { port } = server.address()

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 800, height: 700 }, deviceScaleFactor: 1 })
for (const preset of ['default', 'violet', 'neutral', 'ocean', 'forest']) {
  for (const mode of ['light', 'dark']) {
    const id = `foundation-control-borders--${preset}-${mode}`
    await page.goto(`http://localhost:${port}/iframe.html?id=${id}&viewMode=story`)
    const frame = page.locator('#storybook-root > div').first()
    await frame.waitFor()
    await page.waitForTimeout(150)
    const file = join(here, `control-borders-${preset}-${mode}.png`)
    await frame.screenshot({ path: file })
    console.log(file)
  }
}
await browser.close()
server.close()
