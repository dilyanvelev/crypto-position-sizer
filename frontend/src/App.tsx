import { useState } from 'react'
import { CalculatorForm } from '@/components/Calculator/CalculatorForm'
import { ResultsPanel } from '@/components/Calculator/ResultsPanel'
import { ExchangePanel } from '@/components/Exchange/ExchangePanel'
import { GlassPanel } from '@/components/UI/GlassPanel'
import { TrendingUp } from 'lucide-react'

type Tab = 'calculate' | 'exchange'

function MeshBackground() {
  return (
    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#070810' }} />

      <div className="animate-orb" style={{
        position: 'absolute', width: '55vw', height: '55vw', borderRadius: '50%',
        top: '-15vw', left: '-10vw',
        background: 'radial-gradient(circle, rgba(130,60,255,0.45) 0%, rgba(80,40,180,0.25) 40%, transparent 70%)',
        filter: 'blur(40px)',
      }} />

      <div className="animate-orb" style={{
        position: 'absolute', width: '45vw', height: '45vw', borderRadius: '50%',
        top: '-5vw', right: '-5vw',
        background: 'radial-gradient(circle, rgba(41,151,255,0.35) 0%, rgba(20,80,200,0.2) 45%, transparent 70%)',
        filter: 'blur(50px)',
        animationDelay: '-7s',
      }} />

      <div className="animate-orb" style={{
        position: 'absolute', width: '40vw', height: '40vw', borderRadius: '50%',
        bottom: '5vw', right: '5vw',
        background: 'radial-gradient(circle, rgba(0,200,160,0.25) 0%, rgba(0,140,120,0.15) 45%, transparent 70%)',
        filter: 'blur(50px)',
        animationDelay: '-13s',
      }} />

      <div className="animate-orb" style={{
        position: 'absolute', width: '35vw', height: '35vw', borderRadius: '50%',
        bottom: '10vw', left: '8vw',
        background: 'radial-gradient(circle, rgba(220,60,160,0.2) 0%, transparent 65%)',
        filter: 'blur(60px)',
        animationDelay: '-4s',
      }} />

      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '200px',
        opacity: 0.5,
      }} />
    </div>
  )
}

export default function App() {
  const [mobileTab, setMobileTab] = useState<Tab>('calculate')

  return (
    <div style={{ minHeight: '100vh', background: '#07080f', color: 'rgba(255,255,255,0.92)', fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif" }}>
      <MeshBackground />

      <div style={{ position: 'relative', zIndex: 1 }}>

        {/* Nav bar */}
        <nav style={{
          position: 'sticky', top: 0, zIndex: 40,
          background: 'rgba(7,8,15,0.6)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          borderBottom: '0.5px solid rgba(255,255,255,0.08)',
        }}>
          <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 20px', height: 52, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 9,
              background: 'linear-gradient(135deg, rgba(41,151,255,0.9), rgba(130,60,255,0.9))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 12px rgba(41,151,255,0.4), inset 0 1px 0 rgba(255,255,255,0.25)',
            }}>
              <TrendingUp style={{ width: 15, height: 15, color: '#fff' }} strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 16, fontWeight: 700, color: 'rgba(255,255,255,0.92)' }}>Position Sizer</span>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.28)', fontWeight: 500 }} className="hidden sm:inline">Crypto Risk Manager</span>
          </div>
        </nav>

        {/* Mobile tabs */}
        <div className="sm:hidden" style={{
          position: 'sticky', top: 52, zIndex: 30,
          background: 'rgba(7,8,15,0.7)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          borderBottom: '0.5px solid rgba(255,255,255,0.06)',
          display: 'flex',
        }}>
          {(['calculate', 'exchange'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setMobileTab(tab)}
              style={{
                flex: 1, padding: '11px 0', fontSize: 13, fontWeight: 600,
                color: mobileTab === tab ? '#2997ff' : 'rgba(255,255,255,0.38)',
                background: 'none', border: 'none', cursor: 'pointer',
                textTransform: 'capitalize',
                borderBottom: mobileTab === tab ? '1.5px solid #2997ff' : '1.5px solid transparent',
                transition: 'all 0.15s ease',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 20px 60px' }}>
          <div className="flex flex-col sm:grid gap-5" style={{ gridTemplateColumns: '360px 1fr' }}>

            {/* Left */}
            <div className="flex flex-col gap-4">
              <div className={mobileTab === 'calculate' ? 'hidden sm:block' : 'block'}>
                <GlassPanel radius={24} padding="20px">
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', marginBottom: 16 }}>Exchange</p>
                  <ExchangePanel />
                </GlassPanel>
              </div>

              <div className={mobileTab === 'exchange' ? 'hidden sm:block' : 'block'}>
                <GlassPanel radius={24} padding="20px">
                  <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', marginBottom: 16 }}>Position Parameters</p>
                  <CalculatorForm />
                </GlassPanel>
              </div>
            </div>

            {/* Right — results */}
            <div className={mobileTab === 'exchange' ? 'hidden sm:block' : 'block'}>
              <GlassPanel radius={24} padding="20px">
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', marginBottom: 16 }}>Results</p>
                <ResultsPanel />
              </GlassPanel>
            </div>
          </div>
        </main>

        <footer style={{ textAlign: 'center', paddingBottom: 24 }}>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)' }}>All calculations are for educational purposes. Trade responsibly.</p>
        </footer>
      </div>
    </div>
  )
}
