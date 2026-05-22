import { type ReactNode } from 'react'
import { clsx } from 'clsx'

interface CardProps {
  title?: string
  subtitle?: string
  children: ReactNode
  className?: string
  elevated?: boolean
  padding?: 'sm' | 'md' | 'lg'
}

export function Card({ title, subtitle, children, className, elevated, padding = 'md' }: CardProps) {
  const p = { sm: 'p-3', md: 'p-5', lg: 'p-6' }[padding]
  return (
    <div className={clsx('rounded-apple-lg shadow-apple-card', elevated ? 'glass-elevated' : 'glass', p, className)}>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <p className="text-xs font-semibold uppercase tracking-[0.08em] label-secondary">{title}</p>}
          {subtitle && <p className="text-xs label-tertiary mt-0.5">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  )
}
