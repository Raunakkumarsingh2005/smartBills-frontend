import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dashboard } from '../../pages/dashboard/Dashboard'
import { render } from '../utils'
import { billService } from '../../services/billService'

// Mock the services
vi.mock('../../services/billService', () => ({
  billService: {
    getAllBills: vi.fn(),
    searchBills: vi.fn(),
    deleteBill: vi.fn(),
    downloadBill: vi.fn(),
    triggerFileDownload: vi.fn()
  }
}))

// Mock the useAuth hook
const mockFetchCategories = vi.fn()
const mockCreateCategory = vi.fn()

vi.mock('../../context/useAuth', () => ({
  useAuth: () => ({
    state: {
      user: { id: 1, username: 'testuser', email: 'test@example.com' },
      bills: [],
      categories: [
        { id: 1, name: 'Utilities' },
        { id: 2, name: 'Insurance' }
      ],
      isLoading: false,
      error: null
    },
    fetchCategories: mockFetchCategories,
    createCategory: mockCreateCategory
  })
}))

// Mock react-router-dom
const mockSetSearchParams = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useSearchParams: () => [new URLSearchParams(), mockSetSearchParams]
  }
})

// Mock components to avoid complex dependencies
vi.mock('../../components/dashboard/BillsTable', () => ({
  BillsTable: ({ bills, onPreview, onDownload, onDelete }: any) => (
    <div data-testid="bills-table">
      <div>Bills count: {bills.length}</div>
      {bills.map((bill: any) => (
        <div key={bill.id} data-testid={`bill-${bill.id}`}>
          <span>{bill.title}</span>
          <button onClick={() => onPreview(bill.id)}>Preview</button>
          <button onClick={() => onDownload(bill.id)}>Download</button>
          <button onClick={() => onDelete(bill.id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}))

vi.mock('../../components/dashboard/BillPreviewModal', () => ({
  BillPreviewModal: ({ isOpen, billTitle, onClose }: any) => 
    isOpen ? (
      <div data-testid="preview-modal">
        <div>Preview: {billTitle}</div>
        <button onClick={onClose}>Close</button>
      </div>
    ) : null
}))

vi.mock('../../components/forms', () => ({
  BillUploadForm: ({ onSuccess, onCancel }: any) => (
    <div data-testid="upload-form">
      <button onClick={onSuccess}>Upload Success</button>
      <button onClick={onCancel}>Cancel Upload</button>
    </div>
  ),
  CategoryModal: ({ isOpen, onClose, onSubmit }: any) => 
    isOpen ? (
      <div data-testid="category-modal">
        <button onClick={() => onSubmit({ name: 'New Category' })}>Create Category</button>
        <button onClick={onClose}>Close</button>
      </div>
    ) : null
}))

vi.mock('../../components/layout', () => ({
  AppLayout: ({ children, onSearch }: any) => (
    <div data-testid="app-layout">
      <input 
        data-testid="search-input" 
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search bills..."
      />
      {children}
    </div>
  )
}))

vi.mock('../../components/common', () => ({
  DemoIndicator: () => <div data-testid="demo-indicator">Demo Mode</div>,
  DashboardSkeleton: () => <div data-testid="dashboard-skeleton">Loading...</div>,
  useToast: () => ({
    success: vi.fn(),
    error: vi.fn()
  })
}))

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
  }
]

const mockedBillService = vi.mocked(billService)

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedBillService.getAllBills.mockResolvedValue({
      success: true,
      data: mockBills,
      message: 'Success'
    })
  })

  it('renders dashboard with user welcome message', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Welcome back, testuser!')).toBeInTheDocument()
    })
    
    expect(screen.getByText('Manage your bills and stay organized with Smart Bills.')).toBeInTheDocument()
  })

  it('fetches and displays bills on mount', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      expect(mockedBillService.getAllBills).toHaveBeenCalled()
      expect(screen.getByText('Bills count: 2')).toBeInTheDocument()
    })

    expect(screen.getByText('Electric Bill - January 2024')).toBeInTheDocument()
    expect(screen.getByText('Health Insurance Premium')).toBeInTheDocument()
  })

  it('shows loading skeleton initially', () => {
    render(<Dashboard />)
    
    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument()
  })

  it('displays demo indicator', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('demo-indicator')).toBeInTheDocument()
    })
  })

  it('opens upload modal when upload button is clicked', async () => {
    const user = userEvent.setup()
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Upload Bill')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Upload Bill'))
    expect(screen.getByTestId('upload-form')).toBeInTheDocument()
  })

  it('closes upload modal when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Upload Bill')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Upload Bill'))
    await user.click(screen.getByText('Cancel Upload'))
    
    expect(screen.queryByTestId('upload-form')).not.toBeInTheDocument()
  })

  it('refreshes bills after successful upload', async () => {
    const user = userEvent.setup()
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Upload Bill')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Upload Bill'))
    await user.click(screen.getByText('Upload Success'))
    
    // Should call getAllBills again
    await waitFor(() => {
      expect(mockedBillService.getAllBills).toHaveBeenCalledTimes(2)
    })
  })

  it('opens category modal when create category button is clicked', async () => {
    const user = userEvent.setup()
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Create Category')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Create Category'))
    expect(screen.getByTestId('category-modal')).toBeInTheDocument()
  })

  it('creates category when category form is submitted', async () => {
    const user = userEvent.setup()
    mockCreateCategory.mockResolvedValueOnce(undefined)
    
    render(<Dashboard />)

    // Initially should only have one "Create Category" button
    await waitFor(() => {
      expect(screen.getByText('Create Category')).toBeInTheDocument()
    })

    // Click the main "Create Category" button to open modal
    await user.click(screen.getByText('Create Category'))
    
    // Now should have 2 "Create Category" buttons (main + modal)
    await waitFor(() => {
      expect(screen.getAllByText('Create Category')).toHaveLength(2)
    })

    // Click the "Create Category" button in the modal (second one)
    await user.click(screen.getAllByText('Create Category')[1])
    
    expect(mockCreateCategory).toHaveBeenCalledWith({ name: 'New Category' })
  })

  it('opens preview modal when preview button is clicked', async () => {
    const user = userEvent.setup()
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('bills-table')).toBeInTheDocument()
    })

    const previewButton = screen.getAllByText('Preview')[0]
    await user.click(previewButton)
    
    expect(screen.getByTestId('preview-modal')).toBeInTheDocument()
    expect(screen.getByText('Preview: Electric Bill - January 2024')).toBeInTheDocument()
  })

  it('closes preview modal when close button is clicked', async () => {
    const user = userEvent.setup()
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('bills-table')).toBeInTheDocument()
    })

    const previewButton = screen.getAllByText('Preview')[0]
    await user.click(previewButton)
    
    await user.click(screen.getByText('Close'))
    expect(screen.queryByTestId('preview-modal')).not.toBeInTheDocument()
  })

  it('handles bill download', async () => {
    const user = userEvent.setup()
    mockedBillService.downloadBill.mockResolvedValueOnce({
      success: true,
      data: new Blob(['test'], { type: 'application/pdf' }),
      message: 'Success'
    })
    
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('bills-table')).toBeInTheDocument()
    })

    const downloadButton = screen.getAllByText('Download')[0]
    await user.click(downloadButton)
    
    expect(mockedBillService.downloadBill).toHaveBeenCalledWith(1)
    expect(mockedBillService.triggerFileDownload).toHaveBeenCalled()
  })

  it('handles bill deletion', async () => {
    const user = userEvent.setup()
    mockedBillService.deleteBill.mockResolvedValueOnce({
      success: true,
      message: 'Deleted successfully'
    })
    
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('bills-table')).toBeInTheDocument()
    })

    const deleteButton = screen.getAllByText('Delete')[0]
    await user.click(deleteButton)
    
    expect(mockedBillService.deleteBill).toHaveBeenCalledWith(1)
  })

  it('performs search when search input changes', async () => {
    const user = userEvent.setup()
    mockedBillService.searchBills.mockResolvedValueOnce({
      success: true,
      data: [mockBills[0]],
      message: 'Success'
    })
    
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('search-input')).toBeInTheDocument()
    })

    const searchInput = screen.getByTestId('search-input')
    await user.type(searchInput, 'electric')
    
    await waitFor(() => {
      expect(mockedBillService.searchBills).toHaveBeenCalledWith('electric')
    })
  })

  it('updates URL params when searching', async () => {
    const user = userEvent.setup()
    mockedBillService.searchBills.mockResolvedValueOnce({
      success: true,
      data: [mockBills[0]],
      message: 'Success'
    })
    
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByTestId('search-input')).toBeInTheDocument()
    })

    const searchInput = screen.getByTestId('search-input')
    await user.type(searchInput, 'electric')
    
    await waitFor(() => {
      expect(mockSetSearchParams).toHaveBeenCalledWith({ search: 'electric' })
    })
  })

  it('displays error message when bill fetching fails', async () => {
    mockedBillService.getAllBills.mockResolvedValueOnce({
      success: false,
      error: 'Failed to fetch bills'
    })
    
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Failed to fetch bills')).toBeInTheDocument()
    })
  })

  it('dismisses error message when dismiss button is clicked', async () => {
    const user = userEvent.setup()
    mockedBillService.getAllBills.mockResolvedValueOnce({
      success: false,
      error: 'Failed to fetch bills'
    })
    
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Failed to fetch bills')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Dismiss'))
    expect(screen.queryByText('Failed to fetch bills')).not.toBeInTheDocument()
  })

  it('fetches categories on mount', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      expect(mockFetchCategories).toHaveBeenCalled()
    })
  })
})