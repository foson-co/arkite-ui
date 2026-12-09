/**
 * Tree-shaking gate: proves what a consumer's bundler can drop.
 *
 * WHY THIS EXISTS
 *
 * `sideEffects: ["*.css"]` only lets a bundler drop whole unused *modules*.
 * While every component lived in one `dist/index.js`, importing `Button`
 * alone shipped the entire library plus Radix, floating-ui and zustand
 * (GitHub #4). The fix is a published layout with one module per component —
 * and a layout is exactly the kind of thing that regresses silently: nothing
 * breaks, the consumer's home page just gets 80 kB heavier.
 *
 * HOW IT MEASURES
 *
 * - Input is the packed tarball, not the working tree's dist/. Only the
 *   tarball carries the real `files`, `exports` and `sideEffects`; a fixture
 *   that aliases dist/ directly reads no package.json and measures a package
 *   that is never published.
 * - The tarball is unpacked as a real `node_modules/@arkite-ui/core` in a
 *   throwaway app outside the repo. Its dependencies and peers are symlinked
 *   from this repo's node_modules — nothing is installed from a registry.
 *   (So is jsdom, which only the cjs-shared-state probe needs.)
 * - Vite (Rollup) production build, default minify. Verdicts come from
 *   Rollup's chunk graph and per-chunk module list, never from grepping the
 *   minified output.
 * - cjs-shared-state does not go through the bundler: it `require`s the
 *   package in plain Node processes and renders into jsdom, because the
 *   CommonJS files are what Jest and Node servers load as they are.
 *
 * SCENARIOS
 *
 *   tarball-shape    package.json contract, resolvable imports, "use client"
 *                    placement, index.js is re-exports only, no deep imports
 *   button-only      `import { Button }` pulls in no heavy peer, ≤ 15,000 B
 *   lazy-route       a React.lazy route keeps its Radix out of the entry
 *   full             the whole library, ≤ 87,000 B
 *   motion           the whole ./motion entry, ≤ 16,600 B
 *   isolation        every runtime export × every optional peer, compared
 *                    with the committed snapshot (bundle-isolation.txt);
 *                    PageHeader, Table, DataTable, BulkActionBar do not pull
 *                    in AdminLayout
 *   export-sizes     every runtime export's own static closure size, compared
 *                    with the committed snapshot (bundle-sizes.txt) within
 *                    max(1,000 B, 10%) either way
 *   reverse-control  the gate must fail once `sideEffects` is removed
 *   cjs-shared-state require('.') and require('./motion') share one toast
 *                    store and one locale context (plain Node, no bundler)
 *
 * Sizes are gzip level 9 bytes of the emitted chunks.
 *
 * Usage:
 *   pnpm verify:treeshake                                   # build, pack, verify
 *   node scripts/verify-tree-shaking.mjs                    # pack existing dist/, verify
 *   node scripts/verify-tree-shaking.mjs --source <tgz|dir> # verify another package
 *   node scripts/verify-tree-shaking.mjs --scenario button-only
 *   node scripts/verify-tree-shaking.mjs --update-snapshot  # rewrite bundle-isolation.txt
 *                                                           # and/or bundle-sizes.txt, for
 *                                                           # whichever of isolation and
 *                                                           # export-sizes is selected
 *   node scripts/verify-tree-shaking.mjs --keep             # keep the throwaway app
 *
 * Exit code: 0 pass, 1 a check failed or the run errored, 2 bad arguments.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual, parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'

import ts from 'typescript'
import { build, version as viteVersion, rollupVersion } from 'vite'

const SELF = fileURLToPath(import.meta.url)
const REPO = path.resolve(path.dirname(SELF), '..')
const FIXTURES = path.join(REPO, 'smoke', 'treeshake', 'src')
const API_REPORT = path.join(REPO, 'api-report.txt')
const SNAPSHOT = path.join(REPO, 'bundle-isolation.txt')
const SIZE_SNAPSHOT = path.join(REPO, 'bundle-sizes.txt')
const PACKAGE_NAME = '@arkite-ui/core'

// gzip bytes. Changing any of these is a scope decision, not a tuning knob.
// `full` and `motion` are re-set only by a dedicated change, by the rule in
// CONTRIBUTING.md (Bundle Size Budget); never in a feature MR. `full` was last
// re-set in changes/2026-12-09-bundle-budget.
const LIMITS = {
  buttonOnly: 15_000,
  lazyRoute: 16_000,
  full: 87_000,
  motion: 16_600,
}

// export-sizes: how far an export's closure may move from bundle-sizes.txt, in
// either direction, before the snapshot has to be updated and reviewed. The
// floor keeps chunk re-splitting and zlib differences between platforms (well
// under 1 kB) from failing exports nobody touched.
const SIZE_TOLERANCE = { floor: 1000, ratio: 0.1 }
const tolerance = (bytes) => Math.max(SIZE_TOLERANCE.floor, Math.ceil(bytes * SIZE_TOLERANCE.ratio))

// React is the consumer's own copy in every scenario; measuring it would only
// add a constant that hides the library's share.
const REACT_EXTERNALS = ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime']

// Packages a light entry must never pull in. Matched against the package that
// owns each bundled module id, so `cmdk` cannot match `not-cmdk`.
const FORBIDDEN_PACKAGES = [
  /^@radix-ui\//,
  /^@floating-ui\//,
  /^cmdk$/,
  /^@tanstack\//,
  /^framer-motion$/,
  /^zustand$/,
]

// The optional peers of the main entry. Each must be pulled in only by the
// exports that really depend on it — that is what lets a consumer keep one
// out of a chunk by not importing those exports there.
const OPTIONAL_PEERS = [
  '@radix-ui/react-popover',
  '@radix-ui/react-dropdown-menu',
  '@radix-ui/react-tooltip',
  'cmdk',
  '@tanstack/react-virtual',
]

// `full` and `motion` measure the library's own weight, so everything but the
// package and its two real dependencies stays external.
const BUNDLED_IN_TOTALS = [PACKAGE_NAME, 'clsx', 'tailwind-merge']

// The published `exports` map, frozen. A new key is a new public entry point
// and a semver commitment; it has to be decided, not slipped in.
const EXPECTED_EXPORTS = {
  '.': dual('index'),
  './styles.css': './src/styles/index.css',
  // Decided in changes/2026-12-04-default-theme-soot (D1): the one-line way
  // back to the pre-soot look. Variables only, no JavaScript.
  './themes/violet.css': './src/styles/themes/violet.css',
  './motion': dual('motion'),
  './eslint-config': './src/configs/eslint.js',
  './prettier-config': './src/configs/prettier.json',
  './tailwind': dual('tailwind-preset'),
  './theme': dual('theme'),
  './tokens': dual('tokens'),
}
const EXPECTED_SIDE_EFFECTS = ['*.css']

function dual(name) {
  return {
    import: { types: `./dist/${name}.d.ts`, default: `./dist/${name}.js` },
    require: { types: `./dist/${name}.d.cts`, default: `./dist/${name}.cjs` },
  }
}

// Entry points that are RSC client modules, and the ones that must stay
// server-safe. See tsup.config.ts for why the split is load-bearing.
const CLIENT_ENTRIES = ['dist/index.js', 'dist/motion.js']
const PURE_DATA_ENTRIES = ['dist/tokens.js', 'dist/theme.js', 'dist/tailwind-preset.js']

// The CommonJS public entry points, and where the modules with module-level
// state live so that both entries load the same instance (tsup.config.ts).
const CJS_INDEX = 'dist/index.cjs'
const CJS_MOTION = 'dist/motion.cjs'
const CJS_SHARED_DIR = 'dist/shared'
const CJS_PROBE = 'cjs-shared-state.cjs'

// Needed by the cjs-shared-state probe only, and not a dependency of the
// package: linked from this repo's node_modules like everything else.
const PROBE_TOOLING = ['jsdom']

// Paths that exist (or look like they should) inside the package but are not
// in `exports`. A real chunk file is added at run time.
const UNEXPORTED_PATHS = [
  `${PACKAGE_NAME}/components/button`,
  `${PACKAGE_NAME}/dist/components/button/index.js`,
  `${PACKAGE_NAME}/dist/index.js`,
  `${PACKAGE_NAME}/dist/shared/locale.cjs`,
]

const SCENARIOS = {
  'tarball-shape': {
    describe: 'published layout: package.json contract and the files under dist/',
    run: checkTarballShape,
  },

  'button-only': {
    describe: "import { Button } from '@arkite-ui/core' and render it",
    async run(ctx) {
      const bundle = await bundleFixture(ctx.app, {
        input: fixture(ctx, 'button-only.jsx'),
        external: REACT_EXTERNALS,
      })
      const closure = staticClosure(bundle, soleEntry(bundle))
      printClosure(closure)
      return [
        noForbiddenPackage('AC-01', closure),
        sizeWithin('AC-02', 'entry static closure size', gzipBytes(closure), LIMITS.buttonOnly),
      ]
    },
  },

  'lazy-route': {
    describe: 'Button on the entry; Popover, DropdownMenu, Tooltip, Modal, Tabs behind React.lazy',
    async run(ctx) {
      const bundle = await bundleFixture(ctx.app, {
        input: fixture(ctx, 'lazy-route.jsx'),
        external: REACT_EXTERNALS,
      })
      const closure = staticClosure(bundle, soleEntry(bundle))
      const lazy = chunksOf(bundle).filter((c) => !closure.includes(c))
      printClosure(closure)
      console.log(
        `  outside the closure: ${lazy.length} chunk(s), ${fmt(gzipBytes(lazy))} gzip bytes`
      )

      // Positive control: if the route's components were tree-shaken away the
      // entry would look clean for the wrong reason.
      const expected = OPTIONAL_PEERS.filter((p) => p.startsWith('@radix-ui/'))
      const lazyPackages = new Set(packagesIn(lazy).map(({ name }) => name))
      const absent = expected.filter((p) => !lazyPackages.has(p))
      return [
        noForbiddenPackage('AC-03', closure),
        sizeWithin('AC-03', 'entry static closure size', gzipBytes(closure), LIMITS.lazyRoute),
        {
          ac: 'AC-04',
          title: 'each Radix peer lands in a chunk outside the entry static closure',
          pass: absent.length === 0,
          detail:
            absent.length === 0
              ? expected.join(', ')
              : `not found in any lazy chunk: ${absent.join(', ')}`,
        },
      ]
    },
  },

  full: {
    describe: "export * from '@arkite-ui/core' — everything but clsx and tailwind-merge external",
    run: (ctx) => checkTotal(ctx, 'full.js', 'AC-06', LIMITS.full),
  },

  motion: {
    describe:
      "export * from '@arkite-ui/core/motion' — everything but clsx and tailwind-merge external",
    run: (ctx) => checkTotal(ctx, 'motion.js', 'AC-07', LIMITS.motion),
  },

  isolation: {
    describe: 'one entry per runtime export; which optional peers does each one pull in?',
    run: checkIsolation,
  },

  'export-sizes': {
    describe: 'one entry per runtime export; library-own static closure size vs bundle-sizes.txt',
    run: checkExportSizes,
  },

  'reverse-control': {
    describe: 'the same package with `sideEffects` removed must make this gate fail',
    run: checkReverseControl,
  },

  'cjs-shared-state': {
    describe: "CommonJS: require('.') and require('./motion') share the toast store and locale",
    run: checkCjsSharedState,
  },
}

// ---------------------------------------------------------------------------
// Bundle analysis
// ---------------------------------------------------------------------------

const chunksOf = (bundle) => bundle.filter((o) => o.type === 'chunk')

function soleEntry(bundle) {
  const entries = chunksOf(bundle).filter((c) => c.isEntry)
  if (entries.length !== 1) throw new Error(`expected one entry chunk, got ${entries.length}`)
  return entries[0]
}

/** `entry` plus every chunk reachable from it through static imports. */
function staticClosure(bundle, entry) {
  const chunks = new Map(chunksOf(bundle).map((c) => [c.fileName, c]))
  const seen = new Map([[entry.fileName, entry]])
  const queue = [entry]
  while (queue.length > 0) {
    // `imports` also lists externals (`react`); those are not output chunks.
    for (const name of queue.pop().imports) {
      const next = chunks.get(name)
      if (next && !seen.has(name)) {
        seen.set(name, next)
        queue.push(next)
      }
    }
  }
  return [...seen.values()]
}

