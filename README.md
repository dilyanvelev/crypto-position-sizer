# Crypto Position Sizer

Professional-grade crypto trading position size calculator with exchange integration.

## Features

- **Instant position sizing** — risk %, entry, SL, leverage → position size + margin
- **Long & Short** — correct liquidation price for both directions
- **Multiple TP levels** — split position, per-level R:R and profit
- **Fee + slippage simulation** — net risk after all costs
- **Live price feed** — WebSocket-driven real-time price from exchange
- **Exchange integration** — Binance, Bybit, BingX (balance fetch + one-click order)
- **One-click order placement** — market orders with SL and TP, requires explicit confirmation
- **Dark mode, mobile responsive**

---

## Quick Start (Local Dev — Recommended)

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # Fill in API keys if you want exchange features
uvicorn app.main:app --reload    # Runs on http://localhost:8000
```

### 2. Frontend

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev                      # Runs on http://localhost:5173
```

Open http://localhost:5173 — the frontend proxies `/api` and `/ws` to the backend automatically.

---

## Exchange Setup

### API Keys

1. Open the app, click **Set API Keys** in the Exchange panel
2. Paste your API key + secret (Binance / Bybit / BingX)
3. Keep **Testnet mode** on until you've verified everything works
4. Click **Connect** — keys are sent to your local backend only, never persisted to disk

### Live Trading

Edit `backend/.env`:
```
LIVE_TRADING_ENABLED=true
BINANCE_TESTNET=false   # only when ready for real trading
```

The **Place Order** button is only shown when an exchange is connected and a valid position is calculated. An explicit confirmation checkbox is required before any order is sent.

---

## Architecture

```
frontend (React + Vite)          backend (FastAPI)
      │                                │
      │  REST /api/v1/*  ─────────────►│
      │  WS  /ws/price/* ─────────────►│
      │                                │
      │                         ┌──────┴──────┐
      │                    Binance  Bybit  BingX
```

### Calculation Formula

```
Risk Amount     = Balance × Risk%
SL Distance     = |Entry − Stop Loss|
Position Size   = Risk Amount / SL Distance
Notional        = Position Size × Entry
Required Margin = Notional / Leverage
Liquidation (L) = Entry × (1 − 1/Leverage + MaintenanceRate)
Liquidation (S) = Entry × (1 + 1/Leverage − MaintenanceRate)
R:R             = |TP − Entry| / |Entry − SL|
```

All calculation logic lives in:
- Backend: `backend/app/calculator.py`
- Frontend: `frontend/src/utils/calculator.ts` (mirrors backend, used for instant updates)

### Project Structure

```
position-sizer-crypto/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + CORS + WebSocket router
│   │   ├── calculator.py        # Core calculation logic
│   │   ├── config.py            # Settings from .env
│   │   ├── api/
│   │   │   ├── calculator.py    # POST /calculator/calculate
│   │   │   └── exchange.py      # GET /exchange/balance, POST /exchange/order
│   │   ├── exchanges/
│   │   │   ├── base.py          # BaseExchange interface
│   │   │   ├── binance.py
│   │   │   ├── bybit.py
│   │   │   └── bingx.py
│   │   ├── models/
│   │   │   ├── calculator.py    # PositionInput / PositionResult schemas
│   │   │   └── exchange.py      # Order / Balance schemas
│   │   ├── websocket/
│   │   │   └── price_feed.py    # Live price polling → WS stream
│   │   └── tests/
│   │       └── test_calculator.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── components/
│       │   ├── Calculator/
│       │   │   ├── CalculatorForm.tsx
│       │   │   └── ResultsPanel.tsx
│       │   ├── Exchange/
│       │   │   ├── ExchangePanel.tsx
│       │   │   └── OrderModal.tsx
│       │   └── UI/              # Button, Card, Badge, Toggle, NumericInput
│       ├── stores/
│       │   ├── calculatorStore.ts
│       │   └── exchangeStore.ts
│       ├── utils/
│       │   ├── calculator.ts    # Client-side calculation (instant)
│       │   └── api.ts           # Axios client
│       └── types/index.ts
│
└── docker-compose.yml
```

---

## Running Tests

```bash
cd backend
source .venv/bin/activate
pytest -v
```

16 unit tests covering: basic sizing, long/short, leverage, liquidation price, R:R, multiple TP levels, fees, slippage, edge cases.

---

## Suggested Future Improvements

1. **TradingView chart** — embed the lightweight-charts widget with draggable SL/TP lines
2. **Trade journal** — persist past calculations to SQLite
3. **Portfolio heat** — track open risk across multiple positions
4. **Notifications** — alert when price approaches SL
5. **Multi-TP order splitting** — place separate sized orders for each TP level automatically
6. **Browser extension** — detect symbol from TradingView page, auto-fill entry price
