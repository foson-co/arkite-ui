#!/usr/bin/env node
/**
 * Independent acceptance harness for changes/2026-12-09-bundle-budget
 * (AC-01 … AC-11, written from 00-proposal.md / 01-design.md, not from the
 * implementation).
 *
 * Every case runs scripts/verify-tree-shaking.mjs inside a throwaway "shadow
 * repo" (copy of the script, api-report.txt, bundle-*.txt and the fixtures;
 * node_modules symlinked), against one packed tarball (--source). The real
 * repo's snapshot files are never written. src/ mutations (AC-10, AC-11) are
 * built in a `git archive HEAD` copy, never in the working tree.
 *
 * Usage (repo root, after `pnpm build`):
 *   node changes/2026-12-09-bundle-budget/04-verify/acceptance/run-acceptance.mjs
 *       [--tgz <packed tarball>]   reuse a tarball instead of `pnpm pack`
 *       [--only <substring>]       run only cases whose id contains it
 *       [--skip-src]               skip AC-10/AC-11 (they rebuild the package twice)
 *       [--mutants]                run the directed mutation suite instead
 *
 * Exit code 0 when every case passes (or, with --mutants, every mutant is
 * killed by at least one case).
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REPO = path.resolve(HERE, '../../../..')
const requireRepo = createRequire(path.join(REPO, 'package.json'))
const fc = requireRepo('fast-check')
const { build } = await import(requireRepo.resolve('vite'))

const args = parseArgs({
  options: {
    tgz: { type: 'string' },
    only: { type: 'string' },
    'skip-src': { type: 'boolean', default: false },
    mutants: { type: 'boolean', default: false },
  },
}).values

const SCRIPT_TEXT = fs.readFileSync(path.join(REPO, 'scripts/verify-tree-shaking.mjs'), 'utf8')
const SNAPSHOT_TEXT = fs.readFileSync(path.join(REPO, 'bundle-sizes.txt'), 'utf8')
const API_TEXT = fs.readFileSync(path.join(REPO, 'api-report.txt'), 'utf8')
const RUNTIME = [...API_TEXT.matchAll(/^value (\w+):/gm)].map((m) => m[1])

const tmpRoot = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'bb-verify-')))
const cleanup = []
process.on('exit', () => {
  for (const dir of cleanup) fs.rmSync(dir, { recursive: true, force: true })
  fs.rmSync(tmpRoot, { recursive: true, force: true })
})

// ---------------------------------------------------------------------------
// Spec oracle (00-proposal.md AC-03/AC-04), integer arithmetic only
// ---------------------------------------------------------------------------

const specTolerance = (s) => Math.max(1000, Math.floor((s + 9) / 10)) // max(1000, ⌈s × 0.10⌉)
const fmt = (n) => n.toLocaleString('en-US')

/** Snapshot value S below M with M − S exactly at / one past the tolerance. */
function growBoundary(m) {
  let k = 0
  while (k + 1 <= specTolerance(m - (k + 1))) k += 1
  return { pass: m - k, fail: m - (k + 1) }
}
/** Snapshot value S above M with S − M exactly at / one past the tolerance. */
function shrinkBoundary(m) {
  let k = 0
  while (k + 1 <= specTolerance(m + k + 1)) k += 1
  return { pass: m + k, fail: m + k + 1 }
}

function parseSnapshot(text) {
  const map = new Map()
  for (const line of text.split('\n')) {
    if (line === '' || line.startsWith('#')) continue
    const [name, bytes] = line.split(' ')
    map.set(name, Number(bytes))
  }
  return map
}
const HEADER = SNAPSHOT_TEXT.split('\n')
  .filter((l) => l.startsWith('#'))
  .join('\n')
function snapshotText(map) {
  return `${HEADER}\n\n${[...map].map(([n, b]) => `${n} ${b}`).join('\n')}\n`
}

// ---------------------------------------------------------------------------
// Shadow repo + gate runner
// ---------------------------------------------------------------------------

let TGZ = args.tgz && path.resolve(args.tgz)
if (!TGZ) {
  const packDir = path.join(tmpRoot, 'pack')
  fs.mkdirSync(packDir)
  const r = spawnSync('pnpm', ['pack', '--pack-destination', packDir], {
    cwd: REPO,
    encoding: 'utf8',
  })
  if (r.status !== 0) throw new Error(`pnpm pack failed:\n${r.stdout}${r.stderr}`)
  TGZ = path.join(
    packDir,
    fs.readdirSync(packDir).find((f) => f.endsWith('.tgz'))
  )
}

let shadowSeq = 0
/** A throwaway repo root with the gate script (optionally transformed). */
const base = () => globalThis.__MUTANT__ ?? SCRIPT_TEXT
function makeShadow({ script = base(), snapshot = SNAPSHOT_TEXT, api = API_TEXT } = {}) {
  const dir = path.join(tmpRoot, `shadow-${shadowSeq++}`)
  fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'scripts/verify-tree-shaking.mjs'), script)
  fs.writeFileSync(path.join(dir, 'api-report.txt'), api)
  if (snapshot !== null) fs.writeFileSync(path.join(dir, 'bundle-sizes.txt'), snapshot)
  fs.copyFileSync(path.join(REPO, 'bundle-isolation.txt'), path.join(dir, 'bundle-isolation.txt'))
  fs.cpSync(path.join(REPO, 'smoke/treeshake/src'), path.join(dir, 'smoke/treeshake/src'), {
    recursive: true,
  })
  fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(dir, 'node_modules'), 'dir')
  return dir
}

