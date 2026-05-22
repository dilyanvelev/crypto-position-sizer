import { clsx } from 'clsx'

interface ToggleProps {
  options: { value: string; label: string }[]
  value: string
  onChange: (v: string) => void
  colorized?: boolean
}

const ACTIVE_COLOR: Record<string, { bg: string; text: string; shadow: string }> = {
  long:  { bg: 'rgba(48,209,88,0.22)',  text: '#30d158', shadow: '0 0 12px rgba(48,209,88,0.3)' },
  short: { bg: 'rgba(255,69,58,0.22)', text: '#ff453a', shadow: '0 0 12px rgba(255,69,58,0.3)' },
}

export function Toggle({ options, value, onChange, colorized }: ToggleProps) {
  return (
    <div
      style={{
        display: 'flex',
        background: 'rgba(0,0,0,0.3)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: 14,
        padding: 3,
        gap: 3,
        boxShadow: '0 0 0 0.5px rgba(255,255,255,0.08), inset 0 1px 3px rgba(0,0,0,0.4)',
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value
        const colorStyle = colorized && active ? ACTIVE_COLOR[opt.value] : null

        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={clsx('flex-1 select-none transition-all duration-200 active:scale-[0.97]')}
            style={{
              fontSize: 13, fontWeight: 600,
              padding: '6px 12px', borderRadius: 11,
              color: active
                ? (colorStyle?.text ?? 'rgba(255,255,255,0.92)')
                : 'rgba(255,255,255,0.38)',
              background: active
                ? (colorStyle?.bg ?? 'rgba(255,255,255,0.12)')
                : 'transparent',
              boxShadow: active
                ? (colorStyle?.shadow ?? '0 1px 4px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(255,255,255,0.1), inset 0 1px 0 rgba(255,255,255,0.15)')
                : 'none',
              backdropFilter: active ? 'blur(20px)' : undefined,
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s cubic-bezier(0.34,1.2,0.64,1)',
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
