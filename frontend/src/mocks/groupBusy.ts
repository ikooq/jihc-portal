import type { Booking, GroupBusy } from '@/types'
import { groups, groupWeek, subjectName } from './data'
import { bellsFor, type Course } from '@/utils/bells'
import { addDays, fromISODate, toISODate } from '@/utils'

/**
 * Evening study hours (этюд) on school days, after dinner.
 * The routine was described by the college; the backend will own it.
 */
export const ETUDES = [
  { start: '18:40', end: '19:40' },
  { start: '20:00', end: '20:40' },
]

const ETUDE_TITLE = { ru: 'Этюд', kz: 'Этюд', en: 'Study hour' }

/** Lessons, etudes and other bookings of the groups between two dates */
export function buildGroupBusy(groupIds: string[], from: string, to: string, bookings: Booking[], locale: 'ru' | 'kz' | 'en'): GroupBusy[] {
  const out: GroupBusy[] = []
  for (const gid of groupIds) {
    const g = groups.find((x) => x.id === gid)
    if (!g) continue
    const bells = bellsFor((g.course ?? 2) as Course)
    const week = groupWeek(gid)
    for (let d = fromISODate(from); toISODate(d) <= to; d = addDays(d, 1)) {
      const date = toISODate(d)
      const wd = (d.getDay() + 6) % 7
      if (wd < 6) {
        for (const [pair, sid] of week[wd]) {
          const bell = bells[pair - 1]
          out.push({ groupId: gid, groupName: g.name, date, start: bell.start, end: bell.end, kind: bell.kind, title: subjectName(sid) })
        }
      }
      if (wd < 5) {
        for (const e of ETUDES) out.push({ groupId: gid, groupName: g.name, date, ...e, kind: 'etude', title: ETUDE_TITLE[locale] })
      }
    }
    for (const b of bookings) {
      if (b.date >= from && b.date <= to && b.groupIds.includes(gid)) {
        out.push({
          groupId: gid,
          groupName: g.name,
          date: b.date,
          start: b.start,
          end: b.end,
          kind: 'booking',
          title: b.activity,
          bookingId: b.id,
        })
      }
    }
  }
  return out.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
}
