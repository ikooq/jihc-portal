import type { GroupBusy } from '@/types'
import { minutesOf } from './index'

export interface Slot {
  date: string
  start: string
  end: string
  groupIds: string[]
}

export function overlaps(a: { start: string; end: string }, b: { start: string; end: string }) {
  return minutesOf(a.start) < minutesOf(b.end) && minutesOf(b.start) < minutesOf(a.end)
}

/**
 * What the chosen groups already have during the slot.
 * `blocking` are other bookings and planned activities of the same group (a group cannot be in two places);
 * `warnings` are lessons, electives and etudes the curator may still decide to override.
 */
export function findConflicts(slot: Slot, busy: GroupBusy[], ignoreBookingId?: string) {
  const hits = busy.filter(
    (b) =>
      b.date === slot.date &&
      slot.groupIds.includes(b.groupId) &&
      (!ignoreBookingId || b.bookingId !== ignoreBookingId) &&
      overlaps(b, slot),
  )
  return {
    blocking: hits.filter((b) => b.kind === 'booking' || b.kind === 'activity'),
    warnings: hits.filter((b) => b.kind !== 'booking' && b.kind !== 'activity'),
  }
}
