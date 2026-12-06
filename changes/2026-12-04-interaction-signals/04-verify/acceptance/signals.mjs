// AC-04, AC-05, AC-10, AC-19..AC-30, AC-47, and the "frame does not fade in"
// part of Design 3.1 — candidate measured, soot used where the AC compares
// with the baseline (AC-22 sizes, AC-24 text position, AC-28 opacity).
//
//   node signals.mjs --builds <work>/builds.json [--themes ...] [--out f]
import fs from 'node:fs'
import { PAGE_HELPERS, chromium, contrast, serve } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const builds = JSON.parse(fs.readFileSync(opt('--builds'), 'utf8'))
const themes = (opt('--themes') ?? 'default,violet,neutral,ocean,forest').split(',')
const modes = ['light', 'dark']
const out = opt('--out')
const only = opt('--only')?.split(',')

const NO_TRANSITION =
  '*,*::before,*::after{transition-duration:0s!important;animation-duration:0s!important}'
const FIXED = new Date('2026-12-04T10:00:00')

const checks = [] // { ac, id, ok, detail }
const check = (ac, id, ok, detail) => {
  checks.push({ ac, id, ok: !!ok, detail })
  if (!ok) console.error(`FAIL ${ac} ${id}: ${JSON.stringify(detail)}`)
}
const near = (a, b, tol = 2) => a && b && [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tol)

const browser = await (await chromium()).launch()
const servers = {}
async function url(pkg, theme, mode, page, extra = '') {
  const key = `${pkg}/${theme === 'violet' ? 'app-violet-none' : 'app-none'}`
  if (!servers[key]) servers[key] = await serve(builds[pkg][key.split('/')[1]])
  return `http://127.0.0.1:${servers[key].port}/?page=${page}&theme=${theme}&mode=${mode}${extra}`
}
async function open(pkg, theme, mode, page, extra = '', { transitions = false, rtl = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  })
  const p = await ctx.newPage()
  await p.clock.setFixedTime(FIXED)
  await p.addInitScript(PAGE_HELPERS)
  await p.goto(await url(pkg, theme, mode, page, extra + (rtl ? '&dir=rtl' : '')))
  if (!transitions) await p.addStyleTag({ content: NO_TRANSITION })
  await p.waitForTimeout(250)
  return { ctx, p }
}
let decoder
async function pixel(p, x, y) {
  const buf = await p.screenshot({
    clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 },
    animations: 'disabled',
  })
  return decoder.evaluate(async (b64) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const c = document.createElement('canvas')
    c.width = c.height = 1
    const x = c.getContext('2d')
    x.drawImage(img, 0, 0)
    return [...x.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }, buf.toString('base64'))
}

/** In page: the ::before bar of an element. */
function barOf(sel) {
  const A = window.__acc
  const el = document.querySelector(sel)
  if (!el) return null
  const b = getComputedStyle(el, '::before')
  const r = el.getBoundingClientRect()
  const bw = {
    l: parseFloat(b.borderLeftWidth),
    r: parseFloat(b.borderRightWidth),
    t: parseFloat(b.borderTopWidth),
    bo: parseFloat(b.borderBottomWidth),
  }
  const side = bw.l ? 'left' : bw.r ? 'right' : bw.bo ? 'bottom' : bw.t ? 'top' : null
  const color = side ? A.rgba(b[`border${side[0].toUpperCase() + side.slice(1)}Color`]) : null
  // geometry of the pseudo element (absolute): derive from computed insets
  const px = (v) => (v === 'auto' ? null : parseFloat(v))
  const geo = {
    top: px(b.top),
    bottom: px(b.bottom),
    left: px(b.left),
    right: px(b.right),
    height: parseFloat(b.height),
    width: parseFloat(b.width),
  }
  return {
    content: b.content,
    position: b.position,
    side,
    bw,
    color,
    geo,
    rect: { x: r.x, y: r.y, w: r.width, h: r.height },
    bg: A.bgOf(el),
    primary: A.rgba(`hsl(${A.v('--primary', el)})`),
    accentFg: A.rgba(`hsl(${A.v('--accent-foreground', el)})`),
    ariaCurrent: el.getAttribute('aria-current'),
    ariaSelected: el.getAttribute('aria-selected'),
    tag: el.tagName.toLowerCase(),
  }
}

