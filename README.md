# EarnKit

CLI for the LI.FI Earn Data API — discover yield vaults, inspect vaults, get deposit quotes, and track positions across 20+ protocols and 60+ chains. Built for the DeFi Mullet Hackathon.

```bash
earnkit discover --chain-id 8453 --asset USDC --sort-by apy --limit 5
```

## Install

```bash
npm install -g @agent-cortex/earnkit
```

## Quick Start

```bash
export LIFI_API_KEY=<your-key>   # Get one at https://portal.li.fi
earnkit discover --chain-id 8453 --asset USDC --sort-by apy --limit 10
```

For local development:

```bash
cd earnkit
npm install
npm run build
node dist/index.js discover --help
```

## Commands

### `discover` — Find yield vaults

```bash
# Top APY vaults on Base
earnkit discover --chain-id 8453 --asset USDC --sort-by apy --limit 10

# Filter by protocol and minimum TVL
earnkit discover --protocol morpho-v1 --min-tvl 1000000

# Paginate
earnkit discover --cursor 8453-0x...

# Raw JSON output
earnkit discover --raw
```

### `vault` — Single vault detail

APY breakdown (base, reward, 1d/7d/30d), deposit/redeem info, tags, and protocol URL.

```bash
earnkit vault --chain-id 8453 --address 0x7BfA7C4f149E7415b73bdeDfe609237e29CBF34A
earnkit vault --chain-id 8453 --address 0x... --raw
```

### `deposit` — Composer quote for deposit

```bash
earnkit deposit \
  --vault 0x7BfA7C4f149E7415b73bdeDfe609237e29CBF34A \
  --amount 1 \
  --from-chain 8453 --to-chain 8453 \
  --from-token 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 \
  --decimals 6 \
  --address 0xYourWallet
```

### `portfolio` — Show your positions

```bash
earnkit portfolio --address 0xYourWallet
earnkit portfolio --address 0xYourWallet --chain-id 8453
earnkit portfolio --address 0xYourWallet --raw
```

### `chains` / `protocols` — List active chains or protocols

```bash
earnkit chains
earnkit protocols
```

### `scaffold` — Generate a starter project

```bash
earnkit scaffold --template yield-dashboard
earnkit scaffold --template yield-agent --name my-agent
```

## Build

```bash
npm run build
```

## API Coverage

100% of the LI.FI Earn Data API — all 5 endpoints plus Composer:

| Endpoint | Command |
|----------|---------|
| `GET /earn/options` | `discover`, `vault` |
| `GET /earn/positions` | `portfolio` |
| `POST /earn/deposit` | `deposit` |
| `GET /earn/chains` | `chains` |
| `GET /earn/protocols` | `protocols` |
| `POST /v1/quote` (Composer) | `deposit` |

All commands support `--raw` for JSON output.
