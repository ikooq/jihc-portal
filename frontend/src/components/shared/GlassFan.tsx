import { useEffect, type CSSProperties } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { cn } from '@/utils'
import { LogoMark3D } from './LogoMark3D'

/**
 * Fan of tilted glass slabs (pure CSS 3D). The front slab carries an
 * engraved "J"; the slabs behind it get bluer and more textured.
 * Reacts to the cursor; static when the user prefers reduced motion.
 */

type Finish = 'frost' | 'sky' | 'dots' | 'blue' | 'pale' | 'lines'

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
  lines: {
    backgroundImage:
      'repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 1px, transparent 1px 6px), linear-gradient(165deg, #7DB4FF 0%, #3478FF 60%, #2563EB 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 40px 80px -40px rgba(23,71,209,0.55)',
  },
}

/** Slabs from back to front; x/y/z in the fan's local space. */
const slabs: { x: number; y: number; z: number; finish: Finish; float: number; logo?: boolean }[] = [
  { x: 330, y: -60, z: -230, finish: 'pale', float: 4 },
  { x: 250, y: -40, z: -170, finish: 'blue', float: 3 },
  { x: 170, y: -20, z: -110, finish: 'dots', float: 2 },
  { x: 90, y: 0, z: -50, finish: 'sky', float: 1.5 },
  { x: -10, y: 190, z: -150, finish: 'lines', float: 2.5 },
  { x: 0, y: 0, z: 30, finish: 'frost', float: 1, logo: true },
]

function Slab({ s, scale }: { s: (typeof slabs)[number]; scale: number }) {
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        width: 210 * scale,
        height: 330 * scale,
        transformStyle: 'preserve-3d',
        transform: `translate3d(${s.x * scale}px, ${s.y * scale}px, ${s.z * scale}px)`,
      }}
    >
      <div
        className="relative h-full w-full overflow-hidden rounded-[30px]"
        style={{ ...finishes[s.finish], animation: `float ${7 + s.float}s ease-in-out ${-s.float * 1.4}s infinite` }}
      >
        {/* specular sweep */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(118deg, transparent 35%, rgba(255,255,255,0.5) 48%, transparent 60%)' }}
        />
        {/* bottom glow */}
        <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: 'linear-gradient(to top, rgba(255,255,255,0.25), transparent)' }} />
      </div>
      {s.logo && (
        <div
          className="absolute top-[42%] left-[54%]"
          style={{ transformStyle: 'preserve-3d', transform: `translate(-50%, -50%) translateZ(${34 * scale}px)` }}
        >
          <div style={{ transformStyle: 'preserve-3d', animation: `float ${7 + s.float}s ease-in-out ${-s.float * 1.4}s infinite` }}>
            <LogoMark3D size={140 * scale} depth={scale < 0.6 ? 6 : 10} step={1.1 * scale} />
          </div>
        </div>
      )}
    </div>
  )
}

export function GlassFan({ className, scale = 1, compact }: { className?: string; scale?: number; compact?: boolean }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const rotY = useTransform(sx, [-1, 1], [-36, -24])
  const rotX = useTransform(sy, [-1, 1], [20, 10])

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
            width: 540 * scale,
            height: 480 * scale,
            transformStyle: 'preserve-3d',
            rotateZ: -16,
            rotateY: reduce ? -30 : rotY,
            rotateX: reduce ? 15 : rotX,
            x: -60 * scale,
          }}
        >
          {[...slabs].filter((s) => !compact || s.finish !== 'lines').sort((a, b) => a.z - b.z).map((s, i) => (
            <Slab key={i} s={s} scale={scale} />
          ))}
        </motion.div>
      </div>
    </div>
  )
}
