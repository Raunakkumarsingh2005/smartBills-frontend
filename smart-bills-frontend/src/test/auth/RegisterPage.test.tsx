import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterPage } from '../../pages/auth/RegisterPage'
import { render } from '../utils'
import { authService } from '../../services/authService'

// Mock the auth service
vi.mock('../../services/authService', () => ({
  authService: {
    register: vi.fn()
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

// Mock react-router-dom
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate
  }
})

// Get the mocked service
const mockedAuthService = vi.mocked(authService)

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders registration form with all required fields', () => {
    render(<RegisterPage />)
    
    expect(screen.getByRole('heading', { name: /create your account/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup()
    render(<RegisterPage />)
    
    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/username must be at least 3 characters/i)).toBeInTheDocument()
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()
      expect(screen.getByText(/please confirm your password/i)).toBeInTheDocument()
    })
  })

  it('validates username format', async () => {
    const user = userEvent.setup()
    render(<RegisterPage />)
    
    const usernameInput = screen.getByLabelText(/username/i)
    
    // Test invalid characters
    await user.type(usernameInput, 'user@name')
    await user.tab()
    
    await waitFor(() => {
      expect(screen.getByText(/username can only contain letters, numbers, and underscores/i)).toBeInTheDocument()
    })
    
    // Test too short
    await user.clear(usernameInput)
    await user.type(usernameInput, 'ab')
    await user.tab()
    
    await waitFor(() => {
      expect(screen.getByText(/username must be at least 3 characters/i)).toBeInTheDocument()
    })
    
    // Test too long
    await user.clear(usernameInput)
    await user.type(usernameInput, 'a'.repeat(21))
    await user.tab()
    
    await waitFor(() => {
      expect(screen.getByText(/username must be less than 20 characters/i)).toBeInTheDocument()
    })
  })

  it('validates email format', async () => {
    const user = userEvent.setup()
    render(<RegisterPage />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    
    await user.type(emailInput, 'invalid-email')
    await user.tab()
    
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
    })
  })

  it('shows password strength indicator', async () => {
    const user = userEvent.setup()
    render(<RegisterPage />)
    
    const passwordInput = screen.getByLabelText(/^password$/i)
    
    // Weak password
    await user.type(passwordInput, 'weak')
    expect(screen.getByText(/weak/i)).toBeInTheDocument()
    
    // Good password (Password1 has 4 criteria: length, uppercase, lowercase, number)
    await user.clear(passwordInput)
    await user.type(passwordInput, 'Password1')
    expect(screen.getByText(/good/i)).toBeInTheDocument()
    
    // Strong password
    await user.clear(passwordInput)
    await user.type(passwordInput, 'StrongPass123!')
    expect(screen.getByText(/strong/i)).toBeInTheDocument()
  })

  it('shows password requirements checklist', async () => {
    const user = userEvent.setup()
    render(<RegisterPage />)
    
    const passwordInput = screen.getByLabelText(/^password$/i)
    await user.type(passwordInput, 'StrongPass123!')
    
    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument()
    expect(screen.getByText(/one uppercase letter/i)).toBeInTheDocument()
    expect(screen.getByText(/one lowercase letter/i)).toBeInTheDocument()
    expect(screen.getByText(/one number/i)).toBeInTheDocument()
    expect(screen.getByText(/one special character/i)).toBeInTheDocument()
  })

  it('validates password confirmation match', async () => {
    const user = userEvent.setup()
    render(<RegisterPage />)
    
    const passwordInput = screen.getByLabelText(/^password$/i)
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i)
    
    await user.type(passwordInput, 'StrongPass123!')
    await user.type(confirmPasswordInput, 'DifferentPass123!')
    await user.tab()
    
    await waitFor(() => {
      expect(screen.getByText(/passwords don't match/i)).toBeInTheDocument()
    })
  })

  it('toggles password visibility for both password fields', async () => {
    const user = userEvent.setup()
    render(<RegisterPage />)
    
    const passwordInput = screen.getByLabelText(/^password$/i)
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i)
    const toggleButtons = screen.getAllByRole('button', { name: '' }) // Eye icon buttons
    
    expect(passwordInput).toHaveAttribute('type', 'password')
    expect(confirmPasswordInput).toHaveAttribute('type', 'password')
    
    // Toggle first password field
    await user.click(toggleButtons[0])
    expect(passwordInput).toHaveAttribute('type', 'text')
    
    // Toggle second password field
    await user.click(toggleButtons[1])
    expect(confirmPasswordInput).toHaveAttribute('type', 'text')
  })

  it('submits form with valid data and shows success message', async () => {
    const user = userEvent.setup()
    mockedAuthService.register.mockResolvedValueOnce(mockApiResponse({ id: 1, username: 'testuser', email: 'test@example.com' }))
    
    render(<RegisterPage />)
    
    const usernameInput = screen.getByLabelText(/username/i)
    const emailInput = screen.getByLabelText(/email address/i)
    const passwordInput = screen.getByLabelText(/^password$/i)
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i)
    const submitButton = screen.getByRole('button', { name: /create account/i })
    
    await user.type(usernameInput, 'testuser')
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'StrongPass123!')
    await user.type(confirmPasswordInput, 'StrongPass123!')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(mockedAuthService.register).toHaveBeenCalledWith({
        username: 'testuser',
        email: 'test@example.com',
        password: 'StrongPass123!'
      })
      expect(screen.getByText(/registration successful! redirecting to login.../i)).toBeInTheDocument()
    })
    
    // Should navigate to login after delay
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/auth/login')
    }, { timeout: 3000 })
  })

  it('displays error message on registration failure', async () => {
    const user = userEvent.setup()
    const errorMessage = 'Username already exists'
    mockedAuthService.register.mockResolvedValueOnce(mockApiError(errorMessage))
    
    render(<RegisterPage />)
    
    const usernameInput = screen.getByLabelText(/username/i)
    const emailInput = screen.getByLabelText(/email address/i)
    const passwordInput = screen.getByLabelText(/^password$/i)
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i)
    const submitButton = screen.getByRole('button', { name: /create account/i })
    
    await user.type(usernameInput, 'existinguser')
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'StrongPass123!')
    await user.type(confirmPasswordInput, 'StrongPass123!')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument()
    })
  })

  it('shows loading state during form submission', async () => {
    const user = userEvent.setup()
    let resolveRegister: () => void
    const registerPromise = new Promise<any>((resolve) => {
      resolveRegister = resolve
    })
    mockedAuthService.register.mockReturnValueOnce(registerPromise)
    
    render(<RegisterPage />)
    
    const usernameInput = screen.getByLabelText(/username/i)
    const emailInput = screen.getByLabelText(/email address/i)
    const passwordInput = screen.getByLabelText(/^password$/i)
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i)
    const submitButton = screen.getByRole('button', { name: /create account/i })
    
    await user.type(usernameInput, 'testuser')
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'StrongPass123!')
    await user.type(confirmPasswordInput, 'StrongPass123!')
    await user.click(submitButton)
    
    expect(screen.getByText(/creating account.../i)).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
    
    resolveRegister!(mockApiResponse({ id: 1, username: 'testuser', email: 'test@example.com' }))
    await waitFor(() => {
      expect(screen.queryByText(/creating account.../i)).not.toBeInTheDocument()
    })
  })

  it('contains navigation link to login page', () => {
    render(<RegisterPage />)
    
    expect(screen.getByRole('link', { name: /sign in here/i })).toHaveAttribute('href', '/auth/login')
  })

  it('handles API error during registration', async () => {
    const user = userEvent.setup()
    mockedAuthService.register.mockRejectedValueOnce(new Error('Network error'))
    
    render(<RegisterPage />)
    
    const usernameInput = screen.getByLabelText(/username/i)
    const emailInput = screen.getByLabelText(/email address/i)
    const passwordInput = screen.getByLabelText(/^password$/i)
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i)
    const submitButton = screen.getByRole('button', { name: /create account/i })
    
    await user.type(usernameInput, 'testuser')
    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'StrongPass123!')
    await user.type(confirmPasswordInput, 'StrongPass123!')
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/network error/i)).toBeInTheDocument()
    })
  })
})