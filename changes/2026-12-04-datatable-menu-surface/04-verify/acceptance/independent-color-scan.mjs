/**
 * Verifier's own scan (round 01), independent of
 * src/styles/color-utilities.test.ts: wider on purpose.
 *
 *   node changes/2026-12-04-datatable-menu-surface/04-verify/acceptance/independent-color-scan.mjs
 *
 * - files: every text file under src/ (tests included, .mdx and .css too),
 *   cli/, site/, and registry.json — not only non-test .ts/.tsx in src
 * - forms: also trailing `!`, arbitrary alpha (`/[0.5]`, `/(--x)`), and the
 *   inset-ring / inset-shadow / text-shadow / drop-shadow families
 * - every candidate is compiled with Tailwind against src/styles/index.css;
 *   the ones that produce no rule are printed with the files they are in.
 *
 * The output needs a human pass: it lists CSS keywords and CLI flags too.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { compile } from 'tailwindcss'

const repo = resolve(import.meta.dirname, '../../../..')
const entry = join(repo, 'src/styles/index.css')
const require = createRequire(join(repo, 'package.json'))

const PREFIX =
  '(?:bg|text|border(?:-[xytrblse])?|ring|ring-offset|inset-ring|outline|fill|stroke|from|via|to|divide|decoration|caret|accent|placeholder|shadow|inset-shadow|text-shadow|drop-shadow)'
const CANDIDATE = new RegExp(
  `^${PREFIX}-[a-z][a-z0-9-]*(?:/(?:[0-9.]+|\\[[^\\]]+\\]|\\([^)]+\\)))?!?$`
)

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'dist', '__screenshots__', '.git'].includes(name)) continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (
      ['.ts', '.tsx', '.mdx', '.css', '.js', '.mjs', '.html', '.json', '.md'].includes(
        extname(name)
      )
    )
      out.push(path)
  }
  return out
}
const files = [
  ...walk(join(repo, 'src')),
  ...walk(join(repo, 'cli')),
  ...walk(join(repo, 'site')),
  join(repo, 'registry.json'),
]

const found = new Map()
for (const file of files) {
  for (const [token] of readFileSync(file, 'utf8').matchAll(/[^\s"'`{}<>,;\\]+/g)) {
    // Drop variants: everything up to the last colon that is outside brackets.
    let depth = 0
    let cut = 0
    for (let i = 0; i < token.length; i++) {
      if ('[('.includes(token[i])) depth++
      else if ('])'.includes(token[i])) depth--
      else if (token[i] === ':' && depth === 0) cut = i + 1
    }
    const utility = token
      .slice(cut)
      .replace(/^!/, '')
      .replace(/^\(+|[).]+$/g, '')
    if (!CANDIDATE.test(utility)) continue
    if (!found.has(utility)) found.set(utility, new Set())
    found.get(utility).add(relative(repo, file))
  }
}

const compiler = await compile(readFileSync(entry, 'utf8'), {
  base: dirname(entry),
  from: entry,
  loadStylesheet: async (id, base) => {
    const path =
      id === 'tailwindcss'
        ? require.resolve('tailwindcss/index.css')
        : id.startsWith('.')
          ? resolve(base, id)
          : null
    if (!path) return { path: id, base, content: '' }
    return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
  },
})
let css = compiler.build([])
const dead = []
for (const [utility, where] of found) {
  const next = compiler.build([utility])
  if (next === css) dead.push([utility, [...where]])
  css = next
}
console.log(
  `${files.length} files, ${found.size} distinct colour-shaped tokens, ${dead.length} compile to nothing:`
)
for (const [utility, where] of dead.sort())
  console.log(
    `  ${utility}  <-  ${where.slice(0, 4).join(', ')}${where.length > 4 ? ` (+${where.length - 4})` : ''}`
  )
