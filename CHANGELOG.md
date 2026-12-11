# Changelog

## 0.28.0
### Minor Changes

- 1ad1a2c: Add an editable single-field DateRangePicker mode and a compact FileUpload field with filename, replacement, and removal. Disabled file upload controls keep the selected files locked.

### Patch Changes

- 44adde2: Keep Escape in the IME during text composition, render toasts above dialog layers, and localize FilterSelect's labeled all option with an optional locale formatter. Update Traditional Chinese feedback copy and document overlay form, sizing and input patterns. Surface native validation messages inside dialogs. FileUpload supports a picker-only layout and a raw selection callback for app-managed validation.

## 0.27.0
### Minor Changes

- 4eb4984: Fixes: the `DateRangePicker` calendar popup is named after its field, and dialogs render on the server without errors. No exports, props, types or locale keys change.
  
  - **`DateRangePicker` `variant="calendar"`**: the popup (`role="dialog"`) is named "<field name> Select date range" (for example "統計期間 Select date range" / "統計期間 選擇日期範圍"), the field name coming from your `aria-labelledby`, else your `aria-label`, else the trigger's `<label>` (a `FormField` label included). With no field name it is "Select date range", as before. **Tests that find a calendar popup that has a field name with `getByRole('dialog', { name: 'Select date range' })` must use the new name or a pattern such as `/Select date range$/`.** Popups without a field name are unchanged.
  - **`Modal`, `ConfirmDialog`, `DeleteConfirmDialog`, `AnimatedModal` and `AnimatedDrawer` no longer throw `ReferenceError: document is not defined` during server rendering** — open or closed, with or without `keepMounted`. Nothing is rendered for a dialog on the server; it appears in the commit after hydration (initial focus, focus trap and scroll lock as before), with no hydration warning. Client-only rendering keeps its timing: a dialog that starts open is in the DOM on the first commit. Workarounds such as `dynamic(() => import(…), { ssr: false })` or rendering a dialog only after a `useEffect` can be removed.
