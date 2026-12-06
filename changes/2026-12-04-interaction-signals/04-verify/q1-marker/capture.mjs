#!/usr/bin/env node
/**
 * Side-by-side screenshots for open question Q1 of
 * changes/2026-12-04-interaction-signals: which color should the "you are
 * here" bar of Sidebar, the AdminLayout rail and Navbar have?
 *
 *   A   `primary` — what the package ships (ink in the default theme)
 *   A′  `ring`    — ochre in the default theme. NOT product code: produced
 *                   here by one CSS rule added to the page after load
 *                   (A_PRIME_CSS below).
 *
 * Q1 was decided for A (revision 2, 2026-12-05); A′ is still produced so the
 * page keeps the comparison it was decided on, labelled as not adopted. Since
 * S4b the Navbar's bar lies on the Navbar's bottom edge (tab style): for the
 * Navbar the script also checks, in the pixels, that the bar ends on that
 * edge, and records where the text and the link box are. The Navbar is also
 * photographed in the five built-in presets, light and dark (A only).
 *
 * Builds one small consumer app (harness/) once and photographs each page in
 * the default theme, light and dark, in both directions — at rest and with
 * keyboard focus on the active item.
 *
 * HOW IT STAYS HONEST
 *
 * - The package under test is the packed tarball of this checkout, unpacked
 *   as a real node_modules/@arkite-ui/core in a throwaway app outside the
 *   repo (the approach of scripts/verify-tree-shaking.mjs and of the soot
 *   evidence). Peers are symlinked from this repo's node_modules.
 * - Focus is produced by real Tab presses, never by forcing a CSS state.
 * - Before a screenshot is kept, the bar is found in its pixels: the script
 *   fails unless a strip of the expected color, 2 CSS px thick, is painted
 *   where the pseudo-element's geometry says it is, with at least 3:1
 *   contrast against the pixels next to it. A page that silently lost its
 *   bar cannot produce a screenshot.
 *
 * Usage (from the repository root, after `pnpm build`):
 *
 *   node changes/2026-12-04-interaction-signals/04-verify/q1-marker/capture.mjs
 *
 *   --keep   keep the throwaway app and print its path
 *
 * Output, next to this file:
 *   screenshots/<a|a-prime>/<light|dark>/<shot>.png
 *   measurements.json   what was measured in each screenshot
 *   index.html          the comparison page
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import tailwindcss from '@tailwindcss/vite'
import { chromium } from 'playwright'
import * as prettier from 'prettier'
import { build } from 'vite'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, '../../../..')
const HARNESS = path.join(HERE, 'harness')
const PACKAGE_NAME = '@arkite-ui/core'
const SCALE = 2
const MODES = ['light', 'dark']
const EXTRA_LINKS = ['tw-animate-css', 'react-dom']
const STILL_CSS =
  '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;' +
  'transition-duration:0s!important;transition-delay:0s!important;caret-color:transparent!important}'

/** Direction A′, in one rule: every bar the package draws, repainted in `ring`. */
const A_PRIME_CSS = '[class~="before:border-primary"]::before{border-color:hsl(var(--ring))}'

const VARIANTS = {
  a: { label: 'A', token: 'primary', css: null },
  'a-prime': { label: 'A′（已不採用）', token: 'ring', css: A_PRIME_CSS },
}

const CURRENT = '[aria-current="page"]'

/** Built-in presets for the Navbar-only shots (`applyTheme()` in the harness). */
const PRESETS = ['default', 'violet', 'neutral', 'ocean', 'forest']

/** The two Navbar bars; `navbar` asks for the edge, text and link-box checks. */
const NAVBAR_BARS = [
  { selector: `[data-ev-navbar="links"] ${CURRENT}`, edge: 'bottom', navbar: true },
  { selector: '[data-ev-active-item]', edge: 'bottom', navbar: true },
]

/**
 * `bars` lists the elements that must draw a bar and on which edge. `focus`
 * is the element to reach with Tab before the screenshot. `clip` crops the
 * saved image (CSS px); the viewport stays wide enough for the layout's
 * breakpoints.
 */
