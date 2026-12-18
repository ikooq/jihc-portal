import { useId } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils'
import { JIHC_MARK_PATHS } from './brandMark'

/** Official JIHC symbol (orbits + core) from the college's vector logo */
export function LogoMark({ size = 34, className, tone = 'brand' }: { size?: number; className?: string; tone?: 'brand' | 'white' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="-2 -2 104 104" className={className} aria-hidden>
      <defs>
        <linearGradient id={`jm-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3D96FF" />
          <stop offset="1" stopColor="#0A5CE0" />
        </linearGradient>
      </defs>
      <g fill={tone === 'white' ? '#fff' : `url(#jm-${id})`}>
        {JIHC_MARK_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  )
}

export function Logo({ to = '/', compact, className }: { to?: string; compact?: boolean; className?: string }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2.5', className)} aria-label="JIHC Portal">
      <LogoMark className="transition-transform duration-500 group-hover:rotate-[-20deg]" />
      {!compact && (
        <span className="text-[17px] leading-none font-semibold tracking-[-0.02em] text-ink">
          JIHC <span className="font-medium text-muted">Portal</span>
        </span>
      )}
    </Link>
  )
}
