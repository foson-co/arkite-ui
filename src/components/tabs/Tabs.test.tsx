import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { __resetWarnings } from '../../utils/deprecate'
import { Badge } from '../badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

function renderTabs(props: React.ComponentProps<typeof Tabs> = {}) {
  return render(
    <Tabs defaultValue="tab1" {...props}>
      <TabsList>
        <TabsTrigger value="tab1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        <TabsTrigger value="tab3" disabled>
          Tab 3
        </TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">Content 1</TabsContent>
      <TabsContent value="tab2">Content 2</TabsContent>
      <TabsContent value="tab3">Content 3</TabsContent>
    </Tabs>
  )
}

describe('Tabs', () => {
  it('renders all tab triggers', () => {
    renderTabs()

    expect(screen.getByRole('tab', { name: 'Tab 1' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Tab 3' })).toBeInTheDocument()
  })

  it('shows active tab content based on defaultValue', () => {
    renderTabs()

    expect(screen.getByText('Content 1')).toBeInTheDocument()
    expect(screen.queryByText('Content 2')).not.toBeInTheDocument()
    expect(screen.queryByText('Content 3')).not.toBeInTheDocument()
  })

  it('switches tab content on click', async () => {
    const user = userEvent.setup()
    renderTabs()

    expect(screen.getByText('Content 1')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Tab 2' }))

    expect(screen.queryByText('Content 1')).not.toBeInTheDocument()
    expect(screen.getByText('Content 2')).toBeInTheDocument()
  })

  it('does not switch to a disabled tab', async () => {
    const user = userEvent.setup()
    renderTabs()

    await user.click(screen.getByRole('tab', { name: 'Tab 3' }))

    expect(screen.getByText('Content 1')).toBeInTheDocument()
    expect(screen.queryByText('Content 3')).not.toBeInTheDocument()
  })

  it('marks the disabled trigger as disabled', () => {
    renderTabs()

    expect(screen.getByRole('tab', { name: 'Tab 3' })).toBeDisabled()
  })

  it('applies custom className to the root element', () => {
    const { container } = renderTabs({ className: 'my-custom-class' })

    expect(container.firstChild).toHaveClass('my-custom-class')
  })

  it('renders with a controlled value', () => {
    render(
      <Tabs value="tab2">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content 1</TabsContent>
        <TabsContent value="tab2">Content 2</TabsContent>
      </Tabs>
    )

    expect(screen.queryByText('Content 1')).not.toBeInTheDocument()
    expect(screen.getByText('Content 2')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true')
  })

  it('calls onChange when a tab is clicked', async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    renderTabs({ onChange: handleChange })

    await user.click(screen.getByRole('tab', { name: 'Tab 2' }))

    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith('tab2')
  })

  it('still supports the deprecated onValueChange alias', async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()

    renderTabs({ onValueChange: handleChange })

    await user.click(screen.getByRole('tab', { name: 'Tab 2' }))

    expect(handleChange).toHaveBeenCalledTimes(1)
    expect(handleChange).toHaveBeenCalledWith('tab2')
  })
})

describe('Tabs orientation', () => {
  const renderUnderlineTabs = (orientation?: 'horizontal' | 'vertical') =>
    render(
      <Tabs defaultValue="a" variant="underline" orientation={orientation}>
        <TabsList>
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b">Beta</TabsTrigger>
          <TabsTrigger value="c" disabled>
            Gamma
          </TabsTrigger>
          <TabsTrigger value="d">Delta</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
        <TabsContent value="d">Panel D</TabsContent>
      </Tabs>
    )

  it('declares its axis on the tablist', () => {
    renderUnderlineTabs('vertical')
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
  })

  it('defaults to horizontal', () => {
    renderUnderlineTabs()
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'horizontal')
  })

  it('moves the underline rule to the inline edge when vertical', () => {
    renderUnderlineTabs('vertical')
    // Regression guard for the reason this is a prop and not a className:
    // a bottom rule points across the reading direction in a side strip.
    expect(screen.getByRole('tab', { name: 'Alpha' }).className).toContain('border-e-2')
    expect(screen.getByRole('tab', { name: 'Alpha' }).className).not.toContain('border-b-2')
  })

  it('keeps a single tab stop via roving tabindex', () => {
    renderUnderlineTabs()
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('tabindex', '-1')
  })
})

describe('Tabs keyboard navigation', () => {
  const setup = (orientation?: 'horizontal' | 'vertical') => {
    const onChange = vi.fn()
    render(
      <Tabs defaultValue="a" orientation={orientation} onChange={onChange}>
        <TabsList>
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b">Beta</TabsTrigger>
          <TabsTrigger value="c" disabled>
            Gamma
          </TabsTrigger>
          <TabsTrigger value="d">Delta</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
        <TabsContent value="d">Panel D</TabsContent>
      </Tabs>
    )
    return { onChange }
  }

  it('moves along the horizontal axis with left/right', async () => {
    const user = userEvent.setup()
    const { onChange } = setup()
    screen.getByRole('tab', { name: 'Alpha' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith('b')
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus()
  })

  it('ignores the cross-axis keys', async () => {
    const user = userEvent.setup()
    const { onChange } = setup()
    screen.getByRole('tab', { name: 'Alpha' }).focus()
    await user.keyboard('{ArrowDown}')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('moves along the vertical axis with up/down', async () => {
    const user = userEvent.setup()
    const { onChange } = setup('vertical')
    screen.getByRole('tab', { name: 'Alpha' }).focus()
    await user.keyboard('{ArrowDown}')
    expect(onChange).toHaveBeenLastCalledWith('b')
  })

  it('skips disabled tabs and wraps around', async () => {
    const user = userEvent.setup()
    const { onChange } = setup()
    screen.getByRole('tab', { name: 'Beta' }).focus()
    await user.keyboard('{ArrowRight}')
    // Gamma is disabled → Delta
    expect(onChange).toHaveBeenLastCalledWith('d')
    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith('a')
  })

  it('jumps to the ends with Home and End', async () => {
    const user = userEvent.setup()
    const { onChange } = setup()
    screen.getByRole('tab', { name: 'Beta' }).focus()
    await user.keyboard('{End}')
    expect(onChange).toHaveBeenLastCalledWith('d')
    await user.keyboard('{Home}')
    expect(onChange).toHaveBeenLastCalledWith('a')
  })
})

describe('TabsContent keepMounted', () => {
  function renderKept(contentProps: Partial<React.ComponentProps<typeof TabsContent>>) {
    return render(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content 1</TabsContent>
        <TabsContent value="tab2" {...contentProps}>
          <input aria-label="Name" />
        </TabsContent>
      </Tabs>
    )
  }

  it('renders the inactive panel hidden and keeps its state', async () => {
    __resetWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const user = userEvent.setup()
    renderKept({ keepMounted: true })
    const input = screen.getByLabelText('Name')
    expect(input.closest('[role="tabpanel"]')).toHaveAttribute('hidden')

    await user.click(screen.getByRole('tab', { name: 'Tab 2' }))
    expect(input.closest('[role="tabpanel"]')).not.toHaveAttribute('hidden')
    await user.type(input, 'Ada')
    await user.click(screen.getByRole('tab', { name: 'Tab 1' }))
    await user.click(screen.getByRole('tab', { name: 'Tab 2' }))
    expect(screen.getByLabelText('Name')).toHaveValue('Ada')
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('forceMount still works, warns once as deprecated, and does not reach the DOM', () => {
    __resetWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender, unmount } = renderKept({ forceMount: true })
    const panel = screen.getByLabelText('Name').closest('[role="tabpanel"]')
    expect(panel).toHaveAttribute('hidden')
    expect(panel).not.toHaveAttribute('forceMount')
    rerender(
      <Tabs defaultValue="tab1">
        <TabsContent value="tab2" forceMount>
          x
        </TabsContent>
      </Tabs>
    )
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toMatch(/^\[arkite-ui\] TabsContent: `forceMount`.*`keepMounted`/)
    unmount()
    warn.mockRestore()
  })

  it('keepMounted wins over forceMount', () => {
    __resetWarnings()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    renderKept({ keepMounted: false, forceMount: true })
    expect(screen.queryByLabelText('Name')).toBeNull()
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })
})

describe('TabsTrigger badge', () => {
  // useId: React 18 `:r5:`, React 19.0–19.1 `«r5»`, React 19.2+ `_r_5_`
  const stripIds = (s: string) =>
    s
      .replace(/:r[0-9a-z]+:/g, '')
      .replace(/«r[0-9a-z]+»/g, '')
      .replace(/_r_[0-9a-z]+_/g, '')

  function renderBadged(trigger: React.ReactNode) {
    return render(
      <Tabs defaultValue="conflicts">
        <TabsList>
          {trigger}
          <TabsTrigger value="other">Other</TabsTrigger>
        </TabsList>
        <TabsContent value="conflicts">Conflicts panel</TabsContent>
        <TabsContent value="other">Other panel</TabsContent>
      </Tabs>
    )
  }

  it('wraps the badge in an aria-hidden span after the label and points aria-describedby at it', () => {
    renderBadged(
      <TabsTrigger value="conflicts" badge={<Badge variant="count">3</Badge>}>
        衝突
      </TabsTrigger>
    )
    const tab = screen.getByRole('tab', { name: '衝突' })
    const wrapper = tab.lastElementChild as HTMLElement
    expect(wrapper.tagName).toBe('SPAN')
    expect(wrapper).toHaveAttribute('aria-hidden', 'true')
    expect(wrapper).toHaveTextContent('3')
    expect(tab.firstChild).toHaveProperty('nodeValue', '衝突')
    expect(tab.getAttribute('aria-describedby')).toBe(wrapper.id)
    expect(wrapper.id).toBe(`${tab.id}-badge`)
    expect(screen.getByRole('tabpanel', { name: '衝突' })).toBeInTheDocument()
  })

  it('badgeLabel becomes the description target; the visual stays aria-hidden without an id', () => {
    renderBadged(
      <TabsTrigger
        value="conflicts"
        badge={<span className="size-2 rounded-full" />}
        badgeLabel="有新項目"
      >
        待審
      </TabsTrigger>
    )
    const tab = screen.getByRole('tab', { name: '待審' })
    const [visual, label] = Array.from(tab.querySelectorAll('span:not(.size-2)'))
    expect(visual).toHaveAttribute('aria-hidden', 'true')
    expect(visual).not.toHaveAttribute('id')
    expect(label).toHaveAttribute('hidden')
    expect(label).toHaveTextContent('有新項目')
    expect(tab.getAttribute('aria-describedby')).toBe(label.id)
    expect(label.id).toBe(`${tab.id}-badge-label`)
  })

  it("the consumer's aria-describedby comes first, the badge id after", () => {
    renderBadged(
      <TabsTrigger value="conflicts" aria-describedby="hint" badge="12">
        衝突
      </TabsTrigger>
    )
    const tab = screen.getByRole('tab', { name: '衝突' })
    expect(tab.getAttribute('aria-describedby')).toBe(`hint ${tab.id}-badge`)
  })

  it("keeps the consumer's aria-describedby as is without a badge", () => {
    renderBadged(
      <TabsTrigger value="conflicts" aria-describedby="hint">
        衝突
      </TabsTrigger>
    )
    expect(screen.getByRole('tab', { name: '衝突' })).toHaveAttribute('aria-describedby', 'hint')
  })

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['false', false],
  ])('badge=%s renders nothing and ignores badgeLabel', (_, badge) => {
    renderBadged(
      <TabsTrigger value="conflicts" badge={badge} badgeLabel="ignored">
        衝突
      </TabsTrigger>
    )
    const tab = screen.getByRole('tab', { name: '衝突' })
    expect(tab.querySelector('span')).toBeNull()
    expect(tab).not.toHaveAttribute('aria-describedby')
    expect(tab).toHaveTextContent(/^衝突$/)
  })

  it('badge={0} renders "0" and describes the tab with it', () => {
    renderBadged(
      <TabsTrigger value="conflicts" badge={0}>
        衝突
      </TabsTrigger>
    )
    const tab = screen.getByRole('tab', { name: '衝突' })
    const wrapper = tab.querySelector('span[aria-hidden="true"]')!
    expect(wrapper).toHaveTextContent(/^0$/)
    expect(tab.getAttribute('aria-describedby')).toBe(wrapper.id)
  })

  it('badge ids stay unique across two Tabs with the same trigger value', () => {
    const one = () => (
      <Tabs defaultValue="x">
        <TabsList>
          <TabsTrigger value="x" badge="1">
            X
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    render(
      <>
        {one()}
        {one()}
      </>
    )
    const [a, b] = screen.getAllByRole('tab')
    const idA = a.getAttribute('aria-describedby')!
    const idB = b.getAttribute('aria-describedby')!
    expect(idA).not.toBe(idB)
    expect(a.querySelector(`[id="${idA}"]`)).not.toBeNull()
    expect(b.querySelector(`[id="${idB}"]`)).not.toBeNull()
    expect(document.querySelectorAll(`[id="${idA}"]`)).toHaveLength(1)
  })

  it('clicking the badge selects the tab', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Tabs defaultValue="a" onChange={onChange}>
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" badge={<Badge variant="count">5</Badge>}>
            B
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    await user.click(screen.getByText('5'))
    expect(onChange).toHaveBeenCalledWith('b')
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'true')
  })

  it('arrow keys still rove across badged triggers', async () => {
    const user = userEvent.setup()
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a" badge="1">
            A
          </TabsTrigger>
          <TabsTrigger value="b" badge="2">
            B
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    screen.getByRole('tab', { name: 'A' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'B' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'true')
  })

  // outerHTML captured from v0.26.0 (feat/0.27 at 717a747) before the badge props existed
  it('without a badge the trigger markup matches the v0.26.0 baseline', () => {
    const { container } = render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b" icon={<svg data-icon="" />}>
            Beta
          </TabsTrigger>
          <TabsTrigger value="c" disabled>
            Gamma
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    const baseline = [
      '<button type="button" role="tab" id=":r0:tab-a" aria-selected="true" aria-controls=":r0:tabpanel-a" tabindex="0" class="inline-flex items-center gap-2 font-medium transition justify-center outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-0 disabled:pointer-events-none disabled:opacity-50 px-3 py-1.5 text-sm rounded-md hover:text-foreground bg-background text-foreground shadow-sm">Alpha</button>',
      '<button type="button" role="tab" id=":r0:tab-b" aria-selected="false" aria-controls=":r0:tabpanel-b" tabindex="-1" class="inline-flex items-center gap-2 font-medium transition justify-center outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-0 disabled:pointer-events-none disabled:opacity-50 px-3 py-1.5 text-sm rounded-md text-muted-foreground hover:text-foreground"><svg data-icon=""></svg>Beta</button>',
      '<button type="button" role="tab" id=":r0:tab-c" aria-selected="false" aria-controls=":r0:tabpanel-c" tabindex="-1" disabled="" class="inline-flex items-center gap-2 font-medium transition justify-center outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-0 disabled:pointer-events-none disabled:opacity-50 px-3 py-1.5 text-sm rounded-md text-muted-foreground hover:text-foreground">Gamma</button>',
    ]
    const html = Array.from(container.querySelectorAll('[role="tab"]'), (t) => t.outerHTML)
    expect(html.map(stripIds)).toEqual(baseline.map(stripIds))
  })
})