const SHOTS = [
  {
    id: '01-sidebar-expanded',
    page: 'sidebar-expanded',
    title: 'Sidebar（展開）',
    viewport: { width: 560, height: 400 },
    bars: [{ selector: CURRENT, edge: 'start' }],
  },
  {
    id: '02-sidebar-collapsed',
    page: 'sidebar-collapsed',
    title: 'Sidebar（收合）',
    viewport: { width: 360, height: 400 },
    bars: [{ selector: CURRENT, edge: 'start' }],
  },
  {
    id: '03-admin-layout',
    page: 'admin-layout',
    title: 'AdminLayout（classic 側欄）',
    viewport: { width: 1100, height: 480 },
    clip: { x: 0, y: 0, width: 720, height: 480 },
    bars: [{ selector: CURRENT, edge: 'start' }],
  },
  {
    id: '04-admin-rail',
    page: 'admin-rail',
    title: 'AdminLayout（收合的導覽列，sidebarVariant="rail"）',
    viewport: { width: 1100, height: 480 },
    clip: { x: 0, y: 0, width: 720, height: 480 },
    bars: [{ selector: CURRENT, edge: 'start' }],
  },
  {
    id: '05-navbar',
    page: 'navbar',
    title: 'Navbar（上：NavbarLink；下：NavbarItem 包 NavbarLink，只有一條）',
    viewport: { width: 720, height: 152 },
    bars: NAVBAR_BARS,
    noBar: [`[data-ev-navbar="items"] ${CURRENT}`],
  },
].flatMap((shot) => [
  shot,
  {
    ...shot,
    id: `${shot.id}-focus`,
    title: `${shot.title} — 鍵盤聚焦在作用中項`,
    focus: shot.bars[0].selector.replace('[data-ev-active-item]', CURRENT),
  },
])

/** The Navbar page in each built-in preset, applied with `applyTheme()`. A only. */
const PRESET_SHOTS = PRESETS.map((preset, i) => ({
  id: `${String(6 + i).padStart(2, '0')}-navbar-${preset}`,
  page: 'navbar',
  preset,
  title: `Navbar，preset ${preset}（applyTheme）`,
  viewport: { width: 720, height: 152 },
  bars: NAVBAR_BARS,
  noBar: [`[data-ev-navbar="items"] ${CURRENT}`],
  variants: ['a'],
}))

const ALL_SHOTS = [...SHOTS, ...PRESET_SHOTS]

// ---------------------------------------------------------------------------
// Throwaway consumer app
// ---------------------------------------------------------------------------

function run(cmd, args, cwd) {
  try {
    return execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
  } catch (e) {
    throw new Error(`${cmd} ${args.join(' ')} failed:\n${e.stderr || e.stdout || e.message}`)
  }
}

function packWorkingTree(work) {
  if (!fs.existsSync(path.join(REPO, 'dist', 'index.js'))) {
    throw new Error('dist/index.js not found — run `pnpm build` first')
  }
  const packDir = path.join(work, 'pack')
  fs.mkdirSync(packDir)
  run('pnpm', ['pack', '--pack-destination', packDir], REPO)
  const packed = fs.readdirSync(packDir).filter((f) => f.endsWith('.tgz'))
  if (packed.length !== 1) throw new Error(`expected one tarball, got ${packed.length}`)
  return path.join(packDir, packed[0])
}

function unpack(tarball, work, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  const unpackDir = path.join(work, 'unpack')
  fs.mkdirSync(unpackDir)
  run('tar', ['-xzf', tarball, '-C', unpackDir])
  const roots = fs.readdirSync(unpackDir)
  if (roots.length !== 1) throw new Error(`unexpected tarball layout: ${roots.join(', ')}`)
  if (fs.existsSync(path.join(unpackDir, roots[0], 'changes'))) {
    throw new Error('the tarball contains changes/ — evidence must not ship')
  }
  fs.renameSync(path.join(unpackDir, roots[0]), dest)
}

/** Short hash of HEAD, flagged when product files differ from it. */
function workingTreeCommit() {
  const hash = run('git', ['rev-parse', '--short', 'HEAD'], REPO).trim()
  const dirty = run('git', ['status', '--porcelain', '--', '.', ':!changes'], REPO).trim()
  return dirty ? `${hash} + uncommitted changes` : hash
}

