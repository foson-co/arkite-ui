/**
 * Independent verification (verifier, round 01) of
 * changes/2026-12-04-storybook-toolbar-offset: the manager layouts the
 * implementer listed as not verified.
 *
 *   pnpm build-storybook
 *   node changes/2026-12-04-storybook-toolbar-offset/04-verify/acceptance/manager-layouts.mjs
 *
 * Every scenario runs the same audit: nothing the manager shows may sit under
 * the site header (y < 56) or below the viewport's bottom edge, and the page
 * must not scroll. Prints one JSON line per scenario; exits 1 on any finding.
 * SCREENSHOT_DIR=<dir> saves a screenshot per scenario.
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

const DESKTOP = { width: 1440, height: 900 }
const NARROW = { width: 400, height: 800 }
const STORY = '/story/primitives-button--primary'

const browser = await chromium.launch()
const findings = []
const lines = []

/**
 * Runs in the page. Reports every visible element outside the site header
 * whose painted box reaches under the header or past the bottom edge.
 * "Painted box" = bounding rect intersected with every clipping ancestor, so
 * rows scrolled out of a list are not findings.
 */
function auditInPage() {
  const header = document.querySelector('#arkite-site-header')
  const hb = header.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight

  const paintedRect = (el) => {
    let { left, top, right, bottom } = el.getBoundingClientRect()
    for (let node = el.parentElement; node; node = node.parentElement) {
      const s = getComputedStyle(node)
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
        const r = node.getBoundingClientRect()
        left = Math.max(left, r.left)
        top = Math.max(top, r.top)
        right = Math.min(right, r.right)
        bottom = Math.min(bottom, r.bottom)
      }
      if (s.position === 'fixed') break
    }
    return { left, top, right, bottom, width: right - left, height: bottom - top }
  }
  const shown = (el) => {
    const s = getComputedStyle(el)
    if (s.visibility !== 'visible' || s.display === 'none' || Number(s.opacity) === 0) return false
    // Screen-reader-only content is clipped to nothing on purpose.
    if (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)') return false
    for (let node = el.parentElement; node; node = node.parentElement) {
      const p = getComputedStyle(node)
      if (p.visibility === 'hidden' || Number(p.opacity) === 0) return false
    }
    // An empty box that paints nothing (click-outside underlays) is not content.
    const paintsNothing =
      el.children.length === 0 &&
      !el.textContent.trim() &&
      !['IMG', 'SVG', 'INPUT', 'IFRAME', 'CANVAS'].includes(el.tagName.toUpperCase()) &&
      /rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) &&
      s.backgroundImage === 'none' &&
      parseFloat(s.borderTopWidth) + parseFloat(s.borderLeftWidth) === 0
    return !paintsNothing
  }
  /** z-index of the layer an element is painted in: the highest on its way up to <body>. */
  const layerZ = (el) => {
    let z = 0
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      const value = parseInt(getComputedStyle(node).zIndex, 10)
      if (!Number.isNaN(value)) z = Math.max(z, value)
    }
    return z
  }
  const headerZ = parseInt(getComputedStyle(header).zIndex, 10)
  const name = (el) =>
    `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}` +
    (el.getAttribute('aria-label') ? `[aria-label="${el.getAttribute('aria-label')}"]` : '') +
    (el.getAttribute('role') ? `[role=${el.getAttribute('role')}]` : '') +
    (el.children.length === 0 && el.textContent.trim()
      ? ` "${el.textContent.trim().slice(0, 30)}"`
      : '')

  const underHeader = []
  const overHeader = []
  const belowViewport = []
  const all = Array.from(document.body.querySelectorAll('*')).filter(
    (el) => !header.contains(el) && !['SCRIPT', 'STYLE', 'TEXTAREA'].includes(el.tagName)
  )
  for (const el of all) {
    // Leaves and controls are what a person sees; containers repeat them.
    const leaf =
      el.children.length === 0 ||
      el.matches('button, a, input, select, [role="tab"], [role="dialog"], [role="tooltip"]')
    if (!leaf || !shown(el)) continue
    const r = paintedRect(el)
    if (r.width <= 0.5 || r.height <= 0.5) continue
    if (r.right <= 0 || r.left >= vw) continue
    if (r.top < hb.bottom - 0.5 && r.bottom > 0) {
      // Same band as the header: whichever layer has the higher z-index is on top.
      const z = layerZ(el)
      ;(z > headerZ ? overHeader : underHeader).push(
        `${name(el)} y=${r.top.toFixed(0)}..${r.bottom.toFixed(0)} z=${z}`
      )
    }
    if (r.bottom > vh + 0.5 && r.top < vh)
      belowViewport.push(`${name(el)} y=${r.top.toFixed(0)}..${r.bottom.toFixed(0)}`)
  }

  const root = document.querySelector('#root')
  const layout = root.firstElementChild
  const rr = root.getBoundingClientRect()
  const lr = layout.getBoundingClientRect()
  const scroller = document.scrollingElement
  const rect = (el) => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]
  }
  const visible = (el) => !!el && el.getBoundingClientRect().width > 0 && shown(el)
  const sidebar = document.querySelector('.sidebar-container')
  const toolbar = document.querySelector('#root [role="toolbar"]')
  const panel = document.querySelector('#storybook-panel-root')
  return {
    viewport: [vw, vh],
    header: rect(header),
    root: rect(root),
    rootChildren: root.children.length,
    layout: rect(layout),
    layoutScroll: [layout.scrollHeight, layout.clientHeight, layout.scrollTop],
    regions: Array.from(layout.children).map(rect),
    sidebar: visible(sidebar) ? rect(sidebar) : null,
    toolbar: visible(toolbar) ? rect(toolbar) : null,
    panel: visible(panel) ? rect(panel) : null,
    preview: rect(document.querySelector('#storybook-preview-iframe')),
    outsideRoot: Array.from(document.body.children)
      .filter((el) => el !== root && el !== header && !['SCRIPT', 'TEXTAREA'].includes(el.tagName))
      .map((el) => `${name(el)} ${rect(el)}`),
    page: [scroller.scrollWidth, scroller.scrollHeight, window.scrollX, window.scrollY],
    underHeader,
    overHeader,
    belowViewport,
    headerZ,
    checks: {
      'header at 0..56': hb.top === 0 && hb.bottom === 56,
      '#root starts at the header bottom': rr.top === hb.bottom,
      '#root ends at the viewport bottom': rr.bottom === vh,
      'layout fills #root': lr.top === rr.top && lr.bottom === rr.bottom,
      // 1px of slack: a hidden addon panel leaves a 1px rule just past the edge
      // (same before the fix).
      'layout content fits its clip (nothing cut off at the bottom)':
        layout.scrollHeight <= layout.clientHeight + 1 && layout.scrollTop === 0,
      'page does not scroll':
        scroller.scrollWidth <= vw && scroller.scrollHeight <= vh && window.scrollY === 0,
      'nothing under the header': underHeader.length === 0,
      'nothing below the viewport': belowViewport.length === 0,
    },
  }
}

