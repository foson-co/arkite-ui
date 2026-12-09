// The visual hint next to a sidebar item (layout-sticky-sidebar Design 3.7).
// Internal: `admin-layout/index.ts` does not export this file.
//
// The hint is only a visual supplement. Assistive technology already gets
// both lines: the label is the item's accessible name and the description is
// an always-present `hidden` element the item points at with
// `aria-describedby`. So the popup is `aria-hidden`, never focusable, and
// portalled to `document.body`: inside the sidebar, the scroll areas' overflow
// would clip it.
//
// One controller per `AdminLayout` owns the only popup state, so at most one
// popup exists. The state lives in an external store read by `NavHintPopup`
// alone: opening a hint re-renders the popup, not the layout or the page.
//
//   idle ──pointerenter (mouse/pen)──▶ pending ──300ms──▶ open
//   idle ──focus, anchor matches :focus-visible──▶ open
//   pending ──pointerleave──▶ idle
//   open ──pointerleave──▶ closing ──100ms──▶ idle
//   closing ──pointerenter (popup or anchor)──▶ open
//   open ──blur──▶ idle
//   open ──Escape──▶ dismissed ──blur or pointerleave──▶ idle
//   any ──scroll (window, capture), resize, collapse, anchor unmount──▶ idle

import {
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useIsomorphicLayoutEffect } from '../../utils/use-isomorphic-layout-effect'

/** Hover delay before a hint opens (ms). */
export const NAV_HINT_OPEN_DELAY = 300
/** Grace period after the pointer leaves before a hint closes (ms). */
export const NAV_HINT_CLOSE_DELAY = 100
/** Gap between the anchor and the popup, and the popup and the viewport (px). */
const GAP = 8

export interface NavHintContent {
  /** First line, `font-medium`. Shown when the item's label is not visible. */
  label?: string
  /** Second line. */
  description?: string
}

export interface NavHintTriggerProps {
  onPointerEnter: (event: PointerEvent<HTMLElement>) => void
  onPointerLeave: (event: PointerEvent<HTMLElement>) => void
  onFocus: (event: FocusEvent<HTMLElement>) => void
  onBlur: (event: FocusEvent<HTMLElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
}

type Phase = 'idle' | 'pending' | 'open' | 'closing' | 'dismissed'

export interface NavHintSnapshot {
  token: string
  anchor: HTMLElement
  content: NavHintContent
}

export interface NavHintController {
  subscribe(listener: () => void): () => void
  /** The popup to show, or `null`. Stable between changes. */
  getSnapshot(): NavHintSnapshot | null
  /** Event props for an item. `token` identifies the item (a `useId`). */
  triggerProps(token: string, content: NavHintContent): NavHintTriggerProps
  /** The item went away or changed shape: close its hint if it is the active one. */
  release(token: string): void
  /** Close whatever is showing. */
  close(): void
  popupPointerEnter(): void
  popupPointerLeave(): void
}

function matchesFocusVisible(element: Element) {
  try {
    return element.matches(':focus-visible')
  } catch {
    // A selector engine without `:focus-visible`: treat focus as keyboard focus.
    return true
  }
}

export function createNavHintController(): NavHintController {
  let phase: Phase = 'idle'
  let token: string | null = null
  let anchor: HTMLElement | null = null
  let content: NavHintContent = {}
  let snapshot: NavHintSnapshot | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let listening = false
  const listeners = new Set<() => void>()

  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }

  const onViewportChange = () => reset()

  const setListening = (on: boolean) => {
    if (typeof window === 'undefined' || on === listening) return
    listening = on
    if (on) {
      window.addEventListener('scroll', onViewportChange, true)
      window.addEventListener('resize', onViewportChange)
    } else {
      window.removeEventListener('scroll', onViewportChange, true)
      window.removeEventListener('resize', onViewportChange)
    }
  }

  const set = (next: Phase) => {
    phase = next
    const visible = (next === 'open' || next === 'closing') && anchor !== null && token !== null
    const nextSnapshot = visible ? { token: token!, anchor: anchor!, content } : null
    setListening(next !== 'idle' && next !== 'dismissed')
    if (next === 'idle') {
      token = null
      anchor = null
      content = {}
    }
    const changed =
      nextSnapshot?.token !== snapshot?.token ||
      nextSnapshot?.anchor !== snapshot?.anchor ||
      (nextSnapshot === null) !== (snapshot === null)
    if (changed) {
      snapshot = nextSnapshot
      listeners.forEach((listener) => listener())
    }
  }

  function reset() {
    clearTimer()
    if (phase !== 'idle') set('idle')
  }