function gzipBytes(chunks) {
  return chunks.reduce((sum, c) => sum + gzipSync(Buffer.from(c.code), { level: 9 }).length, 0)
}

/**
 * The npm package owning a module id, or null for the consumer's own source.
 * Takes the LAST node_modules segment so pnpm's
 * `.pnpm/<a>@1/node_modules/<b>/…` resolves to `<b>`.
 */
function packageOf(id) {
  const clean = id.replace(/^\0/, '').split('?')[0].split(path.sep).join('/')
  const at = clean.lastIndexOf('/node_modules/')
  if (at === -1) return null
  const [first, second] = clean.slice(at + '/node_modules/'.length).split('/')
  return first.startsWith('@') ? `${first}/${second}` : first
}

/** Packages with at least one module that survived tree-shaking, largest first. */
function packagesIn(chunks) {
  const byPackage = new Map()
  for (const chunk of chunks) {
    for (const [id, info] of Object.entries(chunk.modules)) {
      if (info.renderedLength === 0) continue
      const name = packageOf(id) ?? '(fixture)'
      const entry = byPackage.get(name) ?? { name, modules: 0, rendered: 0 }
      entry.modules += 1
      entry.rendered += info.renderedLength
      byPackage.set(name, entry)
    }
  }
  return [...byPackage.values()].sort((a, b) => b.rendered - a.rendered)
}

const isForbidden = (name) => FORBIDDEN_PACKAGES.some((re) => re.test(name))
const fmt = (n) => n.toLocaleString('en-US')
const fixture = (ctx, name) => path.join(ctx.app, 'src', name)

function printClosure(closure) {
  console.log(
    `  entry static closure: ${closure.length} chunk(s), ${fmt(gzipBytes(closure))} gzip bytes`
  )
  for (const { name, modules, rendered } of packagesIn(closure)) {
    const flag = isForbidden(name) ? '  ← forbidden' : ''
    console.log(
      `    ${fmt(rendered).padStart(9)} B  ${String(modules).padStart(4)} modules  ${name}${flag}`
    )
  }
}

function noForbiddenPackage(ac, closure) {
  const forbidden = packagesIn(closure).filter(({ name }) => isForbidden(name))
  return {
    ac,
    title: 'entry static closure contains no forbidden package',
    pass: forbidden.length === 0,
    detail:
      forbidden.length === 0
        ? 'none of @radix-ui/*, @floating-ui/*, cmdk, @tanstack/*, framer-motion, zustand'
        : forbidden.map(({ name, modules }) => `${name} (${modules} modules)`).join(', '),
  }
}

function sizeWithin(ac, title, bytes, limit) {
  return {
    ac,
    title,
    pass: bytes <= limit,
    detail: `${fmt(bytes)} gzip bytes (limit ${fmt(limit)})`,
    measured: { bytes, limit },
  }
}

// ---------------------------------------------------------------------------
// Bundling
// ---------------------------------------------------------------------------

async function bundleFixture(app, { input, external, keepExports = false, output }) {
  const result = await build({
    root: app,
    configFile: false,
    logLevel: 'error',
    // The fixtures are .jsx; the automatic runtime is what a Vite + React
    // consumer gets, and keeps `react/jsx-runtime` an external specifier.
    esbuild: { jsx: 'automatic' },
    build: {
      write: false,
      reportCompressedSize: false,
      rollupOptions: {
        input,
        external,
        // Vite's app build drops an entry's exports (`false`), which would
        // tree-shake a re-export-only fixture down to nothing.
        ...(keepExports ? { preserveEntrySignatures: 'strict' } : {}),
        ...(output ? { output } : {}),
      },
    },
  })
  const outputs = Array.isArray(result) ? result : [result]
  return outputs.flatMap((o) => o.output)
}

/** External for everything except the package itself, clsx and tailwind-merge. */
function externalExceptBundled(id) {
  if (id.startsWith('.') || id.startsWith('\0') || path.isAbsolute(id)) return false
  return !BUNDLED_IN_TOTALS.some((name) => id === name || id.startsWith(`${name}/`))
}

