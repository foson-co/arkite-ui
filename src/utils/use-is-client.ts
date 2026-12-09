import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const getSnapshot = () => true
const getServerSnapshot = () => false

/**
 * `false` on the server and in the hydration pass, `true` from the very first
 * render of a purely client-side tree (`createRoot`).
 *
 * Portal components gate `createPortal(…, document.body)` on it: the server
 * never touches `document`, the hydration pass matches the (empty) server
 * output, and React re-renders with `true` right after hydration without
 * reporting a mismatch. Unlike `useHasMounted`, a dialog rendered open on the
 * client is in the DOM in the same commit, so its focus effect still finds the
 * node. Effects that need the portalled node list it as a dependency.
 * Internal — not exported from the package entrypoint.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
