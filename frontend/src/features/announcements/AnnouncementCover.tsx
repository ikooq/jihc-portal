import { CalendarHeart, Code2, GraduationCap, Library, Megaphone, School } from 'lucide-react'
import type { Announcement } from '@/types'
import { cn } from '@/utils'

/**
 * Brand illustration used as an announcement cover until real images
 * are uploaded through the backend. Abstract — never a fake photo.
 */
const covers: Record<string, { icon: typeof Code2; from: string; to: string }> = {
  hackathon: { icon: Code2, from: '#5B9CFF', to: '#1747D1' },
  library: { icon: Library, from: '#C5DCFF', to: '#5B9CFF' },
  campus: { icon: School, from: '#DBEAFE', to: '#3478FF' },
  important: { icon: Megaphone, from: '#3478FF', to: '#1747D1' },
  event: { icon: CalendarHeart, from: '#7DB4FF', to: '#2563EB' },
  default: { icon: GraduationCap, from: '#E6F0FF', to: '#9CC2FF' },
}

export function AnnouncementCover({ a, className }: { a: Announcement; className?: string }) {
  const c = covers[a.imageUrl ?? ''] ?? covers[a.category] ?? covers.default
  const Icon = c.icon
  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}
      aria-hidden
    >
      <div className="grid-bg absolute inset-0 opacity-40 invert" />
      <div className="absolute -right-6 -bottom-10 size-40 rounded-full bg-white/20 blur-xl" />
      <div
        className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[18px] text-white"
        style={{
          background: 'linear-gradient(145deg, rgba(255,255,255,0.45), rgba(255,255,255,0.12))',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 20px 40px -16px rgba(10,30,120,0.5)',
          transform: 'translate(-50%,-50%) rotate(-8deg)',
        }}
      >
        <Icon className="size-7" />
      </div>
    </div>
  )
}