function gate(shadow, gateArgs, { source = TGZ } = {}) {
  const r = spawnSync(
    process.execPath,
    [path.join(shadow, 'scripts/verify-tree-shaking.mjs'), '--source', source, ...gateArgs],
    { cwd: shadow, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
  )
  return { code: r.status, out: `${r.stdout}\n${r.stderr}` }
}

const readSnap = (shadow) => fs.readFileSync(path.join(shadow, 'bundle-sizes.txt'), 'utf8')

/** Names listed under `outside tolerance:` split by direction (from the SZ-2 detail). */
function outsideTolerance(out) {
  const sz2 = out.split('\n').find((l) => l.includes('SZ-2')) ?? ''
  const grewPart =
    (sz2.match(/grew: (.*?)(?:; shrank \(snapshot stale\):|— if intended|$)/) ?? [])[1] ?? ''
  const shrankPart =
    (sz2.match(/shrank \(snapshot stale\): (.*?)(?:— if intended|$)/) ?? [])[1] ?? ''
  const names = (s) =>
    s
      .split('; ')
      .map((x) => x.trim().split(' ')[0])
      .filter(Boolean)
  return { grew: new Set(names(grewPart)), shrank: new Set(names(shrankPart)), sz2 }
}

const setEq = (a, b) => a.size === b.size && [...a].every((x) => b.has(x))
function assert(cond, message) {
  if (!cond) throw new Error(message)
}

// ---------------------------------------------------------------------------
// Independent measurement oracle (AC-02): own external rule, own closure walk
// ---------------------------------------------------------------------------

const BUNDLED = /^(@arkite-ui\/core|clsx|tailwind-merge)(\/|$)/
async function oracleMeasure(appDir) {
  const entryDir = path.join(appDir, 'src', 'export-sizes')
  const input = {}
  const nameOf = new Map()
  for (const f of fs.readdirSync(entryDir).filter((f) => f.endsWith('.js'))) {
    const file = path.join(entryDir, f)
    const m = fs.readFileSync(file, 'utf8').match(/^export \{ (\w+) \} from '@arkite-ui\/core'\n$/)
    assert(m, `unexpected entry content in ${f}`)
    input[f.replace(/\.js$/, '')] = file
    nameOf.set(file, m[1])
  }
  const res = await build({
    root: appDir,
    configFile: false,
    logLevel: 'silent',
    esbuild: { jsx: 'automatic' },
    build: {
      write: false,
      reportCompressedSize: false,
      rollupOptions: {
        input,
        external: (id) =>
          !(id.startsWith('.') || id.startsWith('\0') || path.isAbsolute(id) || BUNDLED.test(id)),
        preserveEntrySignatures: 'strict',
        output: { experimentalMinChunkSize: 0 },
      },
    },
  })
  const chunks = (Array.isArray(res) ? res : [res])
    .flatMap((o) => o.output)
    .filter((o) => o.type === 'chunk')
  const byFile = new Map(chunks.map((c) => [c.fileName, c]))
  const sizes = new Map()
  const code = new Map()
  for (const entry of chunks.filter((c) => c.isEntry)) {
    const seen = new Set([entry.fileName])
    const stack = [entry.fileName]
    while (stack.length) {
      for (const imp of byFile.get(stack.pop()).imports)
        if (byFile.has(imp) && !seen.has(imp)) (seen.add(imp), stack.push(imp))
    }
    const closure = [...seen].map((f) => byFile.get(f))
    const name = nameOf.get(entry.facadeModuleId)
    sizes.set(
      name,
      closure.reduce((s, c) => s + gzipSync(Buffer.from(c.code), { level: 9 }).length, 0)
    )
    code.set(name, closure.map((c) => c.code).join('\n'))
  }
  return { sizes, code }
}

function keptDir(out) {
  const m = out.match(/kept: (\S+)/)
  assert(m, 'gate did not print kept: <dir>')
  cleanup.push(m[1])
  return path.join(m[1], 'app')
}

// ---------------------------------------------------------------------------
// Cases
// ---------------------------------------------------------------------------

let permutationDrift = 0
const MEASURED = parseSnapshot(SNAPSHOT_TEXT) // proven equal to the measurement by AC-02/AC-12
const cases = []
const test = (id, fn, { src = false } = {}) => cases.push({ id, fn, src })

test('AC-02 oracle: every runtime export measured as the proposal defines, top 10 printed', async () => {
  const shadow = makeShadow()
  const r = gate(shadow, ['--scenario', 'export-sizes', '--update-snapshot', '--keep'])
  assert(r.code === 0, `gate exit ${r.code}\n${r.out}`)
  const { sizes } = await oracleMeasure(keptDir(r.out))
  const gateOwn = parseSnapshot(readSnap(shadow))
  const gateDiffs = [...sizes].filter(([n, b]) => gateOwn.get(n) !== b)
  assert(
    gateDiffs.length === 0 && gateOwn.size === sizes.size,
    `gate measurement differs from oracle: ${JSON.stringify(gateDiffs.slice(0, 5))}`
  )
  assert(sizes.size === RUNTIME.length, `oracle measured ${sizes.size} of ${RUNTIME.length}`)
  assert(setEq(new Set(sizes.keys()), new Set(RUNTIME)), 'oracle names != runtime exports')
  const diffs = [...sizes].filter(([n, b]) => MEASURED.get(n) !== b)
  assert(
    diffs.length === 0,
    `committed snapshot differs from oracle: ${JSON.stringify(diffs.slice(0, 5))}`
  )
  const top = [...sizes].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 10)
  const printed = [...r.out.matchAll(/^\s+([\d,]+) B {2}(\w+)$/gm)].map((m) => [
    m[2],
    Number(m[1].replace(/,/g, '')),
  ])
  assert(printed.length === 10, `printed ${printed.length} largest exports, want 10`)
  assert(
    JSON.stringify(printed) === JSON.stringify(top),
    `top 10 mismatch\n${JSON.stringify(printed)}\n${JSON.stringify(top)}`
  )
})

