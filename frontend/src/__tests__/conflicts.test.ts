import { describe, expect, it } from 'vitest'
import { buildGroupBusy } from '@/mocks/groupBusy'
import { findConflicts } from '@/utils/conflicts'
import type { Booking } from '@/types'

// 2026-12-16 is a Wednesday, 2026-12-20 a Sunday
const WED = '2026-12-16'
const SUN = '2026-12-20'
const SAT = '2026-12-19'
const busy = (ids: string[], date: string, bookings: Booking[] = []) => buildGroupBusy(ids, date, date, bookings, 'ru')

const other: Booking = {
  id: 'bk-x',
  spaceId: 'sp-mangal',
  date: WED,
  start: '21:00',
  end: '22:00',
  groupIds: ['g-p221'],
  groupNames: ['3F-1'],
  activity: 'bbq',
  bookedById: 'u-other',
  bookedBy: 'Омаров Н.',
  createdAt: '',
}

describe('group clash check', () => {
  it('a lesson during the day is a warning', () => {
    const r = findConflicts({ date: WED, start: '12:00', end: '13:00', groupIds: ['g-p221'] }, busy(['g-p221'], WED))
    expect(r.warnings.map((w) => w.kind)).toContain('lesson')
    expect(r.blocking).toHaveLength(0)
  })

  it('the extra lesson until 17:00 on Wednesday is found for 2D-1', () => {
    const r = findConflicts({ date: WED, start: '16:30', end: '17:30', groupIds: ['g-is231'] }, busy(['g-is231'], WED))
    expect(r.warnings).toEqual([expect.objectContaining({ kind: 'extra', end: '17:00' })])
  })

  it('evening etudes on school days and Sunday, none on Saturday', () => {
    const slot = { start: '19:00', end: '20:30', groupIds: ['g-p222'] }
    const etudes = (date: string) => findConflicts({ ...slot, date }, busy(['g-p222'], date)).warnings.filter((w) => w.kind === 'etude')
    expect(etudes(WED)).toHaveLength(2)
    expect(etudes(SUN)).toHaveLength(2)
    expect(findConflicts({ ...slot, date: SAT }, busy(['g-p222'], SAT)).warnings).toHaveLength(0)
  })

  it('girls and boys of one group can each have an evening in their own dormitory', () => {
    // 3F-1 has the Kazakh room in the girls' dorm; the boys of 3F-1 can still have the game room
    const girls: Booking = { ...other, id: 'bk-g', spaceId: 'sp-kazakh', start: '21:00', end: '22:00' }
    const b = busy(['g-p221'], WED, [girls])
    const slot = { date: WED, start: '21:00', end: '22:00', groupIds: ['g-p221'] }
    expect(findConflicts({ ...slot, gender: 'male' }, b).blocking).toHaveLength(0)
    expect(findConflicts({ ...slot, gender: 'female' }, b).blocking).toHaveLength(1)
    // a space outside the dorms takes the whole group
    expect(findConflicts(slot, b).blocking).toHaveLength(1)
  })

  it('the 21:00 activity slot is free of lessons and etudes', () => {
    const r = findConflicts({ date: WED, start: '21:00', end: '22:30', groupIds: ['g-p221', 'g-vt241'] }, busy(['g-p221', 'g-vt241'], WED))
    expect(r.warnings).toHaveLength(0)
  })

  it('another booking of the same group blocks, of another group does not', () => {
    const slot = { date: WED, start: '21:30', end: '22:30' }
    expect(findConflicts({ ...slot, groupIds: ['g-p221'] }, busy(['g-p221'], WED, [other])).blocking).toHaveLength(1)
    expect(findConflicts({ ...slot, groupIds: ['g-p222'] }, busy(['g-p222'], WED, [other])).blocking).toHaveLength(0)
  })
})
