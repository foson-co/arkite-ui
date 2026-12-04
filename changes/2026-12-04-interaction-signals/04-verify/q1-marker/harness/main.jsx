import './app.css'
import { createRoot } from 'react-dom/client'
import { PAGES } from './pages.jsx'

const params = new URLSearchParams(location.search)
const id = params.get('page') ?? ''
if (params.get('mode') === 'dark') document.documentElement.classList.add('dark')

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
