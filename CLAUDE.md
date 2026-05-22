# CLAUDE.md — Crypto Position Sizer

Personal trading risk management tool. A web app that replicates and extends the MetaTrader 5 Position Sizer EA for crypto futures trading.

---

## Running the project

Two terminals required. Run both simultaneously.

```bash
# Terminal 1 — Backend (FastAPI, port 8000)
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload

# Terminal 2 — Frontend (Vite + React, port 5173)
cd frontend
npm run dev
```

Open: http://localhost:5173

The Vite dev server proxies `/api/*` and `/ws/*` to `http://localhost:8000`, so no CORS issues in dev.

---

## Architecture

```
frontend (React + Vite)   →   backend (FastAPI)   →   Exchange APIs
     port 5173                   port 8000              (Binance / Bybit / BingX)
         │                           │
         └── REST /api/v1/*          └── WebSocket price feed
         └── WS  /ws/price/{ex}/{sym}     polls exchange every 1s
```

Calculation happens **twice**:
- **Frontend** (`frontend/src/utils/calculator.ts`) — pure TypeScript, runs on every keystroke for instant feedback with no network round-trip.
- **Backend** (`backend/app/calculator.py`) — authoritative Python version, also used by the `/calculator/calculate` endpoint. Mirrors the frontend math exactly.

---

## Project structure

```
position-sizer-crypto/
├── backend/
│   ├── .env.example              # Copy to .env, fill API keys
│   ├── requirements.txt
│   └── app/
│       ├── main.py               # FastAPI app, CORS, WebSocket route
│       ├── calculator.py         # Core math (single source of truth for backend)
│       ├── config.py             # Pydantic settings from .env
│       ├── api/
│       │   ├── calculator.py     # POST /api/v1/calculator/calculate
│       │   └── exchange.py       # GET balance, GET price, POST order
│       ├── exchanges/
│       │   ├── base.py           # BaseExchange ABC
│       │   ├── binance.py        # python-binance (futures)
│       │   ├── bybit.py          # pybit unified trading
│       │   └── bingx.py         # httpx + HMAC-SHA256 signing
│       ├── models/
│       │   ├── calculator.py     # PositionInput / PositionResult Pydantic models
│       │   └── exchange.py       # OrderRequest / OrderResponse / BalanceResponse
│       ├── websocket/
│       │   └── price_feed.py     # Polls exchange REST → streams via WS
│       └── tests/
│           └── test_calculator.py  # 16 pytest unit tests
│
└── frontend/
    ├── vite.config.ts            # @/ alias, proxy config
    ├── tailwind.config.js        # Tahoe color tokens, animations
    └── src/
        ├── App.tsx               # Layout, mesh background, nav bar
        ├── types/index.ts        # All shared TypeScript types
        ├── utils/
        │   ├── calculator.ts     # Client-side calculation (mirrors backend)
        │   └── api.ts            # Axios client for backend REST calls
        ├── stores/
        │   ├── calculatorStore.ts  # Zustand: input state, auto-recalculates
        │   └── exchangeStore.ts    # Zustand: creds, balances, WS price feed
        └── components/
            ├── UI/
            │   ├── GlassPanel.tsx  # Liquid glass container (specular + iridescent overlay)
            │   ├── Button.tsx      # filled / tinted / secondary / destructive / ghost
            │   ├── NumericInput.tsx
            │   ├── Badge.tsx
            │   └── Toggle.tsx      # iOS segmented control
            ├── Calculator/
            │   ├── CalculatorForm.tsx  # All input fields + leverage slider
            │   └── ResultsPanel.tsx    # Position size hero + metric rows
            └── Exchange/
                ├── ExchangePanel.tsx  # Exchange picker, API key form, balance
                └── OrderModal.tsx     # One-click order with explicit confirmation gate
```

---

## Calculation formulas

All implemented in both `backend/app/calculator.py` and `frontend/src/utils/calculator.ts`.

```
Risk Amount      = Balance × (Risk% / 100)
SL Distance      = |Entry − Stop Loss|
Position Size    = Risk Amount / SL Distance
Notional (USD)   = Position Size × Entry
Required Margin  = Notional / Leverage

Liquidation (Long)  = Entry × (1 − 1/Leverage + 0.004)
Liquidation (Short) = Entry × (1 + 1/Leverage − 0.004)

Fee (round-trip) = Notional × Fee% × 2
Slippage         = Notional × Slippage%
Net Risk         = Risk Amount + Fee + Slippage

R:R Ratio        = |TP − Entry| / |Entry − SL|
```

`0.004` is the maintenance margin rate (0.4% — standard for crypto futures).

---

## Exchange integrations

All four adapters implement `BaseExchange` (`app/exchanges/base.py`):
- `get_balance() → BalanceResponse`
- `get_price(symbol) → PriceResponse`
- `set_leverage(symbol, leverage)`
- `place_order(order) → OrderResponse`

**Binance** — uses `python-binance`, targets Futures (`/fapi`). Testnet toggled via `Client(testnet=True)`.

**Bybit** — uses `pybit.unified_trading.HTTP`. Leverage set via `set_leverage(category="linear", ...)`.

**BingX** — no official SDK; uses `httpx` with HMAC-SHA256 signing. Symbol format is `BTC-USDT` not `BTCUSDT`.