/** AC-06 / AC-07: the total a consumer pays for a whole entry point. */
async function checkTotal(ctx, entryFile, ac, limit) {
  const bundle = await bundleFixture(ctx.app, {
    input: fixture(ctx, entryFile),
    external: externalExceptBundled,
    keepExports: true,
  })
  const chunks = chunksOf(bundle)
  const entry = soleEntry(bundle)
  const bytes = gzipBytes(chunks)
  console.log(
    `  all output: ${chunks.length} chunk(s), ${fmt(bytes)} gzip bytes, ${entry.exports.length} exports`
  )
  for (const { name, modules, rendered } of packagesIn(chunks)) {
    console.log(
      `    ${fmt(rendered).padStart(9)} B  ${String(modules).padStart(4)} modules  ${name}`
    )
  }
  // A re-export fixture that exports nothing measured nothing.
  if (entry.exports.length === 0)
    throw new Error(`${entryFile} produced a bundle with no exports — the measurement is vacuous`)
  return [sizeWithin(ac, 'total size of every output chunk', bytes, limit)]
}

// ---------------------------------------------------------------------------
// Isolation matrix (AC-05)
// ---------------------------------------------------------------------------

// Components that read AdminLayout's CSS variables (or its context file) and
// must not drag the layout — sidebar, navbar, nav hint — into their chunk
// (changes/2026-12-09-layout-sticky-sidebar Design I-8). The value lists the
// admin-layout source files each export may still contain.
const ADMIN_LAYOUT_DIR = 'src/components/admin-layout/'
const LAYOUT_FREE_EXPORTS = {
  PageHeader: ['src/components/admin-layout/admin-layout-context.ts'],
  Table: [],
  DataTable: [],
  BulkActionBar: [],
}

const sourcesCache = new Map()
/** The src/ files a dist chunk was built from, read from tsup's region comments. */
function sourcesOf(id) {
  const file = id.replace(/^\0/, '').split('?')[0]
  if (!sourcesCache.has(file)) {
    const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
    sourcesCache.set(file, new Set([...text.matchAll(/^\/\/ (src\/\S+)$/gm)].map((m) => m[1])))
  }
  return sourcesCache.get(file)
}

/** admin-layout source files with code in a closure, minus the allowed ones. */
function adminLayoutSourcesIn(closure, allowed = []) {
  const found = new Set()
  for (const chunk of closure)
    for (const [id, info] of Object.entries(chunk.modules)) {
      if (info.renderedLength === 0) continue
      for (const src of sourcesOf(id))
        if (src.startsWith(ADMIN_LAYOUT_DIR) && !allowed.includes(src)) found.add(src)
    }
  return [...found].sort()
}

function runtimeExports() {
  const names = [...fs.readFileSync(API_REPORT, 'utf8').matchAll(/^value (\w+):/gm)].map(
    (m) => m[1]
  )
  if (names.length === 0) throw new Error('api-report.txt lists no runtime export')
  return names
}

function formatSnapshot(matrix) {
  const lines = [
    `# Optional-peer isolation snapshot for ${PACKAGE_NAME}.`,
    '#',
    '# One line per (optional peer, runtime export) pair where bundling',
    `#   export { <export> } from '${PACKAGE_NAME}'`,
    '# pulls a module of that peer into the entry. Every runtime export in',
    '# api-report.txt is checked; an export with no line here pulls in no',
    '# optional peer.',
    '#',
    '# Generated — do not edit by hand. A new line means every consumer that',
    '# imports that export now ships that peer. If that is intended, run',
    '#   pnpm build && node scripts/verify-tree-shaking.mjs --update-snapshot',
    '# and review the diff.',
    '',
  ]
  for (const peer of OPTIONAL_PEERS)
    for (const name of [...matrix.get(peer)].sort()) lines.push(`${peer} ${name}`)
  return `${lines.join('\n')}\n`
}

function parseSnapshot(text) {
  const matrix = new Map(OPTIONAL_PEERS.map((peer) => [peer, new Set()]))
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (line === '' || line.startsWith('#')) continue
    const [peer, name, ...rest] = line.split(/\s+/)
    if (!matrix.has(peer) || !name || rest.length > 0)
      throw new Error(`bundle-isolation.txt: cannot parse line "${line}"`)
    matrix.get(peer).add(name)
  }
  return matrix
}

/**
 * One entry file per export under the fixture directory `dirName`: the
 * Rollup `input` and the map from entry file back to export name.
 */
function writeExportEntries(ctx, dirName, names) {
  const dir = fixture(ctx, dirName)
  fs.mkdirSync(dir, { recursive: true })

  // Entry files are numbered, never named after the export: `Toast` and
  // `toast` are the same file on a case-insensitive filesystem (macOS).
  const input = {}
  const exportOf = new Map()
  names.forEach((name, i) => {
    const key = `e${String(i).padStart(4, '0')}`
    const file = path.join(dir, `${key}.js`)
    fs.writeFileSync(file, `export { ${name} } from '${PACKAGE_NAME}'\n`)
    input[key] = file
    exportOf.set(file, name)
  })
  return { input, exportOf }
}

async function checkIsolation(ctx) {
  const names = runtimeExports()
  const { input, exportOf } = writeExportEntries(ctx, 'isolation', names)

  const bundle = await bundleFixture(ctx.app, {
    input,
    external: REACT_EXTERNALS,
    keepExports: true,
    // Rollup may fold a small side-effect-free chunk into a neighbour, which
    // would put modules in a closure that does not depend on them. Keep the
    // chunk graph equal to the dependency graph.
    output: { experimentalMinChunkSize: 0 },
  })

  const matrix = new Map(OPTIONAL_PEERS.map((peer) => [peer, new Set()]))
  const entries = chunksOf(bundle).filter((c) => c.isEntry)
  const measured = new Set()
  const closures = new Map()
  for (const entry of entries) {
    const name = exportOf.get(entry.facadeModuleId)
    if (!name) throw new Error(`entry chunk ${entry.fileName} maps to no runtime export`)
    if (!entry.exports.includes(name))
      throw new Error(`entry for ${name} does not export it — the measurement is vacuous`)
    measured.add(name)
    const closure = staticClosure(bundle, entry)
    closures.set(name, closure)
    const present = new Set(packagesIn(closure).map((p) => p.name))
    for (const peer of OPTIONAL_PEERS) if (present.has(peer)) matrix.get(peer).add(name)
  }
  if (measured.size !== names.length)
    throw new Error(`measured ${measured.size} of ${names.length} runtime exports`)

  console.log(`  ${names.length} runtime exports × ${OPTIONAL_PEERS.length} optional peers`)
  for (const peer of OPTIONAL_PEERS) {
    const pulled = [...matrix.get(peer)].sort()
    console.log(`    ${peer} ← ${pulled.length}: ${pulled.join(', ') || '(none)'}`)
  }

  const rel = path.relative(REPO, SNAPSHOT)
  if (ctx.updateSnapshot) {
    fs.writeFileSync(SNAPSHOT, formatSnapshot(matrix))
    console.log(`  wrote ${rel}`)
  }
  if (!fs.existsSync(SNAPSHOT))
    throw new Error(`${rel} not found — create it with --update-snapshot and review it`)

  const snapshot = parseSnapshot(fs.readFileSync(SNAPSHOT, 'utf8'))
  const drift = []
  for (const peer of OPTIONAL_PEERS) {
    for (const name of matrix.get(peer))
      if (!snapshot.get(peer).has(name)) drift.push(`${name} now pulls in ${peer}`)
    for (const name of snapshot.get(peer))
      if (!matrix.get(peer).has(name)) drift.push(`${name} no longer pulls in ${peer}`)
  }
  const pairs = OPTIONAL_PEERS.reduce((sum, peer) => sum + matrix.get(peer).size, 0)

  // Positive control: if AdminLayout's own closure showed no admin-layout
  // source, the region comments were not found and every verdict below would
  // pass for the wrong reason.
  const control = adminLayoutSourcesIn(closures.get('AdminLayout') ?? [])
  const leaks = []
  for (const [name, allowed] of Object.entries(LAYOUT_FREE_EXPORTS)) {
    if (!closures.has(name)) throw new Error(`no isolation entry for ${name}`)
    const found = adminLayoutSourcesIn(closures.get(name), allowed)
    if (found.length > 0) leaks.push(`${name} pulls in ${found.join(', ')}`)
  }
  const layoutFree = Object.keys(LAYOUT_FREE_EXPORTS).join(', ')
  console.log(`  AdminLayout closure: ${control.join(', ') || '(no admin-layout source found)'}`)
  return [
    {
      ac: 'I-8',
      title: `${layoutFree} do not pull in AdminLayout`,
      pass: control.includes(`${ADMIN_LAYOUT_DIR}AdminLayout.tsx`) && leaks.length === 0,
      detail: !control.includes(`${ADMIN_LAYOUT_DIR}AdminLayout.tsx`)
        ? 'control failed: AdminLayout.tsx not found in the AdminLayout export closure'
        : leaks.length === 0
          ? `checked ${layoutFree}; PageHeader holds at most admin-layout-context.ts`
          : leaks.join('; '),
    },
    {
      ac: 'AC-05',
      title: `optional-peer isolation matches ${rel}`,
      pass: drift.length === 0,
      detail:
        drift.length === 0
          ? `${names.length} exports checked, ${pairs} (peer, export) pairs, all as recorded`
          : `${drift.join('; ')} — if intended, rerun with --update-snapshot and commit the diff`,
    },
  ]
}

