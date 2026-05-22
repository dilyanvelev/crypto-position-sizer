import { useExchangeStore } from '@/stores/exchangeStore'
import type { ExchangeName } from '@/types'

const EXCHANGES = [
  { value: 'binance', label: 'Binance' },
  { value: 'bybit',   label: 'Bybit'   },
  { value: 'bingx',   label: 'BingX'   },
  { value: 'blofin',  label: 'BloFin'  },
]

export function ExchangePanel() {
  const { activeExchange, setActiveExchange, error } = useExchangeStore()
  const selectedEx = (activeExchange ?? 'binance') as ExchangeName

  return (
    <div className="flex flex-col gap-3">

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
        {EXCHANGES.map((ex) => {
          const active = selectedEx === ex.value
          return (
            <button
              key={ex.value}
              onClick={() => setActiveExchange(ex.value as ExchangeName)}
              style={{
                padding: '8px 12px', borderRadius: 11, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, transition: 'all 0.18s ease',
                background: active ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.25)',
                color: active ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.38)',
                boxShadow: active
                  ? '0 1px 4px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.15)'
                  : '0 0 0 0.5px rgba(255,255,255,0.06)',
                backdropFilter: 'blur(20px)',
              }}
            >
              {ex.label}
            </button>
          )
        })}
      </div>

      {error && (
        <div style={{ background: 'rgba(255,69,58,0.08)', border: '0.5px solid rgba(255,69,58,0.25)', borderRadius: 10, padding: '8px 12px' }}>
          <p style={{ fontSize: 12, color: '#ff453a' }}>{error}</p>
        </div>
      )}
    </div>
  )
}
