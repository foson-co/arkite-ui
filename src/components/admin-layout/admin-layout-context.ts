// The state `AdminLayout` shares with everything it renders: the `<main>`
// scroll container, the sidebar's collapsed state, and the registry a sticky
// `PageHeader` reports its height to. Internal: `admin-layout/index.ts` does
// not export this file; the public view of it is `useAdminLayout()`, which
// leaves `registerStickyHeader` out (layout-sticky-sidebar Design 3.1).
//
// A file of its own that imports only `react`, so `PageHeader` can read the
// context without pulling `AdminLayout` (and the sidebar, navbar and toast it
// renders) into its chunk (Design I-8).

import { createContext, type RefObject } from 'react'

/** What a sticky `PageHeader` holds after registering with its layout. */
export interface StickyHeaderRegistration {
  /** Reports the header's border-box height in px. Only the active (first registered) header's height is written to `--arkite-sticky-top`. */
  setHeight(px: number): void
  /** Leaves the registry; call on unmount. */
  unregister(): void
}

export interface AdminLayoutContextValue {
  /** The `<main>` element — the layout's only scroll container. */
  mainRef: RefObject<HTMLElement | null>
  sidebarCollapsed: boolean
  /** Requests a collapsed state; the same path as the sidebar's own buttons. */
  setSidebarCollapsed(collapsed: boolean): void
  /** Registers a sticky page header. Registration and height reports never cause a React render. */
  registerStickyHeader(): StickyHeaderRegistration
}

/** `null` outside an `AdminLayout`. */
export const AdminLayoutStateContext = createContext<AdminLayoutContextValue | null>(null)
