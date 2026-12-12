const one = (selector) => document.querySelector(selector)
const all = (selector) => document.querySelectorAll(selector)
const icon = (button, name) => button.querySelector('use').setAttribute('href', '#' + name)

const mode = one('#mode')
const system = matchMedia('(prefers-color-scheme: dark)')
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  mode.setAttribute('aria-pressed', String(dark))
  icon(mode, dark ? 'sun' : 'moon')
}
function restoreTheme() {
  let value
  try {
    value = localStorage.getItem('arkite-home-mode')
  } catch {}
  applyTheme(value ? value === 'dark' : system.matches)
}
restoreTheme()
system.addEventListener('change', restoreTheme)
mode.onclick = () => {
  applyTheme(document.documentElement.dataset.theme !== 'dark')
  try {
    localStorage.setItem('arkite-home-mode', document.documentElement.dataset.theme)
  } catch {}
}

const menu = one('#hamburger')
function showMenu(open) {
  one('#links').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  icon(menu, open ? 'close' : 'menu')
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') === 'false')
function closeMenus(except) {
  for (const details of all('details')) if (details !== except) details.open = false
}
document.addEventListener('click', (event) => {
  closeMenus(event.target.closest('summary')?.parentElement)
  if (!event.target.closest('nav') || event.target.closest('a')) showMenu(false)
})
document.addEventListener('focusin', (event) => {
  closeMenus(event.target.closest('details'))
  if (!event.target.closest('nav')) showMenu(false)
})

const lookup = one('#lookup')
const query = one('#query')
const hits = one('.hits')
const guides = Array.from(all('.pop a,.packages a,.textlink'), (a) => ({
  title: a.querySelector('h3')?.textContent || a.textContent.trim(),
  url: a.href,
}))
let loaded = false
function results() {
  const value = query.value.toLowerCase().trim()
  const list = guides.filter((item) => item.title.toLowerCase().includes(value)).slice(0, 24)
  hits.replaceChildren()
  if (!list.length) hits.textContent = 'No matching guides or components.'
  for (const item of list) {
    const link = document.createElement('a')
    link.textContent = item.title
    link.href = item.url
    hits.append(link)
  }
}
async function openSearch() {
  showMenu(false)
  closeMenus()
  query.value = ''
  results()
  lookup.showModal()
  query.focus()
  if (loaded) return
  try {
    const response = await fetch('./storybook/index.json')
    const { entries } = await response.json()
    for (const item of Object.values(entries)) {
      if (item.type !== 'docs' || !item.id.endsWith('--docs')) continue
      const url = './storybook/?path=/docs/' + encodeURIComponent(item.id)
      if (!guides.some((g) => g.url === new URL(url, location.href).href))
        guides.push({ title: item.title.replaceAll('/', ' / '), url })
    }
    loaded = true
    results()
  } catch {
    /* Static guide links are also available offline. */
  }
}
one('#find').onclick = openSearch
if (!/Mac|iPhone|iPad/.test(navigator.platform)) one('kbd').textContent = 'Ctrl K'
one('.query button').onclick = () => lookup.close()
lookup.onclick = (e) => {
  if (e.target === lookup || e.target.closest('a')) lookup.close()
}
query.oninput = results
lookup.onkeydown = (e) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    lookup.close()
    return
  }
  const links = Array.from(hits.children)
  const current = links.indexOf(document.activeElement)
  if (e.key === 'Enter' && e.target === query) links[0]?.click()
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    const next = current + (e.key === 'ArrowDown' ? 1 : -1)
    ;(links[next] || query).focus()
  }
}
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    if (!lookup.open) openSearch()
  }
  if (event.key === 'Escape' && !lookup.open) {
    const open = one('details[open]')
    if (open) {
      open.open = false
      open.querySelector('summary').focus()
    } else if (menu.getAttribute('aria-expanded') === 'true') {
      showMenu(false)
      menu.focus()
    }
  }
})

const copy = one('#copy')
let timer
copy.onclick = async () => {
  const command = one('.command code')
  const status = one('.command [role=status]')
  clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(command.textContent)
    icon(copy, 'check')
    status.textContent = 'Copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(command)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    status.textContent = 'Select and copy'
  }
  timer = setTimeout(() => {
    status.textContent = ''
    icon(copy, 'copy-icon')
  }, 2000)
}

