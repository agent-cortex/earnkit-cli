# EarnKit CLI

A TypeScript CLI tool wrapping the [LI.FI](https://li.fi) Earn Data API and Composer for the DeFi Mullet Hackathon.

## Install

```bash
cd earnkit
npm install
```

## Commands

### `earnkit discover` — Find vaults

```bash
npx tsx src/index.ts discover
npx tsx src/index.ts discover --chain Ethereum --token USDC --min-apy 0.05 --protocol Morpho
```

### `earnkit deposit` — Get a Composer quote for deposit

```bash
# Requires LIFI_API_KEY from https://portal.li.fi
export LIFI_API_KEY=your-key-here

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
npx tsx src/index.ts portfolio --address 0xYourWalletAddress --chain Ethereum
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

- **Earn Data API**: `https://earn.li.fi/v1` — no auth required
- **Composer**: `https://li.quest/v1/quote` — needs `x-lifi-api-key` header (get key at https://portal.li.fi)
