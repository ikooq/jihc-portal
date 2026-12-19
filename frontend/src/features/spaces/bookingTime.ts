import { BOOKING_CLOSE, BOOKING_OPEN } from '@/services/spaces.service'
import { minutesOf } from '@/utils'

/** "21:05" from minutes since midnight */
export const toHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

/** Times on a 15-minute step inside the booking window, for the time selects */
export const bookingTimes: string[] = []
for (let m = minutesOf(BOOKING_OPEN); m <= minutesOf(BOOKING_CLOSE); m += 15) bookingTimes.push(toHHMM(m))
