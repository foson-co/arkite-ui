// Round 02 independent acceptance spec (verifier, not the implementer).
// Written from 02-plan.md AC-01..AC-04; does not reuse Avatar.style.test.tsx.
// Run with ../acceptance/r02-run.sh (copies this file into src/__verify_r02__/).
import { render, screen, cleanup } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Avatar, AvatarGroup, type AvatarSize, type AvatarVariant } from '../components/avatar'
import { PRESET_CASES, resetTheme, setTheme } from '../theme/__fixtures__/theme-matrix'

const SIZES: Record<AvatarSize, number> = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64, '2xl': 80 }
const VARIANTS: AvatarVariant[] = ['circle', 'rounded', 'square']
const CONTENT = ['image', 'initials'] as const
// Opaque 4x4 red PNG so the image really paints (a transparent pixel would hide clipping bugs).
const RED =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4" fill="red"/></svg>'
  )

const MATRIX = VARIANTS.flatMap((variant) =>
  (Object.keys(SIZES) as AvatarSize[]).flatMap((size) =>
    CONTENT.map((content) => ({ variant, size, content }))
  )
)
// light/dark of two presets is enough to show the fix does not depend on tokens
const THEMES = PRESET_CASES.filter((c) => /^(default|violet) /.test(c.id))

afterEach(() => {
  cleanup()
  resetTheme()
})

async function renderAvatar(
  p: { variant: AvatarVariant; size: AvatarSize; content: string },
  className?: string
) {
  render(
    <div style={{ padding: 40 }}>
      <Avatar
        data-testid="img"
        className={className}
        variant={p.variant}
        size={p.size}
        status="online"
        {...(p.content === 'image'
          ? { src: RED, alt: 'Ada Lovelace' }
          : { fallback: 'Ada Lovelace' })}
      />
    </div>
  )
  if (p.content === 'image') {
    const img = screen.getByTestId('img') as HTMLImageElement
    if (!img.complete) await new Promise((r) => img.addEventListener('load', r, { once: true }))
  }
  const dot = screen.getByRole('status')
  // root = the element that carries the size (its parent chain up to the box with the px size)
  const root = dot.parentElement as HTMLElement
  return { dot, root }
}

/** Anything that can clip a descendant's paint (overflow, clip-path, clip, contain: paint). */
function clippers(el: Element): string[] {
  const out: string[] = []
  for (let n = el.parentElement; n; n = n.parentElement) {
    const s = getComputedStyle(n)
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible')
      out.push(`${n.tagName}.overflow=${s.overflowX}/${s.overflowY}`)
    if (s.clipPath !== 'none') out.push(`${n.tagName}.clip-path=${s.clipPath}`)
    if (s.clip !== 'auto') out.push(`${n.tagName}.clip=${s.clip}`)
    if (/paint|strict|content/.test(s.contain)) out.push(`${n.tagName}.contain=${s.contain}`)
  }
  return out
}

describe.each(THEMES)('AC-01 [property] dot fully visible — $id', (theme) => {
  it.each(MATRIX)('AC-01 $variant $size $content', async (p) => {
    setTheme(theme)
    const { dot, root } = await renderAvatar(p)
    expect(clippers(dot)).toEqual([])
    const d = dot.getBoundingClientRect()
    expect(d.width).toBeGreaterThan(0)
    // 16 rim points + centre: every one must hit the dot itself
    const cx = d.left + d.width / 2
    const cy = d.top + d.height / 2
    const r = d.width / 2 - 0.6
    const misses: string[] = []
    if (document.elementFromPoint(cx, cy) !== dot) misses.push('centre')
    for (let a = 0; a < 360; a += 22.5) {
      const x = cx + r * Math.cos((a * Math.PI) / 180)
      const y = cy + r * Math.sin((a * Math.PI) / 180)
      const hit = document.elementFromPoint(x, y)
      if (hit !== dot) misses.push(`${a}deg->${hit?.tagName}`)
    }
    expect(misses).toEqual([])
    // invariant: still flush with the root box's bottom-right corner
    const rb = root.getBoundingClientRect()
    expect(d.right).toBeCloseTo(rb.right, 1)
    expect(d.bottom).toBeCloseTo(rb.bottom, 1)
  })
})

