// The stylesheet is chosen at build time: capture.mjs aliases `virtual:evidence-css`
// to app.css or app-violet.css, so every build shares every other byte of this
// harness.
//
// The theme comes from the URL and is applied the way a consumer applies it:
//   default, violet   the stylesheet alone (violet = app-violet.css; 0.23.1's
//                     own default is violet, so it uses app.css)
//   neutral, ocean, forest   applyTheme(themePresets.X) on <html>
//   brand             applyTheme(createTheme({ primary: '#2563eb' }))
// Dark mode is the `dark` class on <html>, plus applyDarkTheme() for the
// runtime themes.
import 'virtual:evidence-css'
import { applyDarkTheme, applyTheme, createTheme, themePresets } from '@arkite-ui/core'
import { createRoot } from 'react-dom/client'
import { PAGES } from './pages.jsx'

const params = new URLSearchParams(location.search)
const id = params.get('page') ?? ''
const theme = params.get('theme') ?? 'default'
const dark = params.get('mode') === 'dark'
if (dark) document.documentElement.classList.add('dark')

const runtime =
  theme === 'brand'
    ? createTheme({ name: 'brand', primary: '#2563eb' })
    : ['neutral', 'ocean', 'forest'].includes(theme)
      ? themePresets[theme]
      : null
if (runtime) (dark ? applyDarkTheme : applyTheme)(runtime)
if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl'

const Page = PAGES[id]

createRoot(document.getElementById('root')).render(
  <div className="bg-background text-foreground min-h-screen p-8" data-ev-page={id}>
    {Page ? (
      <Page />
    ) : (
      <p>
        Unknown page “{id}”. Known: {Object.keys(PAGES).join(', ')}
      </p>
    )}
  </div>
)
