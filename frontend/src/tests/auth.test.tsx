import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../App'
import { authService } from '../services/authService'
import { renderWithProviders } from './testUtils'

vi.mock('../services/authService', () => ({
  authService: {
    register: vi.fn(),
    login: vi.fn(),
    getMe: vi.fn(),
  },
}))

describe('Authentication pages', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('validates login form fields before submitting', async () => {
    const user = userEvent.setup()
    renderWithProviders(<AppRoutes />, { route: '/login' })

    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText(/valid email address/i)).toBeInTheDocument()
    expect(screen.getByText(/password is required/i)).toBeInTheDocument()
    expect(authService.login).not.toHaveBeenCalled()
  })

  it('displays error message when login fails', async () => {
    const user = userEvent.setup()
    vi.mocked(authService.login).mockRejectedValueOnce({
      isAxiosError: true,
      response: { data: { detail: 'Invalid email or password.' } },
    })

    renderWithProviders(<AppRoutes />, { route: '/login' })
    await user.type(screen.getByLabelText(/email address/i), 'john@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'WrongPass123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i)
  })

  it('validates registration form and registers successfully', async () => {
    const user = userEvent.setup()
    vi.mocked(authService.register).mockResolvedValueOnce({
      id: 'u1',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'customer',
      created_at: new Date().toISOString(),
    })

    renderWithProviders(<AppRoutes />, { route: '/register' })

    await user.click(screen.getByRole('button', { name: /create account/i }))
    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/email address/i), 'john@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'SecurePass123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123',
      })
    })
  })
})