async function open(viewport, query) {
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort())
  await page.goto(`${origin}/?${query}`)
  await page.waitForSelector('#arkite-site-header')
  await page.waitForSelector('#root > div')
  await page.waitForTimeout(1800)
  return { context, page }
}

async function audit(page, label, expectations = {}) {
  const result = await page.evaluate(auditInPage)
  for (const [check, ok] of Object.entries(result.checks)) {
    if (!ok) {
      const detail =
        check === 'nothing under the header'
          ? `: ${result.underHeader.slice(0, 6).join(' | ')}`
          : check === 'nothing below the viewport'
            ? `: ${result.belowViewport.slice(0, 6).join(' | ')}`
            : ''
      findings.push(`${label}: FAILED "${check}"${detail}`)
    }
  }
  for (const [what, ok] of Object.entries(expectations)) {
    const value = typeof ok === 'function' ? ok(result) : ok
    result.checks[what] = value
    if (!value) findings.push(`${label}: FAILED "${what}"`)
  }
  if (process.env.SCREENSHOT_DIR) {
    await page.screenshot({
      path: join(process.env.SCREENSHOT_DIR, `${label.replace(/[^a-z0-9]+/gi, '-')}.png`),
    })
  }
  const line = JSON.stringify({ scenario: label, ...result })
  lines.push(line)
  console.log(line)
  return result
}

const scenario = async (label, viewport, query, act, expectations) => {
  if (process.env.ONLY && !label.includes(process.env.ONLY)) return
  const { context, page } = await open(viewport, query)
  try {
    const extra = act ? await act(page) : undefined
    await audit(
      page,
      label,
      typeof expectations === 'function' ? expectations(extra) : expectations
    )
  } catch (error) {
    findings.push(`${label}: ERROR ${String(error).split('\n')[0]}`)
  } finally {
    await context.close()
  }
}

