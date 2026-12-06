#!/usr/bin/env node
// Round 02 independent acceptance script (verifier, not the implementer).
// Measures AC-01..AC-05 of 02-plan.md on a `pnpm build-storybook` output with
// Playwright Chromium. Does not reuse verify-header-offset.mjs.
//
//   node r02-manager-offset.mjs <storybook-static dir> [--extra]
//
// Serves the directory on 127.0.0.1 only, aborts every other request (fonts,
// analytics), prints one JSON line per scenario and exits 1 if any check fails.
// --extra adds adversarial layouts outside the AC matrix (fullscreen, settings
// page, panel on the right, window resized after load).
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(resolve(process.cwd(), 'package.json'))
const { chromium } = require('playwright')

const root = resolve(process.argv[2] ?? 'storybook-static')
const extra = process.argv.includes('--extra')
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

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, narrow: { width: 400, height: 800 } }
const PAGES = { canvas: '/story/primitives-button--primary', docs: '/docs/getting-started--docs' }
const scenarios = []
for (const [vp, size] of Object.entries(VIEWPORTS))
  for (const [kind, path] of Object.entries(PAGES))
    for (const mode of ['light', 'dark'])
      scenarios.push({
        name: `${vp} ${kind} ${mode}`,
        size,
        query: `?path=${path}&globals=mode:${mode}`,
        ac: true,
      })
if (extra) {
  const d = VIEWPORTS.desktop
  scenarios.push(
    { name: 'extra fullscreen', size: d, query: `?path=${PAGES.canvas}&full=1` },
    { name: 'extra panel-right', size: d, query: `?path=${PAGES.canvas}&panel=right` },
    { name: 'extra settings page', size: d, query: '?path=/settings/about', noToolbar: true },
    {
      name: 'extra resized 1440x900->1024x640',
      size: d,
      resize: { width: 1024, height: 640 },
      query: `?path=${PAGES.canvas}`,
    },
    {
      name: 'extra narrow resized 400x800->400x600',
      size: VIEWPORTS.narrow,
      resize: { width: 400, height: 600 },
      query: `?path=${PAGES.docs}`,
    }
  )
}

