---
'@arkite-ui/core': minor
---

Fixes: the `DateRangePicker` calendar popup is named after its field, and dialogs render on the server without errors. No exports, props, types or locale keys change.

- **`DateRangePicker` `variant="calendar"`**: the popup (`role="dialog"`) is named "<field name> Select date range" (for example "統計期間 Select date range" / "統計期間 選擇日期範圍"), the field name coming from your `aria-labelledby`, else your `aria-label`, else the trigger's `<label>` (a `FormField` label included). With no field name it is "Select date range", as before. **Tests that find a calendar popup that has a field name with `getByRole('dialog', { name: 'Select date range' })` must use the new name or a pattern such as `/Select date range$/`.** Popups without a field name are unchanged.
- **`Modal`, `ConfirmDialog`, `DeleteConfirmDialog`, `AnimatedModal` and `AnimatedDrawer` no longer throw `ReferenceError: document is not defined` during server rendering** — open or closed, with or without `keepMounted`. Nothing is rendered for a dialog on the server; it appears in the commit after hydration (initial focus, focus trap and scroll lock as before), with no hydration warning. Client-only rendering keeps its timing: a dialog that starts open is in the DOM on the first commit. Workarounds such as `dynamic(() => import(…), { ssr: false })` or rendering a dialog only after a `useEffect` can be removed.
