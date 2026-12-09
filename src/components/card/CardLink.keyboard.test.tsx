import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Card, CardContent, CardHeader, CardLink } from './Card'

// 0.27-structure S1 (Design 3.1, 8) with real input and Chromium's own
// accessibility tree: Tab order through a Card with a CardLink, Enter on the
// link, and the role and name Chromium computes for it (getAXName over CDP,
// src/test-commands.ax.ts). The `unit` project picks up *.keyboard.test.tsx
// too; there is no real keyboard or Chromium there, so it skips.

const realBrowser = !navigator.userAgent.includes('jsdom')

async function browser() {
  return import('vitest/browser')
}

afterEach(() => {
  vi.restoreAllMocks()
})

function Page({ onLink }: { onLink: () => void }) {
  return (
    <>
      <button type="button">Before</button>
      <Card data-testid="card">
        <CardHeader
          title={
            <CardLink
              href="#batch-12"
              onClick={() => {
                onLink()
              }}
            >
              Batch 12
            </CardLink>
          }
          actions={<button type="button">Conflicts 3</button>}
        />
        <CardContent>
          <p>Body text</p>
          <a href="#deliverable">Deliverable</a>
        </CardContent>
      </Card>
      <button type="button">After</button>
    </>
  )
}

describe.skipIf(!realBrowser)('CardLink in Chromium', () => {
  it('Tab goes Before → the link → the card controls → After; the Card is never focused', async () => {
    const { userEvent } = await browser()
    render(<Page onLink={() => {}} />)
    const card = screen.getByTestId('card')
    const order = ['Before', 'Batch 12', 'Conflicts 3', 'Deliverable', 'After']
    screen.getByRole('button', { name: 'Before' }).focus()
    const visited = [document.activeElement?.textContent]
    for (let i = 1; i < order.length; i++) {
      await userEvent.tab()
      expect(document.activeElement).not.toBe(card)
      visited.push(document.activeElement?.textContent)
    }
    expect(visited).toEqual(order)
  })

  it('Enter on the link activates it exactly once', async () => {
    const { userEvent } = await browser()
    const onLink = vi.fn()
    render(<Page onLink={onLink} />)
    const link = screen.getByRole('link', { name: 'Batch 12' })
    screen.getByRole('button', { name: 'Before' }).focus()
    await userEvent.tab()
    expect(document.activeElement).toBe(link)
    await userEvent.keyboard('{Enter}')
    expect(onLink).toHaveBeenCalledTimes(1)
  })

  it('a real click on the body text activates the link once; on a card control, not at all', async () => {
    const { userEvent } = await browser()
    const onLink = vi.fn()
    render(<Page onLink={onLink} />)
    await userEvent.click(screen.getByText('Body text'))
    expect(onLink).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: 'Conflicts 3' }))
    await userEvent.click(screen.getByRole('link', { name: 'Batch 12' }))
    expect(onLink).toHaveBeenCalledTimes(2)
  })

  it('Chromium: the link is role link named by the title; the Card has no role of its own', async () => {
    const { commands } = await browser()
    render(<Page onLink={() => {}} />)
    expect(await commands.getAXName('[data-testid="card"] .arkite-card-link')).toMatchObject({
      role: 'link',
      name: 'Batch 12',
    })
    // A plain `div` may be left out of the tree altogether (null): no role either way.
    const card = await commands.getAXName('[data-testid="card"]')
    expect(card?.role).not.toBe('button')
    expect(card?.name ?? '').toBe('')
  })
})