const browser = await chromium.launch()
let failures = 0
for (const s of scenarios) {
  const page = await browser.newPage({ viewport: s.size })
  await page.route('**/*', (route) =>
    route.request().url().startsWith(origin) ? route.continue() : route.abort()
  )
  await page.goto(origin + '/' + s.query)
  await page.waitForSelector('#arkite-site-header')
  if (!s.noToolbar)
    await page
      .waitForSelector('button[aria-label^="Theme preset"]', { state: 'visible', timeout: 20000 })
      .catch(() => {})
  else await page.waitForTimeout(1500)
  await page.waitForTimeout(500)
  if (s.resize) {
    await page.setViewportSize(s.resize)
    await page.waitForTimeout(500)
  }

  const m = await page.evaluate(() => {
    const r = (el) =>
      el
        ? (({ top, bottom, left, right }) => ({ top, bottom, left, right }))(
            el.getBoundingClientRect()
          )
        : null
    const header = document.getElementById('arkite-site-header')
    const rootEl = document.getElementById('root')
    const layout = rootEl?.firstElementChild
    const theme = document.querySelector('button[aria-label^="Theme preset"]')
    const toolbar =
      theme?.closest('[role="toolbar"]') ?? theme?.parentElement?.parentElement ?? null
    const buttons = toolbar
      ? [...toolbar.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 0)
      : []
    const hitsHeader = (b) => {
      const { left, top, width, height } = b.getBoundingClientRect()
      const hit = document.elementFromPoint(left + width / 2, top + height / 2)
      return !!hit && header.contains(hit)
    }
    const sidebar = document.querySelector('.sidebar-container')
    const preview =
      document.getElementById('storybook-preview-wrapper') ??
      document.getElementById('storybook-preview-iframe')
    // every direct region of the layout
    const regions = layout
      ? [...layout.children]
          .map((c) => ({ tag: c.tagName, cls: String(c.className).slice(0, 40), ...r(c) }))
          .filter((x) => x.bottom > x.top)
      : []
    const se = document.scrollingElement
    return {
      vw: innerWidth,
      vh: innerHeight,
      header: r(header),
      headerPos: header && getComputedStyle(header).position,
      root: r(rootEl),
      rootPos: rootEl && getComputedStyle(rootEl).position,
      layout: r(layout),
      themeLabel: theme?.getAttribute('aria-label') ?? null,
      buttons: buttons.map((b) => ({
        label: b.getAttribute('aria-label') ?? b.textContent.trim(),
        top: b.getBoundingClientRect().top,
        hitsHeader: hitsHeader(b),
      })),
      sidebar: r(sidebar),
      preview: r(preview),
      regions,
      scroll: { w: se.scrollWidth, h: se.scrollHeight },
    }
  })

  const fail = []
  const hb = m.header?.bottom ?? NaN
  const near = (a, b) => Math.abs(a - b) <= 0.5
  // AC-05: header still at 0..56
  if (!(m.header && near(m.header.top, 0) && near(m.header.bottom, 56) && m.headerPos === 'fixed'))
    fail.push(`AC-05 header ${JSON.stringify(m.header)} ${m.headerPos}`)
  if (!s.noToolbar) {
    // AC-01
    if (m.buttons.length === 0) fail.push('AC-01 no toolbar buttons found')
    for (const b of m.buttons) {
      if (b.top < hb - 0.5)
        fail.push(`AC-01 button "${b.label}" top ${b.top} < header bottom ${hb}`)
      if (b.hitsHeader) fail.push(`AC-01 button "${b.label}" centre hits the header`)
    }
  }
  // AC-03
  for (const [k, v] of [
    ['#root', m.root],
    ['layout', m.layout],
    ['sidebar', m.sidebar],
    ['preview', m.preview],
  ]) {
    if (k === 'sidebar' && (s.size.width < 600 || s.query.includes('full=1'))) continue // mobile layout / fullscreen has no sidebar
    if (k === 'preview' && s.noToolbar) continue
    if (!v) fail.push(`AC-03 ${k} not found`)
    else if (v.top < hb - 0.5 && v.bottom > v.top) fail.push(`AC-03 ${k} top ${v.top} < ${hb}`)
  }
  for (const g of m.regions)
    if (g.top < hb - 0.5) fail.push(`AC-03 region ${g.tag}.${g.cls} top ${g.top}`)
  // AC-04
  if (!m.root || !near(m.root.bottom, m.vh))
    fail.push(`AC-04 #root bottom ${m.root?.bottom} != ${m.vh}`)
  if (!m.layout || !near(m.layout.bottom, m.vh))
    fail.push(`AC-04 layout bottom ${m.layout?.bottom} != ${m.vh}`)
  for (const g of m.regions)
    if (g.bottom > m.vh + 0.5)
      fail.push(`AC-04 region ${g.tag}.${g.cls} bottom ${g.bottom} > ${m.vh}`)
  if (m.scroll.w > m.vw || m.scroll.h > m.vh)
    fail.push(`AC-04 document scroll ${m.scroll.w}x${m.scroll.h} > ${m.vw}x${m.vh}`)

  // AC-02: real click (Playwright refuses if another element would receive it)
  let ac02 = {}
  if (s.ac && !s.noToolbar) {
    try {
      await page.locator('button[aria-label^="Theme preset"]').click({ timeout: 5000 })
      const option = page.getByText('Violet', { exact: true }).last()
      await option.waitFor({ state: 'visible', timeout: 5000 })
      const optTop = (await option.boundingBox()).y
      await option.click({ timeout: 5000 })
      await page.waitForTimeout(400)
      const label = await page
        .locator('button[aria-label^="Theme preset"]')
        .getAttribute('aria-label')
      const url = page.url()
      ac02 = {
        optTop,
        label,
        urlHasTheme: /globals=[^&]*theme:violet/.test(decodeURIComponent(url)),
      }
      if (optTop < hb) fail.push(`AC-02 option top ${optTop} under header`)
      if (!/Violet/.test(label)) fail.push(`AC-02 label not updated: ${label}`)
      if (!ac02.urlHasTheme) fail.push(`AC-02 theme global not in URL: ${url}`)
    } catch (e) {
      fail.push(`AC-02 click failed: ${String(e.message).split('\n')[0]}`)
    }
    // AC-02 invariant: Color mode still switches (to the mode this scenario is not in)
    const target = s.name.endsWith('dark') ? 'Light' : 'Dark'
    try {
      await page.locator('button[aria-label^="Color mode"]').click({ timeout: 5000 })
      const opt = page.getByText(target, { exact: true }).last()
      await opt.waitFor({ state: 'visible', timeout: 5000 })
      const optTop = (await opt.boundingBox()).y
      await opt.click({ timeout: 5000 })
      await page.waitForTimeout(400)
      // the preview decorator toggles `dark` on the preview's <html>; the URL
      // omits a global that equals its initial value (light), so read the iframe
      const previewDark = await page
        .frameLocator('#storybook-preview-iframe')
        .locator('html')
        .evaluate((el) => el.classList.contains('dark'))
      ac02.mode = { target, optTop, previewDark }
      if (optTop < hb) fail.push(`AC-02 mode option top ${optTop} under header`)
      // docs pages never get `dark` on the preview <html>, before and after the
      // change (r02-docs-mode.mjs), so the mode effect is only asserted on canvas
      if (!s.query.includes('/docs/') && previewDark !== (target === 'Dark'))
        fail.push(`AC-02 preview dark=${previewDark} after choosing ${target}`)
    } catch (e) {
      fail.push(`AC-02 mode click failed: ${String(e.message).split('\n')[0]}`)
    }
  }

  failures += fail.length
  console.log(
    JSON.stringify({
      scenario: s.name,
      ok: fail.length === 0,
      fail,
      header: m.header,
      root: m.root,
      rootPos: m.rootPos,
      layout: m.layout,
      sidebar: m.sidebar,
      preview: m.preview,
      buttons: m.buttons.length,
      minButtonTop: Math.min(...m.buttons.map((b) => b.top)),
      scroll: m.scroll,
      viewport: `${m.vw}x${m.vh}`,
      ac02,
    })
  )
  await page.close()
}
await browser.close()
server.close()
console.log(JSON.stringify({ summary: true, scenarios: scenarios.length, failures }))
process.exit(failures ? 1 : 0)
