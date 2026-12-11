import { apiClient } from './api'
import type { BookingItem } from '../types/api'

export const bookingService = {
  async bookTickets(eventId: string, tickets: number): Promise<BookingItem> {
    const { data } = await apiClient.post<BookingItem>(`/events/${eventId}/book`, { tickets })
    return data
  },

  async getMyBookings(): Promise<BookingItem[]> {
    const { data } = await apiClient.get<BookingItem[]>('/bookings/me')
    return data
  },

  async cancelBooking(bookingId: string): Promise<BookingItem> {
    const { data } = await apiClient.post<BookingItem>(`/bookings/${bookingId}/cancel`)
    return data
  },
}