// ---------------------------------------------------------------- Sidebar
async function sidebar() {
  for (const theme of themes)
    for (const mode of modes)
      for (const collapsed of ['0', '1'])
        for (const rtl of [false, true]) {
          const id = `${theme}/${mode}/c${collapsed}/${rtl ? 'rtl' : 'ltr'}`
          const { ctx, p } = await open(
            'candidate',
            theme,
            mode,
            'sidebar',
            `&collapsed=${collapsed}`,
            { rtl }
          )
          const a = await p.evaluate(barOf, '[data-acc="sb-active"]')
          const n = await p.evaluate(barOf, '[data-acc="sb-inactive"]')
          const expectSide = rtl ? 'right' : 'left'
          check(
            'AC-19',
            `${id} bar side/width`,
            a.side === expectSide && a.bw[expectSide[0] === 'l' ? 'l' : 'r'] === 2,
            a
          )
          check('AC-19', `${id} bar colour = primary`, near(a.color, a.primary, 1), {
            c: a.color,
            p: a.primary,
          })
          const barH = a.rect.h - (a.geo.top ?? 0) - (a.geo.bottom ?? 0)
          check('AC-19', `${id} bar height >= half`, barH >= a.rect.h / 2, { barH, h: a.rect.h })
          // pixel: 1px inside the start edge, vertical middle
          const x = rtl ? a.rect.x + a.rect.w - 1 : a.rect.x + 0.5
          const px = await pixel(p, x, a.rect.y + a.rect.h / 2)
          check('AC-19', `${id} bar pixel`, near(px, a.primary, 24), { px, primary: a.primary })
          check('AC-19', `${id} bar contrast >= 3`, contrast(px, a.bg) >= 3, {
            c: +contrast(px, a.bg).toFixed(2),
            bg: a.bg,
          })
          check('AC-20', `${id} aria-current`, a.ariaCurrent === 'page' && n.ariaCurrent === null, [
            a.ariaCurrent,
            n.ariaCurrent,
          ])
          const custom = await p.evaluate(() =>
            document.querySelector('[data-acc="sb-custom"]').getAttribute('aria-current')
          )
          const link = await p.evaluate(() => {
            const e = document.querySelector('[data-acc="sb-link"]')
            return [e.tagName, e.getAttribute('aria-current')]
          })
          check('AC-20', `${id} consumer value wins`, custom === 'step', custom)
          check('AC-20', `${id} <a> gets page`, link[0] === 'A' && link[1] === 'page', link)
          check('AC-25', `${id} inactive: no bar`, !n.side, n.bw)
          // hover + focus the inactive item: still no bar
          await p.hover('[data-acc="sb-inactive"]')
          const nh = await p.evaluate(barOf, '[data-acc="sb-inactive"]')
          check('AC-25', `${id} inactive hovered: no bar`, !nh.side, nh.bw)
          // AC-22: content start positions equal for active and inactive
          const starts = await p.evaluate(() =>
            ['sb-inactive', 'sb-active'].map((k) => {
              const e = document.querySelector(`[data-acc="${k}"]`)
              const range = document.createRange()
              range.selectNodeContents(e)
              const rects = [...range.getClientRects()].filter((r) => r.width > 0)
              const er = e.getBoundingClientRect()
              const first = rects.length
                ? document.documentElement.dir === 'rtl'
                  ? er.right - Math.max(...rects.map((r) => r.right))
                  : Math.min(...rects.map((r) => r.left)) - er.left
                : null
              return { first, w: er.width, h: er.height }
            })
          )
          check(
            'AC-22',
            `${id} content start equal`,
            Math.abs(starts[0].first - starts[1].first) < 0.5,
            starts
          )
          await ctx.close()
          if (theme === 'default' || theme === 'violet') {
            const { ctx: c2, p: p2 } = await open(
              'soot',
              theme,
              mode,
              'sidebar',
              `&collapsed=${collapsed}`,
              { rtl }
            )
            const sz = await p2.evaluate(() =>
              ['sb-inactive', 'sb-active'].map((k) => {
                const r = document.querySelector(`[data-acc="${k}"]`).getBoundingClientRect()
                return { w: r.width, h: r.height }
              })
            )
            check(
              'AC-22',
              `${id} sizes = soot`,
              sz.every((s, i) => s.w === starts[i].w && s.h === starts[i].h),
              { soot: sz, cand: starts }
            )
            await c2.close()
          }
        }
}

