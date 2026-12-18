import { cn } from '@/utils'

const palettes = [
  ['#DBEAFE', '#1747D1'],
  ['#E0F2FE', '#0369A1'],
  ['#E8F6EE', '#15803D'],
  ['#EEF2FF', '#4338CA'],
  ['#FDF3E6', '#B45309'],
]

export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
  const parts = name.trim().split(/\s+/)
  const letters = ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
  const idx = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palettes.length
  const [bg, fg] = palettes[idx]
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none', className)}
      style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.36 }}
      aria-hidden
    >
      {letters}
    </span>
  )
}
