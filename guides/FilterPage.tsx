import { useState } from 'react'
import { Button, Input } from '@arkite-ui/core'

const items = ['Activity', 'Members', 'Settings']

export function FilterPage() {
  const [query, setQuery] = useState('')
  const visible = items.filter((item) => item.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-xl font-semibold">Sections</h1>
      <div className="flex gap-2">
        <Input
          aria-label="Search sections"
          placeholder="Search sections"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button variant="outline" disabled={!query} onClick={() => setQuery('')}>
          Clear
        </Button>
      </div>
      <p role="status">{visible.length ? visible.length + ' results' : 'No matches'}</p>
      <ul>
        {visible.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </main>
  )
}
