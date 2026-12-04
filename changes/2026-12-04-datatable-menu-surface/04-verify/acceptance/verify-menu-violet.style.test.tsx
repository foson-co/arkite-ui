/**
 * Independent acceptance tests (verifier, round 01) — default stylesheet
 * followed by themes/violet.css (the documented order).
 * AC-01, AC-02, AC-04 of changes/2026-12-04-datatable-menu-surface.
 * Run with ./run-acceptance.sh.
 */
import { expect, it } from 'vitest'
import '../styles/themes/violet.css'
import { menuSuite } from './menu-suite'

it('violet.css is the active theme', () => {
  expect(getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()).toBe(
    '250 100% 65%'
  )
})

menuSuite('styles.css + themes/violet.css', [
  { name: 'light' },
  { name: 'dark', setup: (root) => root.classList.add('dark') },
])
