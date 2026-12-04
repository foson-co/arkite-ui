// Tree-shaking gate fixture — scenario `full` (AC-06).
//
// The whole library, re-exported so nothing can be dropped. This is the
// budget that used to be size-limit's `dist/index.js` line: after the
// per-component split that file is a re-export shell, so the real total has to
// be measured by bundling.
// Bundled by scripts/verify-tree-shaking.mjs; never imported by the library.
export * from '@arkite-ui/core'