// ---------------------------------------------------------------------------
// Per-export sizes (changes/2026-12-09-bundle-budget)
// ---------------------------------------------------------------------------

function formatSizeSnapshot(sizes) {
  const lines = [
    `# Per-export size snapshot for ${PACKAGE_NAME}.`,
    '#',
    '# One line per runtime export in api-report.txt: gzip bytes (level 9) of the',
    '# static closure of',
    `#   export { <export> } from '${PACKAGE_NAME}'`,
    '# with everything but @arkite-ui/core, clsx and tailwind-merge external, all',
    '# exports bundled in one Rollup build (experimentalMinChunkSize: 0).',
    '#',
    `# The gate fails when an export moves by more than max(${SIZE_TOLERANCE.floor}, ceil(${SIZE_TOLERANCE.ratio * 100}%)) of`,
    '# its recorded size, in either direction. If the change is intended, run',
    '#   pnpm build && node scripts/verify-tree-shaking.mjs --scenario export-sizes --update-snapshot',
    '# and explain the diff in the merge request. An unexpected jump means a new',
    '# import pulled something heavy into that export: fix the import instead.',
    '',
  ]
  // Default sort: UTF-16 code units, i.e. code point order for these names.
  for (const name of [...sizes.keys()].sort()) lines.push(`${name} ${sizes.get(name)}`)
  return `${lines.join('\n')}\n`
}

function parseSizeSnapshot(text) {
  const sizes = new Map()
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (line === '' || line.startsWith('#')) continue
    const fields = line.split(/\s+/)
    if (fields.length !== 2 || !/^\d+$/.test(fields[1]))
      throw new Error(`bundle-sizes.txt: cannot parse line "${line}"`)
    if (sizes.has(fields[0]))
      throw new Error(`bundle-sizes.txt: ${fields[0]} is listed twice (line "${line}")`)
    sizes.set(fields[0], Number(fields[1]))
  }
  return sizes
}

const signed = (n) => (n < 0 ? `−${fmt(-n)}` : `+${fmt(n)}`)

/**
 * What a consumer pays for one export: the static closure of its entry in a
 * build with every runtime export as an entry. Unlike `isolation`, peers stay
 * external — a lockfile bump of Radix must not move dozens of lines — so this
 * is the library's own code only, measured the way `full` is.
 */
async function checkExportSizes(ctx) {
  const names = runtimeExports()
  const { input, exportOf } = writeExportEntries(ctx, 'export-sizes', names)

  const bundle = await bundleFixture(ctx.app, {
    input,
    external: externalExceptBundled,
    keepExports: true,
    // As in isolation: a folded chunk would add bytes to a closure that does
    // not depend on them.
    output: { experimentalMinChunkSize: 0 },
  })

  const measured = new Map()
  for (const entry of chunksOf(bundle).filter((c) => c.isEntry)) {
    const name = exportOf.get(entry.facadeModuleId)
    if (!name) throw new Error(`entry chunk ${entry.fileName} maps to no runtime export`)
    if (!entry.exports.includes(name))
      throw new Error(`entry for ${name} does not export it — the measurement is vacuous`)
    measured.set(name, gzipBytes(staticClosure(bundle, entry)))
  }
  if (measured.size !== names.length)
    throw new Error(`measured ${measured.size} of ${names.length} runtime exports`)

  const bySize = [...measured].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
  console.log(`  ${names.length} runtime exports, ${chunksOf(bundle).length} chunks; largest:`)
  for (const [name, bytes] of bySize.slice(0, 10))
    console.log(`    ${fmt(bytes).padStart(9)} B  ${name}`)

  const rel = path.relative(REPO, SIZE_SNAPSHOT)
  if (ctx.updateSnapshot) {
    fs.writeFileSync(SIZE_SNAPSHOT, formatSizeSnapshot(measured))
    console.log(`  wrote ${rel}`)
  }
  if (!fs.existsSync(SIZE_SNAPSHOT))
    throw new Error(`${rel} not found — create it with --update-snapshot and review it`)
  const snapshot = parseSizeSnapshot(fs.readFileSync(SIZE_SNAPSHOT, 'utf8'))

  const missing = names.filter((name) => !snapshot.has(name)).sort()
  const unknown = [...snapshot.keys()].filter((name) => !measured.has(name)).sort()

  // Only names on both sides are compared; SZ-1 reports the rest.
  const grew = []
  const shrank = []
  let drift = null
  for (const [name, bytes] of measured) {
    if (!snapshot.has(name)) continue
    const recorded = snapshot.get(name)
    const delta = bytes - recorded
    if (drift === null || Math.abs(delta) > Math.abs(drift.delta)) drift = { name, delta }
    const t = tolerance(recorded)
    const line = `${name} ${fmt(recorded)} → ${fmt(bytes)} (${signed(delta)}, tolerance ${fmt(t)})`
    if (delta > t) grew.push(line)
    else if (-delta > t) shrank.push(line)
  }
  if (grew.length + shrank.length > 0) {
    console.log('  outside tolerance:')
    for (const line of [...grew, ...shrank]) console.log(`    ${line}`)
  }

  const hint = ' — if intended, rerun with --update-snapshot and explain the diff in the MR'
  const listed = missing.length === 0 && unknown.length === 0
  const within = grew.length === 0 && shrank.length === 0
  return [
    {
      ac: 'SZ-1',
      title: `every runtime export has exactly one line in ${rel}`,
      pass: listed,
      detail: listed
        ? `${names.length} exports, ${snapshot.size} lines`
        : [
            ...(missing.length > 0 ? [`no line for ${missing.join(', ')}`] : []),
            ...(unknown.length > 0 ? [`not a runtime export: ${unknown.join(', ')}`] : []),
          ].join('; ') + hint,
    },
    {
      ac: 'SZ-2',
      title: `per-export closure size within tolerance of ${rel}`,
      pass: within,
      detail: within
        ? `${names.length - missing.length} exports checked, largest ${bySize[0][0]} ${fmt(
            bySize[0][1]
          )}, max drift ${drift ? `${drift.name} ${signed(drift.delta)}` : '(none)'}`
        : [
            ...(grew.length > 0 ? [`grew: ${grew.join('; ')}`] : []),
            ...(shrank.length > 0 ? [`shrank (snapshot stale): ${shrank.join('; ')}`] : []),
          ].join('; ') + hint,
    },
  ]
}

// ---------------------------------------------------------------------------
// Tarball shape (AC-09 … AC-13)
// ---------------------------------------------------------------------------

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

const isFile = (file) => fs.existsSync(file) && fs.statSync(file).isFile()

function parseJs(file) {
  return ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.JS
  )
}

