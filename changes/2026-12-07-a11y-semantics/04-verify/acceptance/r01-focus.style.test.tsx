// Verify round 01 (independent): a11y-semantics AC-04, AC-42, AC-43 in the
// `style-browser` project (real stylesheet, real Tab). r01-run.sh copies this
// file to src/__verify_r01__/.
import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { AdminLayout, type AdminLayoutProps } from '../components/admin-layout/AdminLayout'
import { FileUpload } from '../components/file-upload/FileUpload'
import { tokenColor } from '../theme/__fixtures__/browser-color'
import {
  clickAndPark,
  readOutline,
  tabTo,
  withForcedColors,
} from '../theme/__fixtures__/interaction'
import { readBar } from '../theme/__fixtures__/pseudo-bar'
import {
  PRESET_CASES,
  SurfaceBlock,
  resetTheme,
  setTheme,
} from '../theme/__fixtures__/theme-matrix'

afterEach(() => resetTheme())

const anchor: NonNullable<AdminLayoutProps['renderLink']> = ({ href, className, children }) => (
  <a href={href} className={className} onClick={(e) => e.preventDefault()}>
    {children}
  </a>
)

function Layout() {
  return (
    <div style={{ height: 600 }}>
      <AdminLayout
        currentPath="/projects"
        brand={{ name: 'Acme' }}
        onNavigate={() => {}}
        renderLink={anchor}
        hideToast
        navigation={[
          {
            label: 'Main',
            items: [
              { path: '/dashboard', label: 'Dashboard', icon: <svg width="16" height="16" /> },
              { path: '/projects', label: 'Projects', icon: <svg width="16" height="16" /> },
            ],
          },
        ]}
      >
        <p>body</p>
      </AdminLayout>
    </div>
  )
}

describe('AC-04 classic renderLink link: focus frame and current marker', () => {
  it.each(PRESET_CASES)('$id: Tab draws 2px solid ring outline, offset 0', async (themed) => {
    setTheme(themed)
    render(<Layout />)
    for (const name of ['Dashboard', 'Projects']) {
      const link = screen.getByRole('link', { name })
      expect(readOutline(link).style).toBe('none')
      await tabTo(link)
      const o = readOutline(link)
      expect(o, name).toMatchObject({ style: 'solid', width: 2, offset: 0, alpha: 1 })
      expect(o.color, name).toEqual(tokenColor(themed.tokens.ring))
    }
  })

  it('active link has a 2px start-edge marker; inactive has none', () => {
    render(<Layout />)
    const bar = readBar(screen.getByRole('link', { name: 'Projects' }))
    expect(bar).not.toBeNull()
    expect(bar!.width).toBe(2)
    expect(bar!.left).toBe(0)
    expect(bar!.style).toBe('solid')
    expect(readBar(screen.getByRole('link', { name: 'Dashboard' }))).toBeNull()
  })
})

const dropzone = () => screen.getByRole('button', { name: 'Upload files' })

describe('AC-42 drop zone keyboard frame', () => {
  it.each(PRESET_CASES)(
    '$id: 2px solid ring, offset 2px, at once, ≥3:1 on background',
    async (themed) => {
      setTheme(themed)
      render(
        <SurfaceBlock surface="background">
          <div style={{ padding: 8 }}>
            <FileUpload />
          </div>
        </SurfaceBlock>
      )
      const zone = dropzone()
      expect(readOutline(zone).style).toBe('none')
      await tabTo(zone)
      const o = readOutline(zone)
      expect(o).toMatchObject({ style: 'solid', width: 2, offset: 2, alpha: 1 })
      expect(o.color).toEqual(tokenColor(themed.tokens.ring))
      expect(o.surface).toEqual(tokenColor(themed.tokens.background))
      expect(o.contrast).toBeGreaterThanOrEqual(3)
      // not clipped: no ancestor clips overflow around the zone
      for (let el = zone.parentElement; el && el !== document.body; el = el.parentElement) {
        const cs = getComputedStyle(el)
        expect(`${cs.overflowX}/${cs.overflowY}`, el.className).toBe('visible/visible')
      }
    }
  )

  it('forced-colors: still a solid 2px outline', async () => {
    render(
      <div style={{ padding: 8 }}>
        <FileUpload />
      </div>
    )
    await withForcedColors(async () => {
      await tabTo(dropzone())
      const o = readOutline(dropzone())
      expect(o.style).toBe('solid')
      expect(o.width).toBeGreaterThanOrEqual(2)
    })
  })

  it('pointer click on the drop zone draws no frame', async () => {
    render(
      <div style={{ padding: 8 }}>
        <FileUpload />
      </div>
    )
    const zone = dropzone()
    // The click opens no dialog here: input.click() on a file input in a
    // headless page is a no-op for the test (no chooser is awaited).
    await clickAndPark(zone)
    expect(readOutline(zone).style).toBe('none')
  })
})

describe('AC-43 hidden input focused by script', () => {
  it('drop zone draws the AC-42 frame until the input blurs', async () => {
    const ref = createRef<HTMLInputElement>()
    render(
      <div style={{ padding: 8 }}>
        <FileUpload ref={ref} />
        <button type="button">other</button>
      </div>
    )
    const zone = dropzone()
    expect(readOutline(zone).style).toBe('none')
    ref.current!.focus()
    expect(document.activeElement).toBe(ref.current)
    const o = readOutline(zone)
    expect(o).toMatchObject({ style: 'solid', width: 2, offset: 2, alpha: 1 })
    expect(o.color).toEqual(tokenColor(PRESET_CASES[0].tokens.ring))
    ref.current!.blur()
    expect(readOutline(zone).style).toBe('none')
  })
})
