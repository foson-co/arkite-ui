// Click filtering for clickable containers (a11y-naming-click Design 3.2).
// Internal: not exported from `src/index.ts` or any component `index.ts`.
//
// A container that acts on click (a `DataTable` row with `onRowClick`, a
// `Card` with `onClick`, a tree item, the `FileUpload` drop zone) must not
// also act when the click was meant for something interactive inside it: a
// button, a link, a checkbox and its label. React synthetic events bubble
// through the React tree, so clicks inside a portal opened from the container
// (a `Modal`, a `ConfirmDialog`, a dropdown menu) reach it as well.
//
// The container itself is skipped on the walk up: a clickable row has
// `tabindex="0"` and a `Card` has `role="button"`, so it matches the selector
// and would otherwise swallow every click.
//
// Disabled controls still count — a click on a disabled button is not a
// click on the row. There is no `data-*` opt-out; a consumer that wants a
// control to pass clicks through can call the container action itself.
//
// Keyboard handlers do not use this: they keep the stricter
// `e.target !== e.currentTarget` check (Proposal D9).

/** Elements that take their own clicks. Exported for tests and the Card dev check. */
export const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'label',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
  '[role="option"]',
  '[role="tab"]',
  '[role="combobox"]',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="slider"]',
  '[role="spinbutton"]',
].join(', ')

/**
 * Whether a click on `target` belongs to something other than `container`:
 * `true` when `target` lies outside the container's DOM subtree (it came
 * through a portal), or when `target` or an ancestor below `container`
 * matches {@link INTERACTIVE_SELECTOR}. `false` for a non-Element target.
 * Reads the DOM only.
 */
export function isInteractiveTarget(target: EventTarget | null, container: Element): boolean {
  if (!(target instanceof Element)) return false
  if (!container.contains(target)) return true
  for (let node: Element | null = target; node && node !== container; node = node.parentElement) {
    if (node.matches(INTERACTIVE_SELECTOR)) return true
  }
  return false
}
