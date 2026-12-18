import type { ReactNode } from 'react'
import { cn } from '@/utils'

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'demo'

const tones: Record<Tone, string> = {
  neutral: 'bg-line-soft text-muted',
  primary: 'bg-ice text-deep',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  error: 'bg-error-soft text-error',
  demo: 'bg-ink text-white',
}

export function Badge({
  tone = 'neutral',
  children,
  className,
  dot,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
  dot?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/** Clear, consistent marker for anything that is not real yet */
export function DemoBadge({ label = 'Demo', className }: { label?: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1 rounded-md border border-dashed border-primary/40 bg-ice px-1.5 text-[11px] font-semibold tracking-wide text-primary uppercase',
        className,
      )}
    >
      {label}
    </span>
  )
}
