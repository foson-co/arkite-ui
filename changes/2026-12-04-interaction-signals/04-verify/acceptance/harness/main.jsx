// Acceptance harness entry (round-01 independent verifier).
// URL params:
//   page      which page (see pages.jsx)
//   theme     default | violet (build with app-violet.css) | neutral | ocean | forest
//             | brand-<hex without #>  (applyTheme(createTheme({ primary })))
//   mode      light | dark  (dark = `dark` class on <html>, + applyDarkTheme for runtime themes)
//   dir       rtl
//   surface   background | card | muted | secondary
//   scenario  hover scenarios, see applyScenario()
import 'virtual:acc-css'
import {
  applyDarkTheme,
  applyTheme,
  createTheme,
  defaultTheme,
  themeFileToCSS,
  themePresets,
  themeToCSS,
} from '@arkite-ui/core'
import { createRoot } from 'react-dom/client'
import { PAGES } from './pages.jsx'

const params = new URLSearchParams(location.search)
const id = params.get('page') ?? ''
const theme = params.get('theme') ?? 'default'
const dark = params.get('mode') === 'dark'
const scenario = params.get('scenario') ?? ''
if (dark) document.documentElement.classList.add('dark')
if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl'

function runtimeTheme(name) {
  if (name.startsWith('brand-')) return createTheme({ name: 'b', primary: '#' + name.slice(6) })
  if (['neutral', 'ocean', 'forest', 'violet', 'default'].includes(name)) return themePresets[name]
  return null
}
if (theme !== 'default' && theme !== 'violet') {
  const t = runtimeTheme(theme)
  if (t) (dark ? applyDarkTheme : applyTheme)(t)
}

function addStyle(css) {
  const s = document.createElement('style')
  s.textContent = css
  document.head.appendChild(s)
}

// Hover scenarios. Each sets up the page the way a consumer would.
function applyScenario(sc) {
  if (!sc) return
  const [kind, arg] = sc.split(':')
  const target = (name) => runtimeTheme(name)
  switch (kind) {
    case 'applyTheme': // applyTheme(X) on <html>, light or dark by mode
      ;(dark ? applyDarkTheme : applyTheme)(target(arg))
      break
    case 'themeToCSS':
      addStyle(themeToCSS(target(arg)))
      break
    case 'themeFileToCSS': // arg = hex without '#'
      addStyle(themeFileToCSS({ primary: '#' + arg }))
      break
    case 'applyThemeBody':
      applyTheme(target(arg), document.body)
      break
    case 'rootHover': // consumer override on :root, unlayered, after styles.css
      addStyle(':root { --color-primary-hover: rgb(200, 30, 30); }')
      break
    case 'bodyHover':
      addStyle('body { --color-primary-hover: rgb(200, 30, 30); }')
      break
    case 'primaryRaw': // consumer writes --primary on :root with an arbitrary string
      addStyle(`:root { --primary: ${decodeURIComponent(arg)}; }`)
      break
    case 'colorPrimaryRoot': // consumer overrides the Tailwind-level colour token on :root
      addStyle(`:root { --color-primary: ${decodeURIComponent(arg)}; }`)
      break
    case 'darkBody':
      document.body.classList.add('dark')
      break
    case 'applyDefault':
      applyTheme(defaultTheme)
      break
    default:
      break
  }
}
applyScenario(scenario)

const Page = PAGES[id]
const surface = params.get('surface') ?? 'background'
const bare = ['nav-top'].includes(id)

createRoot(document.getElementById('root')).render(
  bare ? (
    <div className="bg-background text-foreground min-h-screen" data-acc-page={id}>
      <Page />
    </div>
  ) : (
    <div className="bg-background text-foreground min-h-screen p-8" data-acc-page={id}>
      <div
        className={
          {
            background: 'bg-background',
            card: 'bg-card',
            muted: 'bg-muted',
            secondary: 'bg-secondary',
          }[surface] + ' p-6'
        }
        data-acc-surface={surface}
      >
        {Page ? <Page /> : <p>Unknown page {id}</p>}
      </div>
    </div>
  )
)
