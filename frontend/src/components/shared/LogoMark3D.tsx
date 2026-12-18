import { useId } from 'react'
import { JIHC_MARK_PATHS } from './brandMark'

/**
 * Extruded JIHC symbol built from stacked SVG slices in CSS 3D space.
 * Back slices are deep blue (the "sides"), the face is a glossy blue-to-ice
 * gradient with a thin highlight, so it reads as a solid glass-like object.
 */
export function LogoMark3D({
  size = 160,
  depth = 16,
  step = 1.6,
  surface = 'light',
}: {
  size?: number
  depth?: number
  step?: number
  /** 'dark' = sits on a blue plate, so the face turns white */
  surface?: 'light' | 'dark'
}) {
  const stops = surface === 'dark' ? ['#FFFFFF', '#EAF3FF', '#BFDBFF'] : ['#7DB8FF', '#1F86FF', '#0058D6']
  const id = useId().replace(/:/g, '')
  return (
    <div className="relative" style={{ width: size, height: size, transformStyle: 'preserve-3d' }} aria-hidden>
      {Array.from({ length: depth }, (_, i) => {
        const face = i === depth - 1
        const t = i / (depth - 1)
        return (
          <svg
            key={i}
            viewBox="-2 -2 104 104"
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{ transform: `translateZ(${i * step}px)` }}
          >
            {face && (
              <defs>
                <linearGradient id={`m3f-${id}`} x1="0.1" y1="0" x2="0.9" y2="1">
                  <stop offset="0" stopColor={stops[0]} />
                  <stop offset="0.4" stopColor={stops[1]} />
                  <stop offset="1" stopColor={stops[2]} />
                </linearGradient>
              </defs>
            )}
            <g
              fill={face ? `url(#m3f-${id})` : `rgb(${Math.round(8 + 30 * t)}, ${Math.round(48 + 50 * t)}, ${Math.round(150 + 70 * t)})`}
              stroke={face ? 'rgba(255,255,255,0.75)' : 'none'}
              strokeWidth={face ? 0.5 : 0}
            >
              {JIHC_MARK_PATHS.map((d, k) => (
                <path key={k} d={d} />
              ))}
            </g>
          </svg>
        )
      })}
    </div>
  )
}