function linkDependencies(pkg, nodeModules) {
  const names = new Set([
    ...Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies }),
    ...EXTRA_LINKS,
  ])
  const missing = []
  for (const name of names) {
    const installed = path.join(REPO, 'node_modules', name)
    if (!fs.existsSync(installed)) {
      missing.push(name)
      continue
    }
    const link = path.join(nodeModules, name)
    if (fs.existsSync(link)) continue
    fs.mkdirSync(path.dirname(link), { recursive: true })
    fs.symlinkSync(fs.realpathSync(installed), link, 'dir')
  }
  return missing
}

async function buildApp(app) {
  const outDir = path.join(app, 'out')
  await build({
    root: path.join(app, 'harness'),
    configFile: false,
    logLevel: 'error',
    base: './',
    plugins: [tailwindcss()],
    esbuild: { jsx: 'automatic' },
    resolve: { dedupe: ['react', 'react-dom'] },
    build: { outDir, emptyOutDir: true, reportCompressedSize: false },
  })
  return outDir
}

function serve(dir) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = path.join(dir, pathname === '/' ? 'index.html' : pathname)
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
    fs.createReadStream(file).pipe(res)
  })
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }))
  })
}

// ---------------------------------------------------------------------------
// In-page readers
// ---------------------------------------------------------------------------

/** Runs in the page: where the bar of `selector` is, and what color it should be. */
function describeBar({ selector, edge, navbar }) {
  const rgb = (color) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }
  const token = (name) => {
    const probe = document.createElement('span')
    probe.style.color = `hsl(var(--${name}))`
    document.body.appendChild(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return rgb(color)
  }
  const matches = document.querySelectorAll(selector)
  if (matches.length !== 1) return { error: `${selector}: ${matches.length} elements, expected 1` }
  const element = matches[0]
  const pseudo = getComputedStyle(element, '::before')
  if (pseudo.content === 'none') return { error: `${selector} draws no ::before` }
  const host = element.getBoundingClientRect()
  const px = parseFloat
  // The element that paints the focus frame: the item itself, or — for a
  // NavbarLink since revision 3 (Q14) — the span around its content.
  const framer =
    [element, ...element.querySelectorAll('*')].find(
      (el) => getComputedStyle(el).outlineStyle !== 'none'
    ) ?? element
  const outline = getComputedStyle(framer)
  const frameBox = framer.getBoundingClientRect()
  const frameWidth = parseFloat(outline.outlineWidth) + parseFloat(outline.outlineOffset)
  // Navbar: where the bar ends against the Navbar's border box, where the
  // link's text is painted and how big the link (its click target) is.
  let geometry
  if (navbar) {
    const header = element.closest('header').getBoundingClientRect()
    const link = element.matches('a') ? element : element.querySelector('a')
    const range = document.createRange()
    range.selectNodeContents(document.createTreeWalker(link, NodeFilter.SHOW_TEXT).nextNode())
    const text = range.getBoundingClientRect()
    const linkBox = link.getBoundingClientRect()
    geometry = {
      navbarHeight: header.height,
      navbarBottom: header.bottom,
      // Relative to the Navbar's top edge.
      textTop: text.top - header.top,
      textBottom: text.bottom - header.top,
      link: { top: linkBox.top - header.top, width: linkBox.width, height: linkBox.height },
    }
  }
  return {
    selector,
    edge,
    geometry,
    host: { x: host.x, y: host.y, width: host.width, height: host.height },
    bar: {
      x: host.x + px(pseudo.left),
      y: host.y + px(pseudo.top),
      width: px(pseudo.width),
      height: px(pseudo.height),
    },
    color: rgb(edge === 'bottom' ? pseudo.borderBottomColor : pseudo.borderInlineStartColor),
    tokens: { primary: token('primary'), ring: token('ring') },
    ariaCurrent: (
      element.closest('[aria-current]') ?? element.querySelector('[aria-current]')
    )?.getAttribute('aria-current'),
    focused: element.matches(':focus-visible') || !!element.querySelector(':focus-visible'),
    outline:
      `${outline.outlineStyle} ${outline.outlineWidth} ${outline.outlineColor} offset ${outline.outlineOffset}` +
      ` on <${framer.tagName.toLowerCase()}>, outer edge y ${(frameBox.top - frameWidth).toFixed(2)}` +
      `–${(frameBox.bottom + frameWidth).toFixed(2)} (viewport)`,
  }
}

