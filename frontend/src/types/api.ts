export type UserRole = 'customer' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  created_at: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: User
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface LoginPayload {
  email: string
  password: string
}

export const EVENT_CATEGORIES = [
  'Concert',
  'Conference',
  'Sports',
  'Theatre',
  'Workshop',
  'Festival',
  'Comedy',
] as const

export type EventCategory = (typeof EVENT_CATEGORIES)[number]

export interface EventItem {
  id: string
  event_code: string
  name: string
  venue: string
  category: string
  description: string | null
  image_url: string | null
  starts_at: string
  ticket_price: string
  seats_available: number
  created_at: string
  updated_at: string
}

export interface EventFormPayload {
  event_code: string
  name: string
  venue: string
  category: string
  description?: string | null
  image_url?: string | null
  starts_at: string
  ticket_price: string
  seats_available: number
  expected_updated_at?: string
}

export interface EventSearchFilters {
  name?: string
  venue?: string
  category?: string
  start_date?: string
  end_date?: string
  min_price?: string
  max_price?: string
}

export type BookingStatus = 'confirmed' | 'cancelled'

export interface BookingItem {
  id: string
  user_id: string
  event_id: string
  event_name: string
  event_code: string
  venue: string
  event_starts_at: string
  tickets: number
  unit_price_at_booking: string
  total_price: string
  status: BookingStatus
  booked_at: string
  cancelled_at: string | null
  can_cancel: boolean
}
