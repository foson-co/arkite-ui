#!/usr/bin/env node
/**
 * Visual evidence for changes/2026-12-04-default-theme-soot (AC-38, AC-39).
 *
 * Builds one small consumer app (harness/) three times and photographs a
 * fixed list of pages in each, in light and dark, at 1440×900:
 *
 *   baseline  @arkite-ui/core 0.23.1                      + styles.css
 *   default   the candidate (pnpm pack of this checkout)  + styles.css
 *   violet    the candidate                               + styles.css, then themes/violet.css
 *
 * Alongside each screenshot it records the computed color, background,
 * border colors, corner radii, outline color and box-shadow of every element
 * on the page. compare.mjs turns those records into the AC-39 verdict.
 *
 * HOW IT STAYS HONEST
 *
 * - The package under test is the packed tarball, unpacked as a real
 *   node_modules/@arkite-ui/core in a throwaway app outside the repo — the
 *   same approach as scripts/verify-tree-shaking.mjs. Its peers are symlinked
 *   from this repo's node_modules; nothing is installed from a registry.
 * - The three builds share the harness source byte for byte. Only the
 *   package and the stylesheet entry differ.
 * - Hover and focus are produced by a real pointer move and a real Tab key,
 *   never by forcing a CSS state.
 * - The clock is fixed, so "today" in the calendar does not move.
 * - Animations and transitions are set to zero duration so a screenshot
 *   cannot land mid-transition. That rule is identical in all three builds.
 *
 * Usage (from the repository root, after `pnpm build`):
 *
 *   node changes/2026-12-04-default-theme-soot/04-verify/evidence/capture.mjs \
 *     --baseline <arkite-ui-core-0.23.1.tgz | unpacked dir>
 *
 *   --candidate <tgz|dir>   use this instead of packing the working tree
 *   --only <build>          baseline | default | violet (repeatable)
 *   --page <id>             limit to some pages (repeatable)
 *   --keep                  keep the throwaway app and print its path
 *
 * Get the baseline tarball with `npm pack @arkite-ui/core@0.23.1`, or build
 * it from the tag: `git worktree add <dir> v0.23.1`, build, `pnpm pack`.
 *
 * Output, next to this file:
 *   screenshots/<build>/<mode>/<shot>.png
 *   computed/<build>.json.gz    (not committed; input of compare.mjs)
 *   index.html                  side-by-side gallery for the human review
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'

import tailwindcss from '@tailwindcss/vite'
import { chromium } from 'playwright'
import * as prettier from 'prettier'
import { build } from 'vite'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, '../../../..')
const HARNESS = path.join(HERE, 'harness')
const PACKAGE_NAME = '@arkite-ui/core'
const VIEWPORT = { width: 1440, height: 900 }
const FIXED_NOW = new Date('2026-12-04T10:00:00')
const MODES = ['light', 'dark']
const STILL_CSS =
  '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;' +
  'transition-duration:0s!important;transition-delay:0s!important;caret-color:transparent!important}'

// Linked into the throwaway app besides the package's own dependencies and
// peers. tw-animate-css is imported by the package's stylesheet; react-dom is
// a peer already but listed so a future peer cleanup cannot break the build.
const EXTRA_LINKS = ['tw-animate-css', 'react-dom']

const BUILDS = {
  baseline: { css: 'app.css', package: 'baseline', label: 'Baseline 0.23.1' },
  default: { css: 'app.css', package: 'candidate', label: 'Default theme' },
  violet: { css: 'app-violet.css', package: 'candidate', label: 'Default + violet.css' },
}

const BUTTON_VARIANTS = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'destructive',
  'gradient',
  'link',
]

/**
 * The shot list. `page` is a key of PAGES in harness/pages.jsx. A shot is a
 * full viewport unless `clip` names the element to crop to (used for the
 * per-variant hover and focus states, where only one element can be in that
 * state at a time). `scope` limits the computed-style record to one element
 * and its descendants; without it the whole document is recorded.
 */