/** Every module specifier in a file: import/export-from, import(), require(). */
function specifiersOf(source) {
  const found = []
  const visit = (node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteralLike(node.moduleSpecifier)
    ) {
      found.push(node.moduleSpecifier.text)
    } else if (
      ts.isCallExpression(node) &&
      node.arguments.length > 0 &&
      ts.isStringLiteralLike(node.arguments[0]) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
    ) {
      found.push(node.arguments[0].text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

const isRelative = (spec) => spec.startsWith('./') || spec.startsWith('../')

/**
 * Where a relative specifier lands, or null. ESM gets no extension guessing —
 * that is exactly how plain Node and strict bundlers resolve it.
 */
function resolveRelative(from, spec) {
  const target = path.resolve(path.dirname(from), spec)
  const candidates = from.endsWith('.cjs')
    ? [target, `${target}.cjs`, `${target}.js`, `${target}.json`, path.join(target, 'index.cjs')]
    : [target]
  return candidates.find(isFile) ?? null
}

function isUseClient(statement) {
  return (
    statement !== undefined &&
    ts.isExpressionStatement(statement) &&
    ts.isStringLiteral(statement.expression) &&
    statement.expression.text === 'use client'
  )
}

/** Files reachable from `starts` through relative imports, with their ASTs. */
function reachable(pkgDir, starts) {
  const seen = new Map()
  const queue = starts.map((rel) => path.join(pkgDir, rel)).filter(isFile)
  while (queue.length > 0) {
    const file = queue.pop()
    if (seen.has(file)) continue
    const source = parseJs(file)
    seen.set(file, source)
    for (const spec of specifiersOf(source).filter(isRelative)) {
      const next = resolveRelative(file, spec)
      if (next && /\.(js|cjs)$/.test(next)) queue.push(next)
    }
  }
  return seen
}

/** Leaf strings of an `exports` map, with the key path that led to each. */
function exportTargets(node, trail) {
  if (typeof node === 'string') return [{ field: trail, target: node }]
  if (node === null || typeof node !== 'object') return []
  return Object.entries(node).flatMap(([key, value]) =>
    exportTargets(value, `${trail}[${JSON.stringify(key)}]`)
  )
}

function some(list, max = 8) {
  const shown = list.slice(0, max).join('; ')
  return list.length > max ? `${shown}; … (${list.length - max} more)` : shown
}

function checkTarballShape(ctx) {
  const { pkg, pkgDir } = ctx
  const rel = (file) => path.relative(pkgDir, file).split(path.sep).join('/')
  const checks = []

  // AC-09 — the two package.json fields the layout depends on.
  const keys = Object.keys(pkg.exports ?? {})
  const expectedKeys = Object.keys(EXPECTED_EXPORTS)
  const extra = keys.filter((k) => !expectedKeys.includes(k))
  const lacking = expectedKeys.filter((k) => !keys.includes(k))
  const reshaped = expectedKeys.filter(
    (k) => keys.includes(k) && !isDeepStrictEqual(pkg.exports[k], EXPECTED_EXPORTS[k])
  )
  const exportsProblems = [
    ...extra.map((k) => `unexpected key ${k}`),
    ...lacking.map((k) => `missing key ${k}`),
    ...reshaped.map((k) => `conditions of ${k} changed`),
  ]
  checks.push({
    ac: 'AC-09',
    title: `\`exports\` is exactly the ${expectedKeys.length} published entry points`,
    pass: exportsProblems.length === 0,
    detail: exportsProblems.length === 0 ? keys.join(', ') : some(exportsProblems),
  })
  checks.push({
    ac: 'AC-09',
    title: '`sideEffects` is ["*.css"]',
    pass: isDeepStrictEqual(pkg.sideEffects, EXPECTED_SIDE_EFFECTS),
    detail: `found ${JSON.stringify(pkg.sideEffects)}`,
  })

  // AC-10 — everything package.json points at exists …
  const pointers = [
    ...['main', 'module', 'types'].map((field) => ({ field, target: pkg[field] })),
    ...(typeof pkg.bin === 'string'
      ? [{ field: 'bin', target: pkg.bin }]
      : Object.entries(pkg.bin ?? {}).map(([k, target]) => ({ field: `bin.${k}`, target }))),
    ...exportTargets(pkg.exports, 'exports'),
  ]
  const dangling = pointers
    .filter(({ target }) => typeof target !== 'string' || !isFile(path.join(pkgDir, target)))
    .map(({ field, target }) => `${field} → ${target}`)
  checks.push({
    ac: 'AC-10',
    title: 'every path in main, module, types, bin and exports is in the tarball',
    pass: dangling.length === 0,
    detail: dangling.length === 0 ? `${pointers.length} paths` : some(dangling),
  })

  // … every `exports` key resolves to it from the consumer's side — a file
  // that is in the tarball but mapped wrong is still ERR_MODULE_NOT_FOUND …
  const consumer = createRequire(path.join(ctx.app, 'package.json'))
  const misresolved = keys.flatMap((key) => {
    const spec = key === '.' ? PACKAGE_NAME : `${PACKAGE_NAME}/${key.slice(2)}`
    const entry = pkg.exports[key]
    const target = typeof entry === 'string' ? entry : entry?.require?.default
    try {
      const found = fs.realpathSync(consumer.resolve(spec))
      const wanted = typeof target === 'string' ? path.join(fs.realpathSync(pkgDir), target) : null
      return found === wanted ? [] : [`${spec} → ${rel(found)}, expected ${target}`]
    } catch (e) {
      return [`${spec} → ${e.code ?? e.message}`]
    }
  })
  checks.push({
    ac: 'AC-10',
    title: 'every `exports` key resolves from a consumer to its target in the tarball',
    pass: keys.length > 0 && misresolved.length === 0,
    detail: misresolved.length === 0 ? `${keys.length} specifiers` : some(misresolved),
  })

  // … and so does every relative import between the files under dist/.
  const distDir = path.join(pkgDir, 'dist')
  const scripts = fs.existsSync(distDir) ? walk(distDir).filter((f) => /\.(js|cjs)$/.test(f)) : []
  let relativeImports = 0
  const unresolved = []
  for (const file of scripts) {
    for (const spec of specifiersOf(parseJs(file)).filter(isRelative)) {
      relativeImports += 1
      const target = resolveRelative(file, spec)
      if (!target || path.relative(pkgDir, target).startsWith('..'))
        unresolved.push(`${rel(file)} → ${spec}`)
    }
  }
  checks.push({
    ac: 'AC-10',
    title: 'every relative import/require under dist/ resolves inside the tarball',
    pass: scripts.length > 0 && unresolved.length === 0,
    detail:
      scripts.length === 0
        ? 'no .js or .cjs file under dist/'
        : unresolved.length === 0
          ? `${fmt(relativeImports)} relative specifiers in ${scripts.length} files`
          : some(unresolved),
  })

  // AC-11 — "use client" on everything the client entries reach, and on
  // nothing the pure-data entries reach.
  const missingEntries = [...CLIENT_ENTRIES, ...PURE_DATA_ENTRIES].filter(
    (entry) => !isFile(path.join(pkgDir, entry))
  )
  const client = reachable(pkgDir, CLIENT_ENTRIES)
  const bare = [...client].filter(([, source]) => !isUseClient(source.statements[0]))
  checks.push({
    ac: 'AC-11',
    title: 'every file reachable from index.js or motion.js starts with "use client"',
    pass: missingEntries.length === 0 && bare.length === 0,
    detail:
      missingEntries.length > 0
        ? `missing ${missingEntries.join(', ')}`
        : bare.length === 0
          ? `${client.size} files`
          : `no directive: ${some(bare.map(([file]) => rel(file)))}`,
  })
  const pureData = reachable(pkgDir, PURE_DATA_ENTRIES)
  const tainted = [...pureData].filter(([, source]) => source.statements.some(isUseClient))
  checks.push({
    ac: 'AC-11',
    title: 'no file reachable from tokens.js, theme.js or tailwind-preset.js has "use client"',
    pass: missingEntries.length === 0 && tainted.length === 0,
    detail:
      missingEntries.length > 0
        ? `missing ${missingEntries.join(', ')}`
        : tainted.length === 0
          ? `${pureData.size} files`
          : `has directive: ${some(tainted.map(([file]) => rel(file)))}`,
  })

  // AC-12 — dist/index.js is a re-export shell. Anything else at its top
  // level is evaluated, with its imports, by every consumer.
  const indexFile = path.join(pkgDir, 'dist', 'index.js')
  if (isFile(indexFile)) {
    const statements = parseJs(indexFile).statements
    const body = isUseClient(statements[0]) ? statements.slice(1) : [...statements]
    const stray = body.filter((s) => !ts.isImportDeclaration(s) && !ts.isExportDeclaration(s))
    // SyntaxKind's reverse lookup returns the alias `FirstStatement` here.
    const kindOf = (s) => (ts.isVariableStatement(s) ? 'VariableStatement' : ts.SyntaxKind[s.kind])
    const kinds = [...new Set(stray.map(kindOf))]
    checks.push({
      ac: 'AC-12',
      title: 'dist/index.js has only import and export declarations',
      pass: stray.length === 0,
      detail:
        stray.length === 0
          ? `${body.filter(ts.isImportDeclaration).length} imports, ${body.filter(ts.isExportDeclaration).length} exports`
          : `${stray.length} other top-level statement(s): ${kinds.join(', ')}`,
    })
  } else {
    checks.push({
      ac: 'AC-12',
      title: 'dist/index.js has only import and export declarations',
      pass: false,
      detail: 'dist/index.js is missing',
    })
  }

  // AC-13 — `exports` is the encapsulation boundary; probe it in a real Node
  // process rather than re-implementing resolution here.
  const chunk = scripts.find((f) => /^chunk-.*\.js$/.test(path.basename(f)))
  const probed = [...UNEXPORTED_PATHS, ...(chunk ? [`${PACKAGE_NAME}/${rel(chunk)}`] : [])]
  const probe = path.join(ctx.app, 'probe-exports.mjs')
  fs.writeFileSync(
    probe,
    [
      "import { createRequire } from 'node:module'",
      'const require = createRequire(import.meta.url)',
      'const results = []',
      'for (const spec of JSON.parse(process.argv[2])) {',
      "  const outcome = { spec, import: 'loaded', require: 'loaded' }",
      '  try { await import(spec) } catch (e) { outcome.import = e.code ?? String(e) }',
      '  try { require(spec) } catch (e) { outcome.require = e.code ?? String(e) }',
      '  results.push(outcome)',
      '}',
      'console.log(JSON.stringify(results))',
      '',
    ].join('\n')
  )
  const outcomes = JSON.parse(run(process.execPath, [probe, JSON.stringify(probed)], ctx.app))
  const leaked = outcomes.flatMap((o) =>
    ['import', 'require']
      .filter((how) => o[how] !== 'ERR_PACKAGE_PATH_NOT_EXPORTED')
      .map((how) => `${how}('${o.spec}') → ${o[how]}`)
  )
  checks.push({
    ac: 'AC-13',
    title: 'paths outside `exports` throw ERR_PACKAGE_PATH_NOT_EXPORTED',
    pass: leaked.length === 0,
    detail:
      leaked.length === 0 ? `${probed.length} paths, import() and require() each` : some(leaked),
  })

  return checks
}

// ---------------------------------------------------------------------------
// Reverse control (AC-08)
// ---------------------------------------------------------------------------

/**
 * A gate that cannot fail proves nothing. Take the very package under test,
 * remove the one field the layout depends on, and require this script — as a
 * separate process, so the exit code is the real one — to reject it.
 */
function checkReverseControl(ctx) {
  const degraded = path.join(ctx.work, 'degraded')
  fs.cpSync(ctx.pkgDir, degraded, { recursive: true })
  const { sideEffects: _dropped, ...manifest } = ctx.pkg
  fs.writeFileSync(path.join(degraded, 'package.json'), JSON.stringify(manifest, null, 2))

  const child = spawnSync(
    process.execPath,
    [SELF, '--source', degraded, '--scenario', 'button-only'],
    { cwd: REPO, encoding: 'utf8' }
  )
  const output = `${child.stdout ?? ''}${child.stderr ?? ''}`
  for (const line of output.split('\n').filter((l) => /^\s*[✓✗] AC-\d+ /.test(l))) {
    const text = line.trim()
    console.log(`    degraded run │ ${text.length > 150 ? `${text.slice(0, 150)}…` : text}`)
  }
  const named = /AC-01 violated in scenario "button-only"/.test(output)
  return [
    {
      ac: 'AC-08',
      title: 'gate rejects the package once `sideEffects` is removed',
      pass: child.status === 1 && named,
      detail: `exit code ${child.status}${child.signal ? ` (signal ${child.signal})` : ''}, ${
        named ? 'output names AC-01 in scenario "button-only"' : 'output does NOT name AC-01'
      }`,
    },
  ]
}

// ---------------------------------------------------------------------------
// CommonJS shared state (AC-30, AC-31, AC-16)
// ---------------------------------------------------------------------------

/** Callee of a call, seen through esbuild's `(0, ns.fn)(…)` interop form. */
function calleeOf(call) {
  let callee = call.expression
  for (;;) {
    if (ts.isParenthesizedExpression(callee)) callee = callee.expression
    else if (
      ts.isBinaryExpression(callee) &&
      callee.operatorToken.kind === ts.SyntaxKind.CommaToken
    )
      callee = callee.right
    else break
  }
  if (ts.isIdentifier(callee)) return { object: null, name: callee.text }
  if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression))
    return { object: callee.expression.text, name: callee.name.text }
  return null
}

const isRequireCall = (node) =>
  ts.isCallExpression(node) &&
  ts.isIdentifier(node.expression) &&
  node.expression.text === 'require' &&
  node.arguments.length === 1 &&
  ts.isStringLiteralLike(node.arguments[0])

/**
 * What a CJS file does with each module it requires:
 *   bindings  variable name → specifier, for `var x = require(s)` and the
 *             interop form `var x = __toESM(require(s))`
 *   unbound   specifiers required any other way (`__reExport(…, require(s))`),
 *             i.e. taken whole rather than by name
 */
function requiresOf(source) {
  const bindings = new Map()
  const unbound = new Set()
  // The require() an initializer boils down to, through wrapping calls.
  const wrapped = (node) => {
    if (isRequireCall(node)) return node
    if (!ts.isCallExpression(node)) return null
    for (const arg of node.arguments) {
      const found = wrapped(arg)
      if (found) return found
    }
    return null
  }
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const call = wrapped(node.initializer)
      if (call) {
        bindings.set(node.name.text, call.arguments[0].text)
        return
      }
    }
    if (isRequireCall(node)) unbound.add(node.arguments[0].text)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return { bindings, unbound }
}

