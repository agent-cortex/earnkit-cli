# EarnKit CLI

A TypeScript CLI tool wrapping the [LI.FI](https://li.fi) Earn Data API and Composer for the DeFi Mullet Hackathon.

Discover yield vaults across 20+ protocols and 60+ chains, get Composer deposit quotes, and track portfolio positions — all from your terminal.

## Setup

```bash
cd earnkit
npm install

# Get your API key at https://portal.li.fi
export LIFI_API_KEY=***
```

## Commands

### `earnkit discover` — Find yield vaults

```bash
# All vaults
npx tsx src/index.ts discover

# Filter by chain, token, protocol
npx tsx src/index.ts discover --chain-id 8453 --asset USDC --sort-by apy --limit 10
npx tsx src/index.ts discover --protocol morpho-v1 --min-tvl 1000000
npx tsx src/index.ts discover --sort-by tvl --limit 20

# Pagination
npx tsx src/index.ts discover --cursor 8453-0x...

# Raw JSON
npx tsx src/index.ts discover --raw
```

### `earnkit vault` — Single vault details

```bash
npx tsx src/index.ts vault --chain-id 8453 --address 0x7BfA7C4f149E7415b73bdeDfe609237e29CBF34A
npx tsx src/index.ts vault --chain-id 8453 --address 0x... --raw
```

### `earnkit deposit` — Get a Composer quote for deposit

```bash
npx tsx src/index.ts deposit \
  --vault 0x7BfA7C4f149E7415b73bdeDfe609237e29CBF34A \
  --amount 1 \
  --from-chain 8453 \
  --to-chain 8453 \
  --from-token 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 \
  --decimals 6 \
  --address 0xYourWalletAddress
```

### `earnkit portfolio` — Show positions

```bash
npx tsx src/index.ts portfolio --address 0xYourWalletAddress
npx tsx src/index.ts portfolio --address 0xYourWalletAddress --chain-id 8453
```

### `earnkit chains` — List active chains

```bash
npx tsx src/index.ts chains
```

### `earnkit protocols` — List active protocols

```bash
npx tsx src/index.ts protocols
```

### `earnkit scaffold` — Generate starter project

```bash
npx tsx src/index.ts scaffold --template yield-dashboard
npx tsx src/index.ts scaffold --template yield-agent --name my-agent
```

## Build

```bash
npm run build
# Output in dist/
```

## APIs Used

- **Earn Data API**: `https://earn.li.fi/v1/earn/` — requires API key from https://portal.li.fi
- **Composer**: `https://li.quest/v1/quote` — requires API key from https://portal.li.fi
