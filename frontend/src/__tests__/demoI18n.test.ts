import { afterEach, describe, expect, it } from 'vitest'
import { announcements, buildLessons, events, groups, notifications, studentSubjects, subjects } from '@/mocks/data'
import { spaces } from '@/mocks/spaces'
import { seedPlan } from '@/mocks/activities'
import { seedLife } from '@/mocks/life'
import { buildAttendance, buildStudentGrades } from '@/services/mock/grades.mock'
import { localizeDemo, toLatin, translateDemo } from '@/mocks/demoI18n'
import { STORAGE_KEYS } from '@/services/config'
import { contentService } from '@/services/content.service'

const CYRILLIC = /[\u0400-\u04FF]/
const setLocale = (l: string) => localStorage.setItem(STORAGE_KEYS.locale, l)

/** everything the demo shows on screen */
const demo = () => ({
  groups,
  subjects,
  studentSubjects,
  announcements,
  events,
  notifications,
  spaces,
  plan: seedPlan(),
  life: seedLife(),
  lessons: buildLessons('student', new Date(2026, 11, 14), 7),
  teacherLessons: buildLessons('teacher', new Date(2026, 11, 14), 7),
  grades: buildStudentGrades('sem-1'),
  attendance: buildAttendance(),
})

describe('demo data in Kazakh and English', () => {
  afterEach(() => localStorage.clear())

  it('Russian stays as it is', () => {
    setLocale('ru')
    const d = demo()
    expect(localizeDemo(d)).toBe(d)
  })

  it('nothing Russian is left in English', () => {
    setLocale('en')
    const json = JSON.stringify(localizeDemo(demo()))
    const left = json.match(/"[^"]*[\u0400-\u04FF][^"]*"/g) ?? []
    expect(left).toEqual([])
  })

  it('subjects, news and rooms are in Kazakh; names keep their letters', () => {
    setLocale('kz')
    const d = localizeDemo(demo())
    expect(d.subjects.map((s) => s.name)).toContain('Деректер қоры')
    expect(d.spaces.find((s) => s.id === 'sp-b-field')?.name).toBe('Футбол алаңы')
    expect(d.announcements[0].title).toBe('Аралық аттестация кестесі өзгерді')
    expect(d.studentSubjects[0].teacher).toBe('Жумабеков Е.С.')
  })

  it('numbers inside labels are kept', () => {
    expect(translateDemo('Лаб. 3', 'en')).toBe('Lab 3')
    expect(translateDemo('Лабораторная работа №4', 'en')).toBe('Lab work No. 4')
    expect(translateDemo('Тест №2', 'kz')).toBe('№2 тест')
    expect(translateDemo('2026–2027, I семестр', 'en')).toBe('2026–2027, semester I')
  })

  it('people are written in Latin letters in English', () => {
    expect(toLatin('Жумабеков Е.С.')).toBe('Zhumabekov E.S.')
    expect(toLatin('Мухамедиева Әсел')).toBe('Mukhamedieva Asel')
    expect(CYRILLIC.test(translateDemo('Ахметова А.', 'en', 'plannedBy'))).toBe(false)
  })

  it('search finds the words shown in the chosen language', async () => {
    setLocale('en')
    const found = await contentService.getAnnouncements({ search: 'exam' })
    expect(found.map((a) => a.title)).toContain('Change to the midterm exam schedule')
  })
})
