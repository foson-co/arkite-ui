// The look of an action styled as a text link (interaction-signals Design 3.4).
// Internal: not exported from `src/index.ts`.
//
// A text link is underlined at rest and the underline thickens to 2px under
// the pointer. The color stays `primary`; the underline is what tells it from
// the text around it, which color alone cannot do where `primary` is close to
// the text color (the default theme).
//
// Used by the `link` variant of Button and CopyButton and by the "Today"
// shortcuts of DatePicker and DateRangePicker.
//
// Class names are written out in full on purpose: Tailwind finds them by
// scanning this file (and the bundled copy in `dist`), not by evaluating it.

/** `primary`-colored text, underlined; the underline is 2px while hovered. */
export const linkText = 'text-primary underline underline-offset-4 hover:decoration-2'
