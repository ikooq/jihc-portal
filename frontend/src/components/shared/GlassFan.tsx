import { useEffect, type CSSProperties } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { cn } from '@/utils'
import { LogoMark3D } from './LogoMark3D'

/**
 * Hero object: a hand-fan of thick glass cards (pure CSS 3D).
 * Cards spread from one pivot below the deck; the upright front card holds
 * the extruded JIHC symbol, cards behind it get bluer and more textured.
 * The deck leans toward the cursor; static under reduced motion.
 */

type Finish = 'frost' | 'ice' | 'sky' | 'dots' | 'blue' | 'deep'

const faces: Record<Finish, CSSProperties> = {
  frost: {
    background: 'linear-gradient(155deg, rgba(255,255,255,0.97) 0%, rgba(244,249,255,0.9) 50%, rgba(214,231,255,0.85) 100%)',
  },
  ice: {
    background: 'linear-gradient(160deg, rgba(236,245,255,0.92) 0%, rgba(178,211,255,0.8) 100%)',
  },
  sky: {
    background: 'linear-gradient(165deg, rgba(190,220,255,0.92) 0%, rgba(98,160,255,0.88) 100%)',
  },
  dots: {
    backgroundImage:
      'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1.7px), linear-gradient(165deg, #86B9FF 0%, #3D86FF 60%, #2A6CF0 100%)',
    backgroundSize: '8px 8px, 100% 100%',
  },
  blue: {
    background: 'linear-gradient(165deg, #5EA2FF 0%, #2F74F5 55%, #1F5BE0 100%)',
  },
  deep: {
    backgroundImage:
      'repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0 1px, transparent 1px 7px), linear-gradient(165deg, #3D86FF 0%, #1D56DD 60%, #1747D1 100%)',
  },
}

/** Back to front. angle = fan rotation around the pivot, z = depth. */
const cards: { finish: Finish; angle: number; z: number; logo?: boolean }[] = [
  { finish: 'deep', angle: 34, z: -120 },
  { finish: 'blue', angle: -30, z: -100 },
  { finish: 'dots', angle: 22, z: -70 },
  { finish: 'sky', angle: -18, z: -50 },
  { finish: 'ice', angle: 10, z: -25 },
  { finish: 'frost', angle: -2, z: 0, logo: true },
]

const W = 230
const H = 320
/** how far below the card the shared pivot sits */
const PIVOT = 260

function Card({ c, s }: { c: (typeof cards)[number]; s: number }) {
  const dark = c.finish === 'blue' || c.finish === 'dots' || c.finish === 'deep'
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        width: W * s,
        height: H * s,
        transformStyle: 'preserve-3d',
        transformOrigin: `50% ${(H + PIVOT) * s}px`,
        transform: `translateZ(${c.z * s}px) rotateZ(${c.angle}deg)`,
      }}
    >
      {/* glass thickness: a darker sheet a few px behind the face */}
      <div
        className="absolute inset-0 rounded-[28px]"
        style={{
          transform: `translateZ(${-7 * s}px)`,
          background: dark ? 'linear-gradient(160deg,#2a64e6,#123aa8)' : 'linear-gradient(160deg,#cfe2ff,#8db8fb)',
          boxShadow: '0 40px 80px -30px rgba(23,71,209,0.55)',
        }}
      />
      {/* face */}
      <div
        className="absolute inset-0 overflow-hidden rounded-[28px]"
        style={{
          ...faces[c.finish],
          boxShadow: dark
            ? 'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 0 0 1px rgba(255,255,255,0.28), inset 0 -30px 50px rgba(10,30,120,0.25)'
            : 'inset 0 1.5px 0 #fff, inset 0 0 0 1.5px rgba(255,255,255,0.85), inset 0 -30px 60px rgba(120,170,255,0.25)',
        }}
      >
        {/* specular band */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.55) 44%, transparent 58%)' }}
        />
        {/* top sheen */}
        <div className="absolute inset-x-0 top-0 h-1/3" style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.35), transparent)' }} />
      </div>
      {c.logo && (
        <div
          className="absolute top-1/2 left-1/2"
          style={{ transformStyle: 'preserve-3d', transform: `translate(-50%, -50%) translateZ(${6 * s}px)` }}
        >
          <LogoMark3D size={132 * s} depth={s < 0.6 ? 6 : 10} step={1.2 * s} />
        </div>
      )}
    </div>
  )
}

export function GlassFan({ className, scale = 1, compact }: { className?: string; scale?: number; compact?: boolean }) {
  const s = scale
  const list = compact ? cards.slice(2) : cards
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 50, damping: 18 })
  const sy = useSpring(my, { stiffness: 50, damping: 18 })
  const rotY = useTransform(sx, [-1, 1], [-26, -10])
  const rotX = useTransform(sy, [-1, 1], [20, 8])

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
      {/* halo */}
      <div
        className="absolute top-1/2 left-1/2 h-[85%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px]"
        style={{ background: 'radial-gradient(circle, rgba(91,156,255,0.5), rgba(91,156,255,0) 70%)' }}
      />
      {/* floor shadow */}
      <div
        className="absolute bottom-[8%] left-1/2 h-[10%] w-[55%] -translate-x-1/2 rounded-[50%] blur-[30px]"
        style={{ background: 'rgba(23,71,209,0.22)' }}
      />
      <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: 1700 * s }}>
        <motion.div
          className="relative"
          style={{
            width: W * s,
            height: H * s,
            transformStyle: 'preserve-3d',
            rotateY: reduce ? -18 : rotY,
            rotateX: reduce ? 14 : rotX,
            y: 30 * s,
            x: -24 * s,
          }}
        >
          <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', animation: reduce ? undefined : 'float 9s ease-in-out infinite' }}>
            {list.map((c, i) => (
              <Card key={i} c={c} s={s} />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
