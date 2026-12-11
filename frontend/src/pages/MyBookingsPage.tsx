import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Calendar, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { AlertBanner, EmptyState, ErrorState } from '../components/ui/FeedbackStates'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { extractApiErrorMessage } from '../services/api'
import { bookingService } from '../services/bookingService'
import type { BookingItem } from '../types/api'
import { formatCurrency, formatEventDate, isEventPast } from '../utils/format'

export function MyBookingsPage() {
  const queryClient = useQueryClient()
  const [confirmCancel, setConfirmCancel] = useState<BookingItem | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  )

  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['bookings', 'me'],
    queryFn: () => bookingService.getMyBookings(),
  })

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingService.cancelBooking(bookingId),
    onSuccess: (updated) => {
      setConfirmCancel(null)
      setFeedback({
        tone: 'success',
        message: `Booking for "${updated.event_name}" was cancelled and ${updated.tickets} seat(s) were restored.`,
      })
      queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
    onError: (err) => {
      setConfirmCancel(null)
      setFeedback({
        tone: 'error',
        message: extractApiErrorMessage(err, 'Unable to cancel booking.'),
      })
    },
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Ticket Wallet
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            View your confirmed, past, and cancelled event reservations.
          </p>
        </div>
        <Link to="/">
          <Button variant="secondary">Browse Events</Button>
        </Link>
      </div>

      {feedback && (
        <div className="mt-6">
          <AlertBanner tone={feedback.tone} message={feedback.message} />
        </div>
      )}

      <div className="mt-6 space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          ))
        ) : isError ? (
          <ErrorState
            message={extractApiErrorMessage(error, 'Could not load your bookings.')}
            onRetry={() => refetch()}
          />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            description="When you reserve tickets for an upcoming event, your digital pass will appear here."
            actionLabel="Explore upcoming events"
            onAction={() => {
              window.location.assign('/')
            }}
          />
        ) : (
          bookings.map((booking) => {
            const past = isEventPast(booking.event_starts_at)
            const isCancelled = booking.status === 'cancelled'

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600">
                      #{booking.id.slice(0, 8).toUpperCase()}
                    </span>
                    <StatusBadge
                      label={isCancelled ? 'Cancelled' : past ? 'Completed' : 'Confirmed'}
                      tone={isCancelled ? 'neutral' : past ? 'indigo' : 'success'}
                    />
                    <span className="text-xs text-slate-400">{booking.event_code}</span>
                  </div>

                  <h2 className="text-lg font-semibold text-slate-900">{booking.event_name}</h2>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {formatEventDate(booking.event_starts_at)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {booking.venue}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Ticket className="h-4 w-4 text-slate-400" />
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-row items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-400">
                      {formatCurrency(booking.unit_price_at_booking)} × {booking.tickets}
                    </p>
                    <p className="text-lg font-bold text-slate-900">
                      {formatCurrency(booking.total_price)}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!booking.can_cancel || isCancelled || past}
                    onClick={() => setConfirmCancel(booking)}
                  >
                    {isCancelled ? 'Cancelled' : past ? 'Event Started' : 'Cancel Booking'}
                  </Button>
                </div>
              </article>
            )
          })
        )}
      </div>

      <Modal
        isOpen={Boolean(confirmCancel)}
        onClose={() => setConfirmCancel(null)}
        title="Confirm Cancellation"
      >
        {confirmCancel && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to cancel your reservation for{' '}
              <strong className="text-slate-900">{confirmCancel.event_name}</strong> (
              {confirmCancel.tickets} {confirmCancel.tickets === 1 ? 'ticket' : 'tickets'})?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setConfirmCancel(null)}>
                Keep Booking
              </Button>
              <Button
                variant="danger"
                isLoading={cancelMutation.isPending}
                onClick={() => cancelMutation.mutate(confirmCancel.id)}
              >
                Confirm Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
