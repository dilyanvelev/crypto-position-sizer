import { useState, useEffect } from 'react'
import { useCalculatorStore } from '@/stores/calculatorStore'
import { useExchangeStore } from '@/stores/exchangeStore'
import { NumericInput } from '@/components/UI/NumericInput'
import { Toggle } from '@/components/UI/Toggle'
import { Button } from '@/components/UI/Button'
import { SymbolDropdown } from '@/components/UI/SymbolDropdown'
import { formatPrice } from '@/utils/calculator'
import { Zap, ChevronDown, AlertTriangle } from 'lucide-react'

type SizeUnit = 'usd' | 'units'

const DIRECTION_OPTIONS = [
  { value: 'long',  label: 'Long'  },
  { value: 'short', label: 'Short' },
]

const SIZE_UNIT_OPTIONS = [
  { value: 'usd',   label: '$'     },
  { value: 'units', label: 'Units' },
]

export function CalculatorForm() {
  const { input, updateInput, symbol, setSymbol, result } = useCalculatorStore()
  const { livePrice, livePriceSymbol, activeExchange, subscribeLivePrice } = useExchangeStore()
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [sizeUnit, setSizeUnit] = useState<SizeUnit>('usd')
  const [sizeRaw, setSizeRaw] = useState('')
  const [sizeFocused, setSizeFocused] = useState(false)

  useEffect(() => {
    if (livePrice) updateInput({ entry: livePrice })
  }, [livePrice])

  const slInvalid = input.stop_loss > 0 && input.entry > 0 && (
    (input.direction === 'long'  && input.stop_loss >= input.entry) ||
    (input.direction === 'short' && input.stop_loss <= input.entry)
  )
  const leveragePct = ((input.leverage - 1) / 124) * 100

  // Liquidation price warning: liq is between entry and SL
  const liqPrice = input.entry > 0 && input.leverage > 1
    ? input.direction === 'long'
      ? input.entry * (1 - 1 / input.leverage + 0.004)
      : input.entry * (1 + 1 / input.leverage - 0.004)
    : null
  const liqWarn = liqPrice !== null && input.stop_loss > 0 && input.entry > 0 && (
    (input.direction === 'long'  && liqPrice > input.stop_loss && liqPrice < input.entry) ||
    (input.direction === 'short' && liqPrice < input.stop_loss && liqPrice > input.entry)
  )

  // Sync size field from result whenever not actively editing
  useEffect(() => {
    if (sizeFocused) return
    if (!result) { setSizeRaw(''); return }
    const val = sizeUnit === 'usd' ? result.position_size_usd : result.position_size
    setSizeRaw(val > 0 ? (sizeUnit === 'usd' ? val.toFixed(2) : val.toFixed(6)) : '')
  }, [result, sizeFocused, sizeUnit])

  function handleSizeUnitChange(unit: SizeUnit) {
    const currentVal = parseFloat(sizeRaw)
    if (!isNaN(currentVal) && currentVal > 0 && input.entry > 0) {
      const converted = unit === 'units' ? currentVal / input.entry : currentVal * input.entry
      setSizeRaw(unit === 'units' ? converted.toFixed(6) : converted.toFixed(2))
    }
    setSizeUnit(unit)
  }

  function handleSizeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
    setSizeRaw(raw)
    const val = parseFloat(raw)
    if (!isNaN(val) && val > 0 && input.entry > 0 && input.stop_loss > 0) {
      const sizeUsd = sizeUnit === 'usd' ? val : val * input.entry
      const positionSize = sizeUsd / input.entry
      const slDistance = Math.abs(input.entry - input.stop_loss)
      const feeAmount = sizeUsd * (input.fee_pct / 100) * 2
      const slippageAmount = sizeUsd * (input.slippage_pct / 100)
      const riskAmount = positionSize * slDistance + feeAmount + slippageAmount
      const impliedRisk = Math.max(0.01, Math.min(100, (riskAmount / input.balance) * 100))
      updateInput({ risk_pct: Math.round(impliedRisk * 10000) / 10000 })
    }
  }

  function handleSymbolChange(sym: string) {
    setSymbol(sym)
    if (livePrice) subscribeLivePrice(activeExchange, sym)
  }

  return (
    <div className="flex flex-col gap-5">

      {/* Symbol dropdown */}
      <div className="flex flex-col gap-1.5">
        <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Symbol
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <SymbolDropdown value={symbol} onChange={handleSymbolChange} />
          </div>
          <Button
            variant="tinted"
            color="blue"
            size="sm"
            onClick={() => subscribeLivePrice(activeExchange, symbol)}
            title="Subscribe to live price"
          >
            <Zap style={{ width: 13, height: 13 }} />
            Live
          </Button>
        </div>
      </div>

      {/* Live price indicator */}
      {livePrice && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(48,209,88,0.08)', border: '0.5px solid rgba(48,209,88,0.25)',
          borderRadius: 12, padding: '8px 14px',
        }}>
          <span className="animate-pulse-live" style={{ width: 7, height: 7, borderRadius: '50%', background: '#30d158', display: 'block', flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: '#30d158', fontWeight: 500 }}>
            {livePriceSymbol} &nbsp;
            <span style={{ fontWeight: 700 }}>{formatPrice(livePrice)}</span>
          </span>
        </div>
      )}

      {/* Direction */}
      <div className="flex flex-col gap-1.5">
        <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Direction</label>
        <Toggle
          options={DIRECTION_OPTIONS}
          value={input.direction}
          onChange={(v) => updateInput({ direction: v as 'long' | 'short' })}
          colorized
        />
      </div>

      <div style={{ height: 0.5, background: 'rgba(255,255,255,0.07)', margin: '2px 0' }} />

      {/* Account */}
      <div className="grid grid-cols-2 gap-3">
        <NumericInput
          label="Balance"
          value={input.balance || ''}
          onChange={(v) => updateInput({ balance: v })}
          prefix="$" min={1} step={100}
        />
        <NumericInput
          label="Risk %"
          value={input.risk_pct || ''}
          onChange={(v) => updateInput({ risk_pct: v })}
          suffix="%" min={0.01} max={100} step={0.01}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumericInput
          label="Entry"
          value={input.entry || ''}
          onChange={(v) => updateInput({ entry: v })}
          prefix="$" min={0} step={0.01}
        />
        <NumericInput
          label="Stop Loss"
          value={input.stop_loss || ''}
          onChange={(v) => updateInput({ stop_loss: v })}
          prefix="$" min={0} step={0.01}
          accent={slInvalid ? 'red' : undefined}
          hint={slInvalid ? 'Must be below entry (long)' : undefined}
        />
      </div>

      {/* Position size */}
      <div className="flex flex-col gap-1.5">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Position Size
          </label>
          <div style={{ display: 'flex', borderRadius: 8, overflow: 'hidden', border: '0.5px solid rgba(255,255,255,0.1)' }}>
            {SIZE_UNIT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSizeUnitChange(opt.value as SizeUnit)}
                style={{
                  padding: '3px 10px', fontSize: 11, fontWeight: 600, border: 'none', cursor: 'pointer',
                  background: sizeUnit === opt.value ? '#2997ff' : 'rgba(255,255,255,0.05)',
                  color: sizeUnit === opt.value ? '#fff' : 'rgba(255,255,255,0.4)',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          {sizeUnit === 'usd' && (
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 13, color: 'rgba(255,255,255,0.3)', pointerEvents: 'none', zIndex: 1 }}>$</span>
          )}
          <input
            type="number"
            value={sizeRaw}
            onChange={handleSizeChange}
            onFocus={() => setSizeFocused(true)}
            onBlur={() => setSizeFocused(false)}
            placeholder={sizeUnit === 'usd' ? '0.00' : '0.000000'}
            min={0}
            style={{
              width: '100%', padding: `10px 14px 10px ${sizeUnit === 'usd' ? 24 : 14}px`,
              borderRadius: 13, border: 'none', outline: 'none', fontFamily: 'inherit',
              fontSize: 15, fontWeight: 500,
              color: sizeFocused ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.92)',
              background: 'rgba(0,0,0,0.22)',
              boxShadow: sizeFocused
                ? '0 0 0 1px rgba(41,151,255,0.5), 0 0 0 3px rgba(41,151,255,0.12), inset 0 1px 4px rgba(0,0,0,0.4)'
                : '0 0 0 0.5px rgba(255,255,255,0.08), inset 0 1px 4px rgba(0,0,0,0.4)',
              transition: 'box-shadow 0.2s',
            }}
          />
        </div>
      </div>

      <NumericInput
        label="Take Profit  (optional)"
        value={input.take_profit || ''}
        onChange={(v) => updateInput({ take_profit: v > 0 ? v : undefined })}
        prefix="$" min={0} step={0.01}
        accent={input.take_profit ? 'green' : undefined}
      />

      {/* Leverage */}
      <div className="flex flex-col gap-3">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Leverage</label>
            {liqWarn && (
              <div title="Liquidation price is between your entry and stop-loss — leverage is too high" style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(255,69,58,0.12)', border: '0.5px solid rgba(255,69,58,0.35)', borderRadius: 8, padding: '2px 7px' }}>
                <AlertTriangle style={{ width: 11, height: 11, color: '#ff453a', flexShrink: 0 }} />
                <span style={{ fontSize: 10, color: '#ff453a', fontWeight: 600 }}>Liq. before SL</span>
              </div>
            )}
          </div>
          <span style={{ fontSize: 32, fontWeight: 700, color: liqWarn ? '#ff453a' : 'rgba(255,255,255,0.92)', lineHeight: 1, transition: 'color 0.2s' }}>
            {input.leverage}
            <span style={{ fontSize: 18, fontWeight: 600, color: liqWarn ? 'rgba(255,69,58,0.6)' : 'rgba(255,255,255,0.4)', marginLeft: 1 }}>×</span>
          </span>
        </div>
        <input
          type="range" min={1} max={125}
          value={input.leverage}
          onChange={(e) => updateInput({ leverage: parseInt(e.target.value) })}
          style={{ background: `linear-gradient(to right, ${liqWarn ? '#ff453a' : '#2997ff'} ${leveragePct}%, rgba(255,255,255,0.12) ${leveragePct}%)` }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'rgba(255,255,255,0.22)', fontWeight: 600 }}>
          {['1×','25×','50×','75×','100×','125×'].map(l => <span key={l}>{l}</span>)}
        </div>
      </div>

      {/* Advanced */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#2997ff', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
      >
        <ChevronDown style={{ width: 15, height: 15, transition: 'transform 0.2s', transform: showAdvanced ? 'rotate(180deg)' : 'none' }} />
        Fees & Slippage
      </button>

      {showAdvanced && (
        <div className="grid grid-cols-2 gap-3 animate-fade-in">
          <NumericInput label="Fee % (per side)" value={input.fee_pct} onChange={(v) => updateInput({ fee_pct: v })} suffix="%" min={0} max={1} step={0.01} />
          <NumericInput label="Slippage %" value={input.slippage_pct} onChange={(v) => updateInput({ slippage_pct: v })} suffix="%" min={0} max={5} step={0.01} />
        </div>
      )}
    </div>
  )
}
