/**
 * JIHC bell schedule, as the college runs it.
 * A pair is two 45-minute halves. Lunch differs by course:
 * 1st year eat at 12:50–13:35 (inside the 3rd pair), 2nd–3rd years at 13:40–14:25
 * (between the 3rd and 4th pair). 16:15–17:00 is an extra lesson some groups have
 * (usually on Wednesday), 17:05–17:50 is the elective slot.
 * Will move to GET /schedule/bells?course= once the backend provides it.
 */

export type Course = 1 | 2 | 3
export type BellKind = 'lesson' | 'extra' | 'elective'

export interface Span {
  start: string
  end: string
}

export interface Bell extends Span {
  pair: number
  kind: BellKind
  halves: Span[]
  /** lunch that falls between the two halves of this pair */
  lunch?: Span
}

const s = (start: string, end: string): Span => ({ start, end })

export const LUNCH: Record<Course, Span> = {
  1: s('12:50', '13:35'),
  2: s('13:40', '14:25'),
  3: s('13:40', '14:25'),
}

export function bellsFor(course: Course): Bell[] {
  const first = course === 1
  const raw: Omit<Bell, 'start' | 'end'>[] = [
    { pair: 1, kind: 'lesson', halves: [s('08:30', '09:15'), s('09:20', '10:05')] },
    { pair: 2, kind: 'lesson', halves: [s('10:20', '11:05'), s('11:10', '11:55')] },
    first
      ? { pair: 3, kind: 'lesson', halves: [s('12:00', '12:45'), s('13:40', '14:25')], lunch: LUNCH[1] }
      : { pair: 3, kind: 'lesson', halves: [s('12:00', '12:45'), s('12:50', '13:35')] },
    { pair: 4, kind: 'lesson', halves: [s('14:35', '15:20'), s('15:25', '16:10')] },
    { pair: 5, kind: 'extra', halves: [s('16:15', '17:00')] },
    { pair: 6, kind: 'elective', halves: [s('17:05', '17:50')] },
  ]
  return raw.map((b) => ({ ...b, start: b.halves[0].start, end: b.halves[b.halves.length - 1].end }))
}

/** Lunch that falls in the gap between two lessons, if any */
export function lunchBetween(course: number | undefined, prevEnd: string, nextStart: string): Span | undefined {
  if (!course) return undefined
  const l = LUNCH[course as Course]
  return l && l.start >= prevEnd && l.end <= nextStart ? l : undefined
}

/** Default (2nd–3rd year) bells, for places that do not know the course */
export const bells = bellsFor(2)

/** "08:30–09:15 · 09:20–10:05" when the halves are known */
export function pairTime(l: { start: string; end: string; halves?: Span[] }) {
  return l.halves?.length ? l.halves.map((h) => `${h.start}–${h.end}`).join(' · ') : `${l.start}–${l.end}`
}
