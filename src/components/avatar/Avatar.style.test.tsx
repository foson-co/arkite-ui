import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Avatar, AvatarGroup, type AvatarSize, type AvatarVariant } from './Avatar'

// The status dot sits on the avatar's bottom-right corner. On a circle that
// corner lies outside the shape, so anything that clips the avatar to its
// shape must not also contain the dot. Only a layout engine can tell.

const sizes: Record<AvatarSize, number> = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64, '2xl': 80 }
const variants: AvatarVariant[] = ['circle', 'rounded', 'square']
const cases = variants.flatMap((variant) =>
  (Object.keys(sizes) as AvatarSize[]).map((size) => ({ variant, size }))
)

// 1x1 transparent GIF.
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

/** Ancestors that clip their content, nearest first. */
function clippingAncestors(element: Element): Element[] {
  const found: Element[] = []
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(node)
    if (overflowX !== 'visible' || overflowY !== 'visible') found.push(node)
  }
  return found
}

/**
 * The dot is a circle: sample its rim and its centre and ask the browser what
 * is painted there. Hit-testing honours `overflow` and rounded clips, so a
 * clipped part of the dot answers with something else.
 */
function expectFullyVisible(dot: Element) {
  const rect = dot.getBoundingClientRect()
  expect(rect.width).toBeGreaterThan(0)
  expect(rect.width).toBe(rect.height)

  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const radius = rect.width / 2 - 0.75
  expect(document.elementFromPoint(cx, cy), 'centre').toBe(dot)
  for (let angle = 0; angle < 360; angle += 45) {
    const x = cx + radius * Math.cos((angle * Math.PI) / 180)
    const y = cy + radius * Math.sin((angle * Math.PI) / 180)
    expect(document.elementFromPoint(x, y), `rim at ${angle}deg`).toBe(dot)
  }
}

describe('Avatar status dot', () => {
  it.each(cases)('is not clipped: $variant $size, initials', ({ variant, size }) => {
    render(<Avatar fallback="Ada Byron" status="online" variant={variant} size={size} />)
    const dot = screen.getByRole('status')

    expect(clippingAncestors(dot)).toEqual([])
    expectFullyVisible(dot)
  })

  it.each(cases)('is not clipped: $variant $size, image', ({ variant, size }) => {
    render(<Avatar src={PIXEL} alt="Ada Byron" status="busy" variant={variant} size={size} />)
    const dot = screen.getByRole('status')

    expect(clippingAncestors(dot)).toEqual([])
    expectFullyVisible(dot)
  })

  it.each(cases)('stays on the bottom-right corner: $variant $size', ({ variant, size }) => {
    const { container } = render(
      <Avatar fallback="Ada Byron" status="online" variant={variant} size={size} />
    )
    const root = container.firstElementChild!.getBoundingClientRect()
    const dot = screen.getByRole('status').getBoundingClientRect()

    expect(dot.right).toBe(root.right)
    expect(dot.bottom).toBe(root.bottom)
  })
})

describe('Avatar layout is unchanged', () => {
  it.each(cases)('$variant $size keeps its box', ({ variant, size }) => {
    const { container } = render(
      <Avatar fallback="Ada Byron" status="online" variant={variant} size={size} />
    )
    const rect = container.firstElementChild!.getBoundingClientRect()
    expect(rect.width).toBe(sizes[size])
    expect(rect.height).toBe(sizes[size])
  })

  it('still clips the image to a circle', () => {
    const { container } = render(<Avatar src={PIXEL} alt="Ada Byron" size="2xl" />)
    const root = container.firstElementChild!
    const rect = root.getBoundingClientRect()
    const image = screen.getByAltText('Ada Byron')

    // The image fills the box…
    expect(image.getBoundingClientRect().width).toBe(rect.width)
    expect(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)).toBe(
      image
    )
    // …but its corners are outside the circle and are not painted.
    const corner = document.elementFromPoint(rect.left + 1, rect.top + 1)
    expect(root.contains(corner)).toBe(false)
  })

  it('centres the initials', () => {
    const { container } = render(<Avatar fallback="Ada Byron" size="xl" />)
    const root = container.firstElementChild!.getBoundingClientRect()
    const text = screen.getByText('AB').getBoundingClientRect()

    expect(text.left + text.width / 2).toBeCloseTo(root.left + root.width / 2, 0)
    expect(text.top + text.height / 2).toBeCloseTo(root.top + root.height / 2, 0)
  })

  it.each([
    ['tight', 12],
    ['normal', 8],
    ['loose', 4],
  ] as const)('AvatarGroup spacing="%s" overlaps by %ipx', (spacing, overlap) => {
    render(
      <AvatarGroup spacing={spacing} data-testid="group">
        <Avatar fallback="Ada Byron" status="online" />
        <Avatar fallback="Grace Hopper" status="away" />
        <Avatar fallback="Alan Turing" />
      </AvatarGroup>
    )
    const [first, second, third] = Array.from(screen.getByTestId('group').children).map((child) =>
      child.getBoundingClientRect()
    )
    expect(second.left).toBe(first.right - overlap)
    expect(third.left).toBe(second.right - overlap)
    expect(second.top).toBe(first.top)
    expect(second.width).toBe(40)
  })
})
