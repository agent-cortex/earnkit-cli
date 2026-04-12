import fetch from 'node-fetch';
import chalk from 'chalk';

const EARN_API = 'https://earn.li.fi/v1';

interface Vault {
  chain?: string;
  protocol?: string;
  token?: string;
  apy?: number;
  tvl?: number;
}

async function findBestVaults(minApy: number = 0.05): Promise<Vault[]> {
  const res = await fetch(`${EARN_API}/vaults`);
  const data: any = await res.json();
  const vaults: Vault[] = data.vaults ?? data ?? [];
  return vaults.filter((v: Vault) => (v.apy ?? 0) >= minApy);
}

// Simple agent loop
async function run() {
  console.log(chalk.cyan('🤖 Yield agent scanning for best vaults...'));
  const best = await findBestVaults(0.10);
  console.log(chalk.green(`Found ${best.length} vaults with APY >= 10%`));
  for (const v of best.slice(0, 5)) {
    console.log(`  ${v.protocol} on ${v.chain}: ${((v.apy ?? 0) * 100).toFixed(2)}% APY`);
  }
}

run().catch(console.error);
