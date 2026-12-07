// Build throwaway consumer apps from packed tarballs.
//   node build.mjs --work <dir> --base <tgz> --cand <tgz> [--ctrl <tgz>]
// Writes <work>/builds.json: { <tag>: { <css>-<minify>: outDir } }.
//   base = tarball of c77bf1b (src identical to v0.24.0)
//   cand = tarball of the verified commit
import fs from 'node:fs'
import path from 'node:path'
import { buildApp, makeApp } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const work = path.resolve(opt('--work'))
fs.mkdirSync(work, { recursive: true })
const CSS = ['app', 'app-violet', 'app-theme', 'app-theme-p', 'app-before', 'app-before-p']
const plan = {
  base: { css: CSS, minify: ['none', 'lightningcss'] },
  cand: { css: CSS, minify: ['none', 'esbuild', 'lightningcss'] },
}
const builds = fs.existsSync(path.join(work, 'builds.json'))
  ? JSON.parse(fs.readFileSync(path.join(work, 'builds.json'), 'utf8'))
  : {}
for (const [tag, p] of Object.entries(plan)) {
  const tgz = opt('--' + tag)
  if (!tgz) continue
  const app = makeApp(path.resolve(tgz), tag, work)
  builds[tag] = { app }
  for (const css of p.css)
    for (const m of p.minify) {
      if (m !== 'none' && css !== 'app' && css !== 'app-violet') continue
      const out = `out-${css}-${m}`
      const t0 = Date.now()
      await buildApp(app, { cssEntry: `${css}.css`, cssMinify: m === 'none' ? false : m, out })
      builds[tag][`${css}-${m}`] = path.join(app, out)
      console.log(`${tag} ${out} ${Date.now() - t0}ms`)
    }
}
fs.writeFileSync(path.join(work, 'builds.json'), JSON.stringify(builds, null, 2))
