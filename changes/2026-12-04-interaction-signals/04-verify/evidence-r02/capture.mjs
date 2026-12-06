#!/usr/bin/env node
/**
 * Visual evidence for changes/2026-12-04-interaction-signals (AC-44, AC-45;
 * the machine verdict for AC-33 is compare.mjs).
 *
 * Copied from the default-theme (soot) evidence harness and extended. One
 * small consumer app (harness/) is built against three packages and
 * photographed in six themes, light and dark, at 1440×900:
 *
 *   v0231      @arkite-ui/core 0.23.1 from npm
 *   soot       origin/main after soot, before interaction signals (pnpm pack)
 *   candidate  this checkout (pnpm pack)
 *
 *   themes: default, violet (themes/violet.css; 0.23.1's own default is
 *           violet), neutral / ocean / forest (applyTheme), brand
 *           (applyTheme(createTheme({ primary: '#2563eb' })))
 *
 * Each shot also records, for every element, the computed colors, border
 * colors, radii, box-shadow, outline style / width / offset / color,
 * text-decoration-line, font-weight, opacity and a summary of its ::before
 * box, plus aria-current / aria-selected. compare.mjs pairs them.
 *
 * HOW IT STAYS HONEST
 *
 * - The packages under test are packed tarballs, unpacked as a real
 *   node_modules/@arkite-ui/core in throwaway apps outside the repository;
 *   peers are symlinked from this repository's node_modules.
 * - All builds share the harness source byte for byte. Only the package and
 *   the stylesheet entry differ; the theme is applied by main.jsx from the URL.
 * - Hover and focus come from a real pointer move and real Tab / arrow keys.
 *   Before every state shot the script checks the state is really there
 *   (`:hover`, `:focus-visible` on the intended element) and stops if not.
 * - In the candidate, every keyboard-focus shot samples the four edge
 *   midpoints of the outline in a 1:1 screenshot (AC-03), and every
 *   current-location or selection bar is sampled at its centre: the pixel
 *   must be the outline / bar color, not the surface. Results go to
 *   computed/meta.json.gz and into the report.
 * - The clock is fixed; animations and transitions run at zero duration in
 *   every build.
 *
 * Usage (from the repository root, after `pnpm build`):
 *
 *   node changes/2026-12-04-interaction-signals/04-verify/evidence/capture.mjs \
 *     --v0231 <arkite-ui-core-0.23.1.tgz> --soot <tarball of origin/main>
 *
 *   --candidate <tgz|dir>   use this instead of packing the working tree
 *   --only <package>        v0231 | soot | candidate (repeatable)
 *   --theme <name>          limit themes (repeatable)
 *   --page <id>             limit pages (repeatable)
 *   --keep                  keep the throwaway apps and print their path
 *
 * Output, next to this file:
 *   screenshots/<package>/<theme>/<mode>/<shot>.png
 *   computed/<package>.json.gz, computed/meta.json.gz
 *   index.html and gallery-<theme>.html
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
import { PNG } from 'pngjs'
import * as prettier from 'prettier'
import { build } from 'vite'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, '../../../..')
const HARNESS = path.join(HERE, 'harness')
const PACKAGE_NAME = '@arkite-ui/core'
const VIEWPORT = { width: 1440, height: 900 }
const FIXED_NOW = new Date('2026-12-04T10:00:00')
const MODES = ['light', 'dark']
const THEMES = ['default', 'violet', 'neutral', 'ocean', 'forest', 'brand']
const STILL_CSS =
  '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;' +
  'transition-duration:0s!important;transition-delay:0s!important;caret-color:transparent!important}'
const EXTRA_LINKS = ['tw-animate-css', 'react-dom']

export const PACKAGES = {
  v0231: { label: '0.23.1 (npm)', hasVioletCss: false },
  soot: { label: 'Soot baseline (origin/main)', hasVioletCss: true },
  candidate: { label: 'Candidate (interaction signals)', hasVioletCss: true },
}

/** The stylesheet entry for a package and theme. */
const cssFor = (pkg, theme) =>
  theme === 'violet' && PACKAGES[pkg].hasVioletCss ? 'app-violet.css' : 'app.css'

const BUTTON_VARIANTS = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'destructive',
  'gradient',
  'link',
]

// --- in-page helpers (serialised into the page) ------------------------------

/**
 * Press Tab until `predicate` (run in the page) holds. A date field opens its
 * calendar when focused and the days would take the following Tabs, so by
 * default a popup that catches focus on the way is closed with Escape; shots
 * whose target is inside a dialog pass `escape: false`.
 */
