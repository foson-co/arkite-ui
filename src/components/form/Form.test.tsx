import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormMessage,
  FormSection,
  FormActions,
} from './Form'
import { Input } from '../input/Input'

describe('Form', () => {
  it('renders as form element', () => {
    render(<Form data-testid="form">Content</Form>)
    const form = screen.getByTestId('form')
    expect(form.tagName).toBe('FORM')
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders children', () => {
    render(<Form>Form children</Form>)
    expect(screen.getByText('Form children')).toBeInTheDocument()
  })
})

describe('FormField with FormMessage', () => {
  it('shows error message when errorMessage is provided', () => {
    render(
      <FormField errorMessage="This field is required">
        <FormLabel>Name</FormLabel>
        <FormMessage />
      </FormField>
    )
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('does not render message when no error', () => {
    const { container } = render(
      <FormField>
        <FormLabel>Name</FormLabel>
        <FormMessage />
      </FormField>
    )
    // FormMessage returns null when no error and no children
    expect(screen.queryByText(/./)).toBeTruthy() // Label text exists
    const destructiveTexts = container.querySelectorAll('.text-destructive')
    expect(destructiveTexts).toHaveLength(0)
  })

  it('FormMessage errorMessage prop overrides context', () => {
    render(
      <FormField errorMessage="Context error">
        <FormMessage errorMessage="Override error" />
      </FormField>
    )
    expect(screen.getByText('Override error')).toBeInTheDocument()
    expect(screen.queryByText('Context error')).not.toBeInTheDocument()
  })

  it('FormField deprecated `error` alias still works', () => {
    render(
      <FormField error="Legacy field error">
        <FormMessage />
      </FormField>
    )
    expect(screen.getByText('Legacy field error')).toBeInTheDocument()
  })

  it('FormMessage deprecated `error` alias still works', () => {
    render(
      <FormField>
        <FormMessage error="Legacy message error" />
      </FormField>
    )
    expect(screen.getByText('Legacy message error')).toBeInTheDocument()
  })

  it('errorMessage wins when both errorMessage and error are provided', () => {
    render(
      <FormField errorMessage="New error" error="Old error">
        <FormMessage />
      </FormField>
    )
    expect(screen.getByText('New error')).toBeInTheDocument()
    expect(screen.queryByText('Old error')).not.toBeInTheDocument()
  })
})

describe('FormLabel', () => {
  it('renders label text', () => {
    render(
      <FormField>
        <FormLabel>Email</FormLabel>
      </FormField>
    )
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('shows required indicator when required', () => {
    render(
      <FormField>
        <FormLabel required>Email</FormLabel>
      </FormField>
    )
    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('shows optional indicator when optional', () => {
    render(
      <FormField>
        <FormLabel optional>Nickname</FormLabel>
      </FormField>
    )
    expect(screen.getByText('(optional)')).toBeInTheDocument()
  })
})

describe('FormSection', () => {
  it('renders as fieldset', () => {
    render(<FormSection title="Personal Info">Fields</FormSection>)
    const fieldset = screen.getByRole('group')
    expect(fieldset).toBeInTheDocument()
    expect(fieldset.tagName).toBe('FIELDSET')
  })

  it('renders title', () => {
    render(<FormSection title="Personal Info">Fields</FormSection>)
    expect(screen.getByText('Personal Info')).toBeInTheDocument()
  })

  it('renders description', () => {
    render(
      <FormSection title="Info" description="Fill in your details">
        Fields
      </FormSection>
    )
    expect(screen.getByText('Fill in your details')).toBeInTheDocument()
  })

  it('renders children', () => {
    render(<FormSection>Section content</FormSection>)
    expect(screen.getByText('Section content')).toBeInTheDocument()
  })
})

describe('FormActions', () => {
  it('renders children', () => {
    render(
      <FormActions>
        <button>Submit</button>
      </FormActions>
    )
    expect(screen.getByText('Submit')).toBeInTheDocument()
  })

  it('defaults to right alignment', () => {
    render(
      <FormActions data-testid="actions">
        <button>Submit</button>
      </FormActions>
    )
    expect(screen.getByTestId('actions').className).toContain('justify-end')
  })

  it('applies left alignment', () => {
    render(
      <FormActions align="left" data-testid="actions">
        <button>Submit</button>
      </FormActions>
    )
    expect(screen.getByTestId('actions').className).toContain('justify-start')
  })

  it('applies center alignment', () => {
    render(
      <FormActions align="center" data-testid="actions">
        <button>Submit</button>
      </FormActions>
    )
    expect(screen.getByTestId('actions').className).toContain('justify-center')
  })

  it('applies between alignment', () => {
    render(
      <FormActions align="between" data-testid="actions">
        <button>Cancel</button>
        <button>Submit</button>
      </FormActions>
    )
    expect(screen.getByTestId('actions').className).toContain('justify-between')
  })
})

describe('Form disabled propagation', () => {
  it('disabled prop propagates to FormLabel opacity', () => {
    render(
      <Form disabled>
        <FormField>
          <FormLabel>Name</FormLabel>
        </FormField>
      </Form>
    )
    const label = screen.getByText('Name').closest('label')!
    expect(label.className).toContain('opacity-70')
  })

  it('FormField disabled overrides form context', () => {
    render(
      <Form>
        <FormField disabled>
          <FormLabel>Name</FormLabel>
        </FormField>
      </Form>
    )
    const label = screen.getByText('Name').closest('label')!
    expect(label.className).toContain('opacity-70')
  })
})

describe('FormField label prop (ark-finance round-2 A1)', () => {
  it('renders a FormLabel wired to the field context', () => {
    render(
      <Form>
        <FormField name="email" label="Email" required>
          <FormControl>
            <Input />
          </FormControl>
        </FormField>
      </Form>
    )
    // Label associates with the control through the shared field id
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument()
  })

  it('FormLabel accepts htmlFor (LabelHTMLAttributes)', () => {
    render(
      <>
        <FormField name="x">
          <FormLabel htmlFor="outside">Outside</FormLabel>
        </FormField>
        <input id="outside" />
      </>
    )
    expect(screen.getByLabelText('Outside')).toBeInTheDocument()
  })
})

describe('FormField error semantics', () => {
  it('marks the control invalid and describes it by FormMessage', () => {
    render(
      <FormField errorMessage="Required">
        <FormLabel>Email</FormLabel>
        <FormControl>
          <input />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Required')
  })

  it('adds nothing without an error message', () => {
    render(
      <FormField>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <input />
        </FormControl>
        <FormMessage />
      </FormField>
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input).not.toHaveAttribute('aria-describedby')
  })

  it('merges with the control’s own message and keeps a child aria-invalid', () => {
    render(
      <FormField errorMessage="Required">
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input error errorMessage="Not an email" aria-describedby="hint" />
        </FormControl>
        <p id="hint">Work address</p>
        <FormMessage />
      </FormField>
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Work address Required Not an email')
  })

  it('gives each FormMessage its own id', () => {
    render(
      <>
        <FormField errorMessage="A">
          <FormMessage data-testid="a" />
        </FormField>
        <FormField errorMessage="B">
          <FormMessage data-testid="b" />
        </FormField>
      </>
    )
    const a = screen.getByTestId('a').id
    const b = screen.getByTestId('b').id
    expect(a).not.toBe('')
    expect(a).not.toBe(b)
  })
})