const ROLES = ['growPass', 'growFail', 'shrinkPass', 'shrinkFail']
for (let rot = 0; rot < 4; rot += 1) {
  test(`AC-03/AC-04 boundaries, all ${RUNTIME.length} exports, rotation ${rot}`, () => {
    const snap = new Map()
    const expect = { grew: new Set(), shrank: new Set() }
    ;[...MEASURED.keys()].sort().forEach((name, i) => {
      const m = MEASURED.get(name)
      const role = ROLES[(i + rot) % 4]
      const g = growBoundary(m)
      const s = shrinkBoundary(m)
      const value = { growPass: g.pass, growFail: g.fail, shrinkPass: s.pass, shrinkFail: s.fail }[
        role
      ]
      snap.set(name, value)
      if (role === 'growFail') expect.grew.add(name)
      if (role === 'shrinkFail') expect.shrank.add(name)
    })
    const shadow = makeShadow({ snapshot: snapshotText(snap) })
    const r = gate(shadow, ['--scenario', 'export-sizes'])
    assert(r.code === 1, `exit ${r.code}, want 1`)
    const got = outsideTolerance(r.out)
    assert(
      setEq(got.grew, expect.grew),
      `grew set mismatch: got ${got.grew.size}, want ${expect.grew.size}; extra ${[...got.grew].filter((x) => !expect.grew.has(x))} missing ${[...expect.grew].filter((x) => !got.grew.has(x))}`
    )
    assert(
      setEq(got.shrank, expect.shrank),
      `shrank set mismatch: extra ${[...got.shrank].filter((x) => !expect.shrank.has(x))} missing ${[...expect.shrank].filter((x) => !got.shrank.has(x))}`
    )
    // AC-03 message: name, snapshot, measured, delta; AC-03/AC-04 hint
    const one = [...expect.grew][0]
    const m = MEASURED.get(one)
    const s = snap.get(one)
    assert(
      got.sz2.includes(`${one} ${fmt(s)} → ${fmt(m)} (+${fmt(m - s)}`),
      `grew line for ${one} lacks snapshot/measured/delta`
    )
    const two = [...expect.shrank][0]
    assert(
      got.sz2.includes(
        `${two} ${fmt(snap.get(two))} → ${fmt(MEASURED.get(two))} (−${fmt(snap.get(two) - MEASURED.get(two))}`
      ),
      `shrank line for ${two} lacks values`
    )
    assert(/snapshot stale/.test(got.sz2), 'AC-04: shrink not labelled stale')
    assert(
      /--update-snapshot/.test(got.sz2) && /MR/.test(got.sz2),
      'AC-03: no --update-snapshot / MR hint'
    )
    assert(/outside tolerance:/.test(r.out), 'AC-02: outside-tolerance block not printed')
  })
}

test('AC-03/AC-04 pass side alone exits 0 (no false positives at the boundary)', () => {
  const snap = new Map()
  ;[...MEASURED.keys()].sort().forEach((name, i) => {
    const m = MEASURED.get(name)
    snap.set(name, i % 2 ? growBoundary(m).pass : shrinkBoundary(m).pass)
  })
  const r = gate(makeShadow({ snapshot: snapshotText(snap) }), ['--scenario', 'export-sizes'])
  assert(r.code === 0, `exit ${r.code}\n${r.out.slice(-2000)}`)
})

test('AC-03/AC-04 [model] random snapshots vs the spec formula (fast-check, 4 runs)', () => {
  const names = [...MEASURED.keys()].sort()
  fc.assert(
    fc.property(
      fc.array(fc.integer({ min: -4000, max: 4000 }), {
        minLength: names.length,
        maxLength: names.length,
      }),
      (offsets) => {
        const snap = new Map(names.map((n, i) => [n, Math.max(0, MEASURED.get(n) + offsets[i])]))
        const expect = { grew: new Set(), shrank: new Set() }
        for (const [n, s] of snap) {
          const d = MEASURED.get(n) - s
          if (d > specTolerance(s)) expect.grew.add(n)
          else if (-d > specTolerance(s)) expect.shrank.add(n)
        }
        const r = gate(makeShadow({ snapshot: snapshotText(snap) }), ['--scenario', 'export-sizes'])
        const got = outsideTolerance(r.out)
        const anyFail = expect.grew.size + expect.shrank.size > 0
        return (
          r.code === (anyFail ? 1 : 0) &&
          setEq(got.grew, expect.grew) &&
          setEq(got.shrank, expect.shrank)
        )
      }
    ),
    { numRuns: 4, seed: 20261209 }
  )
})