async function tabUntil(page, predicate, arg, limit = 40, { escape = true } = {}) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab')
    if (await page.evaluate(predicate, arg)) return
    if (escape && (await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))))
      await page.keyboard.press('Escape')
  }
  throw new Error(`Tab ${limit} times without reaching the target`)
}

const isActive = (sel) => document.activeElement?.matches(sel) ?? false
/** The focused element is a button named `label` (aria-label or its text). */
const activeButtonNamed = (label) => {
  const a = document.activeElement
  return a?.tagName === 'BUTTON' && (a.getAttribute('aria-label') ?? a.textContent).trim() === label
}
const activeHasText = ([scope, text]) => {
  const a = document.activeElement
  return !!a && !!a.closest(scope) && a.textContent.trim() === text
}

async function assertFocusVisible(page) {
  const ok = await page.evaluate(() => document.activeElement?.matches(':focus-visible'))
  if (!ok) throw new Error('the focused element does not match :focus-visible')
}

async function assertHovered(page, selector) {
  const ok = await page.evaluate((sel) => document.querySelector(sel)?.matches(':hover'), selector)
  if (!ok) throw new Error(`${selector} is not :hover`)
}

/**
 * The shot list. kind: 'static' (no hover, no focus; AC-33 compares these),
 * 'focus' or 'hover' (state shots; the control group of AC-45). `clip` crops
 * to an element; `full` keeps the whole viewport (popups outside the
 * content); otherwise the shot is cropped to the page content. `forced`
 * shots run in forced-colors mode, default theme only.
 */
