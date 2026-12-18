import { clockNow } from '@/utils/clock'
import { useEffect, useState } from 'react'

/** Re-renders every `intervalMs` so "current lesson" highlighting stays live */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => clockNow())
  useEffect(() => {
    const id = setInterval(() => setNow(clockNow()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatches(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return matches
}