/** Every `binding.name` in the file, grouped by binding. */
function namesTakenFrom(source, bindings) {
  const taken = new Map([...bindings.keys()].map((binding) => [binding, new Set()]))
  const visit = (node) => {
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression) &&
      taken.has(node.expression.text)
    )
      taken.get(node.expression.text).add(node.name.text)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return taken
}

/** The two behavioural AC-30 verdicts, from what the `render` probe reported. */
function renderVerdicts(seen) {
  console.log(`  render: ${JSON.stringify(seen)}`)
  const checks = [
    {
      ac: 'AC-30',
      title: "toast() from require('.') shows in AnimatedToastContainer from require('./motion')",
      pass: seen.toastVisible === true,
      detail: seen.toastVisible
        ? 'message rendered inside the container'
        : `container is empty; the store behind require('.') holds ${seen.storeToasts} toast(s) — two stores`,
    },
  ]
  // The modal reads the locale without the toast store, so this verdict does
  // not depend on the one above; the toast's own close button is checked
  // whenever there is a toast to check.
  const wrongLabels = [
    ...(seen.modalCloseLabels.includes(seen.expected.modalClose)
      ? []
      : [`AnimatedModal close button reads ${JSON.stringify(seen.modalCloseLabels)}`]),
    ...(!seen.toastVisible || seen.toastCloseLabels.includes(seen.expected.toastClose)
      ? []
      : [`toast close button reads ${JSON.stringify(seen.toastCloseLabels)}`]),
  ]
  if (isDeepStrictEqual(seen.expected, seen.fallback))
    throw new Error('zhTW and enUS close labels are equal — the locale check is vacuous')
  checks.push({
    ac: 'AC-30',
    title: "LocaleProvider from require('.') reaches components from require('./motion')",
    pass: wrongLabels.length === 0,
    detail:
      wrongLabels.length === 0
        ? `close buttons read ${JSON.stringify(seen.expected.modalClose)} (zhTW)${
            seen.toastVisible ? '' : '; no toast rendered, checked on AnimatedModal only'
          }`
        : `${wrongLabels.join('; ')}, expected ${JSON.stringify(seen.expected.modalClose)} (zhTW)`,
  })
  return checks
}

/**
 * In CommonJS nothing splits a module shared by two entry points: bundle
 * `src/locale` into both index.cjs and motion.cjs and each gets its own
 * `LocaleContext`, its own zustand store. 0.23.1 shipped exactly that —
 * `toast()` from `.` never reached `AnimatedToastContainer` from `./motion`.
 * The fix is a layout (one file per stateful module, required by both), and
 * like the ESM layout it can regress without anything visibly breaking.
 */
