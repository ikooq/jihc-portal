import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { JIHC_MARK_PATHS } from '@/components/shared/brandMark'

/**
 * Opening logo animation, played once per browser session on the landing page.
 * 1. The core drops onto a white screen and squashes on impact.
 * 2. The orbits sweep in around it, the satellite dots pop on.
 * 3. Brand blue floods out from the symbol, the symbol turns white.
 * 4. The symbol moves aside and "JIHC Portal" slides out of it.
 * 5. The curtain lifts to reveal the page.
 * Click, Esc or any key skips it. Reduced motion never shows it.
 */

const KEY = 'jihc.intro.seen'
const CORE = 1
const ARCS = [2, 3, 4]
const DOTS = [0, 5, 6]
/** centre of the core in the symbol's 0..100 space */
const CX = 51
const CY = 53

const ease = [0.22, 1, 0.36, 1] as const

export function useIntro() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY)
    } catch {
      return false
    }
  })
  const visible = show && !reduce
  const done = useCallback(() => {
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* private mode: just close */
    }
    setShow(false)
  }, [])
  return { visible, done }
}

export function Intro({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState(0) // 0 build, 1 flood, 2 wordmark, 3 leave

  useEffect(() => {
    if (!visible) return
    const timers = [setTimeout(() => setPhase(1), 1700), setTimeout(() => setPhase(2), 2050), setTimeout(() => setPhase(3), 3300)]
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

  const white = phase >= 1
  const fill = white ? '#FFFFFF' : '#0077FF'

  return (
    <AnimatePresence>
      {visible && phase < 3 && (
        <motion.div
          key="intro"
          role="presentation"
          aria-hidden
          onClick={() => setPhase(3)}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden bg-white"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* brand flood from the symbol */}
          <motion.div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle at 50% 50%, #3D96FF 0%, #1F6FF2 45%, #1747D1 100%)' }}
            initial={{ clipPath: 'circle(0% at 50% 50%)' }}
            animate={{ clipPath: white ? 'circle(150% at 50% 50%)' : 'circle(0% at 50% 50%)' }}
            transition={{ duration: 0.75, ease: [0.65, 0, 0.35, 1] }}
          />

          <div className="relative flex items-center">
            {/* symbol */}
            <motion.svg
              viewBox="-2 -2 104 104"
              className="size-[88px] shrink-0 overflow-visible md:size-[128px]"
              initial={{ rotate: -40 }}
              animate={{ rotate: 0 }}
              transition={{ duration: 1.3, delay: 0.55, ease }}
            >
              <defs>
                {ARCS.map((i, k) => (
                  <mask key={i} id={`intro-arc-${i}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
                    <motion.circle
                      cx={CX}
                      cy={CY}
                      r={32}
                      fill="none"
                      stroke="#fff"
                      strokeWidth={70}
                      transform={`rotate(${[150, -30, 60][k]} ${CX} ${CY})`}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, delay: 0.7 + k * 0.12, ease: [0.65, 0, 0.35, 1] }}
                    />
                  </mask>
                ))}
              </defs>

              {/* core: drop, squash, settle */}
              <motion.g
                style={{ transformOrigin: `${CX}px ${CY + 8}px`, transformBox: 'view-box' }}
                initial={{ y: -260, scaleX: 0.8, scaleY: 1.25 }}
                animate={{ y: [-260, 0, 0, 0], scaleX: [0.8, 0.8, 1.4, 1], scaleY: [1.25, 1.25, 0.65, 1] }}
                transition={{ duration: 0.85, times: [0, 0.5, 0.68, 1], ease: ['easeIn', 'easeOut', 'easeOut'] }}
              >
                <path d={JIHC_MARK_PATHS[CORE]} fill={fill} style={{ transition: 'fill 0.4s' }} />
              </motion.g>

              {ARCS.map((i) => (
                <path key={i} d={JIHC_MARK_PATHS[i]} mask={`url(#intro-arc-${i})`} fill={fill} style={{ transition: 'fill 0.4s' }} />
              ))}

              {DOTS.map((i, k) => (
                <motion.path
                  key={i}
                  d={JIHC_MARK_PATHS[i]}
                  fill={fill}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center', transition: 'fill 0.4s' }}
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.5, 1] }}
                  transition={{ duration: 0.45, delay: 1.15 + k * 0.1, ease: 'easeOut' }}
                />
              ))}
            </motion.svg>

            {/* wordmark slides out of the symbol */}
            <motion.div
              className="overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: phase >= 2 ? 'auto' : 0 }}
              transition={{ duration: 0.75, ease: [0.65, 0, 0.35, 1] }}
            >
              <div className="pl-4 whitespace-nowrap md:pl-6">
                <motion.p
                  className="text-[38px] leading-none font-semibold tracking-[-0.04em] text-white md:text-[64px]"
                  initial={{ x: -40, opacity: 0 }}
                  animate={phase >= 2 ? { x: 0, opacity: 1 } : {}}
                  transition={{ duration: 0.7, delay: 0.1, ease }}
                >
                  JIHC <span className="font-medium text-white/70">Portal</span>
                </motion.p>
                <motion.p
                  className="mt-2 text-[12px] font-medium tracking-[0.02em] text-white/75 md:text-[15px]"
                  initial={{ opacity: 0, y: 6 }}
                  animate={phase >= 2 ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.45 }}
                >
                  Jambyl Innovation High College
                </motion.p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
