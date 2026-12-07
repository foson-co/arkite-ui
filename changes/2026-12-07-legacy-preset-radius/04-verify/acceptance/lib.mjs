// Shared helpers for the legacy-preset-radius verify scripts (round-01).
// Written by the verifier, independent of src/tailwind-preset.compile.test.ts:
// - real tw-animate-css is loaded (the implementer's test stubs it out);
// - the preset is loaded with a real dynamic import() of the .ts file (Node >= 23
//   strips types), not handed over as an already-imported object;
// - a base tree (git archive of 1b6b106) can be compiled side by side.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const REPO = resolve(process.argv[2] ?? process.cwd())
export const BASE = '1b6b106'
const require = createRequire(join(REPO, 'package.json'))
const tw = await import(pathToFileURL(require.resolve('tailwindcss')).href)
const compile = tw.compile ?? tw.default.compile

function sheet(path) {
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
}

/** Compile `css` (resolved relative to `root`) and build the given candidates. */
export async function build(css, root, candidates) {
  const compiler = await compile(css, {
    base: root,
    from: join(root, 'input.css'),
    loadStylesheet: async (id, base) => {
      if (id.startsWith('.') || id.startsWith('/')) return sheet(resolve(base, id))
      if (id === 'tailwindcss') return sheet(require.resolve('tailwindcss/index.css'))
      // Real package CSS (tw-animate-css etc.), resolved from the repo.
      const pkgJson = join(REPO, 'node_modules', id, 'package.json')
      const pkg = JSON.parse(readFileSync(pkgJson, 'utf8'))
      const entry = pkg.exports?.['.']?.style ?? pkg.style
      return sheet(resolve(dirname(pkgJson), entry))
    },
    loadModule: async (id, base) => {
      const path = resolve(base, id)
      const mod = await import(pathToFileURL(path).href + `?t=${Date.now()}`)
      return { path, base: dirname(path), module: mod.default ?? mod }
    },
  })
  return compiler.build(candidates)
}

/** `.rounded-lg|md|sm { border-radius: X }` → { lg, md, sm } (whole rule text kept too). */
export function roundedRules(css) {
  const out = {}
  for (const m of css.matchAll(/\.rounded-(lg|md|sm)\s*\{[^}]*\}/g)) {
    const v = m[0].match(/border-radius:\s*([^;]+);/)
    out[m[1]] = { rule: m[0].replace(/\s+/g, ' '), value: v ? v[1].trim() : null }
  }
  return out
}

/** All `--radius…:` declarations with their selector context (order kept). */
export function radiusDecls(css) {
  return [...css.matchAll(/(--radius(?:-[a-z0-9]+)?)\s*:\s*([^;]+);/g)].map((m) => [
    m[1],
    m[2].trim(),
  ])
}

/** Extract a tree-ish's src/ into a temp dir (for base comparisons). */
export function extractBase(treeish = BASE) {
  const dir = mkdtempSync(join(tmpdir(), 'lpr-base-'))
  const tar = execFileSync('git', [
    '-C',
    REPO,
    'archive',
    treeish,
    'src/styles',
    'src/tailwind-preset.ts',
  ])
  execFileSync('tar', ['-x', '-C', dir], { input: tar })
  return dir
}

let failures = 0
export function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `\n      ${detail}` : ''}`)
  if (!ok) failures++
}
export function done() {
  console.log(failures ? `\n${failures} FAILED` : '\nALL PASS')
  process.exit(failures ? 1 : 0)
}