test('AC-05 missing and unknown names are listed; SZ-2 still checks the rest', () => {
  const snap = new Map(MEASURED)
  snap.delete('Badge')
  snap.delete('useToast')
  snap.set('NotAnExport', 1)
  snap.set('badge', MEASURED.get('Badge'))
  const r = gate(makeShadow({ snapshot: snapshotText(snap) }), ['--scenario', 'export-sizes'])
  assert(r.code === 1, `exit ${r.code}`)
  const sz1 = r.out.split('\n').find((l) => l.includes('SZ-1')) ?? ''
  for (const n of ['Badge', 'useToast', 'NotAnExport', 'badge'])
    assert(sz1.includes(n), `SZ-1 does not list ${n}: ${sz1}`)
  assert(/✓ SZ-2/.test(r.out), 'SZ-2 should still pass on the intersection')
})

test('AC-05 only an extra name (nothing missing) still fails', () => {
  const snap = new Map(MEASURED)
  snap.set('Zzz', 5)
  const r = gate(makeShadow({ snapshot: snapshotText(snap) }), ['--scenario', 'export-sizes'])
  assert(r.code === 1 && /✗ SZ-1.*Zzz/.test(r.out), `exit ${r.code}`)
})

test('AC-06 [property] repeated --update-snapshot is byte-identical; format and code-point order; api-report order does not change names/order (fast-check, 3 runs)', () => {
  const s1 = makeShadow({ snapshot: null })
  assert(
    gate(s1, ['--scenario', 'export-sizes', '--update-snapshot']).code === 0,
    'first update failed'
  )
  const first = readSnap(s1)
  assert(
    gate(s1, ['--scenario', 'export-sizes', '--update-snapshot']).code === 0,
    'second update failed'
  )
  assert(readSnap(s1) === first, 'two consecutive updates differ')
  // format
  const lines = first.split('\n')
  assert(lines.at(-1) === '', 'no trailing newline')
  let i = 0
  while (lines[i].startsWith('#')) i += 1
  assert(i > 0, 'no leading # comment')
  while (lines[i] === '') i += 1
  const body = lines.slice(i, -1)
  assert(
    body.every((l) => /^\w+ \d+$/.test(l)),
    'body line not `<name> <bytes>`'
  )
  const names = body.map((l) => l.split(' ')[0])
  const cp = [...names].sort((a, b) => {
    const A = [...a].map((c) => c.codePointAt(0))
    const B = [...b].map((c) => c.codePointAt(0))
    for (let k = 0; k < Math.min(A.length, B.length); k += 1) if (A[k] !== B[k]) return A[k] - B[k]
    return A.length - B.length
  })
  assert(JSON.stringify(names) === JSON.stringify(cp), 'not in code point order')
  assert(
    names.length === RUNTIME.length && setEq(new Set(names), new Set(RUNTIME)),
    'not exactly one line per runtime export'
  )
  assert(
    first === SNAPSHOT_TEXT,
    'regenerated snapshot differs from the committed bundle-sizes.txt'
  )
  // property: the order of api-report.txt does not leak into the file
  const apiLines = API_TEXT.split('\n')
  const valueIdx = apiLines.map((l, k) => (l.startsWith('value ') ? k : -1)).filter((k) => k >= 0)
  fc.assert(
    fc.property(
      fc.shuffledSubarray(valueIdx, { minLength: valueIdx.length, maxLength: valueIdx.length }),
      (perm) => {
        const out = [...apiLines]
        valueIdx.forEach((k, j) => (out[k] = apiLines[perm[j]]))
        const sh = makeShadow({ snapshot: null, api: out.join('\n') })
        const r = gate(sh, ['--scenario', 'export-sizes', '--update-snapshot'])
        // Not byte-identical: entry order changes chunk file names, which moves a
        // few gzip bytes (observed ≤ 10 B). AC-06 only promises identity for the
        // same input; here: same names, same order, drift far below tolerance.
        const got = readSnap(sh)
        const a = parseSnapshot(first)
        const b = parseSnapshot(got)
        const sameOrder = JSON.stringify([...a.keys()]) === JSON.stringify([...b.keys()])
        const maxDrift = Math.max(...[...a].map(([n, v]) => Math.abs(v - b.get(n))))
        permutationDrift = Math.max(permutationDrift, maxDrift)
        return r.code === 0 && sameOrder && maxDrift < 100
      }
    ),
    { numRuns: 3, seed: 6 }
  )
  console.log(`      (api-report order permutations: max per-export drift ${permutationDrift} B)`)
})

