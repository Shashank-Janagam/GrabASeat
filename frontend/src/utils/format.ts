export function formatCurrency(value: string | number): string {
  const num = typeof value === 'string' ? Number.parseFloat(value) : value
  if (Number.isNaN(num)) return '$0.00'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num)
}

export function calculateTotalPrice(unitPrice: string, tickets: number): string {
  const cents = Math.round(Number.parseFloat(unitPrice) * 100)
  if (Number.isNaN(cents) || tickets < 1) return '$0.00'
  return formatCurrency((cents * tickets) / 100)
}

export function formatEventDate(isoString: string): string {
  const date = new Date(isoString)
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function isEventPast(isoString: string): boolean {
  return new Date(isoString).getTime() <= Date.now()
}
