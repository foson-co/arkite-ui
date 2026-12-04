/**
 * One-off evidence for this change: serves the static Storybook build and
 * measures, in Chromium, where the site header ends and where the manager UI
 * starts.
 *
 *   pnpm build-storybook
 *   node changes/2026-12-04-storybook-toolbar-offset/verify-header-offset.mjs
 *
 * Prints one JSON line per case and exits 1 if any check fails. Not wired
 * into CI: no pipeline other than the Pages deploy builds Storybook.
 */
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import { chromium } from 'playwright'

const ROOT = resolve(process.argv[2] ?? 'storybook-static')
if (!existsSync(join(ROOT, 'index.html'))) {
  console.error(`No Storybook build at ${ROOT} — run pnpm build-storybook first`)
  process.exit(1)
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
  let file = join(ROOT, path)
  if (!file.startsWith(ROOT)) return res.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(res)
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const origin = `http://127.0.0.1:${server.address().port}`

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'narrow', width: 400, height: 800 },
]
const pages = [
  { name: 'canvas', path: '/story/primitives-button--primary' },
  { name: 'docs', path: '/docs/getting-started--docs' },
]
const modes = ['light', 'dark']

const browser = await chromium.launch()
const failures = []

for (const viewport of viewports) {
  for (const target of pages) {
    for (const mode of modes) {
      const label = `${viewport.name} ${target.name} ${mode}`
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
      })
      const page = await context.newPage()
      // Third-party fonts and analytics are irrelevant to layout position.
      await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort())
      await page.goto(`${origin}/?path=${target.path}&globals=mode:${mode}`)
      await page.waitForSelector('#arkite-site-header')
      await page.waitForSelector('#storybook-preview-iframe')
      await page
        .frameLocator('#storybook-preview-iframe')
        .locator('body')
        .waitFor({ state: 'attached' })
      await page.waitForTimeout(1500)

      const result = await page.evaluate(() => {
        const rect = (el) => {
          if (!el) return null
          const r = el.getBoundingClientRect()
          return {
            top: Math.round(r.top * 100) / 100,
            bottom: Math.round(r.bottom * 100) / 100,
            left: Math.round(r.left * 100) / 100,
            right: Math.round(r.right * 100) / 100,
          }
        }
        const visible = (el) => {
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'
        }
        /** Is the centre of the element what a click there would land on? */
        const clickable = (el) => {
          const r = el.getBoundingClientRect()
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          return hit === el || el.contains(hit)
        }
        const describe = (el) => (el ? { rect: rect(el), clickable: clickable(el) } : null)

        const header = document.querySelector('#arkite-site-header')
        const root = document.querySelector('#root')
        const toolbar = Array.from(
          document.querySelectorAll('#root [role="toolbar"] button')
        ).filter(visible)
        const labelled = (prefix) =>
          toolbar.find((b) => (b.getAttribute('aria-label') ?? '').startsWith(prefix))
        const scroller = document.scrollingElement
        // Whatever the manager paints along the bottom edge (addon panel on
        // desktop, the navigation bar in the mobile layout).
        const atBottom = document.elementFromPoint(window.innerWidth / 2, window.innerHeight - 4)

        return {
          header: rect(header),
          root: { ...rect(root), position: getComputedStyle(root).position },
          layout: rect(root.firstElementChild),
          toolbarButtons: toolbar.length,
          toolbarTop: toolbar.length
            ? Math.min(...toolbar.map((b) => b.getBoundingClientRect().top))
            : null,
          // Narrow toolbars scroll sideways, so a button can be off-screen
          // without being covered: only count the ones the header is on top of.
          toolbarUnderHeader: toolbar
            .filter((b) => {
              const r = b.getBoundingClientRect()
              const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
              return r.top < header.getBoundingClientRect().bottom || header.contains(hit)
            })
            .map((b) => b.getAttribute('aria-label')),
          theme: describe(labelled('Theme preset')),
          colorMode: describe(labelled('Color mode')),
          sidebar: rect(document.querySelector('.sidebar-container')),
          preview: rect(document.querySelector('#storybook-preview-iframe')),
          bottomEdgeInsideRoot: root.contains(atBottom),
          // The layout's regions (sidebar, preview, panel, mobile navigation).
          regionsBottom: Math.max(
            ...Array.from(root.firstElementChild.children)
              .filter(visible)
              .map((c) => c.getBoundingClientRect().bottom)
          ),
          viewport: { width: window.innerWidth, height: window.innerHeight },
          document: { scrollWidth: scroller.scrollWidth, scrollHeight: scroller.scrollHeight },
        }
      })

      const check = (ok, message) => {
        if (!ok) failures.push(`${label}: ${message}`)
      }
      const { header, root, layout, theme, sidebar, preview, viewport: vp, document: doc } = result
      check(header.top === 0 && header.bottom === 56, `header at ${header.top}–${header.bottom}`)
      // Nothing of the manager is under the header…
      check(root.top === header.bottom, `#root starts at ${root.top}`)
      check(layout.top === header.bottom, `manager layout starts at ${layout.top}`)
      check(result.toolbarButtons > 0, 'no toolbar buttons found')
      check(result.toolbarTop >= header.bottom, `toolbar starts at ${result.toolbarTop}`)
      check(
        result.toolbarUnderHeader.length === 0,
        `toolbar buttons under the header: ${result.toolbarUnderHeader.join(', ')}`
      )
      check(theme !== null, 'Theme preset button not found')
      check(theme?.rect.top >= header.bottom, `Theme button top ${theme?.rect.top}`)
      check(theme?.clickable === true, 'Theme button is not what a click would hit')
      check(preview.top >= header.bottom, `preview starts at ${preview.top}`)
      if (viewport.name === 'desktop') {
        check(sidebar !== null, 'sidebar not found')
        check(sidebar?.top >= header.bottom, `sidebar starts at ${sidebar?.top}`)
        check(sidebar?.bottom <= vp.height, `sidebar ends at ${sidebar?.bottom}`)
      }
      // …nothing is cut off at the bottom…
      check(root.bottom === vp.height, `#root ends at ${root.bottom}, viewport is ${vp.height}`)
      check(layout.bottom === vp.height, `manager layout ends at ${layout.bottom}`)
      check(preview.bottom <= vp.height, `preview ends at ${preview.bottom}`)
      check(result.bottomEdgeInsideRoot, 'bottom edge of the viewport is not the manager')
      check(result.regionsBottom === vp.height, `layout regions end at ${result.regionsBottom}`)
      // …and the page itself does not scroll.
      check(doc.scrollHeight <= vp.height, `page scrolls vertically (${doc.scrollHeight})`)
      check(doc.scrollWidth <= vp.width, `page scrolls horizontally (${doc.scrollWidth})`)

      // The requested colour mode is the one the toolbar reports.
      const modeLabel = await page
        .locator('#root [role="toolbar"] button[aria-label^="Color mode"]')
        .getAttribute('aria-label')
      check(modeLabel?.toLowerCase().endsWith(mode), `colour mode button says "${modeLabel}"`)

      // A real click: Playwright refuses to click an element another one covers.
      const themeButton = page.locator('#root [role="toolbar"] button[aria-label^="Theme preset"]')
      try {
        await themeButton.click({ timeout: 5000 })
        const option = page.getByText('Violet', { exact: true }).last()
        await option.waitFor({ timeout: 5000 })
        const optionTop = (await option.boundingBox()).y
        check(optionTop >= header.bottom, `theme menu option at ${optionTop}`)
        await option.click({ timeout: 5000 })
        await page
          .locator(
            '#root [role="toolbar"] button[aria-label="Theme preset (design tokens) Violet"]'
          )
          .waitFor({ timeout: 5000 })
        result.themeSwitchedByClick = true
      } catch (error) {
        result.themeSwitchedByClick = false
        check(false, `could not switch theme by clicking: ${String(error).split('\n')[0]}`)
      }

      if (process.env.SCREENSHOT_DIR) {
        await page.screenshot({
          path: join(process.env.SCREENSHOT_DIR, `${label.replaceAll(' ', '-')}.png`),
        })
      }
      console.log(JSON.stringify({ case: label, ...result }))
      await context.close()
    }
  }
}

await browser.close()
server.close()

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed:`)
  for (const failure of failures) console.error(`  ✗ ${failure}`)
  process.exit(1)
}
console.log('\nAll checks passed.')
