import fetch from 'node-fetch';
import chalk from 'chalk';

const EARN_API = 'https://earn.li.fi/v1';

async function getVaults(chain?: string) {
  const params = chain ? `?chain=${chain}` : '';
  const res = await fetch(`${EARN_API}/vaults${params}`);
  return res.json();
}

async function getPositions(wallet: string, chain?: string) {
  const params = new URLSearchParams({ wallet });
  if (chain) params.set('chain', chain);
  const res = await fetch(`${EARN_API}/positions?${params}`);
  return res.json();
}

// Example usage
const vaults = await getVaults('Ethereum');
console.log(chalk.green('Vaults:'), JSON.stringify(vaults, null, 2));
