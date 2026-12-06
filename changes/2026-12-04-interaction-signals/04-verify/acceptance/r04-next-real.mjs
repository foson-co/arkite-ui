// Round-04 independent verifier: AC-46 on a REAL `next build` (not the
// postcss+cssnano equivalent). Copies smoke/next out of the repo, installs the
// packed tarball as @arkite-ui/core, builds with `next build` per consumer CSS
// variant, serves with `next start`, real pointer hover on the first primary
// Button, classifies against colours resolved in the same page.
//
//   node r04-next-real.mjs <tgz> <work dir> [label]
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { REPO, chromium, contrast, PAGE_HELPERS } from './lib.mjs'

const [tgz, workArg, label = 'cand'] = process.argv.slice(2)
const work = path.resolve(workArg, `next-${label}`)
fs.rmSync(work, { recursive: true, force: true })
fs.mkdirSync(work, { recursive: true })
const SMOKE = path.join(REPO, 'smoke/next')
for (const f of [
  'app',
  'next.config.mjs',
  'postcss.config.mjs',
  'tsconfig.json',
  'next-env.d.ts',
  'package.json',
])
  fs.cpSync(path.join(SMOKE, f), path.join(work, f), { recursive: true })
const nm = path.join(work, 'node_modules')
fs.mkdirSync(path.join(nm, '@arkite-ui'), { recursive: true })
for (const e of fs.readdirSync(path.join(SMOKE, 'node_modules'))) {
  if (e === '@arkite-ui' || e === '.pnpm' || e.startsWith('.')) continue
  if (e.startsWith('@')) {
    fs.mkdirSync(path.join(nm, e), { recursive: true })
    for (const s of fs.readdirSync(path.join(SMOKE, 'node_modules', e)))
      fs.symlinkSync(fs.realpathSync(path.join(SMOKE, 'node_modules', e, s)), path.join(nm, e, s))
  } else fs.symlinkSync(fs.realpathSync(path.join(SMOKE, 'node_modules', e)), path.join(nm, e))
}
const unpack = path.join(work, 'unpack')
fs.mkdirSync(unpack)
execFileSync('tar', ['-xzf', path.resolve(tgz), '-C', unpack])
fs.renameSync(path.join(unpack, 'package'), path.join(nm, '@arkite-ui/core'))
const pkg = JSON.parse(fs.readFileSync(path.join(nm, '@arkite-ui/core/package.json'), 'utf8'))
for (const name of Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies })) {
  const link = path.join(nm, name)
  if (fs.existsSync(link)) continue
  const inst = path.join(REPO, 'node_modules', name)
  if (!fs.existsSync(inst)) continue
  fs.mkdirSync(path.dirname(link), { recursive: true })
  fs.symlinkSync(fs.realpathSync(inst), link)
}
const BASE = fs.readFileSync(path.join(SMOKE, 'app/globals.css'), 'utf8')
const VARIANTS = {
  default: '',
  'cp-@theme': '@theme { --color-primary: #2563eb; }\n',
  'cp-@layer-base': '@layer base { :root { --color-primary: #2563eb; } }\n',
  'cp-:root': ':root { --color-primary: #2563eb; }\n',
  'p-:root': ':root { --primary: 221 83% 53%; }\n',
  'cp-#root-like (body > *)': 'body > * { --color-primary: #2563eb; }\n',
}
const next = path.join(nm, 'next/dist/bin/next')
const browser = await (await chromium()).launch()
const rows = []
let port = 3901
for (const [name, extra] of Object.entries(VARIANTS)) {
  fs.writeFileSync(path.join(work, 'app/globals.css'), BASE + extra)
  fs.rmSync(path.join(work, '.next'), { recursive: true, force: true })
  execFileSync('node', [next, 'build'], {
    cwd: work,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  })
  const cssDir = path.join(work, '.next/static/css')
  const css = fs
    .readdirSync(cssDir)
    .map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8'))
    .join('\n')
  const cond = (css.match(/@container style\([^{]*/) ?? [''])[0]
  const props = (css.match(/@property --arkite-[a-z-]+/g) ?? []).join(' ')
  const p = port++
  const srv = spawn('node', [next, 'start', '-p', String(p)], {
    cwd: work,
    stdio: 'ignore',
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  })
  let ok = false
  for (let i = 0; i < 60 && !ok; i++) {
    await new Promise((r) => setTimeout(r, 500))
    try {
      ok = (await fetch(`http://127.0.0.1:${p}/`)).ok
    } catch {}
  }
  for (const mode of ['light', 'dark']) {
    const page = await browser.newPage()
    await page.addInitScript(PAGE_HELPERS)
    await page.goto(`http://127.0.0.1:${p}/`)
    if (mode === 'dark') await page.evaluate(() => document.documentElement.classList.add('dark'))
    await page.addStyleTag({ content: '*{transition:none!important}' })
    const btn = page.locator('button', { hasText: 'Open modal' })
    await btn.waitFor()
    await page.mouse.move(5, 5)
    const rest = await btn.evaluate((e) => window.__acc.rgba(getComputedStyle(e).backgroundColor))
    await btn.hover()
    await page.waitForTimeout(50)
    const r = await btn.evaluate((e, restRgb) => {
      const x = `rgb(${restRgb[0]}, ${restRgb[1]}, ${restRgb[2]})`
      const mk = (bg) => {
        const d = document.createElement('div')
        d.style.backgroundColor = bg
        document.body.appendChild(d)
        const v = window.__acc.rgba(getComputedStyle(d).backgroundColor)
        d.remove()
        return v
      }
      const cs = getComputedStyle(e)
      return {
        hovered: e.matches(':hover'),
        bg: window.__acc.rgba(cs.backgroundColor),
        raw: cs.backgroundColor,
        fg: window.__acc.rgba(cs.color),
        darken: mk(`color-mix(in oklab, ${x} 88%, black)`),
        lighten: mk(`color-mix(in oklab, ${x} 88%, white)`),
      }
    }, rest)
    const eq = (a, c) => a.slice(0, 3).every((v, i) => Math.abs(v - c[i]) <= 1)
    const cls = eq(r.bg, r.darken) ? 'DARKEN' : eq(r.bg, r.lighten) ? 'LIGHTEN' : 'OTHER'
    rows.push({
      label,
      variant: name,
      mode,
      hovered: r.hovered,
      rest: rest.slice(0, 3),
      hover: r.bg.slice(0, 3),
      raw: r.raw,
      cls,
      text: +contrast(r.bg, r.fg).toFixed(2),
      cond: !!cond,
      props,
    })
    await page.close()
  }
  srv.kill()
}
await browser.close()
const nv = JSON.parse(fs.readFileSync(path.join(nm, 'next/package.json'), 'utf8')).version
console.log(JSON.stringify({ next: nv, rows }, null, 1))
