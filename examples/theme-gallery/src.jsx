import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Badge,
  Button,
  DataTable,
  DateRangePicker,
  Drawer,
  FileUpload,
  Input,
  Label,
  LocaleProvider,
  Select,
  enUS,
  zhTW,
} from '@arkite-ui/core'
import { createTheme, parseThemeFile } from '@arkite-ui/core/theme'
import './style.css'
import { designMarkdown, presets } from './themes.js'
import { englishCustomers, messages } from './messages.js'

const statuses = {
  completed: { tone: 'bg-success-soft text-success-soft-foreground' },
  pending: { tone: 'bg-warning-soft text-warning-soft-foreground' },
  cancelled: { tone: 'bg-muted text-foreground' },
}

const orders = [
  { id: 'ORD-20817', date: '2026-12-12', account: '雲杉美術館', status: 'completed', total: 12800 },
  { id: 'ORD-20816', date: '2026-12-11', account: '南方文創', status: 'pending', total: 3600 },
  { id: 'ORD-20815', date: '2026-12-10', account: '山田製作所', status: 'completed', total: 14750 },
  { id: 'ORD-20814', date: '2026-12-09', account: '鳥鳴工作室', status: 'cancelled', total: 2400 },
  { id: 'ORD-20813', date: '2026-12-08', account: '山海書店', status: 'pending', total: 5250 },
]

function fileUrl(content, mimeType) {
  return `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`
}

const emptyRange = { start: null, end: null }
const storybook = '../storybook/'
const repository = 'https://github.com/foson-co/arkite-ui'
const starter = 'https://starter.foson.co'

function OrderForm({ order, displayAccount, t, onSave, onClose }) {
  const [account, setAccount] = useState(displayAccount)
  const [files, setFiles] = useState(order.files ?? [])
  const [fileError, setFileError] = useState('')

  return (
    <form
      className="grid gap-4 px-4 pb-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSave({
          ...order,
          account: account.trim() === displayAccount ? order.account : account.trim(),
          accountEdited: order.accountEdited || account.trim() !== displayAccount,
          files,
        })
      }}
    >
      <div>
        <Label htmlFor="edit-account">{t.customerName}</Label>
        <Input
          id="edit-account"
          value={account}
          onChange={(event) => {
            setAccount(event.target.value)
            event.currentTarget.setCustomValidity('')
          }}
          required
          pattern={String.raw`.*\S.*`}
          onInvalid={(event) => event.currentTarget.setCustomValidity(t.customerRequired)}
        />
      </div>
      <div>
        <p id="attachment-label" className="mb-1 text-sm font-medium">
          {t.attachment}
        </p>
        <FileUpload
          variant="field"
          aria-labelledby="attachment-label"
          value={files}
          onError={setFileError}
          onChange={(nextFiles) => {
            setFiles(nextFiles)
            setFileError('')
          }}
        />
        {fileError && (
          <p role="alert" className="text-destructive mt-1 text-sm">
            {fileError}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" type="button" onClick={onClose}>
          {t.cancel}
        </Button>
        <Button type="submit">{t.save}</Button>
      </div>
    </form>
  )
}

