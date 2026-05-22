import { clsx } from 'clsx'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'green' | 'red' | 'orange' | 'blue' | 'gray'
  size?: 'xs' | 'sm'
}

const BG: Record<string, string> = {
  green:  'rgba(48,209,88,0.18)',
  red:    'rgba(255,69,58,0.18)',
  orange: 'rgba(255,159,10,0.18)',
  blue:   'rgba(41,151,255,0.18)',
  gray:   'rgba(255,255,255,0.1)',
}
const CLR: Record<string, string> = {
  green: '#30d158', red: '#ff453a', orange: '#ff9f0a', blue: '#2997ff', gray: 'rgba(255,255,255,0.7)',
}

export function Badge({ children, variant = 'gray', size = 'sm' }: BadgeProps) {
  return (
    <span
      className={clsx('inline-flex items-center rounded-full font-semibold')}
      style={{
        background: BG[variant],
        color: CLR[variant],
        fontSize: size === 'xs' ? 10 : 11,
        padding: size === 'xs' ? '2px 6px' : '3px 8px',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: `0.5px solid ${BG[variant].replace('0.18', '0.35')}`,
      }}
    >
      {children}
    </span>
  )
}
