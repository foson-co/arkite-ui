// Usage: node probe.mjs <repo>
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const repo = process.argv[2]
const require = createRequire(path.join(repo, 'package.json'))
const nodeEntry = path.join(
  repo,
  'node_modules/.pnpm/@tailwindcss+node@4.2.1/node_modules/@tailwindcss/node/dist/index.mjs'
)
const { compile } = await import(pathToFileURL(nodeEntry).href)
const preset = path.join(repo, 'dist/tailwind-preset.js')
const styles = path.join(repo, 'src/styles/index.css')
const cases = {
  'A: tailwindcss + @config preset only': `@import 'tailwindcss';\n@config '${preset}';`,
  'B: styles.css then @config preset': `@import '${styles}';\n@config '${preset}';`,
  'C: styles.css only': `@import '${styles}';`,
}
for (const [name, css] of Object.entries(cases)) {
  const c = await compile(css, { base: repo, onDependency() {} })
  const out = c.build(['rounded-lg', 'rounded-md', 'rounded-sm'])
  console.log('==', name)
  for (const m of out.matchAll(/\.rounded-(lg|md|sm)\s*\{[^}]*\}/g))
    console.log('  ', m[0].replace(/\s+/g, ' '))
  for (const m of out.matchAll(/--radius-(lg|md|sm):[^;]*;/g)) console.log('   theme:', m[0])
}