const base = `path=${STORY}`

// --- URL-driven layouts ----------------------------------------------------
await scenario('desktop default', DESKTOP, base, null, {
  'sidebar, toolbar and panel are shown': (r) => !!r.sidebar && !!r.toolbar && !!r.panel,
})
await scenario('desktop full=1 (fullscreen)', DESKTOP, `${base}&full=1`, null, {
  'sidebar and panel are hidden': (r) => !r.sidebar && !r.panel,
  'preview reaches the bottom edge': (r) => r.preview[3] === 900,
  'preview starts below the header': (r) => r.preview[1] >= 56,
})
await scenario('desktop nav=0 (sidebar hidden)', DESKTOP, `${base}&nav=0`, null, {
  'sidebar is hidden': (r) => !r.sidebar,
  'preview starts at the left edge': (r) => r.preview[0] === 0,
})
await scenario('desktop panel=0 (addon panel hidden)', DESKTOP, `${base}&panel=0`, null, {
  'panel is hidden': (r) => !r.panel,
  'preview reaches the bottom edge': (r) => r.preview[3] === 900,
})
await scenario('desktop panel=right', DESKTOP, `${base}&panel=right`, null, {
  'panel is on the right, full height under the header': (r) =>
    !!r.panel && r.panel[2] === 1440 && r.panel[1] === 56 && r.panel[3] === 900,
  'preview reaches the bottom edge': (r) => r.preview[3] === 900,
})
await scenario('desktop nav=0 panel=0', DESKTOP, `${base}&nav=0&panel=0`, null, {
  'preview is the whole area under the toolbar': (r) =>
    r.preview.join() === [0, 96, 1440, 900].join(),
})

// --- keyboard-driven layouts (same toggles a user reaches by shortcut) -------
await scenario(
  'desktop shortcuts: fullscreen on, then off',
  DESKTOP,
  base,
  async (page) => {
    await page.mouse.click(1000, 76)
    await page.keyboard.press('Alt+KeyF')
    await page.waitForTimeout(600)
    const during = await page.evaluate(auditInPage)
    await page.keyboard.press('Alt+KeyF')
    await page.waitForTimeout(600)
    return during
  },
  (during) => ({
    'Alt+F hid the sidebar and nothing was under the header meanwhile':
      !during.sidebar && during.underHeader.length === 0 && during.preview[1] >= 56,
    'Alt+F again brings the sidebar and the panel back': (r) => !!r.sidebar && !!r.panel,
  })
)

const press = (keys) => async (page) => {
  // Focus the manager without changing the story: an empty stretch of the toolbar.
  await page.mouse.click(1000, 76)
  for (const key of keys) {
    await page.keyboard.press(key)
    await page.waitForTimeout(600)
  }
}
await scenario('desktop shortcut Alt+T (toolbar hidden)', DESKTOP, base, press(['Alt+KeyT']), {
  'toolbar is hidden': (r) => !r.toolbar,
  'preview starts right under the header': (r) => r.preview[1] === 56,
})
await scenario('desktop shortcut Alt+S (sidebar hidden)', DESKTOP, base, press(['Alt+KeyS']), {
  'sidebar is hidden': (r) => !r.sidebar,
})
await scenario('desktop shortcut Alt+A (addon panel hidden)', DESKTOP, base, press(['Alt+KeyA']), {
  'panel is hidden': (r) => !r.panel,
  'preview reaches the bottom edge': (r) => r.preview[3] === 900,
})
await scenario(
  'desktop shortcut Alt+D (addon panel to the right)',
  DESKTOP,
  base,
  press(['Alt+KeyD']),
  {
    'panel is on the right, full height under the header': (r) =>
      !!r.panel && r.panel[2] === 1440 && r.panel[1] === 56 && r.panel[3] === 900,
  }
)
await scenario(
  'desktop shortcuts Alt+T Alt+S Alt+A (only the preview left)',
  DESKTOP,
  base,
  press(['Alt+KeyT', 'Alt+KeyS', 'Alt+KeyA']),
  {
    'preview is the whole area under the header': (r) =>
      r.preview.join() === [0, 56, 1440, 900].join(),
  }
)

