import { describe, expect, it } from 'vitest'
import { LUNCH, bellsFor, lunchBetween, pairTime } from '@/utils/bells'

describe('JIHC bell schedule', () => {
  it('every pair is two 45-minute halves with a 5-minute gap', () => {
    for (const course of [2, 3] as const) {
      for (const b of bellsFor(course).filter((x) => x.kind === 'lesson')) {
        expect(b.halves).toHaveLength(2)
        const [a, c] = b.halves
        expect(mins(a.end) - mins(a.start)).toBe(45)
        expect(mins(c.end) - mins(c.start)).toBe(45)
        expect(mins(c.start) - mins(a.end)).toBe(5)
      }
    }
  })

  it('matches the college times for 2nd–3rd year', () => {
    expect(bellsFor(3).map((b) => pairTime(b))).toEqual([
      '08:30–09:15 · 09:20–10:05',
      '10:20–11:05 · 11:10–11:55',
      '12:00–12:45 · 12:50–13:35',
      '14:35–15:20 · 15:25–16:10',
      '16:15–17:00',
      '17:05–17:50',
    ])
  })

  it('1st year has lunch inside the 3rd pair', () => {
    const third = bellsFor(1)[2]
    expect(third.lunch).toEqual({ start: '12:50', end: '13:35' })
    expect(pairTime(third)).toBe('12:00–12:45 · 13:40–14:25')
    expect(third.end).toBe('14:25')
  })

  it('2nd–3rd year lunch falls between the 3rd and 4th pair', () => {
    expect(LUNCH[2]).toEqual(LUNCH[3])
    expect(lunchBetween(3, '13:35', '14:35')).toEqual({ start: '13:40', end: '14:25' })
    expect(lunchBetween(1, '13:35', '14:35')).toBeUndefined()
    expect(lunchBetween(undefined, '13:35', '14:35')).toBeUndefined()
  })

  it('the extra lesson and the elective are single slots', () => {
    const b = bellsFor(2)
    expect(b[4]).toMatchObject({ pair: 5, kind: 'extra', start: '16:15', end: '17:00' })
    expect(b[5]).toMatchObject({ pair: 6, kind: 'elective', start: '17:05', end: '17:50' })
  })
})

function mins(t: string) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