const S = (id, page, title, extra = {}) => ({ id, page, title, kind: 'static', ...extra })
const SHOTS = [
  S('01-sidebar', 'sidebar', 'Sidebar — active item; collapsed; dir="rtl"'),
  S('02-rail', 'rail', 'AdminLayout rail — active group'),
  S(
    '03-navbar',
    'navbar',
    'Navbar — active link, NavbarItem around a link, icon + text; 48px unbordered'
  ),
  S('04-buttons', 'buttons', 'Button variants, disabled; CopyButton link sizes'),
  S('05-links', 'links', 'Link in running text and in table cells'),
  S('06-form', 'form', 'Input, error Input, Select, clear buttons, Checkbox, Radio, Switch'),
  S('07-tabs', 'tabs', 'Tabs (three variants), SegmentedControl'),
  S('08-calendar', 'calendar', 'Calendar; DatePicker open (today 2026-12-04)', { full: true }),
  S('09-range', 'range', 'DateRangePicker open — input and calendar variants', { full: true }),
  S('10-tree', 'tree', 'Tree — selected row; with lines'),
  S('11-data-table', 'data-table', 'DataTable — selected row'),
  // Opening a Modal moves focus to its close button, so this shot is not at
  // rest; it counts as a focus shot (control group), not as an AC-33 shot.
  S('12-modal', 'modal', 'Modal — opened (focus moves to the close button)', {
    full: true,
    kind: 'focus',
  }),
  {
    id: 'f-sidebar-item',
    page: 'sidebar',
    kind: 'focus',
    title: 'Sidebar — another item focused',
    clip: '[data-ev-target="sidebar-expanded"]',
    act: async (page) =>
      tabUntil(page, activeHasText, ['[data-ev-target="sidebar-expanded"]', 'Products']),
  },
  {
    id: 'f-navbar-active',
    page: 'navbar',
    kind: 'focus',
    title: 'Navbar — active link focused',
    clip: 'header',
    act: async (page) => tabUntil(page, isActive, '[data-ev-target="navbar-active"]'),
  },
  // Round-02 additions (verifier): the O-3 Navbar frame on an icon + text
  // link, and the O-2 composite fields.
  {
    id: 'f-navbar-icon',
    page: 'navbar',
    kind: 'focus',
    title: 'Navbar — icon + text link focused',
    clip: 'header',
    act: async (page) => tabUntil(page, activeHasText, ['header', 'Docs']),
  },
  {
    id: 'f-taginput-remove',
    page: 'composite',
    kind: 'focus',
    title: 'TagInput — a tag remove button focused (one frame, on the button)',
    clip: '[data-ev-target="taginput"]',
    act: async (page) =>
      tabUntil(
        page,
        () =>
          document.activeElement?.tagName === 'BUTTON' &&
          !!document.activeElement.closest('[data-ev-target="taginput"]'),
        undefined
      ),
  },
  {
    id: 'f-taginput-input',
    page: 'composite',
    kind: 'focus',
    title: 'TagInput — text input focused (the field frame)',
    clip: '[data-ev-target="taginput"]',
    act: async (page) => tabUntil(page, isActive, '[data-ev-target="taginput"] input'),
  },
  {
    id: 'f-colorpicker-hex',
    page: 'composite',
    kind: 'focus',
    title: 'ColorPicker — hex field focused',
    clip: '[data-ev-target="colorpicker"]',
    act: async (page) =>
      tabUntil(page, isActive, '[data-ev-target="colorpicker"] input[type="text"]'),
  },
  ...BUTTON_VARIANTS.map((v) => ({
    id: `h-button-${v}`,
    page: 'buttons',
    kind: 'hover',
    group: 'h-button',
    title: `Button ${v} — hover`,
    clip: `[data-ev-button="${v}"]`,
    act: async (page) => {
      await page.hover(`[data-ev-button="${v}"]`)
      await assertHovered(page, `[data-ev-button="${v}"]`)
    },
  })),
  ...BUTTON_VARIANTS.map((v) => ({
    id: `f-button-${v}`,
    page: 'buttons',
    kind: 'focus',
    group: 'f-button',
    title: `Button ${v} — keyboard focus`,
    clip: `[data-ev-button="${v}"]`,
    act: async (page) => tabUntil(page, isActive, `[data-ev-button="${v}"]`),
  })),
  {
    id: 'h-link-inline',
    page: 'links',
    kind: 'hover',
    title: 'Link in text — hover',
    clip: 'p',
    act: async (page) => {
      await page.hover('[data-ev-target="link-inline"]')
      await assertHovered(page, '[data-ev-target="link-inline"]')
    },
  },
  {
    id: 'f-input',
    page: 'form',
    kind: 'focus',
    title: 'Input — keyboard focus',
    clip: '[data-ev-target="input"]',
    act: async (page) => tabUntil(page, isActive, '[data-ev-target="input"]'),
  },
  {
    id: 'f-input-error',
    page: 'form',
    kind: 'focus',
    title: 'Input with error — keyboard focus',
    clip: '[data-ev-target="input-error"]',
    act: async (page) => tabUntil(page, isActive, '[data-ev-target="input-error"]'),
  },
  {
    id: 'f-search-clear',
    page: 'form',
    kind: 'focus',
    title: 'SearchInput clear button — keyboard focus',
    clip: '[data-ev-target="clear-buttons"]',
    act: async (page) => tabUntil(page, activeButtonNamed, 'Clear search'),
  },
  {
    id: 'f-datepicker-clear',
    page: 'form',
    kind: 'focus',
    title: 'DatePicker clear button — keyboard focus',
    clip: '[data-ev-target="clear-buttons"]',
    act: async (page) => {
      // Focusing the date field can open its calendar, whose days would take
      // the next Tabs; close it, then move on to the clear button.
      await tabUntil(page, activeButtonNamed, 'Clear date', 60)
    },
  },
  {
    id: 'f-checkbox',
    page: 'form',
    kind: 'focus',
    title: 'Checkbox — keyboard focus',
    clip: 'section:nth-of-type(3)',
    act: async (page) =>
      tabUntil(page, () => document.activeElement?.getAttribute('type') === 'checkbox', null),
  },
  {
    id: 'f-tab-default',
    page: 'tabs',
    kind: 'focus',
    title: 'Tabs default — keyboard focus',
    clip: 'section:nth-of-type(1)',
    act: async (page) => tabUntil(page, isActive, '[data-ev-target="tab-default"]'),
  },
  {
    id: 'f-segmented',
    page: 'tabs',
    kind: 'focus',
    title: 'SegmentedControl — keyboard focus',
    clip: '[data-ev-target="segmented"]',
    act: async (page) =>
      tabUntil(page, () => !!document.activeElement?.closest('[data-ev-target="segmented"]'), null),
  },
  ...['pills', 'underline'].map((variant, i) => ({
    id: `f-tab-${variant}`,
    page: 'tabs',
    kind: 'focus',
    title: `Tabs ${variant} — keyboard focus`,
    clip: `section:nth-of-type(${i + 2})`,
    act: async (page) => tabUntil(page, isActive, `[data-ev-target="tab-${variant}"]`),
  })),
  {
    id: 'f-radio',
    page: 'form',
    kind: 'focus',
    title: 'Radio — keyboard focus',
    clip: '[data-ev-target="radio"]',
    act: async (page) =>
      tabUntil(page, () => !!document.activeElement?.closest('[data-ev-target="radio"]'), null),
  },
  {
    id: 'f-switch',
    page: 'form',
    kind: 'focus',
    title: 'Switch — keyboard focus',
    clip: '[data-ev-target="switch"]',
    act: async (page) =>
      tabUntil(page, () => !!document.activeElement?.closest('[data-ev-target="switch"]'), null),
  },
  {
    id: 'f-select',
    page: 'form',
    kind: 'focus',
    title: 'Select (native) — keyboard focus',
    clip: '[data-ev-target="select"]',
    act: async (page) =>
      tabUntil(
        page,
        () =>
          document.activeElement?.tagName === 'SELECT' &&
          !!document.activeElement.closest('[data-ev-target="select"]'),
        null
      ),
  },
  {
    id: 'f-range-day',
    page: 'range',
    kind: 'focus',
    title: 'DateRangePicker (input variant, open) — a day focused by keyboard',
    full: true,
    act: async (page) => {
      const inRangeDay = () => {
        const a = document.activeElement
        return (
          a?.tagName === 'BUTTON' &&
          !!a.closest('[data-ev-target="range-input"]') &&
          /^\d+$/.test(a.textContent.trim())
        )
      }
      await tabUntil(page, inRangeDay, null, 60, { escape: false })
      await page.keyboard.press('ArrowRight')
      // An arrow key may leave the day grid in some versions; that is a failure here.
      if (!(await page.evaluate(inRangeDay))) throw new Error('focus left the day grid')
    },
  },
  {
    id: 'f-datepicker-day',
    page: 'calendar',
    kind: 'focus',
    title: 'DatePicker — a day focused by keyboard',
    full: true,
    act: async (page) => {
      await tabUntil(
        page,
        () => {
          const a = document.activeElement
          return !!a?.closest('[role="dialog"]') && /^\d+$/.test(a.textContent.trim())
        },
        null,
        60,
        { escape: false }
      )
      await page.keyboard.press('ArrowRight')
    },
  },
  {
    id: 'h-tree-row',
    page: 'tree',
    kind: 'hover',
    title: 'Tree — an unselected row hovered',
    clip: '[data-ev-target="tree"]',
    act: async (page) => {
      const row = page.locator('[data-ev-target="tree"] [role="treeitem"]', { hasText: 'Blog' })
      await row.first().hover()
    },
  },
  {
    id: 'h-tree-selected',
    page: 'tree',
    kind: 'hover',
    title: 'Tree — the selected row hovered',
    clip: '[data-ev-target="tree"]',
    act: async (page) => {
      const row = page.locator('[data-ev-target="tree"] [aria-selected="true"]')
      await row.first().hover()
    },
  },
  {
    id: 'f-table-header-checkbox',
    page: 'data-table',
    kind: 'focus',
    title: 'DataTable — header checkbox focused',
    clip: 'table',
    act: async (page) => tabUntil(page, () => !!document.activeElement?.closest('thead'), null),
  },
  {
    id: 'f-modal-close',
    page: 'modal',
    kind: 'focus',
    title: 'Modal — close button focused',
    full: true,
    act: async (page) =>
      tabUntil(
        page,
        () => {
          const a = document.activeElement
          return (
            !!a?.closest('[role="dialog"]') &&
            a.tagName === 'BUTTON' &&
            /close|關閉/i.test(a.getAttribute('aria-label') ?? a.textContent)
          )
        },
        null,
        40,
        { escape: false }
      ),
  },
  {
    id: 'f-breadcrumb',
    page: 'browser-default',
    kind: 'focus',
    title: 'Breadcrumb link — keyboard focus (browser default outline)',
    clip: 'nav',
    act: async (page) => tabUntil(page, isActive, 'a[href="#home"]'),
  },
  {
    id: 'f-viewtoggle',
    page: 'browser-default',
    kind: 'focus',
    title: 'ViewToggle option — keyboard focus (browser default outline)',
    clip: 'section:nth-of-type(2)',
    act: async (page) =>
      tabUntil(page, () => !!document.activeElement?.closest('section:nth-of-type(2)'), null),
  },
  {
    id: 'f-toast-close',
    page: 'browser-default',
    kind: 'focus',
    title: 'Toast close button — keyboard focus (browser default outline)',
    full: true,
    act: async (page) => {
      await page.waitForSelector('[role="alert"]')
      await tabUntil(
        page,
        () =>
          !!document.activeElement?.closest('[role="alert"]') &&
          document.activeElement.tagName === 'BUTTON',
        null
      )
    },
  },
  {
    id: 'x-forced-button',
    page: 'buttons',
    kind: 'focus',
    forced: true,
    title: 'forced-colors: primary Button focused',
    clip: '[data-ev-button="primary"]',
    act: async (page) => tabUntil(page, isActive, '[data-ev-button="primary"]'),
  },
  {
    id: 'x-forced-input',
    page: 'form',
    kind: 'focus',
    forced: true,
    title: 'forced-colors: Input focused',
    clip: '[data-ev-target="input"]',
    act: async (page) => tabUntil(page, isActive, '[data-ev-target="input"]'),
  },
]

