// The look of an action styled as a text link (interaction-signals Design 3.4).
// Internal: not exported from `src/index.ts`.
//
// A text link is underlined at rest and the underline thickens to 2px under
// the pointer. The color is `link` — the primary, or where the primary is
// under 4.5:1 as text, the theme's `--link` (contrast-focus #16); the underline
// is what tells it from the text around it, which color alone cannot do where
// the primary is close to the text color (the default theme).
//
// Used by the `link` variant of Button and CopyButton and by the "Today"
// shortcuts of DatePicker and DateRangePicker.
//
// Class names are written out in full on purpose: Tailwind finds them by
// scanning this file (and the bundled copy in `dist`), not by evaluating it.

/** `link`-colored text, underlined; the underline is 2px while hovered. */
export const linkText = 'text-link underline underline-offset-4 hover:decoration-2'
