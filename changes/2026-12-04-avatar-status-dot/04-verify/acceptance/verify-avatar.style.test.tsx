/**
 * Independent acceptance tests (verifier, round 01) for
 * changes/2026-12-04-avatar-status-dot — real Chromium, real stylesheet.
 *
 * Written from 02-plan.md (AC-01..AC-05 and the "must not change" column),
 * not from the implementation. Pixel checks read a screenshot of the page;
 * parity checks render the published 0.23.1 build next to the source.
 *
 * Run with ./run-acceptance.sh (copies this file and the 0.23.1 dist to
 * src/__verify__/ for the run, removes them after).
 */
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { createRef, type ReactElement } from 'react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { commands, page } from 'vitest/browser'
import { Avatar, AvatarGroup, type AvatarSize, type AvatarVariant } from '../components/avatar'
// @ts-expect-error -- published 0.23.1 build, copied in by run-acceptance.sh
import * as Baseline from './baseline-0.23.1/index.js'

const OldAvatar = Baseline.Avatar as typeof Avatar
const OldAvatarGroup = Baseline.AvatarGroup as typeof AvatarGroup

const SIZES: Record<AvatarSize, number> = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64, '2xl': 80 }
const DOT: Record<AvatarSize, number> = { xs: 6, sm: 8, md: 10, lg: 10, xl: 12, '2xl': 12 }
const VARIANTS: AvatarVariant[] = ['circle', 'rounded', 'square']
const STATUSES = ['online', 'offline', 'busy', 'away'] as const
const CONTENTS = ['image', 'initials', 'question-mark', 'image-error'] as const
type Content = (typeof CONTENTS)[number]

type Rgb = [number, number, number]
const STAGE: Rgb = [255, 0, 255]
const RING: Rgb = [0, 0, 255]
const PHOTO: Rgb = [255, 0, 0]

/** 16x16 solid red PNG, made in the page so it really decodes. */
const RED = (() => {
  const c = document.createElement('canvas')
  c.width = c.height = 16
  const g = c.getContext('2d')!
  g.fillStyle = 'rgb(255,0,0)'
  g.fillRect(0, 0, 16, 16)
  return c.toDataURL('image/png')
})()
const BROKEN = 'data:image/png;base64,AAAA'

// Vitest scales the test iframe down to fit the browser window; a viewport
// that fits makes one CSS pixel one screenshot pixel.
beforeAll(async () => {
  await page.viewport(400, 400)
})

afterEach(() => cleanup())

function toRgb(color: string): Rgb {
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.fillStyle = color
  g.fillRect(0, 0, 1, 1)
  const d = g.getImageData(0, 0, 1, 1).data
  return [d[0], d[1], d[2]]
}

const dist = (a: Rgb, b: Rgb) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))

/**
 * The stage paints a magenta backdrop and turns the ring colour pure blue,
 * so a pixel of the dot's ring cannot be confused with the avatar's own
 * muted fill or with the page. Everything else is the shipped stylesheet.
 */