// --- throwaway consumer apps ---------------------------------------------------

function run(cmd, args, cwd) {
  try {
    return execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
  } catch (e) {
    throw new Error(`${cmd} ${args.join(' ')} failed:\n${e.stderr || e.stdout || e.message}`)
  }
}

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
  fs.mkdirSync(unpackDir, { recursive: true })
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

async function buildApp(app, cssFile) {
  const outDir = path.join(app, `out-${cssFile.replace('.css', '')}`)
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

// --- in-page recorder ------------------------------------------------------------

/** Runs in the page. Walks the document in DOM order and reads computed styles. */
function recordComputed() {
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
    'box-shadow',
    'outline-style',
    'outline-width',
    'outline-offset',
    'outline-color',
    'text-decoration-line',
    'font-weight',
    'opacity',
  ]
  const SIDES = ['top', 'right', 'bottom', 'left']
  const before = (el) => {
    const b = getComputedStyle(el, '::before')
    if (b.content === 'none' || b.content === 'normal') return ''
    const sides = SIDES.filter((s) => parseFloat(b.getPropertyValue(`border-${s}-width`)) > 0).map(
      (s) =>
        `${s} ${b.getPropertyValue(`border-${s}-width`)} ${b.getPropertyValue(`border-${s}-color`)}`
    )
    return sides.length ? sides.join('; ') : 'box'
  }
  const elements = [document.body, ...document.body.querySelectorAll('*')].filter(
    (el) => !['SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE', 'HEAD'].includes(el.tagName)
  )
  return elements.map((el) => {
    const cs = getComputedStyle(el)
    const cls = typeof el.className === 'string' ? el.className : (el.getAttribute('class') ?? '')
    return {
      tag: el.tagName.toLowerCase(),
      cls,
      ev: el.getAttribute('data-ev') ?? undefined,
      cur: el.getAttribute('aria-current') ?? undefined,
      sel: el.getAttribute('aria-selected') ?? undefined,
      focused: el === document.activeElement || undefined,
      text: el.children.length === 0 ? (el.textContent ?? '').trim().slice(0, 40) : undefined,
      s: [...PROPS.map((p) => cs.getPropertyValue(p)), before(el)],
    }
  })
}

