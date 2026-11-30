import { readdirSync, existsSync } from 'node:fs'
import path from 'node:path'
import { defineConfig, type Options } from 'tsup'

const shared: Partial<Options> = {
  sourcemap: true,
  external: [
    'react',
    'react-dom',
    'zustand',
    'lucide-react',
    'framer-motion',
    '@radix-ui/react-dropdown-menu',
    '@radix-ui/react-popover',
    '@radix-ui/react-tooltip',
    '@tanstack/react-virtual',
    'cmdk',
  ],
}

// The two public component entry points. Declarations are generated for these
// only, so the published .d.ts/.d.cts set stays exactly index + motion.
const publicEntries = {
  index: 'src/index.ts',
  motion: 'src/motion.ts',
}

// ESM entries as an object with keys in sorted order, not a glob. tsup expands
// an entry glob in a different order on every run, esbuild orders the imports
// inside shared chunks by entry order, and chunk names are content hashes — so
// a glob made every build produce different bytes and file names. Keys are
// output paths mirroring src/: src/components/button/index.ts becomes
// dist/components/button/index.js.
const esmEntries: Record<string, string> = {
  index: 'src/index.ts',
  motion: 'src/motion.ts',
  'theme/index': 'src/theme/index.ts',
  'locale/index': 'src/locale/index.ts',
  'utils/cn': 'src/utils/cn.ts',
}
for (const name of readdirSync('src/components').sort()) {
  const file = `src/components/${name}/index.ts`
  if (existsSync(file)) esmEntries[`components/${name}/index`] = file
}

// CommonJS has no code splitting, so a module bundled into both index.cjs and
// motion.cjs exists twice at run time. For a module with module-level state
// that is a bug, not just weight: through 0.23.1 each entry had its own toast
// store and its own LocaleContext, so `toast()` from `.` never showed in
// `AnimatedToastContainer` from `./motion`, and `LocaleProvider` did not reach
// motion components.
//
// Each such module is therefore built once, as its own file under dist/shared/,
// and the two public entries `require` that file instead of bundling the
// source (`sharedStateCjs` below). One file per module, not one merged file:
// src/index.ts has `export * from './locale'`, and a merged file would
// re-export the toast store's names through it as new public exports.
//
// Add a module here when it holds module-level state AND is reachable from
// both src/index.ts and src/motion.ts. dist/shared/ is internal — not in
// `exports`.
const cjsSharedState: Record<string, string> = {
  'shared/locale': 'src/locale/index.ts',
  'shared/toast-store': 'src/components/toast/toast-store.ts',
}

const LOCALE_DIR = path.resolve('src/locale')
const TOAST_STORE = path.resolve('src/components/toast/toast-store')

// Where a resolved source path lives in dist/shared/, if it is shared state.
// Everything under src/locale/ maps to the one locale file, so a deep import
// (`../../locale/LocaleProvider`) cannot bundle a second context; whatever it
// imports must then be exported by src/locale/index.ts, which the
// `cjs-shared-state` gate scenario checks.
function sharedStateFile(resolved: string): string | undefined {
  if (resolved === LOCALE_DIR || resolved.startsWith(LOCALE_DIR + path.sep))
    return './shared/locale.cjs'
  if (resolved === TOAST_STORE || resolved === `${TOAST_STORE}.ts`)
    return './shared/toast-store.cjs'
  return undefined
}

// For index.cjs and motion.cjs only. The specifier is emitted verbatim, so it
// is relative to dist/, where both entries are written. Must NOT be applied to
// the build of the shared files themselves — they would require themselves.
const sharedStateCjs: NonNullable<Options['esbuildPlugins']>[number] = {
  name: 'arkite-shared-state-cjs',
  setup(build) {
    build.onResolve({ filter: /^\.\.?\// }, (args) => {
      const file = sharedStateFile(path.resolve(args.resolveDir, args.path))
      return file ? { path: file, external: true } : null
    })
  },
}

// No `clean` here: tsup runs array configs in parallel (Promise.all), so one
// config's clean can race the other's already-written output and wipe it.
// The build script runs `pnpm run clean` before tsup instead.
export default defineConfig([
  // Component entries, ESM — RSC client modules, so they carry the banner.
  //
  // One entry per component directory, with code splitting. `sideEffects` in
  // package.json lets a consumer's bundler drop whole unused *modules*, never
  // statements inside one: while every component lived in a single index.js,
  // `import { Button }` shipped the entire library plus Radix, floating-ui and
  // zustand (GitHub #4). With one module per component the same declaration
  // starts working, and a lazy route's Radix lands in that route's chunk.
  //
  // dist/index.js and dist/motion.js must come out as re-exports ONLY. That
  // holds as long as every module they re-export from is an entry here:
  // anything that is not gets inlined into index.js and evaluated — with its
  // imports — by every consumer. every `src/components/*/index.ts` is picked up
  // by `esmEntries`; a new re-export source outside it must be added there.
  //
  // Everything this emits besides index.js and motion.js (dist/components/**,
  // dist/theme/, dist/locale/, dist/utils/, dist/chunk-*.js) is internal: not
  // in `exports`. Chunk names are content hashes: the same source always
  // builds to the same names, and they change whenever the content does — so
  // with any release.
  {
    ...shared,
    format: ['esm'],
    splitting: true,
    entry: esmEntries,
    dts: { entry: publicEntries },
    banner: { js: '"use client";' },
  },
  // Component entries, CJS — one file per public entry, not per component:
  // esbuild cannot split CJS, and per-component CJS entries would each carry
  // their own copy of every context and of the deprecation ledger. The two
  // entries bundle everything except the shared-state modules above.
  //
  // Declarations for both entries come from this one config on purpose:
  // generating them separately drops the shared `Drawer-<hash>.d.cts` chunk
  // and changes motion.d.cts.
  {
    ...shared,
    format: ['cjs'],
    entry: publicEntries,
    dts: true,
    banner: { js: '"use client";' },
    esbuildPlugins: [sharedStateCjs],
  },
  // Shared-state modules, CJS — see `cjsSharedState`. Client modules like the
  // entries that require them, so they carry the banner. No plugin, no dts.
  {
    ...shared,
    format: ['cjs'],
    entry: cjsSharedState,
    banner: { js: '"use client";' },
  },
  // Pure-data entries — server-safe by design. A "use client" banner here
  // would turn token values into client references and break Server
  // Component imports (`import { colors } from '@arkite-ui/core/tokens'`).
  {
    ...shared,
    format: ['esm', 'cjs'],
    dts: true,
    entry: {
      'tailwind-preset': 'src/tailwind-preset.ts',
      tokens: 'src/tokens/index.ts',
      // Theme generation without the component library: the `theme apply`
      // CLI and any build script need createTheme/themeToCSS in plain Node,
      // where importing the React entry would need react resolvable.
      theme: 'src/theme/index.ts',
    },
  },
])
