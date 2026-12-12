---
name: arkite-ui
description: Build, theme, or review React interfaces using @arkite-ui/core. Use for Arkite recipes, product DESIGN.md, theme adoption, and browser checks of responsive layouts, forms, and overlays.
---

# Arkite UI

## Choose the right reference

1. Check the lockfile or installed package for the resolved Arkite version. Read its bundled `DESIGN.md` and consult `llms.txt` or `llms-full.txt` for the exports and recipe that apply. Use [public docs](https://ui.foson.co/llms.txt) for discovery and check the installed exports before using an API.
2. Read the product's `DESIGN.md` and inspect the closest existing page. Preserve its task flow, information density, terminology, and states. Treat other products as references for design principles.
3. Use Arkite components and semantic tokens. Apply selected theme values with `arkite.theme.json` and the project's version of the theme CLI. Apply layout and density decisions in the page, and ensure any portalled overlay receives the intended theme.

## Review the changed surface

- If Playwright MCP or the project's browser harness is available, capture the affected route at the relevant desktop and mobile widths. Check overflow at the page and container levels. Exercise the actual filters, forms, keyboard navigation, and error recovery that changed.
- For a visual review, compare against the existing product or design reference. Flag wrappers, badges, copy or motion that get in the way of finding information or completing the task.
- For a review report, cite the screen or file, the observed behavior, the consequence for the user, and the smallest fix. Include the viewport and any interaction that reproduces it. State which expected behaviors still need browser or device verification.