// ---------------------------------------------------------------- Rail
async function rail() {
  for (const theme of themes)
    for (const mode of modes) {
      const id = `${theme}/${mode}`
      const { ctx, p } = await open('candidate', theme, mode, 'rail')
      const info = await p.evaluate(() => {
        const cur = [...document.querySelectorAll('[aria-current="page"]')]
        return cur.map((e) => ({ text: e.textContent.trim(), cls: e.className.slice(0, 60) }))
      })
      const sel = '[aria-current="page"]'
      const a = await p.evaluate(barOf, sel)
      check('AC-23', `${id} aria-current kept`, info.length >= 1, info)
      check(
        'AC-23',
        `${id} bar on start edge 2px = primary`,
        a && a.side === 'left' && a.bw.l === 2 && near(a.color, a.primary, 1),
        a
      )
      const px = await pixel(p, a.rect.x + 0.5, a.rect.y + a.rect.h / 2)
      check(
        'AC-23',
        `${id} bar pixel + contrast`,
        near(px, a.primary, 24) && contrast(px, a.bg) >= 3,
        { px, bg: a.bg, c: contrast(px, a.bg) }
      )
      await ctx.close()
    }
}

// ---------------------------------------------------------------- Navbar
async function navbar() {
  for (const theme of themes)
    for (const mode of modes)
      for (const h of ['', '48', '80'])
        for (const bordered of ['1', '0']) {
          const id = `${theme}/${mode}/h${h || 64}/b${bordered}`
          const extra = `&h=${h}&bordered=${bordered}`
          const { ctx, p } = await open('candidate', theme, mode, 'nav-top', extra)
          const nav = await p.evaluate(() => {
            const n = document.querySelector('nav, header, [data-acc="navbar"]')
            const r = n.getBoundingClientRect()
            return { top: r.top, bottom: r.bottom, bg: window.__acc.bgOf(n) }
          })
          const a = await p.evaluate(barOf, '[data-acc="nl-active"]')
          const textRect = await p.evaluate(() => {
            const e = document.querySelector('[data-acc="nl-active"]')
            // Text nodes only: a Range over the link's contents also returns the
            // border box of the candidate's inner span, which is padded since
            // ff703aa (O-3) — that is not where the text is (round-02).
            const rs = []
            const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT)
            for (let n = walk.nextNode(); n; n = walk.nextNode()) {
              const range = document.createRange()
              range.selectNodeContents(n)
              rs.push(...[...range.getClientRects()].filter((r) => r.width > 0))
            }
            return {
              top: Math.min(...rs.map((r) => r.top)),
              bottom: Math.max(...rs.map((r) => r.bottom)),
              left: Math.min(...rs.map((r) => r.left)),
            }
          })
          check(
            'AC-24',
            `${id} bottom bar 2px = primary`,
            a.side === 'bottom' && a.bw.bo === 2 && near(a.color, a.primary, 1),
            a
          )
          const barBottom = a.rect.y + a.rect.h - (a.geo.bottom ?? 0)
          check(
            'AC-24',
            `${id} bar bottom on navbar edge (<=1px)`,
            Math.abs(barBottom - nav.bottom) <= 1,
            { barBottom, nav: nav.bottom }
          )
          check('AC-24', `${id} bar width = item`, Math.abs(a.geo.width - a.rect.w) <= 0.5, {
            bw: a.geo.width,
            w: a.rect.w,
          })
          const px = await pixel(p, a.rect.x + a.rect.w / 2, nav.bottom - 1)
          check('AC-24', `${id} bar pixel at navbar bottom row`, near(px, a.primary, 24), {
            px,
            primary: a.primary,
          })
          check('AC-24', `${id} contrast vs navbar bg >= 3`, contrast(a.primary, nav.bg) >= 3, {
            c: contrast(a.primary, nav.bg),
            bg: nav.bg,
          })
          if (!h)
            check(
              'AC-24',
              `${id} >= 8px between text and bar`,
              nav.bottom - 2 - textRect.bottom >= 8,
              { textBottom: textRect.bottom, navBottom: nav.bottom }
            )
          const bars = await p.evaluate(() =>
            ['ni-active', 'nl-nested', 'nl-a', 'ni-plain'].map((k) => {
              const b = getComputedStyle(document.querySelector(`[data-acc="${k}"]`), '::before')
              return [k, parseFloat(b.borderBottomWidth)]
            })
          )
          check('AC-24', `${id} nested: one bar`, bars[0][1] === 2 && bars[1][1] === 0, bars)
          check(
            'AC-25',
            `${id} inactive link/item no bar`,
            bars[2][1] === 0 && bars[3][1] === 0,
            bars
          )
          const aria = await p.evaluate(() =>
            ['nl-active', 'nl-custom', 'nl-a', 'nl-nested'].map((k) =>
              document.querySelector(`[data-acc="${k}"]`).getAttribute('aria-current')
            )
          )
          check(
            'AC-24',
            `${id} aria-current`,
            aria[0] === 'page' && aria[1] === 'location' && aria[2] === null && aria[3] === 'page',
            aria
          )
          // text position vs soot (default/violet only to save time)
          if (theme === 'default' || theme === 'violet') {
            const { ctx: c2, p: p2 } = await open('soot', theme, mode, 'nav-top', extra)
            const t2 = await p2.evaluate(() => {
              const e = document.querySelector('[data-acc="nl-active"]')
              const rs = []
              const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT)
              for (let n = walk.nextNode(); n; n = walk.nextNode()) {
                const range = document.createRange()
                range.selectNodeContents(n)
                rs.push(...[...range.getClientRects()].filter((r) => r.width > 0))
              }
              return {
                top: Math.min(...rs.map((r) => r.top)),
                left: Math.min(...rs.map((r) => r.left)),
              }
            })
            check(
              'AC-24',
              `${id} text position = soot (<=1px)`,
              Math.abs(t2.top - textRect.top) <= 1 && Math.abs(t2.left - textRect.left) <= 1,
              { soot: t2, cand: textRect }
            )
            await c2.close()
          }
          // keyboard focus on the active link at y=0: span frame, inside viewport
          for (let i = 0; i < 4; i++) {
            await p.keyboard.press('Tab')
            const isIt = await p.evaluate(
              () => document.activeElement?.getAttribute('data-acc') === 'nl-active'
            )
            if (isIt) break
          }
          const fr = await p.evaluate(() => {
            const f = document.activeElement
            const span = f.querySelector('span')
            const cs = getComputedStyle(span)
            const fcs = getComputedStyle(f)
            const r = span.getBoundingClientRect()
            return {
              acc: f.getAttribute('data-acc'),
              fv: f.matches(':focus-visible'),
              span: [
                cs.outlineStyle,
                cs.outlineWidth,
                cs.outlineOffset,
                window.__acc.rgba(cs.outlineColor),
              ],
              link: [fcs.outlineStyle],
              ring: window.__acc.rgba(`hsl(${window.__acc.v('--ring', span)})`),
              rect: { x: r.x, y: r.y, w: r.width, h: r.height },
              bg: window.__acc.bgOf(span),
            }
          })
          const ok =
            fr.acc === 'nl-active' &&
            fr.span[0] === 'solid' &&
            fr.span[1] === '2px' &&
            fr.span[2] === '0px' &&
            near(fr.span[3], fr.ring, 1) &&
            fr.link[0] === 'none'
          check('AC-01/03', `${id} navbar link frame on span`, ok, fr)
          const edges = [
            [fr.rect.x + fr.rect.w / 2, fr.rect.y - 1],
            [fr.rect.x + fr.rect.w / 2, fr.rect.y + fr.rect.h + 1],
            [fr.rect.x - 1, fr.rect.y + fr.rect.h / 2],
            [fr.rect.x + fr.rect.w + 1, fr.rect.y + fr.rect.h / 2],
          ]
          const pxs = []
          for (const [x, y] of edges) pxs.push(y < 0 ? null : await pixel(p, x, y))
          check(
            'AC-03',
            `${id} navbar span frame 4 edges visible`,
            pxs.every((q) => q && near(q, fr.ring, 24)),
            { pxs, ring: fr.ring }
          )
          check(
            'AC-02',
            `${id} navbar frame contrast`,
            contrast(fr.ring, fr.bg) >= 3,
            contrast(fr.ring, fr.bg)
          )
          await ctx.close()
        }
}

