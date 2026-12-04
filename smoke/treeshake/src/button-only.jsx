// Tree-shaking gate fixture — scenario `button-only` (AC-01, AC-02).
//
// The smallest thing a consumer home page does: one named import from the
// package root, rendered. Everything else in @arkite-ui/core must be droppable.
// Bundled by scripts/verify-tree-shaking.mjs; never imported by the library.
import { createRoot } from 'react-dom/client'
import { Button } from '@arkite-ui/core'

createRoot(document.getElementById('root')).render(<Button>Save</Button>)
