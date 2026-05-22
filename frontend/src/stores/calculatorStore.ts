import { create } from 'zustand'
import type { PositionInput, PositionResult } from '@/types'
import { calculatePosition } from '@/utils/calculator'

const DEFAULT_INPUT: PositionInput = {
  balance: 10000,
  risk_pct: 0,
  entry: 0,
  stop_loss: 0,
  direction: 'long',
  leverage: 1,
  fee_pct: 0.04,
  slippage_pct: 0.05,
  contract_size: 1,
}

interface CalculatorState {
  input: PositionInput
  result: PositionResult | null
  error: string | null
  tpLevelCount: number
  symbol: string
  setSymbol: (s: string) => void
  updateInput: (patch: Partial<PositionInput>) => void
  setTpLevelCount: (n: number) => void
  recalculate: () => void
}

export const useCalculatorStore = create<CalculatorState>((set, get) => ({
  input: DEFAULT_INPUT,
  result: null,
  error: null,
  tpLevelCount: 1,
  symbol: 'BTCUSDT',
  setSymbol: (s) => set({ symbol: s }),

  updateInput(patch) {
    set((s) => {
      const newInput = { ...s.input, ...patch }
      return { input: newInput, error: null }
    })
    get().recalculate()
  },

  setTpLevelCount(n) {
    set({ tpLevelCount: n })
    get().recalculate()
  },

  recalculate() {
    const { input } = get()
    if (!input.balance || !input.entry || !input.stop_loss || !input.risk_pct) {
      set({ result: null })
      return
    }
    try {
      set({ result: calculatePosition(input), error: null })
    } catch (e) {
      set({ result: null, error: (e as Error).message })
    }
  },
}))
