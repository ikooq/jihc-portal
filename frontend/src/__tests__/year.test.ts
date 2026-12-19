import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Role } from '@/types'
import { demoUsers, groups } from '@/mocks/data'
import { STORAGE_KEYS } from '@/services/config'
import { academicYear, nextGroupName, resetMockYear, yearService } from '@/services/year.service'
import { resetMockBookings, spacesService } from '@/services/spaces.service'
import { activitiesService, resetMockPlan } from '@/services/activities.service'

const signIn = (role: Role) =>
  sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ user: demoUsers[role as 'student'], accessToken: 'demo', isDemo: true }))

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

describe('new academic year', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // the summer after graduation: the move is open
    vi.setSystemTime(new Date(2027, 6, 1, 12, 0))
    sessionStorage.clear()
    localStorage.clear()
    resetMockYear()
    resetMockBookings()
    resetMockPlan()
  })
  afterEach(() => vi.useRealTimers())

  it('the year starts on 1 September and the name follows the course', () => {
    expect(academicYear(new Date(2026, 11, 16))).toEqual({ from: '2026–2027', to: '2027–2028', open: false, opensOn: '2027-06-01' })
    expect(academicYear(new Date(2027, 4, 31))).toMatchObject({ to: '2027–2028', open: false })
    expect(academicYear(new Date(2027, 5, 1))).toMatchObject({ from: '2026–2027', to: '2027–2028', open: true })
    expect(academicYear(new Date(2027, 8, 30))).toMatchObject({ to: '2027–2028', open: true })
    expect(academicYear(new Date(2027, 9, 1))).toMatchObject({ to: '2028–2029', open: false, opensOn: '2028-06-01' })
    expect(nextGroupName('1F-2', 1)).toBe('2F-2')
  })

  it('groups move up, the third course graduates to the archive, students keep their group id', async () => {
    signIn('admin')
    const preview = await run(yearService.getPreview())
    expect(preview.groups.find((g) => g.name === '1F-2')).toMatchObject({ nextName: '2F-2', nextCourse: 2, graduates: false })
    expect(preview.groups.find((g) => g.name === '3F-1')).toMatchObject({ graduates: true, nextCourse: 3 })
    const r = await run(yearService.applyTransition())
    expect(r.graduated).toEqual(['3F-1', '3F-2'])
    expect(r.moved).toContainEqual({ from: '2D-1', to: '3D-1' })
    expect(groups.every((g) => g.course <= 3)).toBe(true)
    expect(r.moved).toContainEqual({ from: '1F-2', to: '2F-2' })
    expect(groups.find((g) => g.id === 'g-vt241')).toMatchObject({ name: '2F-2', course: 2 })
    expect(groups.some((g) => g.id === 'g-p221')).toBe(false)
    const after = await run(yearService.getPreview())
    expect(after.done).toBe(true)
    expect(after.archived).toEqual([
      { name: '3F-1', year: '2026–2027' },
      { name: '3F-2', year: '2026–2027' },
    ])
  })

  it('bookings and the plan show the new names', async () => {
    signIn('admin')
    await run(yearService.applyTransition())
    const week = { from: '2027-06-28', to: '2027-07-04' }
    const names = (await run(spacesService.getBookings(week))).flatMap((b) => b.groupNames)
    expect(names).toContain('2F-2')
    expect(names).not.toContain('1F-2')
    const plan = await run(activitiesService.getPlan({ groupId: 'g-vt241', ...week }))
    expect(plan.every((p) => p.groupName === '2F-2')).toBe(true)
  })

  it('only once a year and only by the administration', async () => {
    signIn('teacher')
    await expect(run(yearService.applyTransition())).rejects.toMatchObject({ status: 403 })
    signIn('admin')
    await run(yearService.applyTransition())
    await expect(run(yearService.applyTransition())).rejects.toMatchObject({ status: 409 })
  })

  it('in the middle of the year the move is closed', async () => {
    vi.setSystemTime(new Date(2026, 11, 16, 12, 0))
    signIn('admin')
    expect(await run(yearService.getPreview())).toMatchObject({ open: false, opensOn: '2027-06-01', toYear: '2027–2028' })
    await expect(run(yearService.applyTransition())).rejects.toMatchObject({ status: 409, code: 'OUT_OF_SEASON' })
  })
})
