import { expect, screen, userEvent, within } from 'storybook/test'

// Shared play step for dialog stories (a11y-naming-click D19). The stories
// render closed, so the autodocs page is not covered by a fixed overlay; the
// play opens the dialog, so the axe run that follows the play sees it open.

interface OpenDialogOptions {
  canvasElement: HTMLElement
  /** Accessible name of the button that opens the dialog */
  trigger: string
  /** Accessible name the open dialog must have */
  name: string
  role?: 'dialog' | 'alertdialog'
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

/**
 * The dialog's motion signature: transform and opacity of every element in
 * it. CSS animations (Modal) and transitions (Drawer) show up in
 * `getAnimations()`; framer-motion drives transforms from JS, which does not,
 * so this is what tells a still dialog from a moving one.
 */
function motionSignature(dialog: Element) {
  return [dialog, ...dialog.querySelectorAll('*')]
    .map((el) => {
      const style = getComputedStyle(el)
      return `${style.transform}|${style.opacity}`
    })
    .join(';')
}

/**
 * Waits until the open animation is over, so axe never measures contrast on a
 * half-faded panel: first the animations the browser knows about, then until
 * nothing moves for two consecutive frames.
 */
async function waitForStill(dialog: Element) {
  // Drawer starts its transition two frames after mounting
  await nextFrame()
  await nextFrame()
  await Promise.all(dialog.getAnimations({ subtree: true }).map((a) => a.finished))
  let previous = motionSignature(dialog)
  let stillFrames = 0
  const deadline = performance.now() + 3000
  while (stillFrames < 2 && performance.now() < deadline) {
    await nextFrame()
    const current = motionSignature(dialog)
    stillFrames = current === previous ? stillFrames + 1 : 0
    previous = current
  }
}

/** Opens a dialog story through its trigger and checks the dialog's role and name. */
export async function openDialog({
  canvasElement,
  trigger,
  name,
  role = 'dialog',
}: OpenDialogOptions) {
  await userEvent.click(within(canvasElement).getByRole('button', { name: trigger }))
  // Dialogs portal to document.body, outside the story canvas
  const dialog = await screen.findByRole(role, { name })
  await waitForStill(dialog)
  await expect(dialog).toHaveAccessibleName(name)
}