function Stage({ children, radiusLg }: { children: ReactElement; radiusLg?: string }) {
  return (
    <div
      data-testid="stage"
      style={
        {
          position: 'fixed',
          left: 16,
          top: 16,
          padding: 12,
          lineHeight: 0,
          background: 'rgb(255,0,255)',
          '--color-background': 'rgb(0 0 255)',
          ...(radiusLg ? { '--radius-lg': radiusLg } : {}),
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  )
}

interface Shot {
  at(x: number, y: number): Rgb
  count(match: (c: Rgb) => boolean): number
  data: Uint8ClampedArray
  width: number
  height: number
}

/** Screenshot of the stage; `at` takes viewport coordinates. */
async function shoot(): Promise<Shot> {
  const stage = screen.getByTestId('stage')
  const rect = stage.getBoundingClientRect()
  const base64 = await page.screenshot({ element: stage, save: false })
  const img = new Image()
  img.src = `data:image/png;base64,${base64}`
  await img.decode()
  const scale = img.width / rect.width
  expect(scale, 'device scale factor').toBe(1)
  const c = document.createElement('canvas')
  c.width = img.width
  c.height = img.height
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0)
  const { data, width, height } = g.getImageData(0, 0, img.width, img.height)
  const px = (x: number, y: number): Rgb => {
    const i = (Math.floor(y) * width + Math.floor(x)) * 4
    return [data[i], data[i + 1], data[i + 2]]
  }
  return {
    at: (x, y) => px(x - rect.left, y - rect.top),
    count(match) {
      let n = 0
      for (let i = 0; i < data.length; i += 4) if (match([data[i], data[i + 1], data[i + 2]])) n++
      return n
    },
    data,
    width,
    height,
  }
}

function avatarProps(content: Content) {
  switch (content) {
    case 'image':
      return { src: RED, alt: 'Ada Byron' }
    case 'initials':
      return { fallback: 'Ada Byron' }
    case 'question-mark':
      return {}
    case 'image-error':
      return { src: BROKEN, alt: 'Ada Byron' }
  }
}

/** Resolves once the avatar shows what the case asks for. */
async function settled(content: Content) {
  if (content === 'image') {
    const img = screen.getByRole('img') as HTMLImageElement
    await img.decode()
  } else if (content === 'image-error') {
    await waitFor(() => expect(screen.queryByRole('img')).toBeNull())
    expect(screen.getByText('AB')).toBeTruthy()
  }
}

const root = () => screen.getByTestId('stage').firstElementChild as HTMLElement

const matrix = VARIANTS.flatMap((variant) =>
  (Object.keys(SIZES) as AvatarSize[]).flatMap((size) =>
    CONTENTS.map((content, i) => ({
      variant,
      size,
      content,
      status: STATUSES[(i + VARIANTS.indexOf(variant) + SIZES[size]) % STATUSES.length],
    }))
  )
)

describe('AC-01 [property]: the status dot and its ring are painted whole (pixels)', () => {
  it.each(matrix)('$variant $size $content $status', async ({ variant, size, content, status }) => {
    render(
      <Stage>
        <Avatar {...avatarProps(content)} variant={variant} size={size} status={status} />
      </Stage>
    )
    await settled(content)
    const dot = screen.getByRole('status')
    const box = root().getBoundingClientRect()
    const rect = dot.getBoundingClientRect()

    // Must not change: the dot is flush with the root's bottom-right corner.
    expect(rect.width).toBe(DOT[size])
    expect(rect.height).toBe(DOT[size])
    expect(rect.right).toBe(box.right)
    expect(rect.bottom).toBe(box.bottom)

    const shot = await shoot()
    const dotColor = toRgb(getComputedStyle(dot).backgroundColor)
    expect(dist(dotColor, RING), 'dot colour is distinguishable from the ring').toBeGreaterThan(100)
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const r = rect.width / 2

    expect(dist(shot.at(cx, cy), dotColor), 'dot centre').toBeLessThanOrEqual(8)
    const clippedRing: number[] = []
    const clippedDot: number[] = []
    for (let angle = 0; angle < 360; angle += 10) {
      const cos = Math.cos((angle * Math.PI) / 180)
      const sin = Math.sin((angle * Math.PI) / 180)
      // Middle of the 2px ring.
      if (dist(shot.at(cx + (r + 1) * cos, cy + (r + 1) * sin), RING) > 70) clippedRing.push(angle)
      // Just inside the dot's rim.
      if (dist(shot.at(cx + (r - 1.4) * cos, cy + (r - 1.4) * sin), dotColor) > 70)
        clippedDot.push(angle)
    }
    expect(clippedDot, 'angles where the dot is not painted').toEqual([])
    expect(clippedRing, 'angles where the ring is not painted').toEqual([])

    // The whole annulus, not only the sampled spokes: area = pi((r+2)^2 - r^2).
    const ringPixels = shot.count((c) => dist(c, RING) <= 90)
    const expected = Math.PI * ((r + 2) ** 2 - r ** 2)
    expect(
      ringPixels / expected,
      `ring area ${ringPixels}px of ${expected.toFixed(1)}`
    ).toBeGreaterThan(0.8)
    expect(ringPixels / expected).toBeLessThan(1.2)
  })

  it('control: the published 0.23.1 Avatar fails the same pixel check (circle md)', async () => {
    render(
      <Stage>
        <OldAvatar fallback="Ada Byron" status="online" />
      </Stage>
    )
    const rect = screen.getByRole('status').getBoundingClientRect()
    const shot = await shoot()
    const r = rect.width / 2
    const ringPixels = shot.count((c) => dist(c, RING) <= 90)
    expect(ringPixels / (Math.PI * ((r + 2) ** 2 - r ** 2))).toBeLessThan(0.6)
  })
})

describe('AC-02: the root box keeps its size', () => {
  it.each(matrix)('$variant $size $content', async ({ variant, size, content, status }) => {
    render(
      <Stage>
        <Avatar {...avatarProps(content)} variant={variant} size={size} status={status} />
      </Stage>
    )
    await settled(content)
    const rect = root().getBoundingClientRect()
    expect(rect.width).toBe(SIZES[size])
    expect(rect.height).toBe(SIZES[size])
  })
})

describe('AC-03: image and initials are still clipped to the shape (pixels)', () => {
  const sizes = Object.keys(SIZES) as AvatarSize[]

  it.each(sizes)('circle %s: corners show the page, the disc shows the image', async (size) => {
    render(
      <Stage>
        <Avatar src={RED} alt="Ada Byron" size={size} />
      </Stage>
    )
    await settled('image')
    const b = root().getBoundingClientRect()
    const shot = await shoot()
    for (const [x, y] of [
      [b.left + 1, b.top + 1],
      [b.right - 2, b.top + 1],
      [b.left + 1, b.bottom - 2],
      [b.right - 2, b.bottom - 2],
    ]) {
      expect(dist(shot.at(x, y), STAGE), `corner ${x},${y}`).toBeLessThanOrEqual(8)
    }
    const s = b.width
    expect(dist(shot.at(b.left + s / 2, b.top + s / 2), PHOTO)).toBeLessThanOrEqual(8)
    for (const [x, y] of [
      [b.left + s * 0.2, b.top + s * 0.2],
      [b.right - s * 0.2, b.bottom - s * 0.2],
      [b.left + 2, b.top + s / 2],
      [b.left + s / 2, b.bottom - 3],
    ]) {
      expect(dist(shot.at(x, y), PHOTO), `inside ${x},${y}`).toBeLessThanOrEqual(8)
    }
    // The disc's area: pi r^2 of red, nothing more.
    const red = shot.count((c) => dist(c, PHOTO) <= 90)
    expect(red / (Math.PI * (s / 2) ** 2)).toBeGreaterThan(0.93)
    expect(red / (Math.PI * (s / 2) ** 2)).toBeLessThan(1.07)
  })

  it.each(sizes)('rounded %s: the corner radius clips the image', async (size) => {
    // The default theme's radius is 2px — too small to see in a pixel test —
    // so the stage sets the token `rounded-lg` reads to 12px.
    render(
      <Stage radiusLg="12px">
        <Avatar src={RED} alt="Ada Byron" size={size} variant="rounded" />
      </Stage>
    )
    await settled('image')
    const b = root().getBoundingClientRect()
    const radius = Math.min(12, b.width / 2)
    expect(getComputedStyle(root()).borderTopLeftRadius).toBe('12px')
    const shot = await shoot()
    expect(dist(shot.at(b.left + 1, b.top + 1), STAGE)).toBeLessThanOrEqual(8)
    expect(dist(shot.at(b.right - 2, b.bottom - 2), STAGE)).toBeLessThanOrEqual(8)
    expect(dist(shot.at(b.left + radius, b.top + radius), PHOTO)).toBeLessThanOrEqual(8)
    expect(dist(shot.at(b.left + b.width / 2, b.top + 1), PHOTO)).toBeLessThanOrEqual(8)
  })

  it.each(sizes)('square %s: the whole box shows the image', async (size) => {
    render(
      <Stage>
        <Avatar src={RED} alt="Ada Byron" size={size} variant="square" />
      </Stage>
    )
    await settled('image')
    const b = root().getBoundingClientRect()
    const shot = await shoot()
    expect(shot.count((c) => dist(c, PHOTO) <= 8)).toBe(b.width * b.height)
  })

  it('a radius passed through className still shapes the clip', async () => {
    render(
      <Stage>
        <Avatar src={RED} alt="Ada Byron" size="xl" className="rounded-none" />
      </Stage>
    )
    await settled('image')
    let b = root().getBoundingClientRect()
    let shot = await shoot()
    expect(shot.count((c) => dist(c, PHOTO) <= 8)).toBe(b.width * b.height)
    cleanup()

    render(
      <Stage>
        <Avatar src={RED} alt="Ada Byron" size="xl" variant="square" className="rounded-[20px]" />
      </Stage>
    )
    await settled('image')
    b = root().getBoundingClientRect()
    shot = await shoot()
    expect(dist(shot.at(b.left + 2, b.top + 2), STAGE)).toBeLessThanOrEqual(8)
    expect(dist(shot.at(b.left + 20, b.top + 20), PHOTO)).toBeLessThanOrEqual(8)
  })

  it.each(VARIANTS)('%s: initials are centred in the box at every size', (variant) => {
    for (const size of Object.keys(SIZES) as AvatarSize[]) {
      render(
        <Stage>
          <Avatar fallback="Ada Byron" size={size} variant={variant} status="online" />
        </Stage>
      )
      const b = root().getBoundingClientRect()
      const t = screen.getByText('AB').getBoundingClientRect()
      expect(Math.abs(t.left + t.width / 2 - (b.left + b.width / 2)), size).toBeLessThanOrEqual(0.5)
      expect(Math.abs(t.top + t.height / 2 - (b.top + b.height / 2)), size).toBeLessThanOrEqual(0.5)
      cleanup()
    }
  })
})

// ---------------------------------------------------------------------------
// Parity with the published 0.23.1 build
// ---------------------------------------------------------------------------

const rel = (el: Element, to: Element) => {
  const a = el.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  return {
    left: +(a.left - b.left).toFixed(2),
    top: +(a.top - b.top).toFixed(2),
    width: +a.width.toFixed(2),
    height: +a.height.toFixed(2),
  }
}

const attrs = (el: Element | null) =>
  el ? Object.fromEntries(Array.from(el.attributes).map((a) => [a.name, a.value])) : null

const pick = (el: Element, props: string[]) => {
  const s = getComputedStyle(el)
  return Object.fromEntries(props.map((p) => [p, s.getPropertyValue(p)]))
}

const ROOT_PROPS = [
  'display',
  'position',
  'width',
  'height',
  'align-items',
  'justify-content',
  'vertical-align',
  'background-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
  'margin-left',
  'padding-left',
  'box-shadow',
  'opacity',
]

/** Everything observable about one rendered avatar, relative to its root. */
function snapshot() {
  const r = root()
  const img = r.querySelector('img')
  const dot = r.querySelector('[role="status"]')
  const text = Array.from(r.querySelectorAll('span')).find(
    (s) => s.children.length === 0 && s.textContent !== ''
  )
  return {
    tag: r.tagName,
    classes: r.className
      .split(/\s+/)
      .filter((c) => c !== 'overflow-hidden')
      .sort(),
    rootStyle: pick(r, ROOT_PROPS),
    rootAttrs: Object.keys(attrs(r)!).sort(),
    img: img && {
      rect: rel(img, r),
      attrs: attrs(img),
      style: pick(img, ['object-fit', 'width', 'height', 'display']),
    },
    text: text && {
      content: text.textContent,
      rect: rel(text, r),
      classes: text.className,
      style: pick(text, ['font-size', 'font-weight', 'color', 'line-height', 'user-select']),
    },
    dot: dot && {
      rect: rel(dot, r),
      attrs: attrs(dot),
      style: pick(dot, ['box-shadow', 'position']),
    },
    imgRoles: screen.queryAllByRole('img').map((i) => i.getAttribute('alt')),
    textContent: r.textContent,
  }
}

describe('parity with 0.23.1: DOM, computed size, forwarding', () => {
  it.each(matrix)('$variant $size $content $status', async ({ variant, size, content, status }) => {
    const props = { ...avatarProps(content), variant, size, status }

    render(
      <Stage>
        <OldAvatar {...props} />
      </Stage>
    )
    await settled(content)
    const before = snapshot()
    cleanup()

    render(
      <Stage>
        <Avatar {...props} />
      </Stage>
    )
    await settled(content)
    expect(snapshot()).toEqual(before)
  })

  it('className goes to the root; style, id, title, data-* and ref go to the <img>', async () => {
    const run = async (Component: typeof Avatar) => {
      const ref = createRef<HTMLImageElement>()
      render(
        <Stage>
          <Component
            ref={ref}
            src={RED}
            alt="Ada Byron"
            className="custom-root p-1"
            style={{ opacity: 0.5 }}
            id="who"
            title="Ada"
            data-testid="avatar"
            loading="lazy"
            width={7}
          />
        </Stage>
      )
      await settled('image')
      const result = {
        refIsImg: ref.current === screen.getByRole('img'),
        refTag: ref.current?.tagName,
        snapshot: snapshot(),
        testIdTag: screen.getByTestId('avatar').tagName,
        rootHasCustom: root().classList.contains('custom-root'),
        rootInlineStyle: root().getAttribute('style'),
      }
      cleanup()
      return result
    }
    const before = await run(OldAvatar)
    const after = await run(Avatar)
    expect(before.refIsImg).toBe(true)
    expect(before.rootHasCustom).toBe(true)
    expect(after).toEqual(before)
  })

  it('ref is null while the fallback shows, as in 0.23.1', async () => {
    for (const Component of [OldAvatar, Avatar]) {
      const ref = createRef<HTMLImageElement>()
      render(
        <Stage>
          <Component ref={ref} fallback="Ada Byron" alt="Ada Byron" />
        </Stage>
      )
      expect(ref.current).toBeNull()
      cleanup()

      const errRef = createRef<HTMLImageElement>()
      render(
        <Stage>
          <Component ref={errRef} src={BROKEN} alt="Grace Hopper" fallback="Ada Byron" />
        </Stage>
      )
      await settled('image-error')
      // `fallback` wins over `alt` for the initials; no <img>, so no alt.
      expect(root().textContent).toBe('AB')
      expect(errRef.current).toBeNull()
      cleanup()
    }
  })

  it('an image has the accessible name from alt; the fallback exposes none (both versions)', async () => {
    for (const Component of [OldAvatar, Avatar]) {
      render(
        <Stage>
          <Component src={RED} alt="Ada Byron" status="busy" />
        </Stage>
      )
      await settled('image')
      expect(screen.getByRole('img', { name: 'Ada Byron' })).toBeTruthy()
      expect(screen.getByRole('status', { name: 'busy' })).toBeTruthy()
      cleanup()
      render(
        <Stage>
          <Component alt="Ada Byron" />
        </Stage>
      )
      expect(screen.queryByRole('img')).toBeNull()
      expect(root().textContent).toBe('AB')
      cleanup()
    }
  })

  it.each(matrix.filter((c) => c.content !== 'image-error'))(
    'without a status the pixels are the same as 0.23.1: $variant $size $content',
    async ({ variant, size, content }) => {
      const props = { ...avatarProps(content), variant, size }
      render(
        <Stage radiusLg="12px">
          <OldAvatar {...props} />
        </Stage>
      )
      await settled(content)
      const before = await shoot()
      cleanup()
      render(
        <Stage radiusLg="12px">
          <Avatar {...props} />
        </Stage>
      )
      await settled(content)
      const after = await shoot()
      expect([after.width, after.height]).toEqual([before.width, before.height])
      let differing = 0
      let worst = 0
      for (let i = 0; i < before.data.length; i += 4) {
        const d = Math.max(
          Math.abs(before.data[i] - after.data[i]),
          Math.abs(before.data[i + 1] - after.data[i + 1]),
          Math.abs(before.data[i + 2] - after.data[i + 2])
        )
        if (d > 0) differing++
        worst = Math.max(worst, d)
      }
      // Antialiased edge pixels may move by a few levels; nothing more.
      expect({ differing, worst }, 'pixel difference').toEqual({
        differing: expect.any(Number),
        worst: expect.any(Number),
      })
      expect(worst, `worst channel delta (${differing} px differ)`).toBeLessThanOrEqual(48)
      expect(differing).toBeLessThanOrEqual(Math.ceil(Math.PI * SIZES[size] * 1.5))
    }
  )
})

describe('parity with 0.23.1: a large, non-square photo', () => {
  /** 600x240, left half red and right half yellow: object-cover must crop it the same way. */
  const WIDE = (() => {
    const c = document.createElement('canvas')
    c.width = 600
    c.height = 240
    const g = c.getContext('2d')!
    g.fillStyle = 'rgb(255,0,0)'
    g.fillRect(0, 0, 300, 240)
    g.fillStyle = 'rgb(255,255,0)'
    g.fillRect(300, 0, 300, 240)
    return c.toDataURL('image/png')
  })()

  it.each(
    VARIANTS.flatMap((variant) =>
      (Object.keys(SIZES) as AvatarSize[]).map((size) => ({ variant, size }))
    )
  )('$variant $size: same box, same crop, same pixels', async ({ variant, size }) => {
    const capture = async (Component: typeof Avatar) => {
      render(
        <Stage radiusLg="12px">
          <Component src={WIDE} alt="Ada Byron" variant={variant} size={size} />
        </Stage>
      )
      await settled('image')
      const result = {
        root: rel(root(), screen.getByTestId('stage')),
        img: rel(screen.getByRole('img'), root()),
        shot: await shoot(),
      }
      cleanup()
      return result
    }
    const before = await capture(OldAvatar)
    const after = await capture(Avatar)
    expect(after.root).toEqual(before.root)
    expect(after.img).toEqual({ left: 0, top: 0, width: SIZES[size], height: SIZES[size] })
    expect(after.img).toEqual(before.img)
    let worst = 0
    let differing = 0
    for (let i = 0; i < before.shot.data.length; i += 4) {
      const d = Math.max(
        Math.abs(before.shot.data[i] - after.shot.data[i]),
        Math.abs(before.shot.data[i + 1] - after.shot.data[i + 1]),
        Math.abs(before.shot.data[i + 2] - after.shot.data[i + 2])
      )
      if (d > 0) differing++
      worst = Math.max(worst, d)
    }
    expect(worst, `worst channel delta (${differing} px differ)`).toBeLessThanOrEqual(48)
    expect(differing).toBeLessThanOrEqual(Math.ceil(Math.PI * SIZES[size] * 1.5))
    // Both halves of the photo are still there: it was cropped, not squeezed out of the box.
    const b = SIZES[size]
    expect(after.shot.count((c) => dist(c, PHOTO) <= 8)).toBeGreaterThan(b * b * 0.3)
    expect(after.shot.count((c) => dist(c, [255, 255, 0]) <= 8)).toBeGreaterThan(b * b * 0.3)
  })
})

describe('parity with 0.23.1: where the avatar sits in a line of text and in a baseline row', () => {
  const contents: Content[] = ['image', 'initials', 'question-mark']
  const cases = (Object.keys(SIZES) as AvatarSize[]).flatMap((size) =>
    contents.flatMap((content) => [
      { size, content, status: undefined },
      { size, content, status: 'online' as const },
    ])
  )

  const layouts: Record<string, (node: ReactElement) => ReactElement> = {
    'inline in a paragraph': (node) => (
      <p style={{ fontSize: 16, lineHeight: '24px', margin: 0 }}>before {node} after</p>
    ),
    'flex items-baseline': (node) => (
      <div className="flex items-baseline gap-2" style={{ fontSize: 16, lineHeight: '24px' }}>
        <span>before</span>
        {node}
        <span>after</span>
      </div>
    ),
    'flex items-center': (node) => (
      <div className="flex items-center gap-2" style={{ fontSize: 16, lineHeight: '24px' }}>
        <span>before</span>
        {node}
        <span>after</span>
      </div>
    ),
    'inline-block wrapper': (node) => (
      <div style={{ fontSize: 16, lineHeight: '24px' }}>
        <span style={{ display: 'inline-block' }}>{node}</span> after
      </div>
    ),
    'table cell': (node) => (
      <table style={{ fontSize: 16, lineHeight: '24px' }}>
        <tbody>
          <tr>
            <td>{node}</td>
            <td>after</td>
          </tr>
        </tbody>
      </table>
    ),
  }

  for (const [name, wrap] of Object.entries(layouts)) {
    it.each(cases)(`${name}: $size $content status=$status`, async ({ size, content, status }) => {
      const measure = async (Component: typeof Avatar) => {
        render(
          <div data-testid="host" style={{ position: 'fixed', left: 20, top: 20, width: 360 }}>
            {wrap(
              <Component {...avatarProps(content)} size={size} status={status} className="probe" />
            )}
          </div>
        )
        if (content === 'image') await (screen.getByRole('img') as HTMLImageElement).decode()
        const host = screen.getByTestId('host')
        const result = {
          avatar: rel(host.querySelector('.probe')!, host),
          host: { height: host.getBoundingClientRect().height },
        }
        cleanup()
        return result
      }
      const before = await measure(OldAvatar)
      const after = await measure(Avatar)
      expect(after).toEqual(before)
    })
  }
})

describe('AC-04: AvatarGroup overlap, child size and the +N counter are unchanged', () => {
  const spacings = { tight: 12, normal: 8, loose: 4 } as const

  it.each(
    (Object.keys(spacings) as (keyof typeof spacings)[]).flatMap((spacing) =>
      (Object.keys(SIZES) as AvatarSize[]).map((size) => ({ spacing, size }))
    )
  )('spacing=$spacing size=$size', async ({ spacing, size }) => {
    const measure = (Group: typeof AvatarGroup, Item: typeof Avatar) => {
      render(
        <Stage>
          <Group spacing={spacing} size={size} max={3} data-testid="group" className="extra">
            <Item fallback="Ada Byron" status="online" size={size} />
            <Item src={RED} alt="Grace Hopper" status="away" size={size} />
            <Item fallback="Alan Turing" size={size} />
            <Item fallback="Edsger Dijkstra" size={size} />
            <Item fallback="Barbara Liskov" size={size} />
          </Group>
        </Stage>
      )
      const group = screen.getByTestId('group')
      const result = {
        children: Array.from(group.children).map((c) => rel(c, group)),
        counter: group.lastElementChild!.textContent,
        counterClass: group.lastElementChild!.className,
        groupClass: group.className,
        group: rel(group, screen.getByTestId('stage')),
      }
      cleanup()
      return result
    }
    const after = measure(AvatarGroup, Avatar)
    const before = measure(OldAvatarGroup, OldAvatar)

    // The AC's own numbers, not only "same as before".
    expect(after.children).toHaveLength(4)
    expect(after.counter).toBe('+2')
    const [a, b, c, counter] = after.children
    expect(b.left).toBe(a.left + a.width - spacings[spacing])
    expect(c.left).toBe(b.left + b.width - spacings[spacing])
    expect(counter.left).toBe(c.left + c.width - spacings[spacing])
    for (const child of after.children) {
      expect(child.width).toBe(SIZES[size])
      expect(child.height).toBe(SIZES[size])
      expect(child.top).toBe(a.top)
    }
    expect(after).toEqual(before)
  })
})

describe('consumer-visible differences from 0.23.1 (for the changeset)', () => {
  it('the root no longer clips, and its direct child is a wrapper span', async () => {
    render(
      <Stage>
        <OldAvatar src={RED} alt="Ada Byron" />
      </Stage>
    )
    await settled('image')
    // 0.23.1: the <img> (or the initials <span>) is the root's own child.
    expect(screen.getByRole('img').parentElement).toBe(root())
    expect(getComputedStyle(root()).overflow).toBe('hidden')
    cleanup()

    render(
      <Stage>
        <Avatar src={RED} alt="Ada Byron" />
      </Stage>
    )
    await settled('image')
    const img = screen.getByRole('img')
    expect(img.parentElement).not.toBe(root())
    expect(img.parentElement!.tagName).toBe('SPAN')
    expect(img.parentElement!.parentElement).toBe(root())
    expect(root().querySelector(':scope > img')).toBeNull()
    expect(getComputedStyle(root()).overflow).toBe('visible')
    expect(getComputedStyle(img.parentElement!).overflow).toBe('hidden')
  })
})

describe('evidence', () => {
  it('writes a contact sheet: 0.23.1 (top) and this build (bottom), every variant and size', async () => {
    await page.viewport(1260, 260)
    const row = (Component: typeof Avatar, label: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <span style={{ width: 62, font: '12px sans-serif' }}>{label}</span>
        {VARIANTS.flatMap((variant) =>
          (Object.keys(SIZES) as AvatarSize[]).map((size, i) => (
            <Component
              key={`${variant}-${size}`}
              variant={variant}
              size={size}
              status={STATUSES[i % 4]}
              {...(i % 2 ? { src: RED, alt: 'Ada Byron' } : { fallback: 'Ada Byron' })}
            />
          ))
        )}
      </div>
    )
    render(
      <div
        data-testid="sheet"
        style={{ position: 'fixed', left: 0, top: 0, padding: 16, background: '#e5e7eb' }}
      >
        {row(OldAvatar, '0.23.1')}
        {row(Avatar, 'this build')}
      </div>
    )
    await Promise.all(screen.getAllByRole('img').map((i) => (i as HTMLImageElement).decode()))
    const base64 = await page.screenshot({ element: screen.getByTestId('sheet'), save: false })
    await commands.writeFile('./avatar-contact-sheet.png', base64, 'base64')
  })
})
