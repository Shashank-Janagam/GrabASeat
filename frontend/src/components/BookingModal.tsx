import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Minus, Plus } from 'lucide-react'
import { extractApiErrorMessage } from '../services/api'
import { bookingService } from '../services/bookingService'
import type { BookingItem, EventItem } from '../types/api'
import { calculateTotalPrice, formatCurrency, formatEventDate } from '../utils/format'
import { Button } from './ui/Button'
import { AlertBanner } from './ui/FeedbackStates'
import { Modal } from './ui/Modal'

interface BookingModalProps {
  event: EventItem | null
  isOpen: boolean
  onClose: () => void
}

export function BookingModal({ event, isOpen, onClose }: BookingModalProps) {
  const queryClient = useQueryClient()
  const [tickets, setTickets] = useState(1)
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setTickets(1)
      setConfirmedBooking(null)
      setErrorMsg(null)
    }
  }, [isOpen, event?.id])

  const mutation = useMutation({
    mutationFn: ({ eventId, count }: { eventId: string; count: number }) =>
      bookingService.bookTickets(eventId, count),
    onSuccess: (booking) => {
      setConfirmedBooking(booking)
      setErrorMsg(null)
      queryClient.invalidateQueries({ queryKey: ['events'] })
      queryClient.invalidateQueries({ queryKey: ['event', booking.event_id] })
      queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] })
    },
    onError: (err) => {
      setErrorMsg(extractApiErrorMessage(err, 'Unable to complete booking.'))
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
  })

  if (!event) return null

  const maxSeats = Math.max(0, event.seats_available)
  const isInvalidQty = tickets < 1 || tickets > maxSeats

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (isInvalidQty || mutation.isPending) return
    setErrorMsg(null)
    mutation.mutate({ eventId: event.id, count: tickets })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={confirmedBooking ? 'Booking Confirmed' : `Book Tickets — ${event.name}`}
    >
      {confirmedBooking ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="text-sm">
              <p className="font-semibold">Your tickets are reserved!</p>
              <p className="mt-1 text-emerald-700">
                Reference: <span className="font-mono">{confirmedBooking.id.slice(0, 8).toUpperCase()}</span>
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
            <div>
              <dt className="text-slate-500">Event</dt>
              <dd className="font-medium text-slate-900">{confirmedBooking.event_name}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Tickets</dt>
              <dd className="font-medium text-slate-900">{confirmedBooking.tickets}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Total Paid</dt>
              <dd className="font-semibold text-indigo-700">
                {formatCurrency(confirmedBooking.total_price)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Status</dt>
              <dd className="font-medium capitalize text-emerald-700">
                {confirmedBooking.status}
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
            <Link to="/bookings" onClick={onClose}>
              <Button>View My Bookings</Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && <AlertBanner tone="error" message={errorMsg} />}

          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700 space-y-1">
            <p className="font-medium text-slate-900">{event.venue}</p>
            <p>{formatEventDate(event.starts_at)}</p>
            <p className="text-indigo-700 font-medium">
              {formatCurrency(event.ticket_price)} per ticket · {event.seats_available} seats available
            </p>
          </div>

          <div>
            <label htmlFor="booking-tickets-input" className="block text-sm font-medium text-slate-700">
              Number of Tickets
            </label>
            <div className="mt-2 flex items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                aria-label="Decrease tickets"
                disabled={tickets <= 1 || mutation.isPending}
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <input
                id="booking-tickets-input"
                type="number"
                min={1}
                max={maxSeats}
                value={tickets}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10)
                  setTickets(Number.isNaN(val) ? 1 : val)
                }}
                className="w-20 rounded-lg border border-slate-300 px-3 py-1.5 text-center text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                aria-label="Increase tickets"
                disabled={tickets >= maxSeats || mutation.isPending}
                onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {isInvalidQty && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                Select between 1 and {maxSeats} tickets.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm font-medium text-slate-600">Total Price</span>
            <span className="text-xl font-bold text-slate-900">
              {calculateTotalPrice(event.ticket_price, tickets)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={mutation.isPending}
              disabled={isInvalidQty || mutation.isPending}
            >
              Confirm Booking
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
