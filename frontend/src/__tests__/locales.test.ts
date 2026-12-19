import { describe, expect, it } from 'vitest'
import ru from '@/locales/ru'
import kz from '@/locales/kz'
import en from '@/locales/en'
import appRu from '@/locales/app.ru'
import appKz from '@/locales/app.kz'
import appEn from '@/locales/app.en'

function keys(o: unknown, prefix = ''): string[] {
  if (typeof o !== 'object' || o === null || Array.isArray(o)) return [prefix]
  return Object.entries(o).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
}

describe('translations', () => {
  it.each([
    ['landing', ru, kz, en],
    ['app', appRu, appKz, appEn],
  ])('%s: kz and en have exactly the ru keys', (_, r, k, e) => {
    const want = keys(r).sort()
    expect(keys(k).sort()).toEqual(want)
    expect(keys(e).sort()).toEqual(want)
  })

  it('no empty strings', () => {
    for (const d of [ru, kz, en, appRu, appKz, appEn]) {
      const empty = keys(d).filter((k) => k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], d) === '')
      expect(empty).toEqual([])
    }
  })
})
