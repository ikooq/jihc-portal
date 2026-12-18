import { useEffect, type CSSProperties } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { cn } from '@/utils'
import { LogoMark3D } from './LogoMark3D'

/**
 * Fan of tilted glass slabs (pure CSS 3D). The front slab carries an
 * engraved "J"; the slabs behind it get bluer and more textured.
 * Reacts to the cursor; static when the user prefers reduced motion.
 */

type Finish = 'frost' | 'sky' | 'dots' | 'blue' | 'pale'

const finishes: Record<Finish, CSSProperties> = {
  frost: {
    background: 'linear-gradient(150deg, rgba(255,255,255,0.96) 0%, rgba(240,246,255,0.82) 45%, rgba(207,225,255,0.7) 100%)',
    boxShadow: 'inset 0 1px 0 #fff, inset 0 0 0 1.5px rgba(255,255,255,0.9), 0 50px 90px -40px rgba(23,71,209,0.55)',
  },
  sky: {
    background: 'linear-gradient(165deg, rgba(219,234,254,0.85) 0%, rgba(125,180,255,0.7) 60%, rgba(52,120,255,0.75) 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85), inset 0 0 0 1px rgba(255,255,255,0.5), 0 40px 80px -40px rgba(23,71,209,0.5)',
  },
  dots: {
    backgroundImage:
      'radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1.6px), linear-gradient(165deg, #8cbcff 0%, #3478FF 55%, #1f56e0 100%)',
    backgroundSize: '7px 7px, 100% 100%',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -20px 40px rgba(10,40,140,0.25), 0 40px 80px -40px rgba(23,71,209,0.6)',
  },
  blue: {
    background: 'linear-gradient(160deg, #5B9CFF 0%, #2563EB 55%, #1747D1 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -20px 40px rgba(10,30,120,0.3), 0 40px 80px -40px rgba(23,71,209,0.6)',
  },
  pale: {
    background: 'linear-gradient(165deg, rgba(239,246,255,0.92) 0%, rgba(197,220,255,0.6) 100%)',
    boxShadow: 'inset 0 1px 0 #fff, inset 0 0 0 1px rgba(255,255,255,0.7), 0 30px 70px -40px rgba(23,71,209,0.4)',
  },
}

/** Cards from front (0) to back: one even diagonal row receding to the right. */
const STEP = { x: 92, y: -16, z: -72 }
const slabs: { finish: Finish; logo?: boolean }[] = [
  { finish: 'frost', logo: true },
  { finish: 'sky' },
  { finish: 'dots' },
  { finish: 'blue' },
  { finish: 'pale' },
]
const CARD = { w: 210, h: 300 }

function Slab({ index, s, scale }: { index: number; s: (typeof slabs)[number]; scale: number }) {
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        width: CARD.w * scale,
        height: CARD.h * scale,
        transformStyle: 'preserve-3d',
        transform: `translate3d(${index * STEP.x * scale}px, ${index * STEP.y * scale}px, ${index * STEP.z * scale}px)`,
      }}
    >
      {/* the whole card (glass + logo) floats as one piece */}
      <div
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d', animation: `float ${8 + index * 0.6}s ease-in-out ${-index * 1.1}s infinite` }}
      >
        <div className="absolute inset-0 overflow-hidden rounded-[30px]" style={finishes[s.finish]}>
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(118deg, transparent 35%, rgba(255,255,255,0.5) 48%, transparent 60%)' }}
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: 'linear-gradient(to top, rgba(255,255,255,0.25), transparent)' }} />
        </div>
        {s.logo && (
          <div
            className="absolute top-1/2 left-1/2"
            style={{ transformStyle: 'preserve-3d', transform: `translate(-50%, -50%) translateZ(${8 * scale}px)` }}
          >
            <LogoMark3D size={128 * scale} depth={scale < 0.6 ? 6 : 10} step={1.1 * scale} />
          </div>
        )}
      </div>
    </div>
  )
}

export function GlassFan({ className, scale = 1, compact }: { className?: string; scale?: number; compact?: boolean }) {
  const cards = compact ? slabs.slice(0, 3) : slabs
  const n = cards.length
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const rotY = useTransform(sx, [-1, 1], [-30, -20])
  const rotX = useTransform(sy, [-1, 1], [12, 4])

  useEffect(() => {
    if (reduce) return
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1)
      my.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mx, my, reduce])

  return (
    <div className={cn('pointer-events-none absolute inset-0 select-none', className)} aria-hidden>
      <div
        className="absolute top-1/2 left-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
        style={{ background: 'radial-gradient(circle, rgba(91,156,255,0.45), rgba(91,156,255,0) 70%)' }}
      />
      <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: 1600 * scale }}>
        <motion.div
          className="relative"
          style={{
            width: (CARD.w + (n - 1) * STEP.x) * scale,
            height: (CARD.h - (n - 1) * STEP.y) * scale,
            transformStyle: 'preserve-3d',
            rotateZ: -4,
            rotateY: reduce ? -25 : rotY,
            rotateX: reduce ? 8 : rotX,
          }}
        >
          {cards
            .map((s, i) => ({ s, i }))
            .reverse()
            .map(({ s, i }) => (
              <div key={i} className="absolute left-0" style={{ top: -(n - 1) * STEP.y * scale, transformStyle: 'preserve-3d' }}>
                <Slab index={i} s={s} scale={scale} />
              </div>
            ))}
        </motion.div>
      </div>
    </div>
  )
}
