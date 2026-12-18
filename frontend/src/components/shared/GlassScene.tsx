import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { cn } from '@/utils'

/**
 * Brand 3D composition built from real CSS 3D layers (no WebGL):
 * floating glass plates, an extruded "J", a glossy sphere and a ring.
 * Cheap to render, crisp at every DPI, and reacts to the cursor.
 */

const J_PATH = 'M112 34v92c0 31-25 56-56 56S0 157 0 126'

function Layer({
  z,
  className,
  style,
  children,
  float = 0,
}: {
  z: number
  className?: string
  style?: CSSProperties
  children?: ReactNode
  float?: number
}) {
  return (
    <div className={cn('absolute', className)} style={{ transform: `translateZ(${z}px)`, transformStyle: 'preserve-3d', ...style }}>
      <div
        className="h-full w-full"
        style={{
          transformStyle: 'preserve-3d',
          animation: float ? `float ${7 + float}s ease-in-out ${-float * 1.3}s infinite` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** Glass plate surface */
function Plate({ className, tint = 'white', children }: { className?: string; tint?: 'white' | 'blue' | 'ice'; children?: ReactNode }) {
  const bg = {
    white: 'linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.55) 55%, rgba(219,234,254,0.55) 100%)',
    ice: 'linear-gradient(150deg, rgba(239,246,255,0.95) 0%, rgba(197,220,255,0.7) 100%)',
    blue: 'linear-gradient(140deg, #7DB4FF 0%, #3478FF 45%, #1747D1 100%)',
  }[tint]
  return (
    <div
      className={cn('relative h-full w-full overflow-hidden rounded-[26px]', className)}
      style={{
        background: bg,
        boxShadow:
          tint === 'blue'
            ? 'inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -10px 30px rgba(10,40,140,0.35), 0 30px 60px -20px rgba(23,71,209,0.55)'
            : 'inset 0 1px 0 rgba(255,255,255,1), inset 0 0 0 1px rgba(255,255,255,0.7), 0 30px 60px -24px rgba(23,71,209,0.35)',
      }}
    >
      {/* specular sweep */}
      <div
        className="pointer-events-none absolute -inset-x-10 -top-1/2 h-full rotate-[-18deg]"
        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0))' }}
      />
      {children}
    </div>
  )
}

function ExtrudedJ({ size = 1 }: { size?: number }) {
  const depth = 14
  return (
    <div className="relative" style={{ width: 150 * size, height: 210 * size, transformStyle: 'preserve-3d' }}>
      {Array.from({ length: depth }, (_, i) => {
        const front = i === depth - 1
        return (
          <svg
            key={i}
            viewBox="-14 20 142 176"
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{ transform: `translateZ(${i * 2.2}px)` }}
            aria-hidden
          >
            <defs>
              <linearGradient id={`jf-${i}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={front ? '#FFFFFF' : '#9CC2FF'} />
                <stop offset="1" stopColor={front ? '#CFE2FF' : '#2F66E8'} />
              </linearGradient>
            </defs>
            <path
              d={J_PATH}
              fill="none"
              stroke={front ? `url(#jf-${i})` : i < 3 ? '#1747D1' : `url(#jf-${i})`}
              strokeWidth={28}
              strokeLinecap="round"
              opacity={front ? 1 : 0.9}
            />
            {front && (
              <path d={J_PATH} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={3} strokeLinecap="round" transform="translate(-6,-4)" opacity={0.65} />
            )}
          </svg>
        )
      })}
    </div>
  )
}

export function GlassScene({ variant = 'hero', className }: { variant?: 'hero' | 'compact'; className?: string }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })
  const rotY = useTransform(sx, [-1, 1], [-30, -14])
  const rotX = useTransform(sy, [-1, 1], [18, 6])
  const glowX = useTransform(sx, [-1, 1], ['35%', '65%'])

  useEffect(() => {
    if (reduce) return
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1)
      my.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [mx, my, reduce])

  const s = variant === 'hero' ? 1 : 0.62

  return (
    <div className={cn('pointer-events-none absolute inset-0 select-none', className)} aria-hidden>
      {/* light blobs */}
      <motion.div
        className="absolute top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px]"
        style={{ left: glowX, background: 'radial-gradient(circle, rgba(52,120,255,0.45), rgba(52,120,255,0) 70%)' }}
      />
      <div
        className="absolute right-[6%] bottom-[8%] h-[40%] w-[40%] rounded-full blur-[60px]"
        style={{ background: 'radial-gradient(circle, rgba(197,220,255,0.9), rgba(197,220,255,0) 70%)' }}
      />

      <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: 1400 * s }}>
        <motion.div
          className="relative"
          style={{
            width: 440 * s,
            height: 440 * s,
            transformStyle: 'preserve-3d',
            rotateY: reduce ? -22 : rotY,
            rotateX: reduce ? 12 : rotX,
          }}
        >
          {/* back plate */}
          <Layer z={-110 * s} float={2} style={{ left: 40 * s, top: 0, width: 330 * s, height: 360 * s }}>
            <Plate tint="ice">
              <div className="absolute inset-0 opacity-60 grid-bg" style={{ backgroundSize: `${28 * s}px ${28 * s}px` }} />
            </Plate>
          </Layer>

          {/* middle glass card with UI hint */}
          <Layer z={-20 * s} float={1} style={{ left: 0, top: 70 * s, width: 300 * s, height: 220 * s }}>
            <Plate tint="white">
              <div className="absolute inset-0 flex flex-col gap-[8%] p-[9%]">
                <div className="flex items-center gap-[5%]">
                  <div className="aspect-square w-[16%] rounded-[30%] bg-accent opacity-90" />
                  <div className="flex-1 space-y-[6%]">
                    <div className="h-[9px] w-[70%] rounded-full bg-[#c9dcfb]" style={{ height: 9 * s }} />
                    <div className="h-[7px] w-[45%] rounded-full bg-[#e1ebfb]" style={{ height: 7 * s }} />
                  </div>
                </div>
                {[82, 64, 74].map((w, i) => (
                  <div key={i} className="flex items-center gap-[4%]">
                    <div className="rounded-full bg-[#3478FF]" style={{ width: 7 * s, height: 7 * s, opacity: 1 - i * 0.25 }} />
                    <div className="rounded-full bg-[#dbe7fb]" style={{ width: `${w}%`, height: 8 * s }} />
                  </div>
                ))}
              </div>
            </Plate>
          </Layer>

          {/* front blue plate holding the J */}
          <Layer z={70 * s} float={3} style={{ left: 170 * s, top: 120 * s, width: 230 * s, height: 270 * s }}>
            <Plate tint="blue">
              <div className="absolute inset-0 opacity-25 grid-bg" style={{ backgroundSize: `${22 * s}px ${22 * s}px`, filter: 'invert(1)' }} />
            </Plate>
          </Layer>
          <Layer z={110 * s} float={3} style={{ left: 215 * s, top: 145 * s }}>
            <ExtrudedJ size={s} />
          </Layer>

          {/* glossy sphere */}
          <Layer z={170 * s} float={4} style={{ left: 40 * s, top: 300 * s, width: 92 * s, height: 92 * s }}>
            <div
              className="h-full w-full rounded-full"
              style={{
                background: 'radial-gradient(circle at 32% 28%, #ffffff 0%, #cfe2ff 22%, #5b9cff 58%, #1747d1 100%)',
                boxShadow: '0 24px 40px -14px rgba(23,71,209,0.6), inset -6px -10px 20px rgba(10,30,120,0.35)',
              }}
            />
          </Layer>

          {/* ring */}
          <Layer z={40 * s} float={5} style={{ left: 300 * s, top: -10 * s, width: 120 * s, height: 120 * s }}>
            <div
              className="h-full w-full rounded-full"
              style={{
                border: `${14 * s}px solid transparent`,
                background:
                  'linear-gradient(#0000,#0000) padding-box, linear-gradient(140deg, rgba(255,255,255,0.95), rgba(91,156,255,0.85) 60%, rgba(23,71,209,0.9)) border-box',
                boxShadow: '0 20px 40px -18px rgba(23,71,209,0.55)',
                transform: 'rotateX(58deg)',
              }}
            />
          </Layer>

          {/* small glass chip */}
          <Layer z={140 * s} float={2.5} style={{ left: 330 * s, top: 330 * s, width: 96 * s, height: 64 * s }}>
            <Plate tint="white" className="rounded-[16px]">
              <div className="absolute inset-0 flex items-center justify-center gap-[10%]">
                <div className="rounded-full bg-success" style={{ width: 10 * s, height: 10 * s }} />
                <div className="rounded-full bg-[#cfe0fb]" style={{ width: 40 * s, height: 8 * s }} />
              </div>
            </Plate>
          </Layer>
        </motion.div>
      </div>
    </div>
  )
}