// ---------------------------------------------------------------- Links, CopyButton, Tree
async function links() {
  for (const theme of themes)
    for (const mode of modes) {
      const id = `${theme}/${mode}`
      const { ctx, p } = await open('candidate', theme, mode, 'links')
      const st = (acc) =>
        p.evaluate((acc) => {
          const e = document.querySelector(`[data-acc="${acc}"]`)
          const cs = getComputedStyle(e)
          return {
            line: cs.textDecorationLine,
            offset: cs.textUnderlineOffset,
            thick: cs.textDecorationThickness,
            color: window.__acc.rgba(cs.color),
            primary: window.__acc.rgba(`hsl(${window.__acc.v('--primary', e)})`),
            opacity: cs.opacity,
            box: {
              h: e.getBoundingClientRect().height,
              pt: cs.paddingTop,
              pr: cs.paddingRight,
              pb: cs.paddingBottom,
              pl: cs.paddingLeft,
              r: [
                cs.borderTopLeftRadius,
                cs.borderTopRightRadius,
                cs.borderBottomRightRadius,
                cs.borderBottomLeftRadius,
              ].join(' '),
            },
          }
        }, acc)
      for (const acc of ['link', 'copylink-inline', 'cb-md']) {
        const s = await st(acc)
        check(
          'AC-26',
          `${id} ${acc} underline/offset/colour`,
          s.line.includes('underline') && s.offset === '4px' && near(s.color, s.primary, 1),
          s
        )
        await p.hover(`[data-acc="${acc}"]`)
        const h = await st(acc)
        check(
          'AC-27',
          `${id} ${acc} hover thickness 2px`,
          h.thick === '2px' && h.line.includes('underline'),
          h
        )
        await p.mouse.move(0, 0)
      }
      const d = await st('link-disabled')
      check(
        'AC-28',
        `${id} disabled underline + opacity 0.5`,
        d.line.includes('underline') && d.opacity === '0.5',
        d
      )
      for (const size of ['sm', 'md', 'lg', 'icon']) {
        const c = await st(`cb-${size}`)
        const b = await st(`b-${size}`)
        check(
          'AC-47',
          `${id} CopyButton link ${size} box = Button link`,
          JSON.stringify(c.box) === JSON.stringify(b.box),
          { copy: c.box, button: b.box }
        )
      }
      // Tree
      for (const t of ['tree', 'tree-lines']) {
        const sel = `[data-acc="${t}"] [aria-selected="true"]`
        const a = await p.evaluate(barOf, sel)
        check(
          'AC-29',
          `${id} ${t} selected bar 2px accent-fg`,
          a && a.side === 'left' && a.bw.l === 2 && near(a.color, a.accentFg, 1),
          a
        )
        const px = await pixel(
          p,
          a.rect.x + (t === 'tree-lines' ? 1.5 : 0.5),
          a.rect.y + a.rect.h / 2
        )
        check(
          'AC-29',
          `${id} ${t} bar pixel = accent-fg, contrast vs accent >= 3`,
          near(px, a.accentFg, 24) && contrast(a.accentFg, a.bg) >= 3,
          { px, fg: a.accentFg, bg: a.bg, c: +contrast(a.accentFg, a.bg).toFixed(2) }
        )
        check('AC-29', `${id} ${t} aria-selected kept`, a.ariaSelected === 'true', a.ariaSelected)
      }
      const unsel = '[data-acc="tree"] [role="treeitem"][aria-selected="false"]'
      await p.hover(unsel)
      const u = await p.evaluate(barOf, unsel)
      check('AC-29', `${id} hovered unselected row: no bar`, !u.side, u.bw)
      await ctx.close()
      if (theme === 'default') {
        const { ctx: c2, p: p2 } = await open('soot', theme, mode, 'links')
        const so = await p2.evaluate(
          () => getComputedStyle(document.querySelector('[data-acc="link-disabled"]')).opacity
        )
        check('AC-28', `${id} disabled opacity = soot`, so === d.opacity, {
          soot: so,
          cand: d.opacity,
        })
        await c2.close()
      }
    }
}

