// Build throwaway consumer apps from packed tarballs.
//   node build.mjs --candidate <tgz> --soot <tgz> --work <dir>
// Writes <work>/<pkg>/out-<css>-<minify>/ and <work>/builds.json.
import fs from 'node:fs'
import path from 'node:path'
import { buildApp, makeApp } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const work = path.resolve(opt('--work'))
fs.mkdirSync(work, { recursive: true })
const pkgs = { candidate: opt('--candidate'), soot: opt('--soot') }
const minifies = (opt('--minify') ?? 'none,esbuild,lightningcss').split(',')
const builds = {}
for (const [tag, tgz] of Object.entries(pkgs)) {
  if (!tgz) continue
  const app = makeApp(path.resolve(tgz), tag, work)
  builds[tag] = { app }
  for (const css of ['app', 'app-violet']) {
    for (const m of minifies) {
      const out = `out-${css}-${m}`
      const t0 = Date.now()
      await buildApp(app, { cssEntry: `${css}.css`, cssMinify: m === 'none' ? false : m, out })
      builds[tag][`${css}-${m}`] = path.join(app, out)
      console.log(`${tag} ${out} ${Date.now() - t0}ms`)
    }
  }
}
fs.writeFileSync(path.join(work, 'builds.json'), JSON.stringify(builds, null, 2))
