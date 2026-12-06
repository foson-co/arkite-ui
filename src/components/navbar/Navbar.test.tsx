import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarLink,
  NavbarDivider,
  NavbarSpacer,
} from './Navbar'

describe('Navbar', () => {
  it('renders children', () => {
    render(<Navbar>Nav content</Navbar>)
    expect(screen.getByText('Nav content')).toBeInTheDocument()
  })

  it('renders as header element', () => {
    render(<Navbar>Nav</Navbar>)
    expect(screen.getByText('Nav').closest('header')).toBeInTheDocument()
  })

  it('sticky prop adds sticky class', () => {
    render(<Navbar sticky>Nav</Navbar>)
    const header = screen.getByText('Nav').closest('header')!
    expect(header.className).toContain('sticky')
  })

  it('does not add sticky class by default', () => {
    render(<Navbar>Nav</Navbar>)
    const header = screen.getByText('Nav').closest('header')!
    expect(header.className).not.toContain('sticky')
  })

  it('bordered prop adds border-b by default', () => {
    render(<Navbar>Nav</Navbar>)
    const header = screen.getByText('Nav').closest('header')!
    expect(header.className).toContain('border-b')
  })

  it('bordered=false removes border-b', () => {
    render(<Navbar bordered={false}>Nav</Navbar>)
    const header = screen.getByText('Nav').closest('header')!
    expect(header.className).not.toContain('border-b')
  })
})

