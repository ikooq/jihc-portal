import { useId, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/utils'

export interface TabItem<T extends string> {
  value: T
  label: ReactNode
  count?: number
}

/** Segmented control with a sliding indicator */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className,
  size = 'md',
}: {
  items: TabItem<T>[]
  value: T
  onChange: (v: T) => void
  className?: string
  size?: 'sm' | 'md'
}) {
  const id = useId()
  return (
    <div
      role="tablist"
      className={cn('no-scrollbar inline-flex max-w-full overflow-x-auto rounded-[12px] bg-line-soft p-1', className)}
    >
      {items.map((it) => {
        const active = it.value === value
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={cn(
              'relative shrink-0 rounded-[9px] font-medium whitespace-nowrap transition-colors duration-150',
              size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-9 px-4 text-[13.5px]',
              active ? 'text-ink' : 'text-muted hover:text-ink',
            )}
          >
            {active && (
              <motion.span
                layoutId={`tab-${id}`}
                className="absolute inset-0 rounded-[9px] bg-surface shadow-[0_1px_2px_rgb(16_17_20/0.06),0_2px_8px_-2px_rgb(23_71_209/0.12)]"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {it.label}
              {it.count !== undefined && (
                <span className={cn('tabular rounded-md px-1.5 text-[11px]', active ? 'bg-ice text-primary' : 'bg-white/70 text-muted')}>
                  {it.count}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
