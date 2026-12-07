import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { themeFileToCSSBaseline } from '../theme/__fixtures__/create-theme-0.23.1'

/**
 * Smoke test for `arkite-ui theme apply`.
 *
 * The CLI generates through the built `dist/theme.js` on purpose — sharing the
 * library's color derivation instead of re-implementing it — so this suite
 * needs a build. The generation logic itself is covered without one in
 * `src/theme/theme-file.test.ts`; what runs here is the wiring the unit tests
 * can't see: argument handling, file IO, and exit codes. CI's `test` job runs
 * before `build`, so it skips loudly rather than silently passing.
 */

const CLI = resolve(__dirname, '../../cli/init.mjs')
const DIST = resolve(__dirname, '../../dist/theme.js')
const built = existsSync(DIST)

function run(dir: string, args: string[]) {
  return execFileSync('node', [CLI, ...args], { cwd: dir, encoding: 'utf-8' })
}

/** Runs the CLI expecting failure; returns stderr + the exit code. */
function runExpectingFailure(dir: string, args: string[]) {
  try {
    execFileSync('node', [CLI, ...args], { cwd: dir, encoding: 'utf-8', stdio: 'pipe' })
    throw new Error('expected the CLI to exit non-zero')
  } catch (err) {
    const e = err as { status?: number; stderr?: string }
    return { status: e.status, stderr: e.stderr ?? '' }
  }
}

describe.skipIf(!built)('theme apply CLI (smoke)', () => {
  let dir: string

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'arkite-theme-'))
    writeFileSync(
      join(dir, 'arkite.theme.json'),
      JSON.stringify({ name: 'acme', primary: '#6a4dff', accent: '#00b4d8', radius: '0.75rem' })
    )
  })

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  it('writes CSS to the default path, creating the directory', () => {
    const out = run(dir, ['theme', 'apply'])
    const css = readFileSync(join(dir, 'src/styles/arkite-theme.css'), 'utf-8')

    expect(out).toContain('src/styles/arkite-theme.css')
    expect(css).toContain(':root {')
    expect(css).toContain('--radius: 0.75rem;')
    expect(css).not.toContain('NaN')
  })

  it('names its source in the generated header', () => {
    const css = readFileSync(join(dir, 'src/styles/arkite-theme.css'), 'utf-8')
    expect(css).toContain('arkite.theme.json')
    expect(css).toContain('do not edit')
  })

  it('takes an explicit source file and --out', () => {
    writeFileSync(join(dir, 'brand.json'), JSON.stringify({ primary: '#e11d48' }))
    run(dir, ['theme', 'apply', 'brand.json', '--out', 'styles/brand.css'])

    const css = readFileSync(join(dir, 'styles/brand.css'), 'utf-8')
    expect(css).toContain('brand.json')
    expect(css).toMatch(/--primary: \d+ \d+% \d+%;/)
  })

  it('prints to stdout with --print and writes nothing', () => {
    const out = run(dir, ['theme', 'apply', '--print'])
    expect(out).toContain(':root {')
    expect(existsSync(join(dir, 'src/styles/printed.css'))).toBe(false)
  })

  it('scopes tokens with --selector', () => {
    const out = run(dir, ['theme', 'apply', '--print', '--selector', '[data-tenant="acme"]'])
    expect(out).toContain('[data-tenant="acme"] {')
  })

  // A consumer's committed arkite-theme.css must not drift when the library's
  // default theme changes: re-running the CLI on the same file gives the same
  // bytes as 0.23.1. The expectation comes from the frozen reference, not from
  // the code under test. Since 0.25.0 (#17) the one exception is a theme whose
  // hover has to lighten in some mode: it gains `--primary-hover-mix` in both
  // blocks, every other line unchanged.
  function printFor(file: Record<string, string>) {
    const project = mkdtempSync(join(tmpdir(), 'arkite-theme-stable-'))
    try {
      writeFileSync(join(project, 'arkite.theme.json'), JSON.stringify(file))
      const printed = run(project, ['theme', 'apply', '--print'])
      run(project, ['theme', 'apply'])
      expect(readFileSync(join(project, 'src/styles/arkite-theme.css'), 'utf-8')).toBe(printed)
      return printed
    } finally {
      rmSync(project, { recursive: true, force: true })
    }
  }

  /** contrast-focus #11: every brand theme's control border moved with violet's. */
  const withInput023 = (css: string) =>
    css
      .replace('  --input: 220 13% 57%;\n', '  --input: 220 13% 91%;\n')
      .replace('  --input: 220 15% 48%;\n', '  --input: 220 15% 22%;\n')

  it('prints the same CSS as 0.23.1, apart from --input, for a theme file 0.25.0 does not adjust', () => {
    const file = { primary: '#635bff' }
    expect(withInput023(printFor(file))).toBe(
      themeFileToCSSBaseline(file, { source: 'arkite.theme.json' })
    )
  })

  it('changes only the light --ring for a bright brand color (contrast-focus)', () => {
    const file = { primary: '#10b981' }
    const baseline = themeFileToCSSBaseline(file, { source: 'arkite.theme.json' })
    expect(baseline).toContain('  --ring: 160 84% 39%;\n')
    expect(withInput023(printFor(file))).toBe(
      baseline.replace('  --ring: 160 84% 39%;\n', '  --ring: 160 84% 34%;\n')
    )
  })

  it('adds only --primary-hover-mix, in both blocks, for a theme whose dark hover lightens', () => {
    const file = { name: 'Ark CRM', primary: '#2563eb', radius: '0.5rem' }
    const printed = printFor(file)
    const [light, dark] = printed.split('.dark {')
    expect(light).toContain('  --primary-hover-mix: 0 0% 0%;\n')
    expect(dark).toContain('  --primary-hover-mix: 0 0% 100%;\n')
    const withoutMix = withInput023(printed)
      .split('\n')
      .filter((line) => !line.includes('--primary-hover-mix'))
      .join('\n')
    expect(withoutMix).toBe(themeFileToCSSBaseline(file, { source: 'arkite.theme.json' }))
  })

  it('exits 1 with an actionable message when the file is missing', () => {
    const { status, stderr } = runExpectingFailure(dir, ['theme', 'apply', 'nope.json'])
    expect(status).toBe(1)
    expect(stderr).toContain('No theme file at')
  })

  it('exits 1 on a malformed hex rather than emitting NaN tokens', () => {
    writeFileSync(join(dir, 'bad.json'), JSON.stringify({ primary: 'rebeccapurple' }))
    const { status, stderr } = runExpectingFailure(dir, ['theme', 'apply', 'bad.json'])
    expect(status).toBe(1)
    expect(stderr).toContain('must be a hex color')
  })

  it('exits 1 on invalid JSON', () => {
    writeFileSync(join(dir, 'broken.json'), '{ primary: }')
    const { status, stderr } = runExpectingFailure(dir, ['theme', 'apply', 'broken.json'])
    expect(status).toBe(1)
    expect(stderr).toContain('not valid JSON')
  })

  it('lists the theme command in the top-level help', () => {
    const help = run(dir, [])
    expect(help).toContain('theme apply')
    expect(help).toContain('arkite.theme.json')
  })
})
