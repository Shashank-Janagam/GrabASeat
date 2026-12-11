import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../App'
import { AdminDashboardPage } from '../pages/AdminDashboardPage'
import { MyBookingsPage } from '../pages/MyBookingsPage'
import { setStoredToken } from '../services/api'
import { authService } from '../services/authService'
import { bookingService } from '../services/bookingService'
import { eventService } from '../services/eventService'
import { renderWithProviders } from './testUtils'

vi.mock('../services/authService', () => ({
  authService: {
    register: vi.fn(),
    login: vi.fn(),
    getMe: vi.fn(),
  },
}))

vi.mock('../services/bookingService', () => ({
  bookingService: {
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}))

vi.mock('../services/eventService', () => ({
  eventService: {
    listUpcoming: vi.fn(),
    listAdmin: vi.fn(),
    create: vi.fn(),
  },
}))

const futureDate = new Date(Date.now() + 86_400_000 * 5).toISOString()

describe('My Bookings and Admin authorization', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders bookings and requires confirmation before cancelling', async () => {
    const user = userEvent.setup()
    vi.mocked(bookingService.getMyBookings).mockResolvedValue([
      {
        id: 'bk-12345678',
        user_id: 'u1',
        event_id: 'ev-1',
        event_name: 'Jazz Night',
        event_code: 'JAZ-1',
        venue: 'Velvet Lounge',
        event_starts_at: futureDate,
        tickets: 2,
        unit_price_at_booking: '40.00',
        total_price: '80.00',
        status: 'confirmed',
        booked_at: new Date().toISOString(),
        cancelled_at: null,
        can_cancel: true,
      },
    ])
    vi.mocked(bookingService.cancelBooking).mockResolvedValueOnce({
      id: 'bk-12345678',
      user_id: 'u1',
      event_id: 'ev-1',
      event_name: 'Jazz Night',
      event_code: 'JAZ-1',
      venue: 'Velvet Lounge',
      event_starts_at: futureDate,
      tickets: 2,
      unit_price_at_booking: '40.00',
      total_price: '80.00',
      status: 'cancelled',
      booked_at: new Date().toISOString(),
      cancelled_at: new Date().toISOString(),
      can_cancel: false,
    })

    renderWithProviders(<MyBookingsPage />)
    expect(await screen.findByText('Jazz Night')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /cancel booking/i }))
    expect(screen.getByText(/are you sure you want to cancel/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /confirm cancel/i }))
    await waitFor(() => {
      expect(bookingService.cancelBooking).toHaveBeenCalledWith('bk-12345678')
    })
  })

  it('redirects customer away from admin route', async () => {
    setStoredToken('fake-token')
    vi.mocked(authService.getMe).mockResolvedValueOnce({
      id: 'u1',
      name: 'Customer',
      email: 'cust@example.com',
      role: 'customer',
      created_at: new Date().toISOString(),
    })
    vi.mocked(eventService.listUpcoming).mockResolvedValueOnce([])

    renderWithProviders(<AppRoutes />, { route: '/admin' })
    expect(await screen.findByText(/discover live events/i)).toBeInTheDocument()
  })

  it('validates admin create event form fields', async () => {
    const user = userEvent.setup()
    vi.mocked(eventService.listAdmin).mockResolvedValueOnce([])

    renderWithProviders(<AdminDashboardPage />)
    await screen.findByText(/event management/i)

    await user.click(screen.getByRole('button', { name: /create event/i }))
    const submitBtns = screen.getAllByRole('button', { name: /create event/i })
    await user.click(submitBtns[submitBtns.length - 1])

    expect(await screen.findByText(/event code is required/i)).toBeInTheDocument()
    expect(screen.getByText(/event name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/venue is required/i)).toBeInTheDocument()
  })
})