// --- settings pages -----------------------------------------------------------
for (const tab of ['about', 'shortcuts', 'whats-new', 'guide']) {
  await scenario(
    `desktop settings/${tab}`,
    DESKTOP,
    `path=/settings/${tab}`,
    async (page) => {
      // Scroll the page's own scroller to its end: the last line must be reachable.
      return page.evaluate(() => {
        const scrollers = Array.from(document.querySelectorAll('#root *')).filter((el) => {
          const s = getComputedStyle(el)
          return /(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1
        })
        for (const el of scrollers) el.scrollTop = el.scrollHeight
        return scrollers.map((el) => {
          const r = el.getBoundingClientRect()
          return {
            top: r.top,
            bottom: r.bottom,
            reachedEnd: el.scrollTop + el.clientHeight >= el.scrollHeight - 1,
          }
        })
      })
    },
    (scrollers) => ({
      'every scroll area ends inside the viewport and scrolls to its end': scrollers.every(
        (s) => s.top >= 56 && s.bottom <= 900 && s.reachedEnd
      ),
    })
  )
}
for (const tab of ['shortcuts', 'about']) {
  await scenario(`narrow settings/${tab}`, NARROW, `path=/settings/${tab}`, null, {
    'the bottom navigation bar is inside the viewport': (r) =>
      r.regions.filter((g) => g[3] - g[1] > 1).every((g) => g[3] <= 800),
  })
}

// --- floating layers ------------------------------------------------------------
await scenario(
  'desktop search results',
  DESKTOP,
  base,
  async (page) => {
    const input = page.locator('#storybook-explorer-searchfield')
    await input.click({ timeout: 5000 })
    await input.fill('button')
    await page.waitForTimeout(800)
    return page.evaluate(() => {
      const list = document.querySelector('#storybook-explorer-menu')
      const items = Array.from(
        document.querySelectorAll('[role="option"], #storybook-explorer-menu li')
      )
      const rects = items.map((i) => i.getBoundingClientRect()).filter((r) => r.height > 0)
      const input = document
        .querySelector('#storybook-explorer-searchfield')
        .getBoundingClientRect()
      return {
        count: rects.length,
        top: rects.length ? Math.min(...rects.map((r) => r.top)) : null,
        input: [input.top, input.bottom],
        list: list ? [list.getBoundingClientRect().top, list.getBoundingClientRect().bottom] : null,
      }
    })
  },
  (search) => ({
    'search shows results, all below the header': search.count > 0 && search.top >= 56,
    'search field is below the header': search.input[0] >= 56,
  })
)

/** Colour actually painted at a point, read from a 1x1 screenshot. */
async function paintedAt(page, x, y) {
  const png = await page.screenshot({
    clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 },
  })
  return page.evaluate(async (base64) => {
    const img = new Image()
    img.src = `data:image/png;base64,${base64}`
    await img.decode()
    const c = document.createElement('canvas')
    c.width = c.height = 1
    const g = c.getContext('2d')
    g.drawImage(img, 0, 0)
    return Array.from(g.getImageData(0, 0, 1, 1).data.slice(0, 3))
  }, png.toString('base64'))
}
const readTooltips = (page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('[role="tooltip"]'))
      .map((t) => {
        const r = t.getBoundingClientRect()
        // The element that paints the tooltip's box.
        const painted = [t, ...t.querySelectorAll('*')].find(
          (el) => !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(el).backgroundColor)
        )
        const c = document.createElement('canvas')
        c.width = c.height = 1
        const g = c.getContext('2d')
        g.fillStyle = painted ? getComputedStyle(painted).backgroundColor : 'transparent'
        g.fillRect(0, 0, 1, 1)
        return {
          text: t.textContent.trim().slice(0, 40),
          top: r.top,
          bottom: r.bottom,
          left: r.left,
          h: r.height,
          background: Array.from(g.getImageData(0, 0, 1, 1).data.slice(0, 3)),
        }
      })
      .filter((t) => t.h > 0)
  )
async function tooltipsWithPixels(page) {
  const tips = await readTooltips(page)
  for (const tip of tips) {
    // Left padding of the tooltip, vertically centred: its own background.
    // The tooltip's fill is slightly translucent, so allow for what is behind it;
    // the white header painted over it would read 255.
    tip.painted = await paintedAt(page, tip.left + 4, (tip.top + tip.bottom) / 2)
    tip.visible = tip.painted.every((v, i) => Math.abs(v - tip.background[i]) <= 40)
  }
  return tips
}