const SHOTS = [
  { id: '01-orders', page: 'orders', title: 'Order page (prototype composition)' },
  { id: '02-cards', page: 'cards', title: 'Card and StatCard variants' },
  { id: '03-buttons', page: 'buttons', title: 'Button — all variants, at rest' },
  ...BUTTON_VARIANTS.map((variant) => ({
    id: `03-buttons-hover-${variant}`,
    page: 'buttons',
    title: `Button ${variant} — hover`,
    group: '03-buttons-hover',
    clip: `[data-ev-button="${variant}"]`,
    scope: `[data-ev-button="${variant}"]`,
    act: async (page) => {
      await page.hover(`[data-ev-button="${variant}"]`)
    },
  })),
  ...BUTTON_VARIANTS.map((variant, index) => ({
    id: `03-buttons-focus-${variant}`,
    page: 'buttons',
    title: `Button ${variant} — focus-visible`,
    group: '03-buttons-focus',
    clip: `[data-ev-button="${variant}"]`,
    scope: `[data-ev-button="${variant}"]`,
    act: async (page) => {
      // Tab from the top of the document: the variant row comes first.
      for (let i = 0; i <= index; i++) await page.keyboard.press('Tab')
      await assertFocused(page, `[data-ev-button="${variant}"]`)
    },
  })),
  {
    id: '04-form-input-focus',
    page: 'form',
    title: 'Form — Input focused by keyboard, Checkbox, Switch',
    act: async (page) => {
      await page.keyboard.press('Tab')
      await assertFocused(page, '[data-ev-focus="input"]')
    },
  },
  {
    id: '04-form-combobox-open',
    page: 'form',
    title: 'Form — Combobox open (see README: native Select)',
    act: async (page) => {
      await page.click('[data-ev-combobox] button')
      await page.waitForSelector('[role="option"], [cmdk-item]')
    },
  },
  { id: '05-data-table', page: 'data-table', title: 'DataTable — selected rows' },
  {
    id: '05-data-table-column-menu',
    page: 'data-table',
    title: 'DataTable — column menu, first item hovered',
    act: async (page) => {
      await page.click('button[aria-label="Toggle columns"]')
      await page.locator('button[aria-label="Toggle columns"] + div button').first().hover()
    },
  },
  { id: '06-tabs', page: 'tabs', title: 'Tabs (three variants), SegmentedControl, ViewToggle' },
  {
    id: '07-feedback',
    page: 'feedback',
    title: 'Alert, Badge, Toast — four statuses',
    act: async (page) => {
      // Four toasts plus the four alerts on the page.
      await page.waitForFunction(() => document.querySelectorAll('[role="alert"]').length >= 8)
    },
  },
  { id: '08-modal', page: 'modal', title: 'Modal' },
  { id: '09-popover', page: 'popover', title: 'Popover' },
  { id: '10-dropdown-menu', page: 'dropdown-menu', title: 'DropdownMenu' },
  { id: '11-sidebar', page: 'sidebar', title: 'Sidebar — active item' },
  { id: '12-calendar', page: 'calendar', title: 'Calendar and DatePicker' },
  {
    id: '13-charts',
    page: 'charts',
    title: 'Five chart colors, StatusDot',
    // The first version of this page drew no bars (a percentage height against
    // an auto-height parent) and nothing noticed: the bars were in the DOM, so
    // the computed-style comparison still paired them.
    check: async (page) => {
      const bars = await page.evaluate(() =>
        [...document.querySelectorAll('[data-ev-chart]')].map((el) => {
          const { width, height } = el.getBoundingClientRect()
          return {
            n: el.getAttribute('data-ev-chart'),
            width,
            height,
            background: getComputedStyle(el).backgroundColor,
          }
        })
      )
      if (bars.length !== 5) return `expected 5 chart bars, found ${bars.length}`
      const blank = bars.filter(
        (b) =>
          !(b.height >= 24 && b.width >= 24) ||
          ['rgba(0, 0, 0, 0)', 'transparent'].includes(b.background)
      )
      return blank.length
        ? `chart bar(s) not painted: ${blank.map((b) => `chart-${b.n} ${b.width}×${b.height}px ${b.background}`).join(', ')}`
        : null
    },
  },
]