/** Runs in the page: resolve any CSS color to [r, g, b]. */
function resolveRgb(color) {
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
}

/**
 * Runs in the page: where to sample the focus outline of the focused
 * element. The indicator is the focused element, a sibling (peer), an
 * ancestor (has-[:focus-visible]) or a descendant (NavbarLink's span) —
 * whichever has a visible outline.
 */
function outlineProbe() {
  const a = document.activeElement
  if (!a) return null
  const near = [
    a,
    a.nextElementSibling,
    a.parentElement,
    a.parentElement?.parentElement,
    ...a.querySelectorAll('*'),
  ].filter(Boolean)
  // The library draws `solid`; the browser's own focus ring is `auto`.
  const el = near.find((e) => getComputedStyle(e).outlineStyle === 'solid')
  if (!el) {
    const auto = near.find((e) => getComputedStyle(e).outlineStyle !== 'none')
    return { browserDefault: true, style: auto ? getComputedStyle(auto).outlineStyle : 'none' }
  }
  const cs = getComputedStyle(el)
  const width = parseFloat(cs.outlineWidth)
  const offset = parseFloat(cs.outlineOffset)
  const r = el.getBoundingClientRect()
  const d = offset + width / 2 // centre of the stroke, outside the border box
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  return {
    style: cs.outlineStyle,
    width,
    offset,
    color: cs.outlineColor,
    points: {
      top: [cx, r.top - d],
      right: [r.right + d, cy],
      bottom: [cx, r.bottom + d],
      left: [r.left - d, cy],
    },
  }
}

