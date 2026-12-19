import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Locale } from '@/types'
import { STORAGE_KEYS } from '@/services/config'
import ru, { type Dictionary } from './ru'
import kz from './kz'
import en from './en'

const dictionaries: Record<Locale, Dictionary> = { ru, kz, en }

export const localeLabels: Record<Locale, string> = { kz: 'KZ', ru: 'RU', en: 'EN' }
export const locales: Locale[] = ['kz', 'ru', 'en']

interface I18nValue {
  locale: Locale
  t: Dictionary
  setLocale: (l: Locale) => void
}

const I18nContext = createContext<I18nValue | null>(null)

function initialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEYS.locale) as Locale | null
  return saved && saved in dictionaries ? saved : 'ru'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    localStorage.setItem(STORAGE_KEYS.locale, l)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale === 'kz' ? 'kk' : locale
  }, [locale])

  const value = useMemo(() => ({ locale, t: dictionaries[locale], setLocale }), [locale, setLocale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}

/** The language, or undefined outside the provider; data hooks refetch when it changes */
// eslint-disable-next-line react-refresh/only-export-components
export function useLocaleKey() {
  return useContext(I18nContext)?.locale
}
