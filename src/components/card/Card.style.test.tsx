import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { tokenColor } from '../../theme/__fixtures__/browser-color'
import { baselineShadow, paintedShadow } from '../../theme/__fixtures__/computed-shadow'
import {
  clickAndPark,
  readOutline,
  tabTo,
  whileHovered,
} from '../../theme/__fixtures__/interaction'
import { PRESET_CASES, SurfaceBlock } from '../../theme/__fixtures__/theme-matrix'
import { Button } from '../button/Button'
import { Card, CardContent, CardHeader, CardLink } from './Card'

// A card is separated from the page by its border, not by a shadow. Card.test
// checks the class names; this checks what those classes compile to.

const sides = ['Top', 'Right', 'Bottom', 'Left'] as const

/** The colour the browser resolves for a utility, read off a throwaway element. */
function resolvedBorderColor(): string {
  const probe = document.createElement('div')
  probe.style.borderTop = '1px solid hsl(var(--border))'
  document.body.appendChild(probe)
  const color = getComputedStyle(probe).borderTopColor
  probe.remove()
  return color
}

describe('Card elevation', () => {
  it('has no shadow and a 1px border in --border by default', () => {
    render(<Card data-testid="card">Body</Card>)
    const card = screen.getByTestId('card')
    const style = getComputedStyle(card)

    expect(style.boxShadow).toBe('none')
    const borderColor = resolvedBorderColor()
    for (const side of sides) {
      expect(style[`border${side}Width`], side).toBe('1px')
      expect(style[`border${side}Style`], side).toBe('solid')
      expect(style[`border${side}Color`], side).toBe(borderColor)
    }
  })

  it.each(['sm', 'md', 'lg'] as const)('shadow="%s" paints the v0.23.1 shadow', (shadow) => {
    render(
      <Card shadow={shadow} data-testid="card">
        Body
      </Card>
    )
    const expected = baselineShadow(shadow)
    expect(expected).not.toBe('none')
    expect(paintedShadow(screen.getByTestId('card'))).toBe(expected)
  })

  it('shadow="none" paints nothing', () => {
    render(
      <Card shadow="none" data-testid="card">
        Body
      </Card>
    )
    expect(getComputedStyle(screen.getByTestId('card')).boxShadow).toBe('none')
  })

  it('bordered={false} removes the border', () => {
    render(
      <Card bordered={false} data-testid="card">
        Body
      </Card>
    )
    const style = getComputedStyle(screen.getByTestId('card'))
    for (const side of sides) {
      expect(style[`border${side}Width`], side).toBe('0px')
    }
  })

  it('still lifts on hover when hoverable or clickable', () => {
    render(
      <>
        <Card hoverable data-testid="hoverable">
          Body
        </Card>
        <Card onClick={() => {}} data-testid="clickable">
          Body
        </Card>
      </>
    )
    for (const id of ['hoverable', 'clickable']) {
      const card = screen.getByTestId(id)
      // At rest: flat, like any other card.
      expect(getComputedStyle(card).boxShadow, id).toBe('none')
      expect(card, id).toHaveClass('hover:shadow-md', 'transition-shadow')
    }
  })
})

describe('Card with a CardLink (0.27-structure Design 3.1)', () => {
  const DEFAULT_LIGHT = PRESET_CASES.find((themed) => themed.id === 'default light')!.tokens

  function renderLinkCard() {
    render(
      <SurfaceBlock surface="background">
        <button type="button">Before</button>
        <Card data-testid="card" className="mt-4">
          <CardHeader
            title={<CardLink href="#batch-12">Batch 12</CardLink>}
            actions={<Button size="sm">Conflicts</Button>}
          />
          <CardContent>Body text</CardContent>
        </Card>
      </SurfaceBlock>
    )
    return {
      card: screen.getByTestId('card'),
      link: screen.getByRole('link', { name: 'Batch 12' }),
    }
  }

  it('keyboard focus on the link: the Card draws the outset ring frame, the link none (AC-07)', async () => {
    const { card, link } = renderLinkCard()
    expect(readOutline(card).style).toBe('none')

    await tabTo(link)
    const outline = readOutline(card)
    expect(outline).toMatchObject({ style: 'solid', width: 2, offset: 2, alpha: 1 })
    expect(outline.color).toEqual(tokenColor(DEFAULT_LIGHT.ring))
    expect(readOutline(link).style).toBe('none')

    // Another control in the card draws its own frame; the Card's goes away.
    const other = screen.getByRole('button', { name: 'Conflicts' })
    await tabTo(other)
    expect(readOutline(card).style).toBe('none')
    expect(readOutline(other).style).toBe('solid')
  })

  it('a pointer click that focuses the link draws no frame (AC-07)', async () => {
    const { card, link } = renderLinkCard()
    await clickAndPark(link)
    expect(document.activeElement).toBe(link)
    expect(readOutline(card).style).toBe('none')
    expect(readOutline(link).style).toBe('none')
  })

  it('pointer cursor and the same hover lift as an onClick card (AC-08)', async () => {
    const { card } = renderLinkCard()
    render(
      <>
        <Card onClick={() => {}} data-testid="clickable">
          Body
        </Card>
        <Card data-testid="plain">Body</Card>
      </>
    )
    const clickable = screen.getByTestId('clickable')
    const plain = screen.getByTestId('plain')

    expect(getComputedStyle(card).cursor).toBe('pointer')
    expect(getComputedStyle(plain).cursor).not.toBe('pointer')
    expect(getComputedStyle(card).boxShadow).toBe('none')

    const lifted = await whileHovered(clickable, () => paintedShadow(clickable))
    expect(lifted).toBe(baselineShadow('md'))
    expect(await whileHovered(card, () => paintedShadow(card))).toBe(lifted)
    expect(await whileHovered(plain, () => paintedShadow(plain))).toBe('none')
  })

  it('outside a Card, the link draws its own frame (AC-11)', async () => {
    render(
      <SurfaceBlock surface="background">
        <CardLink href="#x">Alone</CardLink>
      </SurfaceBlock>
    )
    const link = screen.getByRole('link', { name: 'Alone' })
    await tabTo(link)
    expect(readOutline(link)).toMatchObject({ style: 'solid', width: 2, offset: 2, alpha: 1 })
  })
})
