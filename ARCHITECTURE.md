# Architecture

This document describes the architecture and design decisions behind Arkite UI.

## Core Principle

**Arkite UI is a pure UI component library.** It contains no business logic, no auth, no data fetching, and no domain knowledge. Every component must be reusable across multiple projects.

```
┌─────────────────────────────────────────────────┐
│  Project App (e.g. @ark-crm/web)                │
│  ├── Routes, pages, business logic              │
│  ├── @ark-crm/auth  (auth store, RBAC)          │
│  ├── @ark-crm/api   (API clients, hooks)        │
│  └── @arkite-ui/core     (pure UI components) ◀──────│── This library
└─────────────────────────────────────────────────┘
```

## Package Exports

```json
{
  ".": "Components + theme (ESM/CJS + types)",
  "./styles.css": "CSS variables + Tailwind layers",
  "./themes/violet.css": "Opt-in stylesheet: the previous default theme (variables only)",
  "./tailwind": "Tailwind preset (ESM/CJS + types)"
}
```

## Directory Structure

```
src/
├── components/           # All 55+ components
│   └── <name>/
│       ├── <Name>.tsx    # Component implementation
│       ├── <Name>.test.tsx  # Unit tests
│       └── index.ts      # Barrel export
├── theme/
│   ├── presets.ts        # 5 built-in theme presets
│   ├── create-theme.ts   # createTheme() from brand colors
│   ├── apply-theme.ts    # applyTheme(), themeToCSS()
│   ├── chart-colors.ts   # Chart color tokens + JS exports
│   └── index.ts
├── styles/
│   ├── index.css         # CSS variables, @theme, @custom-variant, @utility
│   └── themes/violet.css # Violet preset as CSS; held to presets.ts by a test
├── utils/
│   ├── cn.ts             # clsx + tailwind-merge helper
│   └── breadcrumb.ts     # Breadcrumb path utilities
├── stories/              # Storybook stories + MDX docs
│   ├── docs/             # MDX documentation pages
│   ├── primitives/
│   ├── layout/
│   ├── navigation/
│   ├── data-display/
│   ├── form/
│   ├── feedback/
│   └── overlay/
├── tailwind-preset.ts    # Tailwind v4 preset with CSS variables
└── index.ts              # Public API barrel export
```

## Component Categories

### Primitives (14)

Button, Input, Textarea, Badge, Select, Checkbox, Radio, Toggle, Switch, Avatar, StatusDot, Spinner, Kbd, Label, ViewToggle

### Layout (5)

AdminLayout, Card, Container, Stack (HStack/VStack), Divider

### Navigation (5)

Sidebar, TenantSwitcher, Navbar, Breadcrumb, Tabs

### Data Display (11)

DataTable, Table, FilterBar, BulkActionBar, VirtualList, InfiniteScroll, StatCard/StatGroup, EmptyState, Calendar, Timeline, Steps

### Form (5)

Form (context-based), SearchInput, FileUpload, DatePicker, Combobox

### Feedback (8)

Modal, Drawer, Toast, ConfirmDialog, DeleteConfirmDialog, Alert, Progress/CircularProgress, Skeleton

### Overlay (4)

Popover, Tooltip, DropdownMenu, CommandPalette

### Motion (3, optional)

AnimatedModal, AnimatedDrawer, AnimatedToastContainer

## Design Decisions

### Tailwind CSS v4 (CSS-First)

We migrated from Tailwind v3 config-file approach to v4's CSS-first configuration using `@theme`, `@custom-variant`, and `@utility` directives. All design tokens are defined as CSS variables in `src/styles/index.css`.

### Density System

All interactive components share a consistent sizing scale:

| Size | Height      | Font      | Padding |
| ---- | ----------- | --------- | ------- |
| `sm` | 32px (h-8)  | text-sm   | px-3    |
| `md` | 40px (h-10) | text-sm   | px-4    |
| `lg` | 48px (h-12) | text-base | px-5    |

### Status Color Tokens

Semantic status colors are defined as CSS variables for consistent usage:

```css
:root {
  --status-online: 145 65% 42%; /* Green */
  --status-offline: 220 9% 46%; /* Gray */
  --status-busy: 0 72% 51%; /* Red */
  --status-away: 38 92% 50%; /* Amber */
}
```

Used by `StatusDot`, `Avatar`, and available as `bg-status-*` Tailwind utilities.

