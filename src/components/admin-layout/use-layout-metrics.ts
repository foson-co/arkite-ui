// Measures `AdminLayout`'s main area and writes the layout variables
// (layout-sticky-sidebar Design 3.3, 3.4). Internal: `admin-layout/index.ts`
// does not export this file.
//
// - on `<main>`: `--arkite-main-padding-{top,right,bottom,left}`
// - on the root: `--arkite-layout-inset-{left,right,bottom}`
//
// Values go straight to `element.style`, never through React state, so
// scrolling, resizing and the sidebar's width transition render nothing
// (Design I-3). Without `ResizeObserver` (jsdom, very old browsers) and during
// SSR nothing is written at all, not even a `0px` placeholder: consumers read
// the variables with a `var(--x, 0px)` fallback (Design I-2).

import { useEffect, useLayoutEffect, type RefObject } from 'react'

/** `useLayoutEffect` in the browser (measure before first paint), `useEffect` on the server (no warning). */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const PADDING_SIDES = ['top', 'right', 'bottom', 'left'] as const
const PADDING_PROPERTIES = {
  top: 'paddingTop',
  right: 'paddingRight',
  bottom: 'paddingBottom',
  left: 'paddingLeft',
} as const

/** Writes only on change, so an unchanged measurement touches no style. */
export function writeLayoutVariable(element: HTMLElement, name: string, px: number) {
  const value = `${px}px`
  if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value)
}

export function useLayoutMetrics(
  rootRef: RefObject<HTMLElement | null>,
  mainRef: RefObject<HTMLElement | null>,
  bottomNavRef: RefObject<HTMLElement | null>,
  /** Re-subscribes when the bottom nav mounts or unmounts. */
  hasBottomNav: boolean
) {
  useIsomorphicLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    const root = rootRef.current
    const main = mainRef.current
    if (!root || !main) return
    const bottomNav = bottomNavRef.current

    const measure = () => {
      const computed = getComputedStyle(main)
      for (const side of PADDING_SIDES) {
        // Unrounded: a 0.5px padding stays 0.5px (Design 3.3).
        const px = parseFloat(computed[PADDING_PROPERTIES[side]]) || 0
        writeLayoutVariable(main, `--arkite-main-padding-${side}`, px)
      }
      // Main's visible area (Design 3.4, revision 4): `clientLeft` covers the
      // left border (and an RTL scrollbar), `clientWidth` leaves out a
      // space-taking vertical scrollbar. `rect.right` would count that
      // scrollbar and push the centre of what sits on these insets
      // (`BulkActionBar`) off by half its width.
      const visibleLeft = main.getBoundingClientRect().left + main.clientLeft
      writeLayoutVariable(root, '--arkite-layout-inset-left', visibleLeft)
      writeLayoutVariable(
        root,
        '--arkite-layout-inset-right',
        document.documentElement.clientWidth - (visibleLeft + main.clientWidth)
      )
      // `display: none` (above `md`) measures 0.
      writeLayoutVariable(
        root,
        '--arkite-layout-inset-bottom',
        bottomNav ? bottomNav.getBoundingClientRect().height : 0
      )
    }

    measure()
    // A padding change resizes main's content box, so watching main also
    // catches `classNames.main` breakpoints; the sidebar's width transition
    // resizes main too. The default (content) box also catches a vertical
    // scrollbar appearing or going, which leaves the border box alone.
    const observer = new ResizeObserver(measure)
    observer.observe(main)
    if (bottomNav) observer.observe(bottomNav)
    // The viewport can change while main's size happens not to (an inset
    // moves without main resizing).
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [rootRef, mainRef, bottomNavRef, hasBottomNav])
}