describe('AC-01 boundary: consumer className radius override', () => {
  it('AC-01 dot still visible with className="rounded-xl"', async () => {
    const { dot } = await renderAvatar(
      { variant: 'circle', size: 'xl', content: 'image' },
      'rounded-xl'
    )
    expect(clippers(dot)).toEqual([])
  })
})

describe('AC-02 root box size unchanged', () => {
  it.each(MATRIX)('AC-02 $variant $size $content', async (p) => {
    const { root } = await renderAvatar(p)
    const r = root.getBoundingClientRect()
    expect(r.width).toBe(SIZES[p.size])
    expect(r.height).toBe(SIZES[p.size])
  })
})

describe('AC-03 image and initials still clipped to the variant shape', () => {
  // every preset in light: the default radius is 2px (rounded ≈ square), others are 6–8px
  const AC03 = PRESET_CASES.filter((c) => c.mode === 'light').flatMap((theme) =>
    MATRIX.filter((p) => p.content === 'image').map((p) => ({ ...p, theme, id: theme.id }))
  )
  it.each(AC03)('AC-03 image $variant $size — $id', async (p) => {
    setTheme(p.theme)
    const { root } = await renderAvatar(p)
    const img = screen.getByTestId('img')
    const r = root.getBoundingClientRect()
    const radius = parseFloat(getComputedStyle(root).borderTopLeftRadius)
    // top-left and top-right corners (the dot is bottom-right) 1px inside the box
    // 0.5px inset: at 1px inset Chromium's hit-test still reports the image on a
    // 6px radius (neutral preset) — identically on the pre-fix 0.23.1 code, so it
    // is a hit-testing tolerance, not a clipping change.
    const corners: [number, number][] = [
      [r.left + 0.5, r.top + 0.5],
      [r.right - 0.5, r.top + 0.5],
      [r.left + 0.5, r.bottom - 0.5],
    ]
    for (const [x, y] of corners) {
      const hit = document.elementFromPoint(x, y)
      if (radius >= 3) expect(hit, `corner ${x},${y} r=${radius}`).not.toBe(img)
      else expect(hit, `square corner ${x},${y}`).toBe(img)
    }
    // middle of the box is the image
    expect(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)).toBe(img)
  })

  it('AC-03 className radius override follows to the clip (rounded-none on circle → corners show image)', async () => {
    const { root } = await renderAvatar(
      { variant: 'circle', size: 'xl', content: 'image' },
      'rounded-none'
    )
    const img = screen.getByTestId('img')
    const r = root.getBoundingClientRect()
    expect(document.elementFromPoint(r.left + 1, r.top + 1)).toBe(img)
  })

  it.each(MATRIX.filter((p) => p.content === 'initials'))(
    'AC-03 initials centred $variant $size',
    async (p) => {
      const { root } = await renderAvatar(p)
      const text = screen.getByText('AL')
      const t = text.getBoundingClientRect()
      const r = root.getBoundingClientRect()
      expect(Math.abs(t.left + t.width / 2 - (r.left + r.width / 2))).toBeLessThanOrEqual(0.5)
      expect(Math.abs(t.top + t.height / 2 - (r.top + r.height / 2))).toBeLessThanOrEqual(0.5)
    }
  )
})

describe('AC-04 AvatarGroup overlap', () => {
  it.each([
    ['tight', 12],
    ['normal', 8],
    ['loose', 4],
  ] as const)('AC-04 %s overlaps by %ipx', (spacing, overlap) => {
    render(
      <AvatarGroup spacing={spacing} max={3}>
        <Avatar fallback="A A" status="online" />
        <Avatar fallback="B B" />
        <Avatar fallback="C C" status="busy" />
        <Avatar fallback="D D" />
      </AvatarGroup>
    )
    const roots = ['AA', 'BB', 'CC'].map((t) =>
      screen.getByText(t).closest('div')!.getBoundingClientRect()
    )
    const plus = screen.getByText('+1').getBoundingClientRect()
    const all = [...roots, plus]
    for (let i = 1; i < all.length; i++) {
      expect(all[i - 1].right - all[i].left).toBeCloseTo(overlap, 1)
      expect(all[i].top).toBeCloseTo(all[0].top, 1)
      expect(all[i].width).toBe(40)
      expect(all[i].height).toBe(40)
    }
  })
})
