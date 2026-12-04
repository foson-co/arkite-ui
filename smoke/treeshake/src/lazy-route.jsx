// Tree-shaking gate fixture — scenario `lazy-route` (AC-03, AC-04).
//
// A home page that renders one light component and defers everything else to
// a `React.lazy` route. The entry and whatever it imports statically must stay
// free of Radix and floating-ui; the route's overlays — and the Radix they
// need — belong in the route's chunk.
// Bundled by scripts/verify-tree-shaking.mjs; never imported by the library.
import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '@arkite-ui/core'

const Route = lazy(() => import('./lazy-route.route.jsx'))

createRoot(document.getElementById('root')).render(
  <Suspense fallback={null}>
    <Button>Save</Button>
    <Route />
  </Suspense>
)
