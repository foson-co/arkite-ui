---
'@arkite-ui/core': minor
---

ESM build is now one module per component, so bundlers can tree-shake the library and split it by route (GitHub #4). The public API is unchanged and **no import needs to change** — keep writing `import { Button } from '@arkite-ui/core'`.

Until now the whole library was a single `dist/index.js`. `sideEffects` was already declared, but it can only drop whole unused modules, and there was only one: importing `Button` alone shipped every component plus Radix, floating-ui, cmdk and zustand. Measured with Vite, gzip, React excluded:

- an entry that imports only `Button`: 91.5 kB → **10.8 kB**
- the same entry plus a `React.lazy` route using `Popover`, `DropdownMenu`, `Tooltip`, `Modal` and `Tabs`: the entry stays at 11.5 kB and the Radix code lands in the route's own chunk (32.8 kB) instead of the entry

Route-level splitting was measured with Rollup (Vite) and webpack (Next.js). esbuild's own bundler gets the tree-shaking but, in our measurement, still kept a lazy route's Radix in the entry. In the two cases measured — an entry that imports a few components, and a lazy route — no bundler does worse than 0.23.1. An app that uses the entire library ships about 4% more after bundling (63.5 kB → 66.2 kB gzip), the cost of the module boundaries.

**Fixed — CommonJS:** `@arkite-ui/core` and `@arkite-ui/core/motion` now share one toast store and one locale context when loaded with `require` (for example Jest in its default CommonJS mode). Until now each entry bundled its own copy, so `toast()` from `@arkite-ui/core` never appeared in `AnimatedToastContainer` from `@arkite-ui/core/motion`, and `LocaleProvider` had no effect on motion components. ESM was never affected.

What stays the same: every export and its types (identical in ESM and CommonJS), the `exports` map, `sideEffects` and the declaration files. The CommonJS build is still one file per entry point rather than one per component — `dist/index.cjs` and `dist/motion.cjs` — but they are no longer self-contained: both `require` the stateful modules from internal files under `dist/shared/`, which is what the fix above consists of. `require('@arkite-ui/core/motion')` still does not load the main entry or need its optional peers.

**Downstream:**

- Components that were hand-rolled only to keep Radix out of the first load can go back to the library's own (`Popover`, `DropdownMenu`, `Tooltip`, `Combobox`): import them in the lazily loaded route that renders them and they stay out of the entry. Example: mutant-go `apps/play`'s `Select`-based language menu.
- Files under `dist/` other than the documented entry points are **not public API**. `dist/components/**`, `dist/shared/**` and `dist/chunk-*.js` are not in `exports` (deep imports fail with `ERR_PACKAGE_PATH_NOT_EXPORTED`) and chunk names change with every release.
- Don't override this package's `sideEffects` in bundler config and don't `import * as` the package: either one brings the whole library back. `DESIGN.md` has a new "Imports and load budget" section (also in `llms.txt`) with the rules and a table of which exports pull in which optional peer.

A CI gate now bundles the packed tarball on every merge request and fails if any of this regresses.
