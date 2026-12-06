// AC-01, AC-02, AC-03, AC-05, AC-06, AC-07, AC-09 — real keyboard Tab through
// every focusable element of the `focus` page (appendix B), five presets x
// light/dark x four surfaces, plus brand themes. For every Tab stop:
//   - which elements draw an outline (scan of the whole document, not a list)
//   - outline style/width/offset/colour, colour vs the theme's --ring
//   - contrast of the outline colour vs the opaque surface behind it
//   - 1:1 screenshot: the four edge midpoints of the outline stroke
//
//   node focus.mjs --builds <work>/builds.json --pkg candidate [--out file]
import fs from 'node:fs'
import { PAGE_HELPERS, chromium, contrast, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const builds = JSON.parse(fs.readFileSync(opt('--builds'), 'utf8'))
const pkg = opt('--pkg') ?? 'candidate'
const page = opt('--page') ?? 'focus'
const extra = opt('--extra') ?? ''
const forced = args.includes('--forced')
const themes = (opt('--themes') ?? 'default,violet,neutral,ocean,forest').split(',')
const surfaces = (opt('--surfaces') ?? 'background,card,muted,secondary').split(',')
const modes = (opt('--modes') ?? 'light,dark').split(',')
const out = opt('--out')
const maxTabs = Number(opt('--max') ?? 160)

const NO_TRANSITION =
  '*,*::before,*::after{transition-duration:0s!important;animation-duration:0s!important;caret-color:transparent!important}'

function inPageStop() {
  const A = window.__acc
  const f = document.activeElement
  const desc = (el) =>
    el
      ? {
          tag: el.tagName.toLowerCase(),
          acc: el.closest('[data-acc]')?.getAttribute('data-acc') ?? null,
          role: el.getAttribute('role'),
          type: el.getAttribute('type'),
          aria: el.getAttribute('aria-label'),
          text: (el.textContent ?? '').trim().slice(0, 24),
          cls: (el.getAttribute('class') ?? '').slice(0, 80),
        }
      : null
  const outlined = []
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    if (cs.outlineStyle === 'none' || parseFloat(cs.outlineWidth) === 0) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) continue
    const rel =
      /(^|\s)outline-2(\s|$)/.test(el.getAttribute('class') ?? '') && el !== f
        ? 'active-frame'
        : el === f
          ? 'self'
          : el.contains(f)
            ? 'ancestor'
            : f && f.contains(el)
              ? 'descendant'
              : f && f.nextElementSibling === el
                ? 'peer'
                : 'other'
    const ring = A.rgba(`hsl(${A.v('--ring', el)})`)
    outlined.push({
      el: desc(el),
      rel,
      style: cs.outlineStyle,
      width: parseFloat(cs.outlineWidth),
      offset: parseFloat(cs.outlineOffset),
      color: A.rgba(cs.outlineColor),
      colorRaw: cs.outlineColor,
      ring,
      bg: A.bgOf(el.parentElement),
      rect: { x: r.x, y: r.y, w: r.width, h: r.height },
      boxShadow: cs.boxShadow,
    })
  }
  const fcs = f ? getComputedStyle(f) : null
  return {
    focused: desc(f),
    focusVisible: f ? f.matches(':focus-visible') : false,
    isBody: f === document.body || !f,
    outlined,
    focusedBoxShadow: fcs?.boxShadow,
    vw: innerWidth,
    vh: innerHeight,
    sx: scrollX,
    sy: scrollY,
  }
}

async function sampleEdges(page, o, sx = 0, sy = 0) {
  // Stroke centre: offset + width/2 outside the border box. Midpoints of 4 edges.
  const d = o.offset + o.width / 2
  const pts = {
    top: [o.rect.x + o.rect.w / 2, o.rect.y - d],
    bottom: [o.rect.x + o.rect.w / 2, o.rect.y + o.rect.h + d],
    left: [o.rect.x - d, o.rect.y + o.rect.h / 2],
    right: [o.rect.x + o.rect.w + d, o.rect.y + o.rect.h / 2],
  }
  const res = {}
  for (const [k, [x, y]] of Object.entries(pts)) {
    const px = Math.floor(x)
    const py = Math.floor(y)
    if (px < 0 || py < 0 || px >= 1440 || py >= 900) {
      res[k] = { off: true }
      continue
    }
    // Playwright's clip is in document coordinates.
    try {
      const buf = await page.screenshot({
        clip: { x: px, y: py, width: 1, height: 1 },
        animations: 'disabled',
        timeout: 8000,
      })
      res[k] = { px: await pixelOf(page, buf) }
    } catch (e) {
      res[k] = { error: String(e.message).split('\n')[0] }
    }
  }
  return res
}

let decodePage
async function pixelOf(_page, buf) {
  const b64 = buf.toString('base64')
  return decodePage.evaluate(async (b64) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const c = document.createElement('canvas')
    c.width = c.height = 1
    const x = c.getContext('2d')
    x.drawImage(img, 0, 0)
    const d = x.getImageData(0, 0, 1, 1).data
    return [d[0], d[1], d[2]]
  }, b64)
}

