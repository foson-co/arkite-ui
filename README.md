# Arkite UI

React components for SaaS admin panels, built with TypeScript and Tailwind CSS v4 by [Foson](https://foson.co/).

[![npm version](https://img.shields.io/npm/v/%40arkite-ui%2Fcore)](https://www.npmjs.com/package/@arkite-ui/core)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**[Website](https://ui.foson.co/)** · **[Storybook](https://ui.foson.co/storybook/)** · **[Live Starter](https://starter.foson.co/)** · **[Themes](https://ui.foson.co/themes/)** · **[Pricing](https://ui.foson.co/pricing/)**

[![Arkite UI Community preview with an interactive revenue chart and links to Users and Reports](.github/images/community.png)](https://ui.foson.co/)

[Installation](#installation) · [Component reference](#component-reference) · [Usage examples](#usage-examples) · [Theming](#theming) · [AI documentation](#documentation-for-coding-agents)

## Choose a starting point

- **Building an app?** [Install Core](#installation) from npm. The examples below target the public 0.28.0 release and work with React 18 or 19.
- **Starting a Next.js project?** Use the [Admin Starter template](https://github.com/foson-co/arkite-admin-starter). Its README explains how the template differs from the hosted demo.
- **Exploring Community 1.0?** Try the [dashboard](https://starter.foson.co/), change the revenue period, then open [Users](https://starter.foson.co/users/) and resize the window. The live demo uses sample data and a preview build.

## Community 1.0 preview

The preview organizes the library into eight packages. Use these links to explore the design in Storybook. The public 0.28.0 release still uses `@arkite-ui/core` for components such as `DataTable`.

| Package                    | Try it in Storybook                                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `@arkite-ui/core`          | [Buttons and component states](https://ui.foson.co/storybook/?path=/docs/primitives-button--docs)                     |
| `@arkite-ui/hooks`         | [Shared React interaction and state hooks](https://ui.foson.co/storybook/?path=/docs/hooks-overview--docs)            |
| `@arkite-ui/motion`        | [Transitions and animated interactions](https://ui.foson.co/storybook/?path=/docs/extensions-motion-playground--docs) |
| `@arkite-ui/form`          | [Form state and validation](https://ui.foson.co/storybook/?path=/docs/forms-form-state--docs)                         |
| `@arkite-ui/dates`         | [Date and time controls](https://ui.foson.co/storybook/?path=/docs/forms-dates--docs)                                 |
| `@arkite-ui/charts`        | [Interactive charts and data views](https://ui.foson.co/storybook/?path=/docs/extensions-charts--docs)                |
| `@arkite-ui/datagrid`      | [Responsive tables, cards and lists](https://ui.foson.co/storybook/?path=/docs/extensions-grid-layouts--docs)         |
| `@arkite-ui/notifications` | [Notification inbox and unread counts](https://ui.foson.co/storybook/?path=/docs/extensions-notifications--docs)      |

Community is [MIT licensed](./LICENSE) and requires no license key. Pro is planned. See the [plan comparison](https://ui.foson.co/pricing/) for the proposed scope.

## Explore the Community preview

Try [interactive components](https://ui.foson.co/components/), [industry themes](https://ui.foson.co/themes/) and the [report review workflow](https://ui.foson.co/storybook/?path=/story/foundation-surface-slots--report-review). The [version guides](https://ui.foson.co/guides/) separate stable imports from the eight-package preview and list the component checks. Preview examples run in the browser while the public npm release remains on 0.x.

## Installation

In a React 18 or 19 project with Tailwind CSS v4, install Core and its required runtime peers.

```bash
pnpm add @arkite-ui/core@0.28.0 zustand@5 lucide-react@0.468.0
```

Import the styles once in your global CSS file, after Tailwind.

```css
@import 'tailwindcss';
@import '@arkite-ui/core/styles.css';
```

Add a component to a page.

```tsx
import { Button } from '@arkite-ui/core'

export function SaveButton() {
  return <Button type="submit">Save changes</Button>
}
```

The application owns authentication, API calls and permissions. For a working example, see the [Starter source](https://github.com/foson-co/arkite-admin-starter/tree/main/app).

### Optional motion support

```bash
pnpm add framer-motion    # For AnimatedModal, AnimatedDrawer, AnimatedToast
```

## Documentation for coding agents

Start with the [component index](https://ui.foson.co/llms.txt) or the [full API reference](https://ui.foson.co/llms-full.txt). For an existing project, use `node_modules/@arkite-ui/core/llms-full.txt` and the installed TypeScript declarations to match the version in your lockfile.

### How React's types are resolved

Our `.d.ts` import React's types rather than inlining them (`import { ReactNode } from 'react'`), so **React types resolve against your install tree, not ours**. `@types/react` is declared as an _optional_ peer dependency — optional so JS-only consumers aren't forced to install it — which lets pnpm link the version each consumer actually uses into core's own variant directory.

The practical effect: in a monorepo, different workspaces may sit on different React majors and each still type-checks against core correctly. This is verified in CI, not assumed.

> **On `@arkite-ui/core` ≤ 0.21.1 the optional peer was not declared.** Without it, pnpm left core's variant directory with no `@types/react`, so type resolution walked up to the single hoisted copy in `node_modules/.pnpm/node_modules/` — one version for the whole repo. Any workspace whose React major differed from that hoisted copy failed like this:
>
> ```
> error TS2322: Type 'React.ReactNode' is not assignable to type
>   'import(".../@types+react@18.3.31/...").ReactNode'.
>   Type 'bigint' is not assignable to type 'ReactNode'.
> ```
>
> The `bigint` line is the tell — React 19 added it to `ReactNode`, so seeing it means two different `@types/react` are in play. Upgrading to ≥ 0.22.0 fixes it; on 0.21.1 the workaround is to put every workspace in the repo on the same React major.

## CLI

Run the local CLI after installing Core.

```bash
pnpm exec arkite-ui init                    # install deps, write theme CSS + setup helper
pnpm exec arkite-ui add                     # list whole-page recipes (with when / when not)
pnpm exec arkite-ui add crud-list-page      # copy one into src/pages/ — yours to edit
pnpm exec arkite-ui theme apply             # arkite.theme.json → CSS variables
```

A new project usually runs all three in order: `init` to wire the package up, `theme apply` once the brand is decided, `add` per page.

**`arkite.theme.json`** is how a project's brand stays reviewable — four values (`name`, `primary`, `accent`, `radius`) committed to the repo, everything else derived:

```json
{ "name": "acme", "primary": "#6a4dff", "accent": "#00b4d8", "radius": "0.5rem" }
```

Author it interactively in **Foundation → Theme Playground** (live preview, WCAG readouts), then `theme apply` to generate the CSS. Hand-copied CSS variables drift between projects; four values in a file diff.

The hex values above are an example brand, not the library's default. A project with no theme file gets the default theme; `init` no longer writes a brand color into new projects.

## Component reference

### UI Primitives

| Component                                  | Description                                                                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`                                   | 6 variants (primary, secondary, outline, ghost, destructive, link) plus deprecated `gradient` (= primary, removed in v1.0), sm/md/lg |
| `Input`                                    | Text input with addons, error state, sm/md/lg                                                                                        |
| `Textarea`                                 | Multi-line input with autoResize, sm/md/lg                                                                                           |
| `Badge`                                    | Status badges with sm/md sizes (default, success, warning, destructive, info)                                                        |
| `Select`                                   | Native select dropdown with icon and error state                                                                                     |
| `Checkbox` / `Radio` / `Toggle` / `Switch` | Selection controls                                                                                                                   |
| `Label`                                    | Form labels with required/optional indicators                                                                                        |
| `Avatar`                                   | Profile images with StatusDot integration and AvatarGroup                                                                            |
| `StatusDot`                                | Presence indicator (online/offline/busy/away) with pulse animation                                                                   |
| `Spinner`                                  | Loading indicator (sm/md/lg)                                                                                                         |
| `Kbd`                                      | Keyboard shortcut display (sm/md)                                                                                                    |
| `ViewToggle`                               | Table/card view mode switcher (sm/md)                                                                                                |

### Layout

| Component                     | Description                                              |
| ----------------------------- | -------------------------------------------------------- |
| `AdminLayout`                 | Full admin layout with sidebar, navbar, and content area |
| `Card`                        | Card with header, content, footer sub-components         |
| `Container`                   | Max-width content wrapper (sm/md/lg/xl/2xl/full)         |
| `Stack` / `HStack` / `VStack` | Flexbox layout utilities                                 |
| `Divider`                     | Visual separator with optional label                     |

### Navigation

| Component        | Description                                        |
| ---------------- | -------------------------------------------------- |
| `Sidebar`        | Collapsible sidebar with grouped navigation items  |
| `TenantSwitcher` | Dropdown for switching between tenants with search |
| `Navbar`         | Top navigation bar with brand and content areas    |
| `Breadcrumb`     | Path breadcrumbs with truncation                   |
| `Tabs`           | Tab navigation                                     |

### Data Display

| Component                | Description                                                           |
| ------------------------ | --------------------------------------------------------------------- |
| `DataTable`              | Table with sorting, pagination, loading states, custom cells          |
| `Table`                  | Composable table with `stickyHeader` and `stickyAction` columns       |
| `FilterBar`              | Responsive slot-based toolbar (search + filters + actions)            |
| `BulkActionBar`          | Floating overlay bar for bulk selection actions                       |
| `VirtualList`            | Virtualized scrolling for 10,000+ items (@tanstack/react-virtual)     |
| `InfiniteScroll`         | Cursor-based pagination with scroll detection                         |
| `StatCard` / `StatGroup` | Metrics display with trend indicators                                 |
| `EmptyState`             | Pre-configured empty states (no data, no results, error, 404/403/500) |
| `Calendar`               | Month view with date selection and constraints                        |
| `Timeline`               | Vertical timeline for audit logs and activity feeds                   |
| `Steps`                  | Step indicator for wizard flows                                       |

### Form

| Component     | Description                                                            |
| ------------- | ---------------------------------------------------------------------- |
| `Form`        | Context-based form with FormField, FormLabel, FormControl, FormMessage |
| `SearchInput` | Search field with debounce and clear button                            |
| `FileUpload`  | Drag-and-drop file upload with validation                              |
| `DatePicker`  | Date selection with calendar popover (sm/md/lg)                        |
| `Combobox`    | Searchable select with single/multi-select, tags, async (sm/md/lg)     |

### Feedback

| Component                       | Description                                                 |
| ------------------------------- | ----------------------------------------------------------- |
| `Modal`                         | Dialog with focus trap, portal rendering, escape to close   |
| `Drawer`                        | Slide-out panel (left, right, top, bottom)                  |
| `Toast`                         | Notification system with Zustand store (`useToast`)         |
| `ConfirmDialog`                 | Confirmation modal (destructive/warning variants)           |
| `DeleteConfirmDialog`           | Pre-configured destructive confirm with `itemName`          |
| `Alert`                         | Inline alert messages (info, success, warning, destructive) |
| `Progress` / `CircularProgress` | Progress bars (determinate, indeterminate, striped)         |
| `Skeleton`                      | Loading placeholders (text, avatar, card, table patterns)   |

### Overlay

| Component                   | Description                                        |
| --------------------------- | -------------------------------------------------- |
| `Popover`                   | Radix-based popover with arrow support             |
| `Tooltip` / `SimpleTooltip` | Radix-based tooltip with convenience wrapper       |
| `DropdownMenu`              | Full Radix dropdown with checkbox, radio, sub-menu |
| `CommandPalette`            | Cmd+K command palette (cmdk-based)                 |

### Actions

| Component       | Description                                     |
| --------------- | ----------------------------------------------- |
| `ActionButtons` | Grouped action buttons for page headers         |
| `Pagination`    | Page navigation with size selector              |
| `PageHeader`    | Page header with title, breadcrumb, and actions |
| `ErrorBoundary` | React error boundary with fallback UI           |

### Motion (Optional)

Requires `framer-motion` peer dependency.

| Component                | Description                             |
| ------------------------ | --------------------------------------- |
| `AnimatedModal`          | Modal with scale and fade animations    |
| `AnimatedDrawer`         | Slide-in drawer with spring transitions |
| `AnimatedToastContainer` | Animated toast notifications            |

## Usage Examples

### Admin Layout

```tsx
import { AdminLayout, type AdminNavGroup } from '@arkite-ui/core'

const navigation: AdminNavGroup[] = [
  {
    label: 'Overview',
    items: [{ path: '/dashboard', label: 'Dashboard' }],
  },
  {
    label: 'Data',
    items: [
      { path: '/sources', label: 'Sources' },
      { path: '/runs', label: 'Runs' },
    ],
  },
]

function App() {
  return (
    <AdminLayout
      currentPath={location.pathname}
      onNavigate={(path) => navigate(path)}
      navigation={navigation}
      brand={{ name: 'My App', shortName: 'M' }}
      user={{ name: 'John', email: 'john@example.com', roleLabel: 'Admin' }}
      onLogout={() => logout()}
    >
      <h1>Dashboard</h1>
    </AdminLayout>
  )
}
```

### Data Table

```tsx
import { DataTable, Badge } from '@arkite-ui/core'

const columns = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'status', header: 'Status', cell: (row) => <Badge>{row.status}</Badge> },
  { key: 'createdAt', header: 'Created', sortable: true },
]

<DataTable columns={columns} data={items} getRowKey={(row) => row.id} />
```

### Filter Bar + Bulk Actions

```tsx
import { FilterBar, FilterBarSearch, FilterBarFilters, FilterBarActions, BulkActionBar, Button } from '@arkite-ui/core'

<FilterBar>
  <FilterBarSearch value={search} onChange={setSearch} placeholder="Search users..." />
  <FilterBarFilters>
    <Select options={roles} value={role} onChange={setRole} />
  </FilterBarFilters>
  <FilterBarActions>
    <Button>Add User</Button>
  </FilterBarActions>
</FilterBar>

<BulkActionBar
  selectedCount={selected.length}
  onClear={() => setSelected([])}
>
  <Button variant="destructive" size="sm">Delete</Button>
</BulkActionBar>
```

### Toast Notifications

```tsx
import { useToast, ToastContainer } from '@arkite-ui/core'

function App() {
  const toast = useToast()

  return (
    <>
      <Button onClick={() => toast.success('Saved successfully')}>Save</Button>
      <ToastContainer position="top-right" />
    </>
  )
}
```

Error toasts in `catch` blocks are one line — register your app's error parser
once at startup, then pass the raw error:

```tsx
// app entry (once)
toast.configure({ formatError: getErrorMessage })

// every call site
try {
  await save()
} catch (err) {
  toast.fromError(err, { prefix: 'Failed to save' }) // title + parsed description
}
```

### Stats Dashboard

```tsx
import { StatGroup, StatCard } from '@arkite-ui/core'
import { Database, Activity } from 'lucide-react'
;<StatGroup columns={4}>
  <StatCard label="Total Sources" value="128" change="+12%" trend="up" icon={<Database />} />
  <StatCard label="Active Runs" value="24" trend="neutral" icon={<Activity />} />
</StatGroup>
```

## Theming

The default theme needs no setup: import `@arkite-ui/core/styles.css` and you have it — ink-colored primary on white, warm-grey neutrals, an ochre focus ring, a 2px corner radius, and cards separated by a border rather than a shadow. Light and dark.

### Built-in Presets

5 theme presets: **Default** (ink on white), **Violet** (Stripe-inspired purple, the previous default), **Neutral** (Zinc), **Ocean** (Blue), **Forest** (Green).

```tsx
import { applyTheme, themePresets } from '@arkite-ui/core'
applyTheme(themePresets.ocean)
```

`applyTheme` writes the light tokens as inline styles on `<html>`; call `applyDarkTheme` for dark mode. Presets carry colors and radius only — not the chart palette, and not shadows.

### Keeping the previous (violet) look

Import the violet stylesheet **after** the library styles. One line restores the colors, the 8px radius and the two chart colors that changed, in light and dark, with no JavaScript:

```css
@import '@arkite-ui/core/styles.css';
@import '@arkite-ui/core/themes/violet.css';
```

Imported before `styles.css` it has no effect. It does not bring back the card shadow — that is now a `Card` default, not a token: pass `shadow="sm"` where you want it. See [MIGRATION.md](./MIGRATION.md) for the full list of what changed.

### Custom Theme

```tsx
import { createTheme, applyTheme } from '@arkite-ui/core'

const myTheme = createTheme({
  primary: '#FF6B00',
  accent: '#00B4D8',
  radius: '0.75rem',
})

applyTheme(myTheme)
```

Foregrounds are picked by actual WCAG contrast (black or white, whichever contrasts more), so every generated pair meets AA (4.5:1) for any brand color — in light and dark mode alike.

`createTheme()` takes its neutrals (borders, muted surfaces, text) from the **Violet** preset, defaults `radius` to `0.5rem`, and sets the focus ring to `primary` — deepened where the brand color is under 3:1, with a `link` text color where it is under 4.5:1 as text (written in both modes, the other one equal to its primary). The same input always gives the same output, so a brand theme — including a committed `arkite-theme.css` — is not affected by changes to the default theme. v0.25.0 changed the output once on purpose; re-run `theme apply` (see [MIGRATION.md](./MIGRATION.md)).

## API Stability

The entire public API surface — every export, and every own-declared member of every Props type — is snapshotted in [`api-report.txt`](./api-report.txt) and enforced by a test. Any change to the surface fails CI until the snapshot is deliberately regenerated (`pnpm vitest run src/api-surface.test.ts -u`), which turns the API diff into a reviewable artifact in the merge request. Deprecations warn for at least one minor before removal; v1.0 removals ship with a codemod.

## Localization

All built-in strings — placeholders, empty states, pagination, calendar month/weekday names, and every aria-label — resolve through `LocaleProvider`. Ships with `enUS` (default) and `zhTW`:

```tsx
import { LocaleProvider, zhTW } from '@arkite-ui/core'
;<LocaleProvider locale={zhTW}>
  <App />
</LocaleProvider>
```

Partial locales fall back to English per key, and explicit component props always win over locale values.

### CSS Variables Override

Any token can be overridden in your own CSS, after the library styles. Colors are HSL triplets without the `hsl()` wrapper. The values below are an example brand, not the defaults:

```css
:root {
  --primary: 217 91% 45%;
  --ring: 217 91% 45%;
  --radius: 0.375rem;
  --status-online: 145 65% 42%;
  --status-offline: 220 9% 46%;
  --status-busy: 0 72% 51%;
  --status-away: 38 92% 50%;
}
```

## Project Structure

```
src/
├── components/       # All components (flat directory, 55+ components)
│   ├── button/       # Button.tsx, Button.test.tsx, index.ts
│   ├── sidebar/
│   └── ...
├── theme/            # Theme presets, createTheme, applyTheme, chart colors
├── styles/           # CSS variables, Tailwind layers, status/chart tokens
├── utils/            # cn() utility, breadcrumb helpers
├── stories/          # Storybook stories (by category) + MDX docs
├── tailwind-preset.ts
└── index.ts          # Public API barrel export
```

## Development

```bash
pnpm install             # Install dependencies
pnpm build               # Build the package (tsup)
pnpm dev                 # Watch mode
pnpm storybook           # Launch Storybook (http://localhost:6006)
pnpm test                # Run unit tests
pnpm test:watch          # Tests in watch mode
pnpm test:coverage       # Tests with coverage report
pnpm lint                # Lint source code
pnpm typecheck           # Type check
pnpm size                # Check bundle size budget
pnpm clean               # Clean dist/
```

## Contributing

Check the [release history](https://github.com/foson-co/arkite-ui/blob/main/CHANGELOG.md) or [report a bug](https://github.com/foson-co/arkite-ui/issues).

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup, code style, and PR process.

## About

Arkite UI is built and maintained by **[Foson](https://foson.co)**, a Taiwan-based software company, and powers the admin panels of the Ark product family. Follow the project on [GitHub](https://github.com/foson-co/arkite-ui) or try the [live starter demo](https://starter.foson.co).

> **Disambiguation:** Arkite UI (this project, by Foson) is not affiliated with Arkite NV ([arkite.com](https://arkite.com)), the industrial operator-guidance platform.

## License

[MIT](./LICENSE)
