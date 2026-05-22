import { create } from 'zustand'
import type { ExchangeName } from '@/types'

interface ExchangeState {
  activeExchange: ExchangeName
  livePrice: number | null
  livePriceSymbol: string | null
  error: string | null

  setActiveExchange: (ex: ExchangeName) => void
  subscribeLivePrice: (ex: ExchangeName, symbol: string) => void
  unsubscribePrice: () => void
}

// Kept outside Zustand — functions aren't reactive state
let cancelCurrent: (() => void) | null = null
let subscriptionId = 0

function pollRest(
  url: string,
  parse: (data: unknown) => number | null,
  onPrice: (p: number) => void,
  onError: (m: string) => void,
): () => void {
  let cancelled = false

  async function tick() {
    if (cancelled) return
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const price = parse(await res.json())
      if (price !== null) onPrice(price)
    } catch {
      onError('Price fetch failed — this exchange may block browser requests')
    }
    if (!cancelled) setTimeout(tick, 2000)
  }

  tick()
  return () => { cancelled = true }
}

export const useExchangeStore = create<ExchangeState>((set) => ({
  activeExchange: 'binance',
  livePrice: null,
  livePriceSymbol: null,
  error: null,

  setActiveExchange(ex) {
    set({ activeExchange: ex })
  },

  subscribeLivePrice(ex, symbol) {
    // Clean close of previous subscription (wasClean=true → no reconnect fires)
    cancelCurrent?.()
    cancelCurrent = null
    const myId = ++subscriptionId
    const sym = symbol.toUpperCase()

    set({ error: null, livePrice: null, livePriceSymbol: sym })

    const onPrice = (p: number) => set({ livePrice: p, livePriceSymbol: sym, error: null })
    const onError = (m: string) => set({ error: m })

    // Only reconnect if this subscription is still the current one
    const reconnect = () => {
      if (subscriptionId !== myId) return
      useExchangeStore.getState().subscribeLivePrice(ex, symbol)
    }

    if (ex === 'binance') {
      // Binance futures mark price stream — public, no auth, CORS-free (WS)
      const ws = new WebSocket(`wss://fstream.binance.com/ws/${sym.toLowerCase()}@markPrice@1s`)
      ws.onmessage = (e) => {
        try { const d = JSON.parse(e.data); if (d.p) onPrice(parseFloat(d.p)) } catch {}
      }
      ws.onerror = () => onError('Binance connection error')
      ws.onclose = (ev) => { if (!ev.wasClean) setTimeout(reconnect, 3000) }
      cancelCurrent = () => ws.close()

    } else if (ex === 'bybit') {
      // Bybit V5 public linear WebSocket
      const ws = new WebSocket('wss://stream.bybit.com/v5/public/linear')
      ws.onopen = () => ws.send(JSON.stringify({ op: 'subscribe', args: [`tickers.${sym}`] }))
      ws.onmessage = (e) => {
        try {
          const d = JSON.parse(e.data)
          if (d.data?.lastPrice) onPrice(parseFloat(d.data.lastPrice))
        } catch {}
      }
      ws.onerror = () => onError('Bybit connection error')
      ws.onclose = (ev) => { if (!ev.wasClean) setTimeout(reconnect, 3000) }
      cancelCurrent = () => ws.close()

    } else if (ex === 'bingx') {
      const bxSym = sym.endsWith('USDT') ? `${sym.slice(0, -4)}-USDT` : sym
      cancelCurrent = pollRest(
        `https://open-api.bingx.com/openApi/swap/v2/quote/price?symbol=${bxSym}`,
        (d: any) => d?.data?.price != null ? parseFloat(d.data.price) : null,
        onPrice, onError,
      )

    } else if (ex === 'blofin') {
      const bfSym = sym.endsWith('USDT') ? `${sym.slice(0, -4)}-USDT` : sym
      cancelCurrent = pollRest(
        `https://openapi.blofin.com/api/v1/market/tickers?instType=SWAP&instId=${bfSym}`,
        (d: any) => d?.code === '0' && d.data?.[0]?.last != null ? parseFloat(d.data[0].last) : null,
        onPrice, onError,
      )
    }
  },

  unsubscribePrice() {
    cancelCurrent?.()
    cancelCurrent = null
    set({ livePrice: null, livePriceSymbol: null })
  },
}))
