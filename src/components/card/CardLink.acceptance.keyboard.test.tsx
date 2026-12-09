import { cleanup, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../button'
import { ConfirmDialog } from '../confirm-dialog'
import { Card, CardContent, CardHeader, CardLink } from './Card'

// 0.27-structure S1 — independent acceptance tests under real input
// (pipeline-verifier, round 01): Playwright pointer and keyboard through
// `vitest/browser`, Chromium's role and name over CDP. Skipped in jsdom.

const realBrowser = !navigator.userAgent.includes('jsdom')
const vb = () => import('vitest/browser')

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.getSelection()?.removeAllRanges()
})

function count(el: Element) {
  const c = { n: 0 }
  el.addEventListener('click', (e) => {
    c.n++
    // Keep the test page where it is; hash links would only scroll anyway.
    e.preventDefault()
  })
  return c
}

function Page({ onAction, link }: { onAction?: () => void; link?: React.ReactNode }) {
  return (
    <>
      <button type="button">Before</button>
      <Card data-testid="card">
        <CardHeader
          title={link ?? <CardLink href="#batch-12">Batch 12</CardLink>}
          actions={
            <Button size="sm" onClick={onAction}>
              Conflicts 3
            </Button>
          }
        />
        <CardContent>
          <p data-testid="body">
            Body text that is long enough to drag across and select part of it.
          </p>
          <a href="#deliverable">Deliverable</a>
        </CardContent>
      </Card>
      <button type="button">After</button>
    </>
  )
}

const link = () => document.querySelector<HTMLElement>('.arkite-card-link')!

