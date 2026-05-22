export type Direction = 'long' | 'short'
export type ExchangeName = 'binance' | 'bybit' | 'bingx' | 'blofin'

export interface PositionInput {
  balance: number
  risk_pct: number
  entry: number
  stop_loss: number
  direction: Direction
  leverage: number
  take_profit?: number
  take_profit_levels?: number[]
  fee_pct: number
  slippage_pct: number
  contract_size: number
}

export interface TakeProfitLevel {
  price: number
  size_pct: number
  rr_ratio: number
  profit_usd: number
}

export interface PositionResult {
  position_size: number
  position_size_usd: number
  risk_amount: number
  sl_distance: number
  sl_distance_pct: number
  required_margin: number
  liquidation_price: number
  fee_amount: number
  slippage_amount: number
  net_risk_amount: number
  rr_ratio: number | null
  tp_levels: TakeProfitLevel[]
}
