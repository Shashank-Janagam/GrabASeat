import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Calendar, MapPin, Ticket, Users } from 'lucide-react'
import { BookingModal } from '../components/BookingModal'
import { Button } from '../components/ui/Button'
import { EventArtwork } from '../components/ui/EventArtwork'
import { ErrorState } from '../components/ui/FeedbackStates'
import { StatusBadge } from '../components/ui/StatusBadge'
import { extractApiErrorMessage } from '../services/api'
import { eventService } from '../services/eventService'
import { formatCurrency, formatEventDate, isEventPast } from '../utils/format'

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const [bookingOpen, setBookingOpen] = useState(false)

  const {
    data: event,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventService.getById(id!),
    enabled: Boolean(id),
  })

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    )
  }

  if (isError || !event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <ErrorState
          message={extractApiErrorMessage(error, 'Event not found.')}
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  const isSoldOut = event.seats_available === 0
  const hasStarted = isEventPast(event.starts_at)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to events
      </Link>

      <div className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
        <EventArtwork category={event.category} eventCode={event.event_code} heightClass="h-56" />

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label={event.category} tone="indigo" />
            {hasStarted ? (
              <StatusBadge label="Event Started" tone="neutral" />
            ) : isSoldOut ? (
              <StatusBadge label="Sold Out" tone="danger" />
            ) : (
              <StatusBadge label={`${event.seats_available} seats available`} tone="success" />
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{event.name}</h1>

          <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 sm:grid-cols-3">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <span>{formatEventDate(event.starts_at)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-indigo-600" />
              <span>{event.venue}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-indigo-600" />
              <span>{event.seats_available} seats left</span>
            </div>
          </div>

          {event.description && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                About this event
              </h2>
              <p className="mt-2 leading-relaxed text-slate-700">{event.description}</p>
            </div>
          )}

          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Ticket Price
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(event.ticket_price)}
              </p>
            </div>

            <Button
              size="lg"
              disabled={isSoldOut || hasStarted}
              onClick={() => setBookingOpen(true)}
            >
              <Ticket className="h-4 w-4" />
              {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
            </Button>
          </div>
        </div>
      </div>

      <BookingModal
        event={event}
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  )
}