function checkCjsSharedState(ctx) {
  const { pkgDir } = ctx
  const rel = (file) => path.relative(pkgDir, file).split(path.sep).join('/')
  const probe = fixture(ctx, CJS_PROBE)
  // Vite's build sets NODE_ENV=production in THIS process, so a probe spawned
  // after a bundling scenario would inherit it and load React's production
  // build, which has no `act`. Pin it: the verdict must not depend on which
  // scenarios ran first.
  const probeEnv = { ...process.env, NODE_ENV: 'development' }
  // A probe that throws is a verdict on the check that asked, not a reason to
  // skip the rest: a broken layout usually crashes `render` first.
  const ask = (...argv) => {
    try {
      const lines = run(process.execPath, [probe, ...argv], ctx.app, probeEnv)
        .trim()
        .split('\n')
      return JSON.parse(lines[lines.length - 1])
    } catch (e) {
      const lines = e.message.split('\n').filter((line) => line.trim() !== '')
      const cause = lines.find((line) => /^\s*\w*Error\b/.test(line)) ?? lines.at(-1)
      return { crash: `probe "${argv[0]}" crashed — ${cause.trim()}` }
    }
  }
  const crashed = (ac, title, { crash }) => ({ ac, title, pass: false, detail: crash })
  const checks = []

  // AC-30 — behaviour, in a real Node process with a DOM.
  const seen = ask('render')
  if (seen.crash) checks.push(crashed('AC-30', 'toast and locale across the two entries', seen))
  else checks.push(...renderVerdicts(seen))
  // AC-30 — things the fix must not cost. The directive first: a CJS consumer
  // under RSC (Next with a CJS condition) reads it from these files too.
  const indexFile = path.join(pkgDir, CJS_INDEX)
  const motionFile = path.join(pkgDir, CJS_MOTION)
  const sharedDir = path.join(pkgDir, CJS_SHARED_DIR)
  const sharedFiles = fs.existsSync(sharedDir)
    ? walk(sharedDir).filter((file) => file.endsWith('.cjs'))
    : []
  const cjsFiles = [indexFile, motionFile, ...sharedFiles]
  const absent = cjsFiles.filter((file) => !isFile(file))
  if (absent.length > 0) throw new Error(`missing ${absent.map(rel).join(', ')}`)
  const sources = new Map(cjsFiles.map((file) => [file, parseJs(file)]))
  const bare = cjsFiles.filter((file) => !isUseClient(sources.get(file).statements[0]))
  checks.push({
    ac: 'AC-30',
    title: 'index.cjs, motion.cjs and every shared-state file start with "use client"',
    pass: bare.length === 0,
    detail:
      bare.length === 0 ? cjsFiles.map(rel).join(', ') : `no directive: ${some(bare.map(rel))}`,
  })

  // `./motion` must stay loadable on its own: sharing state by requiring
  // index.cjs would make every optional peer of the main entry mandatory.
  const own = (files) => files.filter((file) => !path.relative(pkgDir, file).startsWith('..'))
  const motionLoad = ask('loaded', `${PACKAGE_NAME}/motion`)
  const viaMotion = motionLoad.files ?? []
  const motionOwn = own(viaMotion).map(rel)
  const motionPeers = [
    ...new Set(viaMotion.map(packageOf).filter((name) => name && OPTIONAL_PEERS.includes(name))),
  ]
  const motionProblems = [
    ...(motionOwn.includes(CJS_INDEX) ? [`loads ${CJS_INDEX}`] : []),
    ...motionPeers.map((name) => `loads ${name}`),
  ]
  checks.push({
    ac: 'AC-30',
    title: "require('./motion') loads neither index.cjs nor an optional peer of the main entry",
    pass: motionOwn.includes(CJS_MOTION) && motionProblems.length === 0,
    detail: motionLoad.crash
      ? motionLoad.crash
      : motionProblems.length > 0
        ? some(motionProblems)
        : motionOwn.includes(CJS_MOTION)
          ? `loads ${motionOwn.join(', ')}`
          : `did not load ${CJS_MOTION}: ${motionOwn.join(', ') || '(nothing from the package)'}`,
  })

  // AC-16 — and `.` loads its own file plus the shared-state files, nothing else.
  const indexLoad = ask('loaded', PACKAGE_NAME)
  const indexOwn = own(indexLoad.files ?? []).map(rel)
  const strays = indexOwn.filter(
    (file) =>
      file !== CJS_INDEX && !(file.startsWith(`${CJS_SHARED_DIR}/`) && file.endsWith('.cjs'))
  )
  checks.push({
    ac: 'AC-16',
    title: "require('.') loads only index.cjs and the shared-state files from this package",
    pass: indexOwn.includes(CJS_INDEX) && strays.length === 0,
    detail: indexLoad.crash
      ? indexLoad.crash
      : strays.length > 0
        ? `also loads ${some(strays)}`
        : indexOwn.includes(CJS_INDEX)
          ? indexOwn.join(', ')
          : `did not load ${CJS_INDEX}`,
  })

  // AC-15 — the public surface. Sharing state through extra files is the kind
  // of change that leaks or drops a name on the CommonJS side only (re-export
  // a whole shared file and `require('.')` grows an export), and nothing else
  // here would notice: the bundling scenarios never read the CJS entries.
  const esmProbe = path.join(ctx.app, 'probe-export-names.mjs')
  fs.writeFileSync(
    esmProbe,
    [
      'const out = {}',
      'for (const spec of JSON.parse(process.argv[2])) out[spec] = Object.keys(await import(spec))',
      'console.log(JSON.stringify(out))',
      'process.exit(0)',
      '',
    ].join('\n')
  )
  const surfaces = [PACKAGE_NAME, `${PACKAGE_NAME}/motion`]
  const cjsNames = ask('exports', ...surfaces)
  let esmNames
  try {
    esmNames = JSON.parse(
      run(process.execPath, [esmProbe, JSON.stringify(surfaces)], ctx.app, probeEnv)
        .trim()
        .split('\n')
        .at(-1)
    )
  } catch (e) {
    const lines = e.message.split('\n').filter((line) => line.trim() !== '')
    const cause = lines.find((line) => /^\s*\w*Error\b/.test(line)) ?? lines.at(-1)
    esmNames = { crash: `import() probe crashed — ${cause.trim()}` }
  }
  const surfaceCrash = cjsNames.crash ?? esmNames.crash
  const drift = []
  if (!surfaceCrash) {
    const differ = (label, actual, expected) => {
      const have = new Set(actual)
      const want = new Set(expected)
      const extra = [...have].filter((name) => !want.has(name)).sort()
      const missing = [...want].filter((name) => !have.has(name)).sort()
      if (extra.length > 0) drift.push(`${label} has extra ${some(extra)}`)
      if (missing.length > 0) drift.push(`${label} lacks ${some(missing)}`)
    }
    const documented = runtimeExports()
    differ("require('.')", cjsNames[PACKAGE_NAME], documented)
    differ("import('.')", esmNames[PACKAGE_NAME], documented)
    differ(
      "require('./motion') vs import('./motion'):",
      cjsNames[`${PACKAGE_NAME}/motion`],
      esmNames[`${PACKAGE_NAME}/motion`]
    )
  }
  checks.push({
    ac: 'AC-15',
    title: 'require() and import() expose the same names, and `.` matches api-report.txt',
    pass: !surfaceCrash && drift.length === 0,
    detail: surfaceCrash
      ? surfaceCrash
      : drift.length > 0
        ? drift.join('; ')
        : `. ${cjsNames[PACKAGE_NAME].length} names, ./motion ${cjsNames[`${PACKAGE_NAME}/motion`].length} names`,
  })

  // AC-31 — static. Every name the entries take from a shared-state file has
  // to exist there: a renamed export is `undefined` at run time, not an error.
  const isShared = (file) => sharedFiles.includes(file)
  const exported = sharedFiles.length > 0 ? ask('exports', ...sharedFiles) : {}
  const undefinedNames = []
  const withoutShared = []
  let namesChecked = 0
  for (const file of [indexFile, motionFile]) {
    const source = sources.get(file)
    const { bindings, unbound } = requiresOf(source)
    const target = (spec) => (isRelative(spec) ? resolveRelative(file, spec) : null)
    const taken = namesTakenFrom(source, bindings)
    let uses = [...unbound].filter((spec) => isShared(target(spec))).length
    for (const [binding, spec] of bindings) {
      const from = target(spec)
      if (!isShared(from)) continue
      uses += 1
      for (const name of taken.get(binding)) {
        namesChecked += 1
        if (!exported[from]?.includes(name))
          undefinedNames.push(`${rel(file)} takes ${name} from ${rel(from)}`)
      }
    }
    if (uses === 0) withoutShared.push(rel(file))
  }
  checks.push({
    ac: 'AC-31',
    title: 'every name index.cjs and motion.cjs take from a shared-state file is exported by it',
    pass: !exported.crash && withoutShared.length === 0 && undefinedNames.length === 0,
    detail: exported.crash
      ? exported.crash
      : withoutShared.length > 0
        ? `${withoutShared.join(', ')} require(s) nothing under ${CJS_SHARED_DIR}/ — the state is bundled in`
        : undefinedNames.length > 0
          ? `not exported: ${some(undefinedNames)}`
          : `${namesChecked} named uses of ${sharedFiles.map(rel).join(', ')}`,
  })

  // … and motion.cjs creates no context or store of its own. One that only
  // motion components use would still be a second copy the day `.` imports it.
  const motionSource = sources.get(motionFile)
  const zustand = new Set(
    [...requiresOf(motionSource).bindings].filter(([, spec]) => spec === 'zustand').map(([b]) => b)
  )
  const created = []
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const callee = calleeOf(node)
      const line = () =>
        motionSource.getLineAndCharacterOfPosition(node.getStart(motionSource)).line + 1
      if (callee?.name === 'createContext') created.push(`createContext( at line ${line()}`)
      else if (callee?.name === 'create' && zustand.has(callee.object))
        created.push(`zustand create( at line ${line()}`)
    }
    ts.forEachChild(node, visit)
  }
  visit(motionSource)
  checks.push({
    ac: 'AC-31',
    title: 'motion.cjs has no createContext( or zustand create( call of its own',
    pass: created.length === 0,
    detail: created.length === 0 ? 'none' : some(created),
  })

  return checks
}

