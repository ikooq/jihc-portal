import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Transition } from 'motion/react'
import { JIHC_MARK_PATHS } from '@/components/shared/brandMark'

/**
 * Opening logo animation, played once per browser session on the landing page.
 * Everything moves on springs so it feels physical:
 * 1. The core falls (stretching), hits the floor, squashes and bounces; a ripple spreads.
 * 2. The three orbits spin in around it and overshoot into place.
 * 3. The satellite dots fly a lap around the core before settling, like electrons.
 * 4. The symbol gathers itself, pops, and brand blue floods out of it.
 * 5. The symbol slides aside, "JIHC Portal" jumps up letter by letter.
 * 6. The curtain lifts. Click, Esc or any key skips; reduced motion never shows it.
 */

const KEY = 'jihc.intro.seen'
const CORE = 1
const ARCS = [2, 3, 4]
const DOTS = [0, 5, 6]
/** centre of the core in the symbol's 0..100 space */
const CX = 51
const CY = 53
const around = { transformBox: 'view-box', transformOrigin: `${CX}px ${CY}px` } as const

const spring = (delay: number, bounce = 0.45, duration = 0.9): Transition => ({ type: 'spring', bounce, duration, delay })

/** timeline, seconds */
const T = { impact: 0.42, arcs: 0.6, dots: 0.8, flood: 1.6, word: 1.95, leave: 3.45 }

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

function Word({ text, from, className }: { text: string; from: number; className?: string }) {
  return (
    <span className={className}>
      {[...text].map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotate: 5 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={spring(from + i * 0.045, 0.5, 0.8)}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export function Intro({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState(0) // 0 build, 1 flood, 2 wordmark, 3 leave

  useEffect(() => {
    if (!visible) return
    const at = (s: number, p: number) => setTimeout(() => setPhase(p), s * 1000)
    const timers = [at(T.flood, 1), at(T.word, 2), at(T.leave, 3)]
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
    if (phase === 3) onDone()
  }, [phase, onDone])

  const flooded = phase >= 1
  const ink = flooded ? '#FFFFFF' : '#0077FF'
  const paint = { fill: ink, transition: 'fill 0.35s ease' }

  return (
    <AnimatePresence>
      {visible && phase < 3 && (
        <motion.div
          key="intro"
          aria-hidden
          onClick={() => setPhase(3)}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden bg-white"
          initial={{ clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0% round 0px 0px 48px 48px)' }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* brand flood, born from the core */}
          <motion.div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle at 50% 50%, #4EA0FF 0%, #1F6FF2 40%, #1747D1 100%)' }}
            initial={{ clipPath: 'circle(0% at 50% 50%)' }}
            animate={{ clipPath: flooded ? 'circle(150% at 50% 50%)' : 'circle(0% at 50% 50%)' }}
            transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}
          />
          {/* soft light that breathes behind the mark once it is blue */}
          <motion.div
            className="absolute top-1/2 left-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px]"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.35), transparent 70%)' }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={flooded ? { opacity: [0, 1, 0.7], scale: [0.6, 1.1, 1] } : {}}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          />

          <motion.div
            className="relative flex items-center"
            exit={{ y: -60, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            {/* symbol: gathers and pops when the colour flips */}
            <motion.svg
              viewBox="-2 -2 104 104"
              className="size-[96px] shrink-0 overflow-visible md:size-[136px]"
              initial={{ rotate: -24 }}
              animate={flooded ? { scale: [1, 0.86, 1.14, 1], rotate: 0 } : { scale: 1, rotate: [-24, -24, 0] }}
              transition={
                flooded
                  ? { scale: { duration: 0.7, times: [0, 0.3, 0.65, 1], ease: 'easeInOut' }, rotate: { duration: 0.4 } }
                  : { rotate: { duration: T.flood, times: [0, 0.55, 1], ease: 'easeInOut' } }
              }
            >
              {/* impact ripple */}
              <motion.circle
                cx={CX}
                cy={CY}
                fill="none"
                stroke="#0077FF"
                initial={{ r: 4, opacity: 0, strokeWidth: 3 }}
                animate={{ r: [4, 4, 70], opacity: [0, 0.5, 0], strokeWidth: [3, 3, 0.5] }}
                transition={{ duration: 0.9, times: [0, 0.01, 1], delay: T.impact, ease: 'easeOut' }}
              />

              {/* core: falls stretched, squashes, bounces, settles */}
              <motion.g
                style={{ transformBox: 'view-box', transformOrigin: `${CX}px ${CY + 8}px` }}
                initial={{ y: -320, scaleX: 0.75, scaleY: 1.35 }}
                animate={{
                  y: [-320, 0, 0, -26, 0, 0],
                  scaleX: [0.75, 0.8, 1.5, 0.92, 1.12, 1],
                  scaleY: [1.35, 1.25, 0.6, 1.1, 0.9, 1],
                }}
                transition={{ duration: 1.05, times: [0, 0.4, 0.5, 0.68, 0.84, 1], ease: ['easeIn', 'easeOut', 'easeOut', 'easeIn', 'easeOut'] }}
              >
                <path d={JIHC_MARK_PATHS[CORE]} style={paint} />
              </motion.g>

              {/* orbits spin in and overshoot */}
              {ARCS.map((i, k) => (
                <motion.g
                  key={i}
                  style={around}
                  initial={{ rotate: -200 - k * 70, scale: 0.35, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  transition={{ ...spring(T.arcs + k * 0.09, 0.4, 1.1), opacity: { duration: 0.2, delay: T.arcs + k * 0.09 } }}
                >
                  <path d={JIHC_MARK_PATHS[i]} style={paint} />
                </motion.g>
              ))}

              {/* satellites fly a lap around the core, then land */}
              {DOTS.map((i, k) => (
                <motion.g
                  key={i}
                  style={around}
                  initial={{ rotate: 300 + k * 50, scale: 0.6, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  transition={{ ...spring(T.dots + k * 0.11, 0.35, 1.2), opacity: { duration: 0.15, delay: T.dots + k * 0.11 } }}
                >
                  <motion.path
                    d={JIHC_MARK_PATHS[i]}
                    style={{ ...paint, transformBox: 'fill-box', transformOrigin: 'center' }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={spring(T.dots + k * 0.11, 0.6, 0.7)}
                  />
                </motion.g>
              ))}
            </motion.svg>

            {/* wordmark opens out of the symbol */}
            <motion.div
              className="overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: phase >= 2 ? 'auto' : 0 }}
              transition={spring(0, 0.2, 0.9)}
            >
              {phase >= 2 && (
                <div className="pl-5 whitespace-nowrap text-white md:pl-7">
                  <p className="text-[40px] leading-none font-semibold tracking-[-0.045em] md:text-[68px]">
                    <Word text="JIHC" from={0.12} /> <Word text="Portal" from={0.3} className="font-medium text-white/70" />
                  </p>
                  <motion.p
                    className="mt-3 text-[12px] font-medium text-white/75 md:text-[15px]"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                  >
                    Jambyl Innovation High College
                  </motion.p>
                </div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
