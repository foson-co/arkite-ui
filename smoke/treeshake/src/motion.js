// Tree-shaking gate fixture — scenario `motion` (AC-07).
//
// Everything `@arkite-ui/core/motion` exports, plus the shared code it pulls
// from the main package (cn, locale, toast store). Replaces size-limit's
// `dist/motion.js` line, which only ever measured the entry file itself.
// Bundled by scripts/verify-tree-shaking.mjs; never imported by the library.
export * from '@arkite-ui/core/motion'
