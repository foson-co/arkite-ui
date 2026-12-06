// Independent acceptance harness (round-01 verifier), shared helpers.
//
// Written by the independent verifier from the Proposal's AC text, not from
// the implementation. Builds throwaway consumer apps from packed tarballs
// (outside the repository), serves them, and measures with Playwright.
//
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

/** Unpack a tarball into <app>/node_modules/@arkite-ui/core and link peers. */
export function makeApp(tgz, tag, workRoot = os.tmpdir()) {
  const app = fs.mkdtempSync(path.join(workRoot, `acc-${tag}-`))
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
    resolve: {
      alias: { 'virtual:acc-css': path.join(app, 'harness', cssEntry) },
      dedupe: ['react', 'react-dom'],
    },
    build: { outDir, emptyOutDir: true, reportCompressedSize: false, cssMinify, minify: false },
  })
  return outDir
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

export async function chromium() {
  const pw = await import(path.join(REPO, 'node_modules/playwright/index.mjs'))
  return pw.chromium
}

// --- colour ----------------------------------------------------------------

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
/** sRGB alpha composite of [r,g,b,a(0..1)] over opaque [r,g,b]. */
export function over(top, base) {
  const a = top[3] ?? 1
  return [0, 1, 2].map((i) => Math.round(top[i] * a + base[i] * (1 - a)))
}

/** In-page: resolve any CSS colour string to [r,g,b,a(0..1)] via canvas. */
export const PAGE_HELPERS = `
window.__acc = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1
  const cx = cv.getContext('2d', { willReadFrequently: true })
  const rgba = (c) => {
    if (!c || c === 'transparent') return [0,0,0,0]
    cx.clearRect(0,0,1,1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0,0,1,1)
    const d = cx.getImageData(0,0,1,1).data
    return [d[0], d[1], d[2], +(d[3]/255).toFixed(3)]
  }
  // Effective opaque background behind an element: walk up compositing.
  const bgOf = (el) => {
    const layers = []
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor)
      if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break }
    }
    let base = [255,255,255]
    for (let i = layers.length - 1; i >= 0; i--) {
      const t = layers[i]; const a = t[3]
      base = [0,1,2].map((k) => Math.round(t[k]*a + base[k]*(1-a)))
    }
    return base
  }
  const v = (name, el = document.body) => getComputedStyle(el).getPropertyValue(name).trim()
  return { rgba, bgOf, v }
})()
`
