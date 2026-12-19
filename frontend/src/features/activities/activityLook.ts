import { BookOpen, Clapperboard, CupSoda, Flame, Goal, Palette, Shapes, Sofa, Star, type LucideIcon } from 'lucide-react'
import type { ActivityKind, GroupBusy } from '@/types'
import { useI18n } from '@/locales'

export const ACTIVITY_KINDS: ActivityKind[] = ['cinema', 'tea', 'drawing', 'study', 'free', 'crafts', 'football', 'bbq', 'other']

/** «3F-1 · Доп. урок: Компьютерные сети, 16:15–17:00», for clash lists */
export function useBusyLabel() {
  const { t } = useI18n()
  return (b: GroupBusy, withGroup = true) => {
    const what =
      b.kind === 'booking' || b.kind === 'activity'
        ? t.spaces.activities[b.title as ActivityKind]
        : b.kind === 'etude'
          ? t.spaces.busyKinds.etude
          : `${t.spaces.busyKinds[b.kind]}: ${b.title}`
    return `${withGroup ? `${b.groupName} · ` : ''}${what}, ${b.start}–${b.end}`
  }
}

/** Icon and colour of each evening activity, shared by the plan and the tutor desk */
export const activityLook: Record<ActivityKind, { icon: LucideIcon; tone: string }> = {
  cinema: { icon: Clapperboard, tone: 'bg-[#e8e6ff] text-[#5b4fd6]' },
  tea: { icon: CupSoda, tone: 'bg-[#f3e9de] text-[#8a5a35]' },
  drawing: { icon: Palette, tone: 'bg-[#ffe6ef] text-[#c2416f]' },
  study: { icon: BookOpen, tone: 'bg-[#e3edff] text-primary' },
  free: { icon: Sofa, tone: 'bg-[#e6f4ee] text-success' },
  crafts: { icon: Shapes, tone: 'bg-[#fff1d9] text-[#a76200]' },
  football: { icon: Goal, tone: 'bg-[#dcf3e5] text-[#18794e]' },
  bbq: { icon: Flame, tone: 'bg-[#ffe7da] text-[#d9622b]' },
  other: { icon: Star, tone: 'bg-[#eef1f6] text-muted' },
}