test('AC-07 --update-snapshot argument rule and rewrite-then-compare', () => {
  for (const sel of [['full'], ['button-only', 'lazy-route'], ['motion', 'tarball-shape']]) {
    const r = gate(makeShadow(), ['--update-snapshot', ...sel.flatMap((s) => ['--scenario', s])])
    assert(r.code === 2, `--update-snapshot with ${sel} exit ${r.code}, want 2`)
  }
  const stale = new Map([...MEASURED].map(([n, b]) => [n, b + 50_000]))
  const sh = makeShadow({ snapshot: `${snapshotText(stale)}garbage line here\n` })
  const r = gate(sh, ['--scenario', 'export-sizes', '--update-snapshot'])
  assert(r.code === 0, `update over a stale + unparsable snapshot exit ${r.code}`)
  assert(readSnap(sh) === SNAPSHOT_TEXT, 'update did not rewrite to the measurement')
  // isolation-only update must not touch bundle-sizes.txt
  const sh2 = makeShadow({ snapshot: snapshotText(stale) })
  const before = readSnap(sh2)
  gate(sh2, ['--scenario', 'isolation', '--update-snapshot'])
  assert(readSnap(sh2) === before, 'isolation-only update rewrote bundle-sizes.txt')
})

test('AC-07 / I-3 no write without --update-snapshot (even when failing)', () => {
  const stale = new Map([...MEASURED].map(([n, b]) => [n, b + 50_000]))
  const sh = makeShadow({ snapshot: snapshotText(stale) })
  const list = (d) =>
    fs
      .readdirSync(d, { recursive: true })
      .filter((p) => !p.startsWith('node_modules'))
      .map((p) => [
        p,
        fs.statSync(path.join(d, p)).mtimeMs,
        fs.statSync(path.join(d, p)).isFile() ? fs.readFileSync(path.join(d, p), 'utf8') : '',
      ])
  const before = JSON.stringify(list(sh))
  const r = gate(sh, ['--scenario', 'export-sizes', '--scenario', 'isolation'])
  assert(r.code === 1, `exit ${r.code}`)
  assert(
    JSON.stringify(list(sh)) === before,
    'the shadow repo changed during a run without --update-snapshot'
  )
})

test('AC-08 missing snapshot and unparsable lines fail with the line printed', () => {
  const r = gate(makeShadow({ snapshot: null }), [
    '--scenario',
    'export-sizes',
    '--scenario',
    'full',
  ])
  assert(r.code === 1, `missing: exit ${r.code}`)
  assert(
    /could not run.*bundle-sizes\.txt.*--update-snapshot/.test(r.out),
    'missing: no --update-snapshot hint'
  )
  assert(/✓ AC-06/.test(r.out), 'missing: the other scenario (full) should still run')
  for (const bad of [
    'Badge abc',
    'Badge -5',
    'Badge 1.5',
    'Badge',
    'Badge 1 2',
    'Badge 1,000',
    'Badge 0x10',
  ]) {
    const snap = new Map(MEASURED)
    snap.delete('Badge')
    const text = `${snapshotText(snap)}${bad}\n`
    const r2 = gate(makeShadow({ snapshot: text }), ['--scenario', 'export-sizes'])
    assert(r2.code === 1, `"${bad}": exit ${r2.code}`)
    assert(r2.out.includes(`"${bad}"`), `"${bad}": line not printed`)
  }
  const dup = `${SNAPSHOT_TEXT}Badge ${MEASURED.get('Badge')}\n`
  const r3 = gate(makeShadow({ snapshot: dup }), ['--scenario', 'export-sizes'])
  assert(
    r3.code === 1 && /Badge/.test(r3.out) && /could not run/.test(r3.out),
    'duplicate line accepted'
  )
})

test('AC-09 a runtime export the package does not export cannot pass', () => {
  const api = API_TEXT.replace(/^(value Badge:.*)$/m, '$1\n\nvalue GhostExport: () => null')
  const snap = `${SNAPSHOT_TEXT}GhostExport 1000\n`
  const r = gate(makeShadow({ api, snapshot: snap }), ['--scenario', 'export-sizes'])
  assert(r.code === 1, `exit ${r.code}`)
  assert(
    /scenario "export-sizes" could not run/.test(r.out),
    'expected the scenario to be unable to run'
  )
})

test('AC-09 api-report with no runtime export cannot pass vacuously', () => {
  const api = API_TEXT.replace(/^value /gm, 'valu_ ')
  const r = gate(makeShadow({ api, snapshot: `${HEADER}\n` }), ['--scenario', 'export-sizes'])
  assert(r.code === 1, `exit ${r.code}`)
})

test('AC-09 fault injection: entry that exports nothing → could not run (vacuous)', () => {
  const script = mutate(
    base(),
    "fs.writeFileSync(file, `export { ${name} } from '${PACKAGE_NAME}'\\n`)",
    "fs.writeFileSync(file, dirName === 'export-sizes' ? `export {} from '${PACKAGE_NAME}'\\n` : `export { ${name} } from '${PACKAGE_NAME}'\\n`)"
  )
  const r = gate(makeShadow({ script }), ['--scenario', 'export-sizes'])
  assert(r.code === 1 && /could not run.*vacuous/.test(r.out), `exit ${r.code}`)
})