describe.skipIf(!realBrowser)('CardLink acceptance (Chromium, real input)', () => {
  it('AC-01: Chromium role link named "Batch 12"; the Card root has no role of its own', async () => {
    const { commands } = await vb()
    render(<Page />)
    expect(await commands.getAXName('.arkite-card-link')).toEqual({
      role: 'link',
      name: 'Batch 12',
      description: '',
    })
    const card = await commands.getAXName('[data-testid="card"]')
    expect(card?.role).not.toBe('button')
    expect(card?.role).not.toBe('link')
  })

  it('AC-02: a real click on body text / card padding → the link gets exactly one click', async () => {
    const { userEvent } = await vb()
    render(<Page />)
    const c = count(link())
    await userEvent.click(screen.getByTestId('body'))
    expect(c.n).toBe(1)
    // Top-left corner of the card: padding, not any child control.
    await userEvent.click(screen.getByTestId('card'), { position: { x: 3, y: 3 } })
    expect(c.n).toBe(2)
  })

  it('AC-02: onClick-only CardLink (a <button>) runs onClick once per card click', async () => {
    const { userEvent } = await vb()
    const onClick = vi.fn()
    render(<Page link={<CardLink onClick={onClick}>Batch 12</CardLink>} />)
    await userEvent.click(screen.getByTestId('body'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('AC-03: a real click on the link itself is one click', async () => {
    const { userEvent } = await vb()
    render(<Page />)
    const c = count(link())
    await userEvent.click(link())
    expect(c.n).toBe(1)
  })

  it('AC-04: real clicks on the actions Button, the inner link and a ConfirmDialog confirm button never reach the CardLink', async () => {
    const { userEvent } = await vb()
    const onConfirm = vi.fn()
    function CardWithDialog() {
      const [open, setOpen] = useState(false)
      return (
        <Card data-testid="card">
          <CardHeader
            title={<CardLink href="#batch-12">Batch 12</CardLink>}
            actions={
              <Button size="sm" onClick={() => setOpen(true)}>
                Delete
              </Button>
            }
          />
          <CardContent>
            <p data-testid="body">Body</p>
            <a href="#deliverable">Deliverable</a>
            <ConfirmDialog
              open={open}
              onClose={() => setOpen(false)}
              title="Delete batch?"
              confirmLabel="Yes delete"
              onConfirm={() => {
                onConfirm()
                setOpen(false)
              }}
            />
          </CardContent>
        </Card>
      )
    }
    render(<CardWithDialog />)
    const c = count(link())
    const deliverable = screen.getByRole('link', { name: 'Deliverable' })
    deliverable.addEventListener('click', (e) => e.preventDefault())
    await userEvent.click(deliverable)
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    const dialog = await screen.findByRole('alertdialog')
    // Non-interactive text inside the portal, then the confirm button.
    await userEvent.click(screen.getByText('Delete batch?'))
    await userEvent.click(screen.getByRole('button', { name: 'Yes delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(dialog.isConnected).toBe(false)
    expect(c.n).toBe(0)
  })

  it.each([['Shift'], ['Alt'], ['Control'], ['Meta']] as const)(
    'AC-05: %s+click on body text forwards nothing and is not prevented',
    async (mod) => {
      const { userEvent } = await vb()
      render(<Page />)
      const c = count(link())
      const seen: boolean[] = []
      const onDoc = (e: Event) => seen.push(e.defaultPrevented)
      document.addEventListener('click', onDoc)
      await userEvent.click(screen.getByTestId('body'), { modifiers: [mod] })
      document.removeEventListener('click', onDoc)
      expect(c.n).toBe(0)
      expect(seen.every((p) => p === false)).toBe(true)
    }
  )

  it('AC-05: middle-button click on body text forwards nothing', async () => {
    const { userEvent } = await vb()
    render(<Page />)
    const c = count(link())
    const aux = vi.fn()
    link().addEventListener('auxclick', aux)
    await userEvent.click(screen.getByTestId('body'), { button: 'middle' })
    expect(c.n).toBe(0)
    expect(aux).not.toHaveBeenCalled()
  })

  it('AC-05: drag-selecting text in the body (selection at click time) forwards nothing', async () => {
    render(<Page />)
    const c = count(link())
    const body = screen.getByTestId('body')
    // A real drag over the text: mousedown, move, mouseup on the same element
    // makes Chromium fire click with the text selected.
    const { userEvent } = await vb()
    await userEvent.dragAndDrop(body, body, {
      sourcePosition: { x: 2, y: 5 },
      targetPosition: { x: 120, y: 5 },
    })
    const selected = window.getSelection()?.toString() ?? ''
    // Guard: the drag must really have selected text, or this test proves nothing.
    expect(selected.length).toBeGreaterThan(0)
    expect(c.n).toBe(0)
  })

  it('AC-06: Tab order Before → link → Conflicts 3 → Deliverable → After; the Card never focused; Enter fires once', async () => {
    const { userEvent } = await vb()
    render(<Page />)
    const card = screen.getByTestId('card')
    const c = count(link())
    await userEvent.click(screen.getByRole('button', { name: 'Before' }))
    const seen: string[] = []
    for (let i = 0; i < 4; i++) {
      await userEvent.tab()
      expect(document.activeElement).not.toBe(card)
      seen.push(document.activeElement?.textContent ?? '')
    }
    expect(seen).toEqual(['Batch 12', 'Conflicts 3', 'Deliverable', 'After'])
    await userEvent.tab({ shift: true })
    await userEvent.tab({ shift: true })
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(link())
    await userEvent.keyboard('{Enter}')
    expect(c.n).toBe(1)
  })

  it('AC-06: onClick-only CardLink — Enter once, Space once', async () => {
    const { userEvent } = await vb()
    const onClick = vi.fn()
    render(<Page link={<CardLink onClick={onClick}>Batch 12</CardLink>} />)
    await userEvent.click(screen.getByRole('button', { name: 'Before' }))
    await userEvent.tab()
    expect(document.activeElement).toBe(link())
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('AC-02 / AC-05: text selected elsewhere before the click (an input, page text) does not block a plain click', async () => {
    const { userEvent } = await vb()
    render(
      <>
        <input data-testid="search" defaultValue="batch twelve" />
        <p data-testid="outside">Page text outside the card</p>
        <Page />
      </>
    )
    const c = count(link())
    const input = screen.getByTestId('search') as HTMLInputElement
    await userEvent.click(input)
    input.select()
    await userEvent.click(screen.getByTestId('body'))
    expect(c.n).toBe(1)
    const range = document.createRange()
    range.selectNodeContents(screen.getByTestId('outside'))
    window.getSelection()!.removeAllRanges()
    window.getSelection()!.addRange(range)
    await userEvent.click(screen.getByTestId('body'))
    expect(c.n).toBe(2)
  })
})
