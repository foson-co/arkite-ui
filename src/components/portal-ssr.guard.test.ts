import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Source-level guard for server rendering (popup-name-portal-ssr Design 3.5,
// AC-25). `createPortal(…, document.body)` reads `document`, which does not
// exist on the server: a component that calls it during render throws in
// `renderToString` unless it is gated on a client check (`useIsClient`,
// `useSyncExternalStore` with a server snapshot, or state set in an effect).
// No test of a client-rendered component notices a missing gate, so every
// file that portals is listed here with the SSR test that proves its gate.
//
// It looks for `createPortal(` written out in the source, outside whole-line
// and block comments. An aliased import (`createPortal as portal`) is
// invisible to it — do not do that.

const SRC_DIR = resolve(__dirname, '..')

/**
 * Files allowed to call `createPortal`, each with the SSR test covering it.
 * Adding an entry is a design decision: write the SSR (and hydration) test
 * first, then list the file here. The last test fails once a file stops
 * portalling, so an entry cannot outlive the code.
 */
const ALLOWED: Record<string, string> = {
  'src/components/modal/Modal.tsx': 'src/components/modal/portal.ssr.acceptance.test.tsx',
  'src/components/drawer/Drawer.tsx': 'src/components/modal/portal.ssr.acceptance.test.tsx',
  'src/components/motion/AnimatedModal.tsx': 'src/components/modal/portal.ssr.acceptance.test.tsx',
  'src/components/motion/AnimatedDrawer.tsx': 'src/components/modal/portal.ssr.acceptance.test.tsx',
  'src/components/admin-layout/nav-hint.tsx': 'src/components/admin-layout/ssr.test.tsx',
}

interface Source {
  /** Path from the repo root, forward slashes. */
  file: string
  text: string
}

/** Every `.tsx` under `src`, minus tests, stories and `__fixtures__`. */
function sources(dir = SRC_DIR): Source[] {
  const found: Source[] = []
  const walk = (current: string) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name)
      if (entry.isDirectory()) {
        if (entry.name !== '__fixtures__') walk(path)
      } else if (/\.tsx$/.test(entry.name) && !/\.(stories|test)\.tsx$/.test(entry.name)) {
        found.push({
          file: `src/${relative(dir, path).split('\\').join('/')}`,
          text: readFileSync(path, 'utf8'),
        })
      }
    }
  }
  walk(dir)
  return found.sort((a, b) => a.file.localeCompare(b.file))
}

/** Blank out block comments and whole-line `//` comments. */
const stripComments = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^[ \t]*\/\/.*$/gm, '')

const callsCreatePortal = (text: string) => /\bcreatePortal\s*\(/.test(stripComments(text))

describe('createPortal is only called by files with an SSR test (AC-25)', () => {
  const all = sources()
  const portalling = all.filter((s) => callsCreatePortal(s.text)).map((s) => s.file)

  it('reads the sources', () => {
    // A scan that finds no files passes everything; make sure it is looking.
    expect(all.length).toBeGreaterThan(50)
    expect(all.some((s) => s.file === 'src/components/modal/Modal.tsx')).toBe(true)
  })

  it('no file outside the allowlist calls createPortal', () => {
    const extra = portalling.filter((file) => !(file in ALLOWED))
    expect(
      extra,
      'createPortal outside the allowlist: gate it on the client (useIsClient), ' +
        'add an SSR test (renderToString + hydrateRoot), then add it to ALLOWED'
    ).toEqual([])
  })

  it('every allowed file still calls createPortal (remove stale entries)', () => {
    const stale = Object.keys(ALLOWED).filter((file) => !portalling.includes(file))
    expect(stale, 'stale ALLOWED entries: the file no longer portals, delete the entry').toEqual([])
  })

  // popup-name-portal-ssr Verify round-01 (orchestrator decision, Build S2
  // decision 3): an entry points at a test that exists and runs without a DOM.
  it('every allowed file names an SSR test that exists and runs under node', () => {
    const repoRoot = resolve(SRC_DIR, '..')
    const missing = Object.entries(ALLOWED).filter(([, test]) => !existsSync(join(repoRoot, test)))
    expect(missing, 'ALLOWED names an SSR test file that does not exist').toEqual([])
    const notNode = [...new Set(Object.values(ALLOWED))].filter(
      (test) => !/@vitest-environment node/.test(readFileSync(join(repoRoot, test), 'utf8'))
    )
    expect(notNode, 'the SSR test must run without a DOM (// @vitest-environment node)').toEqual([])
  })

  describe('the scanner', () => {
    it('finds a call, with or without a namespace', () => {
      expect(callsCreatePortal('return createPortal(node, document.body)')).toBe(true)
      expect(callsCreatePortal('return ReactDOM.createPortal (node, el)')).toBe(true)
    })

    it('ignores imports, comments and other names', () => {
      expect(callsCreatePortal("import { createPortal } from 'react-dom'")).toBe(false)
      expect(callsCreatePortal('  // createPortal(node, document.body)')).toBe(false)
      expect(callsCreatePortal('/**\n * createPortal(node, document.body)\n */')).toBe(false)
      expect(callsCreatePortal('myCreatePortal(node)')).toBe(false)
    })
  })
})
