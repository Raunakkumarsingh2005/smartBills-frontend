import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CategoryForm from '../../components/forms/CategoryForm'
import { render } from '../utils'

// Mock data
const mockCategories = [
  { id: 1, name: 'Utilities' },
  { id: 2, name: 'Insurance' },
  { id: 3, name: 'Medical' }
]

// Mock handlers
const mockOnSubmit = vi.fn()
const mockOnCancel = vi.fn()

describe('CategoryForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders form with all required fields', () => {
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    expect(screen.getByLabelText(/category name/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/enter category name/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create category/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument()
  })

  it('shows character count', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    expect(screen.getByText('0/50 characters')).toBeInTheDocument()

    await user.type(input, 'Test Category')
    expect(screen.getByText('13/50 characters')).toBeInTheDocument()
  })

  it('validates required field', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const submitButton = screen.getByRole('button', { name: /create category/i })
    expect(submitButton).toBeDisabled()

    const input = screen.getByLabelText(/category name/i)
    await user.type(input, 'a')
    await user.clear(input)

    await waitFor(() => {
      expect(screen.getByText(/category name is required/i)).toBeInTheDocument()
    })
  })

  it('validates minimum length', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    await user.type(input, 'a')

    await waitFor(() => {
      expect(screen.getByText(/category name must be at least 2 characters/i)).toBeInTheDocument()
    })
  })

  it('validates maximum length', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const longName = 'a'.repeat(51)
    await user.type(input, longName)

    await waitFor(() => {
      expect(screen.getByText(/category name must be less than 50 characters/i)).toBeInTheDocument()
    })
  })

  it('validates allowed characters', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    await user.type(input, 'Invalid@Category!')

    await waitFor(() => {
      expect(screen.getByText(/category name can only contain letters, numbers, spaces, hyphens, and underscores/i)).toBeInTheDocument()
    })
  })

  it('prevents duplicate category names', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        existingCategories={mockCategories}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const submitButton = screen.getByRole('button', { name: /create category/i })

    await user.type(input, 'Utilities') // Exact match
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/a category with this name already exists/i)).toBeInTheDocument()
    })
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })

  it('prevents duplicate category names (case insensitive)', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        existingCategories={mockCategories}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const submitButton = screen.getByRole('button', { name: /create category/i })

    await user.type(input, 'UTILITIES') // Case insensitive match
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/a category with this name already exists/i)).toBeInTheDocument()
    })
    expect(mockOnSubmit).not.toHaveBeenCalled()
  })

  it('submits form with valid data', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        existingCategories={mockCategories}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const submitButton = screen.getByRole('button', { name: /create category/i })

    await user.type(input, 'New Category')
    
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled()
    })

    await user.click(submitButton)

    expect(mockOnSubmit).toHaveBeenCalledWith({ name: 'New Category' })
  })

  it('trims whitespace from category name', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const submitButton = screen.getByRole('button', { name: /create category/i })

    await user.type(input, '  New Category  ')
    await user.click(submitButton)

    expect(mockOnSubmit).toHaveBeenCalledWith({ name: 'New Category' })
  })

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const cancelButton = screen.getByRole('button', { name: /cancel/i })
    await user.click(cancelButton)

    expect(mockOnCancel).toHaveBeenCalled()
  })

  it('clears form when clear button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const clearButton = screen.getByRole('button', { name: /clear/i })

    await user.type(input, 'Test Category')
    expect(input).toHaveValue('Test Category')

    await user.click(clearButton)
    expect(input).toHaveValue('')
  })

  it('shows loading state when isLoading is true', () => {
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        isLoading={true}
      />
    )

    expect(screen.getByText('Creating...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /creating/i })).toBeDisabled()
    expect(screen.getByLabelText(/category name/i)).toBeDisabled()
  })

  it('disables all buttons when loading', () => {
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        isLoading={true}
      />
    )

    expect(screen.getByRole('button', { name: /creating/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /clear/i })).toBeDisabled()
  })

  it('shows form status indicators', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    // Initially shows warning
    expect(screen.getByText(/⚠ please enter a valid category name/i)).toBeInTheDocument()

    const input = screen.getByLabelText(/category name/i)
    await user.type(input, 'Valid Category')

    // Shows ready state
    await waitFor(() => {
      expect(screen.getByText(/✓ ready to create category/i)).toBeInTheDocument()
    })
  })

  it('populates initial data when provided', () => {
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        initialData={{ name: 'Initial Category' }}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    expect(input).toHaveValue('Initial Category')
  })

  it('enables submit button only when form is valid', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const submitButton = screen.getByRole('button', { name: /create category/i })

    // Initially disabled
    expect(submitButton).toBeDisabled()

    // Still disabled with invalid input
    await user.type(input, 'a')
    expect(submitButton).toBeDisabled()

    // Enabled with valid input
    await user.clear(input)
    await user.type(input, 'Valid Category')
    
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled()
    })
  })

  it('allows valid special characters', async () => {
    const user = userEvent.setup()
    render(
      <CategoryForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    )

    const input = screen.getByLabelText(/category name/i)
    const submitButton = screen.getByRole('button', { name: /create category/i })

    await user.type(input, 'Valid-Category_123')
    
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled()
    })

    await user.click(submitButton)
    expect(mockOnSubmit).toHaveBeenCalledWith({ name: 'Valid-Category_123' })
  })
})