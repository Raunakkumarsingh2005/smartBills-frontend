import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from '../../components/common/SearchBar'
import { render } from '../utils'

// Mock handlers
const mockOnSearch = vi.fn()

describe('SearchBar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders search input with default placeholder', () => {
    render(<SearchBar onSearch={mockOnSearch} />)

    const searchInput = screen.getByRole('searchbox')
    expect(searchInput).toBeInTheDocument()
    expect(searchInput).toHaveAttribute('placeholder', 'Search bills...')
    expect(searchInput).toHaveAttribute('aria-label', 'Search bills')
  })

  it('renders with custom placeholder', () => {
    render(<SearchBar onSearch={mockOnSearch} placeholder="Search documents..." />)

    const searchInput = screen.getByRole('searchbox')
    expect(searchInput).toHaveAttribute('placeholder', 'Search documents...')
  })

  it('renders with initial value', () => {
    render(<SearchBar onSearch={mockOnSearch} initialValue="test query" />)

    const searchInput = screen.getByRole('searchbox')
    expect(searchInput).toHaveValue('test query')
  })

  it('calls onSearch immediately with initial value', () => {
    render(<SearchBar onSearch={mockOnSearch} initialValue="test query" />)

    expect(mockOnSearch).toHaveBeenCalledWith('test query')
  })

  it('updates input value when user types', async () => {
    const user = userEvent.setup()
    render(<SearchBar onSearch={mockOnSearch} />)

    const searchInput = screen.getByRole('searchbox')
    await user.type(searchInput, 'electric bill')

    expect(searchInput).toHaveValue('electric bill')
  })

  it('calls onSearch after debounce delay', async () => {
    render(<SearchBar onSearch={mockOnSearch} debounceMs={100} />)

    const searchInput = screen.getByRole('searchbox')
    await userEvent.type(searchInput, 'test')

    // Wait for debounce
    await waitFor(() => {
      expect(mockOnSearch).toHaveBeenCalledWith('test')
    }, { timeout: 200 })
  })

  it('shows clear button when input has value', async () => {
    const user = userEvent.setup()
    render(<SearchBar onSearch={mockOnSearch} />)

    const searchInput = screen.getByRole('searchbox')
    
    // Initially no clear button
    expect(screen.queryByLabelText('Clear search')).not.toBeInTheDocument()

    await user.type(searchInput, 'test')

    // Clear button should appear
    expect(screen.getByLabelText('Clear search')).toBeInTheDocument()
  })

  it('clears input when clear button is clicked', async () => {
    const user = userEvent.setup()
    render(<SearchBar onSearch={mockOnSearch} />)

    const searchInput = screen.getByRole('searchbox')
    await user.type(searchInput, 'test')

    const clearButton = screen.getByLabelText('Clear search')
    await user.click(clearButton)

    expect(searchInput).toHaveValue('')
  })

  it('clears input when Escape key is pressed', async () => {
    const user = userEvent.setup()
    render(<SearchBar onSearch={mockOnSearch} />)

    const searchInput = screen.getByRole('searchbox')
    await user.type(searchInput, 'test')

    await user.keyboard('{Escape}')

    expect(searchInput).toHaveValue('')
  })

  it('shows search status after debounce', async () => {
    render(<SearchBar onSearch={mockOnSearch} debounceMs={100} />)

    const searchInput = screen.getByRole('searchbox')
    await userEvent.type(searchInput, 'electric')

    await waitFor(() => {
      expect(screen.getByText('Searching for "electric"')).toBeInTheDocument()
    }, { timeout: 200 })

    // Check accessibility attributes
    const statusElement = screen.getByRole('status')
    expect(statusElement).toHaveAttribute('aria-live', 'polite')
    expect(searchInput).toHaveAttribute('aria-describedby', 'search-status')
  })

  it('hides search status when input is cleared', async () => {
    const user = userEvent.setup()
    render(<SearchBar onSearch={mockOnSearch} debounceMs={100} />)

    const searchInput = screen.getByRole('searchbox')
    await user.type(searchInput, 'test')

    await waitFor(() => {
      expect(screen.getByText('Searching for "test"')).toBeInTheDocument()
    }, { timeout: 200 })

    const clearButton = screen.getByLabelText('Clear search')
    await user.click(clearButton)

    expect(screen.queryByText('Searching for "test"')).not.toBeInTheDocument()
    expect(searchInput).not.toHaveAttribute('aria-describedby')
  })

  it('applies custom className', () => {
    render(<SearchBar onSearch={mockOnSearch} className="custom-class" />)

    const container = screen.getByRole('searchbox').parentElement?.parentElement
    expect(container).toHaveClass('custom-class')
  })

  it('has proper accessibility attributes', () => {
    render(<SearchBar onSearch={mockOnSearch} />)

    const searchInput = screen.getByRole('searchbox')
    expect(searchInput).toHaveAttribute('type', 'search')
    expect(searchInput).toHaveAttribute('aria-label', 'Search bills')
    expect(searchInput).toHaveAttribute('autoComplete', 'off')
  })

  it('clears input and removes clear button', async () => {
    const user = userEvent.setup()
    render(<SearchBar onSearch={mockOnSearch} />)

    const searchInput = screen.getByRole('searchbox')
    await user.type(searchInput, 'test')

    // Clear button should be visible
    expect(screen.getByLabelText('Clear search')).toBeInTheDocument()

    const clearButton = screen.getByLabelText('Clear search')
    await user.click(clearButton)

    // Input should be cleared and clear button should be gone
    expect(searchInput).toHaveValue('')
    expect(screen.queryByLabelText('Clear search')).not.toBeInTheDocument()
  })

  it('shows search icon', () => {
    render(<SearchBar onSearch={mockOnSearch} />)

    // Check that the search icon is present (MagnifyingGlassIcon)
    const searchIcon = document.querySelector('svg[aria-hidden="true"]')
    expect(searchIcon).toBeInTheDocument()
  })

  it('handles empty string searches correctly', async () => {
    const user = userEvent.setup()
    render(<SearchBar onSearch={mockOnSearch} debounceMs={100} />)

    const searchInput = screen.getByRole('searchbox')
    
    // Type and then delete all characters
    await user.type(searchInput, 'test')
    await user.clear(searchInput)

    await waitFor(() => {
      expect(mockOnSearch).toHaveBeenLastCalledWith('')
    }, { timeout: 200 })
  })
})