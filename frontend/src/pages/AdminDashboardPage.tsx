import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Edit3, Plus, PlusCircle, Search, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { AlertBanner, EmptyState, ErrorState } from '../components/ui/FeedbackStates'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { StatusBadge } from '../components/ui/StatusBadge'
import { extractApiErrorMessage } from '../services/api'
import { eventService } from '../services/eventService'
import { EVENT_CATEGORIES, type EventFormPayload, type EventItem } from '../types/api'
import { formatCurrency, formatEventDate, isEventPast } from '../utils/format'

interface EventFormState {
  event_code: string
  name: string
  venue: string
  category: string
  description: string
  starts_at: string
  ticket_price: string
  seats_available: string
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const emptyForm: EventFormState = {
  event_code: '',
  name: '',
  venue: '',
  category: 'Concert',
  description: '',
  starts_at: '',
  ticket_price: '',
  seats_available: '100',
}

export function AdminDashboardPage() {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [banner, setBanner] = useState<{ tone: 'success' | 'error'; message: string } | null>(null)

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null)
  const [formState, setFormState] = useState<EventFormState>(emptyForm)
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof EventFormState, string>>>({})
  const [formSubmitError, setFormSubmitError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null)
  const [addSeatsTarget, setAddSeatsTarget] = useState<EventItem | null>(null)
  const [seatsToAdd, setSeatsToAdd] = useState('25')
  const [seatsError, setSeatsError] = useState<string | null>(null)

