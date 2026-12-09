import { useEffect, useState } from 'react'

/**
 * `false` on the server and on the first client render (including the
 * hydration pass), `true` once the component has mounted.
 *
 * Portal components gate kept-mounted content on it: `createPortal(…,
 * document.body)` cannot run on the server, and rendering the portal only
 * after mount keeps the hydration pass identical to the server output.
 * Internal — not exported from the package entrypoint.
 */
export function useHasMounted(): boolean {
  const [hasMounted, setHasMounted] = useState(false)
  useEffect(() => {
    setHasMounted(true)
  }, [])
  return hasMounted
}
