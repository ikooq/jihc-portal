import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { JIHC_MARK_PATHS } from '@/components/shared/brandMark'
import { cn } from '@/utils'

/**
 * Opening logo animation, played once per browser session on the landing page.
 * The mark is built strictly one piece after another, from the centre out:
 *   centre dot (comes down from above) → inner orbit → its dot
 *   → middle orbit → its dot → outer orbit → its dot.
 * Each orbit draws along its own measured circle; each dot leaves the tip of
 * the orbit it belongs to and glides to its place. One smooth curve, no bounce.
 * Then "JIHC Portal" is typed out letter by letter, and to finish, the mark
 * flies to its own place in the site header while the white veil lifts: the
 * logo you just watched being built is the one the page starts with.
 * Click, Esc or any key skips it. Reduced motion never shows it.
 */

const KEY = 'jihc.intro.seen'

/** one curve for the whole piece: expo-out, decisive and soft at the end */
const EASE = [0.16, 1, 0.3, 1] as const
/** for drawing lines: starts gently, ends gently */
const DRAW_EASE = [0.45, 0, 0.15, 1] as const

/**
 * Geometry measured from the official vector logo (0..100 space).
 * Each orbit: its circle (centre, radius), where it starts and how far it sweeps
 * clockwise; then the dot that sits just past its end, and at what angle.
 */
const STEPS = [
  {
    orbit: 4,
    cx: 50.27,
    cy: 56.03,
    r: 25.9,
    width: 20,
    from: 327,
    sweep: 215,
    dot: 5,
    dotAt: 206,
  }, // inner
  {
    orbit: 3,
    cx: 57.62,
    cy: 56.75,
    r: 37.1,
    width: 30,
    from: 221,
    sweep: 231,
    dot: 6,
    dotAt: 109,
  }, // middle
  {
    orbit: 2,
    cx: 49.97,
    cy: 50.39,
    r: 44.8,
    width: 24,
    from: 112,
    sweep: 160,
    dot: 0,
    dotAt: 287,
  }, // outer
] as const
const CORE = 1
const CORE_AT = [51.17, 52.87] as const

/**
 * The centre dot's way in: it enters from above and winds in along a
 * spiral, one and a quarter turns, tightening into the centre.
 */
const SPIRAL = (() => {
  const n = 120
  const pts: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const r = 115 * Math.pow(1 - t, 1.6)
    const a = ((-90 + t * 450) * Math.PI) / 180
    pts.push([CORE_AT[0] + r * Math.cos(a), CORE_AT[1] + r * Math.sin(a)])
  }
  const len = [0]
  for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const total = len[n]
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
  /** point and travelled share of the path at progress p (0..1) */
  const at = (p: number) => {
    const f = Math.min(Math.max(p, 0), 1) * n
    const i = Math.min(Math.floor(f), n - 1)
    const k = f - i
    return {
      x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
      y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
      done: (len[i] + (len[i + 1] - len[i]) * k) / total,
    }
  }
  return { d, at, total }
})()
/** fast in, long soft landing */
const SPIRAL_EASE = [0.33, 0, 0.12, 1] as const
const TAIL = 0.22 // share of the path the trail covers

/** timeline, seconds */
const CORE_IN = 1.05
const START = 0.85 // first orbit begins as the core settles
const ORBIT = 0.42 // one orbit draws
const DOT = 0.32 // one dot glides out
const NEXT = 0.42 // from one orbit's start to the next one's
const BUILT = START + NEXT * 2 + ORBIT + DOT // the mark is complete
const T = { word: BUILT + 0.05, leave: BUILT + 1.6 }
/** the final flight into the header */
const FLY = 0.8

const WORD = 'JIHC Portal'
const TAGLINE = 'Jambyl Innovation High College'

/** dev-only slow motion for reviewing the choreography: /?introSlow=10 */
const S = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('introSlow')) || 1 : 1