// ---------------------------------------------------------------- Today + Today buttons
async function today() {
  for (const theme of themes)
    for (const mode of modes) {
      const id = `${theme}/${mode}`
      const { ctx, p } = await open('candidate', theme, mode, 'calendar')
      const r = await p.evaluate(() => {
        const A = window.__acc
        const cells = [...document.querySelectorAll('[aria-current="date"]')]
        const muted = A.rgba(`hsl(${A.v('--muted')})`)
        return {
          muted,
          primary: A.rgba(`hsl(${A.v('--primary')})`),
          cells: cells.map((c) => {
            const cs = getComputedStyle(c)
            return {
              text: c.textContent.trim(),
              bw: cs.borderTopWidth,
              bs: cs.borderTopStyle,
              bc: A.rgba(cs.borderTopColor),
              bg: A.rgba(cs.backgroundColor),
              sel: c.getAttribute('aria-selected') ?? c.getAttribute('aria-pressed'),
            }
          }),
          todayButtons: [...document.querySelectorAll('button')]
            .filter((b) => b.textContent.trim() === 'Today')
            .map((b) => {
              const cs = getComputedStyle(b)
              return {
                line: cs.textDecorationLine,
                offset: cs.textUnderlineOffset,
                color: A.rgba(cs.color),
              }
            }),
        }
      })
      check(
        'AC-30',
        `${id} three calendars mark today with aria-current=date`,
        r.cells.length === 3 && r.cells.every((c) => c.text === '4'),
        r.cells.map((c) => c.text)
      )
      for (const [i, c] of r.cells.entries()) {
        if (i === 0) continue // Calendar keeps its own today look (not in AC-30's border clause)
        check(
          'AC-30',
          `${id} picker#${i} today border 1px solid primary, no muted bg`,
          c.bw === '1px' &&
            c.bs === 'solid' &&
            near(c.bc, r.primary, 1) &&
            !(c.bg[3] > 0 && near(c.bg, r.muted, 1)),
          { c, muted: r.muted }
        )
      }
      check(
        'AC-26',
        `${id} 2 Today buttons underlined primary`,
        r.todayButtons.length === 2 &&
          r.todayButtons.every(
            (b) => b.line.includes('underline') && b.offset === '4px' && near(b.color, r.primary, 1)
          ),
        r.todayButtons
      )
      await ctx.close()
    }
}

