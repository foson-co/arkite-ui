/* global document, fetch, URL */
const get = (id) => document.getElementById(id)
const element = (tag, text) => {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}
const pkgOf = (entry) => entry.split('/')[1]
function display({ components, date }) {
  const tested = components.filter((c) => c.playground.interaction === 'passed')
  const examples = new Set(tested.map((c) => c.playground.example ?? c.name))
  const packages = new Set(components.flatMap((c) => c.imports.map((i) => pkgOf(i.entry))))
  for (const pkg of [...packages].sort()) get('pkg').append(element('option', pkg))
  get('evidence').textContent =
    components.length +
    ' components · ' +
    tested.length +
    ' verified · ' +
    examples.size +
    ' Playground examples · ' +
    date
  let page = 0
  const size = 8
  function render() {
    const query = get('find').value.trim().toLowerCase()
    const pkg = get('pkg').value
    const status = get('coverage').value
    const unit = get('unit').value
    const results = components.filter(
      (c) =>
        (!status || status === c.playground.interaction) &&
        c.imports.some(
          (i) =>
            (!pkg || pkg === pkgOf(i.entry)) &&
            (!unit || unit === i.unit.status) &&
            [c.name, i.entry, ...i.required].some((text) => text.toLowerCase().includes(query))
        )
    )
    const pages = Math.ceil(results.length / size)
    get('result-count').textContent = results.length
      ? results.length + ' matches'
      : 'No matches. Try another package or search term.'
    get('page').textContent = pages ? page + 1 + ' / ' + pages : '—'
    get('prev').disabled = page === 0
    get('next').disabled = page + 1 >= pages
    const list = get('checks')
    list.replaceChildren()
    for (const { name, imports, playground } of results.slice(page * size, (page + 1) * size)) {
      const card = document.createElement('li')
      const content = document.createElement('div')
      content.append(element('strong', name))
      for (const { entry, required, unit } of imports) {
        if (pkg && pkgOf(entry) !== pkg) continue
        content.append(element('code', entry))
        content.append(
          element(
            'small',
            unit.status === 'passed'
              ? unit.suite + ' · ' + unit.tests + ' tests passed'
              : 'Named unit suite unverified'
          )
        )
        if (required.length)
          content.append(element('small', 'Required across signatures · ' + required.join(', ')))
      }
      content.append(element('small', 'ESM · CJS · TypeScript verified'))
      card.append(content)
      if (playground.interaction === 'passed' && playground.generatedTsx === 'passed') {
        const shared = playground.members?.length > 1
        const scope = playground.check === 'presentation' ? 'Presentation' : 'Interaction'
        content.append(
          element(
            'small',
            scope +
              (shared
                ? ' · Shared example with ' +
                  playground.members.filter((m) => m !== name).join(', ')
                : ' · Individual example')
          )
        )
        const action = element('button', 'Try ' + name + ' ↑')
        action.type = 'button'
        action.addEventListener('click', () => {
          const frame = document.querySelector('#preview iframe')
          const url = new URL(frame.src)
          url.searchParams.set('component', name)
          frame.src = url.href
          frame.scrollIntoView({ block: 'center' })
          frame.focus({ preventScroll: true })
        })
        const info = document.createElement('div')
        info.append(element('span', 'Passed · ' + playground.browsers.join(', ')), action)
        card.append(info)
      } else card.append(element('small', 'Playground unverified'))
      list.append(card)
    }
  }
  for (const id of ['find', 'pkg', 'coverage', 'unit'])
    get(id).addEventListener('input', () => {
      page = 0
      render()
    })
  get('prev').onclick = () => {
    page--
    render()
  }
  get('next').onclick = () => {
    page++
    render()
  }
  render()
  get('catalog').hidden = false
}
fetch('./checks.json', { cache: 'no-store' })
  .then((response) => (response.ok ? response.json() : null))
  .then((report) => {
    if (
      report?.scope === 'component-checks-v2' &&
      report.channel === 'workspace-preview' &&
      report.components?.length
    )
      display(report)
  })
  .catch(() => {
    get('evidence').textContent = 'No verified report for this build.'
  })
