import { clockNow } from '@/utils/clock'
import type { Lesson } from '@/types'
import { minutesOf, nowMinutes, toISODate } from '@/utils'

export type LessonStatus = 'done' | 'now' | 'next' | 'upcoming'

export function lessonStatus(l: Lesson, lessons: Lesson[], now = clockNow()): LessonStatus {
  const today = toISODate(now)
  if (l.date < today) return 'done'
  if (l.date > today) {
    return 'upcoming'
  }
  const m = nowMinutes(now)
  if (m >= minutesOf(l.end)) return 'done'
  if (m >= minutesOf(l.start)) return 'now'
  const firstUpcoming = lessons
    .filter((x) => x.date === today && minutesOf(x.start) > m)
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start))[0]
  return firstUpcoming?.id === l.id ? 'next' : 'upcoming'
}

/** Current lesson if one is running, otherwise the closest upcoming one */
export function focusLesson(lessons: Lesson[], now = clockNow()): { lesson: Lesson; running: boolean } | null {
  const sorted = [...lessons].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
  const today = toISODate(now)
  const m = nowMinutes(now)
  for (const l of sorted) {
    if (l.cancelled) continue
    if (l.date < today) continue
    if (l.date === today && m >= minutesOf(l.end)) continue
    const running = l.date === today && m >= minutesOf(l.start)
    return { lesson: l, running }
  }
  return null
}

export function lessonProgress(l: Lesson, now = clockNow()) {
  const s = minutesOf(l.start)
  const e = minutesOf(l.end)
  return Math.min(100, Math.max(0, ((nowMinutes(now) - s) / (e - s)) * 100))
}

export function minutesUntil(l: Lesson, now = clockNow()) {
  const [y, mo, d] = l.date.split('-').map(Number)
  const [h, mi] = l.start.split(':').map(Number)
  return Math.round((new Date(y, mo - 1, d, h, mi).getTime() - now.getTime()) / 60000)
}
