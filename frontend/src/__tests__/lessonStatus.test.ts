import { describe, expect, it } from 'vitest'
import type { Lesson } from '@/types'
import { focusLesson, inLunch, lessonProgress, lessonStatus } from '@/features/schedule/lessonStatus'
import { bellsFor } from '@/utils/bells'

const DAY = '2026-12-17'
const at = (hhmm: string, date = DAY) => {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = hhmm.split(':').map(Number)
  return new Date(y, mo - 1, d, h, mi)
}

function lesson(pair: number, course: 1 | 2 | 3, extra: Partial<Lesson> = {}): Lesson {
  const b = bellsFor(course)[pair - 1]
  return {
    id: `l${pair}-${course}`,
    date: DAY,
    pair,
    start: b.start,
    end: b.end,
    halves: b.halves,
    lunch: b.lunch,
    course,
    subjectId: 's',
    subject: 'Subject',
    type: 'lecture',
    teacher: 'T',
    room: '1',
    groupId: 'g',
    groupName: 'G',
    ...extra,
  } as Lesson
}

describe('lesson status', () => {
  const day = [lesson(1, 3), lesson(2, 3), lesson(3, 3)]

  it('marks done, now and next by the clock', () => {
    const now = at('10:30')
    expect(lessonStatus(day[0], day, now)).toBe('done')
    expect(lessonStatus(day[1], day, now)).toBe('now')
    expect(lessonStatus(day[2], day, now)).toBe('next')
  })

  it('other days are done or upcoming', () => {
    expect(lessonStatus(day[0], day, at('08:00', '2026-12-18'))).toBe('done')
    expect(lessonStatus(day[0], day, at('20:00', '2026-12-16'))).toBe('upcoming')
  })

  it('1st year: shows lunch, not "now", during the lunch inside the 3rd pair', () => {
    const third = lesson(3, 1)
    expect(lessonStatus(third, [third], at('12:20'))).toBe('now')
    expect(lessonStatus(third, [third], at('13:00'))).toBe('lunch')
    expect(inLunch(third, at('13:35'))).toBe(false)
    expect(lessonStatus(third, [third], at('13:50'))).toBe('now')
  })

  it('focus card: running lesson, lunch, or the next one', () => {
    const third = lesson(3, 1)
    expect(focusLesson([third], at('12:10'))).toMatchObject({ running: true, lunch: false })
    expect(focusLesson([third], at('13:00'))).toMatchObject({ running: false, lunch: true })
    expect(focusLesson(day, at('11:58'))?.lesson.pair).toBe(3)
    expect(focusLesson(day, at('15:00'))).toBeNull()
  })

  it('skips cancelled lessons in the focus card', () => {
    const list = [lesson(2, 3, { cancelled: true } as Partial<Lesson>), lesson(3, 3)]
    expect(focusLesson(list, at('10:00'))?.lesson.pair).toBe(3)
  })

  it('progress stays within 0–100', () => {
    expect(lessonProgress(day[0], at('08:00'))).toBe(0)
    expect(Math.round(lessonProgress(day[0], at('09:17')))).toBe(49) // 47 of 95 minutes
    expect(lessonProgress(day[0], at('12:00'))).toBe(100)
  })
})
