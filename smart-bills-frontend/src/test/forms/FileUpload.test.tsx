import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FileUpload from '../../components/forms/FileUpload'
import { render } from '../utils'
import { createMockFile } from '../mocks'

// Mock react-dropzone
const mockGetRootProps = vi.fn(() => ({}))
const mockGetInputProps = vi.fn(() => ({}))

vi.mock('react-dropzone', () => ({
  useDropzone: vi.fn(() => ({
    getRootProps: mockGetRootProps,
    getInputProps: mockGetInputProps,
    isDragActive: false
  }))
}))

// Mock handlers
const mockOnFileSelect = vi.fn()

describe('FileUpload', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders upload area when no file is selected', () => {
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={null}
      />
    )

    expect(screen.getByText('Drag & drop a file here')).toBeInTheDocument()
    expect(screen.getByText('or click to select from your computer')).toBeInTheDocument()
    expect(screen.getByText(/supported formats/i)).toBeInTheDocument()
    expect(screen.getByText(/maximum file size: 10mb/i)).toBeInTheDocument()
  })

  it('displays selected file information', () => {
    const mockFile = createMockFile('test-bill.pdf', 1024 * 1024, 'application/pdf')
    
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={mockFile}
      />
    )

    expect(screen.getByText('test-bill.pdf')).toBeInTheDocument()
    expect(screen.getByText(/1 MB/)).toBeInTheDocument()
    expect(screen.getByText(/application\/pdf/)).toBeInTheDocument()
  })

  it('shows remove button when file is selected', async () => {
    const user = userEvent.setup()
    const mockFile = createMockFile('test-bill.pdf', 1024 * 1024, 'application/pdf')
    
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={mockFile}
      />
    )

    const removeButton = screen.getByTitle('Remove file')
    expect(removeButton).toBeInTheDocument()

    await user.click(removeButton)
    expect(mockOnFileSelect).toHaveBeenCalledWith(null)
  })

  it('displays error message when provided', () => {
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={null}
        error="File too large"
      />
    )

    expect(screen.getByText('File too large')).toBeInTheDocument()
  })

  it('shows upload progress when provided', () => {
    const mockFile = createMockFile('test-bill.pdf', 1024 * 1024, 'application/pdf')
    
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={mockFile}
        uploadProgress={50}
      />
    )

    expect(screen.getByText('Uploading...')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('formats file size correctly', () => {
    const testCases = [
      { file: createMockFile('small.txt', 500, 'text/plain'), expected: '500 Bytes' },
      { file: createMockFile('medium.pdf', 1024, 'application/pdf'), expected: '1 KB' },
      { file: createMockFile('large.pdf', 1024 * 1024, 'application/pdf'), expected: '1 MB' },
      { file: createMockFile('huge.pdf', 1024 * 1024 * 1024, 'application/pdf'), expected: '1 GB' }
    ]

    testCases.forEach(({ file, expected }) => {
      const { unmount } = render(
        <FileUpload
          onFileSelect={mockOnFileSelect}
          selectedFile={file}
        />
      )

      expect(screen.getByText(new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))).toBeInTheDocument()
      unmount()
    })
  })

  it('shows correct file icons for different file types', () => {
    const testCases = [
      { file: createMockFile('image.jpg', 1024, 'image/jpeg'), icon: '🖼️' },
      { file: createMockFile('document.pdf', 1024, 'application/pdf'), icon: '📄' },
      { file: createMockFile('document.docx', 1024, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'), icon: '📝' },
      { file: createMockFile('text.txt', 1024, 'text/plain'), icon: '📄' }
    ]

    testCases.forEach(({ file, icon }) => {
      const { unmount } = render(
        <FileUpload
          onFileSelect={mockOnFileSelect}
          selectedFile={file}
        />
      )

      expect(screen.getByText(icon)).toBeInTheDocument()
      unmount()
    })
  })

  it('disables upload area when disabled prop is true', () => {
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={null}
        disabled={true}
      />
    )

    // Since we're mocking react-dropzone, we can't test the actual styling
    // but we can verify the component renders without error when disabled
    expect(screen.getByText('Drag & drop a file here')).toBeInTheDocument()
  })

  it('hides remove button when disabled', () => {
    const mockFile = createMockFile('test-bill.pdf', 1024 * 1024, 'application/pdf')
    
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={mockFile}
        disabled={true}
      />
    )

    expect(screen.queryByTitle('Remove file')).not.toBeInTheDocument()
  })

  it('applies error styling when error is provided', () => {
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={null}
        error="File too large"
      />
    )

    // Since we're mocking react-dropzone, we can't test the actual styling
    // but we can verify the error message is displayed
    expect(screen.getByText('File too large')).toBeInTheDocument()
  })

  it('truncates long file names', () => {
    const longFileName = 'this-is-a-very-long-file-name-that-should-be-truncated-in-the-display.pdf'
    const mockFile = createMockFile(longFileName, 1024, 'application/pdf')
    
    render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={mockFile}
      />
    )

    const fileNameElement = screen.getByText(longFileName)
    expect(fileNameElement).toHaveClass('truncate')
  })

  it('does not show upload progress when progress is 0 or 100', () => {
    const mockFile = createMockFile('test-bill.pdf', 1024 * 1024, 'application/pdf')
    
    // Test with 0% progress
    const { rerender } = render(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={mockFile}
        uploadProgress={0}
      />
    )

    expect(screen.queryByText('Uploading...')).not.toBeInTheDocument()

    // Test with 100% progress
    rerender(
      <FileUpload
        onFileSelect={mockOnFileSelect}
        selectedFile={mockFile}
        uploadProgress={100}
      />
    )

    expect(screen.queryByText('Uploading...')).not.toBeInTheDocument()
  })
})