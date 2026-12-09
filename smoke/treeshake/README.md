# Tree-shaking gate fixtures

Consumer-shaped entry files for `scripts/verify-tree-shaking.mjs`
(`pnpm verify:treeshake`). They are not an app and are never run in a browser:
the gate copies them into a throwaway directory outside the repo, installs the
packed `@arkite-ui/core` tarball next to them as a real
`node_modules/@arkite-ui/core`, bundles them with Vite, and asserts on Rollup's
chunk and module graph. The one exception is `src/cjs-shared-state.cjs`, which
is not bundled: the gate runs it in plain Node against the same tarball.

| File                                             | Scenario           | Asserts                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/button-only.jsx`                            | `button-only`      | No optional/heavy peer in the entry's static closure; closure ≤ 15,000 B                                                                                                                                                                                                                                                                                                                   |
| `src/lazy-route.jsx`, `src/lazy-route.route.jsx` | `lazy-route`       | Same for an entry with a `React.lazy` route (≤ 16,000 B); the route's Radix is in its chunk                                                                                                                                                                                                                                                                                                |
| `src/full.js`                                    | `full`             | `export *` of the whole library ≤ 87,000 B                                                                                                                                                                                                                                                                                                                                                 |
| `src/motion.js`                                  | `motion`           | `export *` of `@arkite-ui/core/motion` ≤ 16,600 B                                                                                                                                                                                                                                                                                                                                          |
| `src/cjs-shared-state.cjs`                       | `cjs-shared-state` | CommonJS: `toast()` from `require('@arkite-ui/core')` shows in `AnimatedToastContainer` from `require('@arkite-ui/core/motion')` and `LocaleProvider` reaches it; `./motion` loads neither `index.cjs` nor a Radix/cmdk/react-virtual peer; `motion.cjs` creates no context or store of its own; `require()` and `import()` expose the same export names, and `.` matches `api-report.txt` |

Four scenarios have no file here. `isolation` writes one entry per runtime
export (from `api-report.txt`) into the throwaway app and compares which
optional peers each pulls in with `bundle-isolation.txt` at the repo root.
`export-sizes` writes the same one-entry-per-export set, bundles it with every
dependency but `clsx` and `tailwind-merge` external, and compares the gzip size
of each entry's static closure with `bundle-sizes.txt` at the repo root; an
export that moves by more than max(1,000 B, 10%) either way fails.
`tarball-shape` inspects the unpacked tarball without bundling.
`reverse-control` reruns `button-only` on a copy of the package with
`sideEffects` removed and requires the gate to fail.

`cjs-shared-state.cjs` is a probe, not a test: it renders into jsdom, prints
what it saw as JSON, and the gate decides. Each mode runs in its own process so
`require.cache` shows exactly what one `require()` loaded. jsdom comes from this
repo's `node_modules`, linked like the package's own dependencies.

Sizes are gzip level 9 bytes; React is external in every bundled scenario.

Imports here must stay exactly what a consumer would write
(`import { X } from '@arkite-ui/core'`, `require('@arkite-ui/core/motion')`).
Do not import from `src/` or `dist/`.
