import { useId } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils'

/** Original JIHC Portal mark: two stacked glass plates with a "J" stroke */
export function LogoMark({ size = 34, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id={`lg-a-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6AA6FF" />
          <stop offset="1" stopColor="#1747D1" />
        </linearGradient>
        <linearGradient id={`lg-b-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#DBEAFE" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <rect x="9" y="2" width="29" height="29" rx="8" fill="#C5DCFF" opacity="0.9" />
      <rect x="2" y="9" width="29" height="29" rx="8" fill={`url(#lg-a-${id})`} />
      <rect x="2.5" y="9.5" width="28" height="28" rx="7.5" fill="none" stroke={`url(#lg-b-${id})`} strokeOpacity="0.5" />
      <path d="M20.5 16.5v9.2a5.2 5.2 0 0 1-10.4 0" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ to = '/', compact, className }: { to?: string; compact?: boolean; className?: string }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2.5', className)} aria-label="JIHC Portal">
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-3" />
      {!compact && (
        <span className="text-[17px] leading-none font-semibold tracking-[-0.02em] text-ink">
          JIHC <span className="font-medium text-muted">Portal</span>
        </span>
      )}
    </Link>
  )
}
