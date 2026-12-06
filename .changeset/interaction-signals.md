---
'@arkite-ui/core': minor
---

Interaction signals: focus, hover, the current page, links and selection each get one look across the library, and none of them rests on color alone. With the ink primary of the new default theme, "this is selected" and "this is a link" can no longer be told by color.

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
