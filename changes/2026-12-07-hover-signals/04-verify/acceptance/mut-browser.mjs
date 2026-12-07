// Mutation helper for the verifier's browser scenarios: patch the packed
// package inside a throwaway app (never the repo), rebuild, rerun.
//   node mut-browser.mjs --work <dir> --cand <tgz> --file <path in package>
//        --find <text> --replace <text> [--only AC-01,...] [--buttons <btn-base.json>]
// Exit code 1 = at least one scenario failed (the mutation was caught).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { HERE, buildApp, makeApp } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
const work = path.resolve(opt('--work'))
fs.mkdirSync(work, { recursive: true })
const app = makeApp(path.resolve(opt('--cand')), 'mut', work)
const file = path.join(app, 'node_modules/@arkite-ui/core', opt('--file'))
const files = opt('--file').includes('*')
  ? fs
      .readdirSync(path.dirname(file))
      .filter((f) => f.endsWith('.js'))
      .map((f) => path.join(path.dirname(file), f))
  : [file]
let hits = 0
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  if (!src.includes(opt('--find'))) continue
  fs.writeFileSync(f, src.split(opt('--find')).join(opt('--replace')))
  hits++
}
if (!hits) throw new Error('mutation target not found')
const builds = { mut: { app } }
for (const css of ['app', 'app-violet'])
  builds.mut[`${css}-none`] = await buildApp(app, {
    cssEntry: `${css}.css`,
    out: `out-${css}-none`,
  })
fs.writeFileSync(path.join(work, 'builds.json'), JSON.stringify(builds))
let failed = false
const run = (script, extra) => {
  try {
    const out = execFileSync('node', [path.join(HERE, script), ...extra], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    console.log(
      out
        .split('\n')
        .slice(0, 6)
        .map((l) => l.slice(0, 300))
        .join('\n')
    )
    return out
  } catch (e) {
    failed = true
    console.log(
      String(e.stdout)
        .split('\n')
        .slice(0, 6)
        .map((l) => l.slice(0, 300))
        .join('\n')
    )
    return ''
  }
}
const only = opt('--only')
const out = run('hover20.mjs', [
  '--work',
  work,
  '--tag',
  'mut',
  '--engine',
  'chromium',
  ...(only ? ['--only', only] : []),
])
if (/FAIL/.test(out) || !/ (\d+)\/\1 checked/.test(out)) failed = true
if (opt('--buttons')) {
  run('buttons.mjs', [
    '--work',
    work,
    '--tag',
    'mut',
    '--engine',
    'chromium',
    '--out',
    path.join(work, 'btn-mut.json'),
  ])
  const chk = run('buttons-check.mjs', [path.join(work, 'btn-mut.json'), opt('--buttons')])
  if (/: FAIL/.test(chk)) failed = true
}
console.log(failed ? 'CAUGHT' : 'NOT CAUGHT')
process.exitCode = failed ? 1 : 0
