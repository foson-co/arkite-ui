// hover-signals round-01 independent verifier: shared helpers.
// Throwaway consumer apps are built from packed tarballs outside the repo,
// served locally and measured with Playwright (Chromium and WebKit).
// Nothing here is imported by the package or its tests.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const HERE = path.dirname(fileURLToPath(import.meta.url))
export const REPO = path.resolve(HERE, '../../../..')

export function run(cmd, args, cwd) {
  return execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
}

/** Unpack a tarball into <app>/node_modules/@arkite-ui/core and link peers from the repo. */
export function makeApp(tgz, tag, workRoot = os.tmpdir()) {
  const app = path.join(workRoot, `app-${tag}`)
  fs.rmSync(app, { recursive: true, force: true })
  const nm = path.join(app, 'node_modules')
  const unpack = path.join(app, 'unpack')
  fs.mkdirSync(unpack, { recursive: true })
  run('tar', ['-xzf', tgz, '-C', unpack])
  fs.mkdirSync(path.join(nm, '@arkite-ui'), { recursive: true })
  fs.renameSync(path.join(unpack, 'package'), path.join(nm, '@arkite-ui', 'core'))
  const pkg = JSON.parse(fs.readFileSync(path.join(nm, '@arkite-ui/core/package.json'), 'utf8'))
  const names = new Set([
    ...Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies }),
    'tw-animate-css',
    'react-dom',
    'tailwindcss',
  ])
  for (const name of names) {
    const installed = path.join(REPO, 'node_modules', name)
    if (!fs.existsSync(installed)) continue
    const link = path.join(nm, name)
    if (fs.existsSync(link)) continue
    fs.mkdirSync(path.dirname(link), { recursive: true })
    fs.symlinkSync(fs.realpathSync(installed), link, 'dir')
  }
  fs.cpSync(path.join(HERE, 'harness'), path.join(app, 'harness'), { recursive: true })
  return app
}

/** Vite production build with @tailwindcss/vite. cssMinify: false | 'esbuild' | 'lightningcss'. */
export async function buildApp(app, { cssEntry = 'app.css', cssMinify = false, out = 'out' } = {}) {
  const { build } = await import(path.join(REPO, 'node_modules/vite/dist/node/index.js'))
  const tailwindcss = (
    await import(path.join(REPO, 'node_modules/@tailwindcss/vite/dist/index.mjs'))
  ).default
  const outDir = path.join(app, out)
  await build({
    root: path.join(app, 'harness'),
    configFile: false,
    logLevel: 'error',
    base: './',
    plugins: [tailwindcss()],
    esbuild: { jsx: 'automatic' },
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: {
      alias: { 'virtual:acc-css': path.join(app, 'harness', cssEntry) },
      dedupe: ['react', 'react-dom'],
    },
    build: { outDir, emptyOutDir: true, reportCompressedSize: false, cssMinify, minify: false },
  })
  return outDir
}

/** The built CSS text of an out dir. */
export function builtCss(outDir) {
  const dir = path.join(outDir, 'assets')
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n')
}

export function serve(dir) {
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
  return new Promise((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }))
  )
}

// Playwright 1.58.2 expects webkit-2248; the machine cache has webkit-2359
// (same as the implementer's S0 and the previous change's Verify).
const WEBKIT = path.join(os.homedir(), 'Library/Caches/ms-playwright/webkit-2359/pw_run.sh')

export async function launch(engine) {
  const pw = await import(path.join(REPO, 'node_modules/playwright/index.mjs'))
  if (engine === 'webkit')
    return pw.webkit.launch(fs.existsSync(WEBKIT) ? { executablePath: WEBKIT } : {})
  return pw.chromium.launch()
}

// --- colour (independent of src/theme/contrast.ts) --------------------------

const lin = (c) => {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
export const luminance = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
export function contrast(a, b) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
export const close = (a, b, tol = 1) =>
  a.length >= 3 && [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= tol)

/** In-page helpers: colour string -> [r,g,b,a] via canvas; reference resolution. */
export const PAGE_HELPERS = `
window.__v = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1
  const cx = cv.getContext('2d', { willReadFrequently: true })
  const rgba = (c) => {
    if (!c || c === 'transparent') return [0,0,0,0]
    cx.clearRect(0,0,1,1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0,0,1,1)
    const d = cx.getImageData(0,0,1,1).data
    return [d[0], d[1], d[2], +(d[3]/255).toFixed(3)]
  }
  // Resolve a background-color expression on a fresh element placed under 'parent'.
  const ref = (expr, parent = document.body) => {
    const el = document.createElement('i')
    el.style.cssText = 'display:block;width:1px;height:1px;background-color:' + expr
    parent.appendChild(el)
    const s = getComputedStyle(el).backgroundColor
    el.remove()
    return s
  }
  const q = (m) => document.querySelector('[data-m="' + m + '"]')
  const v = (name, el = document.documentElement) => getComputedStyle(el).getPropertyValue(name).trim()
  return { rgba, ref, q, v }
})()
`

export const NO_TRANSITIONS =
  '*,*::before,*::after{transition:none!important;animation:none!important}'
