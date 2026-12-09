---
'@arkite-ui/core': minor
---

Accessibility fixes: every dialog is named, clickable containers ignore clicks meant for something inside them, and expand/collapse controls expose their state. No export, prop, type or locale key changes; roles, `aria-*` placement and click handling change in the ways listed below.

- **`ConfirmDialog` and `DeleteConfirmDialog` are `role="alertdialog"`** ([#21](https://github.com/foson-co/arkite-ui/issues/21)), named by `title` and described by `description`. **Tests that find a confirm dialog with `getByRole('dialog')` must use `getByRole('alertdialog')`.** Workarounds that set `aria-label` on the dialog through a ref callback can be removed.
- **`Modal`, `Drawer`, `AnimatedModal` and `AnimatedDrawer` put `aria-label`, `aria-labelledby`, `aria-describedby` and `role` on the `role="dialog"` element**, not on the inner panel. A consumer `aria-labelledby` replaces the title id, a bare `aria-label` replaces the title as the name, and a consumer `aria-describedby` is merged ahead of the description id. Every other prop (`ref`, `className`, `id`, `style`, `data-*`, handlers) still lands on the panel. Tests or styles that read these four attributes from the panel need to read them from the dialog.
- **A dialog with only a `description`** (no `title`, `showCloseButton={false}`) now renders its header, so the description is visible and `aria-describedby` points at a real element.
- **`SheetSelect`**: the bottom sheet and its listbox always have a name — the `title` (whose element now has an id), else the trigger's `aria-labelledby` or `aria-label`, else the placeholder.
- **Clickable containers ignore interactive descendants and portals** ([#22](https://github.com/foson-co/arkite-ui/issues/22)). `DataTable` `onRowClick`, `Card` `onClick`, `Tree` node selection and the `FileUpload` drop zone no longer fire when the click lands on a button, link, form control, `label`, an element with an interactive role or `tabindex` (disabled ones included), or bubbles in from a portal opened inside them (a `ConfirmDialog` launched from a row button, a dropdown menu). Enter/Space act only when the container itself has focus. **Code that relied on a click "falling through" an inner control to the container must call the container's action from that control.**
- **`Tree`**: a node's checkbox can now be toggled with the keyboard.
- **`FileUpload` `children` are presentational**: an interactive child handles its own click and Enter and does not open the file picker.
- **`DataTable` expand button** has `aria-expanded`, and `aria-controls` pointing at the expanded row while it is open. Its `aria-label` still switches between "Expand row" and "Collapse row".
- **`SidebarToggle`** has `aria-expanded` and `aria-controls`; the `Sidebar` `<aside>` gets an id (yours if you pass `id`). In `AdminLayout`, the collapsed brand button is named by the locale's "Expand menu" and has `aria-expanded`/`aria-controls`; when the collapse or expand button held focus, focus moves to the button that replaces it instead of falling to `body`.
- **`CollapsibleSection`**: the content has an id and the header button has `aria-controls` while the section is open.
- DOM and SSR snapshots that record these attributes, or the automatic ids (`useId`) in these components, need updating.