/**
 * Runs in a blank page: reads the screenshot's own pixels around a bar.
 * Returns the color at the bar's center, the length of the run of that color
 * across and along the bar (device px), and the color just beside the bar.
 */
async function measurePixels({ base64, bar, host, edge, scale }) {
  const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob()
  const bitmap = await createImageBitmap(blob)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0)
  const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height)
  const at = (x, y) => {
    const i = (y * bitmap.width + x) * 4
    return [data[i], data[i + 1], data[i + 2]]
  }
  const same = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]))) <= 2
  const cx = Math.floor((bar.x + bar.width / 2) * scale)
  const cy = Math.floor((bar.y + bar.height / 2) * scale)
  const center = at(cx, cy)
  // An edge bar's run stops at the item's own box: under A′ the focus outline
  // right outside it has the bar's color and is not part of the bar. A bottom
  // bar is not bounded — a Navbar item sits at a half-pixel y and the browser
  // paints its bar snapped half a pixel away from the laid-out box; the
  // Navbar link's focus frame (since revision 3 drawn by the span around its
  // text, in the ring color) is above the bar, not next to it.
  const inHost = (x, y) =>
    x >= 0 &&
    y >= 0 &&
    x < bitmap.width &&
    y < bitmap.height &&
    (edge === 'bottom' ||
      (x >= Math.round(host.x * scale) &&
        y >= Math.round(host.y * scale) &&
        x < Math.round((host.x + host.width) * scale) &&
        y < Math.round((host.y + host.height) * scale)))
  const runLength = (dx, dy) => {
    let n = 1
    for (const sign of [-1, 1]) {
      let x = cx + sign * dx
      let y = cy + sign * dy
      while (inHost(x, y) && same(at(x, y), center)) {
        n++
        x += sign * dx
        y += sign * dy
      }
    }
    return n
  }
  // Beside the bar: 4 CSS px into the item for an edge bar (clear of its
  // content); for a bottom bar 4 CSS px above it — the Navbar's own surface,
  // clear of the text. (Below the bar is no longer the Navbar: the bar is on
  // its bottom edge.)
  const beside =
    edge === 'bottom'
      ? at(cx, Math.floor((bar.y - 4) * scale))
      : at(Math.floor((bar.x + bar.width + 4) * scale), cy)
  // The bar's last painted row, going down from its center (device px).
  let lastRow = cy
  while (lastRow + 1 < bitmap.height && same(at(cx, lastRow + 1), center)) lastRow++
  return {
    center,
    across: runLength(1, 0),
    along: runLength(0, 1),
    beside,
    paintedBottom: (lastRow + 1) / scale,
  }
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const distance = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))
const css = (rgb) => `rgb(${rgb.join(', ')})`

