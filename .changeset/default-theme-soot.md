---
'@arkite-ui/core': minor
---

New default theme: ink-colored primary on white, warm-grey neutrals, an ochre focus ring, a 2px corner radius, and cards separated by a border instead of a shadow. The previous default stays available as the `violet` preset and as a one-line stylesheet.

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