/** Runs in the page: centre points of every 2px ::before bar. */
function barProbes() {
  const out = []
  for (const el of document.querySelectorAll('*')) {
    const b = getComputedStyle(el, '::before')
    if (b.content === 'none' || b.content === 'normal') continue
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    const rtl = getComputedStyle(el).direction === 'rtl'
    const startW = parseFloat(b.getPropertyValue(rtl ? 'border-right-width' : 'border-left-width'))
    const bottomW = parseFloat(b.borderBottomWidth)
    const label = (el.textContent ?? '').trim().slice(0, 24)
    if (startW >= 2) {
      const color = b.getPropertyValue(rtl ? 'border-right-color' : 'border-left-color')
      out.push({
        label,
        side: 'start',
        color,
        x: rtl ? r.right - 1 : r.left + 1,
        y: r.top + r.height / 2,
      })
    } else if (bottomW >= 2) {
      const pb = parseFloat(b.bottom) // 0 or -1px
      out.push({
        label,
        side: 'bottom',
        color: b.borderBottomColor,
        x: r.left + r.width / 2,
        y: r.bottom - pb - 1,
      })
    }
  }
  return out
}

async function samplePixel(page, x, y) {
  const px = Math.round(x - 0.5)
  const py = Math.round(y - 0.5)
  if (px < 0 || py < 0 || px >= VIEWPORT.width || py >= VIEWPORT.height) return null
  const buf = await page.screenshot({ clip: { x: px, y: py, width: 1, height: 1 } })
  const png = PNG.sync.read(buf)
  return [png.data[0], png.data[1], png.data[2]]
}

const close = (a, b, tol = 24) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) <= tol)

// --- main ------------------------------------------------------------------------

const { values: args } = parseArgs({
  options: {
    v0231: { type: 'string' },
    soot: { type: 'string' },
    candidate: { type: 'string' },
    only: { type: 'string', multiple: true },
    theme: { type: 'string', multiple: true },
    page: { type: 'string', multiple: true },
    keep: { type: 'boolean', default: false },
  },
})

const packages = args.only ?? Object.keys(PACKAGES)
for (const name of packages) {
  if (!PACKAGES[name]) {
    console.error(`✗ unknown package "${name}" (known: ${Object.keys(PACKAGES).join(', ')})`)
    process.exit(2)
  }
  if (name !== 'candidate' && !args[name]) {
    console.error(`✗ --${name} <tgz|dir> is required`)
    process.exit(2)
  }
}
const themes = args.theme ?? THEMES
const shots = args.page ? SHOTS.filter((s) => args.page.includes(s.page)) : SHOTS

const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'arkite-signals-evidence-')))
const meta = {
  capturedAt: new Date().toISOString(),
  viewport: VIEWPORT,
  packages: {},
  checks: { outline: [], bars: [] },
  unavailable: [],
}
let browser

