/**
 * Weekly plan of evening activities (after the second etude, until lights-out).
 * A tutor plans each evening of the group: in the etude classroom, or in a space,
 * in which case the booking is made together with the plan.
 */
import type { Booking, PlanInput, PlannedActivity } from '@/types'
import { api, ApiError } from './api/client'
import { STORAGE_KEYS, USE_MOCKS, currentLocale } from './config'
import { spacesService, validateBooking } from './spaces.service'
import { groups } from '@/mocks/data'
import { seedPlan } from '@/mocks/activities'
import { overlaps } from '@/utils/conflicts'
import { sleep } from '@/utils'

/** activities start after the second etude ends */
export const EVENING_START = '21:00'

export interface ActivitiesService {
  /** the plan of one group, with the group's bookings made outside the plan */
  getPlan(q: { groupId: string; from: string; to: string }): Promise<PlannedActivity[]>
  /** 403 for students; 409 when the group already has something then; books the space when place is 'space' */
  planActivity(input: PlanInput): Promise<PlannedActivity>
  /** also cancels the booking made for it */
  removeActivity(id: string): Promise<void>
}

const httpActivities: ActivitiesService = {
  getPlan: (q) => api.get('/activities', q),
  planActivity: (input) => api.post('/activities', input),
  removeActivity: (id) => api.delete(`/activities/${id}`),
}

/* ---------------- Mock ---------------- */

const msg = (ru: string, kz: string, en: string) => ({ ru, kz, en })[currentLocale()]

function me() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session) ?? sessionStorage.getItem(STORAGE_KEYS.session)
    const u = raw ? JSON.parse(raw).user : null
    return u ? { id: u.id as string, role: u.role as string, name: `${u.lastName} ${u.firstName[0]}.` } : null
  } catch {
    return null
  }
}

let store: PlannedActivity[] | null = null
const plan = () => (store ??= seedPlan())

/** for tests */
export function resetMockPlan() {
  store = null
}

/** a booking of the group that nobody planned, shown in the plan as it is */
const fromBooking = (b: Booking, groupId: string): PlannedActivity => ({
  id: `bk:${b.id}`,
  groupId,
  groupName: b.groupNames[b.groupIds.indexOf(groupId)] ?? groupId,
  date: b.date,
  start: b.start,
  end: b.end,
  activity: b.activity,
  place: 'space',
  spaceId: b.spaceId,
  bookingId: b.id,
  note: b.note,
  plannedById: b.bookedById,
  plannedBy: b.bookedBy,
})

const hidden = { place: 'space' as const, plannedById: '', plannedBy: '' }

const mockActivities: ActivitiesService = {
  async getPlan({ groupId, from, to }) {
    const [bookings, busy] = await Promise.all([
      spacesService.getBookings({ from, to }),
      spacesService.getGroupBusy({ groupIds: [groupId], from, to }),
    ])
    const own = plan().filter((p) => p.groupId === groupId && p.date >= from && p.date <= to)
    const linked = new Set(
      plan()
        .map((p) => p.bookingId)
        .filter(Boolean),
    )
    // bookings of the group made outside the plan; one in the other dormitory shows as busy, without the room
    const extra = busy
      .filter((b) => b.kind === 'booking' && !linked.has(b.bookingId))
      .map((b) => {
        const full = bookings.find((x) => x.id === b.bookingId)
        return full
          ? fromBooking(full, groupId)
          : ({
              ...hidden,
              id: `bk:${b.bookingId}`,
              groupId,
              groupName: b.groupName,
              date: b.date,
              start: b.start,
              end: b.end,
              activity: b.title,
              bookingId: b.bookingId,
            } as PlannedActivity)
      })
    return [...own, ...extra].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
  },

  async planActivity(input) {
    await sleep(250)
    const user = me()
    if (!user || user.role === 'student') {
      throw new ApiError(
        403,
        'FORBIDDEN',
        msg('Планируют тьюторы и кураторы', 'Тьюторлар мен кураторлар жоспарлайды', 'Tutors and curators plan'),
      )
    }
    const problem = validateBooking({ ...input, groupIds: [input.groupId] })
    if (problem) throw new ApiError(422, 'VALIDATION_ERROR', problem)
    const current = await mockActivities.getPlan({ groupId: input.groupId, from: input.date, to: input.date })
    const clash = current.find((p) => overlaps(p, input))
    if (clash) {
      throw new ApiError(
        409,
        'GROUP_BUSY',
        msg(
          `В это время у группы уже есть активити (${clash.start}–${clash.end})`,
          `Бұл уақытта топтың белсенділігі бар (${clash.start}–${clash.end})`,
          `The group already has an activity then (${clash.start}–${clash.end})`,
        ),
      )
    }
    if (input.place === 'space' && !input.spaceId) {
      throw new ApiError(422, 'VALIDATION_ERROR', msg('Выберите помещение', 'Орынды таңдаңыз', 'Choose a space'))
    }
    // the space is booked first: if it is taken, nothing is planned
    const booking =
      input.place === 'space'
        ? await spacesService.createBooking({
            spaceId: input.spaceId!,
            date: input.date,
            start: input.start,
            end: input.end,
            groupIds: [input.groupId],
            activity: input.activity,
            note: input.note,
          })
        : undefined
    const created: PlannedActivity = {
      ...input,
      spaceId: input.place === 'space' ? input.spaceId : undefined,
      id: `pa-${Date.now()}`,
      groupName: groups.find((g) => g.id === input.groupId)?.name ?? input.groupId,
      bookingId: booking?.id,
      plannedById: user.id,
      plannedBy: user.name,
    }
    plan().push(created)
    return created
  },

  async removeActivity(id) {
    await sleep(200)
    const user = me()
    if (id.startsWith('bk:')) return spacesService.cancelBooking(id.slice(3))
    const i = plan().findIndex((p) => p.id === id)
    if (i < 0) return
    const item = plan()[i]
    if (user?.role !== 'admin' && item.plannedById !== user?.id) {
      throw new ApiError(
        403,
        'FORBIDDEN',
        msg('Удалить можно только свой план', 'Тек өз жоспарыңызды өшіруге болады', 'You can remove only your own plan'),
      )
    }
    if (item.bookingId) await spacesService.cancelBooking(item.bookingId)
    plan().splice(i, 1)
  },
}

export const activitiesService: ActivitiesService = USE_MOCKS ? mockActivities : httpActivities
