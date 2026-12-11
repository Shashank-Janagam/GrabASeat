import { Link } from 'react-router-dom'
import { Calendar, MapPin, Users } from 'lucide-react'
import type { EventItem } from '../types/api'
import { formatCurrency, formatEventDate, isEventPast } from '../utils/format'
import { Button } from './ui/Button'
import { EventArtwork } from './ui/EventArtwork'
import { StatusBadge } from './ui/StatusBadge'

interface EventCardProps {
  event: EventItem
  onBookClick: (event: EventItem) => void
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const isSoldOut = event.seats_available === 0
  const hasStarted = isEventPast(event.starts_at)
  const isDisabled = isSoldOut || hasStarted

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-slate-200/80 transition-all hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/events/${event.id}`} className="block focus-visible:outline-none">
        <EventArtwork category={event.category} eventCode={event.event_code} />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <StatusBadge label={event.category} tone="indigo" />
          {hasStarted ? (
            <StatusBadge label="Started" tone="neutral" />
          ) : isSoldOut ? (
            <StatusBadge label="Sold Out" tone="danger" />
          ) : event.seats_available <= 10 ? (
            <StatusBadge label={`${event.seats_available} left`} tone="warning" />
          ) : (
            <StatusBadge label="Available" tone="success" />
          )}
        </div>

        <Link
          to={`/events/${event.id}`}
          className="mt-3 text-lg font-semibold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600"
        >
          {event.name}
        </Link>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{formatEventDate(event.starts_at)}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {isSoldOut ? '0 seats remaining' : `${event.seats_available} seats available`}
            </span>
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-5">
          <div>
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Price
            </span>
            <p className="text-lg font-bold text-slate-900">
              {formatCurrency(event.ticket_price)}
            </p>
          </div>

          <Button
            size="md"
            disabled={isDisabled}
            onClick={() => onBookClick(event)}
          >
            {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
          </Button>
        </div>
      </div>
    </article>
  )
}
