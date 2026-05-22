import { useState, useEffect } from 'react'
import { clsx } from 'clsx'

interface NumericInputProps {
  label: string
  value: number | string
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  prefix?: string
  hint?: string
  disabled?: boolean
  className?: string
  accent?: 'green' | 'red'
}

function toRaw(v: number | string): string {
  if (v === '' || v === 0) return ''
  return String(v)
}

export function NumericInput({ label, value, onChange, min, max, step = 0.01, suffix, prefix, hint, disabled, className, accent }: NumericInputProps) {
  const [raw, setRaw] = useState(() => toRaw(value))
  const [focused, setFocused] = useState(false)

  // Sync external value → raw only when field is not being edited
  useEffect(() => {
    if (!focused) setRaw(toRaw(value))
  }, [value, focused])

  return (
    <div className={clsx('flex flex-col gap-1.5', disabled && 'opacity-40 pointer-events-none', className)}>
      <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        {label}
      </label>
      <div
        className={clsx(
          'glass-input flex items-center gap-1.5 rounded-[13px] px-3.5 py-2.5',
          accent === 'green' && 'glass-input-green',
          accent === 'red' && 'glass-input-red',
        )}
      >
        {prefix && <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>{prefix}</span>}
        <input
          type="number"
          value={raw}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); setRaw(toRaw(value)) }}
          onChange={(e) => {
            const v = e.target.value
            setRaw(v)
            if (v === '') { onChange(0); return }
            const n = parseFloat(v)
            if (!isNaN(n)) onChange(n)
          }}
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: 'rgba(255,255,255,0.92)', fontSize: 15, fontWeight: 500,
            fontFamily: 'inherit', minWidth: 0,
          }}
        />
        {suffix && <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>{suffix}</span>}
      </div>
      {hint && <p style={{ fontSize: 11, color: accent === 'red' ? '#ff453a' : 'rgba(255,255,255,0.28)' }}>{hint}</p>}
    </div>
  )
}
