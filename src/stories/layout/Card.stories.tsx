import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import { Card, CardHeader, CardContent, CardFooter, CardLink } from '../../components/card'
import { Button } from '../../components/button'

const meta = {
  title: 'Layout/Card',
  component: Card,
  argTypes: {
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
    },
    shadow: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
    },
    hoverable: { control: 'boolean' },
    bordered: { control: 'boolean' },
    density: {
      control: 'select',
      options: ['default', 'compact'],
    },
  },
  args: {
    padding: 'md',
    shadow: 'none',
    bordered: true,
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Card {...args} className="w-80">
      <CardHeader title="Card Title" description="Card description text" />
      <CardContent>
        <p className="text-muted-foreground text-sm">Card content goes here.</p>
      </CardContent>
    </Card>
  ),
}

export const WithAction: Story = {
  render: (args) => (
    <Card {...args} className="w-80">
      <CardHeader
        title="Settings"
        description="Manage your account"
        action={
          <Button size="sm" variant="outline">
            Edit
          </Button>
        }
      />
      <CardContent>
        <p className="text-muted-foreground text-sm">Your account settings content.</p>
      </CardContent>
      <CardFooter>
        <Button variant="primary" size="sm">
          Save
        </Button>
      </CardFooter>
    </Card>
  ),
}

export const DashboardWidget: Story = {
  name: 'Dashboard widget (compact + actions)',
  render: () => (
    <div className="flex gap-4">
      <Card density="compact" className="w-80">
        <CardHeader
          title="Watchlist"
          description="12 symbols tracked"
          actions={
            <>
              <button
                type="button"
                aria-label="Refresh"
                className="text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md"
              >
                ↻
              </button>
              <button
                type="button"
                aria-label="Settings"
                className="text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md"
              >
                ⚙
              </button>
            </>
          }
        />
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Compact density: tighter padding and smaller header typography for dense dashboard
            grids.
          </p>
        </CardContent>
      </Card>
      <Card className="w-80">
        <CardHeader title="Watchlist" description="12 symbols tracked" />
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Default density for comparison — unchanged from before.
          </p>
        </CardContent>
      </Card>
    </div>
  ),
}

export const Hoverable: Story = {
  render: () => (
    <div className="flex gap-4">
      {['Project A', 'Project B', 'Project C'].map((name) => (
        <Card key={name} hoverable className="w-48 cursor-pointer">
          <CardContent>
            <p className="font-medium">{name}</p>
            <p className="text-muted-foreground text-sm">Click to open</p>
          </CardContent>
        </Card>
      ))}
    </div>
  ),
}

export const Interactive: Story = {
  render: () => (
    <div className="flex gap-4">
      {['Project A', 'Project B'].map((name) => (
        <Card key={name} onClick={() => alert(`Open ${name}`)} className="w-56">
          <CardContent>
            <p className="font-medium">{name}</p>
            <p className="text-muted-foreground text-sm">
              Whole card is a button — Tab to it, press Enter.
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  ),
}

/** What the batch card's links and buttons did last — the story's stand-in for a router. */
function LinkCardDemo() {
  const [last, setLast] = useState('nothing yet')
  const go = (what: string) => (e: { preventDefault: () => void }) => {
    e.preventDefault()
    setLast(what)
  }
  return (
    <div className="w-96 space-y-3">
      <Card>
        <CardHeader
          title={
            <CardLink
              href="#batches/12"
              renderLink={({ href, children, className }) => (
                <a href={href} className={className} onClick={go('Opened batch 12')}>
                  {children}
                </a>
              )}
            >
              Batch 12
            </CardLink>
          }
          description="Due 2026-12-20 · 48 objects"
          actions={
            <>
              <Button size="sm" variant="outline" onClick={() => setLast('Opened conflicts')}>
                Conflicts 3
              </Button>
              <Button size="sm" variant="outline" onClick={() => setLast('Marked deliverable')}>
                Deliverable
              </Button>
            </>
          }
        />
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Click anywhere on the card to open the batch; Cmd/Ctrl-click the title to open it in a
            new tab. The buttons and the{' '}
            <a href="#batches/12/log" className="underline" onClick={go('Opened the log')}>
              activity log
            </a>{' '}
            keep their own clicks.
          </p>
        </CardContent>
      </Card>
      <p className="text-muted-foreground text-sm" data-testid="last-action">
        Last action: {last}
      </p>
    </div>
  )
}

export const LinkCard: Story = {
  name: 'Link card (CardLink + actions)',
  render: () => <LinkCardDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const last = canvas.getByTestId('last-action')
    await userEvent.click(canvas.getByText(/Click anywhere on the card/))
    await expect(last).toHaveTextContent('Opened batch 12')
    await userEvent.click(canvas.getByRole('button', { name: 'Conflicts 3' }))
    await expect(last).toHaveTextContent('Opened conflicts')
    await userEvent.click(canvas.getByRole('button', { name: 'Deliverable' }))
    await expect(last).toHaveTextContent('Marked deliverable')
    await userEvent.click(canvas.getByRole('link', { name: 'activity log' }))
    await expect(last).toHaveTextContent('Opened the log')
  },
}
