import type { PositionInput, PositionResult, TakeProfitLevel } from '@/types'

const MAINTENANCE_MARGIN_RATE = 0.004

export function calculatePosition(inp: PositionInput): PositionResult {
  const riskAmount = inp.balance * (inp.risk_pct / 100)
  const slDistance = Math.abs(inp.entry - inp.stop_loss)

  if (slDistance === 0) throw new Error('Stop-loss cannot equal entry price')

  const slDistancePct = (slDistance / inp.entry) * 100
  // Size so that total loss at SL (price move + fees + slippage) = riskAmount exactly.
  // Solving: size × slDistance + size × entry × (fee×2 + slip) = riskAmount
  const feeRate = (inp.fee_pct / 100) * 2 + (inp.slippage_pct / 100)
  const positionSize = riskAmount / (slDistance + inp.entry * feeRate)
  const positionSizeUsd = positionSize * inp.entry
  const requiredMargin = positionSizeUsd / inp.leverage

  const liquidationPrice =
    inp.direction === 'long'
      ? inp.entry * (1 - 1 / inp.leverage + MAINTENANCE_MARGIN_RATE)
      : inp.entry * (1 + 1 / inp.leverage - MAINTENANCE_MARGIN_RATE)

  const feeAmount = positionSizeUsd * (inp.fee_pct / 100) * 2
  const slippageAmount = positionSizeUsd * (inp.slippage_pct / 100)
  // slLoss + fees + slippage = riskAmount (by construction of positionSize)
  const netRiskAmount = positionSize * slDistance + feeAmount + slippageAmount

  const allTps: number[] = inp.take_profit_levels?.length
    ? inp.take_profit_levels
    : inp.take_profit != null
      ? [inp.take_profit]
      : []

  let rrRatio: number | null = null
  if (allTps.length > 0) {
    const tpDist = Math.abs(allTps[0] - inp.entry)
    rrRatio = Math.round((tpDist / slDistance) * 100) / 100
  }

  const n = allTps.length
  const tpLevels: TakeProfitLevel[] = allTps.map((tp) => {
    const tpDist = Math.abs(tp - inp.entry)
    return {
      price: tp,
      size_pct: Math.round((100 / n) * 10) / 10,
      rr_ratio: Math.round((tpDist / slDistance) * 100) / 100,
      profit_usd: Math.round(positionSize * (1 / n) * tpDist * 100) / 100,
    }
  })

  return {
    position_size: round(positionSize, 6),
    position_size_usd: round(positionSizeUsd, 2),
    risk_amount: round(riskAmount, 2),
    sl_distance: round(slDistance, 8),
    sl_distance_pct: round(slDistancePct, 4),
    required_margin: round(requiredMargin, 2),
    liquidation_price: round(liquidationPrice, 2),
    fee_amount: round(feeAmount, 4),
    slippage_amount: round(slippageAmount, 4),
    net_risk_amount: round(netRiskAmount, 2),
    rr_ratio: rrRatio,
    tp_levels: tpLevels,
  }
}

export function calculateFromSize(inp: PositionInput, sizeUsd: number): PositionResult {
  const positionSize = sizeUsd / inp.entry
  const positionSizeUsd = sizeUsd
  const slDistance = Math.abs(inp.entry - inp.stop_loss)

  if (slDistance === 0) throw new Error('Stop-loss cannot equal entry price')

  const slDistancePct = (slDistance / inp.entry) * 100
  const requiredMargin = positionSizeUsd / inp.leverage

  const liquidationPrice =
    inp.direction === 'long'
      ? inp.entry * (1 - 1 / inp.leverage + MAINTENANCE_MARGIN_RATE)
      : inp.entry * (1 + 1 / inp.leverage - MAINTENANCE_MARGIN_RATE)

  const feeAmount = positionSizeUsd * (inp.fee_pct / 100) * 2
  const slippageAmount = positionSizeUsd * (inp.slippage_pct / 100)
  const riskAmount = positionSize * slDistance + feeAmount + slippageAmount
  const netRiskAmount = riskAmount

  const allTps: number[] = inp.take_profit_levels?.length
    ? inp.take_profit_levels
    : inp.take_profit != null
      ? [inp.take_profit]
      : []

  let rrRatio: number | null = null
  if (allTps.length > 0) {
    const tpDist = Math.abs(allTps[0] - inp.entry)
    rrRatio = Math.round((tpDist / slDistance) * 100) / 100
  }

  const n = allTps.length
  const tpLevels: TakeProfitLevel[] = allTps.map((tp) => {
    const tpDist = Math.abs(tp - inp.entry)
    return {
      price: tp,
      size_pct: Math.round((100 / n) * 10) / 10,
      rr_ratio: Math.round((tpDist / slDistance) * 100) / 100,
      profit_usd: Math.round(positionSize * (1 / n) * tpDist * 100) / 100,
    }
  })

  return {
    position_size: round(positionSize, 6),
    position_size_usd: round(positionSizeUsd, 2),
    risk_amount: round(riskAmount, 2),
    sl_distance: round(slDistance, 8),
    sl_distance_pct: round(slDistancePct, 4),
    required_margin: round(requiredMargin, 2),
    liquidation_price: round(liquidationPrice, 2),
    fee_amount: round(feeAmount, 4),
    slippage_amount: round(slippageAmount, 4),
    net_risk_amount: round(netRiskAmount, 2),
    rr_ratio: rrRatio,
    tp_levels: tpLevels,
  }
}

function round(n: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(n * factor) / factor
}

export function formatPrice(price: number): string {
  if (price >= 1000) return price.toLocaleString('en-US', { maximumFractionDigits: 2 })
  if (price >= 1) return price.toFixed(4)
  return price.toFixed(8)
}

export function formatUsd(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

export function rrColor(rr: number | null): string {
  if (rr == null) return 'text-apple-label2'
  if (rr >= 2)   return 'text-apple-green'
  if (rr >= 1)   return 'text-apple-orange'
  return 'text-apple-red'
}