// ---------------------------------------------------------------- Mouse (AC-04) and error borders (AC-05)
function inPageAfterClick() {
  const A = window.__acc
  const f = document.activeElement
  const ring = A.rgba(`hsl(${A.v('--ring', f || document.body)})`)
  const related = []
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    const isRel =
      el === f || el.contains(f) || (f && f.contains(el)) || (f && f.nextElementSibling === el)
    if (!isRel) continue
    const oc = A.rgba(cs.outlineColor)
    const ringOutline =
      cs.outlineStyle !== 'none' &&
      parseFloat(cs.outlineWidth) > 0 &&
      [0, 1, 2].every((i) => Math.abs(oc[i] - ring[i]) <= 1)
    const ringShadow =
      cs.boxShadow !== 'none' && cs.boxShadow.includes(`rgb(${ring[0]}, ${ring[1]}, ${ring[2]})`)
    const activeFrame = /(^|\s)outline-2(\s|$)/.test(el.getAttribute('class') ?? '')
    if (ringOutline || ringShadow)
      related.push({
        tag: el.tagName,
        ringOutline,
        ringShadow,
        activeFrame,
        cls: (el.getAttribute('class') ?? '').slice(0, 50),
      })
  }
  return {
    tag: f?.tagName,
    type: f?.getAttribute('type'),
    role: f?.getAttribute('role'),
    text: (f?.textContent ?? '').trim().slice(0, 20),
    aria: f?.getAttribute('aria-label'),
    fv: f ? f.matches(':focus-visible') : false,
    related,
  }
}
async function mouse() {
  for (const theme of ['default', 'violet']) {
    for (const mode of modes) {
      const id = `${theme}/${mode}`
      const { ctx, p } = await open('candidate', theme, mode, 'focus')
      const n = await p.evaluate(() => {
        const sel =
          'button, input:not([type=hidden]):not(.sr-only), select, textarea, a[href], [role="tab"], label:has(> input.sr-only), label:has(input.peer)'
        const els = [...document.querySelectorAll(sel)].filter(
          (e) => e.getBoundingClientRect().width > 0
        )
        els.forEach((e, i) => e.setAttribute('data-click', String(i)))
        return els.length
      })
      await ctx.close()
      for (let i = 0; i < n; i++) {
        const { ctx: c, p: q } = await open('candidate', theme, mode, 'focus')
        const loc = q.locator(`[data-click="${i}"]`)
        // re-tag (fresh page)
        await q.evaluate(() => {
          const sel =
            'button, input:not([type=hidden]):not(.sr-only), select, textarea, a[href], [role="tab"], label:has(> input.sr-only), label:has(input.peer)'
          const els = [...document.querySelectorAll(sel)].filter(
            (e) => e.getBoundingClientRect().width > 0
          )
          els.forEach((e, k) => e.setAttribute('data-click', String(k)))
        })
        try {
          await loc.click({ timeout: 3000 })
        } catch (e) {
          await c.close()
          continue
        }
        await q.waitForTimeout(60)
        const r = await q.evaluate(inPageAfterClick)
        const indicator = r.related.filter((x) => !x.activeFrame)
        // AC-04 judgement: indicator iff :focus-visible
        const ok = r.tag === 'BODY' || indicator.length > 0 === r.fv
        check(
          'AC-04',
          `${id} click #${i} ${r.tag}${r.type ? '[' + r.type + ']' : ''} "${r.text || r.aria || ''}" fv=${r.fv}`,
          ok,
          r
        )
        await c.close()
      }
    }
  }
  // explicit exceptions: ColorPicker swatch (selected = primary frame), DRP calendar trigger
  for (const theme of ['default', 'violet']) {
    for (const mode of modes) {
      const id = `${theme}/${mode}`
      const { ctx, p } = await open('candidate', theme, mode, 'range-cal')
      await p.click('[data-acc="drp-cal"] button')
      await p.waitForTimeout(100)
      const t = await p.evaluate(() => {
        const A = window.__acc
        const b = document.querySelector('[data-acc="drp-cal"] button')
        const cs = getComputedStyle(b)
        return {
          open: !!document.querySelector('[role="dialog"], [role="grid"]'),
          o: [cs.outlineStyle, cs.outlineWidth, cs.outlineOffset],
          color: A.rgba(cs.outlineColor),
          ring: A.rgba(`hsl(${A.v('--ring', b)})`),
        }
      })
      check(
        'AC-10',
        `${id} DRP calendar trigger frame while open`,
        t.open &&
          t.o[0] === 'solid' &&
          t.o[1] === '2px' &&
          t.o[2] === '0px' &&
          near(t.color, t.ring, 1),
        t
      )
      await p.keyboard.press('Escape')
      await p.waitForTimeout(100)
      const t2 = await p.evaluate(() => {
        const b = document.querySelector('[data-acc="drp-cal"] button')
        return {
          open: !!document.querySelector('[role="grid"]'),
          o: getComputedStyle(b).outlineStyle,
          fv: b.matches(':focus-visible'),
          focused: document.activeElement === b,
        }
      })
      check(
        'AC-10',
        `${id} DRP calendar trigger no frame after close (unless focus-visible)`,
        !t2.open && (t2.o === 'none' || t2.fv),
        t2
      )
      await ctx.close()
      // input variant: active field frame
      const { ctx: c3, p: p3 } = await open('candidate', theme, mode, 'range-input')
      await p3.click('[data-acc="drp-input"] input')
      await p3.waitForTimeout(100)
      const t3 = await p3.evaluate(() => {
        const A = window.__acc
        return [...document.querySelectorAll('[data-acc="drp-input"] input')].map((i) => {
          const cs = getComputedStyle(i)
          return {
            o: [cs.outlineStyle, cs.outlineWidth, cs.outlineOffset],
            c: A.rgba(cs.outlineColor),
            ring: A.rgba(`hsl(${A.v('--ring', i)})`),
          }
        })
      })
      check(
        'AC-10',
        `${id} DRP input: editing field framed`,
        t3[0].o.join() === 'solid,2px,0px' && near(t3[0].c, t3[0].ring, 1),
        t3
      )
      await c3.close()
    }
  }
}

