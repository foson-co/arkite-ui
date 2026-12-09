// The id of the `<aside>` a `Sidebar` renders, for the `aria-controls` of the
// buttons that expand and collapse it (`SidebarToggle`, `AdminLayout`'s
// collapsed brand button). Internal: `sidebar/index.ts` does not export this
// file, so nothing here is public API.
//
// A context of its own rather than a field on `useSidebar()`'s return value:
// that hook is public, and its keys are part of what consumers see
// (a11y-naming-click Design 3.4, D14).

import { createContext } from 'react'

export const SidebarIdContext = createContext<string | undefined>(undefined)
