# Yield Agent

An autonomous yield-finding agent powered by the LI.FI Earn Data API.

## Quick Start

```bash
npm install
npm run dev
```

## How It Works

1. Queries the Earn Data API for vaults
2. Filters by minimum APY
3. Reports the best opportunities

## Extend It

- Add deposit logic via the Composer API (needs API key from https://portal.li.fi)
- Add periodic scanning with setInterval
- Add notifications (Telegram, Discord, etc.)
