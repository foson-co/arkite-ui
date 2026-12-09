import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { CollapsibleSection } from './CollapsibleSection'

describe('CollapsibleSection', () => {
  it('renders the title', () => {
    render(<CollapsibleSection title="Settings">Content</CollapsibleSection>)
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('shows content when defaultOpen=true', () => {
    render(
      <CollapsibleSection title="Settings" defaultOpen>
        Visible content
      </CollapsibleSection>
    )
    expect(screen.getByText('Visible content')).toBeInTheDocument()
  })

  it('hides content when defaultOpen=false', () => {
    render(
      <CollapsibleSection title="Settings" defaultOpen={false}>
        Hidden content
      </CollapsibleSection>
    )
    expect(screen.queryByText('Hidden content')).not.toBeInTheDocument()
  })

  it('toggles content on header click', async () => {
    const user = userEvent.setup()
    render(
      <CollapsibleSection title="Settings" defaultOpen={false}>
        Toggle me
      </CollapsibleSection>
    )
    expect(screen.queryByText('Toggle me')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button'))
    expect(screen.getByText('Toggle me')).toBeInTheDocument()

    await user.click(screen.getByRole('button'))
    expect(screen.queryByText('Toggle me')).not.toBeInTheDocument()
  })

  it('works in controlled mode', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(
      <CollapsibleSection title="Settings" open={false} onOpenChange={onOpenChange}>
        Controlled
      </CollapsibleSection>
    )
    expect(screen.queryByText('Controlled')).not.toBeInTheDocument()

    const user = userEvent.setup()
    await user.click(screen.getByRole('button'))
    expect(onOpenChange).toHaveBeenCalledWith(true)

    // Content still hidden because parent hasn't updated `open`
    expect(screen.queryByText('Controlled')).not.toBeInTheDocument()

    rerender(
      <CollapsibleSection title="Settings" open onOpenChange={onOpenChange}>
        Controlled
      </CollapsibleSection>
    )
    expect(screen.getByText('Controlled')).toBeInTheDocument()
  })

  it('renders description', () => {
    render(
      <CollapsibleSection title="Settings" description="Advanced options">
        Content
      </CollapsibleSection>
    )
    expect(screen.getByText('Advanced options')).toBeInTheDocument()
  })

  it('renders rightSlot', () => {
    render(
      <CollapsibleSection title="Settings" rightSlot={<span>3 items</span>}>
        Content
      </CollapsibleSection>
    )
    expect(screen.getByText('3 items')).toBeInTheDocument()
  })

  it('does not toggle when disabled', async () => {
    const user = userEvent.setup()
    render(
      <CollapsibleSection title="Settings" defaultOpen={false} disabled>
        Should stay hidden
      </CollapsibleSection>
    )
    await user.click(screen.getByRole('button'))
    expect(screen.queryByText('Should stay hidden')).not.toBeInTheDocument()
  })

  it('applies disabled opacity', () => {
    const { container } = render(
      <CollapsibleSection title="Settings" disabled>
        Content
      </CollapsibleSection>
    )
    expect(container.firstChild).toHaveClass('opacity-50')
  })

  it('applies custom className', () => {
    const { container } = render(
      <CollapsibleSection title="Settings" className="my-custom-class">
        Content
      </CollapsibleSection>
    )
    expect(container.firstChild).toHaveClass('my-custom-class')
  })

  it('sets aria-expanded based on open state', async () => {
    const user = userEvent.setup()
    render(
      <CollapsibleSection title="Settings" defaultOpen={false}>
        Content
      </CollapsibleSection>
    )
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-expanded', 'false')

    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
  })

  it('rotates chevron icon when open', () => {
    const { container } = render(
      <CollapsibleSection title="Settings" defaultOpen>
        Content
      </CollapsibleSection>
    )
    const svg = container.querySelector('svg')
    expect(svg).toHaveClass('rotate-90')
  })

  it('points aria-controls at the content only while it is rendered', async () => {
    const user = userEvent.setup()
    render(<CollapsibleSection title="Settings">Body</CollapsibleSection>)
    const button = screen.getByRole('button')
    const contentId = button.getAttribute('aria-controls')
    expect(contentId).toBeTruthy()
    expect(document.getElementById(contentId!)).toHaveTextContent('Body')

    await user.click(button)
    expect(button).not.toHaveAttribute('aria-controls')
  })
})

describe('CollapsibleSection keepMounted', () => {
  it('renders hidden content from the start and keeps aria-controls valid', async () => {
    const user = userEvent.setup()
    render(
      <CollapsibleSection title="Settings" defaultOpen={false} keepMounted>
        <input aria-label="Name" />
      </CollapsibleSection>
    )
    const button = screen.getByRole('button', { name: 'Settings' })
    const content = document.getElementById(button.getAttribute('aria-controls')!)
    expect(content).toHaveAttribute('hidden')

    await user.click(button)
    expect(content).not.toHaveAttribute('hidden')
    expect(button).toHaveAttribute('aria-controls', content!.id)
    await user.type(screen.getByLabelText('Name'), 'Ada')

    await user.click(button)
    expect(content).toHaveAttribute('hidden')
    expect(button).toHaveAttribute('aria-controls', content!.id)

    await user.click(button)
    expect(screen.getByLabelText('Name')).toHaveValue('Ada')
  })
})

describe('CollapsibleSection headingLevel and description', () => {
  it('wraps only the toggle button in the heading', () => {
    render(
      <CollapsibleSection title="Settings" headingLevel={3} rightSlot={<span>3 items</span>}>
        Body
      </CollapsibleSection>
    )
    const heading = screen.getByRole('heading', { level: 3, name: 'Settings' })
    expect(heading.tagName).toBe('H3')
    expect(heading.children).toHaveLength(1)
    expect(heading.firstElementChild).toBe(screen.getByRole('button'))
    expect(heading).not.toHaveTextContent('3 items')
  })

  it('renders no heading without headingLevel', () => {
    render(<CollapsibleSection title="Settings">Body</CollapsibleSection>)
    expect(screen.queryByRole('heading')).toBeNull()
  })

  it('names the button by the title and describes it by the description', () => {
    render(
      <CollapsibleSection title="Settings" description="Advanced options">
        Body
      </CollapsibleSection>
    )
    const button = screen.getByRole('button')
    expect(button).toHaveAccessibleName('Settings')
    expect(button).toHaveAccessibleDescription('Advanced options')
    expect(button).toHaveTextContent('Advanced options')
    expect(button.querySelector('div, p')).toBeNull()
  })

  it('accepts heading levels 2 to 6 only', () => {
    const ok = [2, 3, 4, 5, 6].map((level) => (
      <CollapsibleSection key={level} title="t" headingLevel={level as 2 | 3 | 4 | 5 | 6}>
        x
      </CollapsibleSection>
    ))
    const tooLow = (
      // @ts-expect-error 1 is not an allowed heading level
      <CollapsibleSection title="t" headingLevel={1}>
        x
      </CollapsibleSection>
    )
    const tooHigh = (
      // @ts-expect-error 7 is not an allowed heading level
      <CollapsibleSection title="t" headingLevel={7}>
        x
      </CollapsibleSection>
    )
    expect([ok, tooLow, tooHigh]).toHaveLength(3)
  })
})
