// Focus indicators, shared by every component that draws its own
// (interaction-signals Design 3.1). Internal: not exported from `src/index.ts`.
//
// One recipe, two geometries. The indicator is an `outline` — 2px, solid,
// opaque, in the `ring` color — shown only while the element matches
// `:focus-visible`. It is an outline and not a `ring-*` box-shadow because
// forced-colors mode (Windows High Contrast) removes every box-shadow and
// keeps outlines. For the same reason nothing here, and no component using
// these, writes `outline-none`: an unfocused element has no outline to remove.
//
//   outset  `outline-offset: 2px`  the frame stands clear of the element, on
//                                  the surface around it — buttons, cards,
//                                  checkboxes, switches
//   tight   `outline-offset: 0`    the frame sits on the element's edge — text
//                                  inputs, and items packed into a container
//                                  that would clip an outset frame
//
// Each constant also sets `outline-color` at rest (the leading `outline-ring`).
// It paints nothing — `outline-style` is `none` until focus — but it means the
// color does not change when focus arrives, so `transition-colors`, which
// includes `outline-color`, has nothing to fade in: the frame is complete in
// the frame it appears. `outline-width` and `outline-offset` do change, so an
// element using these must not carry `transition-all`.
//
// Class names are written out in full on purpose: Tailwind finds them by
// scanning this file (and the bundled copy in `dist`), not by evaluating it.

/** The element draws its own frame, 2px clear of its edge. */
export const focusRing =
  'outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2'

/** The element draws its own frame on its edge. */
export const focusRingTight =
  'outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-0'

/**
 * The native input is hidden (`peer sr-only`) and the next sibling is the
 * visible control: that sibling draws the frame, outset. Checkbox, Radio.
 */
export const focusRingPeer =
  'outline-ring peer-focus-visible:outline-ring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2'

/**
 * The focused element is inside the visible control: the wrapper draws the
 * frame, outset. CheckboxCard, Switch.
 */
export const focusRingWithin =
  'outline-ring has-[:focus-visible]:outline-ring has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2'

/**
 * As `focusRingWithin`, on the wrapper's edge — a bordered box around a bare
 * text input. TagInput, the ColorPicker hex field.
 *
 * Only the text input sets it off (`has-[input:focus-visible]`, not any
 * focused descendant): a TagInput tag's remove button sits inside the box and
 * draws its own frame, and one focused element shows one frame.
 */
export const focusRingWithinTight =
  'outline-ring has-[input:focus-visible]:outline-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-0'

/**
 * Marks the focusable element whose frame a descendant draws, for
 * `focusRingInGroupTight`. A named group, so an unrelated `group` around it
 * cannot set the frame off.
 */
export const focusGroup = 'group/focus'

/**
 * The focused element (marked `focusGroup`) is taller than what it shows — a
 * Navbar link spans the Navbar's full height, top edge included, where a frame
 * on the link would leave the viewport. The descendant that holds the visible
 * content draws the frame on its own edge instead. NavbarLink.
 */
export const focusRingInGroupTight =
  'outline-ring group-focus-visible/focus:outline-ring group-focus-visible/focus:outline-2 group-focus-visible/focus:outline-offset-0'
