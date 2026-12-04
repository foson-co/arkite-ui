import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { baselineShadow, paintedShadow } from '../../theme/__fixtures__/computed-shadow'
import { Card } from './Card'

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