/** Throws unless the bar is painted as described; returns what was measured. */
function checkBar(where, described, pixels, variant) {
  const fail = (message) => {
    throw new Error(
      `${where} ${described.selector}: ${message}\n` +
        `  item ${JSON.stringify(described.host)}\n  bar ${JSON.stringify(described.bar)}\n` +
        `  pixels ${JSON.stringify(pixels)}`
    )
  }
  const expected = described.tokens[variant.token]
  if (distance(described.color, expected) > 1) {
    fail(`bar color ${css(described.color)} is not --${variant.token} ${css(expected)}`)
  }
  if (distance(pixels.center, expected) > 2) {
    fail(`painted ${css(pixels.center)} at the bar, expected ${css(expected)}`)
  }
  const vertical = described.edge !== 'bottom'
  // `across` is the bar's thickness, `along` its length — swapped for a bottom bar.
  const thickness = (vertical ? pixels.across : pixels.along) / SCALE
  const length = (vertical ? pixels.along : pixels.across) / SCALE
  const laidOut = vertical ? described.bar.height : described.bar.width
  if (thickness !== 2) fail(`bar is ${thickness}px thick, expected 2`)
  if (Math.abs(length - laidOut) > 1) fail(`bar is ${length}px long, laid out as ${laidOut}`)
  const ratio = contrast(pixels.center, pixels.beside)
  if (ratio < 3) fail(`contrast ${ratio.toFixed(2)}:1 against ${css(pixels.beside)}`)
  if (described.ariaCurrent !== 'page') fail(`aria-current is ${described.ariaCurrent}`)
  const g = described.geometry
  if (g) {
    const laidOutGap = g.navbarBottom - (described.bar.y + described.bar.height)
    const paintedGap = g.navbarBottom - pixels.paintedBottom
    if (Math.abs(laidOutGap) > 1) fail(`bar ends ${laidOutGap}px above the Navbar's bottom edge`)
    if (Math.abs(paintedGap) > 1) fail(`bar is painted ${paintedGap}px above the Navbar's edge`)
    if (described.bar.y - (g.textBottom + g.navbarBottom - g.navbarHeight) < 8) {
      fail('bar is less than 8px below the text')
    }
  }
  return {
    element: described.selector,
    edge: described.edge,
    color: css(pixels.center),
    thickness,
    length,
    itemSize: `${described.host.width}×${described.host.height}`,
    surface: css(pixels.beside),
    contrast: Number(ratio.toFixed(2)),
    ...(g
      ? {
          navbarHeight: g.navbarHeight,
          edgeGap: Number((g.navbarBottom - pixels.paintedBottom).toFixed(2)),
          textTop: g.textTop,
          textBottom: g.textBottom,
          link: `${g.link.width}×${g.link.height} at y ${g.link.top}`,
        }
      : {}),
    ...(described.focused ? { outline: described.outline } : {}),
  }
}

async function tabTo(page, selector) {
  for (let presses = 0; presses < 40; presses++) {
    await page.keyboard.press('Tab')
    const state = await page.evaluate((sel) => {
      const target = document.querySelector(sel)
      return document.activeElement === target ? target.matches(':focus-visible') : null
    }, selector)
    if (state === true) return
    if (state === false) throw new Error(`${selector} has focus but is not :focus-visible`)
  }
  throw new Error(`Tab did not reach ${selector}`)
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const { values: args } = parseArgs({ options: { keep: { type: 'boolean', default: false } } })

const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'arkite-q1-marker-')))
const meta = { captured: new Date().toISOString().slice(0, 10), shots: {} }
let browser