  /** Makes `nextToken` the active item, dropping whatever was active before. */
  const take = (nextToken: string, nextAnchor: HTMLElement, nextContent: NavHintContent) => {
    if (token !== nextToken) {
      clearTimer()
      if (phase !== 'idle') set('idle')
    }
    token = nextToken
    anchor = nextAnchor
    content = nextContent
  }

  const open = () => {
    clearTimer()
    if (anchor && !anchor.isConnected) {
      reset()
      return
    }
    set('open')
  }

  const startClosing = () => {
    clearTimer()
    set('closing')
    timer = setTimeout(reset, NAV_HINT_CLOSE_DELAY)
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot: () => snapshot,
    triggerProps(itemToken, itemContent) {
      return {
        onPointerEnter(event) {
          if (event.pointerType === 'touch') return
          if (token === itemToken) {
            if (phase === 'closing') open()
            if (phase !== 'idle') return
          }
          take(itemToken, event.currentTarget, itemContent)
          set('pending')
          timer = setTimeout(open, NAV_HINT_OPEN_DELAY)
        },
        onPointerLeave(event) {
          if (event.pointerType === 'touch' || token !== itemToken) return
          if (phase === 'pending' || phase === 'dismissed') reset()
          else if (phase === 'open') startClosing()
        },
        onFocus(event) {
          // `target`, not `currentTarget`: for a `renderLink` item the props
          // sit on a wrapper and the focus event bubbles up from the link.
          if (!(event.target instanceof Element) || !matchesFocusVisible(event.target)) return
          if (token === itemToken && phase === 'dismissed') return
          take(itemToken, event.currentTarget, itemContent)
          open()
        },
        onBlur(event) {
          if (token !== itemToken) return
          // Focus moving between elements inside the same wrapper is not a blur.
          const next = event.relatedTarget
          if (next instanceof Node && event.currentTarget.contains(next)) return
          if (phase === 'open' || phase === 'closing' || phase === 'dismissed') reset()
        },
        onKeyDown(event) {
          // Not prevented or stopped: Escape still reaches whatever else
          // listens for it (a dialog around the layout, the consumer's keys).
          if (event.key !== 'Escape' || token !== itemToken) return
          if (phase === 'open' || phase === 'closing' || phase === 'pending') {
            clearTimer()
            set('dismissed')
          }
        },
      }
    },
    release(itemToken) {
      if (token === itemToken) reset()
    },
    close: reset,
    popupPointerEnter() {
      if (phase === 'closing') open()
    },
    popupPointerLeave() {
      if (phase === 'open') startClosing()
    },
  }
}

/** A controller that lives as long as the component that calls this. */
export function useNavHintController(): NavHintController {
  const [controller] = useState(createNavHintController)
  return controller
}

const serverSnapshot = () => null

/**
 * The popup itself. Rendered once per `AdminLayout`; renders nothing until a
 * client-side event opens a hint, so server rendering never produces it.
 */
export function NavHintPopup({ controller }: { controller: NavHintController }) {
  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    serverSnapshot
  )
  if (!snapshot) return null
  return createPortal(
    <NavHintBubble key={snapshot.token} snapshot={snapshot} controller={controller} />,
    document.body
  )
}

function NavHintBubble({
  snapshot,
  controller,
}: {
  snapshot: NavHintSnapshot
  controller: NavHintController
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { anchor, content } = snapshot

  // Positioned before paint, straight on the DOM: reading the popup's own size
  // needs it rendered, and a state round-trip would flash it at 0,0.
  useIsomorphicLayoutEffect(() => {
    const popup = ref.current
    if (!popup) return
    const rect = anchor.getBoundingClientRect()
    const { width, height } = popup.getBoundingClientRect()
    const rtl = getComputedStyle(anchor).direction === 'rtl'
    const left = rtl ? rect.left - GAP - width : rect.right + GAP
    const centered = rect.top + rect.height / 2 - height / 2
    const top = Math.max(GAP, Math.min(centered, window.innerHeight - height - GAP))
    popup.style.left = `${left}px`
    popup.style.top = `${top}px`
  }, [anchor, content])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-nav-hint=""
      onPointerEnter={controller.popupPointerEnter}
      onPointerLeave={controller.popupPointerLeave}
      className="bg-foreground text-background fixed top-0 left-0 z-50 max-w-xs rounded-md px-3 py-1.5 text-xs shadow-md"
    >
      {content.label && <div className="font-medium">{content.label}</div>}
      {content.description && <div>{content.description}</div>}
    </div>
  )
}