const tooltipTargets = [
  'Theme preset',
  'Color mode',
  'Reload story',
  'Enter full screen',
  'Open in editor',
  'Share',
]
await scenario(
  'desktop toolbar tooltips',
  DESKTOP,
  base,
  async (page) => {
    const seen = []
    const buttons = page.locator('#root [role="toolbar"] button')
    const count = await buttons.count()
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i)
      if (!(await button.isVisible())) continue
      const label = await button.getAttribute('aria-label')
      await button.hover()
      await page.waitForTimeout(900)
      const tips = await tooltipsWithPixels(page)
      seen.push({ label, tips })
      await page.mouse.move(700, 500)
      await page.waitForTimeout(250)
    }
    // Leave one tooltip open for the audit and the screenshot.
    await buttons.first().hover()
    await page.waitForTimeout(900)
    return seen
  },
  (seen) => ({
    [`tooltips appeared: ${JSON.stringify(seen.map((s) => [s.label, s.tips.map((t) => `${t.text} y=${t.top}..${t.bottom} painted=rgb(${t.painted}) own=rgb(${t.background})`)]))}`]:
      seen.filter((s) => s.tips.length > 0).length >= 8,
    'every tooltip is really painted (pixel under it is its own background)': seen.every((s) =>
      s.tips.every((t) => t.visible)
    ),
  })
)
void tooltipTargets

await scenario(
  'desktop sidebar tooltips and menus',
  DESKTOP,
  base,
  async (page) => {
    const out = []
    // Controls along the top of the sidebar: they are the closest to the header.
    const controls = page
      .locator('.sidebar-container button, .sidebar-container a')
      .filter({ visible: true })
    const n = Math.min(await controls.count(), 12)
    for (let i = 0; i < n; i++) {
      const control = controls.nth(i)
      const box = await control.boundingBox()
      if (!box || box.y > 160) continue
      const label = (await control.getAttribute('aria-label')) ?? (await control.textContent())
      try {
        await control.hover({ timeout: 3000 })
      } catch {
        out.push({
          label: String(label).trim().slice(0, 40),
          y: box.y,
          tips: [],
          notHoverable: true,
        })
        continue
      }
      await page.waitForTimeout(900)
      const tips = await tooltipsWithPixels(page)
      out.push({ label: String(label).trim().slice(0, 40), y: box.y, tips })
      await page.mouse.move(700, 500)
      await page.waitForTimeout(200)
    }
    return out
  },
  (out) => ({
    [`sidebar controls probed (${JSON.stringify(out)})`]: out.length > 0,
    'every sidebar tooltip is really painted': out.every((s) => s.tips.every((t) => t.visible)),
  })
)

await scenario(
  'desktop theme menu open',
  DESKTOP,
  base,
  async (page) => {
    await page.locator('#root [role="toolbar"] button[aria-label^="Theme preset"]').click()
    await page.waitForTimeout(500)
  },
  {}
)

// --- window size changes after load ------------------------------------------------
await scenario(
  'desktop resized to 1024x600 after load',
  DESKTOP,
  base,
  async (page) => {
    await page.setViewportSize({ width: 1024, height: 600 })
    await page.waitForTimeout(700)
  },
  { 'layout follows the new height': (r) => r.layout[3] === 600 && r.root[3] === 600 }
)
await scenario(
  'desktop resized to narrow (400x800) after load',
  DESKTOP,
  base,
  async (page) => {
    await page.setViewportSize(NARROW)
    await page.waitForTimeout(900)
  },
  { 'layout follows the new height': (r) => r.layout[3] === 800 }
)