try {
  const app = path.join(work, 'app')
  const nodeModules = path.join(app, 'node_modules')
  const pkgDir = path.join(nodeModules, PACKAGE_NAME)
  unpack(packWorkingTree(work), work, pkgDir)
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
  const missing = linkDependencies(pkg, nodeModules)
  if (missing.length) throw new Error(`not installed in this repo: ${missing.join(', ')}`)
  fs.cpSync(HARNESS, path.join(app, 'harness'), { recursive: true })
  meta.package = `${pkg.name}@${pkg.version}`
  meta.commit = workingTreeCommit()

  const outDir = await buildApp(app)
  const { server, port } = await serve(outDir)
  browser = await chromium.launch()
  meta.chromium = browser.version()
  const reader = await (await browser.newContext()).newPage()

  try {
    fs.rmSync(path.join(HERE, 'screenshots'), { recursive: true, force: true })
    for (const [variantId, variant] of Object.entries(VARIANTS)) {
      for (const mode of MODES) {
        const shotDir = path.join(HERE, 'screenshots', variantId, mode)
        fs.mkdirSync(shotDir, { recursive: true })
        for (const shot of ALL_SHOTS) {
          if (shot.variants && !shot.variants.includes(variantId)) continue
          const where = `${variantId}/${mode}/${shot.id}`
          const context = await browser.newContext({
            viewport: shot.viewport,
            deviceScaleFactor: SCALE,
            colorScheme: 'light', // dark is the `.dark` class, not the media query
            reducedMotion: 'reduce',
          })
          const page = await context.newPage()
          const errors = []
          page.on('pageerror', (e) => errors.push(e.message))
          await page.addInitScript((still) => {
            const sheet = new CSSStyleSheet()
            sheet.replaceSync(still)
            document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
          }, STILL_CSS)
          const preset = shot.preset ? `&preset=${shot.preset}` : ''
          await page.goto(
            `http://127.0.0.1:${port}/index.html?page=${shot.page}&mode=${mode}${preset}`
          )
          await page.waitForSelector(`[data-ev-page="${shot.page}"] ${CURRENT}`)
          await page.evaluate(() => document.fonts.ready)
          if (variant.css) await page.addStyleTag({ content: variant.css })
          if (shot.focus) await tabTo(page, shot.focus)
          await page.evaluate(
            () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          )
          if (errors.length) throw new Error(`${where}: page error: ${errors[0]}`)

          const clip = shot.clip ?? { x: 0, y: 0, ...shot.viewport }
          const png = await page.screenshot({ clip })
          const base64 = png.toString('base64')

          const measured = []
          for (const bar of shot.bars) {
            const described = await page.evaluate(describeBar, bar)
            if (described.error) throw new Error(`${where}: ${described.error}`)
            const pixels = await reader.evaluate(measurePixels, {
              base64,
              bar: described.bar,
              host: described.host,
              edge: bar.edge,
              scale: SCALE,
            })
            measured.push(checkBar(where, described, pixels, variant))
          }
          for (const selector of shot.noBar ?? []) {
            const content = await page.evaluate(
              (sel) => getComputedStyle(document.querySelector(sel), '::before').content,
              selector
            )
            if (content !== 'none') throw new Error(`${where}: ${selector} draws a second bar`)
          }
          // Every other item on the page must be bare.
          const stray = await page.evaluate(
            (marked) =>
              [...document.querySelectorAll('button, a, header div')].filter(
                (el) =>
                  !marked.some((sel) => el.matches(sel)) &&
                  getComputedStyle(el, '::before').content !== 'none'
              ).length,
            shot.bars.map((bar) => bar.selector)
          )
          if (stray) throw new Error(`${where}: ${stray} inactive element(s) draw a ::before`)

          fs.writeFileSync(path.join(shotDir, `${shot.id}.png`), png)
          meta.shots[where] = measured
          console.log(
            `  ✓ ${where}  ${measured.map((m) => `${m.color} ${m.thickness}×${m.length}px ${m.contrast}:1`).join(' | ')}`
          )
          await context.close()
        }
      }
    }
  } finally {
    server.close()
  }

  await writeOutputs()
  console.log(`\nWrote ${path.relative(REPO, path.join(HERE, 'index.html'))}`)
} finally {
  await browser?.close()
  if (args.keep) console.log(`kept ${work}`)
  else fs.rmSync(work, { recursive: true, force: true })
}

// ---------------------------------------------------------------------------
// Outputs
// ---------------------------------------------------------------------------