test('AC-09 fault injection: one entry short → could not run (count mismatch)', () => {
  const script = mutate(
    base(),
    "writeExportEntries(ctx, 'export-sizes', names)",
    "writeExportEntries(ctx, 'export-sizes', names.slice(1))"
  )
  const r = gate(makeShadow({ script }), ['--scenario', 'export-sizes'])
  assert(r.code === 1 && /could not run.*measured \d+ of \d+/.test(r.out), `exit ${r.code}`)
})

test('AC-01 boundary: limit == measured passes, measured − 1 fails with exit 1; 87,000 printed', () => {
  const r0 = gate(makeShadow(), ['--scenario', 'full'])
  assert(r0.code === 0 && /\(limit 87,000\)/.test(r0.out), `default: exit ${r0.code}`)
  const measured = Number(r0.out.match(/✓ AC-06 .*?: ([\d,]+) gzip bytes/)[1].replace(/,/g, ''))
  const at = gate(makeShadow({ script: mutate(base(), 'full: 87_000,', `full: ${measured},`) }), [
    '--scenario',
    'full',
  ])
  assert(at.code === 0, `limit == measured: exit ${at.code}`)
  const below = gate(
    makeShadow({ script: mutate(base(), 'full: 87_000,', `full: ${measured - 1},`) }),
    ['--scenario', 'full']
  )
  assert(below.code === 1, `limit == measured − 1: exit ${below.code}`)
  assert(
    below.out.includes(fmt(measured)) && below.out.includes(`(limit ${fmt(measured - 1)})`),
    'failure lacks value / limit'
  )
})

// --- src mutations (built in a git-archive copy) ----------------------------

function buildMutatedTarball(label, edit) {
  const dir = path.join(tmpRoot, `src-${label}`)
  fs.mkdirSync(dir)
  const archive = spawnSync('git', ['archive', 'HEAD'], { cwd: REPO, maxBuffer: 512 * 1024 * 1024 })
  assert(archive.status === 0, 'git archive failed')
  const x = spawnSync('tar', ['-x', '-C', dir], { input: archive.stdout })
  assert(x.status === 0, 'untar failed')
  fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(dir, 'node_modules'), 'dir')
  edit(dir)
  const b = spawnSync('pnpm', ['build'], {
    cwd: dir,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  })
  assert(b.status === 0, `build failed: ${b.stderr.slice(-2000)}`)
  const packDir = path.join(dir, '.pack')
  fs.mkdirSync(packDir)
  const p = spawnSync('pnpm', ['pack', '--pack-destination', packDir], {
    cwd: dir,
    encoding: 'utf8',
  })
  assert(p.status === 0, `pack failed: ${p.stderr}`)
  return path.join(packDir, fs.readdirSync(packDir)[0])
}

// Incompressible: base64 of fixed pseudo-random bytes (deterministic).
function noise(bytes, seed) {
  let x = seed
  const buf = Buffer.alloc(Math.ceil((bytes * 3) / 4))
  for (let i = 0; i < buf.length; i += 1) {
    x = (x * 1103515245 + 12345) >>> 0
    buf[i] = x >>> 24
  }
  return buf.toString('base64').slice(0, bytes)
}

test(
  'AC-10 Badge +2,000 B incompressible → export-sizes fails on Badge only among non-importers; full passes',
  async () => {
    const MARK = 'BBVERIFYMARK'
    const tgz = buildMutatedTarball('badge', (dir) => {
      const f = path.join(dir, 'src/components/badge/Badge.tsx')
      let t = fs.readFileSync(f, 'utf8')
      t = t.replace(
        "Badge.displayName = 'Badge'",
        `Badge.displayName = 'Badge'\nconst BB_NOISE = '${MARK}${noise(2000, 7)}'`
      )
      t = t.replace(
        '        {...props}\n      >',
        '        data-mutation={BB_NOISE}\n        {...props}\n      >'
      )
      assert(t.includes('data-mutation={BB_NOISE}'), 'Badge edit did not apply')
      fs.writeFileSync(f, t)
    })
    const r = gate(makeShadow(), ['--scenario', 'export-sizes', '--scenario', 'full', '--keep'], {
      source: tgz,
    })
    assert(/✓ AC-06/.test(r.out), 'full should pass')
    assert(r.code === 1, `exit ${r.code}`)
    const got = outsideTolerance(r.out)
    assert(got.grew.has('Badge'), `Badge not listed: ${got.sz2}`)
    const { code } = await oracleMeasure(keptDir(r.out))
    const offenders = [...got.grew, ...got.shrank].filter((n) => !code.get(n).includes(MARK))
    assert(
      offenders.length === 0,
      `listed exports that do not import the Badge module: ${offenders}`
    )
    const importers = [...code].filter(([, c]) => c.includes(MARK)).map(([n]) => n)
    console.log(`      full: ${r.out.match(/AC-06 [^\n]*/)[0]}`)
    console.log(`      ${got.sz2.trim()}`)
    console.log(`      exports whose closure contains the mutation: ${importers.join(', ')}`)
  },
  { src: true }
)

