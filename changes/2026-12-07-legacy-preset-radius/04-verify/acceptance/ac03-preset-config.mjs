// AC-03: the preset object at HEAD vs base 1b6b106 — every theme.extend key
// other than borderRadius deep-equal, darkMode and content unchanged.
// (Plan B changes no preset code, so borderRadius and plugins are checked too.)
//   node ac03-preset-config.mjs <repo>
import { isDeepStrictEqual } from 'node:util'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { REPO, BASE, extractBase, check, done } from './lib.mjs'

const head = (await import(pathToFileURL(join(REPO, 'src/tailwind-preset.ts')).href)).default
const base = (await import(pathToFileURL(join(extractBase(BASE), 'src/tailwind-preset.ts')).href))
  .default

const KEYS = [
  'colors',
  'fontFamily',
  'fontSize',
  'boxShadow',
  'transitionTimingFunction',
  'transitionDuration',
]
check(
  'AC-03 theme.extend key set unchanged',
  isDeepStrictEqual(Object.keys(head.theme.extend).sort(), Object.keys(base.theme.extend).sort()),
  Object.keys(head.theme.extend).join(',')
)
for (const k of KEYS) {
  check(
    `AC-03 theme.extend.${k} deep-equal to ${BASE}`,
    head.theme.extend[k] !== undefined &&
      isDeepStrictEqual(head.theme.extend[k], base.theme.extend[k])
  )
}
check('AC-03 darkMode unchanged', head.darkMode === base.darkMode, String(head.darkMode))
check('AC-03 content unchanged', isDeepStrictEqual(head.content, base.content))
check(
  '(plan B) borderRadius unchanged',
  isDeepStrictEqual(head.theme.extend.borderRadius, base.theme.extend.borderRadius),
  JSON.stringify(head.theme.extend.borderRadius)
)
check('(plan B) plugins unchanged', isDeepStrictEqual(head.plugins, base.plugins))
check('(plan B) whole preset object deep-equal to base', isDeepStrictEqual(head, base))
done()
