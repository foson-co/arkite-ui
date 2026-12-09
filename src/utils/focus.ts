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
 * As `focusRingWithin`, set off only by a Card's primary action
 * (`.arkite-card-link`, rendered by `CardLink`): the Card draws the frame,
 * outset, around the whole surface a pointer can click, and the link inside
 * draws none. A Card's other buttons and links draw their own frames, so one
 * focused element still shows one frame (0.27-structure D4).
 */
export const focusRingCardLink =
  'outline-ring has-[.arkite-card-link:focus-visible]:outline-ring has-[.arkite-card-link:focus-visible]:outline-2 has-[.arkite-card-link:focus-visible]:outline-offset-2'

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

/**
 * The visible control follows a hidden native input (`peer sr-only`, out of
 * the tab order) that only script can focus — a form library calling
 * `ref.focus()` on a validation error, or the browser's own `required`
 * check. While that input has focus, the visible control draws the outset
 * frame, so focus is never on something you cannot see. FileUpload, beside
 * `focusRing` for the control's own keyboard focus.
 *
 * `:focus`, not `:focus-visible`: the input is never focused by a pointer
 * (clicking the control calls `input.click()`, which does not move focus),
 * and focus moved by script after a mouse action does not reliably match
 * `:focus-visible`.
 */
export const focusRingPeerFocus =
  'outline-ring peer-focus:outline-ring peer-focus:outline-2 peer-focus:outline-offset-2'

// --- contrast-focus (0.25.0): a third geometry, two named exception colors,
// and frames driven by a highlight state rather than by DOM focus. ---
//
//   inset   `outline-offset: -2px`  the frame sits inside the element's edge —
//                                   full-width rows in a container that clips
//                                   (a table's scroll wrapper, a popup with no
//                                   padding), where an outset or tight frame
//                                   would lose its left and right sides. The
//                                   frame lies on the element's own fill, so
//                                   that fill is what its contrast is held to.

/** The element draws its own frame inside its edge. DataTable rows, TenantSwitcher options, CollapsibleSection. */
export const focusRingInset =
  'outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2'

/**
 * As `focusRingTight`, in white: a button on the dark scrim over an arbitrary
 * image (ImageUpload), where no theme color can promise 3:1. The scrim is at
 * least 50% black, so white clears 3:1 even over a white image. One of the
 * two places a focus frame is not `ring`.
 */
export const focusRingOnImage =
  'outline-white focus-visible:outline-white focus-visible:outline-2 focus-visible:outline-offset-0'

/**
 * As `focusRing`, in `accent-foreground`: a button inside a selected row
 * filled with `accent` (Tree), where `ring` falls under 3:1 on every preset.
 * Applied instead of `focusRing` while the row is selected. The other place a
 * focus frame is not `ring`.
 */
export const focusRingOnAccent =
  'outline-accent-foreground focus-visible:outline-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2'

/**
 * The tight frame, always on: the active option of a list whose DOM focus
 * stays in an input (`aria-activedescendant`). Apply it while the option is
 * active — keyboard or pointer, it is the item Enter runs. Combobox.
 */
export const activeItemRing = 'outline-ring outline-2 outline-offset-0'

/**
 * The tight frame on the item Radix highlights (`data-highlighted`), whether
 * the arrow keys or the pointer put it there: Radix moves DOM focus on pointer
 * move as well, and browsers disagree on whether that focus is
 * `:focus-visible`, so focus cannot tell the two apart (contrast-focus S0
 * spike). DropdownMenu items.
 */
export const menuItemRing =
  'outline-ring data-[highlighted]:outline-ring data-[highlighted]:outline-2 data-[highlighted]:outline-offset-0'

/** As `menuItemRing`, on the item cmdk marks selected (`data-selected="true"`). CommandPalette. */
export const selectedItemRing =
  'outline-ring data-[selected=true]:outline-ring data-[selected=true]:outline-2 data-[selected=true]:outline-offset-0'
