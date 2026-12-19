import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Role, User } from '@/types'
import { demoUsers } from '@/mocks/data'
import { STORAGE_KEYS } from '@/services/config'
import { activitiesService, resetMockPlan } from '@/services/activities.service'
import { resetMockBookings, spacesService } from '@/services/spaces.service'

const signIn = (role: Role, gender: 'female' | 'male') =>
  sessionStorage.setItem(
    STORAGE_KEYS.session,
    JSON.stringify({ user: { ...(demoUsers[role as 'student'] as User), role, gender }, accessToken: 'demo', isDemo: true }),
  )

async function run<T>(p: Promise<T>) {
  const settled = p.then(
    (v) => ({ ok: true as const, v }),
    (e: unknown) => ({ ok: false as const, e }),
  )
  await vi.runAllTimersAsync()
  const r = await settled
  if (!r.ok) throw r.e
  return r.v
}

// Wednesday 16 Dec 2026, noon
const WED = '2026-12-16'
const WEEK = { from: '2026-12-14', to: '2026-12-20' }

describe('activity plan (mock)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 16, 12, 0))
    sessionStorage.clear()
    localStorage.clear()
    resetMockPlan()
    resetMockBookings()
  })
  afterEach(() => vi.useRealTimers())

  it('the plan mixes classroom evenings with bookings of the group', async () => {
    signIn('student', 'female')
    const plan = await run(activitiesService.getPlan({ groupId: 'g-p221', ...WEEK }))
    expect(plan.some((p) => p.place === 'classroom')).toBe(true)
    expect(plan.some((p) => p.place === 'space' && p.bookingId)).toBe(true)
    expect(plan.every((p) => p.groupId === 'g-p221')).toBe(true)
  })

  it('a student cannot plan', async () => {
    signIn('student', 'female')
    await expect(
      run(
        activitiesService.planActivity({ groupId: 'g-p221', date: WED, start: '21:00', end: '22:00', activity: 'tea', place: 'classroom' }),
      ),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('planning in a space books it, removing the plan frees it', async () => {
    signIn('teacher', 'male')
    const input = {
      groupId: 'g-vt241',
      date: WED,
      start: '21:00',
      end: '22:00',
      activity: 'study' as const,
      place: 'space' as const,
      spaceId: 'sp-b-study',
    }
    const p = await run(activitiesService.planActivity(input))
    expect(p.bookingId).toBeTruthy()
    let bookings = await run(spacesService.getBookings({ from: WED, to: WED }))
    expect(bookings.some((b) => b.id === p.bookingId && b.groupIds.includes('g-vt241'))).toBe(true)
    // the plan shows it once, not twice (plan item + its booking)
    const plan = await run(activitiesService.getPlan({ groupId: 'g-vt241', ...WEEK }))
    expect(plan.filter((x) => x.bookingId === p.bookingId)).toHaveLength(1)
    await run(activitiesService.removeActivity(p.id))
    bookings = await run(spacesService.getBookings({ from: WED, to: WED }))
    expect(bookings.some((b) => b.id === p.bookingId)).toBe(false)
  })

  it('a group gets one activity at a time; a taken space plans nothing', async () => {
    signIn('teacher', 'male')
    const base = { groupId: 'g-p222', date: WED, start: '21:00', end: '22:00', activity: 'cinema' as const }
    // 3F-2 already plays football on the field on Wednesday at 21:00
    await expect(run(activitiesService.planActivity({ ...base, place: 'classroom' }))).rejects.toMatchObject({ status: 409 })
    const before = await run(activitiesService.getPlan({ groupId: 'g-vt241', ...WEEK }))
    await expect(
      run(activitiesService.planActivity({ ...base, groupId: 'g-vt241', place: 'space', spaceId: 'sp-b-field' })),
    ).rejects.toMatchObject({ status: 409 })
    expect(await run(activitiesService.getPlan({ groupId: 'g-vt241', ...WEEK }))).toHaveLength(before.length)
  })
})
