import {
  Clapperboard,
  Mic2,
  Music,
  Presentation,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react'

const categoryPalette: Record<string, { bg: string; accent: string }> = {
  Concert: { bg: 'from-indigo-600 to-violet-700', accent: 'text-indigo-100' },
  Conference: { bg: 'from-slate-800 to-indigo-900', accent: 'text-indigo-200' },
  Sports: { bg: 'from-emerald-700 to-teal-800', accent: 'text-emerald-100' },
  Theatre: { bg: 'from-rose-700 to-purple-900', accent: 'text-rose-100' },
  Workshop: { bg: 'from-amber-600 to-orange-700', accent: 'text-amber-100' },
  Festival: { bg: 'from-violet-600 to-fuchsia-700', accent: 'text-violet-100' },
  Comedy: { bg: 'from-sky-600 to-indigo-700', accent: 'text-sky-100' },
}

export function EventArtwork({
  category,
  eventCode,
  heightClass = 'h-40',
}: {
  category: string
  eventCode: string
  heightClass?: string
}) {
  const palette = categoryPalette[category] ?? {
    bg: 'from-indigo-600 to-slate-800',
    accent: 'text-indigo-100',
  }

  const Icon =
    category === 'Concert'
      ? Music
      : category === 'Conference'
        ? Presentation
        : category === 'Sports'
          ? Trophy
          : category === 'Theatre'
            ? Clapperboard
            : category === 'Workshop'
              ? Wrench
              : category === 'Comedy'
                ? Mic2
                : Sparkles

  return (
    <div
      className={`relative flex ${heightClass} w-full items-end justify-between overflow-hidden bg-gradient-to-br ${palette.bg} p-4`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 120"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
      >
        <circle cx="170" cy="24" r="54" fill="white" />
        <circle cx="32" cy="108" r="38" fill="white" />
      </svg>
      <span className="relative rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold tracking-wider text-white backdrop-blur-xs">
        {eventCode}
      </span>
      <Icon aria-hidden="true" className={`relative h-10 w-10 ${palette.accent} opacity-90`} />
    </div>
  )
}
