---
'@arkite-ui/core': patch
---

Docs: the deprecated JS preset and nested `--radius` overrides ([#8](https://github.com/foson-co/arkite-ui/issues/8)). `DESIGN.md` (and `llms-full.txt`) said overriding `--radius` on a nested element never changes `rounded-lg` / `rounded-md` / `rounded-sm`. That holds with `styles.css`. With only the deprecated preset (`@config "@arkite-ui/core/tailwind"`, no `styles.css`), Tailwind writes `var(--radius)` into those utilities, so a nested override does change them. `DESIGN.md`, the README and the Theme System docs now say so; the README also marks the preset as deprecated and notes that it defines no token values.

No change to the preset, `styles.css` or any other output. Setting `--radius` on `:root` gives the same corners either way.