const trends = {
  week: [
    '$24,680',
    '12.8%',
    'Mon Tue Wed Thu Fri Sat Sun',
    [77, 67, 72, 46, 53, 28, 38, 21, 31, 9],
  ],
  month: ['$95,240', '8.4%', '1 5 10 15 20 25 30', [88, 66, 75, 52, 35, 44, 58, 37, 18, 27, 11]],
  year: [
    '$982,310',
    '22.1%',
    'Jan Mar May Jul Sep Nov',
    [85, 70, 72, 51, 62, 47, 54, 33, 37, 18, 21, 8],
  ],
}
const period = one('#period')
function draw() {
  const [total, gain, labels, heights] = trends[period.value]
  one('.metric strong').textContent = total
  one('.metric span').lastChild.textContent = ' ' + gain
  const step = 292 / (heights.length - 1)
  let path = 'M3 ' + heights[0]
  for (let i = 1; i < heights.length; i++) {
    const mid = 3 + (i - 0.5) * step
    path +=
      ' C' +
      mid +
      ' ' +
      heights[i - 1] +
      ' ' +
      mid +
      ' ' +
      heights[i] +
      ' ' +
      (3 + i * step) +
      ' ' +
      heights[i]
  }
  one('#curve').setAttribute('d', path)
  one('#area').setAttribute('d', path + ' V106 H3Z')
  one('.plot').setAttribute(
    'aria-label',
    'Revenue trend rising over ' + period.selectedOptions[0].text
  )
  for (const point of all('.plot circle')) {
    point.setAttribute('cx', '295')
    point.setAttribute('cy', heights.at(-1))
  }
  one('.ticks').replaceChildren(
    ...labels.split(' ').map((label) => {
      const tick = document.createElement('span')
      tick.textContent = label
      return tick
    })
  )
}
period.onchange = draw
draw()
one('.team').onchange = () => {
  one('#count').textContent = all('.team input:checked').length + ' active'
}

let chosen = new Date()
let month = new Date(chosen.getFullYear(), chosen.getMonth(), 1)
const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' })
function calendar(focus) {
  one('#month').textContent = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const dates = one('#days')
  dates.replaceChildren()
  const first = new Date(month)
  first.setDate(1 - month.getDay())
  for (let i = 0; i < 42; i++) {
    const date = new Date(first)
    date.setDate(first.getDate() + i)
    const button = document.createElement('button')
    button.textContent = date.getDate()
    button.setAttribute('aria-label', longDate.format(date))
    button.setAttribute('aria-pressed', String(date.toDateString() === chosen.toDateString()))
    if (date.getMonth() !== month.getMonth()) button.dataset.outside = ''
    button.tabIndex = date.toDateString() === chosen.toDateString() ? 0 : -1
    button.onclick = () => {
      chosen = date
      month = new Date(date.getFullYear(), date.getMonth(), 1)
      calendar(true)
    }
    button.onkeydown = (e) => {
      const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]
      if (!delta) return
      e.preventDefault()
      chosen = new Date(date)
      chosen.setDate(date.getDate() + delta)
      month = new Date(chosen.getFullYear(), chosen.getMonth(), 1)
      calendar(true)
    }
    dates.append(button)
  }
  const target = dates.querySelector('[tabindex="0"]') || dates.children[month.getDay()]
  target.tabIndex = 0
  if (focus) target.focus({ preventScroll: true })
}
for (const button of all('[data-step]'))
  button.onclick = () => {
    month.setMonth(month.getMonth() + Number(button.dataset.step))
    calendar(false)
  }
calendar(false)

// Keep the static chart until the Starter has mounted its interactive version.
const preview = one('.screen iframe')
window.addEventListener('message', function onReady(event) {
  if (
    event.source !== preview.contentWindow ||
    event.origin !== new URL(preview.src).origin ||
    event.data !== 'arkite:revenue-ready'
  )
    return
  preview.hidden = false
  one('.still').hidden = true
  window.removeEventListener('message', onReady)
})
preview.src = preview.dataset.src