try {
  browser = await chromium.launch()
  meta.chromium = browser.version()

  for (const name of packages) {
    const source =
      name === 'candidate'
        ? args.candidate
          ? path.resolve(args.candidate)
          : packWorkingTree(work)
        : path.resolve(args[name])
    const app = path.join(work, `app-${name}`)
    const nodeModules = path.join(app, 'node_modules')
    const pkgDir = path.join(nodeModules, PACKAGE_NAME)
    const origin = materialise(source, work, pkgDir, name)
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
    if (pkg.name !== PACKAGE_NAME) throw new Error(`${origin} is ${pkg.name}, not ${PACKAGE_NAME}`)
    const missing = linkDependencies(pkg, nodeModules)
    if (missing.length) throw new Error(`not installed in this repo: ${missing.join(', ')}`)
    fs.cpSync(HARNESS, path.join(app, 'harness'), { recursive: true })
    meta.packages[name] = {
      package: `${pkg.name}@${pkg.version}`,
      origin,
      ...(name === 'candidate' && !args.candidate ? { commit: workingTreeCommit() } : {}),
    }
    console.log(`\n■ ${name}: ${pkg.name}@${pkg.version} (${origin})`)

    const servers = {}
    for (const css of new Set(themes.map((t) => cssFor(name, t)))) {
      const outDir = await buildApp(app, css)
      servers[css] = await serve(outDir)
    }

    const computed = {}
    try {
      for (const theme of themes) {
        const { port } = servers[cssFor(name, theme)]
        for (const mode of MODES) {
          const shotDir = path.join(HERE, 'screenshots', name, theme, mode)
          fs.mkdirSync(shotDir, { recursive: true })
          for (const shot of shots) {
            if (shot.forced && theme !== 'default') continue
            const context = await browser.newContext({
              viewport: VIEWPORT,
              deviceScaleFactor: 1,
              colorScheme: 'light',
              reducedMotion: 'reduce',
              forcedColors: shot.forced ? 'active' : 'none',
            })
            const page = await context.newPage()
            const errors = []
            page.on('pageerror', (e) => errors.push(e.message))
            await page.clock.setFixedTime(FIXED_NOW)
            await page.addInitScript((css) => {
              const sheet = new CSSStyleSheet()
              sheet.replaceSync(css)
              document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
            }, STILL_CSS)
            const tag = `${name}/${theme}/${mode}/${shot.id}`
            await page.goto(
              `http://127.0.0.1:${port}/index.html?page=${shot.page}&mode=${mode}&theme=${theme}`
            )
            await page.waitForSelector(`[data-ev-page="${shot.page}"]`)
            await page.evaluate(() => document.fonts.ready)
            // Keep the pointer off every control unless the shot moves it.
            await page.mouse.move(VIEWPORT.width - 2, VIEWPORT.height - 2)
            try {
              if (shot.act) await shot.act(page)
              if (shot.kind === 'focus') await assertFocusVisible(page)
            } catch (e) {
              // A static shot must always render. A state that cannot be
              // produced in some package is recorded as unavailable, with the
              // reason, and nothing is captured for it.
              if (shot.kind === 'static') throw new Error(`${tag}: ${e.message}`)
              meta.unavailable.push({
                key: `${name}/${theme}/${mode}/${shot.id}`,
                reason: e.message,
              })
              await context.close()
              process.stdout.write('x')
              continue
            }
            await page.evaluate(
              () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
            )
            if (errors.length) throw new Error(`${tag}: ${errors.join('; ')}`)

            // Candidate self-checks: the outline and the bars are really painted.
            if (name === 'candidate' && shot.kind === 'focus' && !shot.forced) {
              const probe = await page.evaluate(outlineProbe)
              if (probe && !probe.browserDefault) {
                const want = await page.evaluate(resolveRgb, probe.color)
                const edges = {}
                for (const [edge, [x, y]] of Object.entries(probe.points)) {
                  const got = await samplePixel(page, x, y)
                  edges[edge] = { got, ok: close(got, want) }
                }
                meta.checks.outline.push({
                  key: `${theme}/${mode}/${shot.id}`,
                  ...probe,
                  want,
                  edges,
                })
              } else {
                meta.checks.outline.push({
                  key: `${theme}/${mode}/${shot.id}`,
                  none: true,
                  ...probe,
                })
              }
            }
            if (name === 'candidate' && shot.kind === 'static' && !shot.forced) {
              for (const bar of await page.evaluate(barProbes)) {
                const want = await page.evaluate(resolveRgb, bar.color)
                const got = await samplePixel(page, bar.x, bar.y)
                meta.checks.bars.push({
                  key: `${theme}/${mode}/${shot.id}`,
                  label: bar.label,
                  side: bar.side,
                  want,
                  got,
                  ok: close(got, want),
                })
              }
            }

            const file = path.join(shotDir, `${shot.id}.png`)
            let clip = null
            if (shot.clip) clip = await page.locator(shot.clip).first().boundingBox()
            else {
              // The page content, plus any popup outside it (dialogs, toasts).
              const sel = shot.full
                ? '[data-ev-content], [role="dialog"], [role="alert"]'
                : '[data-ev-content]'
              clip = await page.evaluate((q) => {
                const boxes = [...document.querySelectorAll(q)]
                  .map((e) => e.getBoundingClientRect())
                  .filter((r) => r.width && r.height)
                if (!boxes.length) return null
                const x = Math.min(...boxes.map((r) => r.left))
                const y = Math.min(...boxes.map((r) => r.top))
                return {
                  x,
                  y,
                  width: Math.max(...boxes.map((r) => r.right)) - x,
                  height: Math.max(...boxes.map((r) => r.bottom)) - y,
                }
              }, sel)
            }
            if (clip) {
              const pad = 16
              const x = Math.max(0, Math.floor(clip.x - pad))
              const y = Math.max(0, Math.floor(clip.y - pad))
              await page.screenshot({
                path: file,
                clip: {
                  x,
                  y,
                  width: Math.min(VIEWPORT.width - x, Math.ceil(clip.width + pad * 2)),
                  height: Math.min(VIEWPORT.height - y, Math.ceil(clip.height + pad * 2)),
                },
              })
            } else {
              await page.screenshot({ path: file })
            }
            computed[`${theme}/${mode}/${shot.id}`] = {
              kind: shot.kind,
              forced: !!shot.forced,
              elements: await page.evaluate(recordComputed),
            }
            await context.close()
            process.stdout.write('.')
          }
        }
      }
    } finally {
      for (const { server } of Object.values(servers)) server.close()
    }
    fs.mkdirSync(path.join(HERE, 'computed'), { recursive: true })
    writeRecord(name, computed)
    console.log(` ${Object.keys(computed).length} shots`)
  }

  writeRecord('meta', meta)
  await writeGallery()
  console.log(`\nGallery: ${path.join(HERE, 'index.html')}`)
} finally {
  await browser?.close()
  if (args.keep) console.log(`Kept: ${work}`)
  else fs.rmSync(work, { recursive: true, force: true })
}

