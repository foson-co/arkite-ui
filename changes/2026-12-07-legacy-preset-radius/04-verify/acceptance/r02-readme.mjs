// Round 02: the README §2 preset paragraph rewritten for F-1 (46ee10f) checked
// against Tailwind output and the preset object.   node r02-readme.mjs <repo>
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { REPO, build, check, done } from './lib.mjs'

const readme = readFileSync(join(REPO, 'README.md'), 'utf8')
const para = readme.split('\n').find((l) => l.startsWith('The preset maps utilities')) ?? ''
check('README §2 rewritten paragraph present', !!para)
check('F-1 the "differs in one behaviour" claim is gone', !/one behaviou?r/.test(readme))

// Every utility the paragraph names as "exist only with styles.css" must really be so.
const named = [...para.matchAll(/`([a-z:-]+)`/g)].map((m) => m[1])
const onlyClaim = para.slice(para.indexOf('for example'), para.indexOf('exist only with'))
const onlyNamed = [...onlyClaim.matchAll(/`([a-z:-]+)`/g)].map((m) => m[1])
check('paragraph names utilities as styles.css-only', onlyNamed.length >= 1, onlyNamed.join(', '))
const entry = join(REPO, 'src/styles/index.css')
const preset = join(REPO, 'src/tailwind-preset.ts')
for (const c of onlyNamed) {
  const sel = '.' + c.replace(/:/g, '\\:')
  const a = (await build(`@import 'tailwindcss';\n@config '${preset}';`, REPO, [c])).includes(sel)
  const s = (await build(`@import '${entry}';`, REPO, [c])).includes(sel)
  check(`"${c}" generated with styles.css only (preset-alone=${a}, styles.css=${s})`, !a && s)
}

// "primary buttons do not change color on hover" — Button's primary variant uses it.
const button = readFileSync(join(REPO, 'src/components/button/Button.tsx'), 'utf8')
check(
  'Button primary variant relies on hover:bg-primary-hover',
  /primary:\s*'[^']*hover:bg-primary-hover/.test(button)
)
// Which of the named utilities do components actually use? (informational for O-4)
for (const c of onlyNamed) {
  const used = JSON.stringify(
    readFileSync(join(REPO, 'src/components/table/Table.tsx'), 'utf8') + button
  ).includes(c)
  console.log(`info  ${c} used by Button/Table source: ${used}`)
}

// "most of them CSS variables, a few fixed values such as shadows and durations"
const p = (await import(pathToFileURL(preset).href)).default
let vars = 0
const fixed = []
const walk = (o, path) => {
  for (const [k, x] of Object.entries(o)) {
    if (typeof x === 'string') /var\(/.test(x) ? vars++ : fixed.push(`${path}.${k}`)
    else if (Array.isArray(x))
      JSON.stringify(x).includes('var(') ? vars++ : fixed.push(`${path}.${k}`)
    else walk(x, `${path}.${k}`)
  }
}
walk(p.theme.extend, 'extend')
check(
  `most leaf values are CSS variables (${vars} var vs ${fixed.length} fixed)`,
  vars > fixed.length
)
check(
  'shadows include fixed values',
  fixed.some((f) => f.startsWith('extend.boxShadow.'))
)
check(
  'all durations are fixed values',
  Object.keys(p.theme.extend.transitionDuration).every((k) =>
    fixed.includes(`extend.transitionDuration.${k}`)
  )
)
check(
  'paragraph mentions shadows and durations as fixed',
  /a few fixed values such as shadows and durations/.test(para)
)
check(
  'nested --radius difference + DESIGN link still present',
  /\(\.\/DESIGN\.md#spacing-radius-elevation\)/.test(para) &&
    /overriding `--radius` on a nested element changes/.test(para)
)
console.log('fixed:', fixed.join(' '))
done()