  const {
    data: events = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['events', 'admin'],
    queryFn: () => eventService.listAdmin(),
  })

  const metrics = useMemo(() => {
    const upcoming = events.filter((e) => !isEventPast(e.starts_at))
    const soldOut = upcoming.filter((e) => e.seats_available === 0)
    const totalSeats = upcoming.reduce((sum, e) => sum + e.seats_available, 0)
    return {
      total: events.length,
      upcoming: upcoming.length,
      soldOut: soldOut.length,
      totalSeats,
    }
  }, [events])

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchesCategory = !categoryFilter || e.category === categoryFilter
      const q = searchQuery.trim().toLowerCase()
      const matchesQuery =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.event_code.toLowerCase().includes(q)
      return matchesCategory && matchesQuery
    })
  }, [events, categoryFilter, searchQuery])

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: EventFormPayload }) =>
      id ? eventService.update(id, payload) : eventService.create(payload),
    onSuccess: (saved) => {
      setFormModalOpen(false)
      setBanner({
        tone: 'success',
        message: `Event "${saved.name}" (${saved.event_code}) saved successfully.`,
      })
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
    onError: (err) => {
      setFormSubmitError(extractApiErrorMessage(err, 'Failed to save event.'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => eventService.remove(id),
    onSuccess: () => {
      const deletedName = deleteTarget?.name ?? 'Event'
      setDeleteTarget(null)
      setBanner({ tone: 'success', message: `"${deletedName}" was deleted.` })
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
    onError: (err) => {
      setDeleteTarget(null)
      setBanner({
        tone: 'error',
        message: extractApiErrorMessage(err, 'Unable to delete event.'),
      })
    },
  })

  const addSeatsMutation = useMutation({
    mutationFn: ({ id, seats }: { id: string; seats: number }) =>
      eventService.addSeats(id, seats),
    onSuccess: (updated) => {
      setAddSeatsTarget(null)
      setBanner({
        tone: 'success',
        message: `Added seats to "${updated.name}". Available seats: ${updated.seats_available}.`,
      })
      queryClient.invalidateQueries({ queryKey: ['events'] })
    },
    onError: (err) => {
      setSeatsError(extractApiErrorMessage(err, 'Unable to add seats.'))
    },
  })

  const openCreateModal = () => {
    setEditingEvent(null)
    setFormState(emptyForm)
    setFormErrors({})
    setFormSubmitError(null)
    setFormModalOpen(true)
  }

  const openEditModal = (ev: EventItem) => {
    setEditingEvent(ev)
    setFormState({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      description: ev.description ?? '',
      starts_at: toDatetimeLocalValue(ev.starts_at),
      ticket_price: ev.ticket_price,
      seats_available: String(ev.seats_available),
    })
    setFormErrors({})
    setFormSubmitError(null)
    setFormModalOpen(true)
  }

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof EventFormState, string>> = {}
    if (!formState.event_code.trim()) errors.event_code = 'Event code is required.'
    if (!formState.name.trim()) errors.name = 'Event name is required.'
    if (!formState.venue.trim()) errors.venue = 'Venue is required.'
    if (!formState.category) errors.category = 'Category is required.'
    if (!formState.starts_at) errors.starts_at = 'Start date and time is required.'
    const price = Number(formState.ticket_price)
    if (formState.ticket_price === '' || Number.isNaN(price) || price < 0) {
      errors.ticket_price = 'Enter a valid non-negative price.'
    }
    const seats = Number(formState.seats_available)
    if (
      formState.seats_available === '' ||
      !Number.isInteger(seats) ||
      seats < 0
    ) {
      errors.seats_available = 'Enter a valid whole number of seats (0 or more).'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSaveSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFormSubmitError(null)
    if (!validateForm()) return

    const payload: EventFormPayload = {
      event_code: formState.event_code.trim(),
      name: formState.name.trim(),
      venue: formState.venue.trim(),
      category: formState.category,
      description: formState.description.trim() || null,
      starts_at: new Date(formState.starts_at).toISOString(),
      ticket_price: Number(formState.ticket_price).toFixed(2),
      seats_available: Number.parseInt(formState.seats_available, 10),
      ...(editingEvent ? { expected_updated_at: editingEvent.updated_at } : {}),
    }

    saveMutation.mutate({ id: editingEvent?.id, payload })
  }

  const handleAddSeatsSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!addSeatsTarget) return
    const qty = Number(seatsToAdd)
    if (!Number.isInteger(qty) || qty < 1) {
      setSeatsError('Enter a whole number of at least 1.')
      return
    }
    setSeatsError(null)
    addSeatsMutation.mutate({ id: addSeatsTarget.id, seats: qty })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Admin Console
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Event Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, update, and manage seat inventory across all GrabASeat events.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Create Event
        </Button>
      </div>

      {/* Overview Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Total Events</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{metrics.total}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Upcoming</p>
          <p className="mt-2 text-2xl font-bold text-indigo-600">{metrics.upcoming}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Sold Out</p>
          <p className="mt-2 text-2xl font-bold text-rose-600">{metrics.soldOut}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Available Seats
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">{metrics.totalSeats}</p>
        </div>
      </div>

      {banner && (
        <div className="mt-6">
          <AlertBanner tone={banner.tone} message={banner.message} />
        </div>
      )}

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label="Filter admin events"
            placeholder="Search by code, name, or venue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-slate-200/80">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading events...</div>
        ) : isError ? (
          <div className="p-6">
            <ErrorState
              message={extractApiErrorMessage(error, 'Failed to load events.')}
              onRetry={() => refetch()}
            />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No events match your filters"
              description="Create a new event or adjust your search criteria."
              actionLabel="Create Event"
              onAction={openCreateModal}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((ev) => {
                  const past = isEventPast(ev.starts_at)
                  return (
                    <tr key={ev.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                        {ev.event_code}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{ev.name}</p>
                        <p className="text-xs text-slate-500">{ev.venue}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge label={ev.category} tone="indigo" />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatEventDate(ev.starts_at)}
                        {past && (
                          <span className="ml-2">
                            <StatusBadge label="Past" tone="neutral" />
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {formatCurrency(ev.ticket_price)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge
                          label={String(ev.seats_available)}
                          tone={ev.seats_available === 0 ? 'danger' : 'success'}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Add seats to ${ev.name}`}
                            onClick={() => {
                              setAddSeatsTarget(ev)
                              setSeatsToAdd('25')
                              setSeatsError(null)
                            }}
                          >
                            <PlusCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit ${ev.name}`}
                            onClick={() => openEditModal(ev)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${ev.name}`}
                            onClick={() => setDeleteTarget(ev)}
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingEvent ? `Edit ${editingEvent.event_code}` : 'Create New Event'}
      >
        <form onSubmit={handleSaveSubmit} noValidate className="space-y-4">
          {formSubmitError && <AlertBanner tone="error" message={formSubmitError} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Event Code"
              placeholder="EVT-2026"
              value={formState.event_code}
              onChange={(e) => setFormState((s) => ({ ...s, event_code: e.target.value }))}
              error={formErrors.event_code}
            />
            <Select
              label="Category"
              value={formState.category}
              onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
              options={EVENT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              error={formErrors.category}
            />
          </div>

          <Input
            label="Event Name"
            placeholder="Midnight Symphony Orchestra"
            value={formState.name}
            onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
            error={formErrors.name}
          />

          <Input
            label="Venue"
            placeholder="Symphony Hall"
            value={formState.venue}
            onChange={(e) => setFormState((s) => ({ ...s, venue: e.target.value }))}
            error={formErrors.venue}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Start Date & Time"
              type="datetime-local"
              value={formState.starts_at}
              onChange={(e) => setFormState((s) => ({ ...s, starts_at: e.target.value }))}
              error={formErrors.starts_at}
            />
            <Input
              label="Ticket Price ($)"
              type="number"
              min="0"
              step="0.01"
              placeholder="50.00"
              value={formState.ticket_price}
              onChange={(e) => setFormState((s) => ({ ...s, ticket_price: e.target.value }))}
              error={formErrors.ticket_price}
            />
            <Input
              label="Available Seats"
              type="number"
              min="0"
              step="1"
              value={formState.seats_available}
              onChange={(e) => setFormState((s) => ({ ...s, seats_available: e.target.value }))}
              error={formErrors.seats_available}
            />
          </div>

          <div>
            <label htmlFor="event-desc" className="block text-sm font-medium text-slate-700">
              Description (optional)
            </label>
            <textarea
              id="event-desc"
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saveMutation.isPending}>
              {editingEvent ? 'Save Changes' : 'Create Event'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Event"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <strong className="text-slate-900">{deleteTarget.name}</strong> (
              {deleteTarget.event_code})? Events with confirmed bookings cannot be deleted.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                isLoading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Seats Modal */}
      <Modal
        isOpen={Boolean(addSeatsTarget)}
        onClose={() => setAddSeatsTarget(null)}
        title={addSeatsTarget ? `Add Seats — ${addSeatsTarget.name}` : 'Add Seats'}
      >
        {addSeatsTarget && (
          <form onSubmit={handleAddSeatsSubmit} noValidate className="space-y-4">
            <p className="text-sm text-slate-600">
              Current availability: <strong>{addSeatsTarget.seats_available}</strong> seats.
            </p>
            <Input
              label="Seats to add"
              type="number"
              min="1"
              step="1"
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(e.target.value)}
              error={seatsError ?? undefined}
            />
            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setAddSeatsTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={addSeatsMutation.isPending}>
                Add Seats
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
