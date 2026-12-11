import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Alert,
  Badge,
  Button,
  Combobox,
  DateRangePicker,
  FileUpload,
  Input,
  Label,
  Modal,
  SegmentedControl,
} from '@arkite-ui/core'
import './showcase.css'

const tenants = [
  { value: 'northwind', label: 'Northwind Traders' },
  { value: 'spruce', label: 'Spruce Art Museum' },
  { value: 'birdsong', label: 'Birdsong Studio' },
]

const states = [
  { value: 'success', label: 'Complete' },
  { value: 'warning', label: 'Pending' },
  { value: 'destructive', label: 'Failed' },
]

const stateMessages = {
  success: { title: 'Import complete', details: '24 customer records are ready to review.' },
  warning: { title: 'Import pending', details: 'Your file is queued for processing.' },
  destructive: { title: 'Import failed', details: 'The file is missing a customer ID column.' },
}

function ComponentDemo({ title, description, story, children }) {
  return (
    <article className="showcase-card">
      <div className="showcase-heading">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="showcase-controls">{children}</div>
      <a className="showcase-story" href={`./storybook/?path=/story/${story}`}>
        View the Storybook example →
      </a>
    </article>
  )
}

function ComponentShowcase() {
  const [tenant, setTenant] = useState('northwind')
  const [range, setRange] = useState({ start: null, end: null })
  const [files, setFiles] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [savedName, setSavedName] = useState('')
  const [status, setStatus] = useState('success')

  return (
    <>
      <div className="showcase-grid">
        <ComponentDemo
          title="Filter records"
          description="Choose a tenant and type or pick a reporting period."
          story="form-daterangepicker--single-input"
        >
          <div className="showcase-field">
            <Label htmlFor="showcase-tenant">Tenant</Label>
            <Combobox id="showcase-tenant" options={tenants} value={tenant} onChange={setTenant} />
          </div>
          <div className="showcase-field">
            <Label htmlFor="showcase-range">Reporting period</Label>
            <DateRangePicker
              id="showcase-range"
              variant="single-input"
              openOnInputClick
              calendarMonths={1}
              value={range}
              onChange={setRange}
            />
          </div>
        </ComponentDemo>

        <ComponentDemo
          title="Edit a customer"
          description="Open the form, attach a file, and try submitting without a name."
          story="feedback-modal--form-dialog"
        >
          <Badge variant="info" size="sm">
            Customer profile
          </Badge>
          <Button
            onClick={() => {
              setFiles([])
              setDrawerOpen(true)
            }}
          >
            Open editor
          </Button>
          {savedName && <p role="status">Saved {savedName}.</p>}
        </ComponentDemo>

        <ComponentDemo
          title="Show processing states"
          description="Switch between success, pending, and failure."
          story="feedback-alert--all-variants"
        >
          <SegmentedControl
            aria-label="Import outcome"
            options={states}
            value={status}
            onChange={setStatus}
            fullWidth
          />
          <Alert variant={status} title={stateMessages[status].title}>
            {stateMessages[status].details}
          </Alert>
        </ComponentDemo>
      </div>

      <Modal
        open={drawerOpen}
        title="Edit customer"
        onClose={() => setDrawerOpen(false)}
        footer={
          <Button type="submit" form="showcase-customer-form">
            Save customer
          </Button>
        }
      >
        <form
          id="showcase-customer-form"
          className="showcase-editor"
          onSubmit={(event) => {
            event.preventDefault()
            setSavedName(new FormData(event.currentTarget).get('name'))
            setDrawerOpen(false)
          }}
        >
          <div className="showcase-field">
            <Label htmlFor="showcase-customer">Customer name</Label>
            <Input id="showcase-customer" name="name" required />
          </div>
          <div className="showcase-field">
            <p id="showcase-attachments" className="text-sm font-medium">
              Attachment
            </p>
            <FileUpload
              aria-labelledby="showcase-attachments"
              variant="field"
              value={files}
              onChange={setFiles}
            />
          </div>
        </form>
      </Modal>
    </>
  )
}

createRoot(document.getElementById('component-showcase')).render(<ComponentShowcase />)