describe('NavbarBrand', () => {
  it('renders name', () => {
    render(<NavbarBrand name="My App" />)
    expect(screen.getByText('My App')).toBeInTheDocument()
  })

  it('renders logo', () => {
    render(<NavbarBrand logo={<span data-testid="logo">L</span>} />)
    expect(screen.getByTestId('logo')).toBeInTheDocument()
  })

  it('renders as link when href is provided', () => {
    render(<NavbarBrand name="App" href="/home" />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/home')
  })

  it('does not render link when href is not provided', () => {
    render(<NavbarBrand name="App" />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('uses renderLink when provided with href', () => {
    render(
      <NavbarBrand
        name="App"
        href="/home"
        renderLink={({ href, children, className }) => (
          <a href={href} className={className} data-testid="custom-link">
            {children}
          </a>
        )}
      />
    )
    const link = screen.getByTestId('custom-link')
    expect(link).toHaveAttribute('href', '/home')
    expect(link.className).toContain('flex items-center gap-2')
    expect(screen.getByText('App')).toBeInTheDocument()
  })

  it('does not use renderLink without href', () => {
    render(
      <NavbarBrand
        name="App"
        renderLink={({ href, children }) => (
          <a href={href} data-testid="custom-link">
            {children}
          </a>
        )}
      />
    )
    expect(screen.queryByTestId('custom-link')).not.toBeInTheDocument()
  })
})

describe('NavbarLink', () => {
  it('renders a native anchor by default', () => {
    render(<NavbarLink href="/docs">Docs</NavbarLink>)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/docs')
    expect(link).toHaveTextContent('Docs')
  })

  it('applies active state class', () => {
    render(
      <NavbarLink href="/docs" active>
        Docs
      </NavbarLink>
    )
    expect(screen.getByRole('link').className).toContain('text-foreground')
  })

  it('uses renderLink when provided with href', () => {
    render(
      <NavbarLink
        href="/docs"
        active
        renderLink={({ href, children, className, active }) => (
          <a
            href={href}
            className={className}
            data-testid="custom-link"
            data-active={active ? 'true' : 'false'}
          >
            {children}
          </a>
        )}
      >
        Docs
      </NavbarLink>
    )
    const link = screen.getByTestId('custom-link')
    expect(link).toHaveAttribute('href', '/docs')
    expect(link).toHaveAttribute('data-active', 'true')
    expect(link.className).toContain('text-foreground')
    expect(link).toHaveTextContent('Docs')
  })

  it('does not use renderLink without href', () => {
    render(
      <NavbarLink
        renderLink={({ href, children }) => (
          <a href={href} data-testid="custom-link">
            {children}
          </a>
        )}
      >
        Docs
      </NavbarLink>
    )
    expect(screen.queryByTestId('custom-link')).not.toBeInTheDocument()
    expect(screen.getByText('Docs')).toBeInTheDocument()
  })
})

describe('NavbarContent', () => {
  it('renders children', () => {
    render(<NavbarContent>Content</NavbarContent>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('applies left alignment by default', () => {
    render(<NavbarContent>Content</NavbarContent>)
    expect(screen.getByText('Content').className).toContain('justify-start')
  })

  it('applies right alignment', () => {
    render(<NavbarContent align="right">Content</NavbarContent>)
    expect(screen.getByText('Content').className).toContain('justify-end')
  })

  it('applies center alignment', () => {
    render(<NavbarContent align="center">Content</NavbarContent>)
    expect(screen.getByText('Content').className).toContain('justify-center')
  })
})

describe('NavbarItem', () => {
  it('renders children', () => {
    render(<NavbarItem>Item</NavbarItem>)
    expect(screen.getByText('Item')).toBeInTheDocument()
  })

  it('applies active state class', () => {
    render(<NavbarItem active>Item</NavbarItem>)
    expect(screen.getByText('Item').className).toContain('text-primary')
  })

  it('does not apply active class when not active', () => {
    render(<NavbarItem>Item</NavbarItem>)
    expect(screen.getByText('Item').className).not.toContain('text-primary')
  })
})

describe('NavbarDivider', () => {
  it('renders', () => {
    render(<NavbarDivider data-testid="divider" />)
    expect(screen.getByTestId('divider')).toBeInTheDocument()
    expect(screen.getByTestId('divider').className).toContain('bg-border')
  })
})

describe('NavbarSpacer', () => {
  it('renders with flex-1', () => {
    render(<NavbarSpacer data-testid="spacer" />)
    expect(screen.getByTestId('spacer').className).toContain('flex-1')
  })
})

describe('Navbar current location', () => {
  it('sets aria-current="page" on an active native link', () => {
    render(
      <NavbarLink href="/docs" active>
        Docs
      </NavbarLink>
    )
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page')
  })

  it("keeps the consumer's aria-current over its own", () => {
    render(
      <NavbarLink href="/docs" active aria-current="location">
        Docs
      </NavbarLink>
    )
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'location')
  })

  it('sets no aria-current on a link that is not active', () => {
    render(<NavbarLink href="/docs">Docs</NavbarLink>)
    expect(screen.getByRole('link')).not.toHaveAttribute('aria-current')
  })

  it('marks an active link and an active item, and nothing else', () => {
    render(
      <>
        <NavbarLink href="/a" active>
          Active link
        </NavbarLink>
        <NavbarLink href="/b">Plain link</NavbarLink>
        <NavbarItem active data-testid="active-item">
          Item
        </NavbarItem>
        <NavbarItem data-testid="plain-item">Item</NavbarItem>
      </>
    )
    expect(screen.getByRole('link', { name: 'Active link' }).className).toContain(
      'before:border-primary'
    )
    expect(screen.getByRole('link', { name: 'Plain link' }).className).not.toContain('before:')
    expect(screen.getByTestId('active-item').className).toContain('before:border-primary')
    expect(screen.getByTestId('plain-item').className).not.toContain('before:')
  })

  it('leaves the mark to an active item around an active link', () => {
    render(
      <NavbarItem active data-testid="item">
        <NavbarLink href="/a" active>
          Docs
        </NavbarLink>
      </NavbarItem>
    )
    expect(screen.getByTestId('item').className).toContain('before:border-primary')
    expect(screen.getByRole('link').className).not.toContain('before:')
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page')
  })

  it('hands the mark to renderLink through className', () => {
    render(
      <NavbarLink
        href="/docs"
        active
        renderLink={({ href, children, className }) => (
          <a href={href} className={className} data-testid="custom-link">
            {children}
          </a>
        )}
      >
        Docs
      </NavbarLink>
    )
    expect(screen.getByTestId('custom-link').className).toContain('before:border-primary')
  })
})

describe('Navbar current location: the bar on the Navbar edge', () => {
  it('stretches NavbarContent, NavbarItem and NavbarLink to the Navbar height', () => {
    render(
      <Navbar>
        <NavbarContent data-testid="content">
          <NavbarItem data-testid="item">
            <NavbarLink href="/a">Docs</NavbarLink>
          </NavbarItem>
        </NavbarContent>
      </Navbar>
    )
    expect(screen.getByTestId('content').className).toContain('self-stretch')
    expect(screen.getByTestId('item').className).toContain('self-stretch')
    // Text stays vertically centered in the taller link.
    expect(screen.getByRole('link').className).toMatch(/\binline-flex items-center self-stretch\b/)
  })

  it('draws the bar over the bottom border of a bordered Navbar', () => {
    render(
      <Navbar>
        <NavbarContent>
          <NavbarLink href="/a" active>
            Link
          </NavbarLink>
          <NavbarItem active data-testid="item">
            Item
          </NavbarItem>
        </NavbarContent>
      </Navbar>
    )
    for (const marked of [screen.getByRole('link'), screen.getByTestId('item')]) {
      expect(marked.className).toContain('before:-bottom-px')
      expect(marked.className).not.toContain('before:bottom-0')
    }
  })

  it('draws the bar on the bottom edge of a Navbar without a border, and outside a Navbar', () => {
    render(
      <>
        <Navbar bordered={false}>
          <NavbarLink href="/a" active>
            Inside
          </NavbarLink>
        </Navbar>
        <NavbarLink href="/b" active>
          Outside
        </NavbarLink>
      </>
    )
    for (const name of ['Inside', 'Outside']) {
      const link = screen.getByRole('link', { name })
      expect(link.className).toContain('before:bottom-0')
      expect(link.className).not.toContain('before:-bottom-px')
    }
  })

  it('hands the bordered bar to renderLink, and keeps aria-current on a native link', () => {
    render(
      <Navbar>
        <NavbarLink
          href="/docs"
          active
          renderLink={({ href, children, className }) => (
            <a href={href} className={className} data-testid="custom-link">
              {children}
            </a>
          )}
        >
          Docs
        </NavbarLink>
        <NavbarLink href="/native" active>
          Native
        </NavbarLink>
      </Navbar>
    )
    expect(screen.getByTestId('custom-link').className).toContain('before:-bottom-px')
    expect(screen.getByRole('link', { name: 'Native' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('NavbarLink content and focus frame', () => {
  const content = (link: Element) => {
    expect(link.children).toHaveLength(1)
    return link.firstElementChild!
  }

  it('wraps its children in one span that draws the focus frame', () => {
    render(
      <NavbarLink href="/docs">
        <svg data-testid="icon" /> Docs
      </NavbarLink>
    )
    const link = screen.getByRole('link')
    const span = content(link)
    expect(span.tagName).toBe('SPAN')
    expect(span).toContainElement(screen.getByTestId('icon'))
    expect(span).toHaveTextContent('Docs')
    expect(span.className.split(' ')).toEqual(
      expect.arrayContaining([
        'group-focus-visible/focus:outline-2',
        'group-focus-visible/focus:outline-offset-0',
        'group-focus-visible/focus:outline-ring',
      ])
    )
    const classes = link.className.split(' ')
    expect(classes).toContain('group/focus')
    expect(classes).toContain('focus-visible:outline-none')
  })

  it('hands the same span and classes to renderLink', () => {
    render(
      <NavbarLink
        href="/docs"
        renderLink={({ href, children, className }) => (
          <a href={href} className={className} data-testid="custom-link">
            {children}
          </a>
        )}
      >
        Docs
      </NavbarLink>
    )
    const link = screen.getByTestId('custom-link')
    expect(content(link).tagName).toBe('SPAN')
    expect(content(link).className).toContain('group-focus-visible/focus:outline-2')
    expect(link.className.split(' ')).toContain('group/focus')
  })
})
