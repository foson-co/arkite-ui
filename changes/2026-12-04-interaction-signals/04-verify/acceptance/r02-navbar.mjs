// Round-02, O-3 — Navbar link focus frame vs text, and "nothing else moved".
//
// For each build (e.g. 7eb9f53 and ff703aa) x width x dir x Navbar height x
// bordered, on the `nav-top` page (Navbar at y = 0):
//   at rest   link rect, text rect (Range over the span's contents), marker
//             (link ::before) rect
//   on Tab    span outline (style/width/offset/colour), frame inner/outer
//             edges, text clearance on four sides, 1:1 screenshot pixels at
//             the four edge midpoints and four corners of the stroke, frame
//             inside the viewport
//
//   node r02-navbar.mjs --builds a.json[,b.json] --labels 7eb,ff --out f.json
import fs from 'node:fs'
import { PAGE_HELPERS, chromium, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const buildFiles = opt('--builds').split(',')
const labels = opt('--labels').split(',')
const out = opt('--out')
const WIDTHS = [1440, 768, 480, 360]
const DIRS = ['ltr', 'rtl']
const HEIGHTS = ['', '48', '40', '80']
const BORDERED = ['1', '0']
const THEMES = (opt('--themes') ?? 'default').split(',')
const MODES = (opt('--modes') ?? 'light,dark').split(',')
const NO_TRANSITION =
  '*,*::before,*::after{transition-duration:0s!important;animation-duration:0s!important}'

function rest() {
  const r = (el) => {
    const b = el.getBoundingClientRect()
    return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }
  }
  const out = {}
  for (const a of document.querySelectorAll('a[data-acc]')) {
    const span = a.firstElementChild
    const range = document.createRange()
    range.selectNodeContents(span)
    const t = range.getBoundingClientRect()
    const bcs = getComputedStyle(a, '::before')
    const marker =
      bcs.content !== 'none' && bcs.content !== 'normal'
        ? {
            left: bcs.left,
            right: bcs.right,
            bottom: bcs.bottom,
            bw: bcs.borderBottomWidth,
            bc: bcs.borderBottomColor,
          }
        : null
    out[a.dataset.acc] = {
      link: r(a),
      text: { x: t.x, y: t.y, w: t.width, h: t.height, r: t.right, b: t.bottom },
      span: r(span),
      marker,
    }
  }
  out.header = r(document.querySelector('header'))
  out.docW = document.documentElement.scrollWidth
  return out
}

function focusedInfo() {
  const a = document.activeElement
  const span = a.firstElementChild
  const cs = getComputedStyle(span)
  const b = span.getBoundingClientRect()
  const range = document.createRange()
  range.selectNodeContents(span)
  const t = range.getBoundingClientRect()
  const off = parseFloat(cs.outlineOffset)
  const w = parseFloat(cs.outlineWidth)
  const framed = [...document.querySelectorAll('body *')].filter(
    (e) =>
      getComputedStyle(e).outlineStyle !== 'none' &&
      parseFloat(getComputedStyle(e).outlineWidth) > 0
  )
  return {
    acc: a.dataset.acc,
    style: cs.outlineStyle,
    width: w,
    offset: off,
    color: window.__acc.rgba(cs.outlineColor),
    ring: window.__acc.rgba(`hsl(${window.__acc.v('--ring', span)})`),
    inner: { l: b.left - off, t: b.top - off, r: b.right + off, b: b.bottom + off },
    outer: { l: b.left - off - w, t: b.top - off - w, r: b.right + off + w, b: b.bottom + off + w },
    clear: {
      l: t.left - (b.left - off),
      r: b.right + off - t.right,
      t: t.top - (b.top - off),
      b: b.bottom + off - t.bottom,
    },
    framedCount: framed.length,
    vw: innerWidth,
    vh: innerHeight,
  }
}

let decodePage
async function px(page, x, y) {
  const buf = await page.screenshot({
    clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 },
  })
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
  }, buf.toString('base64'))
}
const near = (a, b, tol = 24) => [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tol)

