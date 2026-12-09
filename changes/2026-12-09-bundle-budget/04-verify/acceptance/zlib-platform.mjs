#!/usr/bin/env node
/**
 * AC-12 platform check (Proposal 6「平台差異」): CI gzips with node:22-alpine,
 * the snapshot was generated on macOS Node 25. Rollup output does not depend on
 * the Node version; only zlib does. So:
 *
 *   dump  <kept-app-dir> <out-dir>   (host, repo node_modules) — writes each
 *         export's static closure as <out>/<name>.js, measured as the gate does
 *   gzip  <out-dir> <bundle-sizes.txt> — run under any Node (no deps), prints
 *         per-export drift vs the snapshot and the worst ratio to tolerance
 *
 * Example:
 *   node scripts/verify-tree-shaking.mjs --scenario export-sizes --keep   # note "kept: <dir>"
 *   node zlib-platform.mjs dump <dir>/app /tmp/closures
 *   docker run --rm -v /tmp/closures:/c -v $PWD:/r:ro -w /r node:22-alpine \
 *     node changes/2026-12-09-bundle-budget/04-verify/acceptance/zlib-platform.mjs gzip /c bundle-sizes.txt
 */
import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

const [mode, a, b] = process.argv.slice(2)

if (mode === 'dump') {
  const { createRequire } = await import('node:module')
  const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../..')
  const { build } = await import(createRequire(path.join(repo, 'package.json')).resolve('vite'))
  const entryDir = path.join(a, 'src', 'export-sizes')
  const input = {}
  const nameOf = new Map()
  for (const f of fs.readdirSync(entryDir).filter((f) => f.endsWith('.js'))) {
    const file = path.join(entryDir, f)
    input[f.slice(0, -3)] = file
    nameOf.set(file, fs.readFileSync(file, 'utf8').match(/export \{ (\w+) \}/)[1])
  }
  const BUNDLED = /^(@arkite-ui\/core|clsx|tailwind-merge)(\/|$)/
  const res = await build({
    root: a,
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
  fs.mkdirSync(b, { recursive: true })
  for (const entry of chunks.filter((c) => c.isEntry)) {
    const seen = new Set([entry.fileName])
    const stack = [entry.fileName]
    while (stack.length)
      for (const imp of byFile.get(stack.pop()).imports)
        if (byFile.has(imp) && !seen.has(imp)) (seen.add(imp), stack.push(imp))
    // one JSON array of chunk codes per export: sizes are a sum of per-chunk gzip
    // file named after the entry key, not the export: Toast/toast collide on macOS
    fs.writeFileSync(
      path.join(b, `${entry.name}.json`),
      JSON.stringify({
        name: nameOf.get(entry.facadeModuleId),
        codes: [...seen].map((f) => byFile.get(f).code),
      })
    )
  }
  console.log(`dumped ${fs.readdirSync(b).length} closures`)
} else if (mode === 'gzip') {
  const snap = new Map()
  for (const line of fs.readFileSync(b, 'utf8').split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [n, v] = line.split(' ')
    snap.set(n, Number(v))
  }
  let worst = { ratio: 0 }
  let changed = 0
  for (const f of fs.readdirSync(a)) {
    const { name, codes } = JSON.parse(fs.readFileSync(path.join(a, f), 'utf8'))
    const bytes = codes.reduce((s, c) => s + gzipSync(Buffer.from(c), { level: 9 }).length, 0)
    const rec = snap.get(name)
    const tol = Math.max(1000, Math.ceil(rec * 0.1))
    const d = bytes - rec
    if (d !== 0) changed += 1
    if (Math.abs(d) / tol > worst.ratio)
      worst = { name, rec, bytes, d, tol, ratio: Math.abs(d) / tol }
  }
  if (fs.readdirSync(a).length !== snap.size)
    throw new Error(`closures ${fs.readdirSync(a).length} != snapshot ${snap.size}`)
  console.log(
    `node ${process.version} zlib ${process.versions.zlib}: ${changed} of ${snap.size} exports differ from the snapshot; worst ${JSON.stringify(worst)}`
  )
  process.exit(worst.ratio <= 1 ? 0 : 1)
} else {
  console.error('usage: zlib-platform.mjs dump <app> <out> | gzip <out> <bundle-sizes.txt>')
  process.exit(2)
}