async function colorPicker() {
  for (const theme of ['default', 'violet', 'neutral'])
    for (const mode of modes) {
      const id = `${theme}/${mode}`
      const { ctx, p } = await open('candidate', theme, mode, 'focus')
      // open the picker: the trigger is the first button inside the ColorPicker wrapper (hex field nearby)
      const opened = await p.evaluate(() => {
        const hex = [...document.querySelectorAll('input')].find((i) =>
          /^#?[0-9A-F]{6}$/i.test(i.value)
        )
        let n = hex
        for (let k = 0; k < 4 && n; k++) {
          n = n.parentElement
          const b = n?.querySelector('button')
          if (b) {
            b.setAttribute('data-cp-trigger', '1')
            return true
          }
        }
        return false
      })
      if (!opened) {
        check('AC-10', `${id} ColorPicker trigger found`, false, null)
        await ctx.close()
        continue
      }
      await p.click('[data-cp-trigger]')
      await p.waitForTimeout(150)
      const sw = await p.evaluate(() => {
        const A = window.__acc
        const sws = [...document.querySelectorAll('button.rounded-full')]
        return sws.map((b) => {
          const cs = getComputedStyle(b)
          return {
            o: [cs.outlineStyle, cs.outlineWidth, cs.outlineOffset],
            c: A.rgba(cs.outlineColor),
            primary: A.rgba(`hsl(${A.v('--primary', b)})`),
            ring: A.rgba(`hsl(${A.v('--ring', b)})`),
            label: b.getAttribute('aria-label') ?? b.title,
          }
        })
      })
      const selected = sw.filter((s) => s.o[0] === 'solid')
      check(
        'AC-10',
        `${id} ColorPicker: exactly one selected swatch framed 2px primary`,
        sws(selected),
        { selected, n: sw.length }
      )
      function sws(sel) {
        return sel.length === 1 && sel[0].o[1] === '2px' && near(sel[0].c, sel[0].primary, 1)
      }
      // click another swatch: now that one is selected; mouse click => primary, not ring-focus
      if (sw.length > 1) {
        const idx = await p.evaluate(() => {
          const sws = [...document.querySelectorAll('button.rounded-full')]
          const k = sws.findIndex((b) => getComputedStyle(b).outlineStyle === 'none')
          sws[k].setAttribute('data-sw', '1')
          return k
        })
        await p.click('[data-sw]')
        await p.waitForTimeout(100)
        const after = await p.evaluate(() => {
          const A = window.__acc
          const b = document.querySelector('[data-sw]')
          if (!b) return { gone: true }
          const cs = getComputedStyle(b)
          return {
            o: [cs.outlineStyle, cs.outlineWidth, cs.outlineOffset],
            c: A.rgba(cs.outlineColor),
            primary: A.rgba(`hsl(${A.v('--primary', b)})`),
            fv: b.matches(':focus-visible'),
          }
        })
        check(
          'AC-04/10',
          `${id} ColorPicker clicked swatch: primary frame (exception)`,
          after.gone || (after.o[0] === 'solid' && near(after.c, after.primary, 1) && !after.fv),
          { idx, after }
        )
      }
      await ctx.close()
    }
}

