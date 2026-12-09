// Visible label text of a form control (a11y-remaining Design 3.6; moved to
// utils by api-extensions Design 3.6.2). Internal: not exported from
// `index.ts`.
//
// `DatePicker` names its popup "<field name> <month>". The field name cannot
// come from `aria-labelledby` pointing at the input (accname reads a text
// box's value, not its label), and a consumer's `<label>` has no id to point
// at. So the picker reads the label text itself and puts it in its own hidden
// span. Parts marked `aria-hidden="true"` (the required asterisk) are not part
// of the name and are left out. `Combobox` does the same for its popup: a
// dialog labelled by the combobox trigger gets the trigger's value in
// Chromium, not its label.

/** Any element with associated `<label>`s: `<input>`, `<button>`, … */
export interface LabelableElement {
  readonly labels: NodeListOf<HTMLLabelElement> | null
}

/**
 * Text of the `<label>` elements associated with `element`, in document order,
 * without `aria-hidden="true"` descendants. Whitespace is collapsed and
 * trimmed; labels are joined with a space. Empty string when there is no
 * label (or `element.labels` is unavailable, e.g. the element is not in a
 * document).
 */
export function labelText(element: LabelableElement | null | undefined): string {
  const labels = element?.labels
  if (!labels) return ''
  const parts: string[] = []
  for (const label of Array.from(labels)) {
    const clone = label.cloneNode(true) as HTMLElement
    for (const hidden of Array.from(clone.querySelectorAll('[aria-hidden="true"]'))) {
      hidden.remove()
    }
    const text = (clone.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (text) parts.push(text)
  }
  return parts.join(' ')
}