### Theme System

Themes are collections of HSL CSS variable values. The library provides:

- **5 presets:** Default (ink on white, ochre focus ring, 2px radius), Violet (Stripe-inspired purple; the previous default, also shipped as `@arkite-ui/core/themes/violet.css`), Neutral (Zinc), Ocean (Blue), Forest (Green)
- **`createTheme()`:** Generate a full theme from primary + accent hex colors, on top of the Violet preset's neutrals (pinned so brand themes do not move when the default does)
- **`applyTheme()`:** Apply theme at runtime by setting CSS variables
- **`themeToCSS()`:** Serialize theme to CSS string for SSR/static

### forwardRef + Props Spreading

All primitive components use `React.forwardRef` and spread `...props` to allow full HTML attribute passthrough. This ensures consumers can add `data-*` attributes, event handlers, and ARIA attributes without workarounds.

### No Internal State Management

Components are controlled or uncontrolled — they never manage global state. The only exception is `Toast`, which uses a Zustand store for cross-component notification dispatching.

### Optional Peer Dependencies

`framer-motion` is an optional peer dependency. Motion components (`AnimatedModal`, `AnimatedDrawer`, `AnimatedToastContainer`) are exported from a separate entry point `@arkite-ui/core/motion` to avoid polluting the main bundle. Non-animated equivalents exist for all motion components.

## Build & Bundle

- **Bundler:** tsup (ESM + CJS + DTS)
- **Entry Points:** five public ones, built by four tsup configs: the component entries as ESM, the same entries as CJS, the two shared-state modules as CJS (`dist/shared/`), and the pure-data entries without the `"use client"` banner.

  | Entry                    | Import                     | Contents                                              | Banner         |
  | ------------------------ | -------------------------- | ----------------------------------------------------- | -------------- |
  | `src/index.ts`           | `@arkite-ui/core`          | Every component, hook, and the theme system           | `"use client"` |
  | `src/motion.ts`          | `@arkite-ui/core/motion`   | Animated overlay variants (needs `framer-motion`)     | `"use client"` |
  | `src/tailwind-preset.ts` | `@arkite-ui/core/tailwind` | Tailwind v4 preset                                    | —              |
  | `src/tokens/index.ts`    | `@arkite-ui/core/tokens`   | Raw token values, framework-agnostic                  | —              |
  | `src/theme/index.ts`     | `@arkite-ui/core/theme`    | `createTheme`/`themeToCSS`/`parseThemeFile`, no React | —              |

  The banner split is load-bearing: a `"use client"` banner on the pure-data entries would turn token values into client references and break Server Component imports. `theme` exists separately from `index` so the `theme apply` CLI and build scripts can generate CSS in plain Node, where resolving the React entry would require `react` on the path.

