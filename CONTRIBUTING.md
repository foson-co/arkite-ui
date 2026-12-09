# Contributing to Arkite UI

Thanks for your interest in contributing! Here's how to get started.

## Design Principle

Arkite UI is a **pure UI component library**. We do not include business logic, auth stores, permission hooks, or domain-specific behavior. Every component must be reusable across multiple projects without modification.

## Development Setup

```bash
git clone git@gitlab.com:foson.co/arkite-ui.git
cd arkite-ui
pnpm install
pnpm storybook       # Preview components at http://localhost:6006
```

## Scripts

| Command                 | Description                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm dev`              | Watch mode (rebuild on change)                                                           |
| `pnpm build`            | Production build (tsup)                                                                  |
| `pnpm storybook`        | Launch Storybook                                                                         |
| `pnpm test`             | Run unit tests (412 tests)                                                               |
| `pnpm test:watch`       | Tests in watch mode                                                                      |
| `pnpm test:coverage`    | Tests with coverage report                                                               |
| `pnpm lint`             | Lint source code (ESLint 9)                                                              |
| `pnpm typecheck`        | TypeScript type check                                                                    |
| `pnpm size`             | Check bundle size budget                                                                 |
| `pnpm verify:treeshake` | Build, pack, run the tree-shaking gate                                                   |
| `pnpm ci:react19`       | Run CI's React 19 jobs (typecheck, unit, keyboard + style browser) in a scratch worktree |
| `pnpm changeset`        | Add a changeset for your MR                                                              |

## Adding a New Component

1. Create a directory under `src/components/<component-name>/`
2. Create the component file (e.g., `MyComponent.tsx`) and an `index.ts` barrel export
3. Add JSDoc comment on the exported component function
4. Export from `src/index.ts`
5. Add a Storybook story under `src/stories/<category>/`
6. Add unit tests (`MyComponent.test.tsx`)
7. Add a changeset: `pnpm changeset`

### Component Checklist

- [ ] Uses `forwardRef` for DOM element forwarding
- [ ] Accepts `className` prop merged via `cn()` helper
- [ ] Spreads `...props` for HTML attribute passthrough
- [ ] Follows density system for interactive components (sm=h-8, md=h-10, lg=h-12)
- [ ] Has JSDoc on the exported component
- [ ] Has unit tests
- [ ] Has Storybook story with controls

## Adding a Recipe

Recipes are whole-page compositions under `src/stories/recipes/`. Unlike a component, one is **shipped as source you install** (`npx arkite-ui add <name>`), so it carries an extra obligation: an entry in `registry.json`.

1. `MyPage.demo.tsx` — the page itself, importing from `'../../index'` (the `add` CLI rewrites that to the package name; `registry.json → install.importRewrite` is the only transform, so don't invent other repo-relative imports)
2. `MyPage.stories.tsx` + `MyPage.mdx` — same as any story, plus the "Key decisions" prose that explains _why_ the pieces fit
3. Add it to `src/stories/recipes/Overview.mdx` (both tables)
4. **Add an entry to `registry.json`** — `name`, `title`, `summary`, `when`, `notWhen`, `uses`, `files`, `docs`

`when` / `notWhen` are the fields that matter most: they are what an agent selects on, and `notWhen` should name the recipe or component to use instead. `uses` must list exactly what the demo imports from the library.

`src/registry.test.ts` enforces all of it — a drifted `uses` list, a missing file, or a demo with no registry entry fails CI. That is deliberate: the registry feeds `llms.txt`, so a stale entry teaches a wrong pattern to every consumer at once, with authority.

## CLI

`cli/init.mjs` is the bin entry and dispatches subcommands (`init`, `add`, `theme`), each in its own module. Two rules:

- **Never re-implement library logic in the CLI.** `theme apply` imports `dist/theme.js` rather than deriving colors itself; a second implementation drifts the first time a token changes.
- **Anything reading `dist/` needs a build**, and CI's `test` job runs before `build`. `src/cli/theme.test.ts` therefore skips loudly (`describe.skipIf`) rather than silently passing, with the real logic covered build-free in `src/theme/theme-file.test.ts`. `src/cli/add.test.ts` needs no build (plain files), so it always runs.

## Code Style

- TypeScript strict mode
- ESLint 9 flat config with `react-hooks` and `jsx-a11y`
- Tailwind CSS v4 utility classes via `cn()` helper
- HSL CSS Variables for theming (see `src/styles/index.css`)
- `forwardRef` for all primitive components
- Export types alongside components

## Density System

All interactive components follow a consistent sizing pattern:

| Size | Height        | Usage                     |
| ---- | ------------- | ------------------------- |
| `sm` | `h-8` (32px)  | Compact UIs, table cells  |
| `md` | `h-10` (40px) | Default                   |
| `lg` | `h-12` (48px) | Touch targets, hero forms |

Components using density: Button, Input, Select, SearchInput, Combobox, DatePicker, Textarea.

## Testing

We use **Vitest + @testing-library/react**. Tests live next to their component files:

```
src/components/button/
├── Button.tsx
├── Button.test.tsx
└── index.ts
```

Run tests: `pnpm test`

### What to Test

- Rendering with default props
- All variants/sizes render correctly
- User interactions (click, type, toggle)
- Accessibility (roles, aria attributes, keyboard)
- Edge cases (empty state, error state, disabled)

## Changesets

We use [changesets](https://github.com/changesets/changesets) for versioning. **Every MR that changes the public API must include a changeset.**

```bash
# Add a changeset (interactive prompt)
pnpm changeset