async function assertFocused(page, selector) {
  const ok = await page.evaluate(
    (sel) => document.activeElement === document.querySelector(sel),
    selector
  )
  if (!ok) throw new Error(`expected ${selector} to hold keyboard focus`)
}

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

/** Unpack a tarball (or copy a directory) to `dest`. Returns a description. */
function materialise(source, work, dest, tag) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  if (fs.statSync(source).isDirectory()) {
    fs.cpSync(source, dest, {
      recursive: true,
      filter: (src) => !['node_modules', '.git'].includes(path.basename(src)),
    })
    return `directory ${source}`
  }
  const unpackDir = path.join(work, `unpack-${tag}`)
  fs.mkdirSync(unpackDir)
  run('tar', ['-xzf', source, '-C', unpackDir])
  const roots = fs.readdirSync(unpackDir)
  if (roots.length !== 1) throw new Error(`unexpected tarball layout: ${roots.join(', ')}`)
  fs.renameSync(path.join(unpackDir, roots[0]), dest)
  return `tarball ${path.basename(source)}`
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

/** Short hash of HEAD, flagged when product files differ from it. */
function workingTreeCommit() {
  const hash = run('git', ['rev-parse', '--short', 'HEAD'], REPO).trim()
  // Evidence output lives under changes/ and is not part of the package.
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

async function buildApp(app, cssFile) {
  const outDir = path.join(app, 'out')
  await build({
    root: path.join(app, 'harness'),
    configFile: false,
    logLevel: 'error',
    base: './',
    plugins: [tailwindcss()],
    esbuild: { jsx: 'automatic' },
    resolve: {
      alias: { 'virtual:evidence-css': path.join(app, 'harness', cssFile) },
      dedupe: ['react', 'react-dom'],
    },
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
// In-page recorder
// ---------------------------------------------------------------------------

/** Runs in the page. Walks the document in DOM order and reads computed styles. */
function recordComputed(scopeSelector) {
  const PROPS = [
    'color',
    'background-color',
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'border-top-left-radius',
    'border-top-right-radius',
    'border-bottom-right-radius',
    'border-bottom-left-radius',
    'outline-color',
    'box-shadow',
  ]
  const root = scopeSelector ? document.querySelector(scopeSelector) : document.body
  if (!root) throw new Error(`recordComputed: ${scopeSelector} not found`)
  const elements = [root, ...root.querySelectorAll('*')].filter(
    (el) => !['SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE', 'HEAD'].includes(el.tagName)
  )
  return elements.map((el) => {
    const cs = getComputedStyle(el)
    const cls = typeof el.className === 'string' ? el.className : (el.getAttribute('class') ?? '')
    return {
      tag: el.tagName.toLowerCase(),
      cls,
      ev: el.getAttribute('data-ev') ?? undefined,
      text: el.children.length === 0 ? (el.textContent ?? '').trim().slice(0, 40) : undefined,
      s: PROPS.map((p) => cs.getPropertyValue(p)),
    }
  })
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const { values: args } = parseArgs({
  options: {
    baseline: { type: 'string' },
    candidate: { type: 'string' },
    only: { type: 'string', multiple: true },
    page: { type: 'string', multiple: true },
    keep: { type: 'boolean', default: false },
  },
})

const builds = args.only ?? Object.keys(BUILDS)
for (const name of builds) {
  if (!BUILDS[name]) {
    console.error(`✗ unknown build "${name}" (known: ${Object.keys(BUILDS).join(', ')})`)
    process.exit(2)
  }
}
if (builds.includes('baseline') && !args.baseline) {
  console.error('✗ --baseline <tgz|dir> is required (npm pack @arkite-ui/core@0.23.1)')
  process.exit(2)
}
const shots = args.page ? SHOTS.filter((s) => args.page.includes(s.page)) : SHOTS
if (shots.length === 0) {
  console.error(`✗ no shot matches --page ${args.page.join(', ')}`)
  process.exit(2)
}

const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'arkite-soot-evidence-')))
const sources = {}
const meta = { capturedAt: new Date().toISOString(), viewport: VIEWPORT, builds: {} }
let browser

try {
  if (builds.some((b) => BUILDS[b].package === 'candidate')) {
    sources.candidate = args.candidate ? path.resolve(args.candidate) : packWorkingTree(work)
  }
  if (builds.includes('baseline')) sources.baseline = path.resolve(args.baseline)

  browser = await chromium.launch()
  meta.chromium = browser.version()

  for (const name of builds) {
    const spec = BUILDS[name]
    const app = path.join(work, `app-${name}`)
    const nodeModules = path.join(app, 'node_modules')
    const pkgDir = path.join(nodeModules, PACKAGE_NAME)
    const origin = materialise(sources[spec.package], work, pkgDir, name)
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
    if (pkg.name !== PACKAGE_NAME) throw new Error(`${origin} is ${pkg.name}, not ${PACKAGE_NAME}`)
    const missing = linkDependencies(pkg, nodeModules)
    if (missing.length) throw new Error(`not installed in this repo: ${missing.join(', ')}`)
    fs.cpSync(HARNESS, path.join(app, 'harness'), { recursive: true })

    console.log(`\n■ ${name}: ${pkg.name}@${pkg.version} (${origin}) + ${spec.css}`)
    meta.builds[name] = {
      package: `${pkg.name}@${pkg.version}`,
      origin,
      css: spec.css,
      ...(spec.package === 'candidate' && !args.candidate ? { commit: workingTreeCommit() } : {}),
    }

    const outDir = await buildApp(app, spec.css)
    const { server, port } = await serve(outDir)
    const computed = {}

    try {
      for (const mode of MODES) {
        const shotDir = path.join(HERE, 'screenshots', name, mode)
        fs.mkdirSync(shotDir, { recursive: true })
        for (const shot of shots) {
          const context = await browser.newContext({
            viewport: VIEWPORT,
            deviceScaleFactor: 1,
            colorScheme: 'light', // dark is the `.dark` class, not the media query
            reducedMotion: 'reduce',
          })
          const page = await context.newPage()
          const errors = []
          page.on('pageerror', (e) => errors.push(e.message))
          await page.clock.setFixedTime(FIXED_NOW)
          // Before any page script: an overlay that opens on mount (and moves
          // focus) would otherwise start its transitions at full duration and
          // be recorded mid-flight.
          await page.addInitScript((css) => {
            // <html> does not exist yet at this point; a constructed sheet
            // attaches to the document itself.
            const sheet = new CSSStyleSheet()
            sheet.replaceSync(css)
            document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
          }, STILL_CSS)
          await page.goto(`http://127.0.0.1:${port}/index.html?page=${shot.page}&mode=${mode}`)
          await page.waitForSelector(`[data-ev-page="${shot.page}"]`)
          await page.evaluate(() => document.fonts.ready)
          if (shot.act) await shot.act(page)
          // Two frames: one for React to commit, one for the browser to paint.
          await page.evaluate(
            () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          )
          // Nothing may still be animating when the styles are read.
          const running = await page.evaluate(
            () =>
              document
                .getAnimations()
                .filter(
                  (a) =>
                    a.playState === 'running' &&
                    a.effect?.getComputedTiming().iterations !== Infinity
                ).length
          )
          if (running)
            throw new Error(`${name}/${mode}/${shot.id}: ${running} animation(s) still running`)
          if (errors.length) throw new Error(`${name}/${mode}/${shot.id}: ${errors.join('; ')}`)
          // The shot's own sanity check: what it claims to show is really drawn.
          const problem = shot.check ? await shot.check(page) : null
          if (problem) throw new Error(`${name}/${mode}/${shot.id}: ${problem}`)

          const file = path.join(shotDir, `${shot.id}.png`)
          if (shot.clip) {
            const box = await page.locator(shot.clip).boundingBox()
            const pad = 16
            await page.screenshot({
              path: file,
              clip: {
                x: Math.max(0, box.x - pad),
                y: Math.max(0, box.y - pad),
                width: box.width + pad * 2,
                height: box.height + pad * 2,
              },
            })
          } else {
            await page.screenshot({ path: file })
          }
          computed[`${mode}/${shot.id}`] = await page.evaluate(recordComputed, shot.scope ?? null)
          await context.close()
          process.stdout.write('.')
        }
      }
    } finally {
      server.close()
    }
    fs.mkdirSync(path.join(HERE, 'computed'), { recursive: true })
    writeRecord(name, computed)
    console.log(` ${shots.length * MODES.length} shots`)
  }

  writeRecord('meta', meta)
  await writeGallery()
  console.log(`\nGallery: ${path.join(HERE, 'index.html')}`)
} finally {
  await browser?.close()
  if (args.keep) console.log(`Kept: ${work}`)
  else fs.rmSync(work, { recursive: true, force: true })
}

/**
 * Raw records are gzipped: they are several MB, and a plain .json here would
 * be picked up by the repo-wide `prettier --check .` on the next local run.
 */
function writeRecord(name, data) {
  fs.writeFileSync(path.join(HERE, 'computed', `${name}.json.gz`), gzipSync(JSON.stringify(data)))
}

/** A static page that puts the three builds side by side, one row per shot. */
async function writeGallery() {
  const names = Object.keys(BUILDS)
  const rows = []
  for (const mode of MODES) {
    rows.push(`<h2>${mode}</h2>`)
    const seenGroups = new Set()
    for (const shot of SHOTS) {
      if (shot.group) {
        if (seenGroups.has(shot.group)) continue
        seenGroups.add(shot.group)
        const members = SHOTS.filter((s) => s.group === shot.group)
        rows.push(
          `<h3>${shot.group} — one clip per variant (${members.map((m) => m.id.split('-').pop()).join(', ')})</h3>`,
          '<div class="row">',
          ...names.map(
            (n) =>
              `<figure><figcaption>${BUILDS[n].label}</figcaption><div class="clips">${members
                .map(
                  (m) =>
                    `<img loading="lazy" src="screenshots/${n}/${mode}/${m.id}.png" alt="${n} ${mode} ${m.id}">`
                )
                .join('')}</div></figure>`
          ),
          '</div>'
        )
        continue
      }
      rows.push(
        `<h3>${shot.id} — ${shot.title}</h3>`,
        '<div class="row">',
        ...names.map(
          (n) =>
            `<figure><figcaption>${BUILDS[n].label}</figcaption><a href="screenshots/${n}/${mode}/${shot.id}.png"><img loading="lazy" src="screenshots/${n}/${mode}/${shot.id}.png" alt="${n} ${mode} ${shot.id}"></a></figure>`
        ),
        '</div>'
      )
    }
  }
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Default theme evidence — baseline / default / default + violet.css</title>
    <style>
      body { font: 14px/1.5 system-ui, sans-serif; margin: 24px; background: #f5f5f5; color: #111; }
      h2 { margin-top: 48px; text-transform: capitalize; }
      h3 { margin: 28px 0 8px; font-size: 14px; }
      .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
      figure { margin: 0; background: #fff; border: 1px solid #ccc; }
      figcaption { padding: 6px 10px; font-size: 12px; border-bottom: 1px solid #ccc; }
      .row > figure > a > img { width: 100%; display: block; }
      .clips { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px; }
    </style>
  </head>
  <body>
    <h1>Default theme evidence</h1>
    <p>Generated by capture.mjs. Click an image for the 1440×900 original. See README.md for how to read it.</p>
    ${rows.join('\n    ')}
  </body>
</html>
`
  // The repo's format gate covers this directory; emit what it would accept.
  const file = path.join(HERE, 'index.html')
  const options = await prettier.resolveConfig(file)
  fs.writeFileSync(file, await prettier.format(html, { ...options, filepath: file }))
}
