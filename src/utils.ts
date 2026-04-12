import fetch from 'node-fetch';
import chalk from 'chalk';

export async function apiGet(url: string, headers?: Record<string, string>): Promise<any> {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

// APY from LI.FI Earn API is already a percentage number (5.80 means 5.80%)
export function formatApy(n: number | undefined | null): string {
  if (n === undefined || n === null) return chalk.grey('N/A');
  return chalk.green(`${n.toFixed(2)}%`);
}

// TVL formatter
export function formatTvl(n: number | string | undefined | null): string {
  if (n === undefined || n === null) return chalk.grey('N/A');
  const num = typeof n === 'string' ? parseFloat(n) : n;
  if (isNaN(num)) return chalk.grey('N/A');
  if (num >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `$${(num / 1_000).toFixed(0)}K`;
  return `$${num.toFixed(0)}`;
}

export function formatAmount(raw: string | undefined, decimals: number = 18): string {
  if (!raw) return '0';
  const n = Number(raw) / 10 ** decimals;
  return n.toFixed(4);
}