async function writeOutputs() {
  const options = (await prettier.resolveConfig(path.join(HERE, 'index.html'))) ?? {}
  const write = async (name, text) => {
    const file = path.join(HERE, name)
    fs.writeFileSync(file, await prettier.format(text, { ...options, filepath: file }))
  }
  await write('measurements.json', JSON.stringify(meta))

  const escape = (text) =>
    text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const cell = (variantId, mode, shot) => {
    if (shot.variants && !shot.variants.includes(variantId)) {
      return '<figure><figcaption>（只出 A）</figcaption></figure>'
    }
    const src = `screenshots/${variantId}/${mode}/${shot.id}.png`
    const { width } = shot.clip ?? shot.viewport
    const measured = meta.shots[`${variantId}/${mode}/${shot.id}`]
      .map(
        (m) =>
          `${m.color}，${m.thickness}×${m.length}px，對旁邊底色 ${m.contrast}:1` +
          (m.navbarHeight
            ? `；下緣距 Navbar 底緣 ${m.edgeGap}px，Navbar 高 ${m.navbarHeight}px，` +
              `文字 y ${m.textTop}–${m.textBottom}，連結 ${m.link}`
            : '')
      )
      .join('<br />')
    return `<figure>
      <a href="${src}"><img src="${src}" width="${width}" alt="${escape(shot.title)}，${VARIANTS[variantId].label}，${mode}" loading="lazy" /></a>
      <figcaption>${measured}</figcaption>
    </figure>`
  }
  const sections = ALL_SHOTS.map(
    (shot) => `<section id="${shot.id}">
      <h2>${escape(shot.title)}</h2>
      ${MODES.map(
        (mode) => `<div class="row">
          <div class="mode">${mode}</div>
          ${Object.keys(VARIANTS)
            .map((variantId) => cell(variantId, mode, shot))
            .join('\n')}
        </div>`
      ).join('\n')}
    </section>`
  ).join('\n')

  await write(
    'index.html',
    `<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>互動訊號：目前位置標記（Q1 已定 A；Navbar 標記貼底緣）</title>
    <style>
      body { margin: 0; padding: 24px 32px 64px; font: 14px/1.6 system-ui, sans-serif; color: #222; background: #f3f3f1; }
      h1 { font-size: 20px; margin: 0 0 8px; }
      h2 { font-size: 15px; margin: 40px 0 8px; }
      p, li { max-width: 80ch; }
      code { font: 12px ui-monospace, monospace; background: #e6e5e1; padding: 1px 4px; border-radius: 3px; }
      nav a { margin-right: 12px; white-space: nowrap; }
      .head, .row { display: grid; grid-template-columns: 48px 1fr 1fr; gap: 16px; align-items: start; }
      .head { position: sticky; top: 0; background: #f3f3f1; padding: 8px 0; font-weight: 600; z-index: 1; border-bottom: 1px solid #d5d4cf; }
      .row { margin-top: 12px; }
      .mode { color: #666; padding-top: 4px; }
      figure { margin: 0; min-width: 0; }
      img { display: block; max-width: 100%; height: auto; border: 1px solid #d5d4cf; }
      figcaption { font: 12px ui-monospace, monospace; color: #555; margin-top: 4px; }
    </style>
  </head>
  <body>
    <h1>互動訊號：「目前位置」標記（Q1 已定案為 A；A′ 不採用）</h1>
    <p>
      <strong>revision 2（2026-12-05）</strong>：Wilson 裁決 Q1 採方向 A（墨色），A′
      已不採用，右欄只保留作為當時裁決的對照。Navbar 的標記改貼 Navbar 底緣（tab 式，S4b）：
      <code>NavbarContent</code> 與其中的項目撐滿 Navbar 高度，標記疊在底邊線上；文字位置不變，
      連結的點擊範圍延伸到 Navbar 的內容高度。Navbar 另以 <code>applyTheme()</code> 在五個內建 preset
      各拍 light 與 dark（只出 A）。
    </p>
    <p>
      預設主題（松煙），light 與 dark。左欄 <strong>A</strong> 是套件現在的行為：2px 標記用
      <code>primary</code> 色。右欄 <strong>A′</strong> 是同一份套件，截圖前在頁面加一條 CSS 把標記改成
      <code>ring</code> 色（<code>${escape(A_PRIME_CSS)}</code>），不是產品程式碼。兩欄只差這一個顏色。
    </p>
    <ul>
      <li>每個畫面有「靜止」與「鍵盤聚焦在作用中項」兩種狀態；聚焦是真的按 Tab。A′ 聚焦時標記與 focus 外框同色。</li>
      <li>Navbar 的連結（revision 3，Q14）：連結撐滿 Navbar 高度，focus 外框改由連結內包住文字的 <code>&lt;span&gt;</code> 畫元件庫的緊貼外框（2px、<code>ring</code> 色），不再是包住整個 Navbar 高、頂端被視窗切掉的瀏覽器預設外框。圖下的 outline 欄記錄畫框的元素與外框外緣的 y 範圍。</li>
      <li>圖片是 2 倍像素密度，點圖可看原檔。圖下的數字是從該截圖的像素量出來的：標記顏色、粗細 × 長度、對緊鄰底色的對比（Navbar 取標記上方 4px 的 Navbar 底色）。Navbar 另記標記下緣與 Navbar 底緣的距離（像素）、Navbar 高度、文字的 y 範圍與連結盒子（相對 Navbar 上緣，CSS px）。</li>
      <li>${meta.package}，${meta.commit}；Chromium ${meta.chromium}；${meta.captured}。重跑方式見 <code>capture.mjs</code> 檔頭。</li>
    </ul>
    <nav>${ALL_SHOTS.map((shot) => `<a href="#${shot.id}">${shot.id}</a>`).join('\n')}</nav>
    <div class="head"><div></div><div>A：<code>primary</code>（墨色）</div><div>A′：<code>ring</code>（赭色，已不採用）</div></div>
    ${sections}
  </body>
</html>
`
  )
}
