import { useCallback, useEffect, useLayoutEffect, useRef, useState, type DependencyList } from 'react'
import { useLocaleKey } from '@/locales'

export interface AsyncState<T> {
  data: T | undefined
  loading: boolean
  error: Error | null
  reload: () => void
  setData: (updater: T | ((prev: T | undefined) => T)) => void
}

/**
 * Minimal data-fetching hook. Pages call services through it,
 * so swapping mocks for the real API never touches the UI.
 * Data is fetched again when the language changes: the API answers in the user's language.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList): AsyncState<T> {
  const [data, setDataState] = useState<T>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [tick, setTick] = useState(0)
  const locale = useLocaleKey()
  const fnRef = useRef(fn)
  useLayoutEffect(() => {
    fnRef.current = fn
  })

  useEffect(() => {
    let alive = true
    // a new request has to show loading at once: this effect is the fetch itself
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(null)
    fnRef
      .current()
      .then((d) => alive && setDataState(d))
      .catch((e: unknown) => alive && setError(e instanceof Error ? e : new Error(String(e))))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, locale])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  const setData = useCallback((u: T | ((prev: T | undefined) => T)) => {
    setDataState((prev) => (typeof u === 'function' ? (u as (p: T | undefined) => T)(prev) : u))
  }, [])

  return { data, loading, error, reload, setData }
}