const near = (a, b, tol = 24) => a && b && [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tol)

const results = []
const browser = await (await chromium()).launch()
decodePage = await browser.newPage()
for (const theme of themes) {
  const key = theme === 'violet' ? 'app-violet-none' : 'app-none'
  const { server, port } = await serve(builds[pkg][key])
  for (const mode of modes) {
    for (const surface of surfaces) {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        forcedColors: forced ? 'active' : 'none',
      })
      const p = await ctx.newPage()
      await p.addInitScript(PAGE_HELPERS)
      await p.goto(
        `http://127.0.0.1:${port}/?page=${page}&theme=${theme}&mode=${mode}&surface=${surface}${extra}`
      )
      await p.addStyleTag({ content: NO_TRANSITION })
      await p.waitForTimeout(300)
      const seen = new Set()
      console.error(`[focus] ${pkg} ${theme} ${mode} ${surface}`)
      for (let i = 0; i < maxTabs; i++) {
        await p.keyboard.press('Tab')
        const stop = await p.evaluate(inPageStop)
        if (stop.isBody) break
        const sig = JSON.stringify(stop.focused) + i
        if (i > 0 && seen.has(JSON.stringify(stop.focused)) && stop.focused.tag === 'body') break
        seen.add(sig)
        for (const o of stop.outlined) {
          o.contrast = +contrast(o.color, o.bg).toFixed(2)
          o.colorIsRing = near(o.color, o.ring, 1) && o.color[3] === 1
          if (o.style === 'solid' || o.style === 'auto') {
            o.edges = await sampleEdges(p, o, stop.sx, stop.sy)
            o.edgesOk = Object.values(o.edges).every((e) => e.off || e.error || near(e.px, o.color))
            o.edgesErr = Object.values(o.edges).filter((e) => e.error).length
            o.edgesOff = Object.values(o.edges).filter((e) => e.off).length
          }
        }
        results.push({ pkg, theme, mode, surface, forced, i, ...stop })
      }
      await ctx.close()
    }
  }
  server.close()
}
await browser.close()

// ---- summary ----
const sum = { stops: results.length, byKind: {}, failures: [], noIndicator: [], minContrast: {} }
for (const r of results) {
  const own = r.outlined.filter((o) => o.rel !== 'other' && o.rel !== 'active-frame')
  const solid = own.filter((o) => o.style === 'solid')
  const auto = own.filter((o) => o.style === 'auto')
  const others = r.outlined.filter((o) => o.rel === 'other' && o.style === 'solid')
  const id = `${r.theme}/${r.mode}/${r.surface} #${r.i} ${r.focused.tag}[${r.focused.acc ?? ''}] "${r.focused.text}" ${r.focused.cls.slice(0, 40)}`
  if (solid.length) {
    sum.byKind.solid = (sum.byKind.solid ?? 0) + 1
    for (const o of solid) {
      const k = `${r.theme}/${r.mode}`
      sum.minContrast[k] = Math.min(sum.minContrast[k] ?? 99, o.contrast)
      const probs = []
      if (o.width < 2) probs.push(`width ${o.width}`)
      if (!forced && !o.colorIsRing) probs.push(`colour ${o.colorRaw} != ring ${o.ring}`)
      if (!forced && o.contrast < 3) probs.push(`contrast ${o.contrast} on bg ${o.bg}`)
      if (![0, 2].includes(o.offset)) probs.push(`offset ${o.offset}`)
      if (!forced && o.edgesOk === false) probs.push(`edge pixels ${JSON.stringify(o.edges)}`)
      if (o.edgesOff) probs.push(`edge off-viewport x${o.edgesOff}`)
      if (o.edgesErr) sum.screenshotErrors = (sum.screenshotErrors ?? 0) + 1
      if (probs.length) sum.failures.push(`${id} -> ${o.rel} ${o.el.tag}: ${probs.join('; ')}`)
    }
  } else if (auto.length) {
    sum.byKind.auto = (sum.byKind.auto ?? 0) + 1
    ;(sum.auto ??= new Set()).add(
      `${r.focused.tag}[${r.focused.acc ?? ''}] "${r.focused.text}" ${r.focused.cls.slice(0, 50)}`
    )
  } else {
    sum.noIndicator.push(id)
  }
  if (others.length)
    sum.failures.push(
      `${id} -> unrelated outlined elements: ${others.map((o) => o.el.tag + '[' + o.el.cls.slice(0, 30) + ']').join(', ')}`
    )
}
if (sum.auto) sum.auto = [...sum.auto]
sum.noIndicatorUnique = [...new Set(sum.noIndicator.map((s) => s.replace(/^\S+ #\d+ /, '')))]
delete sum.noIndicator
console.log(JSON.stringify(sum, null, 2))
if (out) fs.writeFileSync(out, JSON.stringify({ sum, results }, null, 1))