# This creates a file in .changeset/ describing the change
# Commit it with your MR
```

CI will warn if a merge request is missing a changeset.

### Changeset Types

- `major` — Breaking changes (removed exports, renamed props)
- `minor` — New features (new components, new props)
- `patch` — Bug fixes, internal refactors

## Release & Sync Process

This is the agreed team process — every release follows it, in this order.

### 1. Sync happens _before_ release, not after

A library change is not "done" when the code merges. Each change ships **in the same MR** with:

- Tests covering the new behavior
- A Storybook story demonstrating it (real-scenario stories, not prop dumps)
- `DESIGN.md` updated when the change affects component-selection rules
- A changeset (see above)

`llms.txt` / `llms-full.txt` and the API snapshot regenerate automatically during build/release — never edit them by hand.

The bar: when someone asks "does Storybook/starter need updating for this release?", the correct answer is "already done".

### 2. Changes are consumer-evidence-driven

New props/components come from observed consumer pain (grep audits, lint-exemption clusters, feedback docs from consuming projects) — not speculation. Fix the library upstream instead of documenting workarounds downstream. Each release's CHANGELOG notes **which consumer workarounds it retires**, so consumers know what to delete.

### 3. Cutting a release — two commands

Before opening the release MR, run what CI runs — including the React 19 matrix, which rewrites `package.json` and therefore never runs in your working tree: `pnpm ci:react19` (0.26.0: `test:react19` failed only on GitLab because React 19.2 renders `useId` as `_r_5_`; `keyboard:browser:react19` runs on `main` only, so this is the only pre-merge check of it).

```bash
pnpm release:cut      # changeset version → regenerate llms docs → commit → tag → push to GitLab
# …wait for the tag pipeline's publish:npmjs to stage the version on npm…
pnpm release:finish   # approve (2FA) → confirm installable → GitHub mirror → starter canary → verify sites
```

npm publishing is **staged** (Trusted Publishing / OIDC): the tag pipeline can only put the version in npm's staging area, and it goes live when an `arkite-ui` org owner approves it with 2FA. Everything public therefore waits for that approval: `release:cut` pushes to GitLab only, and `release:finish` pushes the GitHub mirror (`foson-co/arkite-ui`, which redeploys ui.foson.co) **only after** `npm view` confirms the new version is installable. If the staged build is wrong, run `pnpm release:finish --reject` instead — GitHub, the starter and the sites stay untouched; fix on `main` and cut the next patch (never reuse a version number).

`release:finish` logs in to npm only if needed and logs out at the end (no token left in `~/.npmrc`), pushes to GitHub with the `daith` gh account for that command only, and is safe to re-run: steps already done are skipped. Never publish to npm manually.

### 4. Starter canary (built into `release:finish`)

After **every** release, `arkite-admin-starter` bumps to the new version, passes lint / format / typecheck / test / audit / build, and only then pushes to `main`, which redeploys starter.foson.co. The starter is our first consumer — it surfaces upgrade regressions before real consumers hit them (this is how the 0.14.1 bare-`Table` hover regression was caught). A release is not complete until the canary is green. This used to be a manual step and was skipped at least once (the starter went 0.21.1 → 0.23.0 without a 0.22.0 canary); `release:finish` makes it part of the release. If the canary fails, the script stops and leaves the starter worktree for inspection — the npm version is already live, so the fix ships as the next patch.

### 5. Public-facing links

Anything public (README, docs, npm metadata, articles) links to **github.com/foson-co/arkite-ui** and **ui.foson.co** — never to GitLab. GitLab is the private source of truth and CI; GitHub is the public front door.

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` new feature
- `fix:` bug fix
- `refactor:` code refactoring
- `docs:` documentation
- `test:` test changes
- `chore:` maintenance

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with tests
3. Add a changeset: `pnpm changeset`
4. Ensure `pnpm lint && pnpm typecheck && pnpm test` pass
5. Open a merge request on GitLab
6. CI runs lint, typecheck, test, format, audit, the browser projects (keyboard and computed styles), the Next.js smoke test, the React 19 matrix, size check, the tree-shaking gate, and changeset check. There is no automated visual regression — Chromatic was removed on 2026-08-15 (see `ROADMAP.md`)

## Bundle Size Budget

Two gates run on every merge request.

**Tree-shaking gate** — `pnpm verify:treeshake` (CI job `treeshake`). It packs the tarball, bundles consumer-shaped fixtures against it with Vite and checks what a consumer actually ships (gzip bytes, React excluded):

