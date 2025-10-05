import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BillRow } from '../../components/dashboard/BillRow'
import { render } from '../utils'

// Mock data
const mockBill = {
  id: 1,
  title: 'Electric Bill - January 2024',
  category: 'Utilities',
  duedate: '2024-02-15',
  uploadDate: '2024-01-20T10:30:00Z',
  fileSize: 245760,
  fileType: 'application/pdf',
}

const mockBillNoDueDate = {
  id: 2,
  title: 'Doctor Visit Receipt',
  category: 'Medical',
  uploadDate: '2024-01-18T09:15:00Z',
  fileSize: 156672,
  fileType: 'image/jpeg',
}

// Mock handlers
const mockOnPreview = vi.fn()
const mockOnDownload = vi.fn()
const mockOnDelete = vi.fn()

describe('BillRow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders bill data correctly', () => {
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    expect(screen.getByText('#1')).toBeInTheDocument()
    expect(screen.getByText('Electric Bill - January 2024')).toBeInTheDocument()
    expect(screen.getByText('Feb 15, 2024')).toBeInTheDocument()
    expect(screen.getByText('Jan 20, 2024')).toBeInTheDocument()
  })

  it('displays "No due date" when duedate is not provided', () => {
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBillNoDueDate}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    expect(screen.getByText('No due date')).toBeInTheDocument()
  })

  it('calls onPreview when preview button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const previewButton = screen.getByLabelText(/preview bill/i)
    await user.click(previewButton)

    expect(mockOnPreview).toHaveBeenCalledWith(1)
  })

  it('calls onDownload when download button is clicked', async () => {
    const user = userEvent.setup()
    mockOnDownload.mockResolvedValueOnce(undefined)
    
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const downloadButton = screen.getByLabelText(/download bill/i)
    await user.click(downloadButton)

    expect(mockOnDownload).toHaveBeenCalledWith(1)
  })

  it('shows delete confirmation modal when delete button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const deleteButton = screen.getByLabelText(/delete bill/i)
    await user.click(deleteButton)

    expect(screen.getByText('Delete Bill')).toBeInTheDocument()
    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
    expect(screen.getByText('Delete')).toBeInTheDocument()
  })

  it('calls onDelete when delete is confirmed', async () => {
    const user = userEvent.setup()
    mockOnDelete.mockResolvedValueOnce(undefined)
    
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const deleteButton = screen.getByLabelText(/delete bill/i)
    await user.click(deleteButton)

    const confirmButton = screen.getByRole('button', { name: 'Delete' })
    await user.click(confirmButton)

    expect(mockOnDelete).toHaveBeenCalledWith(1)
  })

  it('cancels delete when cancel button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const deleteButton = screen.getByLabelText(/delete bill/i)
    await user.click(deleteButton)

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
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const downloadButton = screen.getByLabelText(/download bill/i)
    await user.click(downloadButton)

    // Should show loading spinner
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    expect(screen.getByLabelText(/downloading bill/i)).toBeInTheDocument()
    expect(downloadButton).toBeDisabled()

    resolveDownload!()
    await waitFor(() => {
      expect(document.querySelector('.animate-spin')).not.toBeInTheDocument()
      expect(downloadButton).not.toBeDisabled()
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
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const deleteButton = screen.getByLabelText(/delete bill/i)
    await user.click(deleteButton)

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
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
            rowIndex={0}
          />
        </tbody>
      </table>
    )

    // Check row accessibility
    const row = screen.getByRole('row')
    expect(row).toHaveAttribute('aria-rowindex', '2') // +2 because header is row 1

    // Check action buttons have proper labels
    expect(screen.getByLabelText(/preview bill electric bill/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/download bill electric bill/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/delete bill electric bill/i)).toBeInTheDocument()

    // Check action group
    expect(screen.getByRole('group', { name: 'Bill actions' })).toBeInTheDocument()
  })

  it('handles invalid date gracefully', () => {
    const billWithInvalidDate = {
      ...mockBill,
      uploadDate: 'invalid-date',
      duedate: 'also-invalid'
    }
    
    render(
      <table>
        <tbody>
          <BillRow
            bill={billWithInvalidDate}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const invalidDates = screen.getAllByText('Invalid Date')
    expect(invalidDates).toHaveLength(2) // Due date and upload date
  })

  it('truncates long bill title with tooltip', () => {
    const longTitleBill = {
      ...mockBill,
      title: 'This is a very long bill title that should be truncated in the table display'
    }
    
    render(
      <table>
        <tbody>
          <BillRow
            bill={longTitleBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const titleElement = screen.getByText(longTitleBill.title)
    expect(titleElement).toHaveAttribute('title', longTitleBill.title)
    expect(titleElement).toHaveClass('truncate')
  })

  it('shows hover effects on row', () => {
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const row = screen.getByRole('row')
    expect(row).toHaveClass('hover:bg-gray-50', 'transition-colors', 'duration-150')
  })

  it('includes bill title in delete confirmation modal', async () => {
    const user = userEvent.setup()
    render(
      <table>
        <tbody>
          <BillRow
            bill={mockBill}
            onPreview={mockOnPreview}
            onDownload={mockOnDownload}
            onDelete={mockOnDelete}
          />
        </tbody>
      </table>
    )

    const deleteButton = screen.getByLabelText(/delete bill/i)
    await user.click(deleteButton)

    expect(screen.getByText(`Are you sure you want to delete "${mockBill.title}"? This action cannot be undone.`)).toBeInTheDocument()
  })
})