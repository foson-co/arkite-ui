// "You are here" marks for navigation, and the same mark for a selected row
// (interaction-signals Design 3.3).
// Internal: not exported from `src/index.ts`.
//
// The active item of a Sidebar, of the AdminLayout rail and of a Navbar is
// told apart by a 2px bar in the `primary` color, next to the tint or text
// color it already had — so the signal does not rest on color alone, which
// matters most where `primary` is close to the text color (the default theme).
//
// The bar is a `::before`, positioned on the item and out of flow: it takes no
// room, so an active item measures exactly like an inactive one and its
// content does not shift. It is drawn as a border, not a background —
// forced-colors mode (Windows High Contrast) repaints backgrounds with the
// canvas color and would erase a background-drawn bar, while a border is kept
// in a system color.
//
// Apply these only while the item is active. Class names are written out in
// full on purpose: Tailwind finds them by scanning this file (and the bundled
// copy in `dist`), not by evaluating it.

/**
 * A bar on the item's inline-start edge (left; right under `dir="rtl"`),
 * inset 6px from its top and bottom. Sidebar items, AdminLayout rail items.
 */
export const currentMarkerStart =
  'relative before:absolute before:inset-y-1.5 before:start-0 before:border-s-2 before:border-primary'

/**
 * As `currentMarkerStart`, but as tall as the row — for rows stacked without a
 * gap, where the selected row's fill already spans the full height. The
 * selected row of a Tree.
 *
 * Its color is `accent-foreground`, not `primary`: the bar lies on the row's
 * `accent` fill, and `accent-foreground` is the color each theme pairs with
 * that fill (≥ 4.5:1 in every preset), while `primary` on a saturated
 * `accent` can all but vanish. In the default theme the two are near-identical
 * inks.
 */
export const selectedMarkerStart =
  'relative before:absolute before:inset-y-0 before:start-0 before:border-s-2 before:border-accent-foreground'

/**
 * A bar along the item's bottom edge, as wide as the item. Navbar items, which
 * stretch to the Navbar's height, so the bar lies on the Navbar's bottom edge
 * (tab style) rather than under the item's text.
 */
export const currentMarkerBottom =
  'relative before:absolute before:inset-x-0 before:bottom-0 before:border-b-2 before:border-primary'

/**
 * As `currentMarkerBottom`, 1px lower: in a bordered Navbar the item's bottom
 * is the top of the Navbar's 1px bottom border, and the bar covers that border
 * so that it meets the Navbar's outer edge.
 */
export const currentMarkerBottomOverBorder =
  'relative before:absolute before:inset-x-0 before:-bottom-px before:border-b-2 before:border-primary'
