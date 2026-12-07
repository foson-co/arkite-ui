// AC-05 (I-3) / AC-15 light / AC-06: compare the candidate's raw measurements
// with the frozen v0.24.0 fixture (recorded once from the c77bf1b build with
// hover20.mjs --tag base). Exact computed strings, every measured position
// and the real-pointer hover of four primary Buttons.
//   node compare.mjs <fixture.json> <candidate.json>
import fs from 'node:fs'

const [fx, cand] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')))
const want = new Map(fx.results.map((r) => [r.id, r.raw]))
// Scenarios whose AC promises "same as v0.24.0".
const isBase = (id) =>
  id.startsWith('AC-05 ') ||
  id.startsWith('AC-06 ') ||
  (id.startsWith('AC-15 ') && id.endsWith(' light'))
let n = 0
let bad = 0
for (const r of cand.results) {
  if (!isBase(r.id)) continue
  n++
  const w = want.get(r.id)
  if (!w) {
    bad++
    console.log('MISSING in fixture:', r.id)
    continue
  }
  const diffs = Object.keys(w).filter((k) => w[k] !== r.raw[k])
  if (diffs.length) {
    bad++
    console.log('DIFF', r.id, JSON.stringify(diffs.map((k) => ({ k, v024: w[k], cand: r.raw[k] }))))
  }
}
// round-02 (AC-35, rev 3): the second .dark subtree (dk0..dk3, the .dark inside
// a .dark, btnDk2) under the AC-15 light themes must equal v0.24.0's nested
// .dark value (frozen 'nestedDark' / 'btnDark'), and so must the AC-35
// scenarios' every position.
let n35 = 0
for (const r of cand.results) {
  const m = r.id.match(/^AC-(15|35) (themeToCSS|themeFileToCSS|applyTheme)\((#\w+)\) light$/)
  if (!m) continue
  const w = want.get(`AC-15 ${m[2]}(${m[3]}) light`)
  if (!w) continue
  n35++
  const diffs = []
  for (const k of ['nestedDark', 'dk0', 'dk1', 'dk2', 'dk3', 'bodyChild'])
    if (k in r.raw && r.raw[k] !== w.nestedDark)
      diffs.push({ k, v024: w.nestedDark, cand: r.raw[k] })
  for (const k of ['btnDark', 'btnDk2'])
    if (k in r.raw && r.raw[k] !== w.btnDark) diffs.push({ k, v024: w.btnDark, cand: r.raw[k] })
  if (diffs.length) {
    bad++
    console.log('DIFF-35', r.id, JSON.stringify(diffs))
  }
}
console.log(
  `${cand.engine}: AC-15/AC-35 light scenarios with every .dark position = v0.24.0 nested .dark: ${n35} checked`
)
// Discrimination: #20 scenarios must differ from v0.24.0 somewhere.
const changed = cand.results.filter(
  (r) =>
    /^AC-0[1-3] /.test(r.id) &&
    want.has(r.id) &&
    Object.keys(r.raw).some((k) => want.get(r.id)[k] !== r.raw[k])
).length
const total = cand.results.filter((r) => /^AC-0[1-3] /.test(r.id) && want.has(r.id)).length
console.log(
  `${cand.engine}: ${n - bad}/${n} v0.24.0-identical scenarios match the frozen fixture; #20 scenarios differing from v0.24.0: ${changed}/${total}`
)
process.exitCode = bad ? 1 : 0
