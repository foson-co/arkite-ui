import { createRef, type ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Steps } from './Steps'
import { LocaleProvider, zhTW } from '../../locale'
import { __resetWarnings } from '../../utils/deprecate'

const basicSteps = [{ label: 'Account' }, { label: 'Profile' }, { label: 'Review' }]

describe('Steps', () => {
  it('renders all step labels', () => {
    render(<Steps steps={basicSteps} currentStep={0} />)
    expect(screen.getByText('Account')).toBeInTheDocument()
    expect(screen.getByText('Profile')).toBeInTheDocument()
    expect(screen.getByText('Review')).toBeInTheDocument()
  })

  it('shows step numbers for current and upcoming steps', () => {
    render(<Steps steps={basicSteps} currentStep={0} />)
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('highlights current step with border-primary', () => {
    const { container } = render(<Steps steps={basicSteps} currentStep={1} />)
    // The second step dot (index 1) should have border-primary
    const dots = container.querySelectorAll('.rounded-full')
    expect(dots[1].className).toContain('border-primary')
    expect(dots[1].className).toContain('text-link')
  })

  it('marks completed steps with bg-primary and check icon', () => {
    const { container } = render(<Steps steps={basicSteps} currentStep={2} />)
    const dots = container.querySelectorAll('.rounded-full')

    // Steps 0 and 1 should be complete
    expect(dots[0].className).toContain('bg-primary')
    expect(dots[1].className).toContain('bg-primary')
    // Completed steps show check SVG instead of number
    expect(dots[0].querySelector('svg')).toBeInTheDocument()
    expect(dots[1].querySelector('svg')).toBeInTheDocument()
    // Current step should show number
    expect(dots[2].className).toContain('border-primary')
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('renders upcoming steps with muted styling', () => {
    const { container } = render(<Steps steps={basicSteps} currentStep={0} />)
    const dots = container.querySelectorAll('.rounded-full')
    // Steps 1 and 2 are upcoming
    expect(dots[1].className).toContain('border-muted-foreground/30')
    expect(dots[2].className).toContain('border-muted-foreground/30')
  })

  it('renders horizontal orientation by default', () => {
    const { container } = render(<Steps steps={basicSteps} currentStep={0} />)
    const root = container.firstElementChild!
    expect(root.className).toContain('items-center')
    expect(root.className).not.toContain('flex-col')
  })

  it('renders vertical orientation', () => {
    const { container } = render(
      <Steps steps={basicSteps} currentStep={0} orientation="vertical" />
    )
    const root = container.firstElementChild!
    expect(root.className).toContain('flex-col')
  })

  it('renders step descriptions', () => {
    const stepsWithDesc = [
      { label: 'Step 1', description: 'Enter your email' },
      { label: 'Step 2', description: 'Set a password' },
    ]
    render(<Steps steps={stepsWithDesc} currentStep={0} />)
    expect(screen.getByText('Enter your email')).toBeInTheDocument()
    expect(screen.getByText('Set a password')).toBeInTheDocument()
  })

  it('does not render connector line after the last step', () => {
    const { container } = render(<Steps steps={basicSteps} currentStep={0} />)
    // Connector lines are divs with h-0.5 (horizontal). There should be 2 for 3 steps.
    const connectors = container.querySelectorAll('.h-0\\.5')
    expect(connectors.length).toBe(2)
  })
})

describe('Steps — per-step status and actions', () => {
  it('renders an ordered list with one item per step', () => {
    const ref = createRef<HTMLOListElement>()
    render(<Steps ref={ref} steps={basicSteps} currentStep={0} />)
    expect(ref.current?.tagName).toBe('OL')
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('marks the current step with aria-current="step"', () => {
    render(<Steps steps={basicSteps} currentStep={1} />)
    const items = screen.getAllByRole('listitem')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[0]).not.toHaveAttribute('aria-current')
  })

  it('uses step.status over the derived status, with sr-only status text', () => {
    const { container } = render(
      <Steps
        steps={[
          { label: 'Basics' },
          { label: 'Images', status: 'warning' },
          { label: 'Price', status: 'destructive' },
        ]}
        currentStep={1}
      />
    )
    const dots = container.querySelectorAll('.rounded-full')
    expect(dots[1].className).toContain('bg-warning')
    expect(dots[2].className).toContain('bg-destructive')
    expect(dots[1]).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Warning')).toHaveClass('sr-only')
    expect(screen.getByText('Error')).toHaveClass('sr-only')
    expect(screen.getByText('Completed')).toHaveClass('sr-only')
    // The connector after a warning step is warning-colored.
    const connectors = container.querySelectorAll('.h-0\\.5')
    expect(connectors[0].className).toContain('bg-primary')
    expect(connectors[1].className).toContain('bg-warning')
  })

  it('makes a step with onClick a button named by label and status', () => {
    const onClick = vi.fn()
    render(
      <LocaleProvider locale={zhTW}>
        <Steps
          steps={[{ label: '價格', onClick, description: '設定售價', hint: '至少 1 元' }]}
          currentStep={1}
        />
      </LocaleProvider>
    )
    const button = screen.getByRole('button', { name: '價格 已完成' })
    expect(button).toHaveAccessibleDescription('設定售價 至少 1 元')
    button.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('puts aria-current on the link of a current step and passes active to renderLink', () => {
    const renderLink = vi.fn(
      ({
        href,
        children,
        className,
      }: {
        href: string
        children: ReactNode
        className?: string
      }) => (
        <a href={href} className={className}>
          {children}
        </a>
      )
    )
    render(
      <Steps
        steps={[{ label: 'A', href: '/a' }, { label: 'B' }]}
        currentStep={0}
        renderLink={renderLink}
      />
    )
    expect(renderLink.mock.calls[0][0]).toMatchObject({ href: '/a', active: true })
    expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute('aria-current', 'step')
    expect(screen.getAllByRole('listitem')[0]).not.toHaveAttribute('aria-current')
  })

  it('warns once when more than one step is current', () => {
    __resetWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<Steps steps={[{ label: 'A' }, { label: 'B', status: 'current' }]} currentStep={0} />)
    expect(warn).toHaveBeenCalledTimes(1)
    const marked = screen.getAllByRole('listitem').filter((li) => li.hasAttribute('aria-current'))
    expect(marked).toHaveLength(2)
    warn.mockRestore()
  })
})
