---
'@arkite-ui/core': patch
---

Bundle size budget: the whole-library budget enforced in CI (every export bundled at once, React and peers excluded) is raised by 10 kB to 87 kB gzip, and the README and `DESIGN.md` say so. It was 98% used at 0.26.0 (75.6 kB); the new limit follows a written rule (see `CONTRIBUTING.md`, Bundle Size Budget) instead of being raised inside a feature change. Nothing a consumer ships changes: no runtime code, export or type changes.

The gate now also records each export's own size in `bundle-sizes.txt` and fails when one moves by more than max(1 kB, 10%), so a single component getting heavier is caught even while the whole-library total has headroom.
