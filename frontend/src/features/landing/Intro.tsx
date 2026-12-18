import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { JIHC_MARK_PATHS } from '@/components/shared/brandMark'

/**
 * Opening logo animation, played once per browser session on the landing page.
 * Precise and calm, every move on a smooth ease, nothing bounces:
 * 1. The core comes into focus in the centre.
 * 2. Each orbit traces itself along its own circle; the satellite dot rides
 *    the tip of the line and stops exactly where it belongs in the logo.
 * 3. The mark glides aside and "JIHC Portal" slides out from under a mask.
 * 4. Everything lifts and fades into the page.
 * Click, Esc or any key skips it. Reduced motion never shows it.
 */

const KEY = 'jihc.intro.seen'

/** smooth, decisive curves */
const OUT = [0.16, 1, 0.3, 1] as const // expo out
const IN_OUT = [0.65, 0, 0.35, 1] as const // cubic in-out

/**
 * Orbit geometry, measured from the official vector logo (0..100 space).
 * Each orbit is its own circle: centre, radius, start angle and clockwise sweep.
 * `head` is the satellite that sits right after the orbit's end.
 */
const ORBITS = [
  { path: 2, cx: 49.97, cy: 50.39, r: 44.8, width: 24, from: 112, sweep: 160, head: 0, headAt: 287, delay: 0.35 },
  { path: 3, cx: 57.62, cy: 56.75, r: 37.1, width: 30, from: 221, sweep: 231, head: null, headAt: 0, delay: 0.47 },
  { path: 4, cx: 50.27, cy: 56.03, r: 25.9, width: 20, from: 327, sweep: 215, head: 5, headAt: 206, delay: 0.59 },
] as const
const CORE = 1
/** the satellite that sits just before the outer orbit's start */
const TAIL = 6
const DRAW = 1.15

const T = { word: 1.75, leave: 3.25 }

/** dev-only slow motion for reviewing the choreography: /?introSlow=10 */
const S = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('introSlow')) || 1 : 1

export function useIntro() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY)
    } catch {
      return false
    }
  })
  const done = useCallback(() => {
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* private mode: just close */
    }
    setShow(false)
  }, [])
  return { visible: show && !reduce, done }
}

export function Intro({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState(0) // 0 mark, 1 wordmark, 2 leave

  useEffect(() => {
    if (!visible) return
    const timers = [setTimeout(() => setPhase(1), T.word * 1000 * S), setTimeout(() => setPhase(2), T.leave * 1000 * S)]
    const skip = () => setPhase(2)
    window.addEventListener('keydown', skip)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown', skip)
      document.documentElement.style.overflow = ''
    }
  }, [visible])

  useEffect(() => {
    if (phase === 2) onDone()
  }, [phase, onDone])

  return (
    <AnimatePresence>
      {visible && phase < 2 && (
        <motion.div
          key="intro"
          aria-hidden
          onClick={() => setPhase(2)}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-white"
          exit={{ opacity: 0 }}
          transition={{ duration: (0.6) * S, delay: (0.15) * S, ease: IN_OUT }}
        >
          <motion.div
            className="relative flex items-center"
            exit={{ y: -18, opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: (0.45) * S, ease: IN_OUT }}
          >
            <svg viewBox="-2 -2 104 104" className="size-[84px] shrink-0 overflow-visible md:size-[120px]">
              <defs>
                {ORBITS.map((o) => (
                  <mask key={o.path} id={`intro-orbit-${o.path}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">
                    <motion.circle
                      cx={o.cx}
                      cy={o.cy}
                      r={o.r}
                      fill="none"
                      stroke="#fff"
                      strokeWidth={o.width}
                      strokeLinecap="round"
                      transform={`rotate(${o.from - 8} ${o.cx} ${o.cy})`}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: (o.sweep + 16) / 360 }}
                      transition={{ duration: (DRAW) * S, delay: (o.delay) * S, ease: IN_OUT }}
                    />
                  </mask>
                ))}
              </defs>

              <g fill="#0077FF">
                {/* core comes into focus */}
                <motion.path
                  d={JIHC_MARK_PATHS[CORE]}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  initial={{ scale: 0.3, opacity: 0, filter: 'blur(6px)' }}
                  animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                  transition={{ duration: (0.7) * S, ease: OUT }}
                />

                {/* orbits trace along their own circles */}
                {ORBITS.map((o) => (
                  <path key={o.path} d={JIHC_MARK_PATHS[o.path]} mask={`url(#intro-orbit-${o.path})`} />
                ))}

                {/* the tail dot marks where the outer orbit starts */}
                <motion.path
                  d={JIHC_MARK_PATHS[TAIL]}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: (0.45) * S, delay: (ORBITS[0].delay - 0.05) * S, ease: OUT }}
                />

                {/* head dots ride the tip of their orbit and stop exactly in place */}
                {ORBITS.filter((o) => o.head !== null).map((o) => (
                  <motion.g
                    key={o.path}
                    style={{ transformBox: 'view-box', transformOrigin: `${o.cx}px ${o.cy}px` }}
                    initial={{ rotate: -(o.headAt - o.from + (o.headAt < o.from ? 360 : 0)), opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ rotate: { duration: (DRAW) * S, delay: (o.delay) * S, ease: IN_OUT }, opacity: { duration: (0.2) * S, delay: (o.delay) * S } }}
                  >
                    <path d={JIHC_MARK_PATHS[o.head as number]} />
                  </motion.g>
                ))}
              </g>
            </svg>

            {/* wordmark opens beside the mark */}
            <motion.div
              className="overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: phase >= 1 ? 'auto' : 0 }}
              transition={{ duration: (0.9) * S, ease: IN_OUT }}
            >
              <div className="pl-4 whitespace-nowrap md:pl-6">
                <div className="overflow-hidden pb-[0.06em]">
                  <motion.p
                    className="text-[36px] leading-none font-semibold tracking-[-0.045em] text-ink md:text-[60px]"
                    initial={{ y: '105%' }}
                    animate={phase >= 1 ? { y: '0%' } : {}}
                    transition={{ duration: (0.9) * S, delay: (0.15) * S, ease: OUT }}
                  >
                    JIHC <span className="font-medium text-muted">Portal</span>
                  </motion.p>
                </div>
                <div className="mt-2 overflow-hidden">
                  <motion.p
                    className="text-[12px] font-medium text-muted md:text-[14.5px]"
                    initial={{ y: '110%' }}
                    animate={phase >= 1 ? { y: '0%' } : {}}
                    transition={{ duration: (0.8) * S, delay: (0.32) * S, ease: OUT }}
                  >
                    Jambyl Innovation High College
                  </motion.p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