test(
  'AC-11 cn.ts +24 kB incompressible → full and export-sizes both fail',
  () => {
    const tgz = buildMutatedTarball('cn', (dir) => {
      const f = path.join(dir, 'src/utils/cn.ts')
      const t = fs
        .readFileSync(f, 'utf8')
        .replace(
          'return twMerge(clsx(inputs))',
          `return twMerge(clsx(inputs, BB_NOISE.length < 0 && BB_NOISE))`
        )
      fs.writeFileSync(f, `${t}\nconst BB_NOISE = '${noise(24000, 11)}'\n`)
    })
    const r = gate(makeShadow(), ['--scenario', 'export-sizes', '--scenario', 'full'], {
      source: tgz,
    })
    assert(r.code === 1, `exit ${r.code}`)
    assert(/✗ AC-06/.test(r.out), 'full did not fail')
    assert(/✗ SZ-2/.test(r.out), 'export-sizes did not fail')
    console.log(`      full: ${r.out.match(/AC-06 [^\n]*/)[0]}`)
    console.log(
      `      SZ-2 outside tolerance: ${outsideTolerance(r.out).grew.size} grew, ${outsideTolerance(r.out).shrank.size} shrank`
    )
  },
  { src: true }
)

// ---------------------------------------------------------------------------
// Directed mutants of the gate script (rule 3): each must be killed
// ---------------------------------------------------------------------------

function mutate(text, from, to) {
  assert(text.includes(from), `mutation anchor not found: ${from}`)
  // An anchor shared with checkIsolation must target checkExportSizes: the
  // export-sizes copy is the one after `async function checkExportSizes`.
  const at = text.indexOf('async function checkExportSizes')
  const after = text.indexOf(from, at)
  if (text.indexOf(from) < at && after !== -1 && text.indexOf(from) !== text.lastIndexOf(from))
    return text.slice(0, after) + to + text.slice(after + from.length)
  return text.replace(from, to)
}

const MUTANTS = [
  ['M01 tolerance floor 1000 → 999', 'floor: 1000,', 'floor: 999,', 'AC-03/AC-04 boundaries'],
  ['M02 tolerance ratio 10% → 11%', 'ratio: 0.1 }', 'ratio: 0.11 }', 'AC-03/AC-04 boundaries'],
  [
    'M03 ceil → floor',
    'Math.ceil(bytes * SIZE_TOLERANCE.ratio)',
    'Math.floor(bytes * SIZE_TOLERANCE.ratio)',
    'AC-03/AC-04 boundaries',
  ],
  [
    'M04 growth off-by-one (> → >=)',
    'if (delta > t) grew.push(line)',
    'if (delta >= t) grew.push(line)',
    'AC-03/AC-04 pass side',
  ],
  [
    'M05 shrink off-by-one (> → >=)',
    'else if (-delta > t) shrank.push(line)',
    'else if (-delta >= t) shrank.push(line)',
    'AC-03/AC-04 pass side',
  ],
  [
    'M06 direction: shrink branch dropped (growth-only gate)',
    'else if (-delta > t) shrank.push(line)',
    '',
    'AC-03/AC-04 boundaries',
  ],
  [
    'M07 direction reversed (delta sign)',
    'const delta = bytes - recorded',
    'const delta = recorded - bytes',
    'AC-03/AC-04 boundaries',
  ],
  [
    'M08 tolerance from measured instead of snapshot',
    'const t = tolerance(recorded)',
    'const t = tolerance(bytes)',
    'AC-03/AC-04 boundaries',
  ],
  [
    'M09 name-list check removed',
    'const listed = missing.length === 0 && unknown.length === 0',
    'const listed = true',
    'AC-05',
  ],
  [
    'M10 unknown-name check removed',
    'const listed = missing.length === 0 && unknown.length === 0',
    'const listed = missing.length === 0',
    'AC-05 only an extra',
  ],
  [
    'M11 vacuous: entry-export guard removed',
    'if (!entry.exports.includes(name))\n      throw',
    'if (false)\n      throw',
    'AC-09 fault injection: entry that exports nothing',
  ],
  [
    'M12 vacuous: count guard removed',
    'if (measured.size !== names.length)\n    throw',
    'if (false)\n    throw',
    'AC-09',
  ],
  [
    'M13 vacuous: 0 runtime exports accepted',
    "if (names.length === 0) throw new Error('api-report.txt lists no runtime export')",
    '',
    'AC-09 api-report with no runtime export',
  ],
  [
    'M14 --update-snapshot still isolation-only',
    "!selected.includes('isolation') &&\n  !selected.includes('export-sizes')",
    "!selected.includes('isolation')",
    'AC-07 --update-snapshot argument',
  ],
  [
    'M15 snapshot written without the flag',
    'if (ctx.updateSnapshot) {\n    fs.writeFileSync(SIZE_SNAPSHOT',
    'if (true) {\n    fs.writeFileSync(SIZE_SNAPSHOT',
    'AC-07 / I-3',
  ],
  [
    'M16 compare before writing',
    "  if (ctx.updateSnapshot) {\n    fs.writeFileSync(SIZE_SNAPSHOT, formatSizeSnapshot(measured))\n    console.log(`  wrote ${rel}`)\n  }\n  if (!fs.existsSync(SIZE_SNAPSHOT))\n    throw new Error(`${rel} not found — create it with --update-snapshot and review it`)\n  const snapshot = parseSizeSnapshot(fs.readFileSync(SIZE_SNAPSHOT, 'utf8'))",
    "  if (!fs.existsSync(SIZE_SNAPSHOT))\n    throw new Error(`${rel} not found — create it with --update-snapshot and review it`)\n  const snapshot = parseSizeSnapshot(fs.readFileSync(SIZE_SNAPSHOT, 'utf8'))\n  if (ctx.updateSnapshot) fs.writeFileSync(SIZE_SNAPSHOT, formatSizeSnapshot(measured))",
    'AC-07 --update-snapshot argument',
  ],
  [
    'M17 snapshot not sorted',
    'for (const name of [...sizes.keys()].sort())',
    'for (const name of [...sizes.keys()])',
    'AC-06',
  ],
  [
    'M18 parse: bad line skipped instead of thrown',
    'if (fields.length !== 2 || !/^\\d+$/.test(fields[1]))\n      throw new Error(`bundle-sizes.txt: cannot parse line "${line}"`)',
    'if (fields.length !== 2 || !/^\\d+$/.test(fields[1])) continue',
    'AC-08',
  ],
  [
    'M19 parse: duplicate accepted',
    'if (sizes.has(fields[0]))\n      throw',
    'if (false)\n      throw',
    'AC-08',
  ],
  [
    'M20 missing snapshot treated as empty',
    "  if (!fs.existsSync(SIZE_SNAPSHOT))\n    throw new Error(`${rel} not found — create it with --update-snapshot and review it`)\n  const snapshot = parseSizeSnapshot(fs.readFileSync(SIZE_SNAPSHOT, 'utf8'))",
    "  const snapshot = fs.existsSync(SIZE_SNAPSHOT) ? parseSizeSnapshot(fs.readFileSync(SIZE_SNAPSHOT, 'utf8')) : new Map()",
    'AC-08',
  ],
  [
    'M21 gzip level 6',
    'gzipSync(Buffer.from(c.code), { level: 9 })',
    'gzipSync(Buffer.from(c.code), { level: 6 })',
    'AC-02',
  ],
  [
    'M22 closure = entry chunk only',
    'measured.set(name, gzipBytes(staticClosure(bundle, entry)))',
    'measured.set(name, gzipBytes([entry]))',
    'AC-02',
  ],
  [
    'M23 peers bundled (REACT_EXTERNALS) instead of externalExceptBundled',
    "writeExportEntries(ctx, 'export-sizes', names)\n\n  const bundle = await bundleFixture(ctx.app, {\n    input,\n    external: externalExceptBundled,",
    "writeExportEntries(ctx, 'export-sizes', names)\n\n  const bundle = await bundleFixture(ctx.app, {\n    input,\n    external: REACT_EXTERNALS,",
    'AC-02',
  ],
  [
    'M24 full limit check < instead of <=',
    'pass: bytes <= limit,',
    'pass: bytes < limit,',
    'AC-01',
  ],
  ['M25 full limit left at 77,000', 'full: 87_000,', 'full: 77_000,', 'AC-01'],
]

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