// ---------------------------------------------------------------------------
// Throwaway consumer app
// ---------------------------------------------------------------------------

function run(cmd, args, cwd, env = process.env) {
  try {
    return execFileSync(cmd, args, {
      cwd,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
    })
  } catch (e) {
    throw new Error(`${cmd} ${args.join(' ')} failed:\n${e.stderr || e.stdout || e.message}`)
  }
}

/** Resolve `--source` (or pack the working tree) to an unpacked package directory. */
function materialisePackage(source, work, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })

  if (source && fs.statSync(source).isDirectory()) {
    fs.cpSync(source, dest, {
      recursive: true,
      filter: (src) => path.basename(src) !== 'node_modules' && path.basename(src) !== '.git',
    })
    return `directory ${source}`
  }

  let tarball = source
  if (!tarball) {
    if (!fs.existsSync(path.join(REPO, 'dist', 'index.js'))) {
      throw new Error(
        'dist/index.js not found — run `pnpm build` first (or use `pnpm verify:treeshake`)'
      )
    }
    const packDir = path.join(work, 'pack')
    fs.mkdirSync(packDir)
    run('pnpm', ['pack', '--pack-destination', packDir], REPO)
    const packed = fs.readdirSync(packDir).filter((f) => f.endsWith('.tgz'))
    if (packed.length !== 1)
      throw new Error(`expected one tarball from pnpm pack, got ${packed.length}`)
    tarball = path.join(packDir, packed[0])
  }

  // npm tarballs hold everything under a single top-level directory
  // (`package/`). Rename it instead of `--strip-components`, which is not
  // portable across tar implementations.
  const unpackDir = path.join(work, 'unpack')
  fs.mkdirSync(unpackDir)
  run('tar', ['-xzf', tarball, '-C', unpackDir])
  const roots = fs.readdirSync(unpackDir)
  if (roots.length !== 1)
    throw new Error(`unexpected tarball layout: ${roots.join(', ') || '(empty)'}`)
  fs.renameSync(path.join(unpackDir, roots[0]), dest)
  return source ? `tarball ${source}` : 'candidate tarball (pnpm pack of the working tree)'
}

/**
 * Give the fixture the package's own dependencies and peers by linking the
 * copies this repo already has installed — the versions pinned by
 * pnpm-lock.yaml, with no registry access.
 */
function linkDependencies(pkg, nodeModules) {
  const names = [
    ...new Set([
      ...Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies }),
      ...PROBE_TOOLING,
    ]),
  ]
  const missing = []
  for (const name of names) {
    const installed = path.join(REPO, 'node_modules', name)
    if (!fs.existsSync(installed)) {
      missing.push(name)
      continue
    }
    const link = path.join(nodeModules, name)
    fs.mkdirSync(path.dirname(link), { recursive: true })
    fs.symlinkSync(fs.realpathSync(installed), link, 'dir')
  }
  return missing
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

let args
try {
  args = parseArgs({
    options: {
      source: { type: 'string' },
      scenario: { type: 'string', multiple: true },
      'update-snapshot': { type: 'boolean', default: false },
      keep: { type: 'boolean', default: false },
    },
  }).values
} catch (e) {
  console.error(`✗ ${e.message}`)
  process.exit(2)
}

const selected = args.scenario ?? Object.keys(SCENARIOS)
for (const name of selected) {
  if (!SCENARIOS[name]) {
    console.error(`✗ unknown scenario "${name}" (known: ${Object.keys(SCENARIOS).join(', ')})`)
    process.exit(2)
  }
}
if (
  args['update-snapshot'] &&
  !selected.includes('isolation') &&
  !selected.includes('export-sizes')
) {
  console.error('✗ --update-snapshot needs the "isolation" or "export-sizes" scenario')
  process.exit(2)
}

// realpath: macOS hands out /var/… which is a symlink to /private/var/…, and
// Rollup reports real paths in module ids.
const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'arkite-treeshake-')))
const app = path.join(work, 'app')
const sizes = []
let failed = 0

try {
  const nodeModules = path.join(app, 'node_modules')
  const pkgDir = path.join(nodeModules, PACKAGE_NAME)
  const origin = materialisePackage(args.source && path.resolve(args.source), work, pkgDir)
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
  if (pkg.name !== PACKAGE_NAME)
    throw new Error(`source is "${pkg.name}", expected ${PACKAGE_NAME}`)
  const missing = linkDependencies(pkg, nodeModules)
  fs.cpSync(FIXTURES, path.join(app, 'src'), { recursive: true })
  fs.writeFileSync(
    path.join(app, 'package.json'),
    JSON.stringify({ name: 'arkite-treeshake-fixture', private: true, type: 'module' }, null, 2)
  )

  console.log('\n========================================')
  console.log('  Arkite UI — Tree-shaking gate')
  console.log('========================================\n')
  console.log(`  package      ${pkg.name}@${pkg.version}`)
  console.log(`  source       ${origin}`)
  console.log(`  sideEffects  ${JSON.stringify(pkg.sideEffects)}`)
  console.log(`  bundler      vite ${viteVersion} (rollup ${rollupVersion})`)
  console.log(`  node         ${process.version} (${process.platform} ${process.arch})`)
  if (missing.length > 0)
    console.log(`  not linked   ${missing.join(', ')} (not installed in this repo)`)

  const ctx = { app, work, pkg, pkgDir, updateSnapshot: args['update-snapshot'] }
  for (const name of selected) {
    const scenario = SCENARIOS[name]
    console.log(`\n── scenario: ${name} ──`)
    console.log(`  ${scenario.describe}`)

    let checks
    try {
      checks = await scenario.run(ctx)
    } catch (e) {
      // One scenario that cannot run must not hide the verdicts of the rest.
      console.error(`✗ scenario "${name}" could not run: ${e.message}`)
      failed += 1
      continue
    }
    for (const { ac, title, pass, detail, measured } of checks) {
      console.log(`  ${pass ? '✓' : '✗'} ${ac} ${title}: ${detail}`)
      if (measured) sizes.push({ name, ac, ...measured })
      if (!pass) {
        failed += 1
        console.error(`✗ ${ac} violated in scenario "${name}"`)
      }
    }
  }
} catch (e) {
  console.error(`✗ ${e.message}`)
  failed += 1
} finally {
  if (args.keep) console.log(`\n  kept: ${work}`)
  else fs.rmSync(work, { recursive: true, force: true })
}

if (sizes.length > 0) {
  console.log('\n── sizes (gzip bytes) ──')
  for (const { name, ac, bytes, limit } of sizes) {
    const share = `${((bytes / limit) * 100).toFixed(1)}%`
    console.log(
      `  ${name.padEnd(12)} ${ac}  ${fmt(bytes).padStart(8)} / ${fmt(limit).padStart(7)}  ${share.padStart(6)}`
    )
  }
}

if (failed > 0) {
  console.error(`\nTree-shaking gate: FAIL (${failed} check(s))`)
  process.exit(1)
}
console.log('\nTree-shaking gate: PASS')
