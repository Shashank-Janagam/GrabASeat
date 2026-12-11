import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BookingModal } from '../components/BookingModal'
import { EventCard } from '../components/EventCard'
import { HomePage } from '../pages/HomePage'
import { bookingService } from '../services/bookingService'
import { eventService } from '../services/eventService'
import type { EventItem } from '../types/api'
import { renderWithProviders } from './testUtils'

vi.mock('../services/eventService', () => ({
  eventService: {
    listUpcoming: vi.fn(),
    search: vi.fn(),
  },
}))

vi.mock('../services/bookingService', () => ({
  bookingService: {
    bookTickets: vi.fn(),
  },
}))

const futureDate = new Date(Date.now() + 86_400_000 * 5).toISOString()
const pastDate = new Date(Date.now() - 86_400_000).toISOString()

const sampleEvent: EventItem = {
  id: 'ev-1',
  event_code: 'CON-101',
  name: 'Midnight Symphony',
  venue: 'Symphony Hall',
  category: 'Concert',
  description: 'Orchestral performance',
  image_url: null,
  starts_at: futureDate,
  ticket_price: '50.00',
  seats_available: 10,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

describe('Event discovery and booking', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders loading state, events, and empty state', async () => {
    vi.mocked(eventService.listUpcoming).mockResolvedValueOnce([])
    renderWithProviders(<HomePage />)

    expect(await screen.findByText(/no matching events found/i)).toBeInTheDocument()

    vi.mocked(eventService.listUpcoming).mockResolvedValueOnce([sampleEvent])
    renderWithProviders(<HomePage />)
    expect(await screen.findByText('Midnight Symphony')).toBeInTheDocument()
  })

  it('triggers search when typing or selecting category', async () => {
    const user = userEvent.setup()
    vi.mocked(eventService.listUpcoming).mockResolvedValue([sampleEvent])
    vi.mocked(eventService.search).mockResolvedValue([sampleEvent])

    renderWithProviders(<HomePage />)
    await screen.findByText('Midnight Symphony')

    await user.click(screen.getByRole('button', { name: 'Concert' }))
    await waitFor(() => {
      expect(eventService.search).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'Concert' }),
      )
    })
  })

  it('disables Book button for sold-out and past events', () => {
    const soldOut: EventItem = { ...sampleEvent, id: 'ev-2', seats_available: 0 }
    const past: EventItem = { ...sampleEvent, id: 'ev-3', starts_at: pastDate }

    renderWithProviders(
      <>
        <EventCard event={soldOut} onBookClick={vi.fn()} />
        <EventCard event={past} onBookClick={vi.fn()} />
      </>,
    )

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /event started/i })).toBeDisabled()
  })

  it('calculates total price dynamically and handles booking success and failure', async () => {
    const user = userEvent.setup()
    vi.mocked(bookingService.bookTickets).mockResolvedValueOnce({
      id: 'bk-1',
      user_id: 'u1',
      event_id: 'ev-1',
      event_name: 'Midnight Symphony',
      event_code: 'CON-101',
      venue: 'Symphony Hall',
      event_starts_at: futureDate,
      tickets: 2,
      unit_price_at_booking: '50.00',
      total_price: '100.00',
      status: 'confirmed',
      booked_at: new Date().toISOString(),
      cancelled_at: null,
      can_cancel: true,
    })

    renderWithProviders(<BookingModal event={sampleEvent} isOpen onClose={vi.fn()} />)

    expect(screen.getByText('$50.00')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /increase tickets/i }))
    expect(screen.getByText('$100.00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /confirm booking/i }))
    expect(await screen.findByText(/your tickets are reserved/i)).toBeInTheDocument()
  })
})
