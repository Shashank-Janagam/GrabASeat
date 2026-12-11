import { AlertCircle, CalendarX2 } from 'lucide-react'
import { Button } from './Button'

export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl bg-white p-4 ring-1 ring-slate-100 animate-pulse"
    >
      <div className="h-36 rounded-xl bg-slate-100" />
      <div className="mt-4 space-y-2.5">
        <div className="h-3.5 w-20 rounded-md bg-slate-100" />
        <div className="h-5 w-3/4 rounded-md bg-slate-100" />
        <div className="h-3.5 w-1/2 rounded-md bg-slate-100" />
        <div className="flex items-center justify-between pt-3">
          <div className="h-6 w-16 rounded-md bg-slate-100" />
          <div className="h-9 w-28 rounded-lg bg-slate-100" />
        </div>
      </div>
    </div>
  )
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <CalendarX2 className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 px-6 py-12 text-center"
    >
      <AlertCircle className="h-8 w-8 text-rose-600" />
      <h3 className="mt-3 text-base font-semibold text-slate-900">Unable to load data</h3>
      <p className="mt-1 max-w-md text-sm text-rose-700">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function AlertBanner({
  tone,
  message,
}: {
  tone: 'success' | 'error'
  message: string
}) {
  const styles =
    tone === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-rose-200 bg-rose-50 text-rose-800'
  return (
    <div role="alert" className={`rounded-xl border px-4 py-3 text-sm font-medium ${styles}`}>
      {message}
    </div>
  )
}
