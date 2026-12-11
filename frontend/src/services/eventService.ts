import { apiClient } from './api'
import type { EventFormPayload, EventItem, EventSearchFilters } from '../types/api'

export const eventService = {
  async listUpcoming(): Promise<EventItem[]> {
    const { data } = await apiClient.get<EventItem[]>('/events')
    return data
  },

  async listAdmin(): Promise<EventItem[]> {
    const { data } = await apiClient.get<EventItem[]>('/events/admin')
    return data
  },

  async search(filters: EventSearchFilters): Promise<EventItem[]> {
    const params: Record<string, string> = {}
    if (filters.name?.trim()) params.name = filters.name.trim()
    if (filters.venue?.trim()) params.venue = filters.venue.trim()
    if (filters.category?.trim()) params.category = filters.category.trim()
    if (filters.start_date) params.start_date = filters.start_date
    if (filters.end_date) params.end_date = filters.end_date
    if (filters.min_price) params.min_price = filters.min_price
    if (filters.max_price) params.max_price = filters.max_price

    const { data } = await apiClient.get<EventItem[]>('/events/search', { params })
    return data
  },

  async getById(eventId: string): Promise<EventItem> {
    const { data } = await apiClient.get<EventItem>(`/events/${eventId}`)
    return data
  },

  async create(payload: EventFormPayload): Promise<EventItem> {
    const { data } = await apiClient.post<EventItem>('/events', payload)
    return data
  },

  async update(eventId: string, payload: EventFormPayload): Promise<EventItem> {
    const { data } = await apiClient.put<EventItem>(`/events/${eventId}`, payload)
    return data
  },

  async remove(eventId: string): Promise<void> {
    await apiClient.delete(`/events/${eventId}`)
  },

  async addSeats(eventId: string, seats: number): Promise<EventItem> {
    const { data } = await apiClient.post<EventItem>(`/events/${eventId}/add-seats`, { seats })
    return data
  },
}