async function errorBorder() {
  for (const theme of themes)
    for (const mode of modes) {
      const id = `${theme}/${mode}`
      const { ctx, p } = await open('candidate', theme, mode, 'focus')
      const seen = new Set()
      for (let i = 0; i < 160; i++) {
        await p.keyboard.press('Tab')
        const r = await p.evaluate(() => {
          const A = window.__acc
          const f = document.activeElement
          if (!f || f === document.body) return null
          // the error box: focused element or nearest ancestor carrying border-destructive
          let box = f
          for (
            let k = 0;
            k < 4 && box && !/border-destructive/.test(box.getAttribute('class') ?? '');
            k++
          )
            box = box.parentElement
          if (!box || !/border-destructive/.test(box.getAttribute('class') ?? ''))
            return { skip: true }
          // the element drawing the outline
          let ind = null
          for (const el of [
            f,
            ...(f.parentElement ? [f.parentElement, f.parentElement.parentElement] : []),
          ]) {
            if (el && getComputedStyle(el).outlineStyle === 'solid') {
              ind = el
              break
            }
          }
          const bcs = getComputedStyle(box)
          return {
            text: (f.getAttribute('placeholder') ?? f.textContent ?? '').trim().slice(0, 16),
            tag: f.tagName,
            border: A.rgba(bcs.borderTopColor),
            destructive: A.rgba(`hsl(${A.v('--destructive', box)})`),
            outline: ind ? A.rgba(getComputedStyle(ind).outlineColor) : null,
            ring: A.rgba(`hsl(${A.v('--ring', f)})`),
            fv: f.matches(':focus-visible'),
          }
        })
        if (r === null) break
        if (r.skip) continue
        const key = r.tag + r.text
        if (seen.has(key)) continue
        seen.add(key)
        check(
          'AC-05',
          `${id} error ${r.tag} "${r.text}"`,
          near(r.border, r.destructive, 1) && r.outline && near(r.outline, r.ring, 1),
          r
        )
      }
      check('AC-05', `${id} error fields reached`, seen.size >= 8, [...seen])
      await ctx.close()
    }
}

async function transition() {
  // focus frame must be complete in the first frame (no transition-all fade)
  for (const theme of ['default']) {
    const { ctx, p } = await open('candidate', theme, 'light', 'focus', '', { transitions: true })
    const targets = ['btn-primary', 'copy', 'btn-link', 'copy-link']
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press('Tab')
      const r = await p.evaluate(
        () =>
          new Promise((res) =>
            requestAnimationFrame(() => {
              const f = document.activeElement
              const cs = getComputedStyle(f)
              res({
                acc: f.closest('[data-acc]')?.getAttribute('data-acc'),
                w: cs.outlineWidth,
                off: cs.outlineOffset,
                style: cs.outlineStyle,
                tp: cs.transitionProperty,
              })
            })
          )
      )
      if (targets.includes(r.acc))
        check(
          'Design3.1/AC-01',
          `focus frame complete in first frame: ${r.acc}`,
          r.style === 'solid' && r.w === '2px' && r.off === '2px',
          r
        )
    }
    // Tabs trigger
    await ctx.close()
  }
}

decoder = await browser.newPage()
const suites = { sidebar, rail, navbar, links, today, mouse, colorPicker, errorBorder, transition }
for (const [name, fn] of Object.entries(suites)) {
  if (only && !only.includes(name)) continue
  const t0 = Date.now()
  await fn()
  console.error(`[suite] ${name} ${((Date.now() - t0) / 1000).toFixed(0)}s`)
}
await browser.close()
for (const s of Object.values(servers)) s.server.close()
const byAc = {}
for (const c of checks) {
  byAc[c.ac] ??= { pass: 0, fail: 0 }
  byAc[c.ac][c.ok ? 'pass' : 'fail']++
}
console.log(
  JSON.stringify(
    { byAc, failures: checks.filter((c) => !c.ok).map((c) => `${c.ac} ${c.id}`) },
    null,
    1
  )
)
if (out) fs.writeFileSync(out, JSON.stringify(checks, null, 1))
process.exitCode = checks.some((c) => !c.ok) ? 1 : 0
