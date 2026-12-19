/**
 * Spaces catalogue and room bookings.
 * Who sees which dormitory is decided by the backend from the signed-in user;
 * the mock only imitates that rule with the demo session.
 */
import type { Booking, BookingInput, Gender, GroupBusy, Role, Space } from '@/types'
import { api, ApiError } from './api/client'
import { STORAGE_KEYS, USE_MOCKS, currentLocale } from './config'
import { groups } from '@/mocks/data'
import { seedBookings, spaces } from '@/mocks/spaces'
import { buildGroupBusy } from '@/mocks/groupBusy'
import { findConflicts, overlaps } from '@/utils/conflicts'

export { overlaps }
import { minutesOf, sleep, toISODate } from '@/utils'
import { clockNow } from '@/utils/clock'

/** bookings run between the end of classes and lights-out */
export const BOOKING_OPEN = '08:00'
export const BOOKING_CLOSE = '22:30'
export const MAX_GROUPS = 2

export interface SpacesService {
  /** only the spaces this user may see: outdoor ones plus their own dormitory */
  getSpaces(): Promise<Space[]>
  getBookings(q: { from: string; to: string }): Promise<Booking[]>
  /** 409 BOOKING_CONFLICT when the space is taken at that time */
  createBooking(input: BookingInput): Promise<Booking>
  cancelBooking(id: string): Promise<void>
  /** lessons, etudes and bookings of these groups, for the clash check */
  getGroupBusy(q: { groupIds: string[]; from: string; to: string }): Promise<GroupBusy[]>
}

const httpSpaces: SpacesService = {
  getSpaces: () => api.get('/spaces'),
  getBookings: (q) => api.get('/bookings', q),
  createBooking: (input) => api.post('/bookings', input),
  cancelBooking: (id) => api.delete(`/bookings/${id}`),
  getGroupBusy: ({ groupIds, from, to }) => api.get('/groups/busy', { groupIds: groupIds.join(','), from, to }),
}

/* ---------------- Mock ---------------- */

interface Me {
  id: string
  role: Role
  gender?: Gender
  name: string
}

function me(): Me | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session) ?? sessionStorage.getItem(STORAGE_KEYS.session)
    const u = raw ? JSON.parse(raw).user : null
    return u ? { id: u.id, role: u.role, gender: u.gender, name: `${u.lastName} ${u.firstName[0]}.` } : null
  } catch {
    return null
  }
}

/** admin sees every space; everyone else sees outdoor spaces and their own dormitory */
export function visibleSpaces(all: Space[], user: Pick<Me, 'role' | 'gender'> | null): Space[] {
  if (user?.role === 'admin') return all
  return all.filter((s) => s.zone === 'outdoor' || (!!user?.gender && s.gender === user.gender))
}

const msg = (ru: string, kz: string, en: string) => ({ ru, kz, en })[currentLocale()]

let store: Booking[] | null = null
const bookings = () => (store ??= seedBookings())

/** for tests */
export function resetMockBookings() {
  store = null
}

