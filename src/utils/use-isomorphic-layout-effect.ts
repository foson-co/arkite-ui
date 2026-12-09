import { useEffect, useLayoutEffect } from 'react'

/**
 * `useLayoutEffect` in the browser (runs before first paint), `useEffect` on
 * the server, where a layout effect never runs and React 18 warns about it on
 * every `renderToString`. Internal — not exported from the package entrypoint.
 */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
