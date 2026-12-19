/**
 * Moving to a new academic year: every group goes up a course and its name follows (1F-2 → 2F-2).
 * Students study three courses: groups in the third course graduate and go to the archive. Students keep their ids, so grades and attendance stay with them.
 */
import { withDemoLanguage } from '@/mocks/demoI18n'
import type { Group, YearGroup, YearPreview, YearResult } from '@/types'
import { api, ApiError } from './api/client'
import { USE_MOCKS } from './config'
import { groups } from '@/mocks/data'
import { renameMockGroup } from './spaces.service'
import { renamePlanGroup } from '@/mocks/planStore'
import { localized as msg, sessionUser as me } from '@/mocks/mockSession'
import { clockNow } from '@/utils/clock'
import { sleep } from '@/utils'

export interface YearService {
  getPreview(): Promise<YearPreview>
  /** third-course groups graduate; all the others move up a course */
  applyTransition(): Promise<YearResult>
}

const httpYear: YearService = {
  getPreview: () => api.get('/academic-year/transition'),
  applyTransition: () => api.post('/academic-year/transition', {}),
}

/**
 * Groups are moved between the graduation and the start of studies: 1 June – 30 September.
 * The year moved to starts in the September of that summer (summer 2027: 2026–2027 → 2027–2028).
 * Outside the window it names the next one: in December 2026 the move to 2027–2028 opens on 1 June 2027.
 */
export function academicYear(d: Date) {
  const m = d.getMonth()
  const y = m >= 9 ? d.getFullYear() + 1 : d.getFullYear()
  return { from: `${y - 1}–${y}`, to: `${y}–${y + 1}`, open: m >= 5 && m <= 8, opensOn: `${y}-06-01` }
}

/** Studies last three courses: there is no fourth */
export const FINAL_COURSE = 3

/** 1F-2 in the next course is 2F-2 */
export const nextGroupName = (name: string, course: number) => name.replace(/^\d+/, String(course + 1))

const original = groups.map((g) => ({ ...g }))
let doneFor: string | null = null
let archived: { name: string; year: string }[] = []

/** for tests: the demo groups as they were */
export function resetMockYear() {
  groups.splice(0, groups.length, ...original.map((g) => ({ ...g })))
  doneFor = null
  archived = []
}

const graduates = (g: Group) => g.course >= FINAL_COURSE

const row = (g: Group): YearGroup => ({
  groupId: g.id,
  name: g.name,
  specialty: g.specialty,
  course: g.course,
  studentsCount: g.studentsCount,
  graduates: graduates(g),
  nextName: graduates(g) ? g.name : nextGroupName(g.name, g.course),
  nextCourse: graduates(g) ? g.course : g.course + 1,
})

const mockYear: YearService = {
  async getPreview() {
    await sleep(300)
    const y = academicYear(clockNow())
    return {
      fromYear: y.from,
      toYear: y.to,
      open: y.open,
      opensOn: y.opensOn,
      groups: groups.map(row),
      done: doneFor === y.to,
      archived: [...archived],
    }
  },
  async applyTransition() {
    await sleep(600)
    if (me()?.role !== 'admin') {
      throw new ApiError(
        403,
        'FORBIDDEN',
        msg('Переход делает администрация', 'Көшуді әкімшілік жасайды', 'Only the administration does this'),
      )
    }
    const y = academicYear(clockNow())
    if (!y.open) {
      throw new ApiError(
        409,
        'OUT_OF_SEASON',
        msg(
          'Группы переводят с 1 июня по 30 сентября',
          'Топтар 1 маусымнан 30 қыркүйекке дейін ауыстырылады',
          'Groups are moved from 1 June to 30 September',
        ),
      )
    }
    if (doneFor === y.to) {
      throw new ApiError(
        409,
        'ALREADY_DONE',
        msg(`Переход на ${y.to} уже выполнен`, `${y.to} жылына көшу орындалған`, `The move to ${y.to} is already done`),
      )
    }
    const result: YearResult = { toYear: y.to, moved: [], graduated: [] }
    for (const g of [...groups]) {
      if (graduates(g)) {
        groups.splice(groups.indexOf(g), 1)
        archived.push({ name: g.name, year: y.from })
        result.graduated.push(g.name)
      } else {
        const to = nextGroupName(g.name, g.course)
        result.moved.push({ from: g.name, to })
        g.name = to
        g.course += 1
        renameMockGroup(g.id, to)
        renamePlanGroup(g.id, to)
      }
    }
    doneFor = y.to
    return result
  },
}

export const yearService: YearService = USE_MOCKS ? withDemoLanguage(mockYear) : httpYear