// --- mobile layout -------------------------------------------------------------------
await scenario('narrow default', NARROW, base)
await scenario(
  'narrow navigation drawer open',
  NARROW,
  base,
  async (page) => {
    const before = await page.evaluate(() => document.querySelectorAll('[role="dialog"]').length)
    const buttons = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#root button'))
        .filter((b) => b.getBoundingClientRect().top > window.innerHeight - 60)
        .map((b) => b.getAttribute('aria-label') ?? b.textContent.trim())
    )
    await page
      .locator('#root button')
      .filter({ visible: true })
      .filter({ hasText: /./ })
      .last()
      .waitFor()
    const nav = page
      .locator('#root button[aria-label*="navigation" i], #root button[title*="navigation" i]')
      .first()
    await nav.click({ timeout: 5000 })
    await page.waitForTimeout(900)
    const drawer = await page.evaluate(() => {
      const candidates = Array.from(document.querySelectorAll('.sidebar-container'))
        .map((el) => ({
          el: el.tagName + (el.id ? '#' + el.id : '') + '.' + String(el.className).slice(0, 30),
          r: el.getBoundingClientRect(),
        }))
        .filter((c) => c.r.height > 0)
        .map((c) => ({ el: c.el, top: c.r.top, bottom: c.r.bottom }))
      return candidates
    })
    return { before, buttons, drawer }
  },
  (info) => ({
    [`drawer opened (${JSON.stringify(info)})`]: info.drawer.length > 0,
    'drawer is between the header and the bottom edge': info.drawer.every(
      (d) => d.top >= 56 && d.bottom <= 800
    ),
  })
)
await scenario(
  'narrow addon panel open',
  NARROW,
  base,
  async (page) => {
    const addons = page
      .locator('#root button[aria-label*="addon" i], #root button[title*="addon" i]')
      .first()
    await addons.click({ timeout: 5000 })
    await page.waitForTimeout(900)
    return page.evaluate(() => {
      const panel = document.querySelector('#storybook-panel-root')
      if (!panel) return null
      const r = panel.getBoundingClientRect()
      return { top: r.top, bottom: r.bottom, height: r.height }
    })
  },
  (panel) => ({
    [`addon panel opened (${JSON.stringify(panel)})`]: !!panel && panel.height > 0,
    'addon panel is between the header and the bottom edge':
      !!panel && panel.top >= 56 && panel.bottom <= 800,
  })
)
await scenario('narrow full=1', NARROW, `${base}&full=1`)
await scenario('narrow docs', NARROW, 'path=/docs/getting-started--docs')

// --- keyboard focus order -------------------------------------------------------------
{
  const { context, page } = await open(DESKTOP, base)
  const stops = []
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const r = el.getBoundingClientRect()
      const header = document.querySelector('#arkite-site-header')
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return {
        where: header.contains(el) ? 'header' : el.tagName === 'IFRAME' ? 'preview' : 'manager',
        name:
          (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 32) || el.tagName,
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        left: Math.round(r.left),
        size: [Math.round(r.width), Math.round(r.height)],
        coveredByHeader: !header.contains(el) && header.contains(hit),
        offscreen: r.bottom <= 0 || r.top >= window.innerHeight || r.width === 0,
      }
    })
    if (!stop) break
    stops.push(stop)
    if (stop.where === 'preview') break
  }
  const order = stops.map((s) => s.where)
  const result = {
    scenario: 'desktop keyboard focus order (Tab from page load)',
    stops,
    checks: {
      // Storybook puts focus in the manager on load, so Tab starts there; the
      // order itself is compared with the pre-fix build (see round-01 notes).
      'Tab reaches the preview': order.at(-1) === 'preview',
      'no focused manager control is covered by the header': stops.every((s) => !s.coveredByHeader),
      'no focused manager control sits above y=56': stops.every(
        (s) => s.where === 'header' || s.offscreen || s.top >= 56
      ),
    },
  }
  for (const [check, ok] of Object.entries(result.checks))
    if (!ok) findings.push(`${result.scenario}: FAILED "${check}"`)
  if (process.env.SCREENSHOT_DIR)
    await page.screenshot({ path: join(process.env.SCREENSHOT_DIR, 'desktop-focus-order-end.png') })
  console.log(JSON.stringify(result))
  await context.close()
}

await browser.close()
server.close()

// Measured on a copy of the same build with the two new CSS rules taken out
// again: these come out the same there, so they are not effects of the fix.
const SAME_BEFORE_THE_FIX = [
  // At 400px the shortcuts page grows to its content height (1369px) and
  // pushes the bottom navigation bar out of view — before the fix as well.
  'narrow settings/shortcuts',
]
const known = findings.filter((f) => SAME_BEFORE_THE_FIX.some((k) => f.startsWith(k)))
const fresh = findings.filter((f) => !known.includes(f))
if (known.length) {
  console.error(`\n${known.length} finding(s) that are the same without the fix:`)
  for (const finding of known) console.error(`  ~ ${finding}`)
}
if (fresh.length) {
  console.error(`\n${fresh.length} finding(s):`)
  for (const finding of fresh) console.error(`  ✗ ${finding}`)
  process.exit(1)
}
console.log('\nNo finding attributable to the fix.')