function App() {
  const [language, setLanguage] = useState(() =>
    new URLSearchParams(window.location.search).get('lang') === 'zh-TW' ? 'zh-TW' : 'en'
  )
  const [preset, setPreset] = useState(() => {
    const selectedId = new URLSearchParams(window.location.search).get('theme')
    return presets.find((entry) => entry.id === selectedId) ?? presets[0]
  })
  const t = messages[language]
  const localizedPreset = (entry) => (language === 'en' ? { ...entry, ...entry.english } : entry)
  const selected = localizedPreset(preset)

  useEffect(() => {
    document.documentElement.lang = language
    document.title = `${messages[language].gallery} · Arkite UI`
  }, [language])

  function changeLanguage(nextLanguage) {
    const url = new URL(window.location.href)
    url.searchParams.set('lang', nextLanguage)
    window.history.replaceState(null, '', url)
    setLanguage(nextLanguage)
    setCopyStatus('')
  }

  function customerName(order) {
    return language === 'en' && !order.accountEdited ? englishCustomers[order.id] : order.account
  }
  const [mode, setMode] = useState('light')
  const [narrow, setNarrow] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [dateRange, setDateRange] = useState(emptyRange)
  const [orderList, setOrderList] = useState(orders)
  const [editing, setEditing] = useState(null)
  const [copyStatus, setCopyStatus] = useState('')
  const prompt = [
    t.prompt(selected.label),
    'https://ui.foson.co/llms.txt',
    '',
    'DESIGN.md',
    '---',
    designMarkdown(selected, language),
    'arkite.theme.json',
    JSON.stringify(preset.theme, null, 2),
  ].join('\n')

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopyStatus(t.copied)
    } catch {
      const field = document.getElementById('trial-prompt')
      field.closest('details').open = true
      field.focus()
      field.select()
      setCopyStatus(t.copyManually)
    }
  }
  const theme = parseThemeFile(preset.theme)
  const tokens = { ...createTheme(theme)[mode], ...preset.preview[mode] }
  const previewStyle = Object.fromEntries(
    Object.entries(tokens).map(([name, value]) => [`--${name}`, value])
  )
  for (const [name, value] of Object.entries(tokens)) {
    if (name !== 'radius') previewStyle[`--color-${name}`] = `hsl(${value})`
  }
  const rows = orderList.filter((order) => {
    const day = new Date(order.date + 'T00:00:00')
    return (
      (!status || order.status === status) &&
      (!dateRange.start || day >= dateRange.start) &&
      (!dateRange.end || day <= dateRange.end) &&
      [order.id, order.account, customerName(order)].some((value) =>
        value.toLowerCase().includes(query.trim().toLowerCase())
      )
    )
  })

  return (
    <LocaleProvider locale={language === 'en' ? enUS : zhTW}>
      <nav className="site-nav" aria-label={t.nav}>
        <div className="nav-in">
          <a className="wordmark" href="../">
            <span className="logo" aria-hidden="true">
              A
            </span>
            Arkite UI
          </a>
          <div className="nav-links">
            <a href={storybook}>{t.components}</a>
            <a aria-current="page" href="#">
              {t.gallery}
            </a>
            <a href={`${storybook}?path=/docs/getting-started--docs`}>{t.docs}</a>
            <a href={`${storybook}?path=/docs/foundation-design-tokens--docs`}>{t.tokens}</a>
            <a href={repository}>GitHub</a>
            <a className="cta" href={starter}>
              {t.live} →
            </a>
            <select
              className="site-language"
              value={language}
              aria-label={t.language}
              onChange={(event) => changeLanguage(event.target.value)}
            >
              <option value="en" lang="en">
                English
              </option>
              <option value="zh-TW" lang="zh-Hant">
                繁體中文
              </option>
            </select>
          </div>
        </div>
      </nav>

      <main className="gallery-wrap">
        <header className="gallery-hero">
          <h1>{t.heading}</h1>
          <p>{t.intro}</p>
          <div className="gallery-actions">
            <a className="hero-action" href="#order-preview">
              {t.demo} <span aria-hidden="true">↓</span>
            </a>
            <a className="hero-secondary" href="#ai-tools">
              {t.toolsLink}
            </a>
          </div>
        </header>
        <section id="styles">
          <h2 className="mb-3 text-sm font-medium">{t.choose}</h2>
          <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label={t.choose}>
            {presets.map((entry) => (
              <Button
                key={entry.id}
                variant={entry.id === preset.id ? 'primary' : 'outline'}
                aria-pressed={entry.id === preset.id}
                className="theme-choice justify-start gap-3"
                onClick={() => {
                  const url = new URL(window.location.href)
                  url.searchParams.set('theme', entry.id)
                  window.history.replaceState(null, '', url)
                  setPreset(entry)
                  setCopyStatus('')
                }}
              >
                <span
                  className="theme-swatch"
                  style={{
                    '--swatch-ink': entry.theme.primary,
                    '--swatch-paper': `hsl(${entry.preview[mode].background})`,
                    '--swatch-radius': entry.theme.radius,
                  }}
                  data-swatch={entry.id}
                  aria-hidden="true"
                >
                  <span />
                  <span />
                  <span />
                </span>
                {localizedPreset(entry).label}
              </Button>
            ))}
          </div>
        </section>

        <div className="pt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-sm">
              {selected.direction}{' '}
              <a className="underline underline-offset-4" href={preset.url}>
                {preset.reference} · {t.reference}
              </a>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" aria-pressed={narrow} onClick={() => setNarrow(!narrow)}>
                {t.mobile}
              </Button>
              <Button
                variant="outline"
                aria-pressed={mode === 'dark'}
                onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
              >
                {t.dark}
              </Button>
            </div>
          </div>

          <section
            id="order-preview"
            style={previewStyle}
            data-theme={preset.id}
            className={`border-border bg-background text-foreground mx-auto w-full min-w-0 rounded-lg border p-4 sm:p-6 ${mode === 'dark' ? 'dark' : ''} ${narrow ? 'mobile-preview' : ''}`}
            aria-label={t.preview}
          >
            <div className="preview-heading flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="preview-title font-semibold tracking-tight">{selected.title}</h2>
                <p className="text-muted-foreground mt-1 text-sm">{t.orderCount(rows.length)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {preset.id === 'finance' && (
                  <div className="finance-total">
                    <span>{t.total}</span>
                    <strong>
                      NT${' '}
                      {rows.reduce((total, row) => total + row.total, 0).toLocaleString(language)}
                    </strong>
                  </div>
                )}
                <Button
                  onClick={() => {
                    setQuery('')
                    setStatus('')
                    setDateRange(emptyRange)
                  }}
                >
                  {t.clear}
                </Button>
              </div>
            </div>

            {preset.id === 'crm' && (
              <div className="crm-views" role="group" aria-label={t.views}>
                {[
                  ['', t.allOrders],
                  ['pending', t.pending],
                  ['completed', t.completed],
                ].map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={status === value ? 'primary' : 'ghost'}
                    aria-pressed={status === value}
                    onClick={() => setStatus(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}

            <div className="preview-filters">
              <div className={preset.id === 'commerce' ? 'commerce-search' : undefined}>
                <Label htmlFor="order-search">{t.search}</Label>
                <Input
                  id="order-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.searchPlaceholder}
                />
              </div>
              <div>
                <Label htmlFor="order-status">{t.status}</Label>
                <Select
                  id="order-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="">{t.allStatuses}</option>
                  {Object.keys(statuses).map((value) => (
                    <option key={value} value={value}>
                      {t[value]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="order-period">{t.orderDate}</Label>
                <DateRangePicker
                  id="order-period"
                  variant="single-input"
                  openOnInputClick
                  calendarMonths={1}
                  value={dateRange}
                  onChange={setDateRange}
                />
              </div>
            </div>

            <div
              className="preview-table overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label={t.table}
            >
              <DataTable
                data={rows}
                getRowKey={(row) => row.id}
                compact={preset.density === 'compact'}
                pagination={false}
                emptyContent={t.empty}
                columns={[
                  {
                    key: 'id',
                    header: t.id,
                    cell: (row) => <span className="font-mono whitespace-nowrap">{row.id}</span>,
                  },
                  { key: 'account', header: t.customer, cell: customerName },
                  {
                    key: 'status',
                    header: t.status,
                    cell: (row) => (
                      <Badge
                        size="sm"
                        variant="outline"
                        className={`order-status ${statuses[row.status].tone}`}
                      >
                        {t[row.status]}
                      </Badge>
                    ),
                  },
                  {
                    key: 'date',
                    header: t.date,
                    cell: (row) => <span className="whitespace-nowrap">{row.date}</span>,
                  },
                  {
                    key: 'total',
                    header: t.amount,
                    align: 'right',
                    cell: (row) => (
                      <span className="preview-amount whitespace-nowrap">{`NT$ ${row.total.toLocaleString(language)}`}</span>
                    ),
                  },
                  {
                    key: 'edit',
                    header: t.actions,
                    cell: (row) => (
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`${t.edit} ${row.id}`}
                        onClick={() => setEditing(row)}
                      >
                        {t.edit}
                      </Button>
                    ),
                  },
                ]}
              />
            </div>
          </section>
        </div>

        <Drawer
          open={editing !== null}
          title={t.editOrder}
          description={editing?.id}
          onClose={() => setEditing(null)}
          style={previewStyle}
          className={`max-w-full ${mode === 'dark' ? 'dark' : ''}`}
        >
          {editing && (
            <OrderForm
              key={`${editing.id}-${language}`}
              order={editing}
              displayAccount={customerName(editing)}
              t={t}
              onClose={() => setEditing(null)}
              onSave={(updated) => {
                setOrderList((current) =>
                  current.map((order) => (order.id === updated.id ? updated : order))
                )
                setEditing(null)
              }}
            />
          )}
        </Drawer>

        <section
          id="ai-tools"
          className="border-border mt-9 border-t pt-6"
          aria-labelledby="ai-title"
        >
          <h2 id="ai-title" className="text-2xl font-semibold tracking-tight">
            {t.ai}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">{t.aiIntro(selected.label)}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={copyPrompt}>{t.copy}</Button>
            <span role="status" className="text-muted-foreground text-sm">
              {copyStatus}
            </span>
          </div>
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer">{t.promptLabel}</summary>
            <textarea
              id="trial-prompt"
              aria-label={t.promptLabel}
              className="prompt-box border-input bg-background mt-2 w-full rounded-md border p-3 text-sm leading-6"
              value={prompt}
              rows={8}
              readOnly
            />
          </details>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm">
            <a
              className="underline underline-offset-4"
              download="DESIGN.md"
              href={fileUrl(designMarkdown(selected, language), 'text/markdown')}
            >
              {t.designDownload}
            </a>
            <a
              className="underline underline-offset-4"
              download="arkite.theme.json"
              href={fileUrl(JSON.stringify(theme, null, 2) + '\n', 'application/json')}
            >
              {t.themeDownload}
            </a>
            <a className="underline underline-offset-4" href="./skills/arkite-ui/SKILL.md" download>
              {t.skillDownload}
            </a>
          </div>
          <details className="mt-5 text-sm">
            <summary className="cursor-pointer">{t.mcpSetup}</summary>
            <p className="text-muted-foreground my-2">{t.mcpInfo}</p>
            <div className="grid gap-2">
              <div>
                <strong>Codex CLI</strong>
                <pre className="border-border mt-1 overflow-x-auto rounded-md border p-2">
                  <code>codex mcp add playwright -- npx @playwright/mcp@latest</code>
                </pre>
              </div>
              <div>
                <strong>Claude Code</strong>
                <pre className="border-border mt-1 overflow-x-auto rounded-md border p-2">
                  <code>claude mcp add playwright -- npx @playwright/mcp@latest</code>
                </pre>
              </div>
            </div>
            <p className="text-muted-foreground my-2">{t.mcpCheck}</p>
            <a className="underline underline-offset-4" href="./playwright-mcp.json" download>
              {t.mcpDownload}
            </a>
          </details>
        </section>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <span>
            © 2026 Arkite UI · {t.footer} <a href="https://foson.co">Foson</a>
          </span>
          <span>
            <a href={storybook}>Storybook</a> · <a href={starter}>{t.starter}</a> ·{' '}
            <a href={repository}>GitHub</a> ·{' '}
            <a href="https://www.npmjs.com/package/@arkite-ui/core">npm</a>
          </span>
        </div>
      </footer>
    </LocaleProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
