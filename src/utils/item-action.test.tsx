import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { renderItemAction, withItemAttrs } from './item-action'

describe('renderItemAction', () => {
  it('returns null without href or onClick', () => {
    expect(renderItemAction({ children: 'Label' })).toBeNull()
  })

  it('renders an <a> for href, calling onClick too', () => {
    const onClick = vi.fn()
    render(
      <>
        {renderItemAction({
          href: '#x',
          onClick,
          children: 'Label',
          active: true,
          current: 'step',
          describedBy: ['d1', undefined, 'd2'],
        })}
      </>
    )
    const link = screen.getByRole('link', { name: 'Label' })
    expect(link).toHaveAttribute('href', '#x')
    expect(link).toHaveAttribute('aria-current', 'step')
    expect(link).toHaveAttribute('aria-describedby', 'd1 d2')
    link.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('renders a type=button <button> for onClick alone, without aria-current when not active', () => {
    render(<>{renderItemAction({ onClick: () => {}, children: 'Label', current: 'step' })}</>)
    const button = screen.getByRole('button', { name: 'Label' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).not.toHaveAttribute('aria-current')
    expect(button).not.toHaveAttribute('aria-describedby')
  })

  it('calls renderLink without an active key when active is undefined', () => {
    const renderLink = vi.fn(({ href, children }) => <a href={href}>{children}</a>)
    render(<>{renderItemAction({ href: '/a', renderLink, className: 'c', children: 'L' })}</>)
    expect(renderLink).toHaveBeenCalledWith({ href: '/a', children: 'L', className: 'c' })
  })

  it('passes active to renderLink and clones aria-current onto its element', () => {
    const renderLink = vi.fn(({ href, children }) => <a href={href}>{children}</a>)
    render(
      <>
        {renderItemAction({
          href: '/a',
          renderLink,
          children: 'L',
          active: true,
          current: 'step',
        })}
      </>
    )
    expect(renderLink.mock.calls[0][0]).toMatchObject({ active: true })
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'step')
  })
})

describe('withItemAttrs', () => {
  it('keeps an aria-current the consumer set', () => {
    render(
      <>
        {withItemAttrs(
          <a href="/" aria-current="page">
            L
          </a>,
          { 'aria-current': 'step' }
        )}
      </>
    )
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page')
  })

  it("merges aria-describedby after the consumer's ids", () => {
    render(
      <>
        {withItemAttrs(
          <a href="/" aria-describedby="mine">
            L
          </a>,
          { 'aria-describedby': 'ours' }
        )}
      </>
    )
    expect(screen.getByRole('link')).toHaveAttribute('aria-describedby', 'mine ours')
  })

  it('returns Fragments, strings and arrays as is', () => {
    const fragment = (
      <>
        <a href="/">L</a>
      </>
    )
    expect(withItemAttrs(fragment, { 'aria-current': 'step' })).toBe(fragment)
    expect(withItemAttrs('text', { 'aria-current': 'step' })).toBe('text')
    const list = [
      <a key="a" href="/">
        L
      </a>,
    ]
    expect(withItemAttrs(list, { 'aria-current': 'step' })).toBe(list)
  })
})
