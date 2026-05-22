import { clsx } from 'clsx'
import type { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'destructive' | 'ghost' | 'tinted'
  color?: 'blue' | 'green' | 'red' | 'orange'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: ReactNode
}

const TINT_BG: Record<string, string> = {
  blue:   'rgba(41,151,255,0.18)',
  green:  'rgba(48,209,88,0.18)',
  red:    'rgba(255,69,58,0.18)',
  orange: 'rgba(255,159,10,0.18)',
}
const TINT_TEXT: Record<string, string> = {
  blue: '#2997ff', green: '#30d158', red: '#ff453a', orange: '#ff9f0a',
}
const FILL_BG: Record<string, string> = {
  blue:   'rgba(41,151,255,0.9)',
  green:  'rgba(48,209,88,0.9)',
  red:    'rgba(255,69,58,0.9)',
  orange: 'rgba(255,159,10,0.9)',
}

const sizes = {
  sm: { fontSize: 13, padding: '6px 14px', borderRadius: 10, gap: 6 },
  md: { fontSize: 15, padding: '9px 20px', borderRadius: 14, gap: 7 },
  lg: { fontSize: 17, padding: '12px 28px', borderRadius: 18, gap: 8 },
}

export function Button({ variant = 'primary', color = 'blue', size = 'md', loading, children, className, disabled, style, ...props }: ButtonProps) {
  const sz = sizes[size]

  let bg = '', clr = '', shadow = '', border = ''

  if (variant === 'primary') {
    bg = FILL_BG[color]
    clr = color === 'green' || color === 'orange' ? '#000' : '#fff'
    shadow = `0 2px 12px ${TINT_BG[color].replace('0.18', '0.4')}, 0 1px 2px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.25)`
    border = '0.5px solid rgba(255,255,255,0.2)'
  } else if (variant === 'tinted') {
    bg = TINT_BG[color]
    clr = TINT_TEXT[color]
    shadow = `0 1px 4px rgba(0,0,0,0.3), 0 0 0 0.5px ${TINT_BG[color].replace('0.18', '0.35')}`
    border = `0.5px solid ${TINT_BG[color].replace('0.18', '0.4')}`
  } else if (variant === 'destructive') {
    bg = FILL_BG.red
    clr = '#fff'
    shadow = '0 2px 12px rgba(255,69,58,0.35), 0 1px 2px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
    border = '0.5px solid rgba(255,255,255,0.2)'
  } else if (variant === 'secondary') {
    bg = 'rgba(255,255,255,0.1)'
    clr = 'rgba(255,255,255,0.85)'
    shadow = '0 1px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.12)'
    border = '0.5px solid rgba(255,255,255,0.12)'
  } else if (variant === 'ghost') {
    bg = 'transparent'
    clr = 'rgba(255,255,255,0.55)'
    shadow = 'none'
    border = 'none'
  }

  return (
    <button
      disabled={disabled || loading}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: sz.gap, fontWeight: 600, cursor: 'pointer', userSelect: 'none',
        transition: 'all 0.15s ease',
        fontSize: sz.fontSize, padding: sz.padding, borderRadius: sz.borderRadius,
        background: bg, color: clr, boxShadow: shadow, border,
        backdropFilter: variant !== 'primary' && variant !== 'destructive' ? 'blur(20px)' : undefined,
        WebkitBackdropFilter: variant !== 'primary' && variant !== 'destructive' ? 'blur(20px)' : undefined,
        opacity: disabled || loading ? 0.4 : 1,
        ...style,
      }}
      className={clsx('active:scale-[0.97] disabled:cursor-not-allowed', className)}
      {...props}
    >
      {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />}
      {children}
    </button>
  )
}
