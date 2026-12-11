const switcher = document.getElementById('industry-switcher')
const preview = document.getElementById('industry-preview')
const galleryLink = document.getElementById('industry-gallery-link')
const buttons = [...switcher.querySelectorAll('button[data-preview-theme]')]

function selectTheme(button) {
  const theme = button.dataset.previewTheme
  preview.dataset.industry = theme
  const url = new URL(galleryLink.href)
  url.searchParams.set('theme', theme)
  galleryLink.href = url.href
  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button))
}

for (const button of buttons) button.addEventListener('click', () => selectTheme(button))
selectTheme(buttons[0])
switcher.hidden = false
