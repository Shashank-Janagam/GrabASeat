import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { BookingModal } from '../components/BookingModal'
import { EventCard } from '../components/EventCard'
import { Button } from '../components/ui/Button'
import { EmptyState, ErrorState, EventCardSkeleton } from '../components/ui/FeedbackStates'
import { extractApiErrorMessage } from '../services/api'
import { eventService } from '../services/eventService'
import { EVENT_CATEGORIES, type EventItem, type EventSearchFilters } from '../types/api'

const initialFilters: EventSearchFilters = {
  name: '',
  venue: '',
  category: '',
  start_date: '',
  end_date: '',
  min_price: '',
  max_price: '',
}

export function HomePage() {
  const [filters, setFilters] = useState<EventSearchFilters>(initialFilters)
  const [sortBy, setSortBy] = useState<'date-asc' | 'price-asc' | 'price-desc'>('date-asc')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null)

  const hasActiveFilters = useMemo(
    () => Object.values(filters).some((v) => Boolean(v && v.trim() !== '')),
    [filters],
  )

  const {
    data: events = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['events', hasActiveFilters ? filters : 'upcoming'],
    queryFn: () =>
      hasActiveFilters ? eventService.search(filters) : eventService.listUpcoming(),
  })

  const sortedEvents = useMemo(() => {
    const copy = [...events]
    if (sortBy === 'price-asc') {
      copy.sort((a, b) => Number(a.ticket_price) - Number(b.ticket_price))
    } else if (sortBy === 'price-desc') {
      copy.sort((a, b) => Number(b.ticket_price) - Number(a.ticket_price))
    } else {
      copy.sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
    }
    return copy
  }, [events, sortBy])

  const resetFilters = () => {
    setFilters(initialFilters)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <section className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Upcoming Experiences
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Discover Live Events
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Explore curated concerts, conferences, sports, theatre, and workshops with real-time seat availability.
            </p>
          </div>
          <div className="text-sm font-medium text-slate-500">
            {!isLoading && !isError && (
              <span>
                Showing <strong className="text-slate-900">{sortedEvents.length}</strong>{' '}
                {sortedEvents.length === 1 ? 'event' : 'events'}
              </span>
            )}
          </div>
        </div>

        {/* Search & Category Bar */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search events by name"
              placeholder="Search events by name..."
              value={filters.name ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="date-asc">Soonest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowAdvanced((s) => !s)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>

            {hasActiveFilters && (
              <Button type="button" variant="ghost" onClick={resetFilters}>
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Category Underline Navigation */}
        <div
          className="mt-5 flex gap-5 overflow-x-auto border-b border-slate-200"
          role="group"
          aria-label="Category filter"
        >
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, category: '' }))}
            className={`whitespace-nowrap border-b-2 pb-2.5 text-sm font-medium transition-colors ${
              !filters.category
                ? 'border-indigo-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            All Events
          </button>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() =>
                setFilters((f) => ({ ...f, category: f.category === cat ? '' : cat }))
              }
              className={`whitespace-nowrap border-b-2 pb-2.5 text-sm font-medium transition-colors ${
                filters.category === cat
                  ? 'border-indigo-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="filter-venue" className="block text-xs font-medium text-slate-600">
                Venue
              </label>
              <input
                id="filter-venue"
                type="text"
                placeholder="e.g. Symphony Hall"
                value={filters.venue ?? ''}
                onChange={(e) => setFilters((f) => ({ ...f, venue: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="filter-start-date" className="block text-xs font-medium text-slate-600">
                From Date
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={filters.start_date ?? ''}
                onChange={(e) => setFilters((f) => ({ ...f, start_date: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="filter-end-date" className="block text-xs font-medium text-slate-600">
                To Date
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={filters.end_date ?? ''}
                onChange={(e) => setFilters((f) => ({ ...f, end_date: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="filter-min-price" className="block text-xs font-medium text-slate-600">
                Min Price ($)
              </label>
              <input
                id="filter-min-price"
                type="number"
                min={0}
                step="0.01"
                placeholder="0"
                value={filters.min_price ?? ''}
                onChange={(e) => setFilters((f) => ({ ...f, min_price: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="filter-max-price" className="block text-xs font-medium text-slate-600">
                Max Price ($)
              </label>
              <input
                id="filter-max-price"
                type="number"
                min={0}
                step="0.01"
                placeholder="500"
                value={filters.max_price ?? ''}
                onChange={(e) => setFilters((f) => ({ ...f, max_price: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* Event Grid */}
      <section className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <EventCardSkeleton key={idx} />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            message={extractApiErrorMessage(error, 'Could not fetch upcoming events.')}
            onRetry={() => refetch()}
          />
        ) : sortedEvents.length === 0 ? (
          <EmptyState
            title="No matching events found"
            description="Try adjusting your search query, category, or price and date filters."
            actionLabel={hasActiveFilters ? 'Reset all filters' : undefined}
            onAction={hasActiveFilters ? resetFilters : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBookClick={(ev) => setSelectedEvent(ev)}
              />
            ))}
          </div>
        )}
      </section>

      <BookingModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  )
}
