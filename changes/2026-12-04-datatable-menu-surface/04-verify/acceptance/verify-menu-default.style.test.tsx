/**
 * Independent acceptance tests (verifier, round 01) — default stylesheet.
 * AC-01, AC-02, AC-04 of changes/2026-12-04-datatable-menu-surface.
 * Run with ./run-acceptance.sh.
 */
import { menuSuite } from './menu-suite'

menuSuite('styles.css', [
  { name: 'light', card: [255, 255, 255] },
  { name: 'dark', setup: (root) => root.classList.add('dark') },
  {
    // A consumer theme whose card is nothing like the page: dark card with
    // light text on a light page with dark text. Inheriting the page's text
    // colour would be unreadable here; only the card's own pair works.
    name: 'custom theme (dark card on a light page)',
    setup: (root) => {
      root.style.setProperty('--card', '222 47% 11%')
      root.style.setProperty('--card-foreground', '210 40% 98%')
      root.style.setProperty('--muted-foreground', '215 20% 65%')
    },
  },
])