const browser = await (await chromium()).launch()
decodePage = await browser.newPage()
const rows = []
for (let bi = 0; bi < buildFiles.length; bi++) {
  const builds = JSON.parse(fs.readFileSync(buildFiles[bi], 'utf8'))
  const { server, port } = await serve(builds.candidate['app-none'])
  for (const theme of THEMES)
    for (const mode of MODES)
      for (const width of WIDTHS)
        for (const dir of DIRS)
          for (const h of HEIGHTS)
            for (const bordered of BORDERED) {
              const ctx = await browser.newContext({
                viewport: { width, height: 400 },
                deviceScaleFactor: 1,
              })
              const p = await ctx.newPage()
              await p.addInitScript(PAGE_HELPERS)
              const q = `page=nav-top&theme=${theme}&mode=${mode}${dir === 'rtl' ? '&dir=rtl' : ''}${h ? `&h=${h}` : ''}&bordered=${bordered}`
              await p.goto(`http://127.0.0.1:${port}/?${q}`)
              await p.addStyleTag({ content: NO_TRANSITION })
              await p.waitForTimeout(150)
              const atRest = await p.evaluate(rest)
              const focus = []
              for (let i = 0; i < 6; i++) {
                await p.keyboard.press('Tab')
                const isLink = await p.evaluate(() => document.activeElement?.tagName === 'A')
                if (!isLink) break
                const f = await p.evaluate(focusedInfo)
                const mid = f.width / 2
                const o = f.inner
                const pts = {
                  top: [(o.l + o.r) / 2, o.t - mid],
                  bottom: [(o.l + o.r) / 2, o.b + mid],
                  left: [o.l - mid, (o.t + o.b) / 2],
                  right: [o.r + mid, (o.t + o.b) / 2],
                  tl: [o.l - mid, o.t - mid],
                  br: [o.r + mid, o.b + mid],
                }
                f.pixels = {}
                f.pixelOk = true
                for (const [k, [x, y]] of Object.entries(pts)) {
                  if (x < 0 || y < 0 || x >= f.vw || y >= f.vh) {
                    f.pixels[k] = 'off'
                    f.pixelOk = false
                    continue
                  }
                  const c = await px(p, x, y)
                  f.pixels[k] = c
                  if (!near(c, f.color)) f.pixelOk = false
                }
                f.inViewport =
                  f.outer.l >= 0 && f.outer.t >= 0 && f.outer.r <= f.vw && f.outer.b <= f.vh
                focus.push(f)
              }
              rows.push({
                build: labels[bi],
                theme,
                mode,
                width,
                dir,
                h: h || '64',
                bordered,
                atRest,
                focus,
              })
              await ctx.close()
            }
  server.close()
}
await browser.close()

// ---- summary ----
const sum = {
  rows: rows.length,
  focusStops: 0,
  problems: [],
  minClear: { l: 99, r: 99, t: 99, b: 99 },
  restDiffs: [],
}
const key = (r) => `${r.theme}/${r.mode}/${r.width}/${r.dir}/h${r.h}/b${r.bordered}`
const byKey = {}
for (const r of rows) {
  ;(byKey[key(r)] ??= {})[r.build] = r
  for (const f of r.focus) {
    if (r.build !== labels[labels.length - 1]) continue
    sum.focusStops++
    for (const s of ['l', 'r', 't', 'b'])
      sum.minClear[s] = Math.min(sum.minClear[s], +f.clear[s].toFixed(2))
    const pr = []
    if (f.style !== 'solid' || f.width !== 2) pr.push(`outline ${f.style} ${f.width}`)
    if (!near(f.color, f.ring, 1) || f.color[3] !== 1)
      pr.push(`colour ${f.color} != ring ${f.ring}`)
    if (Object.values(f.clear).some((v) => v < 2 - 0.01))
      pr.push(`clear ${JSON.stringify(f.clear)}`)
    if (!f.inViewport) pr.push(`outer ${JSON.stringify(f.outer)} outside viewport`)
    if (!f.pixelOk) pr.push(`pixels ${JSON.stringify(f.pixels)}`)
    if (f.framedCount !== 1) pr.push(`framed elements ${f.framedCount}`)
    if (pr.length) sum.problems.push(`${key(r)} ${f.acc}: ${pr.join('; ')}`)
  }
}
// at-rest geometry of the last build vs the first: link, text, marker identical
if (labels.length > 1) {
  const [A, B] = [labels[0], labels[labels.length - 1]]
  let compared = 0
  for (const [k, v] of Object.entries(byKey)) {
    const a = v[A].atRest
    const b = v[B].atRest
    for (const acc of Object.keys(a)) {
      if (!acc.startsWith('nl-')) continue
      compared++
      for (const part of ['link', 'text']) {
        const d = ['x', 'y', 'w', 'h'].filter(
          (z) => Math.abs(a[acc][part][z] - b[acc][part][z]) > 0.01
        )
        if (d.length)
          sum.restDiffs.push(
            `${k} ${acc} ${part} ${d.map((z) => `${z} ${a[acc][part][z]}->${b[acc][part][z]}`).join(', ')}`
          )
      }
      if (JSON.stringify(a[acc].marker) !== JSON.stringify(b[acc].marker))
        sum.restDiffs.push(
          `${k} ${acc} marker ${JSON.stringify(a[acc].marker)} -> ${JSON.stringify(b[acc].marker)}`
        )
    }
    if (a.docW !== b.docW) sum.restDiffs.push(`${k} document width ${a.docW}->${b.docW}`)
  }
  sum.restCompared = compared
  // clearance in the older build, for the record
  const old = rows.filter((r) => r.build === A).flatMap((r) => r.focus)
  sum.oldMinClear = ['l', 'r', 't', 'b'].reduce(
    (m, s) => ({ ...m, [s]: Math.min(...old.map((f) => +f.clear[s].toFixed(2))) }),
    {}
  )
}
console.log(JSON.stringify(sum, null, 2))
if (out) fs.writeFileSync(out, JSON.stringify({ sum, rows }, null, 1))