function CoreArrival() {
  const p = useMotionValue(0)
  useEffect(() => {
    const run = animate(p, 1, { duration: CORE_IN * S, ease: SPIRAL_EASE })
    return () => run.stop()
  }, [p])
  const x = useTransform(p, (v) => SPIRAL.at(v).x - CORE_AT[0])
  const y = useTransform(p, (v) => SPIRAL.at(v).y - CORE_AT[1])
  // the dot is small and light far out, full size once home
  const scale = useTransform(p, [0, 0.7, 1], [0.45, 0.8, 1])
  const opacity = useTransform(p, [0, 0.08], [0, 1])
  // trail: a short stretch of the path just behind the dot, shrinking to nothing on arrival
  const trail = (v: number) => {
    const end = SPIRAL.at(v).done
    const len = Math.min(TAIL, end) * (1 - Math.pow(Math.max(v - 0.75, 0) / 0.25, 1.5))
    return { end, len }
  }
  const dash = useTransform(p, (v) => `${trail(v).len * SPIRAL.total} ${SPIRAL.total * 2}`)
  const offset = useTransform(p, (v) => -(trail(v).end - trail(v).len) * SPIRAL.total)
  return (
    <>
      <motion.path
        d={SPIRAL.d}
        fill="none"
        stroke="#0077FF"
        strokeOpacity={0.28}
        strokeWidth={6}
        strokeLinecap="round"
        style={{ strokeDasharray: dash, strokeDashoffset: offset, opacity }}
      />
      <motion.path d={JIHC_MARK_PATHS[CORE]} style={{ x, y, scale, opacity, transformBox: 'fill-box', transformOrigin: 'center' }} />
    </>
  )
}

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
  const [phase, setPhase] = useState(0) // 0 mark, 1 wordmark, 2 fly to the header, 3 done
  const markRef = useRef<HTMLDivElement>(null)
  const [flight, setFlight] = useState<{ x: number; y: number; scale: number } | null>(null)

  useEffect(() => {
    if (!visible) return
    const timers = [setTimeout(() => setPhase(1), T.word * 1000 * S), setTimeout(() => setPhase(2), T.leave * 1000 * S)]
    const skip = () => setPhase(3)
    window.addEventListener('keydown', skip)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown', skip)
      document.documentElement.style.overflow = ''
    }
  }, [visible])

  useEffect(() => {
    if (phase === 2) {
      // measure where the header's logo sits and send the mark there
      const target = document.querySelector('header a[aria-label="JIHC Portal"] svg')
      const from = markRef.current?.getBoundingClientRect()
      const to = target?.getBoundingClientRect()
      if (!from || !to || !to.width) return setPhase(3)
      setFlight({
        x: to.left + to.width / 2 - (from.left + from.width / 2),
        y: to.top + to.height / 2 - (from.top + from.height / 2),
        scale: to.width / from.width,
      })
      const t = setTimeout(() => setPhase(3), FLY * 1000 * S)
      return () => clearTimeout(t)
    }
    if (phase === 3) onDone()
  }, [phase, onDone])

  return (
    <AnimatePresence>
      {visible && phase < 3 && (
        <motion.div
          key="intro"
          aria-hidden
          onClick={() => setPhase(3)}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 * S }}
        >
          {/* the white veil lifts while the mark flies, so the page shows up around it */}
          <motion.div
            className="absolute inset-0 bg-white"
            animate={{ opacity: flight ? 0 : 1 }}
            transition={{ duration: FLY * 0.8 * S, delay: FLY * 0.15 * S, ease: EASE }}
          />
          <div className="relative flex items-center">
            <motion.div
              ref={markRef}
              className="shrink-0"
              animate={flight ? { x: flight.x, y: flight.y, scale: flight.scale } : { x: 0, y: 0, scale: 1 }}
              transition={{ duration: FLY * S, ease: [0.65, 0, 0.35, 1] }}
            >
              <svg viewBox="-2 -2 104 104" className="block size-[84px] overflow-visible md:size-[120px]">
                <defs>
                  {STEPS.map((s, k) => (
                    <mask key={s.orbit} id={`intro-orbit-${s.orbit}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">
                      <motion.circle
                        cx={s.cx}
                        cy={s.cy}
                        r={s.r}
                        fill="none"
                        stroke="#fff"
                        strokeWidth={s.width}
                        transform={`rotate(${s.from - 7} ${s.cx} ${s.cy})`}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: (s.sweep + 14) / 360 }}
                        transition={{
                          duration: ORBIT * S,
                          delay: (START + k * NEXT) * S,
                          ease: DRAW_EASE,
                        }}
                      />
                    </mask>
                  ))}
                </defs>

                {/* the whole mark turns a quarter into place while it is built: it feels like it is spinning up */}
                <motion.g
                  style={{
                    transformBox: 'view-box',
                    transformOrigin: `${CORE_AT[0]}px ${CORE_AT[1]}px`,
                  }}
                  initial={{ rotate: -50, scale: 0.92 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{
                    duration: (BUILT - CORE_IN * 0.75 + 0.4) * S,
                    delay: CORE_IN * 0.75 * S,
                    ease: EASE,
                  }}
                >
                  <g fill="#0077FF">
                    {/* 1. the centre dot winds in from above along a spiral, a soft trail behind it */}
                    <CoreArrival />

                    {STEPS.map((s, k) => {
                      const at = START + k * NEXT
                      // how far past the orbit's end its dot sits
                      const gap = (((s.dotAt - (s.from + s.sweep)) % 360) + 360) % 360
                      return (
                        <g key={s.orbit}>
                          {/* 2. the orbit draws along its own circle */}
                          <path d={JIHC_MARK_PATHS[s.orbit]} mask={`url(#intro-orbit-${s.orbit})`} />
                          {/* 3. its dot leaves the orbit's tip and glides into place */}
                          <motion.g
                            style={{
                              transformBox: 'view-box',
                              transformOrigin: `${s.cx}px ${s.cy}px`,
                            }}
                            initial={{ rotate: -gap, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            transition={{
                              rotate: {
                                duration: DOT * S,
                                delay: (at + ORBIT - 0.12) * S,
                                ease: EASE,
                              },
                              opacity: {
                                duration: 0.18 * S,
                                delay: (at + ORBIT - 0.12) * S,
                              },
                            }}
                          >
                            <path d={JIHC_MARK_PATHS[s.dot]} />
                          </motion.g>
                        </g>
                      )
                    })}
                  </g>
                </motion.g>
              </svg>
            </motion.div>

            {/* wordmark: typed out letter by letter, then the college's name word by word */}
            <motion.div
              className="overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: phase >= 1 ? 'auto' : 0, opacity: flight ? 0 : 1 }}
              transition={{ width: { duration: 0.7 * S, ease: EASE }, opacity: { duration: 0.25 * S } }}
            >
              <div className="pl-4 whitespace-nowrap md:pl-6">
                <p aria-label={WORD} className="text-[36px] leading-none font-semibold tracking-[-0.045em] text-ink md:text-[60px]">
                  {WORD.split('').map((ch, i) => (
                    <motion.span
                      key={i}
                      className={cn('inline-block', i > 4 && 'font-medium text-muted')}
                      initial={{ opacity: 0, y: '0.35em' }}
                      animate={phase >= 1 ? { opacity: 1, y: '0em' } : {}}
                      transition={{ duration: 0.45 * S, delay: (0.12 + i * 0.045) * S, ease: EASE }}
                    >
                      {ch === ' ' ? '\u00a0' : ch}
                    </motion.span>
                  ))}
                </p>
                <p className="mt-2 text-[12px] font-medium text-muted md:text-[14.5px]">
                  {TAGLINE.split(' ').map((w, i) => (
                    <motion.span
                      key={i}
                      className="mr-[0.28em] inline-block"
                      initial={{ opacity: 0, y: 6 }}
                      animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.5 * S, delay: (0.55 + i * 0.08) * S, ease: EASE }}
                    >
                      {w}
                    </motion.span>
                  ))}
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
