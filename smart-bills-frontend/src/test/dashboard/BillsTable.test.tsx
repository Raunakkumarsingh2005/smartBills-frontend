import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BillsTable } from '../../components/dashboard/BillsTable'
import { render } from '../utils'

// Mock data
const mockBills = [
  {
    id: 1,
    title: 'Electric Bill - January 2024',
    category: 'Utilities',
    duedate: '2024-02-15',
    uploadDate: '2024-01-20T10:30:00Z',
    fileSize: 245760,
    fileType: 'application/pdf',
  },
  {
    id: 2,
    title: 'Health Insurance Premium',
    category: 'Insurance',
    duedate: '2024-02-01',
    uploadDate: '2024-01-15T14:22:00Z',
    fileSize: 189440,
    fileType: 'application/pdf',
  },
  {
    id: 3,
    title: 'Doctor Visit Receipt',
    category: 'Medical',
    uploadDate: '2024-01-18T09:15:00Z',
    fileSize: 156672,
    fileType: 'image/jpeg',
  },
]

// Mock handlers
const mockOnPreview = vi.fn()
const mockOnDownload = vi.fn()
const mockOnDelete = vi.fn()

describe('BillsTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders table with bills data', () => {
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    // Check table headers
    expect(screen.getByText('Bill ID')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Due Date')).toBeInTheDocument()
    expect(screen.getByText('Created')).toBeInTheDocument()
    expect(screen.getByText('Actions')).toBeInTheDocument()

    // Check bill data
    expect(screen.getByText('#1')).toBeInTheDocument()
    expect(screen.getByText('Electric Bill - January 2024')).toBeInTheDocument()
    expect(screen.getByText('#2')).toBeInTheDocument()
    expect(screen.getByText('Health Insurance Premium')).toBeInTheDocument()
    expect(screen.getByText('#3')).toBeInTheDocument()
    expect(screen.getByText('Doctor Visit Receipt')).toBeInTheDocument()
  })

  it('displays loading skeleton when isLoading is true', () => {
    render(
      <BillsTable
        bills={[]}
        isLoading={true}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    // Should show loading skeleton
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('displays empty state when no bills are provided', () => {
    render(
      <BillsTable
        bills={[]}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    expect(screen.getByText('No bills found')).toBeInTheDocument()
    expect(screen.getByText('Upload your first bill to get started.')).toBeInTheDocument()
  })

  it('formats dates correctly', () => {
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    // Check formatted dates
    expect(screen.getByText('Feb 15, 2024')).toBeInTheDocument() // Due date
    expect(screen.getByText('Jan 20, 2024')).toBeInTheDocument() // Upload date
    expect(screen.getByText('No due date')).toBeInTheDocument() // Bill without due date
  })

  it('calls onPreview when preview button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const previewButtons = screen.getAllByLabelText(/preview bill/i)
    await user.click(previewButtons[0])

    expect(mockOnPreview).toHaveBeenCalledWith(1)
  })

  it('calls onDownload when download button is clicked', async () => {
    const user = userEvent.setup()
    mockOnDownload.mockResolvedValueOnce(undefined)
    
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const downloadButtons = screen.getAllByLabelText(/download bill/i)
    await user.click(downloadButtons[0])

    expect(mockOnDownload).toHaveBeenCalledWith(1)
  })

  it('shows delete confirmation modal when delete button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const deleteButtons = screen.getAllByLabelText(/delete bill/i)
    await user.click(deleteButtons[0])

    expect(screen.getByText('Delete Bill')).toBeInTheDocument()
    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
    expect(screen.getByText('Delete')).toBeInTheDocument()
  })

  it('calls onDelete when delete is confirmed', async () => {
    const user = userEvent.setup()
    mockOnDelete.mockResolvedValueOnce(undefined)
    
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const deleteButtons = screen.getAllByLabelText(/delete bill/i)
    await user.click(deleteButtons[0])

    const confirmButton = screen.getByRole('button', { name: 'Delete' })
    await user.click(confirmButton)

    expect(mockOnDelete).toHaveBeenCalledWith(1)
  })

  it('cancels delete when cancel button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const deleteButtons = screen.getAllByLabelText(/delete bill/i)
    await user.click(deleteButtons[0])

    const cancelButton = screen.getByRole('button', { name: 'Cancel' })
    await user.click(cancelButton)

    expect(screen.queryByText('Delete Bill')).not.toBeInTheDocument()
    expect(mockOnDelete).not.toHaveBeenCalled()
  })

  it('shows loading state for download button', async () => {
    const user = userEvent.setup()
    let resolveDownload: () => void
    const downloadPromise = new Promise<void>((resolve) => {
      resolveDownload = resolve
    })
    mockOnDownload.mockReturnValueOnce(downloadPromise)
    
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const downloadButtons = screen.getAllByLabelText(/download bill/i)
    await user.click(downloadButtons[0])

    // Should show loading spinner
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    expect(screen.getByLabelText(/downloading bill/i)).toBeInTheDocument()

    resolveDownload!()
    await waitFor(() => {
      expect(document.querySelector('.animate-spin')).not.toBeInTheDocument()
    })
  })

  it('shows loading state for delete button', async () => {
    const user = userEvent.setup()
    let resolveDelete: () => void
    const deletePromise = new Promise<void>((resolve) => {
      resolveDelete = resolve
    })
    mockOnDelete.mockReturnValueOnce(deletePromise)
    
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const deleteButtons = screen.getAllByLabelText(/delete bill/i)
    await user.click(deleteButtons[0])

    const confirmButton = screen.getByRole('button', { name: 'Delete' })
    await user.click(confirmButton)

    expect(screen.getByText('Deleting...')).toBeInTheDocument()
    expect(confirmButton).toBeDisabled()

    resolveDelete!()
    await waitFor(() => {
      expect(screen.queryByText('Deleting...')).not.toBeInTheDocument()
    })
  })

  it('has proper accessibility attributes', () => {
    render(
      <BillsTable
        bills={mockBills}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    // Check table accessibility
    expect(screen.getByRole('table')).toHaveAttribute('aria-label', 'Bills table')
    
    // Check column headers
    const headers = screen.getAllByRole('columnheader')
    expect(headers).toHaveLength(5)
    
    // Check rows
    const rows = screen.getAllByRole('row')
    expect(rows).toHaveLength(4) // 1 header + 3 data rows
  })

  it('truncates long bill titles with tooltip', () => {
    const longTitleBill = {
      ...mockBills[0],
      title: 'This is a very long bill title that should be truncated in the table display'
    }
    
    render(
      <BillsTable
        bills={[longTitleBill]}
        onPreview={mockOnPreview}
        onDownload={mockOnDownload}
        onDelete={mockOnDelete}
      />
    )

    const titleElement = screen.getByText(longTitleBill.title)
    expect(titleElement).toHaveAttribute('title', longTitleBill.title)
    expect(titleElement).toHaveClass('truncate')
  })
})