- **ESM layout — one module per component:** the ESM config takes `src/index.ts`, `src/motion.ts`, `src/theme/index.ts`, `src/locale/index.ts`, `src/utils/cn.ts` and every `src/components/*/index.ts` as entries, with code splitting. `dist/index.js` and `dist/motion.js` come out as re-exports only; the implementation lives in `dist/chunk-*.js`, and `dist/components/<name>/index.js` exists to force a module boundary per component. All of it carries `"use client"`. Only the five entry points above are in `exports` — everything else under `dist/` is internal, and chunk names are content hashes: stable for the same source, different whenever the content changes, so with any release. A re-export added to `src/index.ts` from a module that is not an entry gets inlined into `dist/index.js` and evaluated by every consumer, so new re-export sources outside `src/components/*` must be added to the entry list in `tsup.config.ts`.
- **CJS layout — one file per entry, plus shared-state files:** `dist/index.cjs` and `dist/motion.cjs` are one bundle each, not one per component — esbuild cannot split CJS, and per-component CJS entries would each carry their own copy of every context and of the deprecation ledger. The same problem exists between the two entries: a module bundled into both exists twice at run time. So every module that holds module-level state _and_ is reachable from both entries is built once into `dist/shared/` (`locale.cjs` for the `LocaleContext`, `toast-store.cjs` for the zustand toast store), and an esbuild `onResolve` plugin makes `index.cjs` and `motion.cjs` `require('./shared/…')` instead of bundling the source. One file per module, not one merged file: `src/index.ts` re-exports `./locale` with `export *`, and a merged file would leak the store's names into the public API. `dist/shared/` is internal and not in `exports`. `motion.cjs` deliberately does not `require('./index.cjs')` — that would make every optional peer of the main entry mandatory for `./motion`. A new stateful module shared by both entries must be added to `cjsSharedState` in `tsup.config.ts`. Declarations are emitted for the public entries only.
- **Tree-shaking:** consumers import by name from `@arkite-ui/core`; their bundler drops every component module they do not use and places a lazily loaded route's components (and the Radix code behind them) in that route's chunk — measured with Rollup (Vite) and webpack (Next.js); esbuild's own bundler tree-shakes the same way but did not move a lazy route's Radix out of the entry. This relies on two things together: the per-component ESM modules, and `"sideEffects": ["*.css"]` in `package.json`. `sideEffects` only lets a bundler drop whole unused _modules_ — while every component lived in one `index.js` the declaration had nothing to act on, and importing `Button` alone shipped the entire library.
- **Side effects:** only CSS files are marked as side effects. The declaration is load-bearing: without it every re-export in `dist/index.js` is loaded again.
- **Size gates:** two, with different jobs.
  - `pnpm verify:treeshake` (CI job `treeshake`, every MR and `main`) packs the tarball and bundles consumer-shaped fixtures against it with Vite, judging by Rollup's chunk graph. Budgets in gzip bytes, React external: an entry importing only `Button` ≤ 15,000 and free of Radix, floating-ui, cmdk, TanStack, framer-motion and zustand; the same entry plus a `React.lazy` route ≤ 16,000 with the route's Radix outside the entry; the whole library ≤ 87,000; `@arkite-ui/core/motion` ≤ 16,600. It also checks, for every runtime export, which optional peers it pulls in against the committed `bundle-isolation.txt` and the gzip size of its own static closure (peers external) against the committed `bundle-sizes.txt`, within max(1,000 B, 10%) either way, and the published shape (`exports`, `sideEffects`, resolvable imports, `"use client"` placement, `dist/index.js` being re-exports only, deep imports rejected). Its one scenario without a bundler, `cjs-shared-state`, `require`s `.` and `./motion` in plain Node with jsdom and fails unless a `toast()` from one shows in the `AnimatedToastContainer` of the other, `LocaleProvider` reaches motion components, `motion.cjs` creates no context or store of its own, and `require()` and `import()` expose the same export names (for `.`, exactly the runtime exports in `api-report.txt`).
  - `pnpm size` (size-limit) covers the three single-file pure-data entries: `tailwind-preset.js` < 10 kB, `tokens.js` < 5 kB, `theme.js` < 10 kB. It no longer measures `dist/index.js` or `dist/motion.js`: those are re-export shells whose own size says nothing.

## Testing Strategy

- **Unit tests:** Vitest + @testing-library/react (617 tests, 61 files)
- **Computed styles:** a real-browser Vitest project (`style-browser`, Chromium) reads computed radius, shadow and token values with the library stylesheet loaded; runs in CI next to `keyboard-browser`
- **Visual regression:** none automated. Chromatic was wired up but never ran and was removed on 2026-08-15 (see `ROADMAP.md`); visual changes are reviewed on the Storybook site
- **Accessibility:** Storybook addon-a11y (error-based mode)
- **Bundle size:** tree-shaking gate (`pnpm verify:treeshake`) and size-limit (`pnpm size`) on every push

## CI/CD Pipeline

```
Push/MR → lint → typecheck → test → keyboard:browser → smoke:next → size → treeshake → changeset:check
          + React 19 matrix: typecheck:react19 → test:react19
main    → the above, plus keyboard:browser:react19
Tag     → build → build-storybook → pages (deploy) → publish:gitlab → publish:npm (manual)
```

## Dependencies

### Runtime (bundled)

- `clsx`, `tailwind-merge`

### Peer (not bundled)

- `react`, `react-dom` (^18 || ^19)
- `tailwindcss` (^4)
- `zustand` (^5)
- `lucide-react` (^0.400)
- `@radix-ui/react-dropdown-menu`, `@radix-ui/react-popover`, `@radix-ui/react-tooltip` (optional)
- `@tanstack/react-virtual` (optional)
- `cmdk` (optional)
- `framer-motion` (^10 || ^11 || ^12, optional — used by `@arkite-ui/core/motion`)
