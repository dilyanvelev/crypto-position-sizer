import { type ReactNode, type CSSProperties } from 'react'
import { clsx } from 'clsx'

interface GlassPanelProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
  contentStyle?: CSSProperties
  radius?: number
  /** Whether to tint the glass with a color */
  tint?: 'green' | 'red' | 'blue' | 'orange' | 'none'
  /** Darker inset appearance */
  inset?: boolean
  padding?: string
}

const TINTS: Record<string, string> = {
  green:  'rgba(48,209,88,0.09)',
  red:    'rgba(255,69,58,0.09)',
  blue:   'rgba(41,151,255,0.09)',
  orange: 'rgba(255,159,10,0.09)',
  none:   'rgba(255,255,255,0.075)',
}

const TINT_BORDER: Record<string, string> = {
  green:  'rgba(48,209,88,0.25)',
  red:    'rgba(255,69,58,0.25)',
  blue:   'rgba(41,151,255,0.25)',
  orange: 'rgba(255,159,10,0.25)',
  none:   'rgba(255,255,255,0.13)',
}

export function GlassPanel({ children, className, style, contentStyle, radius = 24, tint = 'none', inset = false, padding = '20px' }: GlassPanelProps) {
  const bg = inset ? 'rgba(0,0,0,0.28)' : TINTS[tint]
  const blur = inset ? '40px' : '60px'
  const borderColor = TINT_BORDER[tint]

  return (
    <div
      className={clsx('relative overflow-hidden', className)}
      style={{
        borderRadius: radius,
        background: bg,
        backdropFilter: `blur(${blur}) saturate(200%) brightness(1.06)`,
        WebkitBackdropFilter: `blur(${blur}) saturate(200%) brightness(1.06)`,
        boxShadow: inset
          ? `0 0 0 0.5px ${borderColor}, 0 2px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)`
          : `0 0 0 0.5px ${borderColor}, 0 4px 40px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -0.5px 0 rgba(255,255,255,0.05)`,
        ...style,
      }}
    >
      {/* Specular top highlight */}
      <div
        aria-hidden
        style={{
          position: 'absolute', top: 0, left: '5%', right: '5%', height: '1px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 25%, rgba(255,255,255,0.9) 50%, rgba(255,255,255,0.55) 75%, transparent 100%)',
          pointerEvents: 'none', zIndex: 3,
        }}
      />
      {/* Iridescent inner gradient */}
      <div
        aria-hidden
        style={{
          position: 'absolute', inset: 0, borderRadius: radius,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(120,180,255,0.025) 30%, rgba(180,120,255,0.02) 60%, rgba(0,255,200,0.015) 100%)',
          pointerEvents: 'none', zIndex: 2,
        }}
      />
      {/* Content */}
      <div style={{ position: 'relative', zIndex: 10, padding, ...contentStyle }}>
        {children}
      </div>
    </div>
  )
}
