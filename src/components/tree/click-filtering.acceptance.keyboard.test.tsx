import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tree } from './Tree'
import { FileUpload } from '../file-upload/FileUpload'
import { DataTable } from '../data-table/DataTable'
import { Card } from '../card/Card'

/**
 * a11y-naming-click AC-33, AC-34, AC-36, AC-23, AC-32 keyboard halves,
 * written by the verifier. Runs in `unit` and in a real browser
 * (`keyboard-browser`): there a container's preventDefault on keydown really
 * cancels the focused inner button's native click, which jsdom only imitates.
 */

describe('Keyboard reaches the focused inner control (real browser)', () => {
  const clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click')
  afterEach(() => clickSpy.mockClear())
  const fileInputClicks = () =>
    clickSpy.mock.contexts.filter((el) => (el as HTMLInputElement).type === 'file').length

  // 0.27-structure: the Tree check box is no longer focusable (aria-hidden,
  // D9); the checkable tree item takes the keys — Enter selects, Space checks
  // (D10, 0.27 AC-26, AC-27).
  it('AC-33 (0.27 AC-26): Enter on a focused checkable Tree item selects it without checking', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree
        data={[{ key: 'a', label: 'Node A' }]}
        checkable
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
      />
    )
    const item = screen.getByRole('treeitem', { name: 'Node A' })
    item.focus()
    await user.keyboard('{Enter}')
    expect(item).toHaveAttribute('aria-checked', 'false')
    expect(onSelectionChange).not.toHaveBeenCalled()
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(item).toHaveAttribute('aria-selected', 'true')
  })

  it('AC-33 (0.27 AC-27): Space on a focused checkable Tree item toggles it without selecting', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onSelectionChange = vi.fn()
    render(
      <Tree
        data={[{ key: 'a', label: 'Node A' }]}
        checkable
        onSelect={onSelect}
        onSelectionChange={onSelectionChange}
      />
    )
    const item = screen.getByRole('treeitem', { name: 'Node A' })
    item.focus()
    await user.keyboard(' ')
    expect(item).toHaveAttribute('aria-checked', 'true')
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a'])
    expect(onSelect).not.toHaveBeenCalled()
    expect(item).not.toHaveAttribute('aria-selected')
  })

  it('AC-34: Enter on a focused button inside a Tree label clicks it without selecting', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onBtn = vi.fn()
    render(
      <Tree
        data={[
          {
            key: 'a',
            label: (
              <span>
                A{' '}
                <button type="button" onClick={onBtn}>
                  edit
                </button>
              </span>
            ),
          },
        ]}
        onSelect={onSelect}
      />
    )
    screen.getByRole('button', { name: 'edit' }).focus()
    await user.keyboard('{Enter}')
    expect(onBtn).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])(
    'AC-36: %s on a focused button in FileUpload children clicks it once, no picker',
    async (_, key) => {
      clickSpy.mockImplementation(() => {})
      const user = userEvent.setup()
      const onBtn = vi.fn()
      render(
        <FileUpload>
          <button type="button" onClick={onBtn}>
            help
          </button>
        </FileUpload>
      )
      screen.getByRole('button', { name: 'help' }).focus()
      await user.keyboard(key)
      expect(onBtn).toHaveBeenCalledTimes(1)
      expect(fileInputClicks()).toBe(0)
    }
  )

  it('AC-23: Enter on a focused button in a DataTable row clicks it, not onRowClick', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    const onBtn = vi.fn()
    render(
      <DataTable
        columns={[
          {
            key: 'a',
            header: 'A',
            cell: () => (
              <button type="button" onClick={onBtn}>
                go
              </button>
            ),
          },
        ]}
        data={[{ id: 1 }]}
        getRowKey={(r) => r.id}
        onRowClick={onRowClick}
      />
    )
    screen.getByRole('button', { name: 'go' }).focus()
    await user.keyboard('{Enter}')
    expect(onBtn).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('AC-32: Enter on a focused button inside a clickable Card clicks only the button', async () => {
    const user = userEvent.setup()
    const onCard = vi.fn()
    const onBtn = vi.fn()
    render(
      <Card onClick={onCard}>
        <button type="button" onClick={onBtn}>
          inner
        </button>
      </Card>
    )
    screen.getByText('inner').focus()
    await user.keyboard('{Enter}')
    expect(onBtn).toHaveBeenCalledTimes(1)
    expect(onCard).not.toHaveBeenCalled()
  })
})
