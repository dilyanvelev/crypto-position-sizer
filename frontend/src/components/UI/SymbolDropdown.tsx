import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, ChevronDown, Loader } from 'lucide-react'

interface SymbolDropdownProps {
  value: string
  onChange: (symbol: string) => void
}

export function SymbolDropdown({ value, onChange }: SymbolDropdownProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [symbols, setSymbols] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Fetch symbols directly from Binance public API
  useEffect(() => {
    setLoading(true)
    fetch('https://fapi.binance.com/fapi/v1/exchangeInfo')
      .then(r => r.json())
      .then(data => {
        const syms: string[] = data.symbols
          .filter((s: { contractType: string; quoteAsset: string; status: string }) =>
            s.contractType === 'PERPETUAL' && s.quoteAsset === 'USDT' && s.status === 'TRADING')
          .map((s: { symbol: string }) => s.symbol)
          .sort()
        setSymbols(syms)
      })
      .catch(() => setError('Could not load symbols'))
      .finally(() => setLoading(false))
  }, [])

  // Close on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  // Focus search when dropdown opens
  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 50)
  }, [open])

  // Keyboard nav
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); setQuery('') }
  }, [])

  const filtered = query.trim()
    ? symbols.filter((s) => s.toLowerCase().includes(query.toLowerCase()))
    : symbols

  function select(sym: string) {
    onChange(sym)
    setOpen(false)
    setQuery('')
  }

  // Strip USDT suffix for display in the ticker chips
  const base = value.replace('USDT', '').replace('BUSD', '').replace('USD', '')

  return (
    <div ref={containerRef} style={{ position: 'relative' }} onKeyDown={handleKeyDown}>

      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 8, padding: '10px 14px', borderRadius: 13, cursor: 'pointer', border: 'none',
          background: 'rgba(0,0,0,0.22)',
          backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
          boxShadow: open
            ? '0 0 0 1px rgba(41,151,255,0.5), 0 0 0 3px rgba(41,151,255,0.12), inset 0 1px 4px rgba(0,0,0,0.4)'
            : '0 0 0 0.5px rgba(255,255,255,0.08), inset 0 1px 4px rgba(0,0,0,0.4)',
          transition: 'box-shadow 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Token logo placeholder */}
          <div style={{
            width: 26, height: 26, borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(41,151,255,0.4), rgba(130,60,255,0.4))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 800, color: '#fff', flexShrink: 0,
            border: '0.5px solid rgba(255,255,255,0.15)',
          }}>
            {base.slice(0, 3)}
          </div>
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'rgba(255,255,255,0.92)', lineHeight: 1.1 }}>{value}</p>
            <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>Perpetual · USDT</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {loading && <Loader style={{ width: 13, height: 13, color: 'rgba(255,255,255,0.3)' }} className="animate-spin" />}
          <ChevronDown style={{ width: 15, height: 15, color: 'rgba(255,255,255,0.35)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
        </div>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className="animate-slide-up"
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 100,
            borderRadius: 16, overflow: 'hidden',
            background: 'rgba(10,10,18,0.92)',
            backdropFilter: 'blur(60px) saturate(200%)',
            WebkitBackdropFilter: 'blur(60px) saturate(200%)',
            boxShadow: '0 0 0 0.5px rgba(255,255,255,0.12), 0 20px 60px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.1)',
          }}
        >
          {/* Search bar */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 12px',
            borderBottom: '0.5px solid rgba(255,255,255,0.07)',
          }}>
            <Search style={{ width: 14, height: 14, color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => { setQuery(e.target.value); listRef.current?.scrollTo(0, 0) }}
              placeholder={`Search ${symbols.length} pairs…`}
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                fontSize: 14, color: 'rgba(255,255,255,0.85)', fontFamily: 'inherit', fontWeight: 500,
              }}
            />
            {query && (
              <button onClick={() => setQuery('')} style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
            )}
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', fontWeight: 500, flexShrink: 0 }}>
              {filtered.length}
            </span>
          </div>

          {/* Symbol list */}
          <div ref={listRef} style={{ maxHeight: 320, overflowY: 'auto', padding: '4px 0' }}>
            {error && (
              <p style={{ fontSize: 13, color: '#ff453a', padding: '12px 16px', textAlign: 'center' }}>{error}</p>
            )}
            {!error && filtered.length === 0 && (
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', padding: '16px', textAlign: 'center' }}>No results for "{query}"</p>
            )}
            {filtered.map((sym) => {
              const isActive = sym === value
              const symBase = sym.replace('USDT', '').replace('BUSD', '')
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => select(sym)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 14px', border: 'none', cursor: 'pointer', textAlign: 'left',
                    background: isActive ? 'rgba(41,151,255,0.12)' : 'transparent',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)' }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = isActive ? 'rgba(41,151,255,0.12)' : 'transparent' }}
                >
                  {/* Mini logo */}
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    background: isActive
                      ? 'linear-gradient(135deg, rgba(41,151,255,0.5), rgba(130,60,255,0.5))'
                      : 'rgba(255,255,255,0.07)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 8, fontWeight: 800, color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                    border: isActive ? '0.5px solid rgba(41,151,255,0.4)' : '0.5px solid rgba(255,255,255,0.08)',
                  }}>
                    {symBase.slice(0, 4)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 600, color: isActive ? '#2997ff' : 'rgba(255,255,255,0.85)', lineHeight: 1.2 }}>{sym}</p>
                    <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.28)', fontWeight: 500 }}>Perp · USDT</p>
                  </div>
                  {isActive && (
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#2997ff', flexShrink: 0 }} />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
