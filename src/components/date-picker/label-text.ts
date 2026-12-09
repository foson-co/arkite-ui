// Visible label text of a form control (a11y-remaining Design 3.6). Internal:
// not exported from `index.ts`.
//
// `DatePicker` names its popup "<field name> <month>". The field name cannot
// come from `aria-labelledby` pointing at the input (accname reads a text
// box's value, not its label), and a consumer's `<label>` has no id to point
// at. So the picker reads the label text itself and puts it in its own hidden
// span. Parts marked `aria-hidden="true"` (the required asterisk) are not part
// of the name and are left out.

/**
 * Text of the `<label>` elements associated with `input`, in document order,
 * without `aria-hidden="true"` descendants. Whitespace is collapsed and
 * trimmed; labels are joined with a space. Empty string when there is no
 * label (or `input.labels` is unavailable, e.g. the input is not in a
 * document).
 */
export function labelText(input: HTMLInputElement | null | undefined): string {
  const labels = input?.labels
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
