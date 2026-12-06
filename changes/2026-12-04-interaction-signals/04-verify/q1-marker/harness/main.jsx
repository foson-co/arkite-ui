import './app.css'
import { applyDarkTheme, applyTheme, themePresets } from '@arkite-ui/core'
import { createRoot } from 'react-dom/client'
import { PAGES } from './pages.jsx'

const params = new URLSearchParams(location.search)
const id = params.get('page') ?? ''
const dark = params.get('mode') === 'dark'
if (dark) document.documentElement.classList.add('dark')
// `?preset=violet` etc.: a built-in preset applied the way a consumer does.
// Without it the page shows the stylesheet's own (default) theme.
const preset = themePresets[params.get('preset') ?? '']
if (preset) (dark ? applyDarkTheme : applyTheme)(preset)

const Page = PAGES[id]

createRoot(document.getElementById('root')).render(
  <div className="bg-background text-foreground min-h-screen" data-ev-page={id}>
    {Page ? (
      <Page />
    ) : (
      <p>
        Unknown page “{id}”. Known: {Object.keys(PAGES).join(', ')}
      </p>
    )}
  </div>
)
