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
