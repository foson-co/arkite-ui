import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Tree } from './Tree'

/**
 * Keyboard spec for Tree items (one Tab stop per tree since 0.27). Runs in
 * `unit` and in a real browser (`keyboard-browser`), where a cancelled
 * keydown really does suppress a button's native click.
 */
describe('Tree keyboard interaction', () => {
  it('Space on a focused treeitem in checkable mode toggles its check and leaves selection alone', async () => {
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
    screen.getByRole('treeitem', { name: 'Node A' }).focus()
    await user.keyboard(' ')
    expect(onSelectionChange).toHaveBeenLastCalledWith(['a'])
    expect(onSelect).not.toHaveBeenCalled()
    expect(screen.getByRole('treeitem')).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('treeitem')).not.toHaveAttribute('aria-selected')
  })

  it('Enter on the focused tree item still selects it', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Tree data={[{ key: 'a', label: 'Node A' }]} onSelect={onSelect} />)
    screen.getByRole('treeitem').focus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('a', expect.objectContaining({ key: 'a' }))
  })
})
