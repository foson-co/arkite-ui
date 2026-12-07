// hover-signals round-01 independent verifier — AC-26 (dev warning exactly
// once, never in production, never for the other six variants), AC-28 class
// strings (two files, seven variants, gradient === primary).
// Runs in the `unit` project from src/__verify_r01__/ (see r01-run.sh).
import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../components/button/Button'
import { CopyButton } from '../components/copy-button/CopyButton'
import { __resetWarnings } from '../utils/deprecate'

const OTHERS = ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const

describe('AC-26 gradient deprecation warning', () => {
  let warn: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    __resetWarnings()
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('Button: several gradient buttons, re-rendered, warn exactly once with the documented text', () => {
    const page = (n: number) => (
      <>
        {Array.from({ length: n }, (_, i) => (
          <Button key={i} variant="gradient">
            g{i}
          </Button>
        ))}
      </>
    )
    const { rerender } = render(page(3))
    rerender(page(4))
    rerender(page(2))
    render(<Button variant="gradient">other root</Button>)
    const ours = warn.mock.calls.filter((c) => String(c[0]).startsWith('[arkite-ui] Button:'))
    expect(ours).toHaveLength(1)
    expect(String(ours[0][0])).toContain('variant="gradient"')
    expect(String(ours[0][0])).toContain('variant="primary"')
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('CopyButton: exactly once, prefixed [arkite-ui] CopyButton:, independent of Button', () => {
    render(<Button variant="gradient">b</Button>)
    const { rerender } = render(
      <>
        <CopyButton value="a" variant="gradient" />
        <CopyButton value="b" variant="gradient" />
      </>
    )
    rerender(<CopyButton value="c" variant="gradient" />)
    const copy = warn.mock.calls.filter((c) => String(c[0]).startsWith('[arkite-ui] CopyButton:'))
    expect(copy).toHaveLength(1)
    expect(String(copy[0][0])).toContain('variant="gradient"')
    expect(String(copy[0][0])).toContain('variant="primary"')
    expect(warn).toHaveBeenCalledTimes(2) // one Button + one CopyButton
  })

  it('production: no warning from either component', () => {
    vi.stubEnv('NODE_ENV', 'production')
    render(
      <>
        <Button variant="gradient">p</Button>
        <CopyButton value="p" variant="gradient" />
      </>
    )
    expect(warn).not.toHaveBeenCalled()
  })

  it.each(OTHERS)('variant="%s" never warns (Button and CopyButton)', (v) => {
    render(
      <>
        <Button variant={v}>x</Button>
        <CopyButton value="x" variant={v} />
      </>
    )
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('AC-28 / AC-25 class strings', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}))
  afterEach(() => vi.restoreAllMocks())
  const cls = (el: Element) => el.className.split(/\s+/).filter(Boolean).sort()

  it('gradient carries exactly the primary class list (Button and CopyButton, every size, disabled/loading)', () => {
    for (const size of ['sm', 'md', 'lg', 'icon'] as const)
      for (const st of [{}, { disabled: true }, { loading: true }]) {
        const { container, unmount } = render(
          <>
            <Button size={size} {...st}>
              a
            </Button>
            <Button size={size} variant="gradient" {...st}>
              a
            </Button>
          </>
        )
        const [p, g] = container.querySelectorAll('button')
        expect(cls(g), `${size} ${JSON.stringify(st)}`).toEqual(cls(p))
        unmount()
      }
    for (const size of ['sm', 'md', 'lg', 'icon'] as const) {
      const { container, unmount } = render(
        <>
          <CopyButton value="v" size={size} variant="primary" />
          <CopyButton value="v" size={size} variant="gradient" />
        </>
      )
      const [p, g] = container.querySelectorAll('button')
      expect(cls(g)).toEqual(cls(p))
      unmount()
    }
  })

  it('Button and CopyButton carry the same variant classes for all seven variants', () => {
    for (const v of [...OTHERS, 'gradient'] as const) {
      const { container, unmount } = render(
        <>
          <Button variant={v} size="md">
            a
          </Button>
          <CopyButton value="v" variant={v} size="md" />
        </>
      )
      const [b, c] = container.querySelectorAll('button')
      expect(cls(c), v).toEqual(cls(b))
      unmount()
    }
  })

  it('secondary / outline / ghost hover with the opaque secondary-hover token (AC-22 class level)', () => {
    for (const v of ['secondary', 'outline', 'ghost'] as const) {
      const { container, unmount } = render(<Button variant={v}>a</Button>)
      const c = cls(container.querySelector('button')!)
      expect(c).toContain('hover:bg-secondary-hover')
      expect(c.filter((x) => /^hover:(bg-secondary(\/\d+)?|opacity-\d+)$/.test(x))).toEqual([])
      unmount()
    }
  })
})