async function runCases(selected, { quiet = false } = {}) {
  let failed = 0
  for (const c of selected) {
    const t0 = Date.now()
    try {
      await c.fn()
      if (!quiet) console.log(`PASS  ${c.id}  (${((Date.now() - t0) / 1000).toFixed(1)} s)`)
    } catch (e) {
      failed += 1
      if (!quiet)
        console.log(`FAIL  ${c.id}\n      ${String(e.message).split('\n').join('\n      ')}`)
      else return { failed, first: `${c.id}: ${String(e.message).split('\n')[0].slice(0, 200)}` }
    }
  }
  return { failed }
}

if (args.mutants) {
  let survived = 0
  const original = SCRIPT_TEXT
  for (const [id, from, to, target] of MUTANTS) {
    let mutated
    try {
      mutated = mutate(original, from, to)
    } catch (e) {
      console.log(`ERROR ${id}: ${e.message}`)
      survived += 1
      continue
    }
    // The cases read SCRIPT_TEXT through makeShadow's default: swap it in.
    globalThis.__MUTANT__ = mutated
    const selected = cases.filter((c) => !c.src && c.id.startsWith(target))
    const { failed, first } = await runCases(selected, { quiet: true })
    if (failed > 0) console.log(`KILLED   ${id}  ← ${first}`)
    else {
      survived += 1
      console.log(`SURVIVED ${id}  (ran ${selected.map((c) => c.id).join(' | ')})`)
    }
    globalThis.__MUTANT__ = undefined
  }
  console.log(`\n${MUTANTS.length - survived}/${MUTANTS.length} mutants killed`)
  process.exit(survived === 0 ? 0 : 1)
} else {
  const selected = cases.filter(
    (c) => (!args.only || c.id.includes(args.only)) && !(c.src && args['skip-src'])
  )
  const { failed } = await runCases(selected)
  console.log(`\n${selected.length - failed}/${selected.length} cases passed (tarball ${TGZ})`)
  process.exit(failed === 0 ? 0 : 1)
}
