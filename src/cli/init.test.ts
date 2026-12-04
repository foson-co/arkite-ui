import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

/**
 * Smoke test for the init CLI. The install list once silently referenced
 * the pre-rename package name for a month — this pins the CLI's actual
 * behavior: right packages, right files, right contents. `--dry-run`
 * skips the network install; everything else runs for real in a temp dir.
 */

const CLI = resolve(__dirname, '../../cli/init.mjs')

/** Drops block and line comments — enough for the two templates init writes. */
function stripComments(source: string) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
}

describe('init CLI (smoke)', () => {
  let dir: string
  let output: string

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'arkite-init-'))
    output = execFileSync('node', [CLI, 'init', '--dry-run', '--pm', 'pnpm'], {
      cwd: dir,
      encoding: 'utf-8',
    })
  })

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  it('installs the current package name and required peers', () => {
    expect(output).toContain('pnpm add')
    expect(output).toContain('@arkite-ui/core')
    expect(output).toContain('zustand')
    expect(output).toContain('lucide-react')
    expect(output).toContain('tailwindcss@^4')
    expect(output).not.toContain('@arkite/ui')
  })

  it('writes the theme CSS importing the current package', () => {
    const css = readFileSync(join(dir, 'src/styles/arkite.css'), 'utf-8')
    expect(css).toContain('@import "tailwindcss"')
    expect(css).toContain('@import "@arkite-ui/core/styles.css"')
    expect(css).not.toContain('@arkite/ui')
  })

  it('writes the brand theme helper as a commented-out example', () => {
    const theme = readFileSync(join(dir, 'src/lib/theme.ts'), 'utf-8')
    expect(theme).toContain("from '@arkite-ui/core'")
    expect(theme).toContain('createTheme')
    expect(theme).not.toContain('@arkite/ui')

    // Nothing runs until the user opts in: an uncommented createTheme() here
    // would repaint every new project over the library's default theme.
    expect(stripComments(theme).trim()).toBe('export {}')
  })

  it('does not pin a theme: no generated file carries the old violet values', () => {
    for (const file of ['src/styles/arkite.css', 'src/lib/theme.ts']) {
      const content = readFileSync(join(dir, file), 'utf-8')
      for (const pinned of ['#635bff', '#00d4aa', '250 100% 65%']) {
        expect(content.toLowerCase(), `${file} contains ${pinned}`).not.toContain(pinned)
      }
      expect(stripComments(content), `${file} calls createTheme outside a comment`).not.toContain(
        'createTheme('
      )
    }
  })

  it('points the CSS file at the violet preset and the theme file workflow', () => {
    const css = readFileSync(join(dir, 'src/styles/arkite.css'), 'utf-8')
    expect(css).toContain('@arkite-ui/core/themes/violet.css')
    expect(css).toContain('arkite.theme.json')
    // The only live rules are the three imports; the pointers stay comments.
    expect(stripComments(css).match(/@import/g)).toHaveLength(3)
  })

  it('is idempotent — a second run skips existing files and still exits 0', () => {
    const second = execFileSync('node', [CLI, 'init', '--dry-run', '--pm', 'pnpm'], {
      cwd: dir,
      encoding: 'utf-8',
    })
    expect(second).toContain('already exists, skipping')
    expect(existsSync(join(dir, 'src/styles/arkite.css'))).toBe(true)
  })

  it('prints help and exits 0 for unknown commands', () => {
    const help = execFileSync('node', [CLI], { cwd: dir, encoding: 'utf-8' })
    expect(help).toContain('@arkite-ui/core CLI')
    expect(help).toContain('init')
  })
})
