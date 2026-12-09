import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { paintedShadow } from '../../theme/__fixtures__/computed-shadow'
import {
  clickAndPark,
  readOutline,
  tabTo,
  whileHovered,
} from '../../theme/__fixtures__/interaction'
import { Card, CardContent, CardHeader, CardLink } from './Card'

// 0.27-structure S1 — independent acceptance tests, computed styles
// (pipeline-verifier, round 01): AC-07, AC-08, AC-11 in the real stylesheet.

afterEach(() => cleanup())

/** The computed value of `--color-ring` as a colour, in the browser's own serialisation. */
function ringColor(): string {
  const probe = document.createElement('span')
  probe.style.outlineColor = 'var(--color-ring)'
  probe.style.outlineStyle = 'solid'
  document.body.appendChild(probe)
  const color = getComputedStyle(probe).outlineColor
  probe.remove()
  return color
}

function Scene({ link }: { link: React.ReactNode }) {
  return (
    <div className="p-8">
      <button type="button">Before</button>
      <Card data-testid="card" className="mt-4">
        <CardHeader title={link} actions={<button type="button">Act</button>} />
        <CardContent>
          <p data-testid="body">Body text</p>
        </CardContent>
      </Card>
      <Card data-testid="plain" className="mt-4">
        <CardContent>Plain</CardContent>
      </Card>
    </div>
  )
}

const variants: Array<[string, () => React.ReactNode]> = [
  ['href', () => <CardLink href="#a">Batch 12</CardLink>],
  ['onClick button', () => <CardLink onClick={() => {}}>Batch 12</CardLink>],
  [
    'renderLink',
    () => (
      <CardLink
        href="#r"
        renderLink={({ href, children, className }) => (
          <a href={href} className={className} data-router="">
            {children}
          </a>
        )}
      >
        Batch 12
      </CardLink>
    ),
  ],
]

describe('CardLink acceptance — computed styles', () => {
  it.each(variants)(
    'AC-07 (%s): keyboard focus → Card outline solid 2px offset 2px in --color-ring; the link none',
    async (_, link) => {
      render(<Scene link={link()} />)
      const card = screen.getByTestId('card')
      const primary = document.querySelector<HTMLElement>('.arkite-card-link')!
      expect(readOutline(card).style).toBe('none')
      await tabTo(primary)
      expect(document.activeElement).toBe(primary)
      const cs = getComputedStyle(card)
      expect(cs.outlineStyle).toBe('solid')
      expect(cs.outlineWidth).toBe('2px')
      expect(cs.outlineOffset).toBe('2px')
      expect(cs.outlineColor).toBe(ringColor())
      expect(getComputedStyle(primary).outlineStyle).toBe('none')
    }
  )

  it('AC-07: focus by pointer click on the link → no frame on the Card', async () => {
    render(<Scene link={<CardLink href="#a">Batch 12</CardLink>} />)
    const card = screen.getByTestId('card')
    const primary = document.querySelector<HTMLElement>('.arkite-card-link')!
    primary.addEventListener('click', (e) => e.preventDefault())
    await clickAndPark(primary)
    expect(document.activeElement).toBe(primary)
    expect(getComputedStyle(card).outlineStyle).toBe('none')
  })

  it('AC-07: a pointer click on the body text (forwarded) → no frame on the Card', async () => {
    render(<Scene link={<CardLink onClick={() => {}}>Batch 12</CardLink>} />)
    const card = screen.getByTestId('card')
    await clickAndPark(screen.getByTestId('body'))
    expect(getComputedStyle(card).outlineStyle).toBe('none')
  })

  it.each(variants)(
    'AC-08 (%s): cursor pointer and the hover lift; a plain Card is neither',
    async (_, link) => {
      render(<Scene link={link()} />)
      render(
        <Card onClick={() => {}} data-testid="clickable">
          x
        </Card>
      )
      const card = screen.getByTestId('card')
      const plain = screen.getByTestId('plain')
      const clickable = screen.getByTestId('clickable')
      expect(getComputedStyle(card).cursor).toBe('pointer')
      expect(getComputedStyle(plain).cursor).not.toBe('pointer')
      const ref = await whileHovered(clickable, () => paintedShadow(clickable))
      expect(ref).not.toBe('none')
      expect(await whileHovered(card, () => paintedShadow(card))).toBe(ref)
      expect(await whileHovered(plain, () => paintedShadow(plain))).toBe('none')
    }
  )

  it('AC-11: outside a Card, keyboard focus draws the link’s own solid frame', async () => {
    render(
      <div className="p-8">
        <button type="button">Before</button>
        <CardLink onClick={() => {}}>Alone</CardLink>
      </div>
    )
    const alone = screen.getByRole('button', { name: 'Alone' })
    await tabTo(alone)
    expect(getComputedStyle(alone).outlineStyle).toBe('solid')
  })
})
