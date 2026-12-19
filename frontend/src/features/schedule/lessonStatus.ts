import { clockNow } from '@/utils/clock'
import type { Lesson } from '@/types'
import { minutesOf, nowMinutes, toISODate } from '@/utils'

export type LessonStatus = 'done' | 'now' | 'lunch' | 'next' | 'upcoming'

/** true while the lunch inside this pair is going on (1st year, 3rd pair) */
export function inLunch(l: Lesson, now = clockNow()) {
  if (!l.lunch || l.date !== toISODate(now)) return false
  const m = nowMinutes(now)
  return m >= minutesOf(l.lunch.start) && m < minutesOf(l.lunch.end)
}

export function lessonStatus(l: Lesson, lessons: Lesson[], now = clockNow()): LessonStatus {
  const today = toISODate(now)
  if (l.date < today) return 'done'
  if (l.date > today) {
    return 'upcoming'
  }
  const m = nowMinutes(now)
  if (m >= minutesOf(l.end)) return 'done'
  if (inLunch(l, now)) return 'lunch'
  if (m >= minutesOf(l.start)) return 'now'
  const firstUpcoming = lessons
    .filter((x) => x.date === today && minutesOf(x.start) > m)
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start))[0]
  return firstUpcoming?.id === l.id ? 'next' : 'upcoming'
}

/** Current lesson if one is running, otherwise the closest upcoming one */
export function focusLesson(lessons: Lesson[], now = clockNow()): { lesson: Lesson; running: boolean; lunch: boolean } | null {
  const sorted = [...lessons].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
  const today = toISODate(now)
  const m = nowMinutes(now)
  for (const l of sorted) {
    if (l.cancelled) continue
    if (l.date < today) continue
    if (l.date === today && m >= minutesOf(l.end)) continue
    const lunch = inLunch(l, now)
    const running = l.date === today && m >= minutesOf(l.start) && !lunch
    return { lesson: l, running, lunch }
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
