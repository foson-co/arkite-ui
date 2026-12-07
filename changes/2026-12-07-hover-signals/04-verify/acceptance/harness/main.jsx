// Round-01 independent verifier harness (hover-signals). Written from the
// Proposal's AC text. The runner loads index.html?page=<id>, then drives the
// page through window.acc (theme helpers, CSS injection) and measures.
//
// Literal class names below also make Tailwind generate the utilities the
// runner measures (bg-primary-hover, bg-secondary-hover).
import 'virtual:acc-css'
import * as ark from '@arkite-ui/core'
import { useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

const { Button, CopyButton, PageHeader, TenantSwitcher, Combobox } = ark
const params = new URLSearchParams(location.search)
const page = params.get('page') ?? 'hover'

const M = (name) => ({ 'data-m': name })

// #20 tree. E candidates: #root, .section. Measurement positions:
//   bodyChild  — a <body> direct child (portal-like) that itself draws the hover
//   portal     — a descendant of a portal <body> child
//   deep       — deep descendant inside .section
//   nested     — inside a nested plain container
//   nestedDark — inside a nested .dark container
//   rootOnly   — inside #root but outside .section
function HoverTree({ selfStyle }) {
  return (
    <>
      <div className="section">
        <div>
          <div>
            <span className="bg-primary-hover block h-4 w-4" {...M('deep')} />
            <Button {...M('btn')}>Deep</Button>
          </div>
        </div>
        <div className="nest">
          <div>
            <span className="bg-primary-hover block h-4 w-4" {...M('nested')} />
          </div>
        </div>
        <div className="dark">
          <div>
            <span className="bg-primary-hover block h-4 w-4" {...M('nestedDark')} />
            <Button {...M('btnDark')}>Dark</Button>
          </div>
        </div>
        {/* round-02 (AC-35): a second .dark subtree whose own elements draw the
            hover, deep descendants, and a .dark nested inside it. Added after
            the round-01 positions; the frozen fixture only keys those. */}
        <div className="dark bg-primary-hover" {...M('dk0')}>
          <div>
            <div>
              <div>
                <span className="bg-primary-hover block h-4 w-4" {...M('dk1')} />
              </div>
            </div>
          </div>
          <div className="dark bg-primary-hover" {...M('dk2')}>
            <div>
              <div>
                <span className="bg-primary-hover block h-4 w-4" {...M('dk3')} />
                <Button {...M('btnDk2')}>Dark2</Button>
              </div>
            </div>
          </div>
        </div>
        <div>
          <Button {...M('btnSelf')} style={selfStyle}>
            Self
          </Button>
        </div>
      </div>
      <div className="outside">
        <span className="bg-primary-hover block h-4 w-4" {...M('rootOnly')} />
      </div>
      {createPortal(
        <span className="bg-primary-hover block h-4 w-4" {...M('bodyChild')} />,
        document.body
      )}
      {createPortal(
        <div data-portal="">
          <span className="bg-primary-hover block h-4 w-4" {...M('portal')} />
          <Button {...M('btnPortal')}>Portal</Button>
        </div>,
        document.body
      )}
    </>
  )
}

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'gradient', 'link']
const SIZES = ['sm', 'md', 'lg', 'icon']

// Button / CopyButton matrix: every variant x size x state, on a background
// surface. data-m = "<comp>|<variant>|<size>|<state>".
function ButtonMatrix() {
  const rows = []
  for (const comp of ['Button', 'CopyButton'])
    for (const v of VARIANTS)
      for (const s of SIZES)
        for (const st of ['rest', 'disabled', 'loading']) {
          if (comp === 'CopyButton' && st === 'loading') continue // no loading prop
          const id = `${comp}|${v}|${s}|${st}`
          const common = { variant: v, size: s, ...M(id) }
          rows.push(
            comp === 'Button' ? (
              <Button
                key={id}
                {...common}
                disabled={st === 'disabled'}
                loading={st === 'loading'}
                aria-label={s === 'icon' ? 'x' : undefined}
              >
                {s === 'icon' ? '+' : 'Label'}
              </Button>
            ) : (
              <CopyButton key={id} {...common} value="v" disabled={st === 'disabled'} />
            )
          )
        }
  return <div className="bg-background flex flex-wrap gap-2 p-4">{rows}</div>
}

function Others() {
  const [v, setV] = useState('')
  return (
    <div className="bg-background space-y-4 p-4">
      <PageHeader title="T" onBack={() => {}} {...M('pageheader')} />
      <TenantSwitcher tenants={[{ id: 'a', name: 'Alpha' }]} {...M('tenant')} />
      <div {...M('combobox')}>
        <Combobox
          options={[
            { value: 'a', label: 'Apple' },
            { value: 'b', label: 'Banana' },
          ]}
          value={v}
          onChange={setV}
          placeholder="Pick"
        />
      </div>
    </div>
  )
}

// Visual page for AC-34 (gradient before/after): primary and gradient side by side.
function Visual() {
  return (
    <div className="bg-background text-foreground flex gap-3 p-6">
      {VARIANTS.map((v) => (
        <Button key={v} variant={v} {...M('vis|' + v)}>
          {v}
        </Button>
      ))}
    </div>
  )
}

// AC-10 fixture (Design 8.4): 2,000 div x 10 span.bg-primary-hover, built with
// the DOM API so the page is identical across stylesheet variants.
function buildPerf() {
  const host = document.getElementById('root')
  const frag = document.createDocumentFragment()
  for (let i = 0; i < 2000; i++) {
    const d = document.createElement('div')
    for (let j = 0; j < 10; j++) {
      const s = document.createElement('span')
      s.className = 'bg-primary-hover'
      s.textContent = 'x'
      d.appendChild(s)
    }
    frag.appendChild(d)
  }
  host.appendChild(frag)
}

const root = page === 'perf' ? null : createRoot(document.getElementById('root'))
if (page === 'perf') buildPerf()

window.acc = {
  ark,
  addStyle(css) {
    const s = document.createElement('style')
    s.textContent = css
    document.head.appendChild(s)
  },
  render(opts = {}) {
    if (!root) return false
    flushSync(() => {
      root.render(
        page === 'hover' ? (
          <HoverTree selfStyle={opts.selfStyle} />
        ) : page === 'buttons' ? (
          <ButtonMatrix />
        ) : page === 'others' ? (
          <Others />
        ) : (
          <Visual />
        )
      )
    })
    return true
  },
}
window.__ready = true