| Scenario                                            | Budget                                                                                  |
| --------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Entry imports only `Button`                         | ≤ 15,000, and no Radix / floating-ui / cmdk / TanStack / framer-motion / zustand module |
| Same entry plus a `React.lazy` route using overlays | ≤ 16,000, with the route's Radix outside the entry                                      |
| The whole library                                   | ≤ 87,000                                                                                |
| `@arkite-ui/core/motion`                            | ≤ 16,600                                                                                |

It also records which optional peer each export pulls in, in `bundle-isolation.txt`. If your change makes an export depend on an optional peer on purpose (a new component built on `Popover`, say), the gate fails until you regenerate the snapshot and commit the diff — never edit the file by hand:

```bash
pnpm build && node scripts/verify-tree-shaking.mjs --update-snapshot
```

An unexpected line in that diff means a shared module started importing the peer, and every consumer of the listed exports now ships it. Fix the import instead of accepting the snapshot.

It also records what each export costs on its own, in `bundle-sizes.txt` (scenario `export-sizes`). Every runtime export in `api-report.txt` gets an entry `export { X } from '@arkite-ui/core'`; all of them are bundled in one build with everything but `@arkite-ui/core`, `clsx` and `tailwind-merge` external, and the recorded number is the gzip size of that entry's static closure — what a consumer who imports only `X` pays for the library's own code. The gate fails when an export moves by more than max(1,000 B, 10% of its recorded size), in either direction: growth needs review, and a shrink means the snapshot is stale. When the change is intended, regenerate the snapshot and explain the diff in the merge request — never edit the file by hand:

```bash
pnpm build && node scripts/verify-tree-shaking.mjs --scenario export-sizes --update-snapshot
```

`--update-snapshot` without `--scenario` rewrites both `bundle-isolation.txt` and `bundle-sizes.txt`. A large unexpected increase in the `bundle-sizes.txt` diff means a new import pulled something heavy into the export (often through a shared module, so several exports move together). Fix the import instead of accepting the snapshot. A merge request that upgrades Vite or Rollup should expect to regenerate the snapshot, since chunk splitting may change. When verifying an older tarball with `--source`, the snapshots and `api-report.txt` come from the working tree, not the tarball, so select only the scenarios you need with `--scenario`.

The same gate has one scenario that is not about size, `cjs-shared-state`. CommonJS output cannot be code-split, so a module bundled into both `dist/index.cjs` and `dist/motion.cjs` exists twice at run time — for a React context or a store that means two instances, and `toast()` from `@arkite-ui/core` never showing in `AnimatedToastContainer` from `@arkite-ui/core/motion`. The scenario `require`s both entries in plain Node (jsdom) and fails when that happens. If you add a module with module-level state (`createContext`, a zustand store, a module-level `let`) that both `src/index.ts` and `src/motion.ts` reach, add it to `cjsSharedState` in `tsup.config.ts` so it is built once under `dist/shared/`.

**size-limit** — `pnpm size`, for the single-file pure-data entries:

- `dist/tailwind-preset.js` < 10 kB
- `dist/tokens.js` < 5 kB
- `dist/theme.js` < 10 kB

`dist/index.js` has no budget of its own: it only re-exports, and must stay that way. If you re-export from a module outside `src/components/*` in `src/index.ts`, add that module to the ESM entry list in `tsup.config.ts`, or the gate fails because its code was inlined into `dist/index.js`.

If your changes exceed a budget, consider:

- Keeping optional-peer imports inside the component that needs them, not in shared utilities
- Lazy-loading heavy components
- Moving optional features behind peer dependencies

### What the whole-library budget is for

The whole-library scenario (`full`, `export * from '@arkite-ui/core'`, everything but `clsx` and `tailwind-merge` external) bundles every export at once. It protects two things:

- **The cost when tree-shaking fails** — a consumer whose bundler cannot drop unused modules (or who really uses everything) pays this number. It is the worst case the README promises.
- **The library's growth trend** — it moves with every component and feature added, so it shows how fast the library is getting heavier across releases.

It is **not** what catches one component getting heavier: an export growing by a few kilobytes barely moves the total while there is headroom. That is the job of the per-export snapshot (`bundle-sizes.txt`, described above), whatever the remaining headroom.

The limit is re-set by a rule, not when a feature hits it:

- Before each release, compare the gate's `full` measurement with the limit. If it is above 90% of the limit, the next minor's planning opens a dedicated change that sets the new limit to `ceil(measured × 1.15 / 1000) × 1000` gzip bytes (for example, 75,619 → 87,000).
- A feature merge request never changes `LIMITS` in `scripts/verify-tree-shaking.mjs`. If it does not fit, slim it down or wait for the dedicated change.
- The same rule applies to `motion` (`@arkite-ui/core/motion`). It does not apply to the `Button`-only and lazy-route budgets: those are what a consumer's entry costs, and must not grow with the number of components.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
