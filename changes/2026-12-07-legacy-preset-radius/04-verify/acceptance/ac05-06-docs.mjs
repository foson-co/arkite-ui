// AC-05 / AC-06: the three docs carry the qualification, and llms-full.txt is the
// generator's output (run `pnpm generate:llms` first; this script then checks the
// tree is clean and that the Radius bullet is copied verbatim).
// Phrase checks are a floor; the round file records the manual reading too.
//   node ac05-06-docs.mjs <repo>
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { REPO, check, done } from './lib.mjs'

const read = (p) => readFileSync(join(REPO, p), 'utf8')
const design = read('DESIGN.md'),
  llms = read('llms-full.txt'),
  readme = read('README.md')
const mdx = read('src/stories/docs/ThemeSystem.mdx')

const radius = design.split('\n').find((l) => l.startsWith('- **Radius**'))
check('AC-05 DESIGN.md has one Radius bullet', !!radius)
// (a) the inherited/:root guarantee is scoped to styles.css
check(
  'AC-05(a) guarantee scoped to styles.css (incl. with @config)',
  /changes none of `rounded-lg` \/ `rounded-md` \/ `rounded-sm` inside it — only CSS that reads `var\(--radius\)` directly sees the nested value\. That holds when the library is loaded through `styles\.css` \(with or without `@config`/.test(
    radius
  )
)
// (b) preset alone: utilities read var(--radius); nested override changes all three
check(
  'AC-05(b) preset alone: deprecated, @config, no styles.css, writes var(--radius), nested override does change lg/md/sm',
  /deprecated JS preset/.test(radius) &&
    /@config "@arkite-ui\/core\/tailwind"/.test(radius) &&
    /no `styles\.css`/.test(radius) &&
    /writes `var\(--radius\)`/.test(radius) &&
    /nested `--radius` override does change `rounded-lg` \/ `rounded-md` \/ `rounded-sm`/.test(
      radius
    )
)
// (c) :root same either way
check(
  'AC-05(c) :root gives the same result either way',
  /Setting `--radius` on `:root` gives the same corners either way/.test(radius)
)
// verbatim copy in llms-full.txt
check(
  'AC-05 llms-full.txt contains the DESIGN Radius bullet verbatim',
  llms.split('\n').includes(radius)
)
// No other unqualified "changes none" claim left in DESIGN.md / llms-full.txt
for (const [name, txt] of [
  ['DESIGN.md', design],
  ['llms-full.txt', llms],
]) {
  const hits = txt
    .split('\n')
    .filter(
      (l) =>
        /nested/.test(l) && /--radius/.test(l) && /changes none|does not move|never change/.test(l)
    )
  check(
    `AC-05 ${name}: every nested --radius "no change" line also carries the preset qualification`,
    hits.every((l) => /deprecated JS preset|styles\.css/.test(l)),
    hits.map((l) => l.slice(0, 80)).join(' | ')
  )
}

// AC-06 README preset paragraph
const sec = readme.slice(readme.indexOf('### 2. Tailwind'), readme.indexOf('### 3.'))
check('AC-06 README §2 marks the JS preset deprecated', /JS preset is \*\*deprecated\*\*/.test(sec))
check('AC-06 README §2 recommends styles.css', /use `styles\.css`/.test(sec))
check(
  'AC-06 README §2 says the preset defines no variable values (--radius, colors)',
  /does not define (any of them|the variables)/.test(sec) &&
    /declare `--radius`, the colors/.test(sec)
)
check(
  'AC-06 README §2 states the nested difference and links DESIGN.md Radius',
  /on the preset alone, overriding `--radius` on a nested element changes/.test(sec) &&
    /\(\.\/DESIGN\.md#spacing-radius-elevation\)/.test(sec)
)
check(
  'AC-06 README §2 no longer offers the TS import as an alternative',
  !/import arkitePreset/.test(sec)
)
// The anchor must exist: GitHub slug of "## Spacing, radius, elevation"
check(
  'AC-06 README link anchor resolves to a DESIGN.md heading',
  /^## Spacing, radius, elevation$/m.test(design)
)

// AC-06 ThemeSystem.mdx `.dark` item
const darkItem = mdx.slice(
  mdx.indexOf('- Its `.dark` block sets `--radius` too.'),
  mdx.indexOf('rather than your `:root` override')
)
check(
  'AC-06 ThemeSystem `.dark` item is qualified "Loaded through styles.css"',
  /Loaded through `styles\.css`, that does not move `rounded-lg`/.test(
    darkItem.replace(/\s+/g, ' ')
  )
)
// deviation 1: the second place in the same file
const tokenPara = mdx.slice(
  mdx.indexOf('`rounded-lg` is `--radius`; `rounded-md`'),
  mdx.indexOf('Each status color')
)
check(
  '(deviation) ThemeSystem radius paragraph also qualified',
  /That is with `styles\.css`; on the deprecated\s+JS preset alone/.test(tokenPara)
)
const mdxHits = mdx
  .split(/\n\n/)
  .filter((p) => /nested/.test(p) && /changes none|does not move/.test(p))
check(
  'ThemeSystem: no unqualified nested-override claim remains',
  mdxHits.every((p) => /styles\.css/.test(p)),
  String(mdxHits.length)
)

// llms: tree clean after regeneration
const st = execFileSync('git', [
  '-C',
  REPO,
  'status',
  '--porcelain',
  '--',
  'llms.txt',
  'llms-full.txt',
]).toString()
check(
  'AC-05 after `pnpm generate:llms`, llms.txt and llms-full.txt unchanged',
  st.trim() === '',
  st
)
done()
