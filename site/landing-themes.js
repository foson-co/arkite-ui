const switcher = document.getElementById('industry-switcher')
const preview = document.getElementById('industry-preview')
const galleryLink = document.getElementById('industry-gallery-link')
const buttons = [...switcher.querySelectorAll('button[data-preview-theme]')]

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let transition

function selectTheme(button) {
  const theme = button.dataset.previewTheme
  const previous = preview.dataset.industry
  preview.dataset.industry = theme
  if (previous && previous !== theme && !reducedMotion.matches) {
    transition?.cancel()
    transition = preview.animate(
      [
        { opacity: 0.74, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 180, easing: 'ease-out' }
    )
  }
  const url = new URL(galleryLink.href)
  url.searchParams.set('theme', theme)
  galleryLink.href = url.href
  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button))
}

for (const button of buttons) button.addEventListener('click', () => selectTheme(button))
selectTheme(buttons[0])
switcher.hidden = false
