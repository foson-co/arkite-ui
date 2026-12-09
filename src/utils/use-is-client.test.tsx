import { act } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { useLayoutEffect } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useIsClient } from './use-is-client'

// popup-name-portal-ssr Design 3.3: the three situations a portal gate meets.

let root: Root | undefined
let container: HTMLElement | undefined
afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  vi.restoreAllMocks()
})

/** Records the value of every committed render (layout effects run once per commit). */
function Probe({ seen }: { seen: boolean[] }) {
  const isClient = useIsClient()
  useLayoutEffect(() => {
    seen.push(isClient)
  })
  return <span>{isClient ? 'client' : 'server'}</span>
}

describe('useIsClient', () => {
  it('is false on the server', () => {
    expect(renderToString(<Probe seen={[]} />)).toBe('<span>server</span>')
  })

  it('is false in the hydration pass, then true, without a mismatch', async () => {
    container = document.createElement('div')
    container.innerHTML = renderToString(<Probe seen={[]} />)
    document.body.appendChild(container)
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const recoverable = vi.fn()
    const seen: boolean[] = []
    await act(async () => {
      root = hydrateRoot(container!, <Probe seen={seen} />, { onRecoverableError: recoverable })
    })
    expect(seen).toEqual([false, true])
    expect(container.textContent).toBe('client')
    expect(error).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
  })

  it('is true from the first commit of a client-only tree', () => {
    container = document.createElement('div')
    document.body.appendChild(container)
    const seen: boolean[] = []
    act(() => {
      root = createRoot(container!)
      root.render(<Probe seen={seen} />)
    })
    expect(seen).toEqual([true])
  })
})
