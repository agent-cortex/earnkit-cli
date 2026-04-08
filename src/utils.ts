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

export function formatPct(n: number | undefined): string {
  if (n === undefined || n === null) return chalk.grey('N/A');
  return chalk.green(`${(n * 100).toFixed(2)}%`);
}

export function formatTvl(n: number | undefined): string {
  if (n === undefined || n === null) return chalk.grey('N/A');
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

export function formatAmount(raw: string | undefined, decimals: number = 18): string {
  if (!raw) return '0';
  const n = Number(raw) / 10 ** decimals;
  return n.toFixed(4);
}
