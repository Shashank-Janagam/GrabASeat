export function GrabASeatLogo({
  showWordmark = true,
  size = 'md',
}: {
  showWordmark?: boolean
  size?: 'sm' | 'md' | 'lg'
}) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9'
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-xl'

  return (
    <span className="inline-flex items-center gap-2">
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
      >
        <defs>
          <linearGradient id="grabaseat-ticket" x1="8" y1="12" x2="56" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff3b4e" />
            <stop offset="100%" stopColor="#d91642" />
          </linearGradient>
        </defs>
        <g transform="rotate(-14 32 32)">
          <path
            d="M10 14C10 11.7909 11.7909 10 14 10H50C52.2091 10 54 11.7909 54 14V25.5C50.6863 25.5 48 28.1863 48 31.5C48 34.8137 50.6863 37.5 54 37.5V50C54 52.2091 52.2091 54 50 54H14C11.7909 54 10 52.2091 10 50V37.5C13.3137 37.5 16 34.8137 16 31.5C16 28.1863 13.3137 25.5 10 25.5V14Z"
            fill="url(#grabaseat-ticket)"
          />
          <path
            d="M27 17L28.5 21M33 16V20.5M39 17.5L37 21.5"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="23" y="24" width="18" height="13" rx="4" fill="#ffffff" />
          <rect x="20" y="31" width="4" height="11" rx="2" fill="#ffffff" />
          <rect x="40" y="31" width="4" height="11" rx="2" fill="#ffffff" />
          <rect x="22" y="37" width="20" height="5" rx="2" fill="#ffffff" />
          <rect x="23" y="42" width="3.5" height="4" rx="1.5" fill="#ffffff" />
          <rect x="37.5" y="42" width="3.5" height="4" rx="1.5" fill="#ffffff" />
        </g>
      </svg>

      {showWordmark && (
        <span className={`${textSize} font-extrabold tracking-tight leading-none`}>
          <span className="text-slate-900">GrabA</span>
          <span className="text-[#ff384b]">Seat</span>
        </span>
      )}
    </span>
  )
}