- 4eb4984: Structural accessibility fixes: a card with controls of its own gets a primary-action link, `Tree` follows the WAI-ARIA APG Tree View keyboard model, and a tab's badge is its description. New: `CardLink` and its `CardLinkProps`, and `TabsTriggerProps.badge` / `badgeLabel`. Nothing is removed or renamed; `Card` and `TabsTrigger` behave as before unless you use the new API. `Tree` behavior changes as listed below (see `MIGRATION.md`, v0.26.x → v0.27.0).
  
  - **`CardLink`** — wrap a card's title in it (`href`, optional `renderLink`, or `onClick`) when the card navigates or holds buttons or links of its own. The link is the card's primary action and its name; a plain click on a non-interactive part of the card (primary button, no Ctrl/Meta/Shift/Alt, no text selected) is forwarded to it; the other controls stay separate tab stops; the card keeps the pointer, the hover lift and draws the focus frame while the link has keyboard focus. `renderLink` must apply the `className` it receives. One per card; nested cards are not supported; a `Card` with `onClick` does not forward. Outside a `Card` it is an ordinary link and warns in development. `Card onClick` is not deprecated — it remains the choice when the whole card is one action with no controls inside — and in development a clickable `Card` now warns once when its first click finds interactive content inside. Every `Card` root has three `has-[.arkite-card-link]:…` classes, inert without a `CardLink`; tests comparing `className` or DOM snapshots need updating.
  - **`Tree` is one tab stop** (the last focused item, else the selected one, else the first) with arrow-key navigation: Down/Up, Home/End, Right to expand or enter, Left to collapse or go to the parent. Enter selects. **With `checkable`, Space toggles the item's check** (the same `onSelectionChange` as clicking the box); without it Space still selects. Items carry `aria-level`, `aria-setsize` and `aria-posinset`.
  - **`Tree` check boxes are no longer `role="checkbox"`**: the check state is the `treeitem`'s own `aria-checked` (`true`/`false`/`mixed`), and the box is an `aria-hidden` element for the pointer. **The expand chevron is no longer a button** (also `aria-hidden`; click it as before, or use Right/Left); `locale.tree.expand`/`collapse`/`toggle` are no longer read (kept until v1.0). **Unselected items no longer have `aria-selected="false"`.** The separate `accent-foreground` focus frame on the expand button of a selected row is gone with the button. **Tests that use `getByRole('checkbox', { name })` on a tree must use `getByRole('treeitem', { name })` and its `aria-checked`; tests that find the expand button by role, assert `aria-selected="false"`, or Tab from item to item need rewriting.**
  - **`TabsTrigger` `badge` and `badgeLabel`** — a count or dot after the label, rendered inside the tab but kept out of its accessible name (the name is also the panel's): the badge's text, or `badgeLabel` when given (required for a badge without text), is the tab's description through `aria-describedby`, after any ids you pass. Move a `Badge` from the trigger's `children` to `badge` to stop its number being read as part of the tab's and the panel's name. Without a `badge` the trigger renders exactly as in 0.26, including any `aria-describedby` you pass.

### Patch Changes

- d8ba0a9: Bundle size budget: the whole-library budget enforced in CI (every export bundled at once, React and peers excluded) is raised by 10 kB to 87 kB gzip, and the README and `DESIGN.md` say so. It was 98% used at 0.26.0 (75.6 kB); the new limit follows a written rule (see `CONTRIBUTING.md`, Bundle Size Budget) instead of being raised inside a feature change. Nothing a consumer ships changes: no runtime code, export or type changes.
  
  The gate now also records each export's own size in `bundle-sizes.txt` and fails when one moves by more than max(1 kB, 10%), so a single component getting heavier is caught even while the whole-library total has headroom.

## 0.26.0
### Minor Changes

- 5e892e2: Accessibility fixes: every dialog is named, clickable containers ignore clicks meant for something inside them, and expand/collapse controls expose their state. No exports, props, types or locale keys of its own; roles, `aria-*` placement and click handling change in the ways listed below.
  
  - **`ConfirmDialog` and `DeleteConfirmDialog` are `role="alertdialog"`** ([#21](https://github.com/foson-co/arkite-ui/issues/21)), named by `title` and described by `description`. **Tests that find a confirm dialog with `getByRole('dialog')` must use `getByRole('alertdialog')`.** Workarounds that set `aria-label` on the dialog through a ref callback can be removed.
  - **`Modal`, `Drawer`, `AnimatedModal` and `AnimatedDrawer` put `aria-label`, `aria-labelledby`, `aria-describedby` and `role` on the `role="dialog"` element**, not on the inner panel. A consumer `aria-labelledby` replaces the title id, a bare `aria-label` replaces the title as the name, and a consumer `aria-describedby` is merged ahead of the description id. Every other prop (`ref`, `className`, `id`, `style`, `data-*`, handlers) still lands on the panel. Tests or styles that read these four attributes from the panel need to read them from the dialog.
  - **A dialog with only a `description`** (no `title`, `showCloseButton={false}`) now renders its header, so the description is visible and `aria-describedby` points at a real element.
  - **`SheetSelect`**: the bottom sheet and its listbox always have a name — the `title` (whose element now has an id), else the trigger's `aria-labelledby` or `aria-label`, else the placeholder.
  - **Clickable containers ignore interactive descendants and portals** ([#22](https://github.com/foson-co/arkite-ui/issues/22)). `DataTable` `onRowClick`, `Card` `onClick`, `Tree` node selection and the `FileUpload` drop zone no longer fire when the click lands on a button, link, form control, `label`, an element with an interactive role or `tabindex` (disabled ones included), or bubbles in from a portal opened inside them (a `ConfirmDialog` launched from a row button, a dropdown menu). Enter/Space act only when the container itself has focus. **Code that relied on a click "falling through" an inner control to the container must call the container's action from that control.** Workarounds that intercepted inner clicks in the capture phase, or called `stopPropagation` only to keep `onRowClick` from firing, can be removed.
  - **`Tree`**: a node's checkbox can now be toggled with the keyboard.
  - **`FileUpload` `children` are presentational**: an interactive child handles its own click and Enter and does not open the file picker.
  - **`DataTable` expand button** has `aria-expanded`, and `aria-controls` pointing at the expanded row while it is open. Its `aria-label` still switches between "Expand row" and "Collapse row".
  - **`SidebarToggle`** has `aria-expanded` and `aria-controls`; the `Sidebar` `<aside>` gets an id (yours if you pass `id`). In `AdminLayout`, the collapsed brand button is named by the locale's "Expand menu" and has `aria-expanded`/`aria-controls`; when the collapse or expand button held focus, focus moves to the button that replaces it instead of falling to `body`.
  - **`CollapsibleSection`**: the content has an id and the header button has `aria-controls` while the section is open.
  - DOM and SSR snapshots that record these attributes, or the automatic ids (`useId`) in these components, need updating.
- 5c84166: Accessibility fixes: status messages are polite, popups say what they are and what they are called, and built-in toast strings localize. No exports, props, types or locale keys of its own (the locale keys new in this release come from the api-extensions entry); roles, `aria-*` attributes and focus handling change in the ways listed below.
  
  - **`Alert` `info` (the default) and `success` are `role="status"`**; `warning`, `destructive` and the deprecated `error` stay `role="alert"`. A `role` you pass still wins. **Tests that find an informational or success `Alert` with `getByRole('alert')` must use `getByRole('status')`.** A success message that appears after the page has loaded and must be read out right away needs `role="alert"`, or a place inside a live region that is already on the page. The `Alert` dismiss button's text is not part of this entry; in this same release it reads the new `alert.dismiss` key ("Dismiss" / 「關閉」), see the api-extensions entry.
  - **`Toast` and `AnimatedToast` `default`, `success` and `info` are `role="status"`** (`toast.loading()` included); `warning`, `destructive` and `error` stay `role="alert"`. **Tests that find such a toast with `getByRole('alert')` must use `getByRole('status')`.** There is no override.
  - **`ToastContainer` and `AnimatedToastContainer` are persistent polite live regions** (`aria-live="polite"`, `aria-relevant="additions text"`, `aria-atomic="false"`), rendered whether or not a toast is showing, so a new toast is announced without stealing focus. Keep one container mounted for the life of the app rather than mounting it with the first toast.
  - **The `Toast` close button is named by the locale** (`locale.toast.close`: "Close" / "關閉"), like `AnimatedToast` already was.
  - **`CommandDialog` is `aria-modal="true"`, keeps Tab and Shift+Tab inside the dialog, and returns focus** to the element that had it before opening when it closes (skipped if that element has left the page).
  - **`TenantSwitcher` is a disclosure, not a listbox**: the trigger no longer has `aria-haspopup="listbox"` and has `aria-controls` pointing at the panel while it is open. The search box is named by its placeholder (`searchPlaceholder` or the locale's), the selected tenant (or "All tenants") has `aria-current="true"` — `renderTenant` buttons too — Escape inside the panel closes it, clears the search and returns focus to the trigger (an enclosing `Modal` stays open), and focus returns to the trigger after a tenant is chosen. A click outside still closes without moving focus. **Tests or selectors that read `aria-haspopup="listbox"` on the trigger need updating.**
  - **`DatePicker`**: the popup (`role="dialog"`) is named "<field name> <month>", the field name coming from your `aria-labelledby`, else your `aria-label`, else the input's `<label>`; with none it is the month, as before. The name is carried by a hidden `<span>` inside the popup. The calendar button has `aria-haspopup="dialog"`, `aria-expanded` and, while open, `aria-controls`.
  - **`DateRangePicker` popups are now `role="dialog"`** — **`getByRole('dialog')` may now match them** in tests that expected only one dialog on the page. With the default inputs the popup is named "<start/end label> <month>" and the two calendar buttons are named "Open calendar <label>" (for example "Open calendar Start" / "開啟日曆 開始"), with `aria-haspopup`, `aria-expanded` and `aria-controls` each for its own field; tests that found them by the name "Open calendar" alone must include the label. With `variant="calendar"` the popup is named by the locale's "Select date range" and the trigger has `aria-haspopup`, `aria-expanded` and `aria-controls`. Two hidden `<span>`s carry the field labels.
  - **`LoadingOverlay` with a `label`** (and no `children`): the status is named by that visible label ("Saving…") instead of the generic "Loading".
  - **`FilterBarGroup` with a non-string `label`** (an icon plus text, a node): the group is named by the visible label through `aria-labelledby`. A string `label` still uses `aria-label`; an `aria-label` or `aria-labelledby` you pass wins.
  - **`PopoverContent`** is a `role="dialog"` and should be named: pass `aria-labelledby` pointing at a heading inside the content, or `aria-label` when there is none. Nothing is added for you and nothing is warned; the JSDoc and the stories show both.
  - DOM and SSR snapshots that record these roles and attributes, or the automatic ids (`useId`) in these components, need updating.
- 4054faf: API extensions: controlled and row-click expansion for `DataTable`, per-step status and clickable steps in `Steps`, clickable `Timeline` items, `keepMounted` across collapsible content and dialogs, `headingLevel` where a title may or may not be a heading, and naming props for `Combobox` ([#22](https://github.com/foson-co/arkite-ui/issues/22), [#25](https://github.com/foson-co/arkite-ui/issues/25)). Nothing is removed or renamed. **Type-level breaking changes for some code**: the `Steps` ref is now `HTMLOListElement`, `StepsStatus` has two more members, and `ArkiteLocale` has new required keys — see below.
  
  - **`DataTable` controlled expansion**: `expandedRows` / `defaultExpandedRows` / `onExpandChange(expanded)`, all `Set<string | number>` keyed by `getRowKey`, like `selectedRows`. #22's `onExpandedChange` is `onExpandChange` (the name `Tree` already uses); there is no alias. `onExpandChange` receives a new `Set` each time; the one you pass is never mutated. Controlled without `onExpandChange`, the expand buttons do nothing. Keys not on the current page (or not in `data`) are kept and simply not rendered.
  - **`DataTable expandOnRowClick`**: a row click (or Enter/Space while the row itself has focus) toggles the row's expansion. Rows become focusable (`tabIndex=0`, pointer cursor, focus ring). Clicks from buttons, links, form controls or portals inside the row do not toggle, the expand button toggles once, and the selection checkbox only selects. With `onRowClick` too, both run: expansion first, then `onRowClick`. Without expandable rows it does nothing and warns in development (`DataTable.expand-on-row-click-without-expandable`).
  - **`DataTable keepMounted`**: every row on the current page renders its expanded row, hidden while collapsed, so state inside survives collapsing. **This calls `renderExpandedRow` for every row on the page**, not just the open ones; rows on other pages are not rendered. Each expand button then always has `aria-controls`.
  - **`DataTable wrapperProps`**: passed to `Table`'s scroll container, same semantics as `Table` (a `className` replaces the container's classes). For a wide table that scrolls sideways, pass `wrapperProps={{ tabIndex: 0, role: 'region', 'aria-label': '…' }}` so keyboard users can scroll it. Nothing is added for you. With `stickyHeader`, the internal `data-testid="sticky-scroll-container"` is kept unless you pass your own. With `stickyHeader="page"`, `tabIndex`, `role`, `aria-label` and `aria-labelledby` are dropped, because the wrapper does not scroll; the rest is passed on, and development warns once (`DataTable.wrapper-focus-without-scroll`).
  - **`Steps` is an ordered list**: the root is `<ol>` and each step a `<li>`. `StepsProps` extends `HTMLAttributes<HTMLOListElement>` and the ref is `HTMLOListElement`. **TypeScript code that passes a `useRef<HTMLDivElement>` or types a root event as `MouseEvent<HTMLDivElement>` must switch to `HTMLOListElement`.** `className` and the orientation classes are unchanged. The browser's list markers are already reset by Tailwind's preflight.
  - **`StepItem.status`** sets one step's state; left out, it still follows `currentStep`. **`StepsStatus` adds `warning` and `destructive`** (`'complete' | 'current' | 'upcoming' | 'warning' | 'destructive'`), so an exhaustive `switch` over it needs two more cases. #25's `pending` is `upcoming` and its `error` is `destructive`. A `warning` dot shows a warning triangle and a `destructive` one an ✕ (`step.icon` wins); the connector after a step takes that step's color. Completed, warning and destructive steps get a screen-reader status text after the label from the new locale namespace `steps` (`complete`, `warning`, `destructive`: "Completed" / "Warning" / "Error", 「已完成」／「警告」／「錯誤」), and the current step has `aria-current="step"`. More than one `current` step warns in development (`Steps.multiple-current`).
  - **Clickable steps**: `StepItem.href`, `onClick` and `hint`, and `StepsProps.renderLink` (the `Breadcrumb` signature, `active` meaning "this step is current"). Only the label (with its status text) becomes the link or button; the description and hint become its accessible description. `aria-current="step"` moves onto the link or button. `renderLink` does not receive `onClick` — handle the click in the element it returns.
  - **Clickable `Timeline` items**: `TimelineItem.href` and `onClick`, and `TimelineProps.renderLink`. Only the `title` becomes the link or button; `date` and `description` become its accessible description. Items without them are unchanged.
  - **`keepMounted`** on `CollapsibleSection`, `Modal`, `Drawer`, `AnimatedModal`, `AnimatedDrawer`, `TabsContent` and `DataTable`: the content mounts on the first client render and stays mounted, hidden with the `hidden` attribute while closed, so form state survives and fields register up front. Dialogs do not render during SSR or the hydration pass; they mount right after. Escape, scroll lock and the focus trap still follow `open`, and a dialog's ref points at its panel while closed. Without `keepMounted` nothing changes. `hidden` relies on Tailwind's preflight `[hidden] { display: none !important }`.
  - **`TabsContent forceMount` is deprecated in favor of `keepMounted`** (same behavior; development warning; removed in v1.0). With both, `keepMounted` wins. The `forceMount` of Radix passthrough parts is unrelated and unchanged.
  - **`headingLevel?: 2 | 3 | 4 | 5 | 6`** on `CollapsibleSection` (wraps the toggle in a heading; none by default), `EmptyState` and its presets including `ErrorState` (default `3`, as before) and `Alert` (the title is a `<p>` by default, as before). The look does not change.
  - **`CollapsibleSection`'s toggle is named by `title` alone**; `description` is still shown inside the button but is its accessible description (`aria-describedby`). The button no longer contains `<div>`/`<p>`. **Tests that find the toggle by a name including the description must use the title.**
  - **`ConfirmDialog` and `DeleteConfirmDialog` titles are `<h2>`** (were `<h3>`), like every other dialog title; id and classes unchanged.
  - **New locale keys**: `steps` (above), `alert.dismiss` ("Dismiss" / 「關閉」) and `emptyState.unexpectedError` ("An unexpected error occurred." / 「發生未預期的錯誤。」). The `Alert` dismiss button now reads `alert.dismiss` and no longer follows a `toast.close` override. `ErrorBoundary`'s default fallback uses `emptyState.unexpectedError` when the error has no message. **A full `ArkiteLocale` object you write yourself must add `steps`, `alert` and `emptyState.unexpectedError`**; `PartialArkiteLocale` overrides need nothing.
  - **`Combobox` naming props**: `id`, `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-invalid`, all on the trigger. The trigger is named "label + current value" (a `<label for>` matching `id` works), `aria-describedby` is merged ahead of the error message id, and an `aria-invalid` you pass wins over `error`. `Combobox` now works inside `FormControl` (name, `aria-invalid`, `FormMessage`). The popup is named by the field label (else the placeholder) and the search box by its placeholder. Without these props the trigger's name is unchanged.
  - **`Combobox multiple`: `aria-selected` now means "selected"** on every option, instead of following the highlighted option. Single selection is unchanged.
  - **`DateRangePicker variant="calendar"` and `TenantSwitcher` put `id`, `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-invalid` on the trigger** instead of the root `div`, named like `Combobox`: **an `aria-label` now yields "label + displayed text"** (the range, or the current tenant). `className`, `style`, `data-*`, event handlers and `ref` stay on the root. **CSS or tests that select the root by `#id` must target the trigger.** The calendar variant now works inside `FormControl`. The `DateRangePicker` input variant is unchanged.
  - **`WideTable` stories** pass `wrapperProps` so their scroll regions are focusable and named.
  - DOM and SSR snapshots of `Steps`, `CollapsibleSection`, `ConfirmDialog`, `Combobox`, `DateRangePicker` (calendar) and `TenantSwitcher`, or of the automatic ids (`useId`) in them, need updating.
- 74187d9: `AdminLayout` layout contract: a sticky `PageHeader`, layout CSS variables, a `sidebarHeader` slot, nav item descriptions with a built-in hint, and a controlled collapsed state ([#23](https://github.com/foson-co/arkite-ui/issues/23), [#24](https://github.com/foson-co/arkite-ui/issues/24)). New props, types and one hook; nothing removed. Without the new props the only visible change is where `BulkActionBar` sits inside `AdminLayout`.
  
  - **`PageHeader sticky`** keeps the whole header — a tabs row passed as `children` included — at the top of the scroll container, with an opaque background and a bottom border. Inside `AdminLayout` it sticks to the top edge of `<main>`, reaches main's edges whatever `classNames.main` padding you use, and publishes its height so focused controls and anchors scroll into view below it. One sticky header per layout (a second one warns in development). Its parent must span the page: put a `Tabs` root around the header and the content, not around the header alone.
  - **`Table` / `DataTable` `stickyHeader="page"`** sticks the table header right below a sticky `PageHeader` while the whole page scrolls (`stickyHeader` is now `boolean | 'page'`; `true` keeps its own-scroll-box behavior). The table has no scroll box of its own in this mode, so `maxHeight`, `fillHeight` and `minWidth` are ignored with a development warning — a wide table still needs `stickyHeader` with `maxHeight`. `wrapperProps` `tabIndex`, `role`, `aria-label` and `aria-labelledby` are dropped (with a warning) because the wrapper is not a scroll region.
  - **Layout CSS variables** (read-only; read them as `var(--x, 0px)`): `AdminLayout` writes `--arkite-main-padding-top/-right/-bottom/-left` and `--arkite-sticky-top` on `<main>`, and `--arkite-layout-inset-left/-right/-bottom` on its root. They are measured, so they stay right when you change main's padding. They are not set outside `AdminLayout`, during SSR or without `ResizeObserver`. An element that should stick right below a sticky header uses `top: calc(var(--arkite-sticky-top, 0px) - var(--arkite-main-padding-top, 0px))` — sticky offsets inside a padded scroll container start below its padding. See `DESIGN.md` "Layout variables".
  - **`useAdminLayout()`** returns `{ mainRef, sidebarCollapsed, setSidebarCollapsed }` anywhere inside `AdminLayout` (page content, `navbarLeft`, `sidebarHeader`, `bottomNav`…), and `null` outside it. `mainRef` is the layout's only scroll container.
  - **Controlled collapse**: `sidebarCollapsed` / `onSidebarCollapsedChange` / `defaultSidebarCollapsed` (for example to persist the state). Controlled, the sidebar's buttons and `setSidebarCollapsed` only request a change; when you decline it, focus stays where it was.
  - **`sidebarHeader`**: a slot between the brand and the navigation, outside the navigation's scroll area, in `classic` and `rail` (`classNames.sidebarHeader` for its container). A function receives `{ collapsed, variant }`.
  - **`AdminNavItem.description`** (and `AdminNavGroup.description` for rail items) becomes the item's accessible description (`aria-describedby`, on a `renderLink` element too) and shows in a built-in hint on hover and keyboard focus. A collapsed classic sidebar (its default logout item included) and the rail now show every item's label in that hint. The hint needs no `TooltipProvider` and pulls in no optional peer. `renderLink` must return a single element for the description to attach (development warning otherwise).
  - **`BulkActionBar` inside `AdminLayout`** centres on the content area instead of the whole viewport and sits above `bottomNav`. Outside `AdminLayout` it is where it was. A `className` that sets `left`, `right` or `bottom` still wins.
  - **`AdminLayoutContext` is renamed `AdminNavVisibilityContext`** (the argument of `AdminNavGroup.visibleWhen`). The old name stays as a deprecated type alias, removed in v1.0.
  - **Workarounds you can remove**: for #23, the DOM measurement around a sticky header (`closest('main')`, observers, hard-coded `-mx-6 -mt-6` / `-top-9`, writing the height into your own variable) — use `PageHeader sticky` and the variables above; for #24, portalling a filter box into the sidebar — use `sidebarHeader`; wrapping `renderLink` results in `SimpleTooltip` — use `description`. Do not keep both `SimpleTooltip` and `description`: the item would show two hints.
  - DOM snapshots of `AdminLayout` now include the variables in the inline `style` of the root and `<main>` (client only) and one extra class on `<main>`.

## 0.25.0
### Minor Changes

- ba81237: Accessibility semantics: sidebar links are one control, error fields are announced, and `FileUpload` has no invisible tab stop. No export, prop or type changes; the DOM and tab order change in the ways listed below.
  
  - **`AdminLayout` classic sidebar with `renderLink`** ([#12](https://github.com/foson-co/arkite-ui/issues/12)). Each item is now just your link: it receives the item's full classes (layout, hover, the current-page bar, the focus frame) in `className` and the icon, label and badge as `children`, with no `SidebarItem` button inside. One tab stop per item instead of two, and no button nested in a link. **Pass `className` to your `<a>`**, or the item loses its look. A `disabled` item is not handed to `renderLink`; it renders as a disabled `SidebarItem` button.
  - **`aria-current` with `renderLink`.** `AdminLayout` (classic and rail) adds `aria-current="page"` to the element your `renderLink` returns for the active item, unless you set `aria-current` on it yourself. React Router's and Next.js's `Link` pass it on to the `<a>`. A Fragment, string or array is left as returned. You no longer need to set it in the rail; `NavbarLink` is unchanged (set it yourself).
  - **Collapsed sidebar items keep their name.** A collapsed `SidebarItem`, and a collapsed `renderLink` item, keep the label as `sr-only` text instead of removing it, so the icon-only item is still named.
  - **Error fields** ([#14](https://github.com/foson-co/arkite-ui/issues/14)). While `error` is set, `Input`, `PasswordInput`, `Textarea`, `Select`, `Checkbox`, `CheckboxCard`, `Radio`, `RadioGroup`, `Toggle`/`Switch`, `NumberInput`, `PinInput` (every cell), `TagInput`, `Combobox`, `ColorPicker`, `DatePicker`, `DateRangePicker`, `SheetSelect` and `ImageUpload` put `aria-invalid="true"` on the control the user focuses; otherwise the attribute is absent. `errorMessage` gets an id and joins that control's `aria-describedby` after any ids you pass. An `aria-invalid` you pass wins. Classes and markup are otherwise unchanged.
  - **`FormField`.** While it has an `errorMessage`, `FormControl` also marks its first child `aria-invalid` and adds the `FormMessage` id to its `aria-describedby`; `FormMessage` gets an id derived from the field. `RadioGroup`, `PinInput`, `Combobox`, `ColorPicker`, `DateRangePicker` and `ImageUpload` do not take attributes through `FormControl`; pass them `error` yourself.
  - `Checkbox`, `Radio` and `Toggle` keep the 0.24.0 DOM apart from the added `aria-*` attributes and the error message id: no `aria-labelledby`, and the drawn box, circle or track is still a `<label for>` for the input. The accessible name is unchanged, including a `FormLabel` or your own `<label htmlFor>` that labels the same input.
  - **`FileUpload`** ([#19](https://github.com/foson-co/arkite-ui/issues/19)). The hidden file input is out of the tab order (`tabindex="-1"`, `aria-hidden`); the drop zone is the one tab stop and draws the library's 2px outset focus frame (it had the browser default). When script focuses the hidden input — `ref.focus()` from a form library, the browser's `required` check — the frame is drawn on the drop zone. A `disabled` drop zone leaves the tab order and is `aria-disabled`. The hidden inputs of `FileUploadButton` and `ImageUpload` leave the tab order too. `ref` and your props still go to the hidden input.
  
  Worth knowing:
  
  - Tests that find classic sidebar items with `getByRole('button')` under `renderLink` need `getByRole('link')`. Tests that count tab stops in `FileUpload`, `FileUploadButton` or `ImageUpload` see one fewer. Snapshots that record these attributes need updating; a test asserting that a collapsed item has no label text will find the `sr-only` label.
  - The automatic ids (`useId`) inside a `RadioGroup` take different values, so DOM and SSR snapshots containing them change; which element points at which is the same.
  - If you run axe on your own forms (jest-axe, the Storybook a11y addon), a `Checkbox`, `Radio` or `Toggle` with an `errorMessage` now reports `label-title-only`. It is an axe false positive: axe reads only the first `label[for]` (the drawn box, circle or track) and misses the text label. The accessible name is the same as in 0.24.0; you can turn that rule off in that test.
  - Workarounds for the nested link and button can go — for example a mobile menu that used `SidebarItem` buttons instead of `renderLink` to avoid it.
  - Render `FormMessage` in a `FormField` that can show an error, and leave its `id` alone: `FormControl` points the control at it.
- 13db6c6: Contrast and focus: control borders at 3:1, the library focus frame on every focusable element, a frame on the highlighted menu item, and link text at 4.5:1. No export, prop or type is removed; `ThemeTokens` gains one optional key.
  
  - **Control borders** ([#11](https://github.com/foson-co/arkite-ui/issues/11)). Every preset's `input` token is now at least 3:1 against `background` and `card` (default light `35 10% 80%` → `35 10% 53%`). Everything drawn in `input` gets darker (lighter in dark mode): input, select, date-picker and combobox borders, unchecked `Checkbox`, `CheckboxCard` and `Radio`, the off `Switch` track, `outline` buttons, `ViewToggle` and `SegmentedControl` frames.
  - **No more browser focus outlines** ([#15](https://github.com/foson-co/arkite-ui/issues/15)). About fifty elements that kept the browser's own outline — `Breadcrumb` links, `Toast` buttons, `DataTable` sort, filter, column-menu buttons and clickable rows, `Tree` rows, `TenantSwitcher`, calendar month buttons, the date pickers' Today and icon buttons, `ImageUpload`, the `FileUpload` remove button, `VirtualList` and `Table` scroll areas — now draw the 2px `ring` frame; full-width rows draw it inside their edge. `ImageUpload` shows its scrim and a white frame while a button inside has keyboard focus. `createTheme()` deepens `ring` where the brand color is under 3:1 against any of eight surfaces (`#10b981` light: `160 84% 34%`).
  - **Menu highlight** ([#10](https://github.com/foson-co/arkite-ui/issues/10)). The highlighted `DropdownMenu` item, the active `Combobox` option and the selected `CommandPalette` item draw the tight `ring` frame on top of their fill, for keyboard and pointer alike.
  - **Link text** ([#16](https://github.com/foson-co/arkite-ui/issues/16)). New optional token `link` (`--link`, `text-link`, falling back to the primary) colors the primary when it is text: `link` buttons, Today shortcuts and today's date, the current `SidebarItem` / `NavbarItem`, the current step. Adjusted in violet dark, ocean light and forest light (their other mode repeats its primary); `createTheme()` adds it where a mode's primary is under 4.5:1 as text, in both modes so the generated `:root` value never stays in effect under `.dark`. Button fills are unchanged. Use `text-link` instead of `text-primary` for your own link text.
  - **`createTheme()` output changes** (`input`, `ring` where needed, `link` in both modes where either needs it; every other key as in 0.24). **Re-run `npx arkite-ui theme apply`** to update a committed `arkite-theme.css`; without it the old values stay, and a missing `--link` falls back to the primary.
  - **`violet.css`** no longer equals 0.23 in `--input` and the dark `--link` (`:root` also declares `--link`, equal to its primary). `applyTheme()` / `applyDarkTheme()` remove a leftover `--link` when the new theme has none.
- 2425b90: Hover signals: a brand color on a subtree gets its own primary hover, `createTheme()` keeps hover text at AA, secondary buttons show their hover, and `variant="gradient"` is deprecated. No export, prop or type is removed; `ThemeTokens` gains one optional key.
  
  - **Brand color inside `<body>`** ([#20](https://github.com/foson-co/arkite-ui/issues/20)). `--color-primary` set on an element inside `<body>` (an app's `#root`, a tenant section, nested sections) now gives every element inside it that brand's primary hover — 12% darker — instead of the page's (0.24.0 showed the brand _lightened_ under `#root`: white text 3.83:1, now 6.44:1). Needs style queries on custom properties (verified in Chromium and WebKit); other browsers use the `:root` hover as before. Set the brand on a wrapper, not on the button itself: the direction is taken from the parent. A `--color-primary-hover` override written on `<body>` now wins in the default light theme too.
  - **`createTheme()` hover contrast** ([#17](https://github.com/foson-co/arkite-ui/issues/17)). Where the darkened hover would drop a mode's foreground below 4.5:1 (bright brands with black text, mostly dark mode), that mode lightens instead: `#2563eb` dark 4.04 → 6.62, `#4263EB` dark 4.41 → 7.17. The theme then carries the new optional token `primary-hover-mix` (`--primary-hover-mix`) in both modes; every other input is returned exactly as before. **Re-run `npx arkite-ui theme apply`** to update a committed `arkite-theme.css`; without it the hover keeps darkening as before. `applyTheme()` / `applyDarkTheme()` remove a leftover `--primary-hover-mix` when the new theme has none. The direction resolves once on `:root` as the new CSS variable `--color-primary-hover-mix` and is inherited, like the fill, so a nested `.dark` (a dark sidebar in a light page) keeps the page's hover; a subtree that needs another direction sets `--color-primary-hover-mix` (`--primary-hover-mix` on a subtree has no effect).
  - **A whole theme on a subtree.** `applyTheme(theme, el)` / `applyDarkTheme(theme, el)` on an element inside `<body>` (an app's `#root`, a tenant section) now also write `el`'s `--color-primary`, `--color-primary-foreground` and `--color-primary-hover-mix` as literal colors in its inline style (`hsl(<primary>)`, `hsl(<primary-foreground>)`, `hsl(<primary-hover-mix>)` or black), so the primary buttons inside paint that theme's primary and hover in its own direction — whatever the page's theme, a theme file's `.dark` rules or the order of the stylesheets — with no CSS of your own. Before, they wrote the raw tokens only and the subtree kept the page's primary. Applying another theme to `el` replaces the three. Only these three change: the other tokens (`ring`, `input`, `link`, background, borders …) keep the page's values, and portals mounted on `<body>` (Modal, Popover, Toast) are outside the subtree. In plain CSS, set the same three as literal colors on the subtree (see MIGRATION.md). On `<html>` and on `<body>` itself nothing changes: they write the theme tokens only, as before.
  - **Secondary, outline and ghost buttons** ([#13](https://github.com/foson-co/arkite-ui/issues/13)) hover to the new `--color-secondary-hover` (`bg-secondary-hover`): `secondary` mixed 10% toward `foreground`, darker in light mode and lighter in dark mode. The old `bg-secondary/80` was nearly invisible. Applies to `Button` and `CopyButton`; to restore the old look pass `className="hover:bg-secondary/80"` (secondary) or `className="hover:bg-secondary"` (outline, ghost).
  - **`variant="gradient"` is deprecated** ([#9](https://github.com/foson-co/arkite-ui/issues/9)). `Button` and `CopyButton` render it exactly as `primary` — the theme's fill, hover and contrast — instead of a hard-coded violet gradient whose hover dropped white text to 3.17:1, and warn once in development. Omit `variant` or use `variant="primary"`; `'gradient'` is removed in v1.0. The `gradient-primary`, `gradient-accent` and `gradient-mesh` utilities are unchanged.

### Patch Changes

- 2310b23: Docs: the deprecated JS preset and nested `--radius` overrides ([#8](https://github.com/foson-co/arkite-ui/issues/8)). `DESIGN.md` (and `llms-full.txt`) said overriding `--radius` on a nested element never changes `rounded-lg` / `rounded-md` / `rounded-sm`. That holds with `styles.css`. With only the deprecated preset (`@config "@arkite-ui/core/tailwind"`, no `styles.css`), Tailwind writes `var(--radius)` into those utilities, so a nested override does change them. `DESIGN.md`, the README and the Theme System docs now say so; the README also marks the preset as deprecated and notes that it defines no token values.
  
  No change to the preset, `styles.css` or any other output. Setting `--radius` on `:root` gives the same corners either way.

## 0.24.0
### Minor Changes

- dba68b5: New default theme: ink-colored primary on white, warm-grey neutrals, an ochre focus ring, a 2px corner radius, and cards separated by a border instead of a shadow. The previous default stays available as the `violet` preset and as a one-line stylesheet.
  
  **Breaking (visual).** No export, prop or type is removed or renamed, and no code has to change to compile. But an app that imports `@arkite-ui/core/styles.css` and sets no theme of its own will look different after upgrading, in light and dark:
  
  - `--primary` goes from violet (`250 100% 65%`) to ink (`24 10% 13%`; warm white `40 15% 94%` in dark). Neutrals (`secondary`, `muted`, `border`, `input`, text, and the dark `background` / `card`) go from cool grey to warm grey.
  - `--ring` is now ochre (`30 70% 40%`, dark `32 75% 55%`) and **no longer equals `--primary`**. Style custom focus states with `ring-ring`, not `ring-primary`.
  - `--radius` goes from `0.5rem` to `0.125rem`.
  - `--accent` goes from teal to the same warm grey as `secondary`. Components use it as a hover fill; it is no longer a second brand color in the default theme.
  - `--chart-1` goes from violet to ochre and `--chart-3` from amber to olive, so the first data series is not mistaken for `warning`. `chart-2`, `chart-4` and `chart-5` are unchanged.
  - **`Card` has no shadow by default** (`shadow` now defaults to `'none'` instead of `'sm'`; `bordered` still defaults to `true`). This is a component default, so it applies under every preset and every custom theme. An explicit `shadow="sm" | "md" | "lg"` renders what it rendered before, and hoverable / clickable cards still lift on hover.
  
  Unchanged: the four status colors and their soft layers, the presence colors, fonts, and every `--shadow-*` value — popovers, menus, dialogs, toasts and your own `shadow-*` classes look as before.
  
  **To keep the previous look**, import the violet stylesheet after the library styles:
  
  ```css
  @import '@arkite-ui/core/styles.css';
  @import '@arkite-ui/core/themes/violet.css';
  ```
  
  That restores every theme token, the 8px radius, and `--chart-1` / `--chart-3`, in light and dark. Order matters — imported before `styles.css` it does nothing. It cannot restore the card shadow, which is not a variable: pass `shadow="sm"` on the cards that need it. `applyTheme(themePresets.violet)` also works at runtime but is partial: light tokens only (`applyDarkTheme` for dark), and it does not restore the two chart colors.
  
  **Brand themes are not affected.** `createTheme()`, `arkite.theme.json` and `npx arkite-ui theme apply` still build on the violet preset's neutrals, with `radius` defaulting to `0.5rem` and `ring` equal to `primary`; for a given input the output is identical to 0.23.1, so a committed `arkite-theme.css` does not need regenerating. What such a project does pick up is everything that is not a theme token: shadowless cards, and the new `chart-1` / `chart-3` unless it overrides them.
  
  Also in this release:
  
  - New exports: `violetTheme`, `themePresets.violet`, and the `@arkite-ui/core/themes/violet.css` path. `ThemePresetName` gains `'violet'`.
  - `rounded-md` and `rounded-sm` are floored at `min(--radius, 2px)` instead of going to zero or negative for a small `--radius`. From 6px up the result is the same as before; a custom theme with `--radius` under 6px gets a slightly larger `rounded-sm` (and `rounded-md` under 4px), 2px at most. The `@arkite-ui/core/tailwind` preset carries the same expressions.
  - Components that used a bare `rounded` (Tailwind's fixed 4px) now use `rounded-sm`, so they follow the theme: `Checkbox`, `CheckboxCard`, `Kbd`, `InlineCode`, `Skeleton`, `Stat`'s loading state, the key hints in `CommandPalette`, and the month buttons of `DatePicker` / `DateRangePicker`. At an 8px radius that is the same 4px; under the `neutral` preset (6px) these go from 4px to 2px.
  - `npx arkite-ui init` no longer writes a violet `createTheme()` call into new projects. The generated `src/lib/theme.ts` is a commented-out example. Existing projects are not touched: a `theme.ts` generated earlier that applies `createTheme({ primary: '#635bff', … })` keeps that project violet until the call is removed.
  
  Not changed here, and worth knowing: `@arkite-ui/core/tokens` (the hex tokens for non-DOM targets) still carries its own palette and does not reflect the new default; the `gradient` button variant keeps its fixed violet gradient.
  
  `MIGRATION.md` has the full before / after table and a checklist.
  
  **Downstream:**
  
  - Apps with no theme of their own get the full new look on upgrade: arkite-admin-starter, ark-rendoc-web, ark-connect, ark-crew, ark-forge, ark-finance. ark-shield too — it has an `arkite.theme.json` but does not apply it, so today it renders the library default.
  - ark-crm (committed `arkite-theme.css`) and mutant-go (`applyTheme(createTheme(...))` at startup): colors and radius stay as they are. Cards that do not pass `shadow` lose their shadow, and `chart-1` / `chart-3` change. The result is a mix — brand colors on cool grey, shadowless cards, an ochre first series — so look at it before shipping, and either add `shadow="sm"` / override the two chart variables, or accept it.
  - ark-harvest (its own `@theme`, does not import `styles.css`): token values are untouched. The component-level changes apply — shadowless cards, and `rounded-sm` where components used a bare `rounded` (still 4px at its 8px radius).
  - ark-museum: has both CSS variable overrides and runtime theme code; which tokens it overrides was not checked here, so verify in the repo.
  - Each consumer upgrades on its own schedule: `^0.23.x` does not resolve to a new minor.
- acd2de0: Interaction signals: focus, hover, the current page, links and selection each get one look across the library, and none of them rests on color alone. With the ink primary of the new default theme, "this is selected" and "this is a link" can no longer be told by color.
  
  **Breaking (visual).** No export, prop, type or token value changes, and no code has to change to compile. These are component-level changes, so they show under every preset, every `createTheme()` theme, and with `themes/violet.css` imported — that stylesheet restores colors and radius, not these:
  
  - **Focus outline.** Every focus indicator the library draws is now a 2px, solid, opaque `outline` in `--ring` (it was a 1px box-shadow at 30–40% opacity), 2px clear of buttons, checkboxes and switches, flush with inputs and items packed into a container. It survives forced-colors mode. In the five built-in presets, light and dark, it measures at least 3:1 against `background`, `card`, `muted` and `secondary`.
  - **Keyboard only.** A mouse click on a button-like control (overlay close buttons, date-picker days, the `Alert` close button) no longer leaves a frame; text inputs and native `<select>` elements are still framed on click.
  - **Error fields** are framed in `--ring`, not red; the border stays `destructive` while the field is focused (it used to turn `primary`).
  - The clear buttons of `SearchInput` and `DatePicker` get a focus frame (they had none).
  - **Current page.** The active `SidebarItem` and `AdminLayout` rail group carry a 2px `primary` bar on their inline-start edge; the active `NavbarLink` / `NavbarItem` a 2px bar along the Navbar's bottom edge. `SidebarItem` and an `<a>`-rendered `NavbarLink` output `aria-current="page"` when `active` (a value you pass wins).
  - **Navbar.** `NavbarContent` and its items stretch to the Navbar's height, so a Navbar link is clickable across the whole height (text does not move). `NavbarLink` wraps its content in a `<span>`, which draws the focus frame around the text, 4px clear of it at the sides and 2px above and below (the link's width and the text position do not change); **`renderLink` now receives that `<span>` as `children`**.
  - **Tree.** The selected row gets a 2px `accent-foreground` bar on its inline-start edge.
  - **Links.** `Button variant="link"`, `CopyButton variant="link"` and the "Today" shortcuts of `DatePicker` / `DateRangePicker` are underlined at rest; the underline is 2px on hover.
  - **`CopyButton variant="link"`** drops the button box: no height, padding or radius from its size (md was 40px tall with 16px side padding, now 20px and 0), the same as `Button variant="link"`.
  - **Today** in `DatePicker` / `DateRangePicker` is a 1px `primary` border instead of a `muted` fill, and its date text is `text-primary` and `font-medium`, as in `Calendar`; all three mark it with `aria-current="date"`.
  - The field being edited in `DateRangePicker` (and the `calendar` variant's trigger while its calendar is open) has a 2px opaque frame. The chosen `ColorPicker` swatch has a 2px `primary` outline. The `Alert` close button is fully opaque while keyboard-focused.
  - **`TagInput`** frames the whole field while its text input has focus; a keyboard-focused tag remove button frames only itself (one focused element, one frame).
  - `Button`, `CopyButton` and `TabsTrigger` use `transition` instead of `transition-all`: width, height or padding transitions added through `className` no longer animate.
  - **Primary hover, default theme in light mode only:** the ink primary lightens 12% on hover instead of darkening (in browsers with style queries on custom properties, verified in Chromium and WebKit). This applies only while the primary actually painted is exactly the default ink. Every other theme, dark mode, every brand color set at `:root` / `html` level — whether on `--primary`, through `createTheme()` or straight on `--color-primary` (`:root`, `@theme`, `@layer base`) — and browsers without those style queries keep the darkening, unchanged.
  
  Not changed: token values, `createTheme()`, `themeFileToCSS()` and `arkite-ui theme apply` output, `themes/violet.css`, and the selected look of `Tabs`, `SegmentedControl`, `ViewToggle`, `Pagination`, `Steps`, `Calendar`, checkboxes and `DataTable` rows.
  
  Worth knowing:
  
  - Set a brand color at `:root` / `html` level, on `--primary` (HSL channels) or through `createTheme()` (recommended). Setting Tailwind's `--color-primary` directly there (`:root`, `@theme`, `@layer base`) also works: the hover darkens as before. This fixes [#18](https://github.com/foson-co/arkite-ui/issues/18), where a brand set only on `--color-primary` got the lighter hover. Setting `--color-primary` on an element inside `<body>` (an app's `#root`, a section) is not supported: the hover is not recalculated for it, and in the default light theme it is lightened (on `#root`, `#2563eb` gets white text at 3.83:1); earlier versions showed the default ink's darkened hover there.
  - Override `--color-primary-hover` on `:root`; that wins in every theme. Written on `<body>`, it is replaced in the default light theme. On the default ink primary only, an override equal to the default darkening, `color-mix(in oklab, var(--color-primary) 88%, black)`, cannot be told apart from the default and stays lightened; use a different value.
  - A theme from `createTheme()` uses its brand color as the focus outline, so the outline's contrast is the brand color's own; a light brand color can fall below 3:1 (`#10b981` is 2.59:1 on white). Set a darker `--ring` if needed.
  - With `renderLink`: set `aria-current="page"` on your link for the `AdminLayout` rail and `NavbarLink`; do not for the `AdminLayout` classic sidebar, whose inner button already has it.
  - Menu items in `DropdownMenu`, `Combobox` and `CommandPalette` keep their highlight fill as the keyboard indicator, and about forty elements (Breadcrumb links, Toast buttons, DataTable sort buttons, Tree rows and others) keep the browser's own focus outline.
  - Known, tracked separately: link text below 4.5:1 in some presets ([#16](https://github.com/foson-co/arkite-ui/issues/16)); primary hover text below 4.5:1 for some `createTheme()` colors in dark mode ([#17](https://github.com/foson-co/arkite-ui/issues/17)).
  
  `MIGRATION.md` lists every change with what to check; `DESIGN.md` has the rules under "Interaction signals".
  
  **Downstream:**
  
  - Every consumer gets the new focus outline, link underlines and current-page bars on upgrade, whatever its theme.
  - Custom components that copied the old focus classes (`focus-visible:ring-1 ring-ring/40 outline-none`) are not updated; switch them to `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`. Remove any `focus-visible:ring-*` you pass to library components, or both frames show.
  - Components inside your own `overflow: hidden` containers may have the outset frame clipped: give the container 2px of padding or pass `focus-visible:outline-offset-0`.
  - Apps using `Navbar` with `renderLink` (check the AdminLayout shells and any app with its own top bar): render `children` as given — it is an element now, not the link text — and update tests that find Navbar links with `getByText`.
  - `NavbarContent` / `NavbarItem` inside your own vertical flex container (a mobile menu) now stretch to its width.
  - Snapshot tests that record class strings or `aria-current` need updating.
- dcd09f0: ESM build is now one module per component, so bundlers can tree-shake the library and split it by route (GitHub #4). The public API is unchanged and **no import needs to change** — keep writing `import { Button } from '@arkite-ui/core'`.
  
  Until now the whole library was a single `dist/index.js`. `sideEffects` was already declared, but it can only drop whole unused modules, and there was only one: importing `Button` alone shipped every component plus Radix, floating-ui, cmdk and zustand. Measured with Vite, gzip, React excluded:
  
  - an entry that imports only `Button`: 91.5 kB → **10.8 kB**
  - the same entry plus a `React.lazy` route using `Popover`, `DropdownMenu`, `Tooltip`, `Modal` and `Tabs`: the entry stays at 11.5 kB and the Radix code lands in the route's own chunk (32.8 kB) instead of the entry
  
  Route-level splitting was measured with Rollup (Vite) and webpack (Next.js). esbuild's own bundler gets the tree-shaking but, in our measurement, still kept a lazy route's Radix in the entry. In the two cases measured — an entry that imports a few components, and a lazy route — no bundler does worse than 0.23.1. An app that uses the entire library ships about 4% more after bundling (63.5 kB → 66.2 kB gzip), the cost of the module boundaries.
  
  **Fixed — CommonJS:** `@arkite-ui/core` and `@arkite-ui/core/motion` now share one toast store and one locale context when loaded with `require` (for example Jest in its default CommonJS mode). Until now each entry bundled its own copy, so `toast()` from `@arkite-ui/core` never appeared in `AnimatedToastContainer` from `@arkite-ui/core/motion`, and `LocaleProvider` had no effect on motion components. ESM was never affected.
  
  What stays the same: every export and its types (identical in ESM and CommonJS), the `exports` map, `sideEffects` and the declaration files. The CommonJS build is still one file per entry point rather than one per component — `dist/index.cjs` and `dist/motion.cjs` — but they are no longer self-contained: both `require` the stateful modules from internal files under `dist/shared/`, which is what the fix above consists of. `require('@arkite-ui/core/motion')` still does not load the main entry or need its optional peers.
  
  **Downstream:**
  
  - Components that were hand-rolled only to keep Radix out of the first load can go back to the library's own (`Popover`, `DropdownMenu`, `Tooltip`, `Combobox`): import them in the lazily loaded route that renders them and they stay out of the entry. Example: mutant-go `apps/play`'s `Select`-based language menu.
  - Files under `dist/` other than the documented entry points are **not public API**. `dist/components/**`, `dist/shared/**` and `dist/chunk-*.js` are not in `exports` (deep imports fail with `ERR_PACKAGE_PATH_NOT_EXPORTED`) and chunk names change with every release.
  - Don't override this package's `sideEffects` in bundler config and don't `import * as` the package: either one brings the whole library back. `DESIGN.md` has a new "Imports and load budget" section (also in `llms.txt`) with the rules and a table of which exports pull in which optional peer.
  
  A CI gate now bundles the packed tarball on every merge request and fails if any of this regresses.

### Patch Changes

- 23a4034: `Avatar` no longer clips its status dot. The dot sits on the avatar's bottom-right corner, and the avatar clipped everything to its own shape — on the default circle most of the dot was cut off. The image and the initials are still clipped to the shape; the dot is now drawn outside that clip. Size, props and `AvatarGroup` overlap are unchanged.
  
  If you style `Avatar`'s root through `className` and relied on it having `overflow: hidden`, add `overflow-hidden` to that `className`.
  
  The image (or the initials) is now wrapped in an inner `<span>`, so it is no longer a direct child of the root element. A selector such as `.my-avatar > img`, or a test that reads `img.parentElement` to reach the root, needs updating.
- d515d59: `CopyButton` and `CopyInput` clear their "Copied!" reset timer on unmount. Unmounting within `feedbackDuration` of a copy no longer leaves a pending state update behind (seen as an unhandled `window is not defined` error at the end of a test run).
- 3429bc9: `DataTable`'s column visibility menu and column filter menu have a background again. Both used a color the theme does not define, so the menus were transparent and the table rows showed through the options. They now use the same surface and text color as `Popover` and `DropdownMenu` (`card` / `card-foreground`).

## 0.23.1
### Patch Changes

- 32bc72d: Solid-fill hover now darkens instead of fading, so text contrast never drops below WCAG AA on hover or press (#27).
  
  `Button` (`primary`, `destructive`), `CopyButton` (`primary`, `destructive`), the selected day in `Calendar`, and the `AdminLayout` brand mark used `hover:bg-*/90`. On a white page that lightens the fill: with the default theme, primary went from 5.11:1 at rest to **4.31:1** on hover and destructive to **4.28:1**; with mutant-go's brand `#4263EB`, 4.98 → 4.14:1. Pressed buttons show the hover color, so press was affected too.
  
  Two new theme tokens replace the opacity form: `--color-primary-hover` and `--color-destructive-hover`, both `color-mix(in oklab, <color> 88%, black)`. They follow any `--primary` / `--destructive` override automatically, so branded themes get the fix with no changes (default primary on hover is now 6.74:1, destructive 6.36:1, `#4263EB` 6.58:1). Use them as `hover:bg-primary-hover` / `hover:bg-destructive-hover`; override the two variables to tune the shade. `presets.test.ts` now also guards the hover shade of every preset in light and dark mode.
  
  **Downstream:** projects that patched this locally can drop the workaround after upgrading — mutant-go studio's darkened-hover override (`changes/2026-09-26-studio-editor/03-build.md`, Slice 10); mutant-go `apps/play` gets the fix with no change.

## 0.23.0
### Minor Changes

- f749464: `Card`: `onClick` alone now grants button semantics. `interactive` is deprecated and ignored.
  
  Previously the condition was `interactive && onClick != null`, so a card given only `onClick` fired on click but had no `role`, no `tabIndex`, and no keyboard activation — reachable with a mouse, unreachable with a keyboard (WCAG 2.1.1). The prop's own JSDoc described that broken combination as the supported usage, so following the documentation produced the defect. A scan of 11 fleet projects (631 `<Card>`, 27 with `onClick`) found 11 sites in that state; the 15 sites that already pass `interactive` are unaffected, since the condition was only relaxed.
  
  **Action needed for cards that contain their own control.** Granting the card button semantics means a card wrapping its own button or link now yields **two tab stops**. Enter on the inner control still does not double-activate the card, but the extra stop is real. Five sites have this shape and should move the card-level navigation onto an explicit link or button inside the card:
  
  - `ark-shield` — `app/AssessmentListPage.tsx`, `admin/TenantListPage.tsx`, `admin/TemplateManagerPage.tsx`, `admin/EventTypeManagerPage.tsx`
  - `ark-crm` — `apps/platform-admin/src/pages/CompanyListPage.tsx`
  
  `interactive` still type-checks and can stay in existing call sites; it will be removed in the next major.

### Patch Changes

- 90cbe15: `Card`: correct the `interactive` JSDoc and cover the `onClick`-without-`interactive` combination with tests. Documentation and tests only — no behavior change.
  
  The JSDoc said button semantics apply "with `onClick` present", but the actual condition is `interactive && onClick != null`. Following the documented usage produced a card that fires on click yet has no `role`, no `tabIndex`, and no keyboard activation. The corrected text states the requirement and flags the gap.
- 3301ff6: Internal lint hygiene: clear the 9 standing ESLint warnings and gate on `--max-warnings 0`. No API, prop, or behavior change.
  
  Shipped output does change in one respect, so this is a patch rather than an empty changeset: six source files were brought up to the repo's current Prettier config, and `prettier-plugin-tailwindcss` reordered utility classes inside 30 `className` strings. Verified equivalent — every reordered string produces an identical result through `twMerge`, and no class was added, removed, or altered. Rendering is unaffected; only consumers asserting on exact `className` strings would see a difference.
- 04c8fda: Repo-wide Prettier pass plus a CI format gate. No API, prop, or behavior change.
  
  Shipped output changes only in Tailwind utility-class ordering, which `prettier-plugin-tailwindcss` normalizes. Verified: across the whole bundle, every one of the 4408 string literals is identical after `twMerge` normalization with matching counts — the sole remaining difference is the chunk filename hash. No class was added, removed, or altered, so rendering is unaffected; only consumers asserting on exact `className` strings would see a difference.

## 0.22.0
### Minor Changes

- 9eacbad: Declare `@types/react` as an optional peer dependency so React types resolve per consumer
  
  Our `.d.ts` import React's types rather than inlining them, so `ReactNode` and friends are resolved in the consumer's install tree. `@types/react` was not declared as a peer, so pnpm left core's variant directory without one and type resolution walked up to the single hoisted copy in `node_modules/.pnpm/node_modules/` — one version for the entire repo.
  
  In a monorepo with workspaces on different React majors, that copy is necessarily wrong for one of them, and every `ReactNode`-typed prop on core fails to accept the consumer's own `ReactNode`:
  
  ```
  error TS2322: Type 'React.ReactNode' is not assignable to type
    'import(".../@types+react@18.3.31/...").ReactNode'.
    Type 'bigint' is not assignable to type 'ReactNode'.
  ```
  
  (`bigint` is the tell — React 19 added it to `ReactNode`.) Reported by ark-museum while upgrading one of two apps to React 19.
  
  **Retires the workaround**: consumers no longer have to keep every workspace in the repo on the same React major to satisfy core. pnpm now builds a core variant per `@types/react` version and each workspace type-checks against the right one. Upgrading React across a monorepo no longer has to be one atomic commit on core's account.
  
  `peerDependenciesMeta.optional` is set so JS-only consumers are not forced to install type packages. `@types/react-dom` is deliberately **not** declared — nothing in our published `.d.ts` references it, and an unused peer would constrain install trees for no benefit.
  
  Minor rather than patch: no API changed, but this alters the published install shape, so every consumer's lockfile will churn on upgrade. Under `^0.21.1` this is not picked up automatically — the bump is opt-in.
  
  Pinned by a new `types:mixed-major` CI job (`scripts/verify-types-mixed-major.sh`), which packs the tarball into a two-app fixture on React 18 and 19 and requires both to type-check. The existing `typecheck:react19` job could not catch this: it checks core against one React at a time inside our own repo, and stayed green for the whole life of the bug.

## 0.21.1
### Patch Changes

- c9bdf2f: Back the React 19 half of the peer range with CI evidence.
  
  `peerDependencies` has permitted `^18 || ^19` for a while, but every depth check
  ran on the single React 18 install pinned in `devDependencies`. The one place 19
  was exercised was `smoke:next` — a Next 15 fixture covering the RSC boundary,
  hydration, and one interaction. That is breadth. A consumer reading the peer
  range reasonably assumed the ~1400-case unit suite, `tsc --noEmit`, and the APG
  keyboard specs had run against 19 too, and they had not.
  
  They do now. `typecheck:react19` and `test:react19` run on every merge request;
  `keyboard:browser:react19` runs on `main` (a second playwright-image job per MR
  costs more queue time on the self-hosted runner than it buys, since jsdom
  re-runs the same specs under 19 anyway). All three install via `pnpm.overrides`,
  so transitive peers — Radix, `cmdk`, `framer-motion`, `@tanstack/react-virtual` —
  resolve to 19 as well rather than leaving an 18 underneath.
  
  The matrix went green on the first pass: 1394 unit cases, 74 keyboard specs, and
  a clean typecheck, with no peer warnings from the optional Radix/motion set. Two
  things had to be fixed to get there, both in test code, neither reaching
  consumers:
  
  - The public-API snapshot is now printed without the `React.` qualifier.
    `@types/react` 18 declares its types inside `declare namespace React` and 19
    exports them as a module, so the checker printed `React.ReactNode` on one and
    `ReactNode` on the other — 174 lines of diff on identical types, which reads
    exactly like a deliberate API change. The report is normalized before the
    union sort, so both versions produce the same committed snapshot and the
    guard means the same thing on either.
  - `Alert`'s ref-forwarding test built a `{ current: null } as RefObject<T>`,
    which stopped compiling once 19 narrowed `RefObject<T>.current` to `T`. It
    uses `createRef` now.
  
  `README` states which versions are *tested* rather than merely permitted, so the
  peer range and the evidence can be checked against each other.
  
  Closes #3.

## 0.21.0
### Minor Changes

- 858ca29: Pad overlays away from every screen cutout, not just the bottom one
  
  `Drawer` and `AnimatedDrawer` anchored to a viewport edge without any safe-area
  inset, and the two components carried byte-identical copies of the same position
  table. On a notched phone held in **landscape** the cutout moves to the *side*,
  so a `position="bottom"` sheet lost a column of text off its leading edge —
  reported from a Capacitor stock-count app whose operators work rotated.
  
  Each position now pads the edges its own edge cannot cover: `bottom`/`top` gain
  left/right insets, `left`/`right` gain top/bottom. The two position tables are
  now one shared internal constant, so they cannot drift apart again.
  `AdminLayout`'s mobile `bottomNav` gained the matching left/right insets.
  
  Insets are padding, so panels keep their `size` footprint, and `env()` resolves
  to 0 without `viewport-fit=cover` — no visual change on desktop or on apps that
  have not opted into edge-to-edge. A `className` you pass still wins.
  
  **Retires a consumer workaround:** apps hand-adding
  `pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]` to every Drawer
  (five copies of one string is five places to miss it) can drop that shared
  constant. `SheetSelect` could not be worked around at all — its sheet classes
  were hardcoded and `className` goes to the trigger — which is the second half of
  this release.
  
  `SheetSelect` gains `classNames` (`trigger`, `sheet`) so the bottom sheet is
  reachable from outside without out-specifying the component from global CSS.
  Additive; `className` keeps its current meaning.
  
  Closes #2.

## 0.20.1
### Patch Changes

- 5a2791f: Fix the saturation formula in `createTheme()`'s hex parsing. The dark branch
  divided by `max - min` (which is the delta itself, always 1), so every input
  color with lightness at or below 50% came back fully saturated — a muted navy
  like `#1a1a2e` became `240 100% 14%` instead of `240 28% 14%`. Brand colors in
  that range now keep their real saturation; light colors were unaffected.
- 9a27102: Make the public-API snapshot deterministic, and stop it flaking CI.
  
  `api-surface.test.ts` compares a generated report of every export against a committed snapshot, which is what stops a prop rename shipping unnoticed. But TypeScript does not guarantee the order of union constituents — it follows the order the types happened to be created, which varies between machines and runs. The report inherited that: `variant?: "default" | "destructive"` locally, `"destructive" | "default"` on the CI runner, and a red build whose diff reads exactly like a deliberate API change. The dangerous part is the fix it invites — running `-u` to "clear" the noise is also how a real API change gets rubber-stamped.
  
  Union members are now sorted before they enter the report, with `undefined`/`null` kept last so an optional prop still reads the way TypeScript writes it. Declaration order was never part of what the snapshot is for, so nothing is lost.
  
  The normalizer sits between the compiler and the guard, so it has its own tests: separators inside generics, object literals, and string literals must not split, `=>` must not be read as a closing angle bracket, and the result must be a permutation of the input. Normalization is deliberately top-level only — chasing unions nested inside generics means a recursive parser whose bugs would silently weaken the guard, which is worse than the flake.
  
  This reorders union members throughout `api-report.txt` and the API section of `llms-full.txt`; the members themselves are unchanged, verified as a strict permutation.

## 0.20.0
### Minor Changes

- fdfadcc: Ship the recipes as a machine-readable registry, and make the Theme Playground produce a committable artifact.
  
  **`registry.json`** — the six whole-page recipes now have an index that ships in the package. Each entry carries what a *selector* needs: `when` to reach for it, `notWhen` it is the wrong shape, the exports it composes, and the path to its source (the demo files now ship too). The recipes were already tested compositions, but they were only visible to someone browsing Storybook — nothing could enumerate them.
  
  That index feeds `llms.txt`, which gains a **Recipes** section and a rule telling agents to match a page against it before assembling one from scratch. The failure mode this targets isn't "the model doesn't know `DataTable`'s props" — types already cover that — it's the model reinventing the *wiring* (filters + selection + bulk bar + confirm + toast) and reaching for the pattern it saw most in training instead of ours. A page-level exemplar is the only thing that competes with that. It also lays the groundwork for `arkite-ui add <recipe>`, where the model installs known-good source rather than generating any of it: `install.importRewrite` records the one transform that needs.
  
  `src/registry.test.ts` fails CI when a recipe's `uses` list drifts from what its demo actually imports, when a referenced file is missing, or when a demo exists with no entry. A stale registry is worse than none — it teaches a wrong pattern to every consumer at once, and with authority.
  
  **Theme Playground** gains the export half it was missing. It could already create a theme from two hex values and preview it, but the only way out was hand-copying generated CSS, so each consuming project's brand ended up as CSS pasted between repos with no source of truth. It now emits `arkite.theme.json` — the four values everything else derives from — with a copy button, alongside the CSS. Commit that file, feed it to `createTheme()` at startup, and a brand change becomes a reviewable four-line diff. A live WCAG readout scores primary/accent against their auto-picked foregrounds in both light and dark, so a brand hue that can't pass AA is caught while choosing it rather than after it ships.
  
  `DESIGN.md` gains a pointer to the registry from the component-inventory section, so the "check for a whole-page recipe first" step is in the file agents read before writing UI.
- 95d7058: `arkite-ui add <recipe>` — install a whole-page composition instead of retyping it.
  
  The six recipes were already tested compositions, but the only way to use one was to read it in Storybook and copy it by hand, and the wiring is exactly what gets lost in a transcription step. The registry shipped the index; this makes it actionable:
  
  ```bash
  npx arkite-ui add                                  # list them, with when / when not
  npx arkite-ui add crud-list-page                   # → src/pages/CrudListPage.tsx
  npx arkite-ui add crud-list-page --name OrdersPage # rename the component throughout
  ```
  
  `--out` picks the destination, `--force` overwrites; without it an existing file is refused rather than clobbered. The written file has its repo-relative import rewritten to the package and a header naming the sample constants to replace, so it runs before it is edited — a starting point that already works is one people actually adapt.
  
  The sample data stays rather than being stripped: a recipe with its mock arrays removed doesn't render, and a page that doesn't render teaches nothing.
  
  The bigger reason is agents. `llms.txt` now says to install a recipe rather than generate one, which is the difference between competing with everything the model saw in training and sidestepping it: when the wiring arrives as known-good source, there is no wiring left to hallucinate — only sample data and API calls to swap. `DESIGN.md`, the recipes overview, and the README carry the same instruction.
  
  Tests cover the transform end to end, including that every recipe still parses as TSX after rewriting and renaming. They need no build (registry.json and the recipe sources are plain files), so they run in the normal test job.
- 0aeda9e: Close the theme-artifact loop: `arkite-ui theme apply`, plus a server-safe `/theme` entry point.
  
  The playground could already emit `arkite.theme.json`, but nothing consumed it — so a project's brand still ended up as CSS variables hand-copied between repos, drifting with no way to measure how far. The CLI reads the file and writes the CSS:
  
  ```bash
  npx arkite-ui theme apply                                    # → src/styles/arkite-theme.css
  npx arkite-ui theme apply brand.json --out src/brand.css
  npx arkite-ui theme apply --print                            # stdout, for a build pipeline
  npx arkite-ui theme apply --selector '[data-tenant="acme"]'  # scoped per tenant
  ```
  
  Generation goes through the library's own `createTheme`, not a second implementation in the CLI — a copy would drift the first time a token is added. Reaching it from plain Node needed an entry point that loads no components, so **`@arkite-ui/core/theme`** now exports the theme system on its own (2.85 kB brotlied, no React on the resolution path). That entry is useful beyond the CLI: a build script or Server Component can emit theme CSS without pulling the component library.
  
  New public API on it (also on the main entry): **`parseThemeFile`** and **`themeFileToCSS`**. `parseThemeFile` is deliberately strict — `createTheme` turns a malformed hex into `NaN NaN% NaN%` and the failure only surfaces as an unstyled app, so a bad value is now rejected where it is written, with a message naming the key. Unknown keys are errors too: a typo'd `primaryColor` would otherwise be dropped silently and ship the default brand.
  
  The playground's contrast panel was also corrected. It claimed a failing row meant the brand hue was unusable, but those rows can't fail — foregrounds are picked as black or white, and `contrast(white, bg) × contrast(black, bg) ≡ 21` puts the winning side at ≥ 4.58:1 for any color. It now measures what genuinely can fail: the brand color used *as text* on a page background, which is how `Navbar`/`Sidebar` active items, link buttons, and `TenantSwitcher` render it. A pale hue passes as a button fill and fails as text, often in one color mode only.

## 0.19.2
### Patch Changes

- 648660c: fix(checkbox, radio): make the visual box/circle clickable
  
  `Checkbox` and `Radio` rendered their visible indicator as a bare `<div>` next to
  an `sr-only` input, with no `htmlFor` association. Clicking the box or circle —
  the part users actually aim at — did nothing; only the label text toggled the
  control. `CheckboxCard` and `Toggle` already got this right.
  
  The indicator is now a `<label htmlFor>` sibling of the input (same approach as
  `Toggle`), so clicking it toggles the control and it carries `cursor-pointer`.
  The check icon is `aria-hidden`, so the accessible name still comes from the
  label text only. No API change.
- ba80635: Make the recipes findable from the components they use.
  
  Six whole-page recipes existed but only in their own Storybook section — nothing pointed at them from a component's page, so the composition guidance was invisible unless you already knew to look for it. Adds a **Recipes / Overview** index (what each recipe shows, plus a reverse component → recipe table covering all 19 components that appear in one), links it from Introduction, and puts an "In context" line on the six components a recipe is built around: `DataTable`, `FilterBar`, `BulkActionBar`, `Drawer`, `Form`, `AdminLayout`.
  
  Those links live in the components' JSDoc rather than story parameters: `docs.description.component` would override the docgen-extracted description, and the JSDoc renders on the Storybook page automatically while also showing up in IDE tooltips and the published types. They use absolute `ui.foson.co` URLs so they resolve outside Storybook too.
  
  Completes the documentation half of the composition work — the rules that fail silently warn at dev time (0.19.0/0.19.1), and the rules that just need showing now have a path from the component to a page that shows them.

## 0.19.1
### Patch Changes

- e53d680: Two more dev-only composition guards, both pure prop checks with no false positives:
  
  - **`DataTable` with `pinned` columns but no `minWidth`.** Frozen columns only engage once the table is wider than its container, and without `minWidth` it never is — auto layout squeezes the columns to min-content instead, so `pinned` silently does nothing. Found across 8 files in one consumer audit; this is the highest-evidence rule of the set.
  - **`Table` with `stickyHeader` but neither `maxHeight` nor `fillHeight`.** Sticky resolves against the nearest scrollport; with no height limit nothing scrolls vertically and the header rides away with the rows. Covers `DataTable` too, which forwards both props.
  
  Also tightens the `DataTable`-inside-a-`Card` guard shipped in 0.19.0: it no longer fires when `className` already neutralises the frame (`border-0`). Reviewing a consumer that had fixed the double border the pre-`bordered` way turned up 5 call sites that were visually correct but would have been warned at — a guard that cries wolf gets ignored.
  
  Not built: an equivalent guard for the `Table` family's per-cell `stickyLead`/`stickyAction`. It would need context plumbing through `TableHead`/`TableCell`, and a downstream audit found zero usages — no evidence, so no machinery.

## 0.19.0
### Minor Changes

- 8b7a749: `DateRangePicker` gains `labelPlacement`, and its inputs finally have accessible names.
  
  **Layout.** The field labels were always stacked above the inputs with no way to turn them off, so dropping the picker into a `FilterBar` pushed its inputs ~10px below the search box and select beside it — measured on the starter's Billing page. `labelPlacement="inside"` moves the label into the field as its placeholder (format hint relocates to `title`), keeping the toolbar on one line; `"none"` drops the visible label but keeps the format placeholder. Default stays `"top"`, so existing usage is unchanged.
  
  **Accessibility fix.** The labels rendered without `htmlFor` and the inputs without `id` or `aria-label`, which left both date fields with no accessible name in every placement. Labels are now associated with their inputs, and the non-`"top"` placements carry the label as `aria-label`.
- 8b7a749: Vertical `Tabs` (with the keyboard navigation the tablist never had), and the first two composition guards.
  
  **`Tabs` gains `orientation`.** A side strip is the standard shape when vertical space is scarce, but `className` could only flip the layout: the `underline` variant's active rule stayed a bottom border, and the tablist never declared `aria-orientation`. `orientation="vertical"` moves the rule to the inline edge, sets the ARIA axis, and stacks the panel beside the strip. Default `'horizontal'`, so existing usage is unchanged.
  
  **`Tabs` now implements the ARIA tabs keyboard pattern.** It previously had none at all — no arrow-key handling in either axis, and every trigger was its own tab stop. Arrow keys now move along the strip's axis (left/right when horizontal, up/down when vertical) with wrap-around, `Home`/`End` jump to the ends, disabled tabs are skipped, activation follows focus, and roving `tabindex` makes the whole tablist a single tab stop.
  
  **Composition guards (dev-only, stripped in production).** Wrong compositions used to fail silently. Two now say so:
  
  - `DataTable` inside a `Card` while still drawing its own frame — the two borders stack. It also gains `bordered` so dropping the frame is a prop rather than a `className` override.
  - `DateRangePicker` with `labelPlacement="top"` inside a `FilterBar` — the stacked label leaves its inputs out of alignment with the single-line controls beside them.
  
  Both detect their context through React context rather than inspecting parent DOM nodes, so they survive wrappers and portals and cost nothing at runtime in production.

## 0.18.0
### Minor Changes

- cd4711e: Add `FilterBarGroup` — a labelled cluster of filter controls ("Period: 1D 7D 30D").
  
  Consumer evidence: an ark-finance audit found a hand-rolled `FilterGroup` (label span + flex row) plus a hand-styled `Pill` reimplementing `SegmentedControl`. The library left no way to express the shape — `FilterSelect`'s `label` only prefixes its "all" option ("Status: All"), which suits dropdowns but leaves preset toggles with nowhere to put a visible label. The hand-rolled version shipped without `flex-wrap` or `min-w-0`, so a single group's content width put a horizontal scrollbar on the whole page at phone widths, and its pills hardcoded `bg-slate-*` with `dark:` overrides — breaking two of DESIGN.md's hard rules.
  
  `FilterBarGroup` renders the visible label, exposes an accessible `role="group"` name, and wraps at both levels. `FilterBarFilters` also gains `min-w-0` so its children can shrink instead of forcing the bar wider than its container (no visual change on its own).
  
  New stories: `Preset groups` and `Preset groups (narrow viewport)`, showing the wrap behaviour that the hand-rolled shape lacked.

## 0.17.0
### Minor Changes

- 3158122: Wide tables, sticky headers, and header-less cards — fixes for three layout traps found in an ark-finance audit (49 DataTable call sites).
  
  **`Table` / `DataTable` gain `minWidth`.** A table is `width: 100%` with auto layout, so when columns don't fit the browser squeezes each to its *min-content* width before it overflows. For CJK headers min-content is one glyph, so dense Chinese tables collapsed to ~30px columns with 4-line headers (measured in Chromium: header row 119px vs 34px) instead of scrolling — and `Column.pinned` never engaged, because the table technically "fit". `minWidth` is the floor that makes wide tables scroll; `Column.width` was only ever a hint to the layout algorithm.
  
  **`stickyHeader` now actually sticks.** `DataTable` wrapped `Table`'s own scroll container in a second `overflow-auto` box carrying `maxHeight`. Nested scrollports make the header stick to the inner box — which never scrolls vertically — so it scrolled away with the rows (verified: header offset 0 → -300px after a 300px scroll). The height limit and `overflow` now live on the same element. `Table` takes `maxHeight` directly, plus `wrapperClassName` / `wrapperProps` so the scroll region can carry its own a11y attributes instead of needing a hand-rolled wrapper.
  
  **New `ScrollFade`.** Horizontal scroll container with edge fades driven by real scroll state, shown only on the side where content is hidden. Retires the hand-written four-layer-gradient CSS consumers were copying for pill rows and tab strips; it paints with `foreground` at low alpha, so it needs no surface color and works unchanged on `background` / `card` / `muted`. `Table` turns it on automatically when `minWidth` is set (`scrollFade={false}` opts out).
  
  **`CardContent` / `CardFooter` keep their top padding when they are the Card's first child.** `pt-0` was unconditional — correct under a `CardHeader`, but a header-less Card (a DataTable or list as the whole body) put the content flush against the top border while the other three sides stayed inset. Now scoped to `:not(:first-child)`; Cards with a header are unchanged.
  
  `DESIGN.md` gains the wide-table rule, "don't wrap `DataTable` in a `Card`" (it already draws its own bordered surface), and where `stickyHeader` needs its height limit.

## 0.16.1
### Patch Changes

- adb326a: docs: attribute Arkite UI to Foson (foson.co) in package metadata, README, and llms.txt — including explicit disambiguation from Arkite NV (arkite.com). No code changes.

## 0.16.0
### Minor Changes

- dd4a275: `Column.cellStyle` / `Column.headerStyle` — inline styles for what class strings can't express. `cellClassName` covers discrete/binary cell grading, but continuous values (heatmap alpha computed from the row at runtime) need real inline styles: class strings have a fixed vocabulary and Tailwind can't compile runtime-generated arbitrary values. `cellStyle` takes `CSSProperties` or `(row, index) => CSSProperties`; `headerStyle` merges with the column `width` (e.g. `writingMode: 'vertical-rl'` for rotated matrix headers). Unblocks the four continuous-scale heatmap tables from ark-finance's migration.

## 0.15.0
### Minor Changes

- 99b66cb: DataTable column-level styling and responsive gaps (ark-finance migration feedback, round 4):
  
  - **`Column.cellClassName`** (string or `(row, index) => string`) and **`Column.headerClassName`** — per-column cell styling without negative-margin hacks (matrix cell backgrounds, selected-column highlights).
  - **`Column.hidden: 'mobile' | 'desktop'`** — responsive column hiding in pure CSS (`max-md:hidden`/`md:hidden`), aligned with AdminLayout's `hideSidebar="mobile"` convention. SSR-safe: no JS breakpoint math, replaces `useMediaQuery`-into-`hidden` workarounds. `hidden: true` still removes the column entirely.
  - **Inline `columns` now infer `T` from `data`** via `NoInfer`, so `cell`/`cellClassName` callbacks are fully typed without `<DataTable<Row>>` annotations. Note: with an empty-literal `data={[]}` and no annotation, `T` is no longer inferred from `columns` — annotate explicitly in that corner. Emitted types use `NoInfer` (TypeScript ≥ 5.4, or `skipLibCheck`).
- f538f21: Modal fixes from ark-finance's modal audit (4 hand-rolled modals traced to these gaps):
  
  - **Height cap + scrollable body** — the panel now caps at `calc(100vh-2rem)` and the body scrolls. Previously long content grew past the viewport while the body scroll-lock made the page unscrollable, forcing every consumer to hand-roll `max-h-[85vh] overflow-y-auto`. Those workarounds can be removed.
  - **`onSubmit`** — wraps header/body/footer in a real `<form>`, so a `type="submit"` button in `footer` submits the fields in `children` (the most common admin dialog) with no `form="<id>"` plumbing. New `FormDialog` and `LongContent` stories document both.
  - **Shadowing guard in the shared ESLint config** — a local declaration named `Modal`/`Card`/`Table`/… (24 collision-prone core names) now warns: shadowing makes the library component unimportable in that file and reliably leads to re-implementation.
- 1c3a775: ark-finance round-2 migration feedback — the remaining API gaps:
  
  - **`FormField label` / `required`** — the prop DESIGN.md always documented now exists (renders a wired `FormLabel`); `FormLabelProps` extends `LabelHTMLAttributes` so `htmlFor` type-checks.
  - **DataTable `onRowSelect(row, selected)`** — incremental companion to `onSelectionChange` for `toggle(id)`-style consumer code (fires once per actually-changed row, including select-all).
  - **DataTable `isRowSelectable(row, index)`** — per-row disable: disabled checkbox, excluded from select-all and the header state.
  - **DataTable `hoverable`** — passthrough to the underlying Table (default `true`).
  - **`SkeletonTable columnWidths`** — match the real table's column widths so layout doesn't jump on swap-in.
  - **`TableCell`/`TableHead` `align`** tolerates HTML's deprecated `justify`/`char` values (applies nothing) so markdown/third-party `td` mappings type-check.
  - **`codemod:from-error` removes orphaned `getErrorMessage` imports** — previously left 32 files failing type-check.
  - DESIGN.md: field-tested three-tier Table/DataTable/matrix selection rules, runtime-dynamic-columns and cross-row `cell(row, index)` notes.

### Patch Changes

- 01b4fd4: `styles.css` now declares `@source "../../dist"` itself, so Tailwind v4 consumers no longer need the manual `@source "../node_modules/@arkite-ui/core/dist"` line (which every project had to discover the hard way — without it, all component utilities silently fail to generate and pages render unstyled). Existing manual `@source` lines keep working and can be removed.

## 0.14.2
### Patch Changes

- 1c86d5e: `Table` row hover is back on by default. 0.14.0 made hover opt-in via `hoverable`, which silently removed row hover from every existing bare `Table` usage on upgrade. `hoverable` now defaults to **true** (pass `hoverable={false}` to disable), restoring the pre-0.14 visual behavior while keeping the prop functional. Also fixed: explicit `hoverable={false}` / `compact={false}` used to render `data-*="false"`, which the presence-based CSS selectors still matched.

## 0.14.1
### Patch Changes

- 0358b8d: npm metadata points at the public front door: homepage `https://ui.foson.co`, repository/issues at `github.com/foson-co/arkite-ui` (the previous GitLab links were private and 404'd for everyone). README links updated to the custom domain; description and keywords now mention multi-tenant and AI-ready (`llms.txt`). No code changes.

## 0.14.0
### Minor Changes

- 40dc092: DX-audit fixes: AdminLayout injection points, Table frozen lead column, Table/DataTable selection guidance.
  
  - **AdminLayout**: new `classNames` prop (`root`/`sidebar`/`navbar`/`subNav`/`main`) — the supported way to restyle internal regions instead of global CSS targeting internal DOM; `hideSidebar` / `hideNavbar` (`true` removes, `'mobile'` hides below the `md` breakpoint) for mobile layouts.
  - **Table**: `stickyLead` on `TableHead`/`TableCell` freezes the lead column during horizontal scroll (symmetric to the existing `stickyAction`); new `shadow-sticky-right` token.
  - **DESIGN.md**: the `Table` family gets its own inventory entry (read-only lists included) plus an explicit Table-vs-DataTable decision rule — the audited root cause of consumers hand-rolling raw `<table>` with hardcoded palette classes. Regenerated into `llms.txt`/`llms-full.txt`.
- b2d6a65: DX-audit gap fillers — the components behind 30+ consumer lint bypasses and hand-rolled inputs:
  
  - **`Button variant="link"`** — inline text-link appearance with button semantics (keeps the size's text scale, drops box dimensions). For real navigation keep using `<a>`.
  - **`Card interactive`** — whole-card clickable with proper button semantics (`role`, `tabIndex`, Enter/Space activation only when the card itself is focused). Stays a `<div>` so inner interactive children keep working.
  - **`FileTrigger`** — headless file-pick trigger: makes any element (thumbnail, icon, menu item) open the native picker; no wrapper element, no chrome. Completes the trio: `FileUpload` (dropzone) / `FileUploadButton` (styled button) / `FileTrigger` (headless).
  - **`PinInput`** — OTP/verification-code input: per-character cells, auto-advance, Backspace/arrow navigation, paste distribution with filtering, `onComplete`, numeric/alphanumeric modes, `inputMode` + `one-time-code` autofill, localized cell labels.
  - **`AdminLayout bottomNav`** — mobile bottom-navigation slot: fixed below `md` with safe-area padding built in; main content gets matching bottom padding. Pair with `hideSidebar="mobile"`.
- 201b69d: Code-review hardening for the v1.0 groundwork:
  
  - **DataTable server mode**: new `onPageSizeChange` prop — in server mode (`totalRows`) the rows-per-page selector now only renders when it is provided; column filters only render when `filters`/`onFilterChange` are controlled and the column provides `filterOptions`; the pagination footer no longer renders while `data` is empty; a dev-only warning fires when `totalRows` is used without a controlled `page`.
  - **FilterSelect**: no longer sets `aria-label` when the consumer provides their own accessible name (`id` for a native `<label htmlFor>`, or `aria-labelledby`).
  - **v1.0 codemod**: `expandable` identifiers are classified via the type checker (boolean identifiers stay, only callable values migrate to `renderExpandedRow`, unresolvable ones get a TODO); toast rewrites match by symbol binding instead of identifier text, so same-named non-arkite objects are never touched; the glob fallback scans the whole project instead of only `src/`.
  - **Build/CI**: `dist` is cleaned before tsup runs instead of via a racing per-config `clean`; playwright CI jobs use a separate node_modules cache key from the alpine jobs.
- 74332c5: Table API conveniences from the ark-finance feedback (feedback 1):
  
  - **`TableCell`/`TableHead` `align`** (`'left' | 'center' | 'right'`) — replaces per-cell `text-right` repetition; rendered as classes, never the deprecated HTML `align` attribute.
  - **`TableCell` `numeric`** — right-aligned `tabular-nums` for digit columns that must line up (financial tables).
  - **`TableEmpty` / `TableLoading`** — full-width empty/loading rows for the Table family with automatic `colSpan` (measured from the header row; pass `colSpan` explicitly when columns change at runtime). Localized default copy.
  - **`DataTable` `Column.pinned: 'left' | 'right'`** — frozen columns during horizontal scroll, wired to the Table family's `stickyLead`/`stickyAction`. Note: `'left'` pins at the table edge, so combine with `selectable`/expandable only when the leading utility columns may scroll under it.
- 9b61041: Table/DataTable fixes from ark-finance migration testing (previously `compact`/`hoverable`/`striped` were dead props and dense tables were unusable):
  
  - **`compact`, `hoverable`, `variant="striped"` now actually work** — the data-attributes are wired to CSS. `compact` tightens cells to `px-3 py-2` (header `h-8`), `striped` zebra-stripes body rows, and row hover is now **opt-in via `hoverable`** instead of always-on (DataTable passes `hoverable` itself, so its visuals are unchanged; bare `Table` users add `hoverable` to keep the old hover).
  - **Row separators render again** — the table is `border-separate` (required for cross-browser sticky headers), where `<tr>` borders never paint. Separators moved to the cells (`TableCell`/`TableHead` `border-b`, footer `[&_td]:border-t`), last body row exempt.
  - **`DataTable compact`** — density passthrough, and **`rowClassName`** (string or `(row, index) => string`) for conditional row styling such as dimming disabled rows.
  - `pagination` and other boolean props now document their defaults (`pagination` defaults to **true** — hide it when paginating outside).
- fc15c9e: `toast.fromError(err, { prefix })` — one-line error toasts for `catch` blocks.
  
  Renders a destructive toast with `prefix` as the title and the parsed error message as the description. Error parsing stays in the app layer: register it once at startup with `toast.configure({ formatError: getErrorMessage })` (module-level by design, so the imperative `toast` keeps working outside React). Unconfigured, only zero-knowledge fallbacks apply (`Error#message`, plain strings); when no message can be derived the prefix alone is shown — this API never invents copy, keeping it out of the locale system. A throwing formatter falls back instead of crashing. Also available on `useToast()`. Deliberately out of scope: error reporting/logging hooks and burst dedupe.
- a34a941: DX: server-table state hook and AI-readable docs.
  
  - **`useServerTable()`** — pure state helper for `<DataTable>` server-side mode. Owns the six controlled props (`page`/`onPageChange`, `onPageSizeChange`, `sortState`/`onSortChange`, `filters`/`onFilterChange`) and exposes them pre-wired via `props`; the consumer supplies `data` + `totalRows` and fetches on `queryKey`. Sort/filter/page-size changes reset to page 1.
  - **`llms.txt` / `llms-full.txt`** — generated from DESIGN.md and the public API snapshot (`pnpm run generate:llms`, part of `build`) and shipped in the npm package, so AI coding agents get the setup, design rules, core patterns, and full typed API without reading source.

## 0.13.0
### Minor Changes

- 9b5afc5: Six end-to-end **Recipes** land in Storybook (CRUD List Page, Form Page, Server-Side Table, Dashboard, Tenant Admin Shell, Detail + Drawer Edit) — each a complete, copyable page whose live demo and code sample share one source file. Building them surfaced and fixed four component gaps:
  
  - **DataTable `totalRows`**: controlled `page` alone still sliced client-side, so true server-side pagination was impossible — a server returning one page of rows rendered an empty table past page 1. With `totalRows` set, `data` is treated as the already-processed current page and pagination math comes from the total.
  - **CardHeader `headingLevel`**: the title was hardcoded `<h3>`, tripping axe heading-order under a `PageHeader` `<h1>`; now configurable (default unchanged).
  - **FilterSelect**: the `label` prop now doubles as the select's accessible name (axe flagged the unnamed `<select>`).
  - **Form**: props now extend `FormHTMLAttributes`, so `noValidate`/`autoComplete`/`action` type-check.

### Patch Changes

- f7e2f0c: `@arkite-ui/core/tokens` and `@arkite-ui/core/tailwind` are now server-safe: the build no longer stamps `"use client"` on these pure-data entries, so Server Components can `import { colors } from '@arkite-ui/core/tokens'` and get real values instead of client references. Caught by the new Next.js App Router smoke test, which now runs in CI: `next build` + Chromium checks for hydration mismatches and post-hydration interactivity on every merge request.

## 0.12.0
### Minor Changes

- fe65fe2: 1.0 Phase 2 — navigation group API unification. **BREAKING** (type-level and `Breadcrumb.renderLink`); runtime-renamed props keep deprecated aliases that warn in dev and are removed in v1.0.
  
  - **BREAKING — `Breadcrumb.renderLink` signature.** Now the same object shape as `AdminLayout`: `renderLink({ href, children, className, active })`. It is only called for items with an `href` (`active` is true for the last item); items without one keep the default non-interactive rendering. No runtime alias is possible for a function signature — migrate directly:
  
    ```tsx
    // before
    <Breadcrumb items={items} renderLink={(item, isLast) => (
      <Link to={item.href ?? '#'}>{item.label}</Link>
    )} />
  
    // after
    <Breadcrumb items={items} renderLink={({ href, children, className, active }) => (
      <Link to={href} className={className} aria-current={active ? 'page' : undefined}>
        {children}
      </Link>
    )} />
    ```
  
  - **BREAKING — Breadcrumb type/component rename.** The `BreadcrumbItem` name now refers to the compound `<li>` component (formerly `BreadcrumbItemComponent`); the item data shape is `BreadcrumbItemData` (formerly the `BreadcrumbItem` interface). `BreadcrumbItemComponent` remains as a deprecated alias component that warns in dev. Migration: `import type { BreadcrumbItem }` (data) → `BreadcrumbItemData`; `<BreadcrumbItemComponent>` → `<BreadcrumbItem>`.
  
  - **TenantSwitcher — bare-value contract.** `currentTenant` → `value`, `onSelect` → `onChange`. Old names still work as deprecated aliases (dev warning; new name wins when both are provided). `tenants` is unchanged.
  
  - **NavbarBrand / NavbarLink — new `renderLink` prop** with the same `{ href, children, className, active }` shape, for router links (React Router, Next.js). Only used when `href` is set; without it the native `<a>` rendering is unchanged.
  
  - **AdminLayout rail variant — `renderLink` support.** Groups with a `path` now render through `renderLink` (real links for the icon rail); groups without a `path`, or layouts without `renderLink`, keep the button + `onNavigate` behavior. The classic variant is unchanged.
- fe65fe2: 1.0 audit phase 2 — API convergence. Renamed APIs keep the old name as a deprecated alias (dev-only warning, removed in v1.0) unless noted:
  
  - **Toast unified**: one store, one container, one shape. `useToast()` and the imperative `toast.*` are now identical — `success(title, options?)`, `dismiss(id)`, `dismissAll()`, default position `top-right` everywhere, `MAX_TOASTS` applies to every path, and `toast.loading()` actually shows a spinner and persists until dismissed. Old forms (`success(title, description)`, `clear()`, `ImperativeToastContainer`) still work with warnings.
  - **DataTable**: `renderExpandedRow(row, i)` replaces function-valued `expandable` (deprecated); fully controllable now — `sortState`/`onSortChange`, `filters`, `page` (1-based)/`onPageChange`, `defaultSelectedRows` — enabling server-side sorting, filtering, and pagination.
  - **Tree**: `onSelectionChange` replaces `onCheckChange` (deprecated alias); `defaultSelectedKey` added.
  - **Pagination**: `variant` replaces `mode` (deprecated alias). **Timeline**: gray `default` renamed `muted` (alias kept), new `info` variant.
  - **TenantSwitcher**: `value`/`onChange` replace `currentTenant`/`onSelect` (deprecated aliases).
  - **Pickers**: `DatePicker.clearable` finally works (clear button, was a dead prop); DatePicker/DateRangePicker/Combobox/SheetSelect gain controlled `open`/`defaultOpen`/`onOpenChange`; `defaultValue` added across ColorPicker, Combobox, DatePicker, DateRangePicker, SegmentedControl, SheetSelect, ViewToggle, Calendar (+`defaultMonth`); DateRangePicker gains the standard `value`/`onChange(range)` contract alongside the per-field callbacks.
  - **DESIGN.md**: conventions updated to match reality — Radix passthrough and trigger-anchored `open/onOpenChange` exceptions, size baseline wording, collection-prop rules (`data` vs `items`), `path`/`href` layering, def-object short names.
  
  **Breaking without alias** (see the nav changeset for migration): `Breadcrumb.renderLink` now takes `({ href, children, className, active })` and only runs for items with `href`; the `BreadcrumbItem` name moved from the data type (now `BreadcrumbItemData`) to the component.

### Patch Changes

- b64119e: `init` CLI: the install list now includes `zustand` (a required peer that was missing — store-backed components like toast broke on fresh setups), and a `--dry-run` flag skips the install step while still writing files, used by the new CI smoke test that keeps the CLI from silently breaking again.
- 85e81bf: Keyboard accessibility fixes (wave 1 of the APG audit): Modal restores focus to its opener on close; CommandDialog focuses the search input on open; TagInput remove buttons are Tab-reachable (dropped `tabIndex={-1}`); DataTable exposes `aria-sort` on sorted headers, its filter and column-toggle dropdowns close on Escape, and rows with `onRowClick` are now focusable and activate with Enter/Space.
- 4effec8: Keyboard accessibility wave 2 — the remaining 22 APG audit gaps are closed:
  
  - **Calendar / DatePicker**: full grid keyboard navigation (arrows move by day/week, Home/End to week edges, PageUp/PageDown by month with end-of-month clamping, month boundaries cross seamlessly), proper `grid`/`row`/`gridcell` semantics, and DatePicker now moves focus into the calendar on open, closes on Escape without selecting, and returns focus to its input.
  - **Combobox**: real combobox semantics (`role="combobox"` trigger, `listbox`/`option` structure, `aria-activedescendant`) with the full keyboard selection model — ArrowDown opens, arrows move the highlight while focus stays in the search input, Enter selects, Tab closes.
  
  Note for consumer tests: the Combobox trigger now carries `role="combobox"`, so testing-library queries must use `getByRole('combobox')` instead of `getByRole('button')` to find it.
- 8e623bd: 1.0 audit phase 1 — bug fixes and consistency polish across 25+ components:
  
  - **Fixed: checked indicators never rendered.** Checkbox/CheckboxCard check marks and the Radio dot used `peer-checked` styles on nested children the peer selector can't reach — a checked box changed color but never showed its mark. Dedicated Checkbox/Radio stories now pin the checked states in Chromatic.
  - **i18n completed for real**: 16 new locale keys cover every remaining hardcoded string (Modal/Drawer/motion "Close", Sidebar toggle, PageHeader back, Tree/TagInput/ColorPicker/ImageUpload aria-labels, Label "(optional)", PasswordInput show/hide, ErrorBoundary fallback) — including `FilterSelect`'s reverse case, a hardcoded Chinese `'全部'` that now defaults to English and localizes via `zhTW`.
  - **Overlay hardening**: Drawer and AnimatedDrawer gain the focus trap, dialog semantics, and focus restore Modal already had; AnimatedModal restores focus and accepts HTML attributes; Modal/AnimatedModal use `useId` so multiple dialogs on one page no longer collide; CommandDialog and ConfirmDialog expose `closeOnEscape`/`closeOnBackdropClick`.
  - **Refs & escape hatches**: forwardRef added to RadioGroup, Tree, VirtualList/InfiniteScroll, ViewToggle, AvatarGroup, TenantSwitcher, CommandDialog, ActionButtons; TagInput's broken callback-ref handling fixed; SidebarItem's anchor branch no longer drops ref/props; StatCard's ref now points at the card element; CopyInput and SimpleTooltip accept standard attributes.
  - **Semantics**: CheckboxCard gains `error`/`errorMessage`; CollapsibleSection no longer nests interactive content inside a button; Tabs aria wiring (trigger ids + panel labelling) works with multiple instances per page.

## 0.11.0
### Minor Changes

- fa224f4: Add `LocaleProvider` + built-in `enUS` / `zhTW` locales. Every built-in component string (placeholders, empty states, pagination labels, calendar weekday/month names, and all aria-labels) now resolves through the locale context, so Chinese apps get Chinese screen-reader labels with one provider at the root:
  
  ```tsx
  import { LocaleProvider, zhTW } from '@arkite-ui/core'
  
  <LocaleProvider locale={zhTW}>
    <App />
  </LocaleProvider>
  ```
  
  Partial locales are supported (missing keys fall back to English), and explicit component props always win over locale values. Without a provider nothing changes — defaults are the same English strings as before.

### Patch Changes

- a865209: `createTheme()` now picks black/white foregrounds by real WCAG contrast instead of an L>55% lightness heuristic, and computes dark-mode foregrounds instead of hardcoding white — every generated pair is guaranteed ≥4.5:1 for any brand color. Behavior change: themes built from mid-luminance brand colors (e.g. `hsl(210 100% 50%)` blues) may flip their button text between white and black.
- a865209: `npx @arkite-ui/core init` works again — the CLI's install list still referenced the pre-rename `@arkite/ui` package, so it has been broken since the rename. All docs now use the correct package name, and install guides lead with the one-shot `init` (installs peer deps + writes the Tailwind v4 theme CSS) instead of implying the package is a zero-dependency drop-in.
- a865209: FilterBarSearch / SearchInput: guard against password-manager autofill. Inputs now render `type="search"` + `name="search"` + `autoComplete="off"` (overridable via props on SearchInput), so a `type="password"` field on the same page no longer makes browsers autofill the saved username into the search box and silently filter your list.
- a865209: All built-in color pairs now meet WCAG AA (4.5:1), enforced by regression tests. Visible changes to note: dark-mode `info` (all presets) and ocean/forest dark-mode `primary` switch from white to black text; ocean/forest light-mode `primary` darkens one step (50%→45% / 38%→33%); light `info` and dark `destructive` get imperceptible lightness nudges. Cross-platform JS tokens (`/tokens`): light `mutedForeground` gray-500→gray-600, dark on-color foregrounds unified to gray-950.

## 0.10.0
### Minor Changes

- 529f212: Sparkline: accept `data: number[] | null | undefined` and add `placeholder?: boolean | ReactNode` — with fewer than 2 points, `true` draws a dashed neutral line (`text-border`, dark-mode aware) and a ReactNode replaces the output entirely. Without `placeholder`, behavior is unchanged (empty renders nothing, single point renders a dot). Closes the gap that kept ark-finance on a local wrapper.

## 0.9.0
### Minor Changes

- 90cda9e: Every visual property now flows through design tokens — groundwork for future style presets (`[data-style]` theming). No API changes.
  
  New tokens (also in `/tokens` entry, all theme presets, and the Tailwind preset):
  
  - `--info` / `--info-foreground` — the previously missing info status color
  - Soft layer per status (`success`/`warning`/`destructive`/`info`): `--{status}-soft`, `--{status}-soft-foreground`, `--{status}-border` → utilities like `bg-success-soft`
  - `--text-2xs` (10px) micro text size
  - `--shadow-sticky-left` / `--shadow-sticky-header` for Table sticky columns/header
  
  Component migration: Alert, Toast, Badge, Stat, CopyButton, ImageUpload, Kbd, TenantSwitcher, CommandPalette, TagInput, AdminLayout, Table no longer use raw Tailwind palette classes or arbitrary values — semantic tokens handle light/dark automatically. Visual parity preserved (known minor deltas: Badge `info` is one shade paler to share the soft layer; Badge md text 13px→14px; AdminLayout rail labels 11px→12px).

## 0.8.0
### Minor Changes

- 9e5f37e: Promote consumer-proven components into the library and close the gaps that caused local rebuilds (see docs/COMPONENT_COVERAGE.md). All additive — no breaking changes.
  
  New components:
  
  - **Sparkline** — dependency-free SVG mini trend chart (`data`, `trend: 'auto' | 'up' | 'down' | 'neutral'`, `color` override, safe with empty/single/flat data). Generalized from ark-finance.
  - **SheetSelect** — mobile-friendly bottom-sheet select built on Drawer (`options` with description/disabled, `error`/`errorMessage`, `renderOption`, 44px+ touch targets, grab handle). Generalized from ark-museum.
  
  Enhancements:
  
  - **Badge**: new `count` variant — neutral gray pill with `tabular-nums`, composes with `max`
  - **PageHeader**: new `size: 'sm' | 'md' | 'lg'` (default `md` unchanged)
  - **Card**: new `density: 'default' | 'compact'` on Card (context-provided to CardHeader/CardContent/CardFooter, per-component override supported) and `CardHeader.actions` slot for icon-button rows — dashboard-widget ergonomics
  - **LoadingOverlay**: new `fullscreen` mode (fixed, backdrop-blur, centered panel)

## 0.7.0
### Minor Changes

- 968fb76: Prop-naming consistency cleanup (see docs/API_CONSISTENCY.md). All old names keep working as deprecated aliases with a dev-mode console warning — they will be removed in v1.0, so this release is **non-breaking**; migrate at your own pace.
  
  Renames (old → new):
  
  - `Alert` / `Progress` / `CircularProgress` / `Toast`: `variant="error"` → `variant="destructive"` (the `toast.error()` convenience method stays and now produces the destructive variant)
  - `Alert`: `onDismiss` → `onClose`
  - `Tabs`: `onValueChange` → `onChange`
  - `LoadingOverlay`: `visible` → `open`
  - `CommandDialog`: `onOpenChange` → `onClose`
  - `CircularProgress`: `size` (number) → `diameter`
  - `FormField` / `FormMessage`: `error` (string) → `errorMessage`
  - `ImageUpload`: `error` (string) → `errorMessage` (+ `error` now also accepts a boolean state flag)
  - `Toggle` component name → prefer `Switch` (Toggle export is deprecated)
  
  Additions (non-breaking):
  
  - `errorMessage?: string` on Checkbox, Radio/RadioGroup, Combobox, DatePicker, DateRangePicker, ColorPicker, TagInput, Toggle/Switch — aligned with the Input family's `error` + `errorMessage` convention
  - `Toggle`/`Switch`: `error?: boolean` state flag
  - `Tree`: `defaultCheckedKeys` (uncontrolled checked state)
  - `className` on ConfirmDialog and CommandDialog

## 0.6.1
### Patch Changes

- a47db7a: Republish of 0.6.0 (its publish pipeline failed before reaching the registries — no library changes). CI now pins pnpm via `packageManager` and runs on Node 22 images.

## 0.6.0

### Minor Changes

- 019aa01: Remove app-specific business logic from the shared library:

  - **BREAKING**: `getBreadcrumbItems`, `getSimpleBreadcrumbItems`, and `BreadcrumbConfigItem` are no longer exported. They hardcoded app-specific routes (`/sources`, `/companies`, `/webhooks`, ...). Copy the old `src/utils/breadcrumb.ts` into your app if needed — the `Breadcrumb` component itself is unchanged.
  - Remove unexported dead code: `stores/authStore` (mock users), `stores/tenantStore`, `hooks/usePermission` (placeholder checks that always returned `true`), `hooks/useDataFetch` (use TanStack Query / SWR instead).

## 0.5.0

### Minor Changes

- cd9da8e: AdminLayout: add `sidebarVariant: 'classic' | 'rail'`, `subNav` slot, `AdminNavGroup.icon`/`path`, and `AdminNavItem.activeMatch` for nested-route highlighting. Badge: add `max` prop (numeric children greater than max render as `{max}+`). Package renamed to `@arkite-ui/core`.

## 0.4.0

### Minor Changes

- 1554b4b: Add `@arkite-ui/core/tokens` entry point — framework-agnostic design tokens for cross-platform use.

  The new entry exports plain JavaScript values (colors, spacing, radius, typography) with zero runtime dependencies, so it can be consumed from React Native, Node scripts, and design tooling — not just web.

  **Layered structure:**

  - `primitives` — 7 raw color scales (`gray`, `green`, `blue`, `red`, `amber`, `purple`, `teal` × shades 50–950) matching Tailwind's defaults
  - `colors.{light,dark}` — 21 semantic tokens (`success`, `danger`, `info`, `warning`, `primary`, `accent`, surfaces, form) with paired `*Foreground` for contrast
  - `spacing` / `radius` / `fontSize` / `lineHeight` / `fontWeight` — numeric scales sized for direct React Native StyleSheet use

  ```ts
  import { colors, spacing, radius } from '@arkite-ui/core/tokens'

  // React Native
  StyleSheet.create({
    card: {
      backgroundColor: colors.light.card,
      padding: spacing[4],
      borderRadius: radius.lg,
    },
  })
  ```

  The existing CSS-variable theme system (`createTheme`, `themePresets`, Tailwind preset) is unchanged — this is purely additive. See `docs/content/tokens.mdx` for the full guide.

  A Storybook preview at `Foundation/Design Tokens` includes a WCAG 2.1 contrast audit for all semantic foreground/background pairs.

## 0.3.6

### Patch Changes

- b4cede4: - Add Storybook stories for SegmentedControl and InlineCode (100% story coverage)
  - Add Status Badge pattern example to Badge stories
  - Add Dynamic Form pattern guide to FormPatterns docs
  - Add adoption report (docs/ADOPTION_REPORT.md)
  - Update ROADMAP with current adoption data
  - Fix package.json description

## 0.3.5

### Patch Changes

- relax lucide-react peer dependency to >=0.400.0

## 0.3.4

### Patch Changes

- add MIGRATION.md, fix package.json metadata, add GitLab Registry config

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.3.0] - 2026-03-09

### Breaking Changes

- **Removed business logic exports** — `authStore`, `tenantStore`, `usePermission`, `useDataFetch` are no longer part of the public API. These belong in project-level packages (e.g. `@ark-crm/auth`). (#13)

### Added

- **FilterBar** — Responsive slot-based layout for data page toolbars (`FilterBarSearch`, `FilterBarFilters`, `FilterBarActions`)
- **DeleteConfirmDialog** — Pre-configured destructive preset with `itemName` prop
- **ConfirmDialog `warning` variant** — Amber icon/background for non-destructive confirmations
- **Textarea** — Multi-line input with `sm/md/lg` sizes, `error` state, `autoResize`
- **Switch** — Semantic re-export of Toggle for form use cases
- **BulkActionBar** — Floating overlay bar for bulk actions with left/center/right slots
- **StatusDot** — Reusable primitive for presence/status indicators (`online/offline/busy/away`)
- **Table `stickyHeader`** — Sticky header with scroll-triggered shadow
- **Table `stickyAction`** — Sticky action column (TableHead + TableCell) pinned to right edge
- **Status color tokens** — `--status-online`, `--status-offline`, `--status-busy`, `--status-away` with light/dark mode
- **Chart color tokens** — `--chart-1` through `--chart-5` with JS exports (`chartColors`, `chartColorList`)
- **Badge `size` prop** — `sm` / `md` size variants
- **Combobox `size` prop** — `sm` / `md` / `lg` (was fixed at md)
- **DatePicker `size` prop** — `sm` / `md` / `lg` (was fixed at md)
- **EmptyState error page recipes** — 404, 403, 500 contextual stories

### Changed

- **Avatar** — Refactored to use `StatusDot` internally with semantic status color tokens
- **package.json version** — Synced to 0.3.0 (#14)

### Docs

- **TanStack Table integration guide** — Copy-paste recipes for sorting, selection, pagination, sticky columns
- **Chart Integration guide** — Usage with Recharts, Tailwind classes, custom tooltips
- **Storybook sidebar reorganization** — Logical grouping with Foundation section

## [0.2.0] - 2026-03-08

### Added

- **Tailwind CSS v4 migration** — CSS-first configuration with `@theme`, `@custom-variant`, `@utility`
- **Design tokens** — Shadow elevation system (`xs` → `2xl`), transition timing/duration tokens
- **Kbd** — Keyboard shortcut display component (`sm`/`md` sizes)
- **CommandShortcut upgrade** — Auto-splits shortcut strings into individual `<kbd>` elements
- **Contextual stories** — Loading/empty/error states for DataTable, TenantSwitcher, Combobox, FileUpload, Tooltip
- **Form contextual stories** — Disabled, Submitting, WithValidation, MultiSection
- **Developer guide docs** — Introduction, Getting Started, Theme System, Form Patterns, Component Guidelines (MDX)

### Changed

- **Tailwind CSS** — Upgraded from v3 to v4 (`@tailwindcss/postcss`, `@tailwindcss/vite`, `tw-animate-css`)
- **Removed** `tailwind.config.ts` (replaced by CSS-first config)
- **Removed** `tailwindcss-animate` (replaced by `tw-animate-css`)

## [0.1.0] - 2026-03-07

### Added

- **Issue #12 components** — ActionButtons, ConfirmDialog, Pagination, PageHeader (with `onBack`), ErrorBoundary
- **Core Components** — Button, Input, Badge, Select, Checkbox, Radio, Toggle, Avatar, Label, Spinner
- **Layout** — AdminLayout, Card, Container, Stack, Divider
- **Navigation** — Sidebar, TenantSwitcher, Navbar, Breadcrumb, Tabs
- **Data Display** — DataTable, StatCard/StatGroup, EmptyState, Table, VirtualList, Calendar, Timeline, Steps
- **Form** — Form (context-based), SearchInput, FileUpload, DatePicker
- **Feedback** — Modal, Drawer, Toast (Zustand store), Alert, Progress, Skeleton
- **Overlay** — Popover, Tooltip, DropdownMenu (Radix UI), Combobox, CommandPalette (cmdk)
- **Motion** — AnimatedModal, AnimatedDrawer, AnimatedToastContainer (Framer Motion, optional)
- **Theme System** — 4 presets (Default, Neutral, Ocean, Forest), `createTheme()`, `applyTheme()`, `themeToCSS()`
- **Infrastructure** — Storybook 10, ESLint 9, Vitest + Testing Library, CI/CD pipeline (lint, typecheck, test, deploy)
- **Tailwind Preset** — CSS Variables theming, dark mode
- **GitLab Pages** — Tag-triggered Storybook deploy
