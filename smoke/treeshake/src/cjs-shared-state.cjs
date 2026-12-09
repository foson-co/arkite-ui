/**
 * Probe for the `cjs-shared-state` scenario. Runs in plain Node, as CommonJS,
 * inside the throwaway app — each mode in its own process, so `require.cache`
 * starts empty and shows exactly what one `require()` pulled in.
 *
 *   node cjs-shared-state.cjs render             toast + locale across `.` and `./motion`
 *   node cjs-shared-state.cjs loaded <specifier> every file one require() loads
 *   node cjs-shared-state.cjs exports <file>...  export names of internal files
 *
 * Prints one JSON document on stdout. The verdicts are the gate's, not this
 * file's: it only reports what it saw.
 */
const [mode, ...rest] = process.argv.slice(2)

const MESSAGE = 'cjs-shared-state-toast'

async function render() {
  const { JSDOM } = require('jsdom')
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { pretendToBeVisual: true })
  const { window } = dom
  globalThis.window = window
  globalThis.document = window.document
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  // Node already defines some of these (`navigator` is a getter since 21).
  for (const key of ['navigator', 'HTMLElement', 'Element', 'Node', 'MutationObserver'])
    if (!(key in globalThis)) globalThis[key] = window[key]
  for (const key of ['getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'])
    if (!(key in globalThis)) globalThis[key] = window[key].bind(window)
  // framer-motion's reduced-motion hook asks for it; jsdom has none.
  window.matchMedia ??= () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })

  const React = require('react')
  const { createRoot } = require('react-dom/client')
  const act = React.act ?? require('react-dom/test-utils').act
  // The point of the scenario: two separate require() calls, the way a CJS
  // consumer (Jest, a Node SSR server) reaches the two entry points.
  const core = require('@arkite-ui/core')
  const motion = require('@arkite-ui/core/motion')

  const root = createRoot(document.getElementById('root'))
  await act(async () => {
    root.render(
      React.createElement(
        core.LocaleProvider,
        { locale: core.zhTW },
        React.createElement(motion.AnimatedToastContainer),
        // Reads the locale without touching the toast store, so a split
        // context and a split store are reported separately.
        React.createElement(motion.AnimatedModal, { open: true, onClose() {}, title: 'probe' })
      )
    )
  })
  await act(async () => {
    core.toast.success(MESSAGE)
  })
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50))
  })

  // A close button's accessible name is a visually hidden span.
  const closeLabels = (scope) =>
    [...scope.querySelectorAll('button .sr-only')].map((el) => el.textContent)
  const dialog = document.querySelector('[role="dialog"]')
  // success/info toasts are role="status" since 0.26 (urgent ones stay "alert")
  const toastEl = [...document.querySelectorAll('[role="alert"], [role="status"]')].find((el) =>
    el.textContent.includes(MESSAGE)
  )
  return {
    message: MESSAGE,
    toastVisible: Boolean(toastEl),
    toastCloseLabels: toastEl ? closeLabels(toastEl) : [],
    modalCloseLabels: dialog ? closeLabels(dialog) : [],
    expected: { toastClose: core.zhTW.toast.close, modalClose: core.zhTW.modal.close },
    fallback: { toastClose: core.enUS.toast.close, modalClose: core.enUS.modal.close },
    storeToasts: core.useToastStore.getState().toasts.length,
  }
}

function loaded(specifier) {
  require(specifier)
  return { specifier, files: Object.keys(require.cache).filter((file) => file !== __filename) }
}

function exportsOf(files) {
  return Object.fromEntries(files.map((file) => [file, Object.keys(require(file))]))
}

const modes = {
  render,
  loaded: () => loaded(rest[0]),
  exports: () => exportsOf(rest),
}

Promise.resolve()
  .then(() => {
    if (!modes[mode]) throw new Error(`unknown mode "${mode}"`)
    return modes[mode]()
  })
  .then((result) => {
    // Explicit exit: jsdom and framer-motion leave timers running.
    process.stdout.write(`${JSON.stringify(result)}\n`, () => process.exit(0))
  })
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
