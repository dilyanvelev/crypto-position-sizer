import { useCalculatorStore } from '@/stores/calculatorStore'
import { GlassPanel } from '@/components/UI/GlassPanel'
import { Badge } from '@/components/UI/Badge'
import { formatUsd, formatPrice } from '@/utils/calculator'
import { AlertTriangle } from 'lucide-react'

function Row({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '0.5px solid rgba(255,255,255,0.07)' }}
      className="last:border-0">
      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{label}</span>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: color ?? 'rgba(255,255,255,0.92)', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
        {sub && <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)' }}>{sub}</span>}
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: string }) {
  return <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', margin: '20px 0 8px' }}>{children}</p>
}

export function ResultsPanel() {
  const { result, error, input } = useCalculatorStore()
  const isLong = input.direction === 'long'

  if (error) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,69,58,0.1)', border: '0.5px solid rgba(255,69,58,0.3)', borderRadius: 14, padding: '12px 16px' }}>
      <AlertTriangle style={{ width: 16, height: 16, color: '#ff453a', flexShrink: 0 }} />
      <p style={{ fontSize: 13, color: '#ff453a' }}>{error}</p>
    </div>
  )

  if (!result) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', gap: 12 }}>
      <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>📐</div>
      <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.4)', textAlign: 'center', lineHeight: 1.5 }}>Enter entry and stop-loss<br />to calculate</p>
    </div>
  )

  return (
    <div className="flex flex-col animate-slide-up">

      {/* Hero card */}
      <GlassPanel tint={isLong ? 'green' : 'red'} radius={20} padding="20px">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>Position Size</p>
          <Badge variant={isLong ? 'green' : 'red'}>{isLong ? '▲ Long' : '▼ Short'}</Badge>
        </div>
        <p style={{ fontSize: 48, fontWeight: 800, lineHeight: 1, color: isLong ? '#30d158' : '#ff453a', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
          {result.position_size.toFixed(4)}
        </p>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.45)', marginTop: 6 }}>
          ≈ <span style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>{formatUsd(result.position_size_usd)}</span> notional
        </p>
      </GlassPanel>

      {/* Risk */}
      <SectionLabel>Risk</SectionLabel>
      <GlassPanel inset radius={16} padding="4px 16px">
        <Row
          label="Risk Amount"
          value={formatUsd(result.risk_amount)}
          sub={result.fee_amount > 0
            ? `incl. ${formatUsd(result.fee_amount)} fees + ${formatUsd(result.slippage_amount)} slip`
            : undefined}
          color="#ff9f0a"
        />
        <Row label="SL Distance" value={formatPrice(result.sl_distance)} sub={`${result.sl_distance_pct.toFixed(2)}% from entry`} />
        {result.rr_ratio != null && (
          <Row label="Risk : Reward" value={`1 : ${result.rr_ratio}`} color={
            result.rr_ratio >= 2 ? '#30d158' : result.rr_ratio >= 1 ? '#ff9f0a' : '#ff453a'
          } />
        )}
      </GlassPanel>

      {/* Margin & Liq */}
      <SectionLabel>Margin & Liquidation</SectionLabel>
      <GlassPanel inset radius={16} padding="4px 16px">
        <Row label="Required Margin" value={formatUsd(result.required_margin)} sub={input.leverage > 1 ? `${input.leverage}× leverage` : undefined} />
        <Row label="Liquidation Price" value={formatPrice(result.liquidation_price)} color="#ff453a" />
      </GlassPanel>

      {/* TP levels */}
      {result.tp_levels.length > 0 && (
        <>
          <SectionLabel>Take Profit</SectionLabel>
          <GlassPanel inset radius={16} padding="4px 16px">
            {result.tp_levels.map((tp, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '0.5px solid rgba(255,255,255,0.07)' }}
                className="last:border-0">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.28)', width: 24 }}>TP{i + 1}</span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.92)', fontVariantNumeric: 'tabular-nums' }}>{formatPrice(tp.price)}</span>
                  <Badge variant="gray" size="xs">{tp.size_pct}%</Badge>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: tp.rr_ratio >= 2 ? '#30d158' : tp.rr_ratio >= 1 ? '#ff9f0a' : '#ff453a' }}>1:{tp.rr_ratio}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#30d158' }}>+{formatUsd(tp.profit_usd)}</span>
                </div>
              </div>
            ))}
          </GlassPanel>
        </>
      )}

      {/* Slippage warning */}
      {result.slippage_amount > result.risk_amount * 0.05 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, background: 'rgba(255,159,10,0.08)', border: '0.5px solid rgba(255,159,10,0.25)', borderRadius: 12, padding: '10px 14px' }}>
          <AlertTriangle style={{ width: 14, height: 14, color: '#ff9f0a', flexShrink: 0 }} />
          <p style={{ fontSize: 12, color: '#ff9f0a' }}>
            Slippage is {((result.slippage_amount / result.risk_amount) * 100).toFixed(1)}% of your risk
          </p>
        </div>
      )}
    </div>
  )
}