function writeRecord(name, data) {
  fs.writeFileSync(path.join(HERE, 'computed', `${name}.json.gz`), gzipSync(JSON.stringify(data)))
}

/** index.html plus one three-column gallery per theme. */
async function writeGallery() {
  const names = Object.keys(PACKAGES)
  const fmt = async (file, html) => {
    const options = await prettier.resolveConfig(file)
    fs.writeFileSync(file, await prettier.format(html, { ...options, filepath: file }))
  }
  const style = `
      body { font: 14px/1.5 system-ui, sans-serif; margin: 24px; background: #f5f5f5; color: #111; }
      h2 { margin-top: 40px; text-transform: capitalize; }
      h3 { margin: 24px 0 8px; font-size: 14px; }
      .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
      figure { margin: 0; background: #fff; border: 1px solid #ccc; }
      figcaption { padding: 6px 10px; font-size: 12px; border-bottom: 1px solid #ccc; }
      figure img { max-width: 100%; display: block; }
      .clips { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px; }
      .missing { padding: 8px; color: #a00; font-size: 12px; }`
  const img = (n, theme, mode, id) => {
    const rel = `screenshots/${n}/${theme}/${mode}/${id}.png`
    return fs.existsSync(path.join(HERE, rel))
      ? `<a href="${rel}"><img loading="lazy" src="${rel}" alt="${n} ${theme} ${mode} ${id}"></a>`
      : `<p class="missing">not captured</p>`
  }
  for (const theme of THEMES) {
    const rows = []
    for (const mode of MODES) {
      rows.push(`<h2>${mode}</h2>`)
      const seen = new Set()
      for (const shot of SHOTS) {
        if (shot.forced && theme !== 'default') continue
        if (shot.group) {
          if (seen.has(shot.group)) continue
          seen.add(shot.group)
          const members = SHOTS.filter((s) => s.group === shot.group)
          rows.push(
            `<h3>${shot.group} — ${members.map((m) => m.id.split('-').pop()).join(', ')}</h3>`,
            '<div class="row">',
            ...names.map(
              (n) =>
                `<figure><figcaption>${PACKAGES[n].label}</figcaption><div class="clips">${members
                  .map((m) => img(n, theme, mode, m.id))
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
              `<figure><figcaption>${PACKAGES[n].label}</figcaption>${img(n, theme, mode, shot.id)}</figure>`
          ),
          '</div>'
        )
      }
    }
    await fmt(
      path.join(HERE, `gallery-${theme}.html`),
      `<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /><title>Interaction signals evidence — ${theme}</title><style>${style}</style></head>
  <body>
    <h1>Interaction signals evidence — theme: ${theme}</h1>
    <p><a href="index.html">All themes</a>. Columns: ${names.map((n) => PACKAGES[n].label).join(' / ')}. Click an image for the original. See README.md.</p>
    ${rows.join('\n    ')}
  </body>
</html>
`
    )
  }
  await fmt(
    path.join(HERE, 'index.html'),
    `<!doctype html>
<html lang="en">
  <head><meta charset="UTF-8" /><title>Interaction signals evidence</title><style>${style}</style></head>
  <body>
    <h1>Interaction signals evidence</h1>
    <p>Generated by capture.mjs. Three columns per row: ${names.map((n) => PACKAGES[n].label).join(' / ')}. The machine verdict is computed-style-diff.md; README.md says what to look at.</p>
    <ul>
      ${THEMES.map((t) => `<li><a href="gallery-${t}.html">${t}</a></li>`).join('\n      ')}
    </ul>
  </body>
</html>
`
  )
}