**BloFin** — no official SDK; uses `httpx` with HMAC-SHA256 + base64 signing. Requires a third credential: `passphrase` (set when creating the API key on BloFin). Symbol format is `BTC-USDT`. Sign string: `timestamp + nonce + METHOD + path + body`.

Exchange instances are cached in `app/exchanges/__init__.py::_registry`. Call `reload_exchange()` to swap credentials at runtime (used by the `/credentials` endpoint when the user sets keys in the UI).

---

## Safety mechanisms

- **Live trading disabled by default.** `LIVE_TRADING_ENABLED=false` in `.env`. The `POST /exchange/order` endpoint returns `403` unless this is explicitly set to `true`.
- **Double confirmation gate.** The `OrderRequest` schema requires `confirm: true` field, AND the API checks `LIVE_TRADING_ENABLED`. Both must pass.
- **Keys never persisted.** API credentials are stored only in the Python process memory (`_registry` dict). They are not written to disk or logged.
- **Testnet default.** All exchanges default to testnet mode in `.env.example`.
- **Input validation.** Pydantic validators reject: balance ≤ 0, risk% outside (0, 100], leverage outside [1, 125], SL == entry.

---

## Python compatibility

The backend runs on Python **3.9**. Avoid Python 3.10+ union type syntax:
- Use `Optional[float]` not `float | None`
- Use `List[X]` not `list[X]` (or add `from __future__ import annotations`)
- All files that use these types already have `from __future__ import annotations` at the top.

---

## Running tests

```bash
cd backend
source .venv/bin/activate
pytest -v
```

16 tests in `app/tests/test_calculator.py`. All must pass before any change to calculation logic.

Test scenarios covered:
- Basic long/short sizing
- Leverage effect on margin (not position size)
- Liquidation price for both directions
- R:R ratio with TP
- Multiple TP levels — equal split
- Fee and slippage increase net risk
- Zero SL distance raises ValueError
- Validation: invalid risk%, extreme leverage
- Small account ($100)
- SL distance percentage

---

## Design system — Tahoe Liquid Glass

**Background:** Pure black (`#07080f`) with 4 slow-floating radial gradient orbs (purple, blue, teal, pink). These give the glass panels their color.

**Glass panels** — `GlassPanel` component (`frontend/src/components/UI/GlassPanel.tsx`):
- `backdrop-filter: blur(60px) saturate(200%) brightness(1.06)`
- `background: rgba(255,255,255,0.075)` (or tinted for colored cards)
- Specular white highlight rendered as an absolutely positioned `div` at the top edge
- Iridescent gradient overlay (purple→blue→teal sweep) as another absolute `div`
- Multi-layer `box-shadow`: outer depth + inner top light + border ring

**Colors (system):**
- Blue: `#2997ff`
- Green: `#30d158`
- Red: `#ff453a`
- Orange: `#ff9f0a`
- Text primary: `rgba(255,255,255,0.92)`
- Text secondary: `rgba(255,255,255,0.55)`
- Text tertiary: `rgba(255,255,255,0.28)`
- Separator: `rgba(255,255,255,0.08)`

**Component patterns:**
- Use `GlassPanel` (not `Card`) for all panel containers — it includes the specular + iridescent overlays automatically.
- Use inline styles for anything that references the design token colors directly; Tailwind utility classes for layout/spacing only.
- `Button` variant choices: `primary` (filled), `tinted` (color-tinted glass), `secondary` (neutral glass), `destructive` (red filled), `ghost` (transparent).
- `Toggle` is an iOS-style segmented control. Pass `colorized` for the Long/Short direction switch (green/red active states).

---

## Environment variables

```
# backend/.env
BINANCE_API_KEY=
BINANCE_API_SECRET=
BINANCE_TESTNET=true

BYBIT_API_KEY=
BYBIT_API_SECRET=
BYBIT_TESTNET=true

BINGX_API_KEY=
BINGX_API_SECRET=

BLOFIN_API_KEY=
BLOFIN_API_SECRET=
BLOFIN_PASSPHRASE=          # required — set when you create the key on BloFin

LIVE_TRADING_ENABLED=false   # set true only when ready for real trading
```

---

## Adding a new exchange

1. Create `backend/app/exchanges/yourexchange.py` implementing `BaseExchange`.
2. Register it in `backend/app/exchanges/__init__.py` — add to `ExchangeName` enum in `models/exchange.py` and the `get_exchange` / `reload_exchange` factory.
3. Add the exchange option to the `EXCHANGES` array in `frontend/src/components/Exchange/ExchangePanel.tsx`.
4. Add the new `ExchangeName` value to `frontend/src/types/index.ts`.

---

## Known issues / gotchas

- BingX uses `BTC-USDT` symbol format internally; the adapters handle the conversion automatically.
- The WebSocket price feed uses REST polling (1s interval) rather than a true WS connection to the exchange, to avoid managing exchange-specific WS auth in the backend. For real trading, swap `price_feed.py` for a proper WS subscription.
- `python-binance` makes synchronous calls inside async FastAPI routes. This works for low-traffic personal use but should be wrapped in `asyncio.to_thread()` if the backend becomes shared or high-load.
- `Card.tsx` still exists in `frontend/src/components/UI/` but is unused — superseded by `GlassPanel.tsx`.