const mockSpaces: SpacesService = {
  async getSpaces() {
    await sleep(250)
    return visibleSpaces(spaces, me())
  },
  async getBookings({ from, to }) {
    await sleep(200)
    const ids = new Set(visibleSpaces(spaces, me()).map((s) => s.id))
    return bookings()
      .filter((b) => ids.has(b.spaceId) && b.date >= from && b.date <= to)
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
  },
  async createBooking(input) {
    await sleep(350)
    const user = me()
    if (!user || user.role === 'student') {
      throw new ApiError(
        403,
        'FORBIDDEN',
        msg(
          'Бронировать могут кураторы и администрация',
          'Брондауды кураторлар мен әкімшілік жасай алады',
          'Only curators and administration can book',
        ),
      )
    }
    const space = visibleSpaces(spaces, user).find((s) => s.id === input.spaceId)
    if (!space) throw new ApiError(404, 'NOT_FOUND', msg('Помещение не найдено', 'Орын табылмады', 'Space not found'))
    const problem = validateBooking(input)
    if (problem) throw new ApiError(422, 'VALIDATION_ERROR', problem)
    const clash = bookings().find((b) => b.spaceId === input.spaceId && b.date === input.date && overlaps(b, input))
    if (clash) {
      throw new ApiError(
        409,
        'BOOKING_CONFLICT',
        msg(
          `Занято с ${clash.start} до ${clash.end} (${clash.groupNames.join(', ')})`,
          `${clash.start}–${clash.end} аралығы бос емес (${clash.groupNames.join(', ')})`,
          `Taken ${clash.start}–${clash.end} (${clash.groupNames.join(', ')})`,
        ),
      )
    }
    const busy = buildGroupBusy(input.groupIds, input.date, input.date, bookings(), currentLocale())
    const [taken] = findConflicts(input, busy).blocking
    if (taken) {
      throw new ApiError(
        409,
        'GROUP_BUSY',
        msg(
          `У группы ${taken.groupName} уже есть бронь ${taken.start}–${taken.end}`,
          `${taken.groupName} тобының ${taken.start}–${taken.end} брондауы бар`,
          `${taken.groupName} already has a booking ${taken.start}–${taken.end}`,
        ),
      )
    }
    const created: Booking = {
      ...input,
      id: `bk-${Date.now()}`,
      groupNames: input.groupIds.map((id) => groups.find((g) => g.id === id)?.name ?? id),
      bookedById: user.id,
      bookedBy: user.name,
      createdAt: new Date().toISOString(),
    }
    bookings().push(created)
    return created
  },
  async cancelBooking(id) {
    await sleep(250)
    const user = me()
    const i = bookings().findIndex((b) => b.id === id)
    if (i < 0) return
    if (user?.role !== 'admin' && bookings()[i].bookedById !== user?.id) {
      throw new ApiError(
        403,
        'FORBIDDEN',
        msg('Отменить можно только свою бронь', 'Тек өз брондауыңызды болдырмауға болады', 'You can cancel only your own booking'),
      )
    }
    bookings().splice(i, 1)
  },
  async getGroupBusy({ groupIds, from, to }) {
    await sleep(200)
    return buildGroupBusy(groupIds, from, to, bookings(), currentLocale())
  },
}

/** Checks the form before sending; the backend repeats them. Returns a message or null. */
export function validateBooking(b: Pick<BookingInput, 'date' | 'start' | 'end' | 'groupIds'>, now = clockNow()): string | null {
  if (!b.groupIds.length) return msg('Выберите группу', 'Топты таңдаңыз', 'Choose a group')
  if (b.groupIds.length > MAX_GROUPS) return msg('Не больше двух групп', 'Екі топтан артық емес', 'Two groups at most')
  if (minutesOf(b.end) <= minutesOf(b.start))
    return msg('Конец должен быть позже начала', 'Аяқталуы басталуынан кейін болуы керек', 'End must be after start')
  if (minutesOf(b.start) < minutesOf(BOOKING_OPEN) || minutesOf(b.end) > minutesOf(BOOKING_CLOSE))
    return msg(
      `Бронь возможна с ${BOOKING_OPEN} до ${BOOKING_CLOSE}`,
      `Брондау ${BOOKING_OPEN}–${BOOKING_CLOSE} аралығында`,
      `Bookings run ${BOOKING_OPEN}–${BOOKING_CLOSE}`,
    )
  const today = toISODate(now)
  const nowMin = now.getHours() * 60 + now.getMinutes()
  if (b.date < today || (b.date === today && minutesOf(b.start) < nowMin))
    return msg('Это время уже прошло', 'Бұл уақыт өтіп кетті', 'That time has passed')
  return null
}

export const spacesService: SpacesService = USE_MOCKS ? mockSpaces : httpSpaces
