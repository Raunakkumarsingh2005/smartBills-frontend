import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ForgotPasswordPage } from '../../pages/auth/ForgotPasswordPage'
import { render } from '../utils'
import { authService } from '../../services/authService'

// Mock the auth service
vi.mock('../../services/authService', () => ({
  authService: {
    forgotPassword: vi.fn()
  }
}))

// Mock API responses
const mockApiResponse = (data: any) => ({
  success: true,
  data,
  message: 'Success'
})

const mockApiError = (message: string) => ({
  success: false,
  error: message
})

// Get the mocked service
const mockedAuthService = vi.mocked(authService)

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders forgot password form with email field', () => {
    render(<ForgotPasswordPage />)
    
    expect(screen.getByRole('heading', { name: /forgot your password/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument()
    expect(screen.getByText(/enter your email address and we'll send you a link/i)).toBeInTheDocument()
  })

  it('shows validation error for empty email field', async () => {
    const user = userEvent.setup()
    render(<ForgotPasswordPage />)
    
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for invalid email format', async () => {
    const user = userEvent.setup()
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const form = emailInput.closest('form')!
    
    await user.type(emailInput, 'invalid-email')
    
    // Trigger form submission directly to bypass HTML5 validation
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true })
    form.dispatchEvent(submitEvent)
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('submits form with valid email and shows success message', async () => {
    const user = userEvent.setup()
    mockedAuthService.forgotPassword.mockResolvedValueOnce(mockApiResponse(null))
    
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(mockedAuthService.forgotPassword).toHaveBeenCalledWith('test@example.com')
      expect(screen.getByText(/if an account with that email exists, we've sent you a password reset link/i)).toBeInTheDocument()
    })
  })

  it('shows success state after email is sent', async () => {
    const user = userEvent.setup()
    mockedAuthService.forgotPassword.mockResolvedValueOnce(mockApiResponse(null))
    
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/check your email for reset instructions/i)).toBeInTheDocument()
      expect(screen.getByText(/didn't receive the email/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
    })
    
    // Form should be hidden
    expect(screen.queryByLabelText(/email address/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /send reset link/i })).not.toBeInTheDocument()
  })

  it('allows user to try again after success', async () => {
    const user = userEvent.setup()
    mockedAuthService.forgotPassword.mockResolvedValueOnce(mockApiResponse(null))
    
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
    })
    
    const tryAgainButton = screen.getByRole('button', { name: /try again/i })
    await user.click(tryAgainButton)
    
    // Form should be visible again
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument()
    expect(screen.queryByText(/check your email for reset instructions/i)).not.toBeInTheDocument()
  })

  it('displays error message on API failure', async () => {
    const user = userEvent.setup()
    const errorMessage = 'Failed to send reset email'
    mockedAuthService.forgotPassword.mockResolvedValueOnce(mockApiError(errorMessage))
    
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument()
    })
  })

  it('shows loading state during form submission', async () => {
    const user = userEvent.setup()
    let resolveForgotPassword: () => void
    const forgotPasswordPromise = new Promise<any>((resolve) => {
      resolveForgotPassword = resolve
    })
    mockedAuthService.forgotPassword.mockReturnValueOnce(forgotPasswordPromise)
    
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    expect(screen.getByText(/sending reset link.../i)).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
    expect(emailInput).toBeDisabled()
    
    resolveForgotPassword!(mockApiResponse(null))
    await waitFor(() => {
      expect(screen.queryByText(/sending reset link.../i)).not.toBeInTheDocument()
    })
  })

  it('handles network error during submission', async () => {
    const user = userEvent.setup()
    mockedAuthService.forgotPassword.mockRejectedValueOnce(new Error('Network error'))
    
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/network error/i)).toBeInTheDocument()
    })
  })

  it('contains navigation link back to login', () => {
    render(<ForgotPasswordPage />)
    
    const backLink = screen.getByRole('link', { name: /back to sign in/i })
    expect(backLink).toHaveAttribute('href', '/auth/login')
  })

  it('clears error message on new submission attempt', async () => {
    const user = userEvent.setup()
    mockedAuthService.forgotPassword.mockResolvedValueOnce(mockApiError('First error'))
    
    render(<ForgotPasswordPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    const submitButton = screen.getByRole('button', { name: /send reset link/i })
    
    // First failed attempt
    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('First error')).toBeInTheDocument()
    })
    
    // Clear and try again
    await user.clear(emailInput)
    await user.type(emailInput, 'newemail@example.com')
    
    mockedAuthService.forgotPassword.mockResolvedValueOnce(mockApiResponse(null))
    await user.click(submitButton)
    
    // Error should be cleared during new attempt
    expect(screen.queryByText('First error')).not.toBeInTheDocument()
  })
})