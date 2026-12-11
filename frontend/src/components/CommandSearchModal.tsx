import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Calendar, MapPin, Search, X } from 'lucide-react'
import { eventService } from '../services/eventService'
import { formatCurrency, formatEventDate } from '../utils/format'

interface CommandSearchModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CommandSearchModal({ isOpen, onClose }: CommandSearchModalProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', 'quick-search', query],
    queryFn: () =>
      query.trim()
        ? eventService.search({ name: query.trim() })
        : eventService.listUpcoming(),
    enabled: isOpen,
  })

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      return
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search events"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 px-4 pt-20 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            autoFocus
            type="search"
            placeholder="Search events, venues, or categories..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {isLoading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">
              No matching upcoming events found.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {events.slice(0, 8).map((ev) => (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      navigate(`/events/${ev.id}`)
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{ev.name}</p>
                      <p className="mt-0.5 flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3" />
                          {ev.venue}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatEventDate(ev.starts_at)}
                        </span>
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(ev.ticket_price)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {ev.seats_available === 0 ? 'Sold out' : `${ev.seats_available} left`}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